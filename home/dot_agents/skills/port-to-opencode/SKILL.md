---
name: port-to-opencode
description: >-
  Walk the user through porting this machine's Claude Code agent setup to
  OpenCode: apply the dotfiles, install OpenCode, then migrate Claude memories,
  handoffs, and plans into ~/.agents and scrub them from ~/.claude. Use when
  the user asks to port or migrate this machine to OpenCode. Short-lived:
  delete once every machine is ported.
---

# Port to OpenCode

The user runs this skill after pulling the dotfiles and before `chezmoi apply`.
Part 1 runs in Claude Code, from the source path
`~/.dotfiles/home/dot_agents/skills/port-to-opencode/SKILL.md`. Part 2 runs in
OpenCode, which loads the applied copy as `@port-to-opencode`.

Each step names who acts:

- **Agent**: the agent runs the step without asking.
- **Approval**: the agent proposes, and the user approves before anything runs.
- **User**: the user runs the step, and the agent waits.

Migration copies data and never moves it. Nothing under `~/.claude` changes
until step 10. If a step fails or finds something unexpected, stop and report;
don't improvise a fix.

## Where to start

If `$OPENCODE` is `1` and `$CLAUDECODE` is unset in the shell, start at step 4.
Otherwise start at step 1.

## Part 1: In Claude Code

### 1. Preflight (Agent)

- Run `git -C ~/.dotfiles fetch`, then `git -C ~/.dotfiles status --short --branch`.
  The branch must not be behind its upstream, and the tree must be clean.
- Run `command -v opencode` and note the result for step 3.

If the branch is behind or the tree is dirty, stop and report. The user pulls or
cleans up, then reruns the skill.

### 2. Apply dotfiles (User)

Run `chezmoi diff` and summarize it for the user: files added, changed, and
removed, and any scripts that will run. The user runs `chezmoi apply`. After it
finishes, confirm that `~/.agents/skills/port-to-opencode/SKILL.md` and
`~/.agents/bin/agent-memory-dir` exist.

### 3. Install OpenCode and hand off (User)

If step 1 found no `opencode`, the user installs it:

    curl -fsSL https://opencode.ai/install | bash -s -- --no-modify-path

The installer leaves shell config alone; `~/.zshenv` from step 2 puts
`~/.opencode/bin` on PATH. Wait until `command -v opencode` succeeds in a new
terminal.

The user runs `opencode` and authenticates. Tell the user to start an OpenCode
session in `~/.dotfiles` and run `@port-to-opencode`. Part 1 ends here; stop.

## Part 2: In OpenCode

### 4. Map projects to project slugs (Approval)

Inventory `~/.claude`: each `projects/*/memory/`, every file in `handoffs/`,
and every file in `plans/`. Project dir names start with `-`; glob them as
`./*` or use `find`, never a bare `*`.

For each project dir with a `memory/`:

1. Find its path. Take `cwd` from any `*.jsonl` transcript in the dir. If none
   exists, decode the name (`-` stands for `/`, `.`, or a literal hyphen) and
   test the candidates on disk. If neither works, ask the user.
2. If the path is `$HOME`, mark the project for step 6; it has no project slug.
3. Otherwise run `~/.agents/bin/agent-memory-dir` from that path to get the
   target dir. If the path doesn't exist on this machine, ask the user to remap
   or drop it.

Assign each handoff to a project slug. If a pointer file's `Handoff:` line names
it, it takes that project's slug. Otherwise read it and propose a project slug.

A plan is copied if a handoff's `Plan:` line names it. List the rest as drops.

Check every target path under `~/.agents` for an existing file.

Present one table: source, target, how the target was found (transcript,
decoded, pointer, guessed, asked), and any collision. Wait for approval. Any
collision blocks step 5 until the user resolves it.

### 5. Copy data (Agent)

Create each target dir with `mkdir -p`, then copy the approved table with
`cp -n`:

- memory files to `~/.agents/memory/<project-slug>/`
- handoffs to `~/.agents/handoffs/<project-slug>/`
- plans to `~/.agents/plans/`

Then list each target dir and confirm that the file counts match the table.

### 6. User-scope memory (Approval)

There is no global memory store. List the candidates:

- every file in the `$HOME` project memory that step 4 marked
- every `type: user` file in any project memory
- every feedback file whose guidance isn't specific to its project

If copies of one memory differ across projects, merge them first.

For each candidate, propose one destination. Follow "Content promoted" in
`session-handoff`:

- **`AGENTS.md` or a skill**: guidance the agent should always apply. Show
  the dotfiles diff and follow `approve-diff`.
- **A project memory dir**: context about one project. Copy it with `cp -n`.
- **Drop**: stale or no longer relevant.

Present one table: source, destination, and reason. Wait for approval. If a
dropped file was copied in step 5, delete the copy under `~/.agents`. Sources
under `~/.claude` stay until step 10.

### 7. Rewrite paths (Agent)

In the copied files, rewrite each `.claude` path to its new location from the
step 4 table, in both `~/` and `$HOME`-absolute forms:

- `~/.claude/projects/<dir>/memory/` → `~/.agents/memory/<project-slug>/`
- `~/.claude/handoffs/<file>` → `~/.agents/handoffs/<project-slug>/<file>`
- `~/.claude/plans/<file>` → `~/.agents/plans/<file>`

A file that records Claude Code behavior, rather than pointing at its data,
keeps its `.claude` paths. Before editing, list every uncertain case and
wait for the user to decide:

- files that may record Claude Code behavior
- paths that are missing from the table
- paths to files that no longer exist

### 8. Verify (Agent)

For each migrated project, run `~/.agents/skills/memory-audit/check-memory.sh`
from the project's directory. Then run
`grep -rn '\.claude' ~/.agents/memory ~/.agents/handoffs ~/.agents/plans`.
The only hits should be the files step 7 kept. Report failures and stop.

### 9. Smoke test (User)

The user opens a fresh OpenCode session in one migrated project with an
`Active:` task. The user checks two things:

- Asking "where did we leave off" reports that task.
- `@approve-diff` loads.

Wait for the user to confirm both.

### 10. Scrub `~/.claude` (Approval)

List each path to delete, as literal paths:

- every `~/.claude/projects/<dir>/memory/` copied in step 5
- the `$HOME` project's `memory/`, reviewed in step 6
- every `~/.claude/projects/<dir>/memory/` that step 4 dropped
- `~/.claude/handoffs/`
- `~/.claude/plans/`
- `~/.claude/skills/`
- `~/.claude/CLAUDE.md`
- `~/.claude/README.md`

List what stays: everything else in `~/.claude`, which Claude Code needs to
run. Ask once. Delete only after approval, one
literal path per command, never `rm -rf` on a variable or glob.
