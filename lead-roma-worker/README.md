# lead-roma-worker (DEVE-32 Fase A)

Profilo managed agent claude-craftlead e bridge Roma in TypeScript.

## Profilo

- Launcher: bin/claude-craftlead (symlink in ~/.local/bin). Config dir dedicato ~/.claude-craftlead.
- Rigenera settings da ~/.claude come bin/claude-local, senza env del provider, plugin disattivati, skillListingBudgetFraction 0.03.
- Modello: AI_BASE_URL e AI_MODEL (se assenti nell'ambiente, letti per nome da CraftLead frontend/.env.local). Token proxy dal portachiavi, servizio claude-local-proxy, oppure AI_API_KEY.
- Headless (-p): --permission-mode dontAsk e allowlist di sole letture.
- MCP: profile/mcp-profile.json, copiato in ~/.claude-craftlead. Roma via roma-bridge mcp (identita' claude-mac, vedi nota), Brain via bin/brain-mcp-relay (sola lettura, token risolto dentro nebula via ssh, mai sul Mac), CraftLead read-only via mcp-keychain-http (servizio Keychain craftlead-mcp-token), Odysseus via ~/.local/bin/odypezzus-mcp (il launcher odysseus-functions-mcp punta a un file rimosso), web-reader e zai-mcp-server riusati dalla config della home.
- CLAUDE.md: profile/CLAUDE.md. Skills: symlink; find-leads riscritta e proposte nuove in profile/skills.

## Bridge

    bun src/cli.ts --item <id> --dry-run
    bun src/cli.ts --item <id> --publish   # pubblica l'esito se body e chat non sono cambiati

Default dry-run: nessuna scrittura su Roma. Il prompt viene solo dalla sezione "## Comando attuale" del body.
Le scritture Roma del modello sono vietate salvo --publish e comando che chiede esplicitamente di salvare.

    bun run build && bun test
