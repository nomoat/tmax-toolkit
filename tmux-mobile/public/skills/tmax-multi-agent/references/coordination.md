# Coordination record

Use the project's existing planning files when possible. The paths below are an
example, not a required repository layout. Keep this record free of credentials
and unrelated session transcripts.

## Team registry — for example `plan/team.md`

- Requested outcome and acceptance checks:
- Repository, target machine and baseline commit:
- Coordinator session and integration branch:
- Shared interface owner and integration order:
- Dedicated test agent, test worktree, target machine and reusable test resources:
- Verification queue, current candidate commit and test machine availability:
- Default/replacement runtime choices and any explicit cost/concurrency limit:

| Stream | Task / owned paths | Agent | Machine / session / window / pane IDs | Worktree / branch | Dependencies | Observed state / timestamp |
| --- | --- | --- | --- | --- | --- | --- |
| API | Write business routes and API test cases | chosen runtime | fill after verified launch | absolute path / branch | shared schema | ready, handoff not yet sent |
| UI | Write screens and component test cases | chosen runtime | fill after verified launch | absolute path / branch | API contract | planned |
| Testing | Verify integrated candidates serially | chosen runtime | fill after verified launch | test worktree | committed candidate and available test machine | waiting |

Record each stream's ports, database, queue and output prefix if used. Allocate
only resources the project needs. A smaller team may share a read-only contract;
a larger one needs explicit ownership of shared files.

For each worker also record these fields (use a separate table/file if wider):
- Agent conversation ID, original history address and readable export/checkpoint.
- Provider, exact model ID, effective reasoning/thinking effort, verified time/source.
- Current writer, last observed output/time, blockers, and handoff acknowledgment.
- Predecessor/successor IDs and replacement reason, including superseded windows.

## Implementation or bug-fix handoff

```text
Implement <requested outcome> as the <stream> worker.
Read <repo instructions>, <team contract>, <task/status file> and <relevant spec>.
Work only in <absolute worktree>, branch <branch>. Own <paths>.
Shared interfaces belong to <owner>; record cross-stream proposals separately.
Acceptance criteria for the test agent: <observable behavior and relevant checks>.
You may write test cases and run quick static checks only. Leave builds, test runs,
simulators and long-running local services to the dedicated test agent.
Commit and update <status file> with branch, exact commit, static checks, blockers
and what the tester should verify.
Do not merge into the integration branch or start more agents without assignment.
The user may inspect or continue this T-MAX session directly.
Report your actual model and effort if visible; the coordinator verifies them
before implementation. Stop and report if the runtime falls back to a weaker model.
```

## Test agent handoff

```text
Verify <exact commit> in <test worktree> against <acceptance criteria>.
Before the first build or test, wait for the coordinator to confirm that all
implementation work for the task is complete and committed. Wait for the test
machine to be free, then run one candidate at a time.
Use <existing simulator or fixed device set, browser and local test services>.
Run the required build, test suites and integration or UI checks.
Record the tested commit, checks, results and evidence in <status file>.
For a failure, report the reproduction, expected and actual behavior, and logs or
screenshots. Pause verification while fix workers make changes. Retest the
next integrated commit when all assigned fixes are complete and queued.
Release the test resources for the next job.
```

## Worker status — for example `plan/lanes/<stream>.md`

- Task and owned paths:
- Baseline/integrated commit last received:
- Completed milestone and delivery commit:
- Static checks actually run by the worker:
- Test agent's result and evidence for the tested commit:
- Blocked by / requested interface change:
- Remaining acceptance checks:
- Next step / request to coordinator:
- Conversation ID/history reference; active writer or replacement lineage:

Record failures and unverified behavior explicitly. “Idle”, “committed” and
“accepted by the coordinator” are different states.
