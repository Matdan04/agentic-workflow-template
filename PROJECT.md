# Project brief

Update this file as decisions become known. An empty field means unknown.

## Product
- Who uses it and what do they need to finish?
- What is the smallest useful release?
- What stays out of scope?
- Which terms, accessibility needs and design conventions matter?

## Engineering
- Stack, versions and package manager
- Entry points, module boundaries and data ownership
- Sensitive data, roles, permissions and destructive operations
- Approved test environment, fixtures and cleanup

## Source of truth
Use the user's task or a local task record unless a tracker is designated here. Record the location of accepted technical decisions, the target branch, required checks and who can approve releases.

## Commands

| Purpose | Command | Environment |
| --- | --- | --- |
| Workflow documents | `node scripts/check-workflow.mjs` | Node.js 22+ |
| Install and start | | |
| Focused test | | |
| Lint, types and build | | |
| Integration and UI | | |

Record working commands as you establish them. Never interpret a blank row as a passing check.
