# Delivery workflow

## Scope and design

For Standard work, state the expected behavior and the cases that must keep working. For Full work, use the [task record](templates/task.md) or an equivalent issue. If a tracker owns requirements, compare the live criteria at planning, verification and closeout. Pause affected work if the source is unavailable or conflicts with the plan.

Record consequential choices in a [decision record](templates/decision.md). Identify callers, data boundaries, compatibility and rollback. Build one small end-to-end path before widening coverage.

For UI changes, identify the user's goal, existing component, primary action and loading, empty, error and success states. Check the rendered result at relevant widths, with keyboard navigation and visible focus.

## Verify the change

1. Map each criterion to the cheapest check that can disprove it. Test observable outcomes. For a bug, reproduce the failure before fixing it when possible.
2. Run focused tests first. Add integration coverage for persistence, isolation and retries. Check direct access under a denied identity when permissions matter.
3. Run affected project checks from [PROJECT.md](../PROJECT.md). Use isolated fixtures for writes. Keep final inspection read-only. Compare the tested revision and local changes with the candidate.
4. Mark each criterion PASS, FAIL or BLOCKED. Missing prerequisites and skipped required checks stay BLOCKED. Save concise [evidence](templates/evidence.md) for Full work.

## Repair

Preserve the failing case and expected result. Identify the smallest responsible boundary, patch it and rerun the original check unchanged. Repeat affected checks. After two failures with the same explanation, revisit the assumption and inspect new evidence. Escalate scope only if requirements or risk changed. Never weaken a test to obtain a pass.

## Independent review and delivery

For Full work, give a separate reviewer the requirement baseline, exact diff, checks and risks. Ask them to trace each criterion and look for regressions, bypasses and data loss. If no reviewer is available, report review pending. Resolve findings and recheck changed areas on the final revision.

Update user instructions and release notes for visible behavior. Confirm required CI belongs to the current commit. Report pending runs with a link. Stop at the authorized delivery point. If deployment is authorized, verify the released version and its critical path before closing.
