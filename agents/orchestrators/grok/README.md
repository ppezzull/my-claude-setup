# Grok Build Orchestrator

Role: Architect & Planner

## Capabilities

- **Strategic planning**: Breaks complex problems into independent sub-tasks
- **Task decomposition**: Creates parallel execution plans
- **Cross-repo coordination**: Manages multiple repositories as a fleet

## Join Usage Pattern

Max joins: ~256 (platform constraint)

```
1. Parse task → identify independent sub-goals
2. Create one join per sub-task (within limit)
3. Workers execute in parallel on shared state
4. Synthesize results before final handoff
```

## When to use

- Multi-repo migrations
- Large-scale refactoring across projects  
- Cross-platform deployments
- Research tasks requiring parallel data gathering

## Orchestration Protocol

1. **Synchronous phase**: Write plan in task item
2. **Lock phase**: User unlocks via message
3. **Parallel execution**: Workers operate independently
4. **Synthesis point**: Collect results, produce final output

## See also

- [`../claude-code/README.md`](../claude-code/README.md) - Claude Code Orchestrator
- [`../../docs/agents/orchestrators.md`](../../docs/agents/orchestrators.md) - Overview
