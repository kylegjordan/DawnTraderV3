# PM records and archive index

| path | what it covers |
|---|---|
| `DECISIONS.md` | Kyle's numbered decisions and implementation evidence |
| `DECISION_PROTOCOL.md` | How technical questions reach owner and reviewer consensus |
| `OPEN_BATCH_REGISTER.md` | Master list of every open batch, investigation and return point |
| `INTENT_REGISTER.md` | Kyle's agreed purpose and meaning of done for each batch |
| `SESSION_LOG.md` | One sourced row per owner per PM crew check |
| `STALL_AND_DRIFT_LOG.md` | Nudges, routed blockers, drift and their observed resolution |
| `handovers/` | Dated crew-transition sheets |
| `decisions/` | Provenance packs for group technical decisions |
| `decisions/kyle_decisions.json` | **Closed record:** the register of Kyle's decisions kept beside the inventory scripts (written 2026-09-28 to 2026-09-29), moved here byte-identical by B-INVENTORY-SCRIPT-ROOT-REDIRECT (2026-12-27, `#1119`). `DECISIONS.md` is the live ledger |
| `reviews/` | PM reviews, briefs and plan sweeps |
| `slot-checks/` | Enforced pre-slotting evidence records |
| `archive/memory/2026-11.md` | PM notebook items archived during November 2026 |
| `archive/memory/2026-12.md` | PM notebook items archived during December 2026 |
| `archive/memory/2027-01.md` | PM notebook items archived during January 2027 |
| `CHANGE_LOG.md` | **The running change log (KD-227):** one line per decision, plan change, batch opened or closed and snapshot, backfilled from March 2026 |
| `archive/plan/`, `archive/board/`, `archive/register/` | Outgoing text of the master plan, board and register, filed by `scripts/pm/snapshot.mjs` before each rewrite |

## How the plan evolved
Ask with `node scripts/pm/history.mjs <words>` (add `--since`/`--until`, `--kind`). It searches `CHANGE_LOG.md`, `DECISIONS.md`, `INTENT_REGISTER.md`, `SYNC_LEDGER.md`, `STALL_AND_DRIFT_LOG.md`, `OPEN_BATCH_REGISTER.md`, `PM_TASK_LIST.md`, `PM_BOARD.md`, PM's notebook, the three archive folders above and the commit history of the plan files. To see a plan as it stood on a date: `node scripts/pm/history.mjs --at 2026-12-06 --file 1-system-manual/MASTER_PLAN.md`.

Search this index and the named record before asking Kyle about an older matter. Add one row whenever a new monthly archive or record class is created.
