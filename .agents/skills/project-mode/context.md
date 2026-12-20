# Compact reads

Prefer a targeted search when cheaper. For large **sanitized** inputs, run from the checkout root with shell pipefail enabled. Use only on data safe to display. Never pipe credentials or private logs.

```bash
set -o pipefail
node scripts/project-context.mjs lines 40 55 < docs/agent-workflow.md
node scripts/project-context.mjs log < .diagnostics/sanitized.log
gh run view "$RUN_ID" --json databaseId,attempt,headSha,status,conclusion,jobs | node scripts/project-context.mjs ci
```

Run test commands unmodified and retain their original exit codes. Summarize existing output separately. The helper reads stdin only (16 MiB maximum). Log signalLines counts matching lines across the input, not test outcomes. Samples prioritize one example per signal. Check omitted or clipped lines at source if material. CI shows reported GitHub state and job counts. Empty, incomplete, skipped or ambiguous results require direct inspection. A successful filter cannot establish a PASS or authorize a merge.

Compare inputBytes with payloadBytes (JSON result before counters). These measure text volume, not billed tokens. When available, pass a JSON array of provider usage objects to `node scripts/project-context.mjs usage` on stdin for comparable completed tickets. Include only input_tokens, input_tokens_details.cached_tokens and output_tokens per response. Cached tokens are part of input. Missing counters mean usage is unknown. Keep only aggregate figures locally. Never infer token savings from bytes.

Run `npm test` for synthetic checks of the helpers and a disposable Git fixture. Application tests remain separate.
