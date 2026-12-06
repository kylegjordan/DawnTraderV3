# B-BIRTHCAP-OFF-GUARD — STEP 4 CHANGE LIST

**READY-AT:** not yet. Step 3 is in progress. This file opens with the P0 receipt (the pre-audit's gate on Step 3); the code sections are added as P1–P6 land, and READY-AT is set when the batch's code is complete at a pushed ref.
**CI:** to be stated per commit as the code lands.
**Nothing is installed.** The live controller is `token-watch/birthcap.py` as installed by B-TOKEN-WATCH-BIRTH-CAP; this batch changes nothing on staging until its P7 install.

## THE THREE HEADER FIELDS

**(i) DECLARED CHANGE-CLASS:** `non_architecture` (scope header, `e2244d043`).

**(ii) THAT CLASS'S DOC SET, ROW BY ROW**

| document | class says | state at this ref |
|---|---|---|
| scope | REQUIRED | present — `Scope Files/B_BIRTHCAP_OFF_GUARD_SCOPE.md` (r1 `e2244d043`) |
| pre-audit | REQUIRED | present — `Scope Files/B_BIRTHCAP_OFF_GUARD_PRE_AUDIT.md` (`bc06907ca` → `833814336` → `5f4a568f2`) |
| completion report | REQUIRED | absent — Step 11 (a progress report first if the post-install observation window is still running at Step 10) |
| `BATCH_CATALOG.md` | REQUIRED | absent — Step 10 |
| `PHASE_HISTORY.md` | REQUIRED | absent — Step 10 |
| `SYSTEM_MANUAL.md` | judged | judged N/A at Step 10 unless you rule otherwise: Token Watch is a co-tenant study, no trading architecture |
| `SYSTEM_IMPACT_MAP.md` | judged | applicable — Step 10: the controller gains a second write path to vendor subscription state (the re-PUT) and a vendor read (the list call) |
| `CHANGES_AND_FIXES.md` | judged | judged at Step 10 |
| `RUNNING_ISSUES.md` | judged | judged at Step 10 |
| `POST_AUDIT_ROADMAP.md` | judged | N/A — no roadmap item |
| `DELETED_COMPONENTS_LOG.md` | judged | N/A — nothing deleted so far |
| `ADJUSTMENT_FRAMEWORK.md` | judged | N/A — no trading parameter |
| `PHASE_19_PLAN.md` | not P19-* | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` (row) | REQUIRED if a row | present — row 19b (`SPRINT_TO_LIVE_PLAN.md:123`), batch id leads the item cell |
| memory (shared + `MEMORY_CC_INFRA.md` + Langston's) | REQUIRED | Step 10 |
| task list | REQUIRED | Step 10 |
| `DEPLOY_WINDOWS.jsonl` row | pre-audit P7 | filed at Step 2 (`833814336`); amended at the P7 install |

**(iii) STEP-2 REFERENCE:** `Scope Files/B_BIRTHCAP_OFF_GUARD_PRE_AUDIT.md` at `5f4a568f2` — CONFIRMED by you, Discord `1579245275132731576`. CI of record for that ref: run 47702569211, 4/4 green per job.

---

## 0. P0 RECEIPT — what one vendor list call costs (pre-audit §1.8, §2 P0)

**The gate, as written in the pre-audit (§2 P0):** *"if the delta is not 100, the charge in the design and the tests changes before any code is written."*

**When and where.** Inside the controller's planned OFF window of 2026-12-06, OFF PUT `22:48:20.302727Z` (switch log line 354, `ok: true`, `echo_active: false`), next ON due `23:08:20Z`. Runner on staging as user `tokenwatch`, `TOKEN_WATCH_ROOT=/var/lib/token-watch`, calling the installed `providers.helius_usage()` (uncharged) and `providers._helius_admin("GET", HELIUS_WEBHOOKS_BASE)` (the call under test). The probe filters the response before writing it: no `authHeader` value is recorded, only whether one is set.

**The object, committed:** `Scope Files/B_BIRTHCAP_OFF_GUARD_evidence/P0_list_call_meter_20261206.jsonl` (7 lines; sha256 `0748ca9c4a562f09003e322841d0608be66ffb6120045fe9d0ecdd4e06070a08` on staging and on the copied file, the same bytes), with the probe `P0_probe.py` and the schedule `P0_run.sh` beside it, copied byte-for-byte from `/root/ic_p0/`.

| # | at (Z) | read | `creditsUsed` | move since previous | births lines today |
|---|---|---|---|---|---|
| t0 | 22:50:00.57 | usage | 324,191 | — | 26,546 |
| t1 | 22:53:00.86 | usage (control) | 324,205 | **+14** | 26,546 |
| L | 22:53:30.70 → 22:53:30.84 | **list GET** — `status: ok`, `count: 1` | — | — | 26,546 |
| t2 | 22:56:30.40 | usage | 324,305 | **+100** | 26,546 |
| t3 | 22:59:30.56 | usage | 324,305 | 0 | 26,546 |
| t4 | 23:02:30.77 | usage | 324,305 | 0 | 26,546 |
| t5 | 23:05:30.91 | usage | 324,305 | 0 | 26,546 |

**The webhook list (L).** Exactly one webhook on the key: `d3f861dd-3c9e-415c-8b07-7c6267fc2b67`, our URL (`https://188.245.193.8.sslip.io/token-watch/webhook`), `enhanced`, `["CREATE"]`, 0 addresses, auth header set — and **`active: false`**, matching the controller's OFF. Same webhook as §9h point 1 (Dec 1).

**No other webhook write in the window.** The switch log's last record at 23:06:16Z is still line 354, the 22:48:20Z OFF; there is no PUT between it and the end of the reads. The births file did not grow across all six reads (26,546 lines throughout), so no birth was delivered inside the measured span.

### The reading — two numbers, and which one the design uses

1. **The list interval moved the meter by exactly 100** (t1 → t2). The three intervals after it (t2 → t5, nine minutes) moved it by **0**, so nothing was still arriving once the list charge landed.
2. **The control interval moved it by 14** (t0 → t1), with no birth delivered and no PUT. **I cannot attribute those 14 credits from this object.** The three flat intervals after the list call show it was not a steady drift; it was something that settled between 22:53 and 22:56. Two states are consistent with the object:
   - **(a)** the 14 was a tail of charges from before the OFF (the meter lags; A1), finished by t1 ⇒ **the list call cost 100**;
   - **(b)** a tail of up to 14 more landed inside t1 → t2 alongside the list charge ⇒ **the list call cost between 86 and 100**.
   The pre-registered subtraction, (t2 − t1) − (t1 − t0), gives **86**, the bottom of (b). It assumes the control's rate held across the next interval, and the next three intervals show it did not. I read this as (a), but the object does not exclude (b).

**What the design does with it: keep 100.** Under either reading 100 is the most a list call costs, so booking 100 into our own ledger (`_charge_switch`, and the switch reserve the tests assert against) can only over-count what the vendor bills. That direction spends reserve early; it never lets the meter run past our count. **The gate reads 100 under (a) and 86 under the pre-registered subtraction, so this is yours to rule, not mine to pass.** My proposal: rule (a), or rule that 100 stands as the upper bound under either reading, and P1–P6 proceed with a list charge of 100 in the code and the tests. I start P1 (the re-PUT, which does not touch the list charge) while you rule; the list charge first enters code at P3. If you rule the charge must be 86, that is one constant and its test fixtures, changed before P3 lands.
`NOT RE-READ`: the reading in (1)–(2) and the bound in (b) were not given to a fresh reader; you are the second pass on them.

**What this does not establish.** One call, one window, one key. It does not show the list charge is flat across response sizes (we have one webhook), nor that it is independent of time of day. Nothing here measures a list call made while births are flowing; P3 only calls it after a confirmed leak, when the meter is already moving, so the controller will never be able to read the list charge off the meter itself — it books the 100 from this receipt.

### Cleanup
`/root/ic_p0/` on staging is removed after this file is pushed (the receipt's object lives here now).
