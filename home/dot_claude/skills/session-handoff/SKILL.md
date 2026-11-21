---
name: session-handoff
description: >-
  Start and wrap-up routines for multi-session work. Start: "where did we
  leave off", "what's next", "pick up where we left off", "get started with
  <thing>", or any resume question at the start of a session. Wrap-up: "prep
  session handoff" or similar.
---

# Session handoff

This skill uses sub-files for templates and routines. They are not
auto-loaded — SKILL.md directs Claude to read them on demand via Read.

- `templates/pointer.md` — pointer file format and example; read when creating or updating pointer files
- `templates/handoff.md` — handoff file format; read when creating or updating handoff files
- `templates/plan.md` — plan file schema (required/optional sections); read by `routines/new-task.md` when drafting a plan
- `routines/new-task.md` — new task workflow; read when New task fires or Start finds no pointer with new work
- `routines/finishing.md` — finishing routine; read when a Ready to finish task needs no more work, or when the user says to run it

---

## New task

When the user opens a session describing new work — a ticket ID, a task
description, or both — without an existing handoff to resume, read
`routines/new-task.md` and follow it.

---

## Data model

Three stores, each with a distinct role:

- **`MEMORY.md` hook line** — discovery only. Always in context; one line per
  task, as terse as possible: the task's high-level name, just enough to
  recognise it by reference. Format: `- [<identifier>](project_task_<identifier>.md) — <Active|Paused>: <task name>`
- **Pointer file** (`project_task_<identifier>.md`) — restart context. Owns
  phase, next step, open pins, unverified claims, and path to the handoff
  file.
  Read at session start; retired when the task finishes.
  See `templates/pointer.md` for format, field descriptions, and example.
- **Handoff file** (`~/.claude/handoffs/<identifier>-handoff.md`) — detail
  record. Steps still to do, decisions + rationale, findings, sources, plan link.
  Open it when work needs depth. Lives outside `~/.claude/plans/`, which
  Claude Code sweeps by age. Becomes a permanent record when the task closes;
  the Digest (see Finishing) is its entry point after the pointer retires.
  See `templates/handoff.md` for format.

`<identifier>` is the task's ticket, short title, or branch, slugged
(`feat/x` → `feat-x`). Several tasks can be in flight; one is active. The
active hook line is first and starts `Active:`; the rest start `Paused:`.

---

## Start

1. Read the `Active:` hook line, then its pointer file. The pointer file is
   sufficient to orient — it has phase, next step, and open pins. No pointer:
   if the user is describing new work, treat this as a new task (read
   `routines/new-task.md`). Otherwise ask what the work is. If the user names
   a different in-flight task, make it active
   (see Switching).
2. Open the handoff file only when the work requires it — for detail on a
   specific decision, a prior finding, or a source.
3. Check the next step's local references against the repo: the branch it
   names, the files it names. Don't query a tracker or any other remote
   system unless the next step depends on it or the user asks. Report what
   you checked and anything that needs raising. A dirty tree, or code ahead of
   the pointer, is the user's work since the session opened. Don't report it
   as a discrepancy.
4. Report tersely: the phase and the next step. Raise a pin or
   unverified item only when it bears on the next step; the rest stay in the
   pointer file. If the phase is Ready to finish, ask whether the task needs
   more work or should get the finishing routine.

## Wrap-up

1. **Review, no writes.** Go through the session with the user: decisions,
   findings, deferred items. Agree on what carries forward. A summary handed
   over for approval does not count as the review.
2. **Handoff file.** Add or update the sections `templates/handoff.md` defines:
   steps still to do (a finished step leaves the list), decisions with
   rationale (what was chosen and why — 3–5 sentences, not code blocks or
   file lists), findings, sources. Link the plan with `Plan: <path>` if there
   is one. Implementation patterns, file paths, code snippets, and detailed
   steps stay out of the handoff; the plan holds them when there is one.
   Replace sections rather than appending a session section beside
   them; for sections that record past decisions, add a date to the section
   header. Create the file if none exists.
3. **Pointer file.** Overwrite with the phase, next step, open pins,
   unverified claims, and handoff path. Change the phase only along a
   transition in `templates/pointer.md`. No detail copied from the handoff
   file.
4. **Hook line.** Leave it unchanged unless the task's name or its
   Active/Paused status changed. It names the task and nothing else: no
   progress, state or next step (those live in the pointer file).
   `- [<identifier>](project_task_<identifier>.md) — Active: <task name>`

Neither the handoff file nor the pointer file records live state: git state
(branch, tree state, commits) or machine state (services, environment, and the
like). It changes often, and you can check it when you need it. Record machine
state only when it is a next step or an open pin, such as setting an
environment variable a task in flight requires. Uncommitted changes are tree
state too. Don't add a pin for a dirty working copy or for code left out of a
commit.

Before writing a line to either file, ask whether git or the code already
shows it. If so, leave it out. That covers commits (don't write "committed"),
finished changes, and any state of the code, such as "X is wired" or "Y is
converted". Record a result only when the code can't show it, such as a
measurement or a probe outcome, and put it in Findings.

Neither file records an item that a `TODO` or `FIXME` comment in the code
already records. The comment sits where the work is, and a copy drifts. Before
adding a pin or open item, grep the files the session changed for `TODO|FIXME`
and skip anything a comment covers. A decision that explains why a placeholder
exists still belongs in the handoff. The pin to finish it does not.

Step 1 is the approval. Once the user agrees what carries forward, write steps
2–4 without a diff approval for each write, then report what changed. Deletes
and moves still need approval: list each path and run them only after it. Ask
in plain text, not with `AskUserQuestion` straight after the list: the prompt UI
hides it. Don't commit; the user commits.

### Switching

Being pulled to other work pauses the current task: run wrap-up steps 2–4 for
it with `Paused:` in its hook line, then make the other task active (move its
line first, `Active:`). A new task gets a new handoff file and pointer. Its
phase is Planning if decisions are open and Not started if the scope is
settled. One task is active at a time.

## Finishing

Read `routines/finishing.md` when a Ready to finish task needs no more work,
or when the user says to run the finishing routine.

## Retiring a memory file

A memory file is retired in two cases:

**Task finished** — retire the pointer after Finishing step 3.

**Content promoted** — the memory's content now belongs somewhere more
appropriate. Where depends on the content's nature and audience:

- Guidance Claude should always apply → a `CLAUDE.md` (global, project, or
  area-level) or skill file
- Team-wide reference → committed documentation or an external knowledge base
- Task-specific context that outlives the session → the task tracker or the
  relevant handoff file
- No longer relevant to anyone → drop it

The test: will the right person or agent find it there when they need it? If
yes, the memory is redundant. If the content is durable and has no better home
yet, keep it.

**Partial obsolescence:** If a memory has both obsolete and useful content,
extract the useful part into a new focused memory first, then retire the
original.

To retire: delete the file and its `MEMORY.md` line. Search the memory
directory for the file's `name:` slug; replace each `[[link]]` hit with the
new location or plain words. Run `memory-audit` to confirm no dangling links,
unindexed files, or orphaned index entries.
