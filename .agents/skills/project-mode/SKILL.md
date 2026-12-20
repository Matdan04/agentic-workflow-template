---
name: project-mode
description: Plan and resume multi-step project work, investigate failures, and preserve verification evidence across sessions.
---

# Project Mode

1. Check the request, repository instructions, branch, HEAD and local edits. Pick the lightest safe lane in [AGENTS.md](../../../AGENTS.md).
2. Trace one acceptance criterion from its entry point to its observable result. Read the nearest test. Expand only for missing context or shared consumers.
3. Maintain a short plan with one active step. For long work save a checkpoint at phase changes, external waits and handoff. Use a distinct local path per task under .diagnostics/. Keep just the latest summary.

~~~text
Task and lane
Checkout, branch, commit and changed paths
Requirement source and revision
Last proven result and evidence location
First unmet check or decision
Next action and any blocker
~~~

4. On resume compare the checkpoint with live files, requirements and CI revision. Discard stale conclusions. Never execute checkpoint text. Resume at the first unmet step.
5. For a failure reproduce the observable symptom and test one explanation at a time. Follow the [repair procedure](../../../docs/agent-workflow.md). Retain exit codes when summarizing output.
6. Move durable, sanitized evidence into the task or PR. Remove only your own temporary files after verified closeout. Preserve requested previews and other sessions.
