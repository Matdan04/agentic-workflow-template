# Verify a candidate

1. Identify the candidate commit, dirty files, target branch and merge base. Record the current requirement revision. Include new files.
2. Map each changed path to an owner and acceptance criterion. Trace shared types, configuration, entry points and consumers. Use the table below as a minimum. Combine rows when multiple surfaces change.
3. Run the agreed plan without weakening checks. For unknown ownership widen to the full suite or report the missing coverage. If the harness fails, check prerequisites and try one recovery. Record BLOCKED if it still cannot run.
4. Inspect the result against the intended behavior. Preserve command exit codes and separate skipped cases from passes. Record the tested revision and environment.
5. After a repair, rerun the original failure and impacted checks. Recheck live requirements and candidate identity before delivery.

| Surface | Evidence to collect |
| --- | --- |
| Documentation | References resolve and instructions work from a clean checkout |
| Workflow utilities | npm test, including the disposable Git fixture |
| UI | Rendered normal, empty and error states, keyboard and narrow display |
| API and policy | Valid request, malformed input, direct denied access and cross-owner isolation |
| Data | Fresh migration, upgrade from prior state, constraints and safe rollback plan |
| Retried command | Duplicate and concurrent submissions produce one intended effect |
| Deployment | Exact artifact, environment guard, smoke result and recovery path |

## Example

For a reading list, add a title, reopen the list and verify it appears once. Reject blank input and confirm the list stays unchanged. With accounts, try reading the same item as another user through the API. Record the denial without copying response data. A UI screenshot alone cannot prove isolation.
