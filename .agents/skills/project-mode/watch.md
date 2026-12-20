# Waiting for GitHub

First verify the PR base, head, merge candidate, required checks and exact run ID and attempt. Check the required gates in PROJECT.md. Never start a workflow to obtain a status.

## Pending PR checks

Prefer a native event wait. With supported GitHub CLI, set PR_URL to the verified PR URL and run locally with a bounded timeout.

```bash
gh event listen --resource "$PR_URL" \
  --event com.github.pull_request.check_suite.status.changed.v1,com.github.pull_request.head.changed.v1,com.github.pull_request.state.changed.v1 \
  --timeout 2m > /dev/null
```

Recheck live state on attachment when possible, then after each wake, disconnect or timeout (exit 8). Events can be missed or duplicated. Compare the candidate, run, attempt, status and conclusion with the last observation. Suppress unchanged output. On a new head, base or attempt, resolve the current candidate and gates again. If events are unavailable or time out, switch to the exact run below. If no run exists, inspect triggers and pending gates.

## Staging pushes and fallback

Use a local blocking wait, keeping refresh output out of model context. RUN_ID must identify the verified run.

```bash
gh run watch "$RUN_ID" --exit-status --interval 30 > /dev/null
```

Preserve the exit status. On return, interruption or transport error, fetch [compact live results](context.md) and confirm the revision and attempt again. A wake, successful wait or missing result never proves PASS. Inspect incomplete, cancelled or skipped mandatory checks directly. For failure fetch only the failed step first. Report the step, first actionable error and evidence link. Expand if unclear. Follow the existing repair and retry rules. Confirm release health separately after deployment.
