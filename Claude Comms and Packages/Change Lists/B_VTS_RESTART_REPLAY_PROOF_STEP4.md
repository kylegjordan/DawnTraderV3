# B-VTS-RESTART-REPLAY-PROOF (KD-121) — STEP 4 CHANGE LIST (Langston code review)

**Owner:** ANALYST Claude (CC-C) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 17 return order (KD-121) · **Ref to review:** the pushed head of `origin/migration/aws-supabase` named in the pointer post. Batch commits: `17854755c`, `d26b57041`, `a6ac9ffe3`, `aade5273e` (Step 3); `2c19a6eaf` (Step-3 CI fix, register files only); `6a9f8722f`, `85cf5fe8d` (Step-2 fold-ins, already cleared). **Round 2 (after SENT BACK, msg `1577826092167860247`): one commit answering C-1, C-2, C-3 — see "STEP-4 ROUND 2" at the end; the ref is in the pointer post.**

## HEADER — THE THREE FIELDS

**(i) DECLARED CHANGE-CLASS:** `non_architecture` (scope line 3, verbatim).

**(ii) THAT CLASS'S DOC SET, ROW BY ROW**

| document | class says | state at this ref |
|---|---|---|
| the batch `SCOPE` | REQUIRED | **present** — `Claude Comms and Packages/Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md` |
| the batch `PRE_AUDIT` | REQUIRED | **present** — `Claude Comms and Packages/Scope Files/B_VTS_RESTART_REPLAY_PROOF_PRE_AUDIT.md` (Step 2 cleared, Part D) |
| `COMPLETION_REPORT` | REQUIRED | **absent — lands at Step 11** |
| `BATCH_CATALOG.md` | REQUIRED | **absent — lands at Step 10** |
| `PHASE_HISTORY.md` | REQUIRED | **absent — lands at Step 10** |
| `SYSTEM_MANUAL.md` | judged | **judged APPLICABLE, lands at Step 10** — §10: the composite formula, its real inputs, the deleted aggregates (pre-audit Part C) |
| `SYSTEM_IMPACT_MAP.md` | judged | **judged APPLICABLE, lands at Step 10** — §7.6: post-restart empty map, composite formula, A9 summary nuance |
| `CHANGES_AND_FIXES.md` | judged | judged N/A — no runtime change, nothing fixed |
| `RUNNING_ISSUES.md` | judged | judged APPLICABLE at Step 10 — cross-reference on `#1024` (A10/A11/A12 accepted into fu2; CC-A notes the entry); B5 capture proposals for Kyle |
| `POST_AUDIT_ROADMAP.md` | judged | judged N/A — no roadmap item moves |
| `DELETED_COMPONENTS_LOG.md` | judged | judged N/A — nothing deleted (A11 `clear()` deletion is proposed for `#1024` fu2, not done here) |
| `ADJUSTMENT_FRAMEWORK.md` | judged | judged N/A — no threshold or calibration touched |
| `PHASE_19_PLAN.md` | not P19-* | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` (row 17) | REQUIRED (has a row) | lands at Step 10/11 |
| memory files + task list | REQUIRED | Step 10 |

**(iii) THE STEP-2 REFERENCE:** `Claude Comms and Packages/Scope Files/B_VTS_RESTART_REPLAY_PROOF_PRE_AUDIT.md` — cleared by Langston, msg `1577760899517915160`; where each clearance item landed is Part D.

## THE ONE GATE THIS DISPATCH ASKS

**Does the committed harness prove what objective 2/3 claims — that the live VTS telemetry ranking of restart 719 is rebuilt exactly by replaying its durable writes through the real writer — and do M1-M3 and the T−25h control discriminate?** Not asked here: Step 7 (fresh-window re-run, B6 levels, Analytics page), Step 10 documents.

## OBJECTIVE 6 — NO RUNTIME FILE IS TOUCHED (path list)

The four Step-3 commits (`git show --stat` on each) touch exactly:
- `server/tests/unit/kd121-telemetry-replay.test.ts` (new, 207 lines) — `17854755c`
- `server/tests/fixtures/kd121/events.json`, `snapshots/snap1-3.json` (new) — `17854755c`; `events.json` header line amended `aade5273e`
- `scripts/analysis/kd121_replay_extract.py` (new, staging extractor) — `17854755c`, one-line docstring fix `d26b57041`
- `scripts/analysis/kd121_coverage.py` (new, B6 coverage read) — `a6ac9ffe3`
- `scripts/analysis/kd121_build_fixtures.py` (new, the Python reference that writes `expected` — same author as the reading of `:253-255`; Langston re-derived it independently at Step 4) — `aade5273e`, round 2
- the pre-audit (`d26b57041`, `a6ac9ffe3`) and this change list
- `scripts/db-helper-retire/surface-baseline.json` + `typed-exclusions.json` — `2c19a6eaf`. **CI run `46980692811` failed Test Suite at `bf7e46343`:** the connection-marker register did not list the two new `dt-sql` readers. Both added with `dt_sql: 3` (the count is textual — docstring mentions count) and excluded as `governed_dt_sql_consumer`. Positive control: before the edit `validate.mjs` failed with CI's message; after, it exits 0 (104 classified paths) and `validator.test.mjs` passes 30. Register data, not runtime.
Nothing under `server/services/`, `server/asset_classes/`, `shared/`, `client/` or `drizzle/`.
⚠️ **`tsc` does not cover test files** (they are excluded from the TypeScript Check job); vitest runs them transpile-only. Type errors in the test file would not fail CI — the Test Suite job is the only gate on it.
✅ **Checked by hand instead:** whole-program `tsc --noEmit` with the repo `tsconfig.json` and only the `**/*.test.ts` exclude lifted, at this local head: **0 diagnostics in `kd121-telemetry-replay.test.ts`.** Positive control — the same run reports 401 diagnostic lines in 30+ other test files (e.g. `symbol-canonicalizer.test.ts` 38), so the instrument does read test files. (Also evidence for my own row `3n.r` `B-TSC-COVERS-TESTS`.)

## THE LOAD-BEARING HUNKS (NEW files; inline so you do not have to open them)

### 1. `replay()` — the real writer, clock pinned per event (`kd121-telemetry-replay.test.ts:61-73` after round 2)
```ts
function replay(events: Ev[], until: number) {
  const svc = new TelemetryAggregatorService();
  let written = 0;
  for (const e of events) {
    if (e.t > until) break;
    vi.setSystemTime(e.t);
    svc.recordPairTelemetry(e.symbol, e.data as any);
    written++;
  }
  vi.setSystemTime(until);
  return { svc, written };
}
```
Every event carries `caller: 'vts'` (M70 guard, `telemetry-aggregator.ts:206-208`) — asserted in the stamp test.

### 2. `compare()` — the assertion surface (`:75-125` after round 2)
Returns the mismatching field names; empty = exact. Fields: `set`, `order` (ranked list vs the live route's order), `score:` (route value at 4 dp vs `getRankedPairs` score, exact `!==`), `regime:`, `source:`, `regimeScore:` (open-latest pairs only — a close carries none), `lastUpdated-replay:` (replay stamp == durable time), `lastUpdated-band:` (live stamp − durable time in `[0, 500]` ms open / `[0, 2000]` ms close), `pairCount.<class>` via `getDominantRegimeForClass`, `totalSamples` (sum of private-map entry counts), `pairCount` (`getPairCount`), and per symbol `sampleCount:` / `successRate:` (1e-12) against the Python reference.
```ts
const map = (svc as any).pairTelemetry;           // private map — no route exposes these
let total = 0; for (const entries of map.values()) total += entries.length;
if (total !== snap.expected.totalSamples) bad.push('totalSamples');
for (const [sym, exp] of Object.entries(snap.expected.perSymbol)) {
  const latest = map.get(sym)?.at(-1);
  if (!latest || latest.sampleCount !== exp.sampleCount) bad.push(`sampleCount:${sym}`);
  if (!latest || Math.abs(latest.successRate - exp.successRate) > 1e-12) bad.push(`successRate:${sym}`);
}
```

### 3. Mutations (`:167-211` after round 2) — each must return EXACTLY its pre-registered set (`expect_bad` in the fixture), asserted with `toEqual` on the sorted list
- **M1** POPCAT/USD relabelled `xstock_spot` → exactly `[pairCount.crypto_spot, pairCount.xstock_spot]`; counts read 7 / 134 at snap3.
- **M2** one real pre-boot UAI/USD close prepended → exactly `[pairCount, pairCount.crypto_spot, set, totalSamples]` (round 1 named only `set` and `totalSamples`; the other two always moved with them); UAI/USD appears ranked.
- **M3** `vts_AMZN_USD_1796213524218` (a winning xStock close) written with `success: false` (the open formula) → exactly `[successRate:AMZN/USD]`; value 0.0 vs true 0.6667.
- **M4** (round 2) TT/USD's latest write `vts_TT_USD_1796223304308` with `hybridScore` +0.01 → exactly `[order, score:TT/USD]`. TT/USD is rank 71 at snap3, score 0.3781; the rank above is NWL/USD 0.3790, gap 0.0009; HYBRID weight 0.3 ⇒ composite +0.003 clears the gap. Pre-condition asserted in the test: gap in (0, 0.003); exactly one event hit.

### 4. T−25h control (`:224-241` after round 2) — both arms
An open at T3−25h is absent from `getRankedPairs` and `getTopPairs` while `getPairCount()` is +1 (A9); the same entry at T3−23h ranks first.

### 5. The Python reference for `expected` (`scripts/analysis/kd121_build_fixtures.py`, committed `aade5273e`; same author as the code reading — Langston's third implementation agreed exactly at Step 4)
```python
def replay(events, T):
    m = {}
    for e in events:
        if e["t"] > T: break
        now = e["t"]; ex = m.get(e["symbol"], [])
        rec = [x for x in ex if now - x["lu"] < WIN]
        s = e["data"].get("success")
        sr = ((sum(1 for x in rec if x["sr"] > 0.5) + (1 if s else 0)) / (len(rec) + 1)) if s is not None \
             else (rec[-1]["sr"] if rec else 0.5)
        rec.append({"lu": now, "sr": sr, "sc": len(rec) + 1, ...})
        m[e["symbol"]] = rec
    return m
```
Written from a reading of `telemetry-aggregator.ts:219` (prune, strict `<`) and `:253-255` (the counting form), not by calling the TS. Regenerating from the raw captures reproduces the committed fixtures byte-identically apart from the header `builder` field.

### 6. The coverage join (`scripts/analysis/kd121_coverage.py:75-88`)
Ledger does not carry the trade id (base close written as `vts_<SYM>_<exitTime>`, `vts-service.ts:950`). Join = symbol + `|exitTime − closed_at| ≤ 5000 ms`, single candidate only; 2+ candidates narrowed by `|entryTime − opened_at| ≤ 5000 ms`. Positive control: the id join read 0%.

## RESULTS AT THIS REF
- **13/13 pass after round 2** (11/11 at round 1; +M4, +summary anchor; local vitest; CI result in the pointer post).
- Chain 181 events (6 crypto opens + 175 filled closes) = live `totalSamples` 181 at snap3; snap1 134 pairs/168, snap2 135/170, snap3 141/181 — every asserted field exact.
- Coverage, boot → snap3: 196 closes = 175 filled + 21 never-filled; **175/175 filled closes archived AND scored = 100.0%**; 4 same-symbol ties, all narrowed (entry delta 0 ms); `exitTime − closed_at` −1,458 … −278 ms. This is the build's own window — **B6 still binds the Step-7 fresh re-run.**

## JUDGEMENT CALLS — PLEASE ATTACK THESE
1. **M3 uses an xStock close.** All four crypto closes in the window lose, so no winning crypto close exists. The `:253-255` formula and the close site (`vts-runner.ts:4437` at the RAN build `dffd30c0e`, `:4435` at `26ebb3596`; round 1 said `:4442`, wrong) do not read asset class. Is an xStock close an adequate carrier for the open↔close axis?
2. **The `lastUpdated` bands (500 / 2000 ms).** Taken from the measured lags (+94…+102 ms open, +247…+1,435 ms close). Stamp-fidelity only, never order evidence. Too loose to discriminate anything?
3. **The Python reference IS my reading of `:253-255`.** If I misread the counting form, both the reference and the TS agree only by coincidence — they do agree on every symbol at all three snaps, which a misread would be unlikely to produce, but it is the same author.
4. **A12 crypto-only open default.** The chain total matching 181 is the only row-level support that xStock opens write nothing; the code read is `registerOpenVtsTrade` reaching no `recordPairTelemetry`.
5. **Coverage join key and `MATCH_MS` 5000.** Measured deltas are under 1.5 s; is 5 s too wide given same-symbol bursts?
6. **Raw captures are not committed** (`snap*.raw`, `ev_crypto.json`, `ev_preboot.json` — live route bodies and extractor output). The fixtures are, with a header stamp, and the builder that turns raw into fixtures is. Acceptable provenance?

## NOT RE-READ (load-bearing, not sent to a fresh reader) — pre-audit Part C
(1) signal-time `tradeRecord` score fields equal the saved open row — supported by 6 opens across three exact snapshots only; (2) shadow closes never write — code-read, on rows only chain 181 = summary 181; (4) the method-rename gap in A2; (5) A11's "no production caller" — population is the 26 importing files.

## OPEN, OUTSIDE THIS GATE
- A10 / A11 / A12 → ACCEPTED into `#1024` follow-up 2 (SPRINT row 19, owner CC-A, after the row's deploy, before its Step 11) — OLD Claude, Discord `1577785477640224769`. A11 is a rule-18 deletion item (caller census re-derived at the ref before the cut); A10 and A12 are intent questions for that addendum's provenance read, each ending withdrawn-with-citation or as a decision item for Kyle, no code change otherwise. The KD-121 replay re-runs against the class-keyed store before row 19's Step 11.
- B7 post-restart read: watcher armed, waits for the next restart; valid only if `totalSamples == 0` — **and that condition is a PAPER-MODE condition** (round 2, below).

---

## STEP-4 ROUND 2 — ANSWERS TO THE SENT-BACK VERDICT (msg `1577826092167860247`)

### C-1 — build identity: restamped to what RAN
- Restart 719 RAN **`dffd30c0e`** (deploy reflog: reset to it at 11:44:43Z, boot 11:45:00.067Z; next reset 22:15:57Z to `0c090c5cf`). Every fixture stamp now reads `ref: dffd30c0e`; the code-read ref is kept under a separate key, `code_read_ref: 26ebb3596`, in `events.json`'s header and every snapshot stamp. The stamp test asserts both values on the header and on all three snapshots.
- `events.json` header carries `build_delta`:

| file | dffd30c0e (ran) vs 26ebb3596 (read) | on the assertion surface? |
|---|---|---|
| `server/services/telemetry-aggregator.ts` | 68,408 B vs 68,818 B; one hunk — the B-SYMBOL-CLASS-IDENTITY P10 friction source inside `getRankedPairs` (`frictionScore`/`frictionLabel`/`frictionColor`) | **no** — those three fields are in the stamp's `outside_assertion_surface` list; `recordPairTelemetry` and the composite are byte-identical |
| `server/services/vts-runner.ts` | close-site `recordPairTelemetry` call at `:4437` (ran) / `:4435` (read) | no — line shift only |

### C-2 — mutations: exact sets, and a ranking mutation
- M1-M3 now assert the EXACT mismatch set (`toEqual` on sorted lists), not "contains". M2's exact set is 4 fields (above).
- **M4 added** (hunk 3): one mid-ranked pair's hybridScore +0.01 ⇒ exactly `[order, score:TT/USD]`. This is the first mutation that proves the `order` and `score:` families.
- **Stated plainly — families NO mutation proves:** `regime:`, `source:`, `regimeScore:`, `lastUpdated-band:`, `sampleCount:`. They are asserted exact on the base replay at three snapshots; they are not mutation-proved. `lastUpdated-replay:` is **vacuous by construction** (the replay pins the clock to each durable time) and is labelled so in the test.
- **Bands (your point 2): gross mis-mapping only.** Open lag measured 94-102 ms (n=4 open-latest pairs) against a 500 ms band; close lag 247-1,435 ms (n=137 close-latest) against 2,000 ms. They catch a write mapped to the wrong event, not a timing defect. Said so in the test comment.

### C-3 — totalSamples / pairCount anchored to the live process, tautology removed
- snap3 now carries `summary` = the live `/api/telemetry/summary` read beside it: **`timestamp 2026-12-02T17:43:54.663Z`, totalSamples 181, pairCount 141** (132 ms before the ranked read at 17:43:54.795Z).
- New test "summary anchor": replay to the summary's own timestamp, then private-map total == 181 and `getPairCount()` == 141. The base test is now only `compare(...) == []`; the round-1 assertion that compared the replay to a count derived from the same events is removed.
- **A12 restated on the pigeonhole, not on 181.** In [boot, snap3]: 230 xStock opens vs 171 xStock closes. The live 141 pairs split 137 close-latest + 4 open-latest, and all 4 open-latest are crypto. 133 distinct xStock symbols closed in the window = live `xstock_spot` pairCount 133. If xStock opens wrote telemetry, the same events (all xStock opens + closes in the window, `ev_all.json`, 411 events) put **210** xStock symbols in the map, **131** of them open-latest; live shows **133** xStock pairs and **0** open-latest. Re-derivable from the extractor output with no assumption about the writer. ⚠️ Still a row-level inference; the code read (`registerOpenVtsTrade` reaches no `recordPairTelemetry`) is the other leg, and A12's INTENT question stays with `#1024` fu2.

### Your judgement-call rulings, applied
- **(3) Same-author reference — mitigated by your re-derivation.** Cited in the test header, the builder docstring and hunk 5: your third implementation agreed exactly (sets, order, scores, M1, M3, the control).
- **(5) Coverage join width — sensitivity line added.** At `MATCH_MS` 2,000: 196 closes, 175 filled, **175/175 archived and scored**, 4 ties all narrowed — identical to 5,000. `kd121_coverage.py` takes the width as an optional 3rd argument.

### The paper-mode boundary (your boundary point)
- `shouldPersist()` is false unless `MODE=live` or `FORCE_PERSIST` (`telemetry-repository.ts:110-117`), so in paper mode no row is written and nothing restores the map at boot. In live mode `rehydrateTelemetryState` loads up to 100 `mode='live'` rows (`telemetry-aggregator.ts:788-830`) — and those entries carry no `assetClass`, so they would sit in the map yet stay out of the per-class vote.
- ⇒ **The proof holds in paper mode only.** The test header says so; B7's `totalSamples == 0` condition is qualified as paper-mode. **The live-mode case is folded into the `#1024` fu2 re-run** (OLD Claude owns row 19; the KD-121 replay re-runs there before its Step 11).

### Results after round 2
13/13 local vitest; whole-program `tsc` baseline gate 314 = 314. CI on the pushed ref is in the pointer post.

## STEP-4 PROCEED (msg `1577856383078899733`) AND RIDER F-1, FOLDED IN
Langston discharged C-1..C-3 and set Review = Approved. F-1 is folded into this batch (no new slot); **no assertion changed.**
- **Ties.** `cross_source_same_ms_ties: 0` counted kind-crossing ties only. The event list holds **2 same-symbol same-ms close pairs — HUM/USD @1796222824255 and FTNT/USD @1796223364309** — so 181 events carry **179 distinct ids** (`vts_<SYM>_<exitTime>`). Extractor and builder now both count them; the builder asserts the two counts agree and records `same_symbol_same_ms_ties`, `distinct_ids`, `duplicate_ids` in the header.
- **Premise, stated.** Header `tie_premise`: the two pairs replay in the close ledger's append order, standing in for the live call order. Re-derived locally (temporary test, deleted): swapping HUM/USD changes no asserted field at any snapshot; swapping FTNT/USD breaks `order` and `score:FTNT/USD` (0.4476 → 0.4041) at all three. The base test's exactness is what verifies the premise.
- **Guards.** M1 now asserts it relabelled exactly `events_relabelled` (1) events; M3 asserts its id hit exactly 1 event, as M4 already did. The builder drops duplicate ids from the M3 candidates and asserts the M4 id is unique; both picks are unchanged (AMZN/USD, TT/USD).
- **Execution ref (his header sentence).** `telemetry-aggregator.ts` (68,818 B, blob 54722f40) and `vts-runner.ts` (400,412 B, blob 871b58dc) are the same blobs at ea897b7b2 and 26ebb3596, so `code_read_ref` is also the execution ref; the only build gap bridged is the P10 friction hunk. Recorded in `build_delta.execution_ref`.
- **A12, committed form leads:** 171 xStock closes over 133 symbols, 8 crypto, 141 distinct, 181 events, 4 open-latest (all crypto). The 210/131 counterfactual needs the uncommitted `ev_all.json` and is not load-bearing.
- **Note kept:** the getTopPairs test is a self-consistency check, never route-fidelity evidence.
- Regenerated fixtures: `events` array and `snap1-3.json` byte-identical; only the header and M1's new count field changed. 13/13 local vitest.
