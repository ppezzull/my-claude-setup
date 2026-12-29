---
name: cover-letter
description: >
  Generate a tailored formal cover letter for a job. Reads ppezz's verified
  facts from the Craftale Brain (brain-mcp) at runtime. Drafts only, never
  sends. Use when asked to write a cover letter, a candidatura, an application
  email, or to apply to a job posting.
version: 2.4.0-craftlead
---

# Cover Letter — ppezz

Lettere di candidatura a un lavoro dipendente. I fatti non stanno qui. Si
leggono dal Brain Craftale al momento dell'uso (brain_search / brain_read).
Qui c'è solo il metodo, scelto da ppezz il 30/11/2026. Il CV porta le prove.
La lettera non le ripete e non rispiega all'azienda il suo stesso annuncio.

## Input necessari (chiedili se mancano)

1. **Annuncio**: URL o testo della posizione
2. **Azienda**: profilo o il permesso di ricercarla online (2-3 fonti, ultimo
   anno)
3. **Lingua**: inglese per aziende estere o role internazionali, italiano per
   il resto
4. **Destinatario**: nome e indirizzo se l'annuncio li dà. Se manca il nome,
   chiedilo prima di inventarne uno

## Fase 1 — Leggi il Brain (fonti runtime, sempre fresche)

Leggi queste note del Brain Craftale prima di scrivere una parola:

| Cosa | Dove (Brain Craftale, via brain_read) |
|---|---|
| Identità, esperienza, stack, progetti Craftale | `10-company/pietro-jairo-pezzullo.md` (profilo canonico dal CV, set 2026) |
| Azienda, positioning, cosa vende | `10-company/profilo-craftale.md` |
| Progetti e prodotti (portfolio) | `30-projects/`, `40-sales/craftlead-piattaforme.md` (brain_search per nome progetto) |
| Lettera di riferimento validata (se serve un esempio) | `00-inbox/2026-11-27-call-prep-studio-legale-acp.md` (brain_search "candidatura" per altre) |
| CV master | non in questo Brain: se serve il PDF, chiedilo a ppezz |

Se un fatto non c'è nel Brain, chiedi a ppezz. Un numero che non c'è resta
fuori. Il vault pezbrain citato dalla skill originale qui non esiste.

## Fase 2 — Estrai e scegli

1. Dall'annuncio: il ruolo, la sede, e gli strumenti che il CV non dice
2. Una frase di gap solo se l'annuncio chiede uno strumento che ppezz non ha
   usato. Non inventare l'uso. Se non c'è un gap, la frase non si scrive

## Fase 3 — Scrivi la lettera formale

Intestazione, poi il corpo.

```
Pietro Jairo Pezzullo
email
linkedin
città

data

Nome
Azienda
email del destinatario

Dear Nome,

[corpo]

Sincerely,
Pietro Jairo Pezzullo
```

Corpo, in quest'ordine:

1. Il ruolo, da dove, e da quando può iniziare
2. Una frase semplice su cosa gli piace del lavoro, con parole sue, e perché
   i progetti esistono. Poi rimanda al CV per i dettagli
3. Se serve, la frase di gap. Una sola
4. Chiusura breve e umana

80-130 parole nel corpo, dopo Dear e prima di Sincerely. Plain text, parole
semplici. Né telegrafica né solenne. Niente riepilogo di progetti. Niente
rilettura dell'annuncio. Niente domanda che mostra di aver studiato la loro
operatività.

Quando il PDF su misura è allegato, la lettera non contiene l'URL del sito
personale. Niente "Please find my resume attached".

## Standard di stile (vincolanti, sempre)

1. **Unslop** prima della consegna. Ciò che trova si sistema
2. **human-writing** sui testi più lunghi o delicati
3. Nel corpo, niente em dash, niente parentesi, niente duepunti. Virgole e
   punti fermi
4. Fatti solo dal Brain, o da un controllo dal vivo se il Brain è in stallo.
   Niente cifre inventate
5. Niente nomi di clienti sotto NDA. Niente rate
6. Bozza soltanto. ppezz invia lui

## Fase 4 — Qualità e consegna

1. Audit unslop e sistema ciò che trova
2. Conta le parole del corpo e resta in 80-130
3. Presenta la bozza a ppezz con le fonti usate. Mai inviare senza il suo OK
   esplicito

## Varianti

- **Proposta freelance**: segui la skill `proposte` di questo profilo al
  posto di questa struttura
- **Follow-up post invio**: 3-4 righe, data dell'invio, una novità concreta,
  una domanda facile. Mai scusarsi due volte
