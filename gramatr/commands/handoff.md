---
description: Session continuity — save a handoff, load one (renders it, then proceeds with the top next item), or show one (renders only, never offers to resume).
argument-hint: save|load|show
---

# /handoff

This command file ships under the `gramatr` plugin, so Claude Code namespaces
it as `/gramatr:handoff`. You handle session continuity for the current
project. Pick mode, resolve `project_id`, then call the matching MCP tool.

## Mode selection

- If the user passed a sub-argument, use it exactly: `save` → SAVE,
  `load` → LOAD, `show` → SHOW. No auto-detect.
- Otherwise, auto-detect from this conversation:
  - **SAVE mode** if there has been substantial work this session —
    multiple turns of real activity, code changes, commits/PRs opened,
    decisions made, files modified.
  - **LOAD mode** if the conversation is fresh — first few turns, no
    significant prior work in this session (typical right after a
    session start or a `/clear`).
- If genuinely ambiguous, ask the user: "save or load?" — do not guess.

## Resolve `project_id` (all modes; UUID, never a slug)

The committed `.gramatr/project.json` pin is always authoritative. Resolve in
this order, stopping at the first that yields a UUID — but always note which
source won, because the mismatch guard below depends on it:

1. Read `.gramatr/project.json` in the repo root → `project_id` (+ `slug`).
   This is the **pin** and it wins whenever it is present.
2. Read `.gramatr/git-context.json` (written by SessionStart) → `project_id`.
3. Read `gramatr_project_id` from the latest `gmtr.intelligence.contract.v2`
   packet for this turn.

If none yield a UUID, tell the user to run `/gramatr:gramatr project` first
and stop. Do not pass a slug or placeholder.

## `client_session_id` (do not read session.json; `save` and `restore` differ)

You do not need to resolve `client_session_id` yourself, for either tool, but
the two behave differently now:

- **`save`** — the client-side proxy (`plugin-proxy.ts`, #7737) injects this
  window's own identity automatically, right before the call leaves your
  process. Just call `save` below without passing this field at all.
- **`restore`** — the proxy does not inject it (deliberately — see the
  save-only guard's own comment in plugin-proxy.ts, #7737: doing this for
  `restore` too would make every handoff saved before this client version
  unrecoverable). Don't pass `client_session_id` on `restore` either; it
  falls back to the ordinary project-latest lookup, same as always.

(Previously this section instructed reading `client_session_id` from
`.gramatr/session.json` directly, for both tools. Don't do that: that file is
a single slot shared by every concurrent window in this project,
last-writer-wins — reading it yourself can silently hand you a *different*
window's id (see #7729). If you already know your own
`client_session_id` from earlier in this conversation for some other reason,
passing it explicitly still works and is never overridden.)

## Pin-vs-resolved mismatch guard (run before any save/load/show)

After resolving, ALSO read `gramatr_project_id` from this turn's
`gmtr.intelligence.contract.v2` packet and compare it to the **pin's**
`project_id` (the value from `.gramatr/project.json`).

- If there is no committed pin, skip this guard — there is nothing to defend.
- If the pin and the packet `gramatr_project_id` are equal, proceed silently.
- If they DIFFER, do not silently load, save, or show. Surface this prompt and
  wait for the user's choice — never auto-pick:

  > Handoff is keyed to the committed project `<pin-slug>` (`<pin-id>`), but
  > this session resolved to `<packet-id>`. Load/save against the pin
  > (recommended), the resolved id, or cancel?

  Use the pin's `project_id` only on "pin", the packet's `gramatr_project_id`
  only on "resolved", and abort the verb on "cancel". Never load or save the
  wrong project.

## SAVE mode

Compose all 5 sections below from this conversation. Be specific — the
the next session reads these sections as written.

- **`where_we_are`** — current branch, latest commit, server/test status,
  what just happened in this session. **First-sentence contract:** the FIRST
  SENTENCE of this section becomes the user-visible checkpoint summary on the
  statusline (first sentence only, ≤80 chars, taken as written). Lead with the
  single most important current fact (e.g. "v0.24.2 released; #3555 coverage
  fix is the open thread") — not a timestamp, vibe, or label like
  "~07:31Z, deep multi-hour session".
- **`what_shipped`** — numbered list of commits, PRs, deploys, tags that
  landed this session. Include PR/issue numbers.
- **`whats_next`** — priority-ordered list of next actions with issue
  numbers. Top item is what the next session picks up first.
- **`key_context`** — non-obvious facts the next agent needs that
  are not in code or git history (decisions made in conversation,
  constraints, blocked dependencies).
- **`dont_forget`** — recurring rules, gotchas, or hazards the agent
  has been violating or is at risk of violating.

Call the MCP tool `save` with `project_id` + all 5 sections. Don't pass
`client_session_id` yourself — see above; the proxy injects it. Include
`platform: "claude-code"` and, if known, `branch` and `session_id`. Confirm
with one line naming the project and the top `whats_next` item.

## SHOW mode (the base render — LOAD below is this plus one more step)

Read-only. Call the MCP tool `restore` with `project_id` (see above — don't
pass or resolve `client_session_id` for `restore`).

The response `status` branches three ways (same handling as `/gramatr:restore`
— see that command for the fuller rationale):

- `status: "found"` with `auto_recovered: true` — a prior session sealed
  moments ago under a different `client_session_id` was adopted
  automatically. Say so plainly in your rendered output (e.g. "picked up
  automatically from a session sealed `<recovery_saved_at>`") rather than
  presenting it as an ordinary load.
- `status: "recovery_available"` — a prior session exists but sealed too
  long ago to auto-adopt. Ask the user "Do you want to pick up the last known
  client session for this project?" and, only on confirmation, re-call
  `restore` with `client_session_id` set to the response's
  `recovery_client_session_id`. On "no," treat it as `no_handoff` below.
- `status: "no_handoff"` — nothing to recover; use the no-handoff handling
  below. Check `recovery_withheld` first (#7734-followup-2): when `true`,
  this is not the same as nothing ever having existed — a live roster
  sibling exists and a prior handoff is deliberately not being offered
  while it's active (never auto-adopted either way). Say so in one
  non-blocking line instead of the plain no-handoff message, e.g. "Not
  resuming automatically — `<recovery_withheld_live_count>` other
  session(s) for this project are live." Do not ask the user to choose and
  do not treat it as an error; just start fresh, as `no_handoff` normally
  would, with that one extra line of context.

If a handoff was returned, render it as markdown with these headings,
keeping the saved prose unchanged:

```
## Where we are
<where_we_are>

## What shipped
<what_shipped>

## What's next
<whats_next>

## Key context
<key_context>

## Don't forget
<dont_forget>
```

If the tool returns no handoff, say so plainly: "No handoff found for this
project — this looks like a fresh start." (Unless `recovery_withheld:true` —
see above — in which case use that one-line form instead of this sentence.)
Do not error, retry, or fabricate sections. Then add one hint:

> If this project was recently rehomed or drifted, the handoff may live
> under a pre-rehome `project_id` — run `/gramatr:gramatr project fix` to reunite it.

Then STOP. Do not ask to resume, do not propose next actions, do not start
work. (This is the full SHOW mode. LOAD mode, below, is exactly this render
plus one more step.)

## LOAD mode (SHOW's render, plus one more step)

Do everything SHOW does above — same tool call, same three-way `status`
handling, same five-heading render, same no-handoff hint. LOAD never skips
the render; there is no "load without showing."

The one addition: after rendering, proceed with the top item of `whats_next`.
A fresh session has nothing else to go on, so the handoff is the instruction;
there is no confirmation question.

If the handoff itself marks something as needing the owner (for example
"needs the owner", "owner decision", "awaiting approval", or an item blocked
on a choice only the user can make), do not guess. State that decision plainly
in one or two sentences: what is being decided and why it blocks the item.
Then carry on with the next item in `whats_next` that does not depend on it.
If every remaining item depends on it, stop after stating the decision.

Irreversible or outward-facing steps (deploy, merge, delete, sending a message,
release, force-push, dropping data) still need the owner's approval under the
owner's rules, even when one is the top `whats_next` item. In that case, state
the approval needed and move to the next independent item; stop only if every
remaining item depends on it.

(SHOW stops after rendering; LOAD renders and then proceeds. That is
the entire difference between the two modes.)
