import { describe, expect, test } from "bun:test";
import { commandAsksRomaWrite, extractCommand, stripHandles } from "../src/command";
import { checkRun } from "../src/check-run";
import { changed, splitParts } from "../src/ensure-post";

describe("extractCommand", () => {
  test("prende solo la sezione Comando attuale, anche con handle Roma", () => {
    const body = "[bq65s] ### Obiettivo\nbla\n[b1sx6] ## Comando attuale\nLeggi la lead X\n[bd7lk] ## Dopo\naltro";
    expect(extractCommand(body)).toBe("## Comando attuale\nLeggi la lead X");
  });
  test("assente -> null", () => {
    expect(extractCommand("## Altro\nciao")).toBeNull();
  });
  test("stripHandles", () => {
    expect(stripHandles("[abc12] testo")).toBe("testo");
  });
  test("scrittura solo se chiesta", () => {
    expect(commandAsksRomaWrite("Salva la lead su Roma")).toBe(true);
    expect(commandAsksRomaWrite("Riassumi la lead")).toBe(false);
  });
});

describe("checkRun", () => {
  const ok = [
    JSON.stringify({ type: "system", subtype: "init" }),
    JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "mcp__brain__brain_search" }] } }),
    JSON.stringify({ type: "result", subtype: "success", is_error: false, result: "fatto" }),
  ].join("\n");
  test("verde", () => {
    const r = checkRun(ok, 0);
    expect(r.ok).toBe(true);
    expect(r.toolUses).toEqual(["mcp__brain__brain_search"]);
  });
  test("rosso senza result", () => {
    expect(checkRun(JSON.stringify({ type: "system" }), 0).ok).toBe(false);
  });
  test("rosso se is_error", () => {
    expect(checkRun(JSON.stringify({ type: "result", subtype: "success", is_error: true, result: "x" }), 0).ok).toBe(false);
  });
  test("rosso se exit non zero", () => {
    expect(checkRun(ok, 1).ok).toBe(false);
  });
});

describe("ensure-post", () => {
  test("changed", () => {
    expect(changed({ bodyVersion: 1, chatIds: ["a"] }, { bodyVersion: 1, chatIds: ["a"] })).toBe(false);
    expect(changed({ bodyVersion: 1, chatIds: ["a"] }, { bodyVersion: 2, chatIds: ["a"] })).toBe(true);
    expect(changed({ bodyVersion: 1, chatIds: ["a"] }, { bodyVersion: 1, chatIds: ["a", "b"] })).toBe(true);
  });
  test("split sotto il cap", () => {
    const parts = splitParts("parola ".repeat(200));
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(420);
  });
});
