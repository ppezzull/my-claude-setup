// Equivalente TS di roma-ensure-post: snapshot prima, check dopo.
// Un giro conta come pubblicato solo se body o chat dell'item sono cambiati.
// Se non e' cambiato niente, pubblica l'esito finale nella chat dell'item.
// Pubblica solo se publish=true (mai in dry-run).
import type { RomaClient } from "./roma-client.js";

export type Snapshot = { bodyVersion: number | string | null; chatIds: string[] };

export async function snapshot(roma: RomaClient, itemId: string): Promise<Snapshot> {
  const item = await roma.callJson<any>("get_item", { itemId });
  const chat = await roma.callJson<any>("read_chat_messages", { artifactId: itemId });
  const msgs: any[] = Array.isArray(chat?.messages) ? chat.messages : [];
  return { bodyVersion: item?.bodyVersion ?? item?.item?.bodyVersion ?? null, chatIds: msgs.map((m) => String(m.id)) };
}

export function changed(before: Snapshot, after: Snapshot): boolean {
  if (before.bodyVersion !== after.bodyVersion) return true;
  const seen = new Set(before.chatIds);
  return after.chatIds.some((id) => !seen.has(id));
}

const CAP = 420;

export function splitParts(text: string, cap = CAP): string[] {
  const t = text.trim();
  if (t.length <= cap) return [t];
  const chunks: string[] = [];
  let rest = t;
  while (rest.length > cap - 16) {
    let cut = rest.lastIndexOf("\n", cap - 16);
    if (cut < (cap - 16) / 2) cut = rest.lastIndexOf(" ", cap - 16);
    if (cut < (cap - 16) / 2) cut = cap - 16;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks.map((c, i) => c + " (parte " + (i + 1) + "/" + chunks.length + ")");
}

export type EnsureOutcome = "changed" | "posted" | "would-post" | "nothing";

export async function ensurePost(
  roma: RomaClient,
  itemId: string,
  before: Snapshot,
  resultText: string,
  publish: boolean,
): Promise<EnsureOutcome> {
  const after = await snapshot(roma, itemId);
  if (changed(before, after)) return "changed";
  if (!resultText.trim()) return "nothing";
  if (!publish) return "would-post";
  for (const part of splitParts(resultText)) {
    await roma.callText("post_chat_message", { artifactId: itemId, message: part });
  }
  return "posted";
}
