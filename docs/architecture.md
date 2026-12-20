# How the agent workflow fits together

The project owner supplies the outcome, the repository supplies the engineering constraints, and checks supply evidence. [AGENTS.md](../AGENTS.md) is the entry point. Keep it short and link to specialist guidance.

```mermaid
flowchart TD
    Request[Request or live issue] --> Lane{Assess risk}
    Lane -->|Fast fix| Edit[Smallest working change]
    Lane -->|Standard| Cases[Expected behavior and test cases]
    Lane -->|Full| Spec[Scope and accepted decision]
    Spec --> Cases --> Edit
    Edit --> Focus[Focused tests]
    Focus --> Verify[Verify affected paths]
    Verify -->|Failure| Repair[Reproduce and isolate]
    Repair --> Edit
    Verify -->|Full pass on Full lane| Review[Independent review]
    Review -->|Findings| Repair
    Review -->|Approved| Record[Evidence and handoff]
    Verify -->|Other lanes pass| Record
```

## Where state belongs

| Question | Authority | Update point |
| --- | --- | --- |
| What outcome was requested? | Live issue or [task](templates/task.md) | On approved requirement change |
| Which slice is complete? | [Scope](scope/README.md) | After evidence and review |
| Why this technical approach? | [Accepted decisions](specs/README.md) | Before changing a protected boundary |
| What actually passed? | [Verification record](templates/evidence.md) and CI revision | After each candidate |
| What should the next session do? | Ignored checkpoint | At phase transitions |

## Choose a tool

- [Project Mode](../.agents/skills/project-mode/SKILL.md) selects a playbook. The 14 bundled pstack guides are loaded individually. Their [MIT license](../.agents/pstack/LICENSE.md) travels with them.
- [Recovery](../.agents/skills/project-mode/recovery.md) stores the working tree, branch, commit and optional file fingerprints. Concurrent writers must supply the last revision. A stale save fails.
- [Navigation](../.agents/skills/project-mode/navigation.md) uses TypeScript to locate declarations and references in selected JS or TS sources. For other languages, use the project's own symbol tools.
- [Context](../.agents/skills/project-mode/context.md) summarizes sanitized logs, excerpts, usage and CI results. Inspect the original result before deciding a gate.
- [Verification](verify-recipe.md) connects the test plan to the change. [Review](reviews/README.md) records independent findings.

## Adapt to another stack

Keep the workflow tools in this repository or merge their npm scripts and dev dependency into the application's package. Add product commands separately. Configure issue tracking, CI providers, browser coverage, deployment environments and authorization rules in PROJECT.md. Enable only integrations you can verify. The included GitHub Action exercises the workflow tools only.

For parallel work, use [local coordination](../LOCAL_COORDINATION.md). Where agent delegation is available and authorized, give each worker a goal, allowed files, prohibited operations and expected evidence. Assign browser checks to an operator with the intended session. Verify account, environment and role before interacting. The main agent resolves conflicts and verifies the integrated result.
