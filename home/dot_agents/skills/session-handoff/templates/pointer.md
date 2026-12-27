# Pointer file template

**Pointer file template:**

    ---
    name: project_task_<identifier>
    description: <detail that expands the hook line>
    metadata:
      type: project
    ---

    State: <phase>
    Next: <the on-deck step>
    Pins:
    - <open pin>
    Unverified:
    - <claim not yet checked, against live state or by running it>
    Handoff: ~/.agents/handoffs/<project-slug>/<identifier>-handoff.md

`name`, `description`, and body are filled per task; `type: project` is fixed —
it's how the memory system categorizes pointer files. Omit `Unverified:` if
everything was checked.

The pointer holds what is on deck at the start of a session; detail lives in
the handoff. `State:` names the task's phase and never records code state or
git state. The phases:

- **Planning:** decisions are still open. Moves to Not started when they are
  made, or to In progress when work starts first.
- **Not started:** the scope is settled and nothing has begun. Moves to In
  progress when work begins, or back to Planning when a decision reopens.
- **In progress:** work is underway. Moves to Ready to finish when the user
  says the implementation is done.
- **Ready to finish:** the implementation is done and waits on an external
  action, such as a PR review, a verification or a deploy. Moves back to In
  progress if more work turns up (PR feedback, a deploy error, new
  requirements). Otherwise the task gets the finishing routine.
- **Blocked:** work can't continue until something outside the task resolves.
  Use Ready to finish instead when the implementation is done. Any phase can
  move to Blocked. Write the phase it came from, then
  `(Blocked)` and the reason, as in
  `In progress (Blocked): awaiting security review of the token format`. The
  task returns to that phase when the blocker clears.

A listed pin is open. Closing a pin removes it from the list; anything worth
keeping about it goes in the handoff (Decisions or Findings). An unverified
item closes the same way: remove it, and record a Finding if the result is
non-obvious.

**Example:**

    ---
    name: project_task_auth-middleware-rewrite
    description: Rewriting auth middleware to meet compliance requirements
    metadata:
      type: project
    ---

    State: In progress (Blocked): awaiting security review of the token format.
    Next: Add auth middleware to 3 endpoints, update client SDK.
    Pins:
    - Open: defer integration tests until staging env ready, or mock now?
    Unverified:
    - Staging env said to be ready "next week" — not checked this session
    Handoff: ~/.agents/handoffs/acme-api/auth-middleware-rewrite-handoff.md
