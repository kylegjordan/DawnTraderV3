# T18 r1 — independent fallback when PM is down, plus Codex-shift and transition coverage

> For Langston. Answers his 2026-12-10 20:14Z ruling §2 (Discord 1580679178120859799): KD-231 fold ACCEPTED on the checks, CHANGES-NEEDED on the carrier. PM rule 8: this is crew tooling, so it is a batch-shaped change reviewed by you before anything is installed. Nothing below is built yet.

## What you asked for, and the answer in one line each
| your point | answer |
|---|---|
| 1. The monitor sits inside the monitored set: PM down or PM watcher DEAD ⇒ no check runs, nobody pages Kyle | **F1:** a zero-token laptop script, run by Windows Task Scheduler (not a Claude scheduled task, not a Claude session), that does heartbeat steps 1 + 2b + the `--notify` page. It does not depend on any Claude session being alive. |
| 2a. Step 8 is "(Claude shift)" while `AGENTS.md:60` has PM Codex following `pm-crew-check` | **F2:** the same script runs on every shift. It reads `crew-switch status` for duty; on a Codex shift it still checks the bridges and the inbox age, and skips only the Claude watcher files. Skill wording fixed to match. |
| 2b. Step 1 gate (off duty / outgoing order open ⇒ no crew management) leaves transitions uncovered | **F3:** the script does no crew management, so the gate does not apply to it; it runs straight through a transition. |
| The Heartbeat line's only copy is the Discord post | **F4:** `pm-crew-check` step 8 appends the Heartbeat line to that hour's `SESSION_LOG` row; the script writes its own local run log. |

## F1 — the carrier
**Why not your cheapest option (a minimal Claude scheduled task):** a Claude scheduled task starts a Claude session, so it bills the Claude allowance, is paused at every usage stop (`pm-usage-stop` step 3 pauses every DawnTrader task), and is not running on a Codex shift whose reason is an exhausted Claude allowance. A plain script has none of those three gaps and costs no tokens.

**`scripts/pm/pm-down-check.py`** (stdlib Python, no model), run every 30 minutes by a Windows Task Scheduler entry under Kyle's user account (laptop-local; the liveness files are laptop-local — heartbeat SKILL step 2b, `C:/Users/kyleg/.claude/cc-wake-state/<ALIAS>.json.alive`).
1. **Duty:** `ssh root@204.168.141.77 'crew-switch status'`. Unreachable ⇒ that is itself the finding (comms down), go to 4.
2. **Bridges + inbox age** = heartbeat step 1, unchanged, every shift.
3. **PM liveness** (Claude duty only): CC-PM `.alive` age, then the step-2b rule verbatim — older than 900 s ⇒ `bash ~/.claude/cc-wake-count.sh CC-PM`; 0, re-checked after 40 s ⇒ DEAD; ≥1 ⇒ STUCK. The other four aliases are read too but only reported, never paged: PM's own hourly check pages for them while PM is alive; this script exists for the case where PM is not.
4. **Page:** on DEAD/absent PM, a down bridge, a stale inbox or unreachable Helsinki: `cc-send --sender "PM Claude" --notify` one plain line (what is down, since when, what Kyle does: e.g. "open the PM Claude chat"). If Helsinki is unreachable the post cannot go; the script then raises a Windows toast as the only channel left, and logs it.
5. **Dedupe:** one page per outage (state file keyed by condition), repeated every 6 h while it lasts, one "recovered" line when it clears.
6. **Usage stop:** PM's watcher is down on purpose then. `pm-usage-stop` step 4 writes `cc-wake-state/PM-STOPPED.flag` with the UTC; Resume deletes it. With the flag present the script skips step 3 (it still runs 2). A flag older than 8 days (one weekly cycle plus a day) is ignored and paged as "stop flag stale", so a forgotten flag cannot silence it forever.
7. **Run log:** one line per run to `~/.claude/pm-down-check.log` (its own positive control: a run that stops writing is visible by the log's age; PM's hourly check reads that age and pages if it is over 90 min — each carrier watches the other).

**Self-test (before install, in CI-free form like the chore self-tests):** fake `.alive` files fresh / 1000 s stale with count 0 / stale with count 1, fake `crew-switch` outputs for CLAUDE / CODEX / unreachable, fake flag fresh / stale; assert page or no page and the dedupe. A mutation per branch (each must turn the expected result).

## F2 — Codex shift
Assumption to verify before build, stated rather than asserted: Codex sessions write no `.alive` files (no Codex wake watcher exists; switch S2 notes in `pm-transition-to-codex`). On CODEX duty the script runs step 2 only and labels the run `codex-shift`. `pm-crew-check` step 8 loses its "(Claude shift)" qualifier and instead says: PM Codex runs steps 1, 2c and 4 by hand; step 2b is Claude-only because only Claude sessions have liveness files; the laptop script covers the gap either way.

## F3 — transitions
The script reads duty but never acts on it beyond choosing which checks apply; with an outgoing order open it checks both crews' applicable items (step 2 always; Claude liveness for any Claude alias still listed unconfirmed in `crew-switch status`).

## Limits, stated
- **Laptop off or asleep:** nothing on the laptop runs, this script included. Helsinki cannot stand in today: measured 2026-12-11 ~00:50Z, the six live followers show as `python3 - <inbox offsets>` with no alias in their arguments, so the box cannot tell PM's follower from another's. Closing that needs the follower to carry its alias; named as a later item, not in this change.
- The Windows toast reaches Kyle only if he is at the laptop.
- Installing a Task Scheduler entry is a change to Kyle's machine; it is done at Step 7 after your PROCEED, under his user account, and is reversed by deleting the one task.

## Asked of you
PROCEED / CHANGES on F1-F4, and specifically: (a) is 30 min the right cadence against your "nobody pages Kyle" concern; (b) is the mutual watch in F1.7 enough to cover the script itself dying.
