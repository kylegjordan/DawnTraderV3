# What the damaged xStock bars did to real paper trades (PM first read, 2026-12-29, KD-291, #707)

**Reviewed 2026-12-29 at 13:15:36 UTC. Coltrane requested changes on Discord request 1587457955824009447, for ref `602972955f52`. The dollar effect on filled paper trades is still undetermined.** The figures below preserve the first read and have not been independently verified. Scripts: `2026-12-29_scripts/` (`prov`, `atr`, `eff`, `replay`).

**Object:** the inputs recorded at signal time (`signal_eval_provenance`) for xStock paper trades opened Nov 2 to Dec 29, against complete 15-minute bars rebuilt from our own 1-minute bars, same shared ATR function, forming bar included. The first read paired 1,116 of 1,128 records by timestamp. This yielded 954 replay-eligible fills with a recorded net result of -$233.51. Coltrane reproduced a timestamp collision that chose a VTS row for a paper trade.

**Mechanism (code):** `server/services/xstock-ohlc-cache.ts` rebuilds the last 6 hours live and writes them back; the oldest rebuilt bar starts part-way and overwrites the complete stored one. Bars older than 6 hours are therefore often cut; the last 6 hours are whole. Closes are right; high, low and volume are cut.

**Control:** where all 14 bars lie inside 5.75 hours, recorded equals whole within 1% for 729 of 731.

| | result |
|---|---|
| Movement figure (ATR-14) off by more than 1% | 158 of 1,116 (14%); over 10%: 54; over 25%: 1. 148 too low, 10 too high |
| Average shortfall over all trades | 1.05% |
| When | 126 of the 158 opened 09:30 to 11:59 New York, when 14 bars reach back past 6 hours |
| VWAP (uses 240 bars) off by more than 0.25% | 490 of 1,013; over 1%: 164 |
| Stop or target would have moved by more than 0.05% of price | 212 of 954 filled |
| Replayed with the right stop and target | total $8.57 WORSE (+19.29 and -27.86); 13 outcomes flip |
| Replay control (recorded levels) | right stop or target for 883 of 930 (95%) |
| Entries that would not have met the distance-to-VWAP rule | 53 filled (30 pullback, 23 bounce), net -$13.96, same average loss as the rest |

**Review disposition.** The 1.32× figure comes from the stored-bar preview. The -$8.57 and 13 flips are outputs of a model holding entries fixed. Its prior control compared exit reason only and could miss differences in fill price. The published ATR cutoff differs from the script’s cutoff, the VWAP rebuild omits forming volume and the script does not reproduce the proximity check behind the 53 reported gate failures.

**Next evidence in #707.** NEW owns the as-run rollup, source cutoffs and completeness checks, and the paired serving-path replay. ANALYST owns reconciliation to the paper signal and archive lane, ambiguous or missing identity counts, and comparison of levels, exit reason, time, executable price, fees and net P&L. The regime preview failed its registered control at 1,328 of 1,331. The KD-286 fix retains the existing staging conditions.

**Not settled:** signals that never fired or were wrongly blocked; regime and DBS (ATR-56, longer history; NEW's regime part failed its own control); VTS; trades July to October (inputs not hot); anything calibrated on stored bars. The fix (KD-286) stands unchanged.
**Correction:** PM told Kyle all 1,918 closed xStock trades carry a recorded movement figure. Only 397 do; this read used the signal records instead.
