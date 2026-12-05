# tmux — persistenza degli agenti

Il server tmux è un demone: gli agenti non vivono nel terminale. Il LaunchAgent
lo avvia al login; `continuum` salva tutto ogni 15 minuti. Il restore automatico
è **spento** (2026-12-05): al login non riparte nessun agente, nascono quando lanci
`claude` nella cartella (per riprendere la conversazione: `claude -c`). Per
ripristinare tutto a mano: `prefix C-r`, o `@continuum-restore 'on'`.
`resurrect` mappa il processo `claude` su `claude -c` quando ripristini.

## File

| File | Destinazione | Cosa fa |
|---|---|---|
| `tmux.conf` | `~/.tmux.conf` (→ **symlink** a [ppezzull/My-Tmux-conf](https://github.com/ppezzull/My-Tmux-conf), `git pull` = deploy) | dracula + resurrect/continuum + `@resurrect-processes ' ~claude->claude -c'`. Il file qui è copia di riferimento |
| `tmux-agents-boot.sh` | `~/bin/` | avvia il server al login. **PATH esplicito**: launchd parte con ambiente minimale — senza, gli MCP (npx) muoiono dentro le sessioni |
| `com.ppezz.tmux-agents.plist` | `~/Library/LaunchAgents/` | `RunAtLoad` → boot script |

## Verify dopo l'install

```bash
tmux ls                                  # server vivo
tmux show -gv @continuum-restore         # off (lazy restore)
# dentro una sessione:
command -v npx && echo "MCP ok"          # PATH buono
```

## Note operative

- `tmux new -A -s nome` = "attacca se esiste, altrimenti crea" — cuore di tutto
- Save/restore manuali: `prefix C-s` / `prefix C-r`
- I salvataggi vivono in `~/.local/share/tmux/resurrect/` (XDG, tmux >= 3.2;
  su versioni vecchie `~/.tmux/resurrect/`)
- Se una sessione resta "appesa" dopo restore: `tmux kill-session -t <nome>` e
  ricrea — il contesto è nel transcript, `claude -c` lo riprende
