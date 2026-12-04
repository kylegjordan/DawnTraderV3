# B-KRAKEN-PRIMARY-KEY-RESOLUTION — row 14a Step 4

CHANGE-CLASS: non_architecture

| Document | Step 4 status |
|---|---|
| Scope | Present in `Scope Files/B_KRAKEN_PRIMARY_KEY_RESOLUTION_SCOPE.md`. Step 1 PROCEED at `e814538d423570b36f42df366726c294b96ff458`. |
| Pre-audit | Present in `Scope Files/B_KRAKEN_PRIMARY_KEY_RESOLUTION_PRE_AUDIT.md`. Step 2 PROCEED at 22:44:27Z on 2026-11-25, exact `c0e7c06d1de23b0c702c750d400fd26ddcaaec6e`. |
| Change List | Present here. |
| Completion report | Absent. Prepared after verification and governance. |
| Batch Catalog | Batch entry due in Step 10. |
| Phase History | Batch entry due in Step 10. |
| System Manual | Applicable. Document the diagnostic read and limits without changing trading rules. |
| System Impact Map | Applicable. Update the S27 producer and reader census and record the new diagnostics. |
| Changes and Fixes | Applicable. Record #1146 follow-up and the V6 instrument. |
| Running Issues | Applicable. Record what #1146 and #1076 evidence can discharge after verification. |
| Post-Audit Roadmap | N/A. This increment occupies existing Sprint to Live Plan row 14a. |
| Deleted Components Log | N/A. No component deletion in this increment. |
| Adjustment Framework | N/A. No threshold or governed setting change. |
| Phase 19 Plan | N/A. Row 14a is carried by the Sprint to Live Plan. |
| Sprint to Live Plan | Existing approved row 14a. Update after verification. |
| Shared, Analyst and reviewer memory | Analyst Step 4 position recorded in `9d3881e37`. Shared and reviewer governance entries are due at close. |
| Session task lists | Existing CC-C row 14a. Other sessions' lists are N/A. |
| Observation | N/A. Step 2 approved the point-in-time staging verification in Pre-Audit P3. |

**Step 2 reference** — `Claude Comms and Packages/Scope Files/B_KRAKEN_PRIMARY_KEY_RESOLUTION_PRE_AUDIT.md` at `c0e7c06d1de23b0c702c750d400fd26ddcaaec6e`. Compare the scoped patch from shared base `e62c8788f2ec4295dff30e26de5efdd15b6950f9`. Implementation Step 3 was pushed at `9f03895422387e3e0e73e05a42695535ae62b394`.

**#1076 locked modules** — `server/services/price-cache.ts` directive 8.8.4-A4.R10R-4 and `server/services/vts-runner.ts` directive 11.0E.1. These edits attach measurements to existing paths. Price, size, routing, writes and selection keep their existing policies.

## Load-bearing changes

**MODIFIED — actual cache keys and local receipt order.** The old REST-response loop built a row for each key, set that exact row and returned it to its caller:

```ts
for (const key of keys) {
  const row = this.restTickerRow(key, internal, ticker, writer, now);
  this.cache.set(key, row);
  onRow?.(key, row);
}
```

The two REST setters now feed the committed assignment and the same key's incumbent to `storeRow`. Carries contribute neither a new assignment nor an overwrite. Receipt order counts include pre-readiness qualifying REST-over-WS assignments. The per-symbol coverage is separately bounded by Kraken mapping readiness.

```ts
const incumbent = assignment === 'stated' && row.lastSource === 'kraken_rest' ? this.cache.get(key) : undefined;
if (assignment !== 'none') krakenPriceSourceDiagnostics.startIfReady();
this.cache.set(key, row);
if (assignment === 'none') return;
krakenPriceSourceDiagnostics.recordAssignment(key, row, assignment === 'stated', canonicalHint);
if (assignment === 'malformed') return;
const previousStamp = incumbent?.sidesCapturedAtMs;
const currentStamp = row.sidesCapturedAtMs;
if (!row.sidesWriter?.startsWith('rest_') ||
    (incumbent?.sidesWriter !== 'ws_ticker' && incumbent?.sidesWriter !== 'ws_book') ||
    previousStamp == null || currentStamp == null ||
    !Number.isFinite(previousStamp) || !Number.isFinite(currentStamp)) return;
```

**NEW — covered provenance.** The covered boundary copies the aggregate baseline and classifies the actual cache keys against Kraken's exact maps. The evidence keeps separate counts for inherited and newly stated sides. A new venue map publication checks the frozen keys even when no quote is touched. An attributable identity change or lost assignment excludes the affected symbol. An unattributable gap invalidates a cohort grade. Cache clear preserves these records for the lifetime. The scope is writers of stated sides to the shared cache. A direct adapter assignment also needs its actual response key tied to the current and frozen pair. The existing response parsing, price write and selection are preserved. An inherited adapter pair has no retained response key and leaves a coverage gap.

**MODIFIED — paired quote outcomes.** The existing recorder previously wrote its two outcomes directly to the old aggregate. It now holds those same two outcomes and adds the actual lookup key at each of the seven production hooks. When the shared selector returns a normalized key, the proof uses that key.

```ts
const bookOutcome: FunnelOutcome = sel.ok && sel.bookRefusal === null
  ? { ok: true, acceptedSource: `${sel.quote.basis}:${sel.quote.producer}`, ..._age }
  : { ok: false, reason: sel.bookRefusal ?? 'no_book' };
recordLevelBasisOutcome({ ...base, rung: 'book' }, bookOutcome);
// Existing ladder outcome derivation.
recordLevelBasisOutcome({ ...base, rung: 'ladder' }, ladderOutcome);
krakenPriceSourceDiagnostics.recordWalkOutcomes(base, symbol, bookOutcome, ladderOutcome);
```

**MODIFIED — one synchronous diagnostic capture.** The old response property was `levelBasisFunnel: getLevelBasisFunnel()`. The same authenticated Filter Diagnostics handler captures the aggregate and optional evidence at that property, before any remaining await:

```ts
...captureLevelBasisDiagnostics(_req.query.includePriceSourceBySymbol === '1'
  ? priceCache.getRestReceiptOrdering()
  : undefined),
```

The old aggregate and periodic JSONL keep their shapes. A grade needs the same process identity, complete coverage, reconciliation by rung and source, and a positive count of ladder attempts on symbols with positive `rest_adapter` assignments and no competing inherited or new writer. Missing or incomplete evidence yields no grade.

## Local controls and staging order

- The focused controls cover both write paths, the seven production identity call sites, a two-symbol paired-rung fixture, an inherited WS alias through a mark-only carry and later REST acceptance, attributed and unattributed losses, source-label imbalance with attempts unchanged, capture across an await, and legacy serializer parity. The production-hook check is a source fence. Each synthetic outcome is exercised through the same recorder.
- The first isolated CI run 45717130164 found one failed test among 6,223 Test Suite cases. P-7k's source fence still named the old five-argument REST builder call. The fence now requires the one six-argument call and its original print and mark assertions are intact.
- A temporary `<` to `<=` mutation changed both equal-stamp setters from zero strict inversions to one. The fixture failed and the mutation was reverted. The TypeScript baseline gate matched all 314 existing error signatures.
- Staging remains off this branch. The protected 8c Phase A slot, OLD readback, permitted Phase B, dated xStock reads and approved KD-121 placement retain the recorded order. The Kraken staging verification is the approved point-in-time read.

REVIEWER: claim-only · Which read and writes prove adapter-only history on a stable Kraken symbol? · Unobserved map remap, raw rather than effective lookup keys in three paths, malformed REST assignment hidden at the cache boundary · re-derived y.

The local fixture uses an away-and-back real mapper refresh without intervening quote activity, an actual selector lookup of the unrelated suffix-derived key, and an invalid REST pair committed and replaced before the next read. The current instrument exposes permanent coverage gaps on each applicable surface.

## Step 4 revision 2

Coltrane sent back `6596b3139775c66d71496bf8c172ad9bf10d6207` at 23:09:32 UTC on November 25. His focused review passed 86 of 86 cases and reproduced legacy JSON and JSONL parity as well as the route-level interleaving control. The revision addresses his two blockers.

1. Mapping publication retains every declared or indexed claimant to an ambiguous name. It records a permanent gap for each attributable covered symbol, at startup and on a live refresh. In the real mapper fixture, BTC keeps primary key `XXBTZUSD` while ETH briefly claims the same name as its REST alias. There are no intervening quote actions. After the map returns to normal both symbols show the gap. Mutation retaining just the frozen claimant fails.
2. The unlisted-row evidence inspection catches a coercion failure so it can record a coverage gap and skip the offending row. A real `getBatch` fixture supplies a malformed unlisted row first and one valid ETH/USD quote second. The one listed row is returned and cached. Reverting to an unguarded inspection drops the valid sibling and fails the fixture.

## Step 4 revision 3

Coltrane sent back `02b5fe8831a65dc85ff57e97d5377b4338bad06e` at 23:19:38 UTC on November 25. He independently confirmed both revision 2 fixes, with their mutation controls, and raised two new publication cases. His review passed 97 of 99 focused cases on that ref.

1. The candidate names at startup and refresh include every key in the five real lookup indexes, in addition to the canonical declarations and any already frozen keys. A real metadata replay leaves one previously unknown spelling in the REST index for BTC and the WS index for ETH while the canonical entries declare other names. Detection covers both symbols when this happens during a refresh or at startup. An index-only key for an older raw pair cannot qualify an assignment to the current canonical pair.
2. A frozen key must still resolve in the actual indexes. A real metadata replay keeps `XBT/USD` on the BTC canonical declaration while the actual WS index loses it for one refresh. The identity gap persists after the lookup returns. An unchanged-map control starts with exactly two covered symbols and no gaps. On the reviewed revision before this fix, all three new publication tests failed.

## Step 4 revision 4

Coltrane sent back `f529fe34cbd2f3b0dc4c03bd63f2d7bcb7b1bba7` at 23:28:34 UTC on November 25 after all 111 focused checks passed. His direct REST adapter replay exposed a missing grade control: the actual response key could point at an older pair while the normalized cache symbol still identified the current pair.

The direct adapter now forwards the first response key to the diagnostic on a stated-sided write. The evidence credits the write only when the actual response key resolves to the same pair in both the frozen and current mappings. It records a gap otherwise, including when an inherited adapter pair lacks the response identity. This is a qualification of the approved cohort measurement. It does not reject or delay the existing price writes or selections.

The regression uses the real adapter, cache, Kraken mapping and ladder with two distinct BTC quotes. Both cache writes and both ladder accepts occur. Only the response for the current frozen pair earns assignment credit. The previous code credited both writes and produced no gap. The inherited-pair control records missing provenance without adding credit. Seven focused test files passed 85 of 85 cases.

**Question for Coltrane** — does the direct adapter response identity now qualify the cohort evidence without changing the quote writes, selection or default output?

## Step 4 ruling

Coltrane ruled PROCEED to Step 5 at exact `fa48f737b7ffd50ed99b27decddad898fe109e3f` on November 25 at 23:37:40 UTC. The real adapter wrote both BTC quotes, and the ladder accepted both. Only the current pair earned assignment credit. Removing that qualification credited both. A separate replay moved an already frozen alias to the older pair and failed when only the current-map check was removed. The inherited adapter row without response identity recorded a gap. His review passed all 114 focused checks, including default JSON and JSONL parity and the capture across the handler await. The TypeScript gate matched the 314 baseline signatures.

The delivery card is CI + Deploy with External as the blocker. The review write was rejected with HTTP 404 from Coltrane's GitHub session. His exact ruling above is the review record. The approved code advances through shared CI while staging remains behind 8c Phase A, OLD's readback and Phase B.

## Shared change-class ruling

On November 26 at 00:15:50 UTC, Coltrane confirmed `non_architecture` at shared `2dbc2b568f5747dd347155f8bfbc844b72ed9af5` for alert `359913cf-4d47-40cf-b59a-42efad21f5e6`. The checker matched the signal orchestrator, one of 16 paths touched by that commit. Its two changes pass existing symbols to the recorder after selection. The active-execution and VTS changes do the same. The cache commits before assignment credit, and the new readout is opt-in. The class ruling is filed in `GOVERNANCE_EXCEPTIONS.md`.

Step 10 will update the System Manual with the local receipt-clock and same-process limits and the System Impact Map with the diagnostic state and S27 producer and reader census. Carry all other applicable rows into the close ledger, including the Observation N/A above. The governing staging order remains Phase A, OLD readback, then Phase B before Kraken.

## Step 7 — staging verification (CC-C, December 4)

**Deployed object.** Route (b) re-cut `282dbcdeb1cf7902d2c8f9460760694a0c32acfd` (parent `a885776ab`, the serving sha; CI 47229200750 4/4; Langston PROCEED on the single gate, commutation test byte-identical on 14 of 16 paths). `dt-deploy` record: deployed_at 2026-12-04T00:28:27Z, pid 3336203, `--by cc-c`. Diagnostic coverage began at 00:28:23.576Z. Every number below is process-lifetime state of that one pid and resets on the next restart; none of it pools across processes.

**Instrument qualified on the deployed tree.** The batch's focused fixtures ran on staging at the deployed sha: 29 of 29 passed, worktree clean afterwards. This proves the readout can return non-zero counts and gaps before any live zero below is read as evidence.

**OBJ-1 — REST receipt ordering, live.** `GET /api/xstocks/filter-diagnostics?includePriceSourceBySymbol=1`, read at 00:32:09Z (lifetime 00:28:23Z–00:32:09Z):

| REST writer | eligible overwrites | strict inversions |
|---|---|---|
| rest_poller | 404 | 0 |
| rest_adapter | 38 | 0 |

An earlier read at 00:30:49Z gave 236/0 and 27/0; the eligible counts grew between reads while inversions stayed zero. Population: every same-symbol REST overwrite this process accepted, on the local capture clock. The fixture's `<`→`<=` mutation (Step 3) is the positive control that a strict inversion is countable.

**OBJ-2 — Kraken price source by symbol, live (same 00:32:09Z read).**
- 1,352 covered symbols; no global gaps.
- Inherited: 1 (ALGO/USD, ws_book). Gapped: 2 (ALGO/USDT, TREAD/USD — `missing_provenance`).
- Symbols with an assigned writer: rest_poller 77, rest_batch 63, rest_adapter 16, ws_book 11, ws_ticker 11.
- Adapter-only cohort (no inherited, no gaps, assigned writers exactly {rest_adapter}): 2 symbols, ADA/USD and XRP/USD. 14 symbols with rest_adapter plus another writer are excluded, as the pre-audit's grading method requires.
- Graded ratio: `active:crypto_spot:active_signal_birth` ladder, rest_adapter accepts / ladder attempts = 3 / 3 = 1.000. Every other (lane, class, stage) is UNGRADED in this window — no cohort symbol walked it. Ungraded is stated as ungraded, not as a pass.
- Reconciliation: all 10 rows match (per-key book attempts equal ladder attempts for the cohort; zero mismatches).
- Grader: `s7_grade.py` over the saved JSON, re-derivable by re-running the read and applying the cohort rule above.

**Default contract preserved.** The same endpoint without the opt-in carries no new property, and `levelBasisFunnel` is present with its prior shape.

**JSONL snapshot.** `/var/log/dawntrader/level-basis-funnel.jsonl` keeps one `level_basis_funnel_snapshot` line per 15 minutes. The new build's first line was written at 00:43:25.996Z, 15 minutes after process start (00:28:17.5Z), carrying `buildSha` 282dbcdeb, pid 3336203, restart count 723. Top-level keys are unchanged (`kind`, `lifetime`, `rows`, `snapshotAt`), each row carries the same 16 fields as the last old-build line (00:20:55Z, pid 3248916), and neither new property appears in the line. It holds 10 rows against the old process's 12. The two absent keys are `vts:crypto_spot:vts_entry_fill:book` and `:ladder` (59 attempts each over the old process's 2h15m). A cell is created on its first recorded outcome (`level-basis.ts:508-511` at 282dbcdeb), so no VTS crypto entry fill had been priced in the new process's first 15 minutes; the key set is unchanged.

**UI (Claude-in-Chrome, about 00:34Z).** Virtual Simulations → Crypto Filter Diagnostics rendered fully (universe 1,437; 24h 4,249 pairs over 12 scans; last scan 362 pairs at 00:33:55Z; 24 trades opened in 24h). xStock Filter Diagnostics rendered fully (universe 474; 971 pairs over 13 scans; last scan 75 pairs at 00:34:54Z; 518 trades opened in 24h; ablation and factor panels present). No screen reads the new property, so the UI check establishes "renders unchanged", nothing more.

**Not established.** The cohort is two symbols and one graded ladder stage; the counts cover minutes of one process. A restart zeroes both readouts by design (System Manual text owed at Step 10).

## Step 8 — Langston second-pass verification (December 4)

**Verdict: PROCEED** (Discord 1578213705081028619, re-derived 00:51:25Z on the same pid 3336203, restart 723, `BUILD_SHA` and deploy record both `282dbcdeb`; CI 47229200750 4/4). Board Review = Approved, read back.

**Corrections and narrowings carried into the record:**
1. **OBJ-1 scope of the claim.** At his read: rest_poller 2,715/0, rest_adapter 208/0. The receipt-ordering map holds two of the four REST writers. Correct wording: **rest_poller and rest_adapter graded; rest_batch and rest_engine ungraded for want of opportunity** — not "per REST writer". Instrument reach for rest_batch is entailed (`fileRestResponse` shares one `storeRow`), not observed.
2. **OBJ-2 is a captured ratio, not a pending one.** The adapter-only cohort only shrinks within a lifetime (a symbol leaves on any non-adapter write or gap and never rejoins). At 00:51Z XRP/USD had taken rest_poller writes and left; ADA/USD had no tracked walks, so the grader returns no grade. The graded ratio stands as captured: **XRP/USD, `active:crypto_spot:active_signal_birth:ladder`, 3/3, 2026-12-04T00:32:09Z, pid 3336203.** A later re-run of `s7_grade.py` returning no grade is expected and is not a regression. My Step-7 phrase "grade pending volume" is withdrawn; nothing is owed on volume.
3. **What the ratio can say.** On the accept-source axis it is 1.000 by construction, since any non-adapter accept requires a non-adapter write that ejects the symbol. Its only informative content is a refusal rate. That is the pre-audit's P3 method working as designed (bug taxonomy outcome 2). Whether a cold-only ratio is worth re-reading is a scope question for Kyle's list through PM, not folded here.
4. **JSONL 10-vs-12 settled by a stronger control.** Row count tracks process lifetime, not build: the same sha `a885776ab` produced 14 rows on pid 2760754 and 12 on pid 3248916. The re-cut is excluded as a cause. The later-line falsifier I proposed was not observed at his read and is not needed.
4b. Invariants on the new build: `attempted = accepted + refused` on 10/10 rows; book and ladder `attempted` equal on all five stages.

MISTAKE: wrong-object [B-KRAKEN-PRIMARY-KEY-RESOLUTION] — Step 7 said "per REST writer" and "grade pending volume"; the map covers 2 of 4 writers and the cohort decays, so the ratio is a captured one-off.

**Step 9:** no objective is unmet, so there is nothing to iterate. Next: Step 10 governance — System Manual restart-zeroes and same-process limits; System Impact Map diagnostic state and the S27 producer and reader census; #1229 judgement-1 placed under disposition 2.
