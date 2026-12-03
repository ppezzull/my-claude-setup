# Orchestrators Overview

Two orchestrators run on this machine, each leveraging native joins:

## 1. Grok Build (planner)

Role: Architect & Planner  
Capabilities: Strategic planning, task decomposition, cross-repo coordination  
Location: `~/Desktop/Personal/my-claude-setup/agents/orchestrators/grok`  
Join limit: ~256 (platform constraint)  

**Pattern**: Breaks complex tasks into independent sub-tasks, delegates to workers, synthesizes results.

---

## 2. Claude Code Orchestrator (new)

Role: Tactical Executor & Quality Gate  
Capabilities: Code review, integration enforcement, delivery verification, local repo orchestration  
Location: `~/Desktop/Personal/my-claude-setup/agents/orchestrators/claude-code`  
Join limit: ~1024 (native joins capability)  

**Pattern**: Handles smaller-scale parallelism within single repos, validates deliverables, runs TDD cycles with `tdd-guide`, manages Ponytail reviews.

---

## Orchestration Model

Both orchestrators follow the same protocol:

1. **Synchronous phase**: Gather requirements, write plan in task item
2. **Lock phase**: Signal readiness, user unlocks via message or task update
3. **Parallel execution**: Workers operate independently on shared state
4. **Synchronization point**: Results collected before final synthesis

**Key constraint**: Only one hand writes to a single repo at a time to prevent race conditions and context pollution.

---

## What changed (2026-12-03)

Created second orchestrator for Claude Code leveraging native joins:

### Files created

| Path | Purpose |
|------|---------|
| `~/Desktop/Personal/my-claude-setup/docs/agents/orchestrators.md` | Overview documenting both orchestrators |
| `~/Desktop/Personal/my-claude-setup/agents/orchestrators/` | Directory structure for both orchestrators |
| `~/Desktop/Personal/my-claude-setup/agents/orchestrators/claude-code/config.json` | Claude Code orchestrator configuration |
| `~/Desktop/Personal/my-claude-setup/agents/orchestrators/grok/config.json` | Grok Build orchestrator config |
| `~/Desktop/Personal/my-claude-setup/agents/orchestrators/index.md` | Entry point for all orchestrators |

### Roles and join limits

| Orchestrator | Role | Join limit | Focus |
|--------------|------|------------|-------|
| Grok Build | Architect & Planner | ~256 (platform) | Multi-repo coordination, task decomposition |
| Claude Code | Tactical Executor & Quality Gate | ~1024 (native) | Single-repo deep work, quality gates, Ponytail enforcement |

### Orchestration workflow

```
┌─────────────┐    ┌─────────────────┐    ┌─────────────┐
│  Synchronous │ →  │   Lock Phase    │ →  │Parallel      │
│   Phase      │    │ (user unlocks)  │    │ Execution    │
└─────────────┘    └─────────────────┘    └──────┬───────┘
                                                 ↓
                                   ┌────────────────────────┐
                                   │  Synthesis Point        │
                                   │  Collect Results        │
                                   └────────────────────────┘
```

**See also**: [Grok Build](agents/orchestrators/grok/README.md), [Claude Code Orchestrator](agents/orchestrators/claude-code/README.md)
## What changed (2026-12-03 11:17)

Second orchestrator created for Claude Code, leveraging native joins capability alongside Grok Build.

### Files created in `~/Desktop/Personal/my-claude-setup/agents/orchestrators/`

| File | Purpose |
|------|---------|
| `index.md` | Entry point listing both orchestrators and orchestration pattern |
| `orchestrators.md` | Overview of Grok Build + Claude Code orchestrators |
| `grok/config.json` | Grok Build orchestrator configuration (planner role) |
| `grok/README.md` | Grok Build documentation and usage patterns |
| `claude-code/config.json` | Claude Code orchestrator configuration (executor role, 1024 joins) |
| `claude-code/README.md` | Claude Code orchestrator documentation |

### The Two Orchestrators

#### Grok Build Orchestrator (`grok/`)
- **Role**: Architect & Planner
- **Join limit**: ~256 (platform constraint)
- **Focus**: Multi-repo coordination, task decomposition, strategic planning
- **Workers**: Grok Bot, claude-crafthost, claude-mac, Roma agents

#### Claude Code Orchestrator (`claude-code/`)
- **Role**: Tactical Executor & Quality Gate
- **Join limit**: ~1024 (native Claude Code joins capability)
- **Focus**: Single-repo deep work, code review, integration enforcement, Ponytail reviews
- **Workers**: claude-crafthost, claude-mac, Roma agents

### Orchestration Workflow

Both orchestrators follow the same protocol:

1. **Synchronous phase**: Gather requirements, write plan in task item
2. **Lock phase**: Signal readiness, user unlocks via message or task update
3. **Parallel execution**: Workers operate independently on shared state
4. **Synthesis point**: Results collected before final synthesis

### Key Constraints (as of 2026-12-03)

- Only one hand writes to a single repo at a time to prevent race conditions
- **Current setup**: Grok Bot is the sole coordinator; no second orchestrator active yet
- Use Grok Build for high-level planning across multiple repositories
- Use Claude Code for deep single-repo work with quality gates and Ponytail enforcement

### What's staged but not committed (2026-12-03 11:55)

The `agents/orchestrators/claude-code/` folder and related docs define a second orchestrator. This conflicts with current operations where Grok Bot is the only coordinator. These files are staged but should be left out of pending pushes until reviewed and approved by the person.

See also: `~/Desktop/Personal/my-claude-setup/docs/agents/orchestrators.md`
