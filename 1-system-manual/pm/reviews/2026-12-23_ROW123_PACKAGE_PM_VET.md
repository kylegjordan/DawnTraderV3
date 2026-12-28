# Row 123 package — PM vet before Kyle (KD-222), started 2026-12-23 23:26Z

Object: `B_PROVENANCE_LOSS_CENSUS_P2_READ.md` sections 3, 6, 10.2, 11, 12 at `5acafb2f2`, NEW's posts 1585417801999585301, 1585434566884196433, 1585438305535918122, Langston's rulings 1585413437242998846, 1585429691706253365, 1585433984505225278.
PM read the code cited below on the shared branch, plus the settings and trade counts on staging. Not a technical ruling.

| item | what PM checked | result |
|---|---|---|
| I42 xStock VWAP trend check | `strategy-engine.ts` detectVWAPBounce: slope from bar VWAP, missing read as 0, 0/0 passes. xStock bar object has no VWAP field. Settings: minimum slope 0.3%, lookback 10, no xStock override. Provenance: nine xStock strategies on since 2026-05-11, volume confirmation deliberately off for xStock, no record that the VWAP check was meant to be off | Real, by the code. Paper trades from this strategy, all time: xStock 63 (7 wins, -15.11 net), crypto 14 (1 win, -36.82). Not shown: how many the check would have refused. Small sample, so no profitability claim |
| V-1b mixed volume units, V-1 unknown volume as 0, V-3 uncomputed DBS as 0, median leg | Readers of the crypto market-wide DBS: AMR weather report and dashboards. AMR is in shadow for both classes since 2026-06-11 (`amr_runtime.mode`), so it blocks and resizes nothing. NEW's own grep of the named getters found no gating reader (stamps, AMR report and shadow, display routes); not a full census | Real, but the market-wide score changes no trade today. It feeds AMR's shadow evidence, so it matters before AMR is calibrated or turned on |
| V-1b, unit | NEW confirmed (1585439437414858983): quant and VTS paths hand over coins for every pair, the pattern path hands over dollars, so the weighting is mostly coins with some dollars mixed in; the per-pair cap is off | Repair = dollars everywhere, one stated unit carried with source and age, with V-1 |
| V-3 per-pair leg | An uncomputed DBS of 0 also enters the pair's own regime input and family routing | Can affect trades; measured by NEW (1585440068619739318): upper bound 8 of 843,791 crypto rows with a score in `pair_scan_archive`, Dec 16-22, all one pair (FIDD/USD) within ten minutes on Dec 21. Counts context computations, not evaluations. Correctness repair, low urgency |
| JH1 VTS relabel | `vts-runner.ts` fallback writes rotational / quant-trend over the pool's own values; comment still says cold start | Real. VTS only, 486 entries in two days; no paper trade affected |
| I15 old crypto price in the active loop | Only a price above 0 is tested. Fill re-prices fresh and Entry Gate caps a worse fill | Mechanism real; no existing record holds the row's age (NEW 1585439437414858983). Goes to Kyle as 'measure first', the age count riding with the proposal |
| H41, F13, B5, rule-18 lists, V-2 | Read on NEW's and Langston's record only | Record or dead code; no trading effect claimed |
| G36 pool entry without an age | `signal-orchestrator.ts` comment for reorg-B3 `#233` states the design: a stable scan-time snapshot, 5-minute life, frozen at queue time | Working as designed. Missing only a recorded age. PM recommends no action, or add the age when that code is next open |
| I31 bias 0 and macro 1.0 when absent | The B68.5 study row only (label counterfactual); it does not feed a decision | Record only: the row cannot say an input was absent. Small label fix |
| F30 SQE verdict 'pass' by default | No writer of the field; the value is inferred because a pool member already passed SQE | Record only: an inference stored as a verdict. Small label fix |
| C29 seeded or default spread reaches the crypto VTS EV gate | Census section 6 and Langston's ruling: values left unchanged on purpose in P3, mark readable only by diagnostics | A real decision (should the gate refuse a spread nobody measured). Reach not measured by PM |
| D2 missing LQ or VN setting switches a filter off | xStock IMF limb handled by P6. The pattern-filter limb still defaults to pass on the shared branch. No missing value on staging today | Project instructions already require a hard failure here, so PM recommends doing the pattern limb the same way as P6 |

## Owed before one ask to Kyle
1. NEW: nothing owed; V-3, I15 and V-1b are answered.
2. PM: a fresh CC-B slot check in the morning, quoted with each position.
3. Then one plain-language list: fix now, fix before calibration, remove as dead code, or leave.
