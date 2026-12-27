# Agent configuration

This is my coding agent configuration, committed to git to be shared across my various projects. A global instructions file and a handful of custom skills define a structure that keeps working context low while retaining important project memory across sessions.

## How I work with the agent

[`AGENTS.md`](AGENTS.md) has the full specifics. A summary:

- **Division of labor.** I design and implement; the agent handles research, testing, digging through docs and history, and serves as a sounding board. The agent waits to be asked — it doesn't offer to take design or implementation work.
- **Approval for writes.** The agent reads and searches freely. Every edit, commit, or system change needs explicit approval before it lands, and the `approve-diff` skill shapes each diff.
- **Ground in real state.** The agent reads the actual system before reasoning about it and checks for a built-in path before inventing one.
- **Show the reasoning.** Plans and recommendations include what the agent considered, why it landed where it did, and what alternatives it weighed. Assumptions are flagged explicitly.
- **Terse and peer-level.** Short questions get short answers; no preamble or trailing summaries. The agent challenges assumptions rather than validating them.

### Memory

Each project's memory lives in `~/.agents/memory/<project-slug>/`, which [`bin/agent-memory-dir`](bin/) prints. It holds a `MEMORY.md` index, loaded into every session, plus topic files that the agent reads on demand. The `agent-memory` OpenCode plugin injects the index, and `AGENTS.md` tells the agent to read it at session start. `session-handoff` builds on that to keep in-session context small while task state survives a cleared context. Each task is split across three stores:

1. **Hook line** in `MEMORY.md`: one line per task, always loaded, just enough to recognize it.
2. **Pointer file** (in the memory dir): State, next step and open pins (deferred items and open questions). Read at session start to resume.
3. **Handoff file** (`~/.agents/handoffs/<project-slug>/`): Decisions, findings and sources. Opened only when the work needs depth.

After a clear, a new session sees only the `MEMORY.md` index and reads one pointer file to pick up where the last one stopped. Memory and handoffs are local to each machine and not committed here.

## Skills

Custom skills live in [`skills/`](skills/).

- **`session-handoff`**: Start and wrap-up routines for multi-session work. Defines the memory breakdown described above.
- **`memory-audit`**: Reports on the current project's memory and checks it for inconsistencies. It works alongside `session-handoff`.
- **`doc-review`**: Takes a doc from skeleton to section-by-section draft to a final verification pass.
- **`approve-diff`**: Shapes how the agent presents an edit for approval. Code diffs follow the data's flow one step at a time; small markdown and config edits show as one diff.
- **`stage-commits`**: Splits the working copy into isolated commits and stages them one at a time. The agent only stages; I write each commit.
