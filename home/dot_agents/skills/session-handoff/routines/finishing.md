# Finishing routine

**Trigger:** A task in the Ready to finish phase needs no more work: the user
says it is finished, or nothing came back from the PR, the verification or the
deploy. Also when the user says to run the finishing routine, including for a
task that ends before it reaches Ready to finish (changed requirements, someone
else picking up the work).

---

1. Write a Digest: one paragraph capturing the outcome and durable gotchas —
   not dropped decisions or transient state. Draw the outcome from the task's
   goal, the Decisions that changed its scope, and `git log` since the
   handoff's `Started:` date (without one, the earliest date in its section
   headers; without either, ask the user). Add it as
   `## Digest (finished <YYYY-MM-DD>)` at the top of the handoff file. Once the
   pointer is retired, the Digest is the file's entry point and makes it
   self-contained as a permanent record.
2. Make the rest of the handoff file read as record. Remove the Steps section
   once its unfinished items have moved. Each unfinished step moves to a
   successor task's Steps, and each open pin moves to a successor task's
   pointer. A step or pin is dropped only after its closure is checked against
   live state or confirmed by the user.
3. Retire the task's pointer file (see `Retiring a memory file` in SKILL.md).
   The handoff file stays in `~/.agents/handoffs/<project-slug>/`, Digest on top.
4. If the handoff links a plan, list it and ask before deleting it. The
   Digest carries what the plan held. Skip this step when there is no plan.
5. If no other task is active, say so; if others are paused, ask which to resume.
