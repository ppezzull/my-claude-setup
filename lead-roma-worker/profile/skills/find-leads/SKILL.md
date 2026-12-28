---
name: find-leads
description: Trova e qualifica lead per Craftale sullo stack CraftLead v2. Usa il MCP CraftLead in sola lettura per elencare e leggere le lead gia' raccolte dalla pipeline (13 fonti, ciclo fetch + export ogni 6 ore, gate export Roma), le valuta con i red flag e propone il passo successivo. Usa quando l'utente chiede di trovare lead, vedere le lead nuove, fare lead generation o scegliere quali lead seguire.
---

# find-leads (stack CraftLead v2)

Trova, qualifica, proponi. Questa skill non invia mai messaggi e non modifica lead.
Le lead si modificano dalla dashboard CraftLead.

## 1. Da dove arrivano le lead

La pipeline CraftLead v2 gira da sola nel worker (container con cron):

- 13 fonti (adapter in sdk/src/modules/lead-sources: LinkedIn, Malt, Arc.dev, Freelancer, Indeed, Glassdoor, Google Jobs, SearXNG discovery, SerpAPI, Apify e le altre).
- Ogni 6 ore il runner sync-match fa fetch di tutte le fonti, dedupe per fingerprint, classificazione kind (commission / employment), triage deterministico, giudice LLM sul tier review, scoring, poi l'export verso Roma.
- Gate export Roma: una lead passa solo se supera minScore, e' piu' recente di maxAgeDays e rientra nel cap per giro. L'export e' create-only: una lead gia' esportata ha un roma_item_id.
- Il MCP CraftLead e' in sola lettura: list_leads, get_lead, web_search, system_health.

Non serve avviare niente in locale: la pipeline e il worker girano sul server. Se il MCP non risponde, dillo in una riga e fermati.

## 2. Trova le lead

1. list_leads con i filtri utili: kind (commission per le commesse), minScore, sinceDays, source, q per una parola chiave, sortBy score.
2. Per ogni candidata interessante, get_lead con l'id: descrizione completa, requisiti, budget, url, trust score.
3. Se serve capire l'annuncio originale, leggi l'url con Web Reader.

## 3. Qualifica

- Pagamento non verificato o cliente nuovo senza dettagli verificabili: scarta.
- Budget sotto 300 euro: debole, segnalo.
- Scope piu' largo del budget dichiarato: segnalo.
- Offerte di lavoro dipendente: fuori da questa lane.
- Tieni: stack in linea (TypeScript, Next.js, Supabase, agenti AI, security review), deliverable chiaro, budget adeguato, cliente verificabile.
- Per il triage rapido usa la skill lead-approach (protocollo 30 secondi).

## 4. Riporta

Per ogni lead tenuta: id, titolo, fonte, score/tier, budget, perche' e' interessante, red flag, passo proposto. Se la lead ha un item su Roma, puoi leggerne stage e chat. Salvare una lead su Roma solo se l'utente lo chiede.

## 5. Bozze

Se l'utente chiede una risposta o una proposta: skill lead-approach, poi unslop / humanizer, oppure proposte per un preventivo. Output sempre bozza.
