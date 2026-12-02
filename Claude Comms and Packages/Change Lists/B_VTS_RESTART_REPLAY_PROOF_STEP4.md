# B-VTS-RESTART-REPLAY-PROOF (KD-121) — STEP 4 CHANGE LIST (Langston code review)

**Owner:** ANALYST Claude (CC-C) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 17 return order (KD-121) · **Ref to review:** the pushed head of `origin/migration/aws-supabase` named in the pointer post. Batch commits: `17854755c`, `d26b57041`, `a6ac9ffe3`, `aade5273e` (Step 3); `2c19a6eaf` (Step-3 CI fix, register files only); `6a9f8722f`, `85cf5fe8d` (Step-2 fold-ins, already cleared).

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
- `scripts/analysis/kd121_build_fixtures.py` (new, the independent reference that writes `expected`) — `aade5273e`
- the pre-audit (`d26b57041`, `a6ac9ffe3`) and this change list
- `scripts/db-helper-retire/surface-baseline.json` + `typed-exclusions.json` — `2c19a6eaf`. **CI run `46980692811` failed Test Suite at `bf7e46343`:** the connection-marker register did not list the two new `dt-sql` readers. Both added with `dt_sql: 3` (the count is textual — docstring mentions count) and excluded as `governed_dt_sql_consumer`. Positive control: before the edit `validate.mjs` failed with CI's message; after, it exits 0 (104 classified paths) and `validator.test.mjs` passes 30. Register data, not runtime.
Nothing under `server/services/`, `server/asset_classes/`, `shared/`, `client/` or `drizzle/`.
⚠️ **`tsc` does not cover test files** (they are excluded from the TypeScript Check job); vitest runs them transpile-only. Type errors in the test file would not fail CI — the Test Suite job is the only gate on it.
✅ **Checked by hand instead:** whole-program `tsc --noEmit` with the repo `tsconfig.json` and only the `**/*.test.ts` exclude lifted, at this local head: **0 diagnostics in `kd121-telemetry-replay.test.ts`.** Positive control — the same run reports 401 diagnostic lines in 30+ other test files (e.g. `symbol-canonicalizer.test.ts` 38), so the instrument does read test files. (Also evidence for my own row `3n.r` `B-TSC-COVERS-TESTS`.)

## THE LOAD-BEARING HUNKS (NEW files; inline so you do not have to open them)

### 1. `replay()` — the real writer, clock pinned per event (`kd121-telemetry-replay.test.ts:49-60`)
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

### 2. `compare()` — the assertion surface (`:63-110`)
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

### 3. Mutations (`:152-187`) — each must break exactly its pre-registered field
- **M1** POPCAT/USD relabelled `xstock_spot` → `pairCount.crypto_spot` and `.xstock_spot` both differ; counts read 7 / 134 at snap3.
- **M2** one real pre-boot UAI/USD close prepended → `set` and `totalSamples` differ; UAI/USD appears ranked.
- **M3** `vts_AMZN_USD_1796213524218` (a winning xStock close) written with `success: false` (the open formula) → `successRate:AMZN/USD` differs; value 0.0 vs true 0.6667.

### 4. T−25h control (`:189-206`) — both arms
An open at T3−25h is absent from `getRankedPairs` and `getTopPairs` while `getPairCount()` is +1 (A9); the same entry at T3−23h ranks first.

### 5. The independent reference for `expected` (`scripts/analysis/kd121_build_fixtures.py`, committed `aade5273e`)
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
- **11/11 pass** (local vitest; CI result in the pointer post).
- Chain 181 events (6 crypto opens + 175 filled closes) = live `totalSamples` 181 at snap3; snap1 134 pairs/168, snap2 135/170, snap3 141/181 — every asserted field exact.
- Coverage, boot → snap3: 196 closes = 175 filled + 21 never-filled; **175/175 filled closes archived AND scored = 100.0%**; 4 same-symbol ties, all narrowed (entry delta 0 ms); `exitTime − closed_at` −1,458 … −278 ms. This is the build's own window — **B6 still binds the Step-7 fresh re-run.**

## JUDGEMENT CALLS — PLEASE ATTACK THESE
1. **M3 uses an xStock close.** All four crypto closes in the window lose, so no winning crypto close exists. The `:253-255` formula and the close site (`vts-runner.ts:4442`) do not read asset class. Is an xStock close an adequate carrier for the open↔close axis?
2. **The `lastUpdated` bands (500 / 2000 ms).** Taken from the measured lags (+94…+102 ms open, +247…+1,435 ms close). Stamp-fidelity only, never order evidence. Too loose to discriminate anything?
3. **The Python reference IS my reading of `:253-255`.** If I misread the counting form, both the reference and the TS agree only by coincidence — they do agree on every symbol at all three snaps, which a misread would be unlikely to produce, but it is the same author.
4. **A12 crypto-only open default.** The chain total matching 181 is the only row-level support that xStock opens write nothing; the code read is `registerOpenVtsTrade` reaching no `recordPairTelemetry`.
5. **Coverage join key and `MATCH_MS` 5000.** Measured deltas are under 1.5 s; is 5 s too wide given same-symbol bursts?
6. **Raw captures are not committed** (`snap*.raw`, `ev_crypto.json`, `ev_preboot.json` — live route bodies and extractor output). The fixtures are, with a header stamp, and the builder that turns raw into fixtures is. Acceptable provenance?

## NOT RE-READ (load-bearing, not sent to a fresh reader) — pre-audit Part C
(1) signal-time `tradeRecord` score fields equal the saved open row — supported by 6 opens across three exact snapshots only; (2) shadow closes never write — code-read, on rows only chain 181 = summary 181; (4) the method-rename gap in A2; (5) A11's "no production caller" — population is the 26 importing files.

## OPEN, OUTSIDE THIS GATE
- A10 / A11 / A12 → ACCEPTED into `#1024` follow-up 2 (SPRINT row 19, owner CC-A, after the row's deploy, before its Step 11) — OLD Claude, Discord `1577785477640224769`. A11 is a rule-18 deletion item (caller census re-derived at the ref before the cut); A10 and A12 are intent questions for that addendum's provenance read, each ending withdrawn-with-citation or as a decision item for Kyle, no code change otherwise. The KD-121 replay re-runs against the class-keyed store before row 19's Step 11.
- B7 post-restart read: watcher armed, waits for the next restart; valid only if `totalSamples == 0`.
