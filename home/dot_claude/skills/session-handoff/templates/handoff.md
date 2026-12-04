# Handoff file template

**Handoff file template:**

    Plan: ~/.claude/plans/<plan-file>.md
    Started: <YYYY-MM-DD>

    ## Steps
    <outcomes still to do, one line each>

    ## Decisions
    <a choice between real alternatives, and why — 3–5 sentences each, no code>

    ## Findings
    <what was learned that holds whatever was chosen>

    ## Sources
    <docs, tickets, links consulted>

Omit `Plan:` if there is no plan. `Started:` is the date the handoff is
created.

## Section definitions

**Steps.** The outcomes still to do, in terms of the task. The reviewed draft
(a plan file, if one was written) seeds the list, and Steps is the live list
from then on. Add a step when scope grows. A step
leaves the list when the user says it is done, and nothing records it
afterward. A deferred step moves to the successor task's Steps. An abandoned
step is deleted; if the reason is worth keeping, record a Decision.

**Decisions.** A choice the user made between real alternatives, with the
reason. A result the code already shows is not a decision. A choice a finding
forced is not a decision either: record the finding.

**Findings.** Something learned that holds whatever was chosen: measurements,
probe outcomes, verification results, constraints, gotchas. A finding passes
both tests:

- It concerns something outside the user's design: a framework, a library, the
  OS, external data or a measurement. A slip against the project's own
  interfaces and conventions is a mistake, not a finding.
- The symptom misleads. The code looks correct, or the failure points away from
  the cause.

These are never findings: a mistake fixed by a code change, the answer to a
lookup the user requested, in-flight code, and anything the code already shows.
If the code embodies the result as an absence (a thing not used, a workaround
not needed), say so with the finding. Behavior that worked as expected is not a
finding.

**Sources.** Docs, tickets and links consulted.
