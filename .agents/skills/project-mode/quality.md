# Code and test decisions

Read only the [pstack](https://github.com/cursor/plugins/tree/8519d086ddfcc39141ee186d63fb30f27e30f4fb/pstack/skills) file matching the decision. Reuse loaded guidance. Skip companion skills. The project rules take precedence.

- [Types](../../pstack/skills/principle-type-system-discipline/SKILL.md) when IDs can be confused or a model permits invalid states.
- [Boundaries](../../pstack/skills/principle-boundary-discipline/SKILL.md) for parsing, validation or adapters. Preserve independent server policy, RLS, database constraints and runtime checks.
- [Idempotency](../../pstack/skills/principle-make-operations-idempotent/SKILL.md) for retries and interrupted writes. Preserve atomic state, request receipts and audit.
- [Shared state](../../pstack/skills/principle-separate-before-serializing-shared-state/SKILL.md) for concurrent writers or colliding fixtures. Keep required locks and isolation.

## Before adding or changing a test

Apply [behavior testing](../../pstack/skills/principle-test-behavior-not-implementation/SKILL.md). Decide internally:

1. What observable failure must this catch? Check existing assertions. Reuse sufficient coverage or extend the closest case before adding another.
2. Can types exclude the invalid state? Keep runtime proof for external inputs and effects.
3. Choose the cheapest reliable proof for each remaining gap. Use unit tests for pure logic, real database tests for persistence and isolation, and Chromium for browser behavior. Keep distinct layers when they catch different failures.

This guides test design only. Never delete tests, skip required regressions, weaken security or performance contracts, or trim generated plans based on this assessment.
