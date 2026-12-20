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

### Source coverage and audit aids so far

Started with current code, the Database Map metadata, two completion reports and the retained release reflog. The remaining census includes the deeper impact and manual sections, applicable original intent, and authorized retained runtime and database evidence. Code lead `node scripts/crew-tooling/code-refs.mjs decideMakerTaker`, on clean topic `af627a816`; the VTS runner blob `b814fa7ecad46e389405a71c2f2594c2059dc81e` matched the current source pin. The tool exposes TypeScript references. Dynamic and string-keyed reads, raw SQL and code outside its TypeScript programs require direct inspection.

## Initial implementation plan

1. A1. Recover both serving cutovers with environment and process evidence. Record the evidence owner and return condition for any unavailable part.
2. A2. Recover the entry-to-decision join and the retained source limits. Freeze the exact cohort and controls for Coltrane before reading any fresh outcomes. Continue the separate writers, readers and ownership census for the three scoped systems.
