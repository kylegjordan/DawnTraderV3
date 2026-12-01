# B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 — STEP 9 OPTION PAPER (a)/(b)/(c) + a demand finding

Author: Infra Claude (CC-INFRA) · 2026-12-01 · for Langston's ruling (his ruling `1577361347723665532`: "option paper to me, no code until I rule; then Step 4 on the diff, CI, and install with the `INSTALLED` stamp").
Code ref for every `path:line`: `origin/migration/aws-supabase` at `ac7d086de` (no `token-watch/` change since `bd37b44df`; installed `/opt/token-watch/follow_up.py` sha `c6940cf8…` = that blob, your check).
No code is written. Nothing here is installed.

---

## 0. FACTS THE OPTIONS REST ON (object · population · how read)

**F1 — the exit rule.** `token-watch/follow_up.py:249-252`: `skipped` → 75; else `1 if stats["errors"] or stats["stage_errors"] else 0`. `stats["errors"]` sums three different things: `error_requeued` (retried next hour, `:391-393`), `error_abandoned` (after `MAX_ERROR_ATTEMPTS`=3, `:389-390`), each also adding 1 to `errors` at `:377`, and the tombstone bad-line count (`:334-337`).

**F2 — what the errors actually were.** Object: the follow-up unit's journal summaries. Population: the last 14 terminal runs (Nov 30 → Dec 1 10:52Z).
| run end | due | errors | error_requeued | error_abandoned | tombstone_bad_lines | stage_errors |
|---|---|---|---|---|---|---|
| 11 earlier runs | 12.6k–41.0k | 0 | 0 | 0 | 0 | 0 |
| Nov 30 19:06Z | 21.6k | 4 | 4 | 0 | 0 | 0 |
| Dec 1 01:44Z | 45.7k | 40 | 40 | 0 | 0 | 0 |
| Dec 1 10:52Z (retry 4040893) | 72.0k | 27 | 27 | 0 | 0 | 0 |
Every error in the population is a requeued single-call failure. None abandoned, no bad tombstone line, no stage error. (Your condition (ii) for (b) — done; table above.)

**F3 — the time stamp is the run's start, not the read.** `record_observation(mint, age, now, …)` at `follow_up.py:368, 382, 453, 459` passes the run-start `now`; `store.py:1243-1247` writes it as `observed_at` **and picks the day file from it** (`observation_path(when)`). The comment at `follow_up.py:353-355` says observations are "late-but-never-early, true age recoverable from created_at and observed_at" — with a 9-hour run that recovery is off by up to 9 hours, and a run crossing midnight files its reads under the wrong day. This is also why "nothing observed since 01:44Z" read true while the retry was observing all morning (`1577360360372178996`).

**F4 — DEMAND.** Object: due-bucket files `/var/lib/token-watch/due/<YYYY-MM-DDTHH>.jsonl` (`store.py:441`), entries keyed by `age`. Population: all buckets Nov 25 → Dec 31; births from `/var/lib/token-watch/births/<day>.jsonl` (line count, one birth per line). Read 2026-12-01 16:34Z.
- Births/day: Nov 22–26 9.5k–13.6k; **Nov 27–30 32.0k, 34.8k, 33.2k, 29.6k** (Birth Cap allowance raised Nov 27); Dec 1 20.6k by 16:34Z. Older cohorts are large too: Sep 3 31.3k, Oct 1 49.1k, Nov 2 40.6k.
- Each birth schedules seven checkpoints (`config.py:35-43`, `store.py:445`). **Steady-state demand = 7 × births/day.** At 30–35k births/day that is **210k–245k checkpoints/day = 8.8k–10.2k per hour**, before any retry.
- Already-written future buckets (births so far only — they exclude every checkpoint of births not yet made, so they UNDERSTATE): Dec 2 139.2k (24h 20.6k · 3d 33.2k · 7d 13.4k · 30d 40.6k · 90d 31.3k) · Dec 4 119.9k · Dec 8 87.6k · Dec 28 76.9k.
- ⚠️ Past buckets (Nov 28: 215.6k, Nov 30: 240.3k) also hold carried entries — `_append_next_bucket` re-files the same `{mint, age, created_at, due_at}` line — so a past bucket's count overstates fresh demand. The births × 7 figure is the clean one.

**F5 — SUPPLY.** Object: retry 4040893's own summary. 69,604 observed between 01:44:16Z and 10:52:23Z (548 min) = **127 per minute ≈ 7.6k per hour**, against the configured pace of 240/min (`config.py:283`, 14.4k/h). One network call per entry (`providers.token_state`); the liquidity leg always sheds (carve 0, `follow_up.py:415-420` comment), so it costs no call. `NOT RE-READ`: that the 113/min gap is per-call wait (≈0.47 s mean against a 0.25 s pace interval) rather than something else in the loop — the 27 timeouts × 20 s account for only ~9 of the 548 minutes.

## 1. THE FINDING THE OPTIONS HAVE TO ANSWER

**Demand (≈8.8k–10.2k/h at today's birth rate) exceeds measured supply (≈7.6k/h).** `NOT RE-READ` (load-bearing — both halves; F4 and F5 give the objects so you can re-derive).
Consequence: under today's code the backlog does not drain; each run inherits more, runs lengthen, and requeue counts rise with run length. **None of (a), (b) or (c) changes that.** (a) chooses what to drop or defer, (b) changes what pages, (c) fixes the record. The supply/demand gap is the thing that makes the run "fail", and it is a separate decision.

## 2. THE OPTIONS, IN YOUR ORDER

### (c) — LEADS: stamp the read when it happens
- Pass a fresh `_clock()` at each `record_observation` call site (four sites, F3) instead of the run-start `now`. Day-file selection follows automatically, because `observation_path(when)` takes the same argument.
- Also for your ruling: the never-early check at `follow_up.py:357-360` compares `due_at` with the run-start `now`. In a long run an entry that becomes due mid-run is still requeued to the next bucket. A fresh clock there reads it now instead. Same change shape; I recommend it, and it reduces carried entries (F4 caveat).
- Knock-on: more `(mint, observed_at)` pairs differ from what the was-validated join expects. `store.py:1183-1193` marks a mismatch as `not_applied_value_mismatch` rather than applying it, so the cost is more of those rows, not wrong values. I will count them in Step 7.
- Test: a run whose clock advances between entries writes distinct `observed_at` values and the right day file across a midnight boundary; mutation = revert one call site, test must fail by exit code.

### (b) — split what fails a run
- Exit 1 if and only if `stage_errors`, `tombstone_bad_lines` or `error_abandoned` is non-zero. A run whose only errors were requeued single-call failures exits 0. `error_requeued` stays in the summary.
- Condition (i), in the same increment — a requeue-rate carrier. I propose: page when `error_requeued / due` exceeds **0.5%** in a run, **or** `error_requeued > 0` in **3 consecutive** runs. F2's worst run is 40/45.7k = 0.09%, so the ceiling does not fire on anything seen so far; the consecutive-run arm catches a slow, persistent provider problem. Both numbers are yours to set.
- Effect on alerts: `e8ba57f4`'s key stops re-minting on requeue-only runs; an abandoned entry still pages.

### (a) — the bound
- Bound by **entries per run and/or wall-clock**, not by buckets (`CATCHUP_MAX_BUCKETS`=48 bounds hours, and one hour can now hold 10k+). Everything a bounded run does not reach goes onto the record: re-filed to the next bucket and counted (`deferred_by_bound`), never silently dropped.
- Said plainly: **a bound does not drain a backlog when the serial network wait is the binding leg.** It ends runs on time and moves the queue forward; with demand above supply (§1) the deferred count grows every hour. It is still worth having — it stops the hourly timer from stacking runs back-to-back and keeps the lock free for the summary — but it must not be read as the fix.
- Ordering inside a bounded run: oldest first (today's order). That means the youngest checkpoints (1h, 6h — the ones the study cares about most because 68.67% die on day one) are the ones deferred. Alternative: newest-due first, so the 1h/6h reads stay on time and the backlog ages instead. **This is a study-design choice, not an engineering one — your ruling.**

## 3. WHAT CLOSES §1 — NOT IN THIS PAPER'S CODE, NEEDS A RULING ON WHO DECIDES
Two levers, and only two:
1. **Raise supply inside the existing rate.** One call per entry at 127/min uses half of the 240/min allowance; overlapping a small fixed number of calls (2–3 in flight, the existing pacer still enforcing 240/min) would reach the configured ceiling (14.4k/h) without changing the grid or the provider. Engineering, inside this batch's scope — **I recommend this, folded into P10 Step 9 (disposition 1: `e8ba57f4`'s close condition — a run that ends inside the bound with the queue keeping up — is unreachable without it).** It needs its own measurement first: per-call latency from the journal, to confirm F5's `NOT RE-READ` before I build on it.
2. **Lower demand** — fewer births (the Birth Cap allowance) or fewer checkpoints. Fewer checkpoints breaks the fixed grid ("never tune the schedule to the budget"); fewer births is Kyle's (KD-90). Not proposed.

**Two named items ride the supply ruling (Langston Step 4 on `e4cb4ab82`, 2026-12-01, `1577391769652306061`, findings 4 and 6 — added to this agreed work, no new plan row):**
- **(S-1) Promote can still stack the hourly timer.** `promote.MAX_CHECKS_PER_RUN` = 20,700 × 7 / 24 × 2 = 12,075. At the measured 127–144 calls/min a capped promote run takes 84–95 minutes, so it overruns its hour; the comment beside the cap assumes 240/min ("an hour of work takes ~25 minutes"). Whatever raises follow-up supply must state promote's wall time too, and Step 7 of the P10 code measures it.
- **(S-2) The reserve spends on the lowest-value reads first.** It takes the `RESERVE_CAP` entries with the oldest `due_at` (`follow_up.py`, the `heapq.nsmallest` selection); for tier 0 (1h/6h) those are the most overdue and least useful. Refinement to decide with S-1: order the reserve by tier, or skip reserve entries already past `DEFERRAL_PAGE_S[0]`.
- **The two backlog page arms return to the exit rule in the commit that raises supply** (pre-registered beside `BACKLOG_PAGES` in `follow_up.py`).

**Two more items ride the supply increment (Langston Step 4 r2 PROCEED, 2026-12-01, `1577402308046880979`, points 2 and 3 — §9.4 disposition 2, added to this agreed work, no new plan row):**
- **(S-3) A fault arm for the bound itself.** With both backlog arms publish-only, nothing exits 1 if the bound's own machinery degrades. Discriminator: **deferred work present in the read set while `reserve_handled == 0`** — its two causes are a reserve starved by setup plus the selection stream, or an empty candidate set while deferrals exist; neither is the known backlog, so it is silent on that and fires only on the fault. Needs one counter inside the `nsmallest` generator for pre-existing deferrals in the read set (`deferred_by_bound` counts only this run's new deferrals) and a page name outside `BACKLOG_PAGES`. **Until it exists, the Step 7 read of the published `follow_up_deferral` record is the only reader of the bound** — stated in the Step 7 note.
- **(S-4) The re-arm leaves a fence, not a hole.** B11's first check pins `BACKLOG_PAGES` to the pair, so the supply commit that empties it fails that check. At re-arm: flip the check to assert the empty set, and promote today's pair to a mutant (`frozenset()` → the pair) so re-adding a publish-only exemption is caught.

## 4. ORDER AFTER YOUR RULING
Your ruling on (a)/(b)/(c) and §3 → code (one increment) → Step 4 on the diff at the ref → CI 4/4 → install with the `INSTALLED` stamp → Step 7 on the next natural runs. Alerts: `e8ba57f4` resolves on a run that ends inside the bound; `6f9fa1d3` resolves at batch close after the `GOVERNANCE_EXCEPTIONS` row flips to open-retired; `88fc097f` HOLD; `a237a9e2` stands until close. None acked.
