// Estrazione della sezione comando dal body dell'item, come il bridge oralpro:
// il prompt viene SOLO dal body (sezione "## Comando attuale"), mai dalla chat.
// Gli handle di riga di Roma ("[bq65s] ") vengono tolti prima.

export function stripHandles(body: string): string {
  return body.replace(/\[[a-z0-9]{4,6}\]\s*/g, "");
}

export function itemBody(item: unknown): string {
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    if (typeof o.body === "string" && o.body) return o.body;
    if (o.item && typeof o.item === "object") return itemBody(o.item);
    if (Array.isArray(o.content)) {
      return o.content.map((p) => (p && typeof p === "object" ? String((p as any).text ?? "") : String(p))).join("");
    }
  }
  return typeof item === "string" ? item : "";
}

export function extractCommand(body: string, heading = "## Comando attuale"): string | null {
  const clean = stripHandles(body);
  const start = clean.indexOf(heading);
  if (start < 0) return null;
  const rest = clean.slice(start);
  const m = /\n## /.exec(rest.slice(3));
  const section = m ? rest.slice(0, m.index + 3) : rest;
  const out = section.trim();
  return out.length ? out : null;
}

/** Vero solo se il comando chiede esplicitamente di salvare la lead su Roma. */
export function commandAsksRomaWrite(command: string): boolean {
  return /\b(salva|salvare|salvala|save)\b[^\n]{0,60}\b(roma|lead)\b|\b(roma)\b[^\n]{0,40}\b(salva|salvare|save)\b/i.test(command);
}

export function buildPrompt(itemId: string, command: string, allowWrite: boolean): string {
  const lines = [
    "Sei il profilo claude-craftlead. Esegui il comando qui sotto, preso dal body dell'item Roma.",
    "Item id: " + itemId,
    "Prima di parlare di una lead leggi i suoi dati con il MCP CraftLead (sola lettura).",
    "Per conoscenza su clienti e progetti cerca nel Brain (brain_search).",
    allowWrite
      ? "Il comando chiede esplicitamente di salvare su Roma: puoi creare o aggiornare l'item della lead."
      : "Non scrivere su Roma: nessuna modifica a item, nessuna chat. Rispondi solo con l'esito.",
    "Non inviare mail: le bozze restano bozze.",
    "Chiudi con un esito breve in italiano: cosa hai letto, cosa hai fatto, eventuali strumenti mancanti.",
    "",
    command,
  ];
  return lines.join("\n") + "\n";
}
