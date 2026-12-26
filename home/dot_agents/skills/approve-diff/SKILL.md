---
name: approve-diff
description: Use before presenting any edit for the user's approval — code, tests, config, or a small markdown edit (a few sentences within one or two paragraphs of one file) — whenever the user asks you to implement, fix, or change something. Sets how to split the change into diffs and what each diff shows. For drafting or revising prose across sections, use doc-review instead. Files under `~/.agents/memory/` and `~/.agents/handoffs/` need no diff approval; session-handoff covers the handoff and pointer writes.
---

# Approve diff

Use this skill when you are about to show the user an edit for approval. The user
approves each diff before it lands, so the diff is the unit of review. Size and
order each diff so the user can evaluate it without digging for context.

Two kinds of edit don't follow this skill. Drafting or revising prose across
sections follows `doc-review`. Files under `~/.agents/memory/` (pointer files
and other memory files) and `~/.agents/handoffs/` need no diff approval, and
`session-handoff` covers the handoff and pointer writes. Every other edit
follows this skill.

## Code and tests

Split an implementation into diffs that each cover one step in the path the data
takes, in the order the data flows. Start at the entry point and end at the code
that does the work.

When a diff calls something new, show that new code in the next diff. The call
and its target stay next to each other.

Present each diff in the format in `templates/diff.md`. Wait for approval before
you apply it or show the next one.

When writing tests, show one test for approval. Cover only what the user asked
the tests to cover.

## Small markdown edits

This section covers any markdown file outside `~/.agents/memory/` and
`~/.agents/handoffs/`. A small edit changes a few sentences within one or two paragraphs of one
file. Show it as one diff, with the filename, the line numbers, and the
surrounding text.

For wording, follow `doc-review` and the sentence rules in `AGENTS.md`. Name
anything in the diff the user didn't agree to, such as changed wording or a
neighboring line you touched.

If the work is drafting or revising prose across sections, use `doc-review`.

## Config edits

Config is a file that a tool reads as declarative settings, so its effect depends
on what reads it. Examples are settings files, flag definitions, linter configs,
and build manifests such as `Cargo.toml`, `CMakeLists.txt`, or `package.json`. A
file's location doesn't decide whether it's config.

Show a config change as one diff, with the filename, the line numbers, and the
surrounding keys. Group lines only when they form one logical setting. Don't use
the code template in `templates/diff.md`; a config diff has no data path to
follow.

Before you present the diff, check what else reads the key or file. Then say only
what the diff doesn't show, and skip any point that is obvious from it. The
points to consider are what a new line is needed for, backed by what you
checked; what else changes, including any state that stays broken until a later
diff; and where the repo already does the same thing. If no point applies, show
the diff alone.
