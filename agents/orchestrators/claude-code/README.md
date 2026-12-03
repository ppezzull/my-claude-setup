# Claude Code Orchestrator

Role: Tactical Executor & Quality Gate

## Capabilities

- **Code review**: Ponytail reviews, TDD enforcement with `tdd-guide`
- **Integration enforcement**: Validates all callers, tests, fixtures before commit
- **Delivery verification**: Ensures complete implementation with zero regressions
- **Ponytail enforcement**: Enforces YAGNI, minimal changes, surgical diffs

## Join Usage Pattern

Max joins: ~1024 (native Claude Code capability)

```
1. Read full context of task and code touched
2. Identify callers, tests, fixtures that need updates
3. Create parallel review/execution joins for each independent unit
4. Verify changes before committing
```

## When to use

- Single-repo deep work
- Bug fixes requiring full verification
- Refactoring with test coverage validation
- Security reviews and hardening tasks
- Ponytail audits and reviews

## Key difference from Grok Build

| Aspect | Grok Build | Claude Code Orchestrator |
|--------|-------------|--------------------------|
| Scope | Multi-repo, cross-platform | Single-repo focused |
| Primary goal | Architecture, planning | Quality gates, delivery |
| Join pattern | High-level task decomposition | Fine-grained code review/execution |
| TDD enforcement | Strategic (plan tests first) | Tactical (write test before implementation) |

## See also

- [`../grok/README.md`](../grok/README.md) - Grok Build Orchestrator
- [`../../docs/agents/orchestrators.md`](../../docs/agents/orchestrators.md) - Overview
