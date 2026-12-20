# Multiple agents and worktrees

Check `git worktree list` and `git status --short --branch`. Assign a distinct checkout and task key for each writer. Agree on ownership before editing shared files. Confirm the base commit before integration.

Use separate test databases, ports and fixture identities where possible. If a resource must be shared, establish a single owner through the team's coordination channel before starting. Record task, checkout, resource and release condition. If ownership is unclear, run isolated checks and leave shared checks pending. Never reset another session's database.

Release resources you created when finished. Preserve requested previews. Store checkpoints only under the ignored diagnostics path in the primary checkout.
