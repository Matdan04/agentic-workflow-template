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
| [Impeccable](.agents/skills/impeccable/SKILL.md) | Design, review and refine interfaces |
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

Run `npm run status:check` for document checks alone. Run `npm test` locally for the full helper suite. Add application checks separately.

## Design a UI with Impeccable

[Impeccable 4.13.2](.agents/skills/impeccable/SKILL.md) is included in this repository. Open the project root in Codex and use `$impeccable` in a prompt. No separate skill installation is needed.

1. Describe your users, primary task and voice in [PRODUCT.md](PRODUCT.md). Use `$impeccable init` if you want the agent to help write the brief.
2. Record existing components, layout conventions and interaction rules in [DESIGN.md](DESIGN.md).
3. Point the agent at a screen or source file. Replace the example paths with your own.

| Goal | Example prompt |
| --- | --- |
| Review a screen | `$impeccable critique src/Home.tsx` |
| Check accessibility, responsiveness and performance | `$impeccable audit src/Settings.tsx` |
| Refine spacing, typography and states | `$impeccable polish src/Checkout.tsx` |

To check which project context the skill sees, run this from the repository root.

```sh
.agents/skills/impeccable/scripts/impeccable context
```

On Windows without a POSIX shell, use the adjacent `impeccable.cmd` launcher. The first run may download a platform-specific engine and verify it against the bundled checksums. Automatic design hooks are off by default.

The bundled [upstream skill](https://github.com/pbakaus/impeccable/tree/skill-v4.13.2) includes its [Apache 2.0 license](.agents/skills/impeccable/LICENSE) and [third-party notices](.agents/skills/impeccable/NOTICE.md).

## Optional integrations

- [OpenAI Docs](.agents/skills/openai-docs/SKILL.md) includes its upstream [license](.agents/skills/openai-docs/LICENSE.txt) and reference helpers. Use it for projects that integrate OpenAI. The core workflow works offline after npm installation.
- [Claude Code settings](examples/claude/settings.json) are opt-in. Review the scripts in [scripts/hooks](scripts/hooks) before merging the example into .claude/settings.json. One hook reminds the agent about verification. The other rejects Codex exec commands without stdin redirected from /dev/null. Omit the second if you pipe prompts over stdin.
