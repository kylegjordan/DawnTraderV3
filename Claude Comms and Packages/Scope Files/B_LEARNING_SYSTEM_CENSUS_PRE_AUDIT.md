# B-LEARNING-SYSTEM-CENSUS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

Row 77 · Step 2 opening checkpoint · INFRA Codex · Coltrane · frozen scope `af627a816f961f7a981ac512442aa665f2d2a1a4`. Coltrane approved the amended scope on 2026-12-20 at 21:06:57 UTC, responding to `1584315769141993565`. Current source pin `a6c5ed29009ca01d8b2cf2f0c6b2ab21322d6196`. Fresh VTS counts stay closed until both cutovers and the exact join are proved.

## Previously stated vs now

The scope records the historical #630 counts in their declared cohorts. This opening checkpoint preserves those counts without regrading them. The serving cutover times and the historical identity links are provisional evidence requirements.

## Audit

### A1 — Establish the two VTS build cutovers

| Transition | Retained evidence at the source pin | Grade and next witness |
| --- | --- | --- |
| P19-B7.2b entry mode | The completion report names the main `a9480e4f81ba1da464efb55401347dedb65a58ff`, follow-up `8dc63772a15b4bce1cdf5460de1e6ad716c54368`, staging restart #429 and a post-deploy stamped control. The Sep 13 staging reflog records the follow-up checkout on Jul 1 at 15:06:01 UTC. | Build and restart candidates. NEW owns the original release record. Use a retained witness tying restart #429 to the first serving build and entry-time interval before classifying a row by UTC. |
| 11.7S removal | The sizing completion report names `22e133a5cf3e3dfe2f74bb59449f08dfc11da2ee` and Aug 7 production build `213e162dca4d693def843a0bb44b1f7c4c9ad66c`. The latter contains the deletion. In the retained staging reflog, checkout `eb102f875` at 04:37:20 UTC excludes the deletion, and checkout `76df7637e` at 11:46:49 UTC includes it. | The checkout observations constrain the source history. ANALYST owns the original sizing release record. Obtain the serving transition and confirm which environment the #630 Q2 source represents before selecting its applicable 11.7S cutover. |

NOT RE-READ. Commit creation and checkout are distinct from the first process serving a build. Both serving-time pins remain open. Trades with crossed cutovers or ambiguous entry builds remain explicitly ungraded.

### A2 — Locate a decision witness and the typed entry-mode record

At the source pin, `server/services/vts-runner.ts:2205–2239` computes the shared decision and applies entry fill policy. The admitted diagnostic at `:2245` emits the symbol, strategy, chosen mode, policy and comparison values. Subsequent gates can still refuse entry. The diagnostic line carries no stable trade identity. The Database Map's `public.vts_open_trades` record lists the trade ID, opening and closing clocks, and nullable typed mode and fee fields. A symbol and strategy match can correspond to several evaluations or trades. NOT RE-READ for the source interpretation.

The current finding is a lead for the join audit. Open the historical source at each relevant build to trace the creation ID, retained source of the decision, stored open row and any closed or archive identity. Prove a one-to-one correlation, or leave unlinked cases ungradable. Keep the #630 Q1 exit-archive corroboration out of the primary typed-mode population. The audit has collected no new runtime rows or outcomes.

#### Historical source check

| Source | What can be keyed by trade ID | What still needs proof |
| --- | --- | --- |
| B7.2b follow-up `8dc63772a15b4bce1cdf5460de1e6ad716c54368` | `server/services/vts-runner.ts:1871,1915–1923,2023–2024` builds an ID and passes that ID, the chosen mode and its fee to persistence. `server/services/vts-trade-persistence.ts:130–145,167–176` writes the typed values under the row ID and closes by that ID. The closed JSON writer gets `originalSignalId: trade.id` and the carried mode and fee at runner `:3010–3018,3078–3082`. | The earlier decision log at runner `:1696` precedes ID creation and the remaining entry gates. Classify typed entry-mode presence from the typed row. Require a separate stable-ID record to correlate that row with an individual computed decision or grade an unstamped row. |
| Aug 7 post-deletion checkout `76df7637e` | `server/services/vts-runner.ts:2011–2039,2170–2171` assigns the final mode and fee under the entry ID. A marketable maker with positive taker EV becomes a taker before persistence. `server/services/vts-trade-persistence.ts:141–160,203–209` writes and closes by ID. | The diagnostic at runner `:1781` logs the earlier choice; the persisted value can correctly differ. Trace the other writers, including `registerOpenVtsTrade` with its optional mode and caller-supplied ID, before grading either pool. Prove the identity of any proposed ablation witness directly from the writer and reader. |

The runner and persistence blobs at `76df7637e` match the sizing build `213e162dc` (`bc0fd862ee5a05725b4970c3f39a598a61db7f53`, `402df5d22c3ab86bb4b725b59127ed11c5b649a2`). The xStock path at `76df7637e:server/asset_classes/xstock_spot/eval-cycle.ts:959–967,1040–1053,1124` passes the effective mode to the trade writer. It archives the initial chosen mode before registration allocates the durable ID. Admission can survive a failed trade insert. Require exact identity and a confirmed open before using the admission archive to grade a typed trade row.

NOT RE-READ for both historical paths. The #630 Q2 source description specifies a close-time floor (`closed_at > 2026-07-01`). The census needs each record's entry build and must account for positions opened before a cutover and closed after it. The sizing batch governance entry at source pin `a6c5ed290` gives 2026-08-07 06:07:31 UTC beside `213e162dc`. Treat it as the recorded live candidate until the original log binds it to the process and environment backing the Q2 data.

### A3 — Candidate entry points for the three scoped systems

| System | First source checked at `a6c5ed290` | Follow-through |
| --- | --- | --- |
| Adaptive Learning Repository | System Manual chapter 6 §11 records the KD-119 dormant-route disposition and names `computeDynamicSize` as the route to `loadAdaptiveWeights`. | Re-trace that caller to the serving sizing entry point and reconcile repository reads, writes and database lifecycle with the governing review. |
| ML Calibration Scheduler | `server/index.ts:1242–1248` attempts initialization. The scheduler calls `runCalibration` from its scheduled job at `:131–133` and an initial timeout at `:149–152`. Inside the run, recommendations are logged at `:82` and the run marker at `:90–96`. | Trace each recommendation writer and the scheduler's distinct run marker to their sink. Read the governed manual callers and sink readers separately. |
| Awareness Core | `server/services/awareness-scheduler.ts:51,94` names periodic and boot calls to `updateAwarenessState`. The approved scope pins the first admin path. | Bind initialization to the serving process. Trace full route and event reads, each decision consumer and storage lifecycle separately from admin diagnostics. |

These are source leads. Installed-path and consumer conclusions remain NOT RE-READ.

### Source coverage and audit aids so far

Started with current code, the Database Map metadata, two completion reports and the retained release reflog. The remaining census includes the deeper impact and manual sections, applicable original intent, and authorized retained runtime and database evidence. Code lead `node scripts/crew-tooling/code-refs.mjs decideMakerTaker`, on clean topic `af627a816`; the VTS runner blob `b814fa7ecad46e389405a71c2f2594c2059dc81e` matched the current source pin. The tool exposes TypeScript references. Dynamic and string-keyed reads, raw SQL and code outside its TypeScript programs require direct inspection.

## Initial implementation plan

1. A1. Recover both serving cutovers with environment and process evidence. Record the evidence owner and return condition for any unavailable part.
2. A2. Recover the entry-to-decision join and the retained source limits. Freeze the exact cohort and controls for Coltrane before reading any fresh outcomes. Continue the separate writers, readers and ownership census for the three scoped systems.
