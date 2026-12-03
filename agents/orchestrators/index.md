# Orchestrators Directory

This directory hosts two orchestrator configurations that leverage native joins capability.

## The Two Orchestrators

### 1. Grok Build Orchestrator (`grok/`)

- **Role**: Architect & Planner
- **Join limit**: ~256 (platform constraint)
- **Focus**: Strategic planning, task decomposition, cross-repo coordination
- **Workers**: Grok Bot, claude-crafthost, claude-mac, Roma agents

### 2. Claude Code Orchestrator (`claude-code/`)

- **Role**: Tactical Executor & Quality Gate  
- **Join limit**: ~1024 (native Claude Code joins capability)
- **Focus**: Code review, integration enforcement, delivery verification
- **Workers**: claude-crafthost, claude-mac, Roma agents

## Orchestration Pattern

Both orchestrators follow the same protocol:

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

## Usage

For complex tasks requiring parallel execution:

1. Use **Grok Build** for high-level task decomposition across multiple repositories
2. Use **Claude Code** for deep single-repo work with quality gates and Ponytail enforcement

## See also

- [`docs/agents/orchestrators.md`](../../docs/agents/orchestrators.md) - Detailed overview
