// Validazione dello stream-json di Claude Code (sostituto TS di check-run).
import { z } from "zod";

const ContentPart = z.object({ type: z.string() }).passthrough();
const Event = z
  .object({
    type: z.string(),
    subtype: z.string().optional(),
    is_error: z.boolean().optional(),
    result: z.unknown().optional(),
    message: z.object({ content: z.union([z.string(), z.array(ContentPart)]) }).passthrough().optional(),
  })
  .passthrough();

export type CheckResult = {
  ok: boolean;
  reasons: string[];
  resultText: string;
  toolUses: string[];
  events: number;
  badLines: number;
};

export function parseStream(text: string) {
  const events: z.infer<typeof Event>[] = [];
  let badLines = 0;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      const parsed = Event.safeParse(JSON.parse(line));
      if (parsed.success) events.push(parsed.data);
      else badLines++;
    } catch {
      badLines++;
    }
  }
  return { events, badLines };
}

export function checkRun(text: string, exitCode = 0): CheckResult {
  const { events, badLines } = parseStream(text);
  const reasons: string[] = [];
  const toolUses: string[] = [];
  for (const e of events) {
    const c = e.message?.content;
    if (e.type === "assistant" && Array.isArray(c)) {
      for (const p of c) if (p.type === "tool_use" && typeof (p as any).name === "string") toolUses.push((p as any).name);
    }
  }
  const results = events.filter((e) => e.type === "result");
  const last = results[results.length - 1];
  let resultText = "";
  if (!last) reasons.push("nessun evento result nello stream");
  else {
    if (last.subtype && last.subtype !== "success") reasons.push("result subtype " + last.subtype);
    if (last.is_error) reasons.push("result is_error");
    resultText = typeof last.result === "string" ? last.result : "";
    if (!resultText.trim()) reasons.push("result vuoto");
  }
  if (exitCode !== 0) reasons.push("claude exit " + exitCode);
  if (events.length === 0) reasons.push("stream vuoto o non JSON");
  return { ok: reasons.length === 0, reasons, resultText, toolUses, events: events.length, badLines };
}
