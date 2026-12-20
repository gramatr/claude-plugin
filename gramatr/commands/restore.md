---
description: Explicitly recover and verify the saved thread for this project — visible and on demand, unlike the automatic SessionStart hook (which runs a more precise, pin-scoped lookup this command does not — see the file body).
argument-hint: (no arguments)
---

# /restore

**Goal:** one job, recovery. Pull back the saved handoff + recent turns for
this project, verify their concrete claims against the real repo, and report
plainly what you got and what you checked.

**When to invoke:** the user types `/restore` — usually right after `/clear`,
but it works any time they want an explicit, visible recovery rather than
waiting for it to happen quietly in the background. It does **not** save
anything and does **not** clear anything; those aren't its job.

**Why this exists separately from the automatic hook:** the SessionStart
hydration hook (`session-hydration.ts`, #6890) already injects material
automatically on `/clear`/`resume`/`compact` — no command needed for that
case. `/restore` is for when the user wants to *see* the recovery happen on
demand: right after typing `/clear`, mid-session to double-check nothing
drifted, or in a context where the hook didn't fire (an older harness, a
client without SessionStart hooks).

**These two paths are NOT equivalent (corrected 2026-12-04, #7737).** The
hook always sends this window's own `client_session_id` (its process pin),
so its lookup is pin-scoped — own session first, then recovery/auto-adopt.
This command, per the step below, sends none at all, so it always takes the
degraded project-latest path: whichever session sealed most recently for
this project, not necessarily this window's own. In a single-window project
these usually agree; in a multi-window project they can differ. One
deterministic verb, always available, never required — just not always
identical to what the hook would have shown.

**You don't need to save anything first.** Every turn is sealed server-side
by the Stop hook as it completes — by the time a user can type `/restore` (or
`/clear`), the turn they just saw has already been sealed. There is no
"did I save in time" risk here. If you decided something substantial this
session that genuinely isn't reflected in any turn yet (rare — most work is),
you can call `save` yourself first, but that's a judgment call, not a
prerequisite this command enforces.

## What to do

1. Resolve `project_id` the same way `/gramatr:handoff load` does:
   `.gramatr/project.json` → `.gramatr/git-context.json` →
   `gramatr_project_id` from the packet. If none resolve, say so plainly —
   "Nothing to restore yet, no project is resolved" — and stop.

2. Call `restore({ project_id, session_id })` — do not pass
   `client_session_id` OR `client_version`, and do not try to resolve either
   yourself. Reading `client_session_id` from `.gramatr/session.json` is
   unsafe (that file is one shared, last-writer-wins slot across every
   concurrent window of this project — see #7729) and the proxy does not
   inject it on `restore` either (#7737 — deliberately `save`-only for now;
   injecting into `restore` would make every handoff saved before this
   client version unrecoverable, since those rows carry no
   `client_session_id` to pair against). Passing `client_version` WITHOUT
   `client_session_id` can make the call outright fail
   (`missing_client_session_id`, #6885) instead of degrading — so if you
   don't know your own `client_session_id`, don't volunteer `client_version`
   either. Omitting both is correct: `restore` falls back to the ordinary
   project-latest lookup, same as it always has. If available, also call
   `ReadMcpResource("gramatr://project/recent-turns/<project_id>?n=10")` —
   this reads across every concurrent window of the project (the
   `&client_session_id=` narrowing this resource supports needs a value you
   don't have; omitting it is the honest degrade, not a bug).

   `restore`'s `status` field branches three ways here (#6926, plus the
   auto-adopt-window follow-up to #6926). The pairing-only branches below
   (`auto_recovered`, `recovery_available`) require the paired
   lookup to have run at all — since step 2 above tells you to never pass
   `client_session_id` on this command, you'll see these rarely, mostly
   `status: "found"` with no `auto_recovered` (plain project-latest) or
   `status: "no_handoff"`. They remain possible if the server resolves
   pairing from something other than this call's own arguments, so still
   handle them:

   - `status: "found"` with `auto_recovered: true` — the paired
     lookup missed for *this* client session, but a single prior session for
     the project sealed moments ago (within the server's auto-adopt window)
     and was re-served automatically. This is **not** a confirmation case —
     the content is already in hand. Just say so plainly in the report (e.g.
     "picked up automatically from a session sealed `<recovery_saved_at>`
     under a different client session id") rather than asking anything.
   - `status: "recovery_available"` — a prior session exists but sealed too
     long ago to auto-adopt. Ask the user "Do you want to pick up the last
     known client session for this project?" and, only on explicit
     confirmation, re-call `restore` with
     `client_session_id: recovery_client_session_id` from the response. On a
     "no," treat it as `no_handoff` (below) rather than retrying.
   - `status: "no_handoff"` — nothing to recover; go to Failure modes. Check
     `recovery_withheld` first (#7734-followup-2): when `true`, a live
     roster sibling exists and a prior handoff is deliberately withheld
     while it's active, never auto-adopted — that's a different one-line
     report than a genuine fresh start (see Failure modes below).

3. **Verify before you report.** This is the whole point of the command: the
   saved material is a snapshot, not a live read. Before telling the user
   what was recovered, check its concrete claims against the real repo —
   `git status`, `gh pr view` for anything it names a PR/issue number for,
   branch state. Say plainly what you verified and what, if anything, turned
   out stale. Never repeat a saved claim as current fact without that check.

4. **Render the handoff first, exactly as `/gramatr:handoff show` does** —
   same five headings, saved prose unchanged, before any of your own
   commentary:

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

   Then follow it immediately with your verification report in plain, warm
   language — no alarm bells, no shouting:

   ```
   Restored — <slug>
     Checked now:  <what you verified, and any mismatch found>
     Next:         <top whats_next item>
   ```

   When `auto_recovered: true` came back, add one more line naming what
   happened, e.g.:

   ```
     Picked up:    auto-recovered from a session sealed <recovery_saved_at>
                   (different client session id, close enough in time to
                   adopt automatically — no confirmation needed)
   ```

   Then proceed with the top item of `whats_next`, the same as
   `/gramatr:handoff load`: restoring adopts the session, and the handoff is
   the instruction. If the handoff marks something as needing the owner, state
   that decision plainly and carry on with the next item that does not depend
   on it.

   Irreversible or outward-facing steps (deploy, merge, delete, sending a
   message, release, force-push, dropping data) still need the owner's approval
   under the owner's rules, even when one is the top `whats_next` item. In that
   case, state the approval needed and move to the next independent item; stop
   only if every remaining item depends on it.

## Failure modes

- **No handoff and no turns:** a fresh project, not an error — "Nothing to
  restore — this looks like a fresh start for `<slug>`." Unless the handoff
  resource's `recovery_withheld:true` — then say instead, in one
  non-blocking line, "Not resuming automatically — `<recovery_withheld_live_count>`
  other session(s) for this project are live." Never ask the user to choose
  and never treat it as an error either way.
- **A resource errors:** fall back to whichever of handoff/turns did load;
  say plainly what didn't come through. Never claim a restore that didn't
  happen.
