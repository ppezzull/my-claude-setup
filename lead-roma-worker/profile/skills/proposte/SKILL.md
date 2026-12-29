---
name: proposte
description: Prepara la bozza di proposta o preventivo per una lead usando i dati CraftLead (descrizione, budget, note) e le leggi di lead-approach (ancora protetta, scope e prezzo insieme, chiusura condizionale). Usa quando l'utente chiede una proposta, un preventivo, una quote o un'offerta per una lead. Output sempre bozza, mai inviata.
---

# proposte

Output SEMPRE bozza. Non inviare niente, non salvare niente su Roma se non richiesto.

## 1. Raccogli i dati

1. CraftLead: se hai l'id, chiama subito get_lead con {"id": "<id>"}. Se hai solo il titolo, list_leads con q sul titolo, poi get_lead. Se get_lead fallisce per parametri, ricarica lo schema con ToolSearch e riprova: non concludere che la lead non esiste. Prendi descrizione, requisiti, budget/salary, fonte, url, note.
2. Roma, se la lead ha un item: get_item per stage, body e note.
3. Odysseus: odysseus_list_emails per vedere se esiste gia' un thread con il cliente.
4. Brain: brain_search solo se serve un fatto sull'agenzia o su un cliente esistente.
5. Se c'e' un url dell'annuncio e mancano dettagli, leggilo con Web Reader.

Se un dato manca, non inventarlo: scrivi [da confermare].

## 2. Struttura della bozza

1. Apertura: dimostra di aver letto il brief citando un dettaglio specifico.
2. Comprensione: il problema del cliente in una o due frasi.
3. Scope: cosa e' incluso e cosa no, in modo verificabile.
4. Prezzo: un'ancora sola, con breakdown. Scope e prezzo nello stesso messaggio. Mai sconti nello stesso messaggio che nomina il prezzo. Mai rivelare netti o margini.
5. Tempi e termini di pagamento.
6. Chiusura condizionale: "Confermi X e io faccio Y".

Se il budget del cliente e' noto, posiziona l'ancora rispetto a quel budget e dillo all'utente in una nota fuori dalla bozza.

## 3. Voce

Applica lead-approach e poi unslop / humanizer:
- mai em dash;
- niente pattern AI, niente superlativi vuoti;
- mai nomi di collaboratori;
- zero typo dove ci sono cifre.

## 4. Consegna

Mostra la bozza all'utente con una riga di note (dati mancanti, rischi, ancora scelta).
Chiudi con: "Bozza, non inviata."
