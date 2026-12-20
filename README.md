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

## Run the workflow tools

Read the [architecture map](docs/architecture.md) for the delivery flow, scope register, review process and skill selection. Git, Node.js 22+ and npm are sufficient. TypeScript is a development dependency used for source navigation.

```sh
npm ci --ignore-scripts
npm test
npm run session -- read first-task
npm run session -- save first-task new plan "Define acceptance criteria" PROJECT.md
npm run session -- read first-task
```

The save returns a revision. Use that value in place of REV in `npm run session -- clear first-task REV` when finished. Checkpoints stay local. See [recovery](.agents/skills/project-mode/recovery.md) before resuming work.

Run `npm run status:check` for document checks alone. The [GitHub workflow](.github/workflows/workflow-checks.yml) runs the full helper suite on pull requests and pushes to main. Add application checks separately.

## Optional integrations

- [OpenAI Docs](.agents/skills/openai-docs/SKILL.md) includes its upstream [license](.agents/skills/openai-docs/LICENSE.txt) and reference helpers. Use it for projects that integrate OpenAI. The core workflow works offline after npm installation.
- [Claude Code settings](examples/claude/settings.json) are opt-in. Review the scripts in [scripts/hooks](scripts/hooks) before merging the example into .claude/settings.json. One hook reminds the agent about verification. The other rejects Codex exec commands without stdin redirected from /dev/null. Omit the second if you pipe prompts over stdin.
- For UI projects, fill in [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md). The Impeccable installation and its machine-specific hooks are optional and excluded. Install the design skill separately if your project uses it.
