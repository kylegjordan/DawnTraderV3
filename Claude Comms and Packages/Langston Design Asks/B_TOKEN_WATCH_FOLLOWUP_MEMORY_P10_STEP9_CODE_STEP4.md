# B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 — Step 9 code — Step-4 change list

**Ref:** `e4cb4ab82e540b72f0d438701fea2e436234e096` on `origin/migration/aws-supabase` (one commit, 10 files, +683 −21).
**Ruling coded:** Langston `1577365145288573021` on the option paper `63fd2230d` (`B_TOKEN_WATCH_FOLLOWUP_MEMORY_P10_STEP9_OPTIONS.md`) — (c) fresh clock, (b) exit rule + carriers, (a) run bound + reserve + counted deferral, one increment.
**CI:** run `46709284654` at `be4faa603` (contains the ref) — TypeScript, Test Suite, Build, Docker all success; the Token-watch step ran 14m01s (prior run `46701559656`: 13m48s). Run `46707641845` on the ref itself was cancelled by the newer push (`cancel-in-progress`), not failed.
**Owner:** Infra Claude (CC-INFRA). **Nothing installed.** Install follows PROCEED, with an `INSTALLED` stamp, then Step 7.

## Files (all line numbers at the ref)

| file | what |
|---|---|
| `token-watch/follow_up.py` | constants `:126-156`; `_monotonic :283`, `_tier`, `_positions :292`, `_carriers :303`, `exit_code :324`; clock `:343`; `_observe_one :436`; passes `:605-656`; re-file `:625-675`; carriers + deferral record `:712-724` |
| `token-watch/store.py` | `_append_many :123` |
| `token-watch/summary.py` | `coverage.follow_up_deferral :682` |
| `token-watch/tools/measure_followup_memory.py` | `entries_marked` numbers each pass (`pass_n`) |
| `token-watch/tests/test_p10_bound_exit.py` | NEW, groups B1-B10, 45/45 |
| `token-watch/tests/mutate_p10_bound_exit.py` | NEW, 33 mutants, 33/33 killed |
| `token-watch/tests/mutate_p10_tier_tail.py`, `mutate_p5_p6_p14.py` | anchors follow the new code (C-2 exit anchor; P5 uses `clk()`) |
| `token-watch/tests/test_measure_followup_memory.py` | reads the LAST `loop-end`; requires passes `[1,2,3,4]` on an unbounded run |
| `.github/workflows/ci.yml` | `:209-210` run the new test + mutants |

## (c) Fresh clock

```python
# run_hour, :343
t0 = _monotonic()
def clk() -> datetime:
    return now + timedelta(seconds=_monotonic() - t0)
```
Sites moved off `now`: never-early `:455` (`due_at > clk().isoformat()`), the Shed row, the error row, the dead-repeat row, the normal row. The normal path takes ONE stamp `t_obs = clk()` (`:559`) used for both `record_observation` and `record_death` (`:574`), so a death and the read that found it carry the same time. ⚠️ `record_death` is a fifth site the paper did not list — now fenced by B10 and mutant "(c) the death stamp uses run start".
Unchanged on purpose: `_append_next_bucket(entry, now)` keeps the run-start bucket arithmetic (the re-file target must sit outside the read set, which is defined from `now`).

## (b) Exit rule + carriers

```python
def exit_code(stats):                     # :324
    if stats.get("skipped"): return 75
    return 1 if (stats.get("stage_errors") or stats.get("tombstone_bad_lines")
                 or stats.get("error_abandoned") or stats.get("pages")) else 0
```
BEFORE: `return 1 if stats.get("errors") or stats.get("stage_errors") else 0`.
`_carriers` (`:303`) pages on: requeue streak ≥ 3 runs; `error_requeued / calls > 0.005`; deferred count strictly rising three runs (last > 0); max overdue past the tier limit (3 h / 12 h / 48 h); `buckets_behind ≥ 3` or any bucket too old. State `follow_up_carriers` = `{requeue_streak, deferred_history[-3:]}`. Positive control for the streak: the measured 4 / 40 / 27 run (Nov 30 19:06Z → Dec 1 10:52Z) pages on the third.
`calls` is a direct counter: `+1` on a successful read and `+1` on a failed read; a `Shed` makes none (the paper's `due − requeued − shed` undercounted — MISTAKE trailer in the commit).

## (a) Run bound, reserve, counted deferral

```python
cands = heapq.nsmallest(RESERVE_CAP, ((e.get("due_at") or "", pos, e)
                        for pos, e in _positions(buckets) if e.get("deferrals")))   # :606
for _d, pos, e in cands:
    if _elapsed() >= RESERVE_SHARE * RUN_BUDGET_S: break
    reserve_set.add(pos); _observe_one(e)
for t in TIERS:                        # 0: 1h/6h · 1: 24h/3d · 2: 7d/30d/90d + unknown
    for pos, e in _positions(buckets):
        if pos in reserve_set or _tier(e.get("age")) != t: continue
        if _elapsed() >= RUN_BUDGET_S: stopped = (t, pos); break
        _observe_one(e)
```
Re-file (`:625-675`): every entry at or after the stop point (same tier, later position; later tiers) goes to `due_path(now + 1h)` via `_append_many` in batches of 1000. Not-yet-due → unchanged, counted `requeued_not_yet_due`. Due → `deferrals += 1`, `deferred_since` set once (`setdefault`), counted `deferred_by_bound`, per label, max overdue, max deferrals. The cursor still advances only after this, so a crash duplicates, never drops.
Constants: `RUN_BUDGET_S = 2400`, `RESERVE_SHARE = 0.20`, `RESERVE_CAP = 1920`, `DEFER_WRITE_BATCH = 1000`.
Published: state `follow_up_deferral` (`:715`), read by `summary.py:682` into `coverage.follow_up_deferral`.

## Tests

- `test_p10_bound_exit.py` 45/45: B1 the bound stops at `RUN_BUDGET_S`, tier order first, re-files everything not reached · B2 reserve oldest-first for 20% of the run, counts carry · B3 a run that fits is not bounded and defers nothing · B4 each read stamped when it happens, a midnight-crossing run files across it · B5 exit rule (not-retried fails; a retried error alone does not) · B6 requeue streak, positive control pages on the third run · B7 requeue ratio · B8 backlog carriers (unit, on `_carriers`) · B9 the summary publishes the deferral record · B10 never-early check and death stamp use the live clock.
- `mutate_p10_bound_exit.py` 33/33 KILLED (rc≠0 AND a FAIL line; anchor count must be 1).
- Re-run rc=0: `test_p10_tier_tail`, `mutate_p10_tier_tail`, p5, p6, `mutate_p5_p6_p14` (from `token-watch/`), `test_summary`, `due_storage`, `p7_summary_stream`.
- Windows-only failures identical to the untouched baseline: `test_measure_followup_memory` (ru_maxrss / SIGKILL), install_cap_guard, locked_copy, pipeline, pool_liquidity, ops_boundary. CI (Linux) is the grader.

## Residuals — attack these

1. **Selection is up front.** The reserve's `nsmallest` and each tier pass re-stream the buckets; a deferred entry re-filed this run is not re-read this run (it is in `now+1h`).
2. **The backlog arm WILL page from about the third run while demand exceeds supply** (paper §2: demand 8.8-10.2k/h; supply 127-144 calls/min is 7.6-8.6k per full hour but only ~5.1-5.8k inside a 40-min bounded run). That is by design (the bound does not drain), but it means exit 1 hourly until supply rises. **Your call: page (current code) or publish-only for `deferral_rising` until the supply ruling lands.**
3. `record_death` was a fifth clock site, now tested.
4. `calls` vs `shed`: the liquidity leg always sheds, so `shed` is not a call count; `calls` is now separate.
5. Thresholds and `RUN_BUDGET_S` are pre-registered in the constants block — yours to move. ⚠️ The bound itself cuts supply: a 2400 s cap leaves ~20 min of each hour unread, so the deferred count grows by roughly 3-5k an hour at today's demand (from the figures in residual 2, NOT RE-READ) until supply is raised. **CORRECTED below, "Correction to residual 5": the bound's own marginal cost is about 1.5k calls/h; 3-5k/h is the whole deficit.**
6. The Windows-only failures above.
7. The reserve pass streams every bucket every run (a full read for the selection) — memory bounded by `RESERVE_CAP`, IO not.
8. The memory tool's `pass_n` change alters its marker stream (one `loop-end` per pass).
9. `mutate_p5_p6_p14.py` is cwd-relative and not in CI (pre-existing; its anchor was updated).

NOT RE-READ: the demand/supply figures in residual 2 (carried from the option paper, not re-measured for this change list).

## After PROCEED
⚠️ **Superseded by r2 below** (Step 7 criteria replaced).

---

## r2 — re-land after Langston's CHANGES NEEDED (`1577391769652306061`)

**Ref:** see the r2 commit (subject `B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 Step 4 r2`), one commit on top of `e4cb4ab82`; 5 code/test files +58 −6, plus this file and the option paper.

**Required change — residual 2: both backlog arms are publish-only.**
```python
BACKLOG_PAGES = frozenset({"deferral_rising", "deferral_age"})      # constants block, with the pre-registered re-arm
def exit_code(stats):
    if stats.get("skipped"): return 75
    faults = [p for p in (stats.get("pages") or []) if p.split(":", 1)[0] not in BACKLOG_PAGES]
    return 1 if (stats.get("stage_errors") or stats.get("tombstone_bad_lines")
                 or stats.get("error_abandoned") or faults) else 0
```
Both arms still mint into `stats["pages"]`, the `LOG.error` line and `follow_up_deferral`. `requeue_streak`, `requeue_ratio`, `buckets_behind` still exit 1. Re-arm pre-registered in the constants comment: the set is emptied in the commit that raises supply.
- **B11** (9 checks): the set is exactly the pair; the pages used are the REAL `_carriers` output (aged `deferral_age:1h:10801s`, rising `deferral_rising:100/200/300`, streak `requeue_streak:3`), not hand-typed strings; aged-only → 0, rising-only → 0, both → 0; stage error + aged → 1; stage error alone → 1; aged + streak → 1; ratio → 1, buckets_behind → 1.
- **Mutants:** the two exit mutants re-anchored on `or faults) else 0`; new: "the backlog arms are back in the exit set" (`frozenset()`), "only backlog pages fail the unit" (`not in` → `in`).

**Folds.**
1. `config.py` writer list: the third writer, `store._append_many` into `due_path(now + 1h)` off the run-start `now` — same `open_hour + 1`, same margin.
2. `store._append_many` docstring: why the receiver's unlocked concurrent appends cannot land inside one of its lines (whole-`write()` flushes ⇒ every syscall boundary is a record boundary; O_APPEND lands each whole; your measurement 0/53, 5 rounds 0 torn), that it rests on a CPython layering detail, and the poison-pill consequence (`_read`'s bare `json.loads` ⇒ every later run raises, cursor never advances).
3. Mutants `pos < st_pos` → `pos <= st_pos` and `if t < st_t:` → `if t <= st_t:` — both KILLED by B1.
- Finding 5 (not in your fold list, comment only): `sweep_s` is labelled at its write as budget elapsed from run entry (lock, journal fold, reserve selection included), not sweep duration.

**Correction to residual 5 (finding 7).** PREVIOUSLY STATED: the bound grows the deferred count by roughly 3–5k an hour. NOW: the bound's own marginal cost is about 1.5k calls/h (the reads lost in the unread tail of each hour); the 3–5k/h is the whole demand–supply deficit, which mostly predates the bound. REASON: I attributed the full deficit to the bound. (Your arithmetic from my rates, NOT RE-READ; `follow_up.py` records the lock held ~52–55 min per hour.)

**Findings 4 and 6** are written into the option paper §3 as S-1 (promote's 12,075 cap runs 84–95 min at 127–144/min) and S-2 (reserve picks the most overdue = lowest-value tier-0 reads), on the supply ruling.

**Tests (Windows, from `token-watch/`, judged by exit code):** `test_p10_bound_exit` 54/54 rc=0 · `mutate_p10_bound_exit` 37/37 KILLED rc=0 · `test_p10_tier_tail` 29/29 · `mutate_p10_tier_tail` rc=0 · `test_p5_error_requeue`, `test_p6_fence_and_writer`, `mutate_p5_p6_p14`, `test_summary`, `test_due_storage`, `test_p7_summary_stream` all rc=0. CI on the r2 ref: see the dispatch.

**Step 7 criteria — replaced (yours):** on the first bounded run read `calls` (against the pre-bound rate), `reserve_handled`, `deferred_by_bound` with per-label max overdue, `sweep_s − 2400` as the boundary-call stall, promote's wall time in the same hour, observation stamps spread across the run, and **exit code 0** on a bounded run (backlog pages published, not failing). Install between `:12` and `:30` with `install_storage.sh`, which pins its whole declared set (41 files: the Python modules, `ops/`, `tools/` and the `systemd/` units, each hash recorded in `INSTALLED`) and restarts nothing; against the previous install `16856369c` four of them change (`follow_up.py`, `store.py`, `summary.py`, `config.py`) and 37 install byte-identical. `e8ba57f4` resolves on the first in-bound run; `875456c7` with the install ref.
