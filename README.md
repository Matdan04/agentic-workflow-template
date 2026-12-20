# Agentic workflow starter

Give a coding agent a project brief, a way to choose the right amount of process, and a record of what actually passed. Use this with an empty project or copy the pieces into an existing one after comparing its instructions.

## Start a project

1. Choose **Use this template → Create a new repository** on GitHub. Select the owner and visibility for the new project. Clone it and open the root in your coding agent.
2. Fill in [PROJECT.md](PROJECT.md). Start with one user outcome and the command that will prove it. Leave unknowns explicit.
3. Paste the prompt below. Replace the example with your first task.

> Read AGENTS.md and PROJECT.md. Plan the smallest working version of a reading list where I can add a title and see it after reopening the app. Include one empty-input case. List open decisions before coding. Stop after the plan.

4. Review the plan, then ask the agent to implement it and run the checks. Use the [PR template](.github/pull_request_template.md) for the handoff.

## What's here

| File | Use it for |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Day-to-day rules and risk levels |
| [Workflow](docs/agent-workflow.md) | Planning, testing, independent review and repair |
| [Project Mode](.agents/skills/project-mode/SKILL.md) | Longer work and resuming an interrupted task |
| [Task](docs/templates/task.md) · [Decision](docs/templates/decision.md) · [Evidence](docs/templates/evidence.md) | Durable records when a task needs them |
| [Issue template](.github/ISSUE_TEMPLATE/task.md) | Acceptance criteria in GitHub Issues |

No package installation, tracker, cloud service or model subscription is required for these files. Agents without skill discovery can read the linked instructions directly.

Run `node scripts/check-workflow.mjs` with Node.js 22+ from the root to check the starter files and relative Markdown links. This checks the workflow documentation only. Add your own application checks in PROJECT.md.
