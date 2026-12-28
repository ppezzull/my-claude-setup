#!/usr/bin/env bun
// lead-roma-worker: bridge Roma -> profilo claude-craftlead (DEVE-32 Fase A).
//
// Fasi, come .roma-bridge/oralpro-sheets-worker.sh:
//   1. legge l'item via MCP di Roma
//   2. estrae "## Comando attuale" dal body (mai dalla chat)
//   3. costruisce il prompt
//   4. snapshot (ensure-post snap)
//   5. lancia claude-craftlead -p con --mcp-config, --strict-mcp-config, --disallowedTools
//   6. valida lo stream-json (check-run)
//   7. ensure-post check: pubblica solo se body e chat non sono cambiati
//
// Sicurezza: senza --publish non scrive MAI su Roma (dry-run di default).
// Anche con --publish, le scritture Roma del modello restano vietate se il
// comando non chiede esplicitamente di salvare.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { RomaClient, resolveAgent } from "./roma-client.js";
import { buildPrompt, commandAsksRomaWrite, extractCommand, itemBody } from "./command.js";
import { checkRun } from "./check-run.js";
import { ensurePost, snapshot } from "./ensure-post.js";

type Opts = {
  item?: string;
  agent: string;
  publish: boolean;
  noLaunch: boolean;
  launcher: string;
  timeoutMs: number;
  keep: boolean;
};

function parseArgs(argv: string[]): Opts {
  const o: Opts = {
    agent: process.env.ROMA_AGENT_NAME ?? "claude-mac",
    publish: false,
    noLaunch: false,
    launcher: process.env.CRAFTLEAD_LAUNCHER ?? join(homedir(), ".local/bin/claude-craftlead"),
    timeoutMs: 15 * 60_000,
    keep: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--item") o.item = argv[++i];
    else if (a === "--agent") o.agent = argv[++i]!;
    else if (a === "--publish") o.publish = true;
    else if (a === "--dry-run") o.publish = false;
    else if (a === "--no-launch") o.noLaunch = true;
    else if (a === "--launcher") o.launcher = argv[++i]!;
    else if (a === "--keep") o.keep = true;
    else if (a === "--timeout-min") o.timeoutMs = Number(argv[++i]) * 60_000;
    else if (a === "-h" || a === "--help") {
      console.log("uso: lead-roma-worker [--item ID] [--agent NOME] [--dry-run|--publish] [--no-launch] [--launcher PATH]");
      process.exit(0);
    }
  }
  o.item ??= process.env.ROMA_ITEM_ID;
  return o;
}

const ROMA_WRITES = [
  "mcp__roma-agent__update_items",
  "mcp__roma-agent__create_items",
  "mcp__roma-agent__delete_items",
  "mcp__roma-agent__move_items",
  "mcp__roma-agent__post_chat_message",
  "mcp__roma-agent__restore_deleted",
  "mcp__roma-agent__restore_version",
  "mcp__roma-agent__manage_sharing",
  "mcp__roma-agent__run_automation",
];
const ALWAYS_DENY = [
  "ScheduleWakeup",
  "CronCreate",
  "CronDelete",
  "Monitor",
  "mcp__odysseus__odysseus_send_email",
  "mcp__brain__brain_write",
];

function romaMcpServer(agent: string) {
  const { agentId, config } = resolveAgent(agent);
  return {
    command: process.env.NODE_BIN ?? "/opt/homebrew/bin/node",
    args: [join(homedir(), ".roma-bridge/bin/roma-bridge.mjs"), "mcp", "--agent", agentId, "--config", config],
  };
}

function runLauncher(launcher: string, args: string[], prompt: string, timeoutMs: number) {
  return new Promise<{ code: number; out: string; err: string }>((resolve) => {
    const p = spawn(launcher, args, { stdio: ["pipe", "pipe", "pipe"], env: process.env });
    let out = "";
    let err = "";
    p.stdout.setEncoding("utf8");
    p.stderr.setEncoding("utf8");
    p.stdout.on("data", (c: string) => (out += c));
    p.stderr.on("data", (c: string) => (err += c));
    const t = setTimeout(() => p.kill("SIGTERM"), timeoutMs);
    p.on("close", (code) => {
      clearTimeout(t);
      resolve({ code: code ?? 1, out, err });
    });
    p.stdin.end(prompt);
  });
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  const wake = process.env.ROMA_WAKE_ROLE ?? "";
  if (wake === "reassigned" || wake === "ping") return 0;
  if (!o.item) {
    console.error("lead-roma-worker: nessun item (--item o ROMA_ITEM_ID)");
    return 2;
  }
  const tmp = mkdtempSync(join(tmpdir(), "lead-roma-worker-"));
  const roma = new RomaClient(o.agent);
  try {
    await roma.start();
    const item = await roma.callJson<any>("get_item", { itemId: o.item });
    const body = itemBody(item);
    let command = extractCommand(body);
    console.log("[1] item letto: " + o.item + " bodyVersion=" + String(item?.bodyVersion ?? "?") + " bodyChars=" + body.length);
    if (!command && o.publish) {
      console.error("[2] sezione '## Comando attuale' assente nel body: niente da eseguire");
      return 4;
    }
    if (!command) {
      // Solo in dry-run: giro di prova in sola lettura quando il body non ha la sezione comando.
      command = [
        "## Comando attuale (giro di prova, sola lettura)",
        "Leggi questo item con get_item (id " + o.item + ") e cerca nel Brain con brain_search la nota su CraftLead.",
        "Rispondi in massimo 4 righe: titolo dell'item e un fatto letto dal Brain, con il path della nota.",
        "Non scrivere niente su Roma.",
      ].join("\n");
      console.log("[2] sezione '## Comando attuale' assente: dry-run con comando di prova in sola lettura");
    }
    const allowWrite = o.publish && commandAsksRomaWrite(command);
    console.log("[2] comando estratto: " + command.length + " chars; scrittura Roma dal modello: " + (allowWrite ? "ammessa (richiesta esplicita)" : "vietata"));
    const prompt = buildPrompt(o.item, command, allowWrite);
    writeFileSync(join(tmp, "prompt.txt"), prompt);

    // MCP: quelli del profilo (Brain, CraftLead, Odysseus, web) + Roma iniettato dal bridge.
    const profileMcpPath = join(homedir(), ".claude-craftlead/mcp-profile.json");
    const servers: Record<string, unknown> = {};
    try {
      Object.assign(servers, JSON.parse(readFileSync(profileMcpPath, "utf8")).mcpServers ?? {});
    } catch {
      console.error("profilo senza mcp-profile.json: " + profileMcpPath);
    }
    servers["roma-agent"] = romaMcpServer(o.agent);
    const mcpPath = join(tmp, "mcp.json");
    writeFileSync(mcpPath, JSON.stringify({ mcpServers: servers }), { mode: 0o600 });
    console.log("[3] mcp-config: " + Object.keys(servers).join(", "));

    if (o.noLaunch) {
      console.log("[dry] --no-launch: prompt e mcp-config pronti, claude non lanciato");
      return 0;
    }

    const before = await snapshot(roma, o.item);
    console.log("[4] snapshot: bodyVersion=" + String(before.bodyVersion) + " chat=" + before.chatIds.length);

    const deny = [...ALWAYS_DENY, ...(allowWrite ? [] : ROMA_WRITES)];
    const args = [
      "-p",
      "--output-format", "stream-json",
      "--verbose",
      "--strict-mcp-config",
      "--mcp-config", mcpPath,
      "--disallowedTools", deny.join(","),
    ];
    const run = await runLauncher(o.launcher, args, prompt, o.timeoutMs);
    const outPath = join(tmp, "stream.jsonl");
    writeFileSync(outPath, run.out);
    const check = checkRun(run.out, run.code);
    console.log("[5] claude exit=" + run.code + " eventi=" + check.events + " tool=" + (check.toolUses.join(",") || "nessuno"));
    console.log("[6] check-run: " + (check.ok ? "verde" : "ROSSO: " + check.reasons.join("; ")));
    if (!check.ok) {
      if (run.err.trim()) console.error(run.err.trim().slice(-800));
      return 5;
    }
    const outcome = await ensurePost(roma, o.item, before, check.resultText, o.publish);
    console.log("[7] ensure-post: " + outcome + (o.publish ? "" : " (dry-run: nessuna scrittura)"));
    console.log("--- esito ---");
    console.log(check.resultText.trim());
    if (o.keep) console.log("file del giro: " + tmp);
    return outcome === "nothing" ? 3 : 0;
  } finally {
    roma.close();
    if (!o.keep) rmSync(tmp, { recursive: true, force: true });
  }
}

main().then(
  (c) => process.exit(c),
  (e) => {
    console.error("lead-roma-worker: " + (e instanceof Error ? e.message : String(e)));
    process.exit(1);
  },
);
