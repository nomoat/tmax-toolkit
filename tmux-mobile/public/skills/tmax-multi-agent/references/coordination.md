# T-MAX group coordination SOP

## Create a group

The coordinator creates one Group ID for the task before launching any worker.
Use `G` followed by six lowercase random characters from
`23456789abcdefghjkmnpqrstuvwxyz`. Keep the ID when an agent changes or the
group resumes. Keep completed group records at their original paths so short
IDs stay reserved.

For a group on one machine, run this on that machine. It prints the new ID and
the absolute path to the shared directory. Directory creation is exclusive,
so concurrent attempts can retry collisions without reusing an existing group.

```sh
python3 - <<'PY'
import os
import secrets
from pathlib import Path

os.umask(0o077)
root = Path.home() / ".local/state/tmax/groups"
root.mkdir(parents=True, exist_ok=True)
alphabet = "23456789abcdefghjkmnpqrstuvwxyz"
while True:
    group_id = "G" + "".join(secrets.choice(alphabet) for _ in range(6))
    group = root / group_id
    try:
        group.mkdir()
    except FileExistsError:
        continue
    break
(group / "workers").mkdir()
(group / "artifacts").mkdir()
print(group_id, group)
PY
```

Use the same name for each new tmux session and its window, with the Group ID
first so it remains visible in a narrow list. For example:

```text
G7k3m9q-lead       coordinator
G7k3m9q-w01-api    API worker
G7k3m9q-w02-ui     UI worker
G7k3m9q-test       dedicated test agent
G7k3m9q-w01-api-r2 replacement for w01
```

Register an existing coordinator by its current T-MAX identity. New names apply
to newly created sessions. The prefix is a lookup label. For terminal actions,
use the verified machine, mux, session, window and pane IDs. Record the
runtime's conversation ID separately for transcript recovery.

## Set up the shared record

```text
~/.local/state/tmax/groups/G7k3m9q/
  README.md         task, decisions and registry, owned by the coordinator
  workers/w01.md    API status, owned by w01
  workers/w02.md    UI status, owned by w02
  workers/test.md   verification queue results, owned by the tester
  artifacts/w01/    optional outputs, owned by w01
  artifacts/test/   optional evidence, owned by the tester
```

The coordinator writes `README.md` and includes:

- Group ID, requested outcome and acceptance criteria. Link to the existing
  project plan or interface spec if it already records those details.
- Repository, baseline commit, integration branch, shared interface owner,
  dependency order and the current group decisions.
- The registry below, including the actual session and conversation IDs once
  verified. Record the effective provider, model, reasoning effort and when
  they were checked. Link to the history address or handoff record.
- The next candidate commit to test and the resources assigned to testing.
  Record the fixed simulator or device set, service ports and other shared
  resources when the task uses them.

| Worker ID | Assignment and owned paths | Depends on | Runtime | Machine / mux / session / window / pane | Worktree and branch | Status file |
| --- | --- | --- | --- | --- | --- | --- |
| w01 | API | Shared schema | Codex | Record after launch | Absolute path and branch | workers/w01.md |
| w02 | UI | w01 API contract | Claude Code | Record after launch | Absolute path and branch | workers/w02.md |
| test | Verify integrated commits | All workers committed | Chosen runtime | Record after launch | Test worktree | workers/test.md |

Pass the Group ID, worker ID and absolute paths to the README and status file
in the first handoff, even when the working directory is a separate Git
worktree. Resolve paths on the worker's machine. For a group spanning machines,
pick one private location with a verified read/write method before dispatch:
for example, the coordinator's directory through authorized SSH or a private
task system with per-worker records. Pass the host and address explicitly.
Keep one authoritative copy of each record. Use drive and repository
permissions appropriate to the task and keep credentials out of the records.

## Read, write and hand off

- Read the group README and assigned status file before working or resuming.
  Check the latest decision or dependency record before starting dependent work.
- One author maintains each file. The coordinator writes group-wide decisions.
  Workers report requests or proposed shared changes from their own files.
  Publish whole-file updates using a temporary file in the same directory and
  an atomic rename. On a task system use its normal update operation.
- Write at meaningful events such as accepting the task, hitting or clearing a
  blocker, committing a milestone, completing verification or handing off.
  After a decision or delivery is recorded, the coordinator notifies the
  worker who needs it through its verified T-MAX pane.
- For a replacement, preserve the old conversation and its last checkpoint.
  Once the previous writer is quiescent, the coordinator updates the registry
  with the successor, the previous session and the replacement time. The
  successor takes over the same worker ID and status file. Check the recorded
  commit and actual worktree before resuming.

Use these fields in a worker's status file. Keep each entry short and link to
artifacts or commits for evidence.

```text
Updated (UTC):
Task and owned paths:
Status (accepted, working, blocked, or delivered):
What changed:
Branch and exact commit, if any:
Checks actually run and evidence:
Blocked by / request to coordinator:
Next step:
```

The test agent also records the exact tested commit, checks, results and
evidence. A delivered commit is ready for integration. Verification refers to
the exact integrated candidate that the tester ran.

## Implementation or bug-fix handoff

```text
Group <Group ID>, worker <worker ID>.
Read <absolute group README>, <status file>, <repo instructions> and <spec>.
Work in <absolute worktree>, branch <branch>. Own <paths>.
Deliver <outcome>. Acceptance checks are <observable behavior and checks>.
Record dependencies or shared interface requests in your status file.
Write code and run only quick static checks. The dedicated test agent owns
builds, tests, simulators and long-running services.
Commit and record the exact commit, checks run and next steps in <status file>.
Report your effective model and reasoning effort before implementation.
```

## Test agent handoff

```text
Group <Group ID>, worker test.
Read <absolute group README> and <test status file>.
Start after all implementation and fixes for this round are committed.
Verify <exact integrated commit> in <test worktree> against <acceptance checks>.
Use the assigned reusable simulator or devices and test services. Run one
candidate at a time after confirming the test machine is free.
Record the exact commit, results and evidence in <test status file>. For a
failure, record the reproduction and pause until the coordinator queues a new
integrated candidate after all fixes are committed.
```
