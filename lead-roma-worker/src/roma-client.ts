// Client MCP stdio verso Roma: sostituto TS di bin/roma-mcp-call.
// Avvia "roma-bridge mcp --agent <id>" e parla JSON-RPC a righe.
// La credenziale resta nella config del bridge: qui non si legge nessun segreto.
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";

const BRIDGE = join(homedir(), ".roma-bridge/bin/roma-bridge.mjs");
const CONFIGS = [
  join(homedir(), "Library/Application Support/Roma/bridge/bridge.json"), // app Roma
  join(homedir(), ".roma-bridge/bridge.json"), // terminale
];

type Record_ = { agentId?: string; name?: string; run?: string };

/** Risolve nome, agentId o basename dello script run (come roma-mcp-call). */
export function resolveAgent(agent: string): { agentId: string; config: string } {
  let want = basename(agent);
  if (want.endsWith(".sh")) want = want.slice(0, -3);
  for (const cfg of CONFIGS) {
    let records: Record_[] = [];
    try {
      records = (JSON.parse(readFileSync(cfg, "utf8")).agents ?? []) as Record_[];
    } catch {
      continue;
    }
    for (const rec of records) {
      let run = basename(rec.run ?? "");
      if (run.endsWith(".sh")) run = run.slice(0, -3);
      if (agent === rec.name || agent === rec.agentId || (run && run === want)) {
        return { agentId: rec.agentId ?? rec.name ?? agent, config: cfg };
      }
    }
  }
  return { agentId: agent, config: CONFIGS[0]! };
}

export class RomaClient {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private buf = "";
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();

  constructor(private readonly agent: string, private readonly timeoutMs = 60_000) {}

  async start(): Promise<void> {
    const { agentId, config } = resolveAgent(this.agent);
    const node = process.env.NODE_BIN ?? "/opt/homebrew/bin/node";
    const p = spawn(node, [BRIDGE, "mcp", "--agent", agentId, "--config", config], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    this.proc = p;
    p.stderr.on("data", () => {});
    p.stdout.setEncoding("utf8");
    p.stdout.on("data", (chunk: string) => this.onData(chunk));
    p.on("exit", () => {
      for (const w of this.pending.values()) w.reject(new Error("roma mcp closed"));
      this.pending.clear();
    });
    await this.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "lead-roma-worker", version: "0.1.0" },
    });
    this.notify("notifications/initialized");
  }

  private onData(chunk: string) {
    this.buf += chunk;
    let nl: number;
    while ((nl = this.buf.indexOf("\n")) >= 0) {
      const line = this.buf.slice(0, nl);
      this.buf = this.buf.slice(nl + 1);
      if (!line.trim()) continue;
      let msg: any;
      try {
        msg = JSON.parse(line);
      } catch {
        continue;
      }
      if (typeof msg.id === "number" && this.pending.has(msg.id)) {
        const w = this.pending.get(msg.id)!;
        this.pending.delete(msg.id);
        w.resolve(msg);
      }
    }
  }

  private send(m: unknown) {
    if (!this.proc) throw new Error("roma client not started");
    this.proc.stdin.write(JSON.stringify(m) + "\n");
  }

  private notify(method: string) {
    this.send({ jsonrpc: "2.0", method });
  }

  private request(method: string, params?: unknown): Promise<any> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("roma mcp timeout on " + method));
      }, this.timeoutMs);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(t);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(t);
          reject(e);
        },
      });
      this.send({ jsonrpc: "2.0", id, method, params });
    });
  }

  async listTools(): Promise<string[]> {
    const r = await this.request("tools/list");
    return (r.result?.tools ?? []).map((t: any) => t.name);
  }

  /** Chiama un tool e ritorna il testo del risultato (JSON parsato se possibile). */
  async callText(tool: string, args: Record<string, unknown> = {}): Promise<string> {
    const r = await this.request("tools/call", { name: tool, arguments: args });
    if (r.error) throw new Error(tool + " failed: " + JSON.stringify(r.error));
    if (r.result?.isError) throw new Error(tool + " returned isError");
    return (r.result?.content ?? []).map((c: any) => c.text ?? "").join("");
  }

  async callJson<T = any>(tool: string, args: Record<string, unknown> = {}): Promise<T> {
    return JSON.parse(await this.callText(tool, args)) as T;
  }

  close() {
    this.proc?.kill();
    this.proc = null;
  }
}
