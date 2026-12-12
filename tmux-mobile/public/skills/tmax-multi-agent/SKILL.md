---
name: tmax-multi-agent
description: Coordinate Codex, Claude Code and Pi workers through visible T-MAX sessions. Use for parallel implementation with isolated worktrees, one dedicated test agent, and history-preserving worker replacement.
---

# Multi-Agent Work in T-MAX

The current agent is the coordinator: it plans, keeps monitoring and integrates;
it does not take an implementation stream for itself. Each delegated worker has
one named T-MAX session containing one named window on the target machine's
normal **tmux** server, visible in the user's
session list. The user can inspect or continue any worker directly, and workers
remain available when the coordinator disconnects. Use these sessions for the
delegated work rather than hidden, in-process subagents or headless CLI jobs,
unless the user explicitly chooses another mechanism.

Creating this Skill, explaining the workflow, or inspecting an existing team does
not authorize launching workers. Apply the execution steps when the user asks to
perform multi-agent work. Delegate only within that task's existing authorization;
release, spending and external-message limits also apply to every worker.

This workflow builds on the co-installed `tmax-start-agent`, `tmax-config-agent`
and `tmax-assign-task` Skills. Read their instructions for launch, model settings
and task delivery. Any of Codex, Claude Code or Pi can coordinate or work. A
worker on another runtime can follow the same file protocol when it has an
authorized launch path and can access the group record.

## Plan a small, visible team

Inspect the repository instructions, current Git state and existing T-MAX
sessions first. Establish the exact repository and target machine. Reuse an
existing team only after verifying its recorded identities and current work;
matching names alone do not authorize taking over a user's session.

Divide the requested outcome into independently verifiable implementation streams.
Usually start with two Codex implementation workers unless the user chooses other
runtimes or a different team size. Assign a separate test agent for the team.
There is no fixed two-worker limit: larger teams use the same session-per-worker
rules. An example of 100 workers is not a request to launch 100. Scale to useful
independent work, available machine capacity and the user's budget. Keep tightly
coupled changes together. Name one integration owner, usually the coordinator.
State the division briefly to the user. Before launching workers, assign a
Group ID and create the shared record using the
[group coordination SOP](references/coordination.md). Put the Group ID first
in each new session and window name. Link to any existing repository plan for
design and acceptance details. Give each worker its ID and the shared record's
absolute path or authorized remote address.

For each stream record: task, acceptance checks, owned paths, dependencies,
agent type, machine, session/window name, exact directory and branch. Honor the
user's agent choices. In a request to organize a team, the coordinator may choose
descriptive names and worktree paths inside the established project scope.
Use the default above when the user leaves the worker runtime unspecified;
check it is installed and authenticated on that machine. Ask only when access,
budget or the repository/machine remains materially ambiguous. Pass explicit values to
the startup Skill; do not make it infer them from a title.

## Separate implementation and testing

- **Implementation and bug-fix workers** may write code and test cases in parallel.
  They may run quick static checks that take only a few seconds, such as a scoped
  type or lint check. They do not run builds, test suites, integration or UI tests,
  simulators, or long-running local services. Each worker commits its changes and
  reports its branch, exact commit, checks actually run, and what the tester should
  verify. The coordinator puts this limit in every implementation and fix handoff.
- **One dedicated test agent** owns the team's verification queue. The first build
  and test wait until every implementation assignment for the task is complete
  and committed. Testing starts with the integrated work and proceeds one candidate
  at a time. Keep builds and testing out of the coding and fix phases.
  It owns builds, full suites, integration and end-to-end tests, UI checks,
  screenshots, simulators and test services. Check that the test machine is free
  before starting. Run only one verification job at a time on that machine.
  Reuse the same simulator or fixed phone/tablet set and one set of local test
  services. Release the machine for the next job and keep the simulators for reuse.
- **The coordinator** integrates commits and queues exact candidate revisions with
  acceptance criteria. It routes verification to the test agent and waits for the
  result. On failure, it assigns the reproduction, expected and actual behavior,
  and affected commit to the original worker or a designated bug-fix worker.
  Wait until all assigned fixes are finished and committed, then integrate them
  and queue a retest with the same tester. Pause verification during the fix round.

## Isolate changes and shared resources

Use a separate Git worktree and branch for each worker that edits code. Check
for name/path collisions and local changes before creation; never reset, clean
or overwrite an existing checkout to make room. Record the shared baseline commit.
Read-only review workers may inspect an existing checkout without editing it.

Give shared interfaces/schema one owner. A worker needing another stream's files
should propose a small, separately identified change and record the dependency;
the coordinator reviews it with that owner before integration. Follow any existing
repository contract instead of inventing a second set of ownership rules.

Record the tester's ports, database, queues, object-storage prefixes, temporary
outputs and any shared browser tab it needs. Do not clone production data or
duplicate credentials for convenience. Keep credentials outside committed files
and prompts. Hand shared browser verification to the test agent through its queue.

## Launch and hand off

Create each worker with `tmax-start-agent` in its prepared worktree. Preserve bare
interactive `claude`/`codex` launch commands and existing shell preferences. Verify
startup readiness, then record the actual machine, session, window and pane IDs.
Also record the agent's own conversation/session ID and readable history location
as soon as created; this ID is different from a tmux session ID or pane ID.
Never use an internal subagent ID as a substitute for a visible T-MAX session.

Before assigning implementation or testing, verify the agent's effective provider,
model and reasoning/thinking effort using `tmax-config-agent`. Follow that Skill's
standing preference unless the user specifies otherwise: **GPT-6.1 Sol / xhigh**
for Codex and **Claude Opus 5.5** for Claude Code. Do not select Astra or Fable,
or increase effort to Max/Ultra, just because those choices rank higher.

Check the current model menu/catalog and status rather than assuming a shell
setting or launch flag took effect. Record the exact model ID, effort,
verification time and evidence. This standing preference permits the selection
without asking for the same approval again. If the intended model or effort is
unavailable or cannot be verified, report that limitation before assigning work;
do not silently substitute a different model. Verify again after replacements,
resumes, provider changes or observed automatic fallback. Respect explicit cost
and concurrency limits; this rule does not authorize purchasing credits.

Use `tmax-assign-task` to deliver one self-contained assignment to the verified
agent. Use the implementation or testing handoff in the coordination template.
Include the Group ID, worker ID, group record, task and contract paths,
ownership, dependencies, acceptance criteria, allocated resources and the
worker's status-file path. Leave integration to the coordinator.
Workers must not create further agents unless the user or
coordinator delegates that authority within the existing task; any further workers
must follow the same visible-session workflow and join the registry.

Confirm whether the handoff was submitted, queued or acknowledged. A paste or
successful API call alone is not acceptance. Do not duplicate an uncertain send.
Show the user the session names and assignments once the workers are ready.

## Monitor and coordinate

The coordinator owns the group registry and each worker owns its status file.
Workers update their files when they accept an assignment, hit a blocker, commit
work or hand it off. Write the record before notifying the relevant agent through
T-MAX. Track observed terminal state separately from task delivery, since an
idle terminal does not prove completion. The tester reports the exact revision tested and
its results. The coordinator keeps watching and does integration
work while they run. Its code edits are limited to integration/conflict fixes and
shared contracts it owns; delegate feature implementation and substantial rework.

Monitor actual T-MAX window output, not just branch heads or session existence.
For a local worker, read its verified pane without sending input:

```sh
tmux capture-pane -p -J -t '%VERIFIED_PANE_ID' -S -100
```

For remote workers use the authorized T-MAX terminal reader or SSH on that exact
machine. Prefer progress notifications with periodic output checks; otherwise
inspect about every 30–60 seconds throughout the active task. Track working,
idle, needs-input, quota/rate-limit, authentication error, exited and unreachable
states from observed output. Inspect the relevant transcript when the tail is
ambiguous. For many workers, batch or rotate bounded tail reads, deduplicate
unchanged output, and record per-worker last-seen times; do not claim freshness for
workers not observed. Keep monitoring through integration until workers finish,
the user pauses/stops the task, or a reported blocker prevents continuation. Do not
install a permanent polling service or promise background monitoring that is not
running. Read the worker's status and relevant transcript after a change; a new
commit may only merge the baseline and need no new assignment.

Route dependency updates through the verified worker pane using the handoff Skill.
Preserve work in progress and unsent user text. If the user takes over a worker,
pause automatic assignments to it until ownership is clear. If a session vanishes,
inspect its branch/status/history before deciding how to resume; do not silently
create duplicate workers or send shell commands into an agent prompt.

On coordinator restart or context loss, reconstruct the team from the registry,
live session IDs, branch heads and status files. Reconcile differences before
sending anything. The visible workers continue to belong to the user.

## Replace a worker without losing its work

When quota is exhausted, the runtime fails, or the user requests a change, follow
[the replacement procedure](references/replacement.md). Preserve the original
agent conversation ID, history location/export, worktree and uncommitted work
before stopping it. Quiesce the original writer, start a replacement under the
same Group ID with a new session and window name, and transfer the same worker
ID and status file. Verify its model and effort, then have it read the original
history and reconcile the code. Record the predecessor and successor IDs. A new Claude conversation cannot natively resume a Codex ID;
the handoff transfers readable history and working state across runtimes.

## Integrate and finish

Review each delivered commit and its evidence. Merge approved work in dependency
order into the designated integration branch, resolving conflicts there. For
workers on other machines, transfer committed work through the authorized Git
remote before integration. Workers update from the integrated branch using the
repository's normal workflow; never rewrite another active worker's history.

Send the final integrated commit through the test agent's queue for the relevant
checks and end-to-end acceptance. Wait for that exact commit's results before
marking it verified. Record integrated commit IDs, verified behavior and unresolved
items. Report session names so the user can inspect every worker.

Stop only monitors created for this coordination task. Leave worker sessions,
branches and worktrees available for the user; do not delete them or terminate
agents as automatic cleanup. Ask before destructive removal when it is needed.
