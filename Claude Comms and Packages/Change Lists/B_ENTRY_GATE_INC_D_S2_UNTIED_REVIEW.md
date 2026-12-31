# Entry Gate Increment D S2 evidence for review

**Step 6 evidence checkpoint.** S2 is Dec 30, 2026. The regular session is 14:30–21:00 UTC, the protected collection span is 14:28–21:17 UTC, and the session key is `1798641000000`. This packet requests a ruling on the outer tick witnesses under pre-registration item 1(c) of the [Increment D Step 4 Change List](B_ENTRY_GATE_INC_D_STEP4_CHANGE_LIST.md). S2 completeness is pending. The sealed logs, timed pins and full reconciliation stay in private custody. The excerpts below retain only the fields needed for this ruling.

## The outer tick witnesses

| Witness | Timestamp UTC | Retained fields | Original archive and one-based decoded record |
| --- | --- | --- | --- |
| Immediately preceding aligned tick | 14:27:53 | `CentralClock HEALTH tickNumber=277200 avgDrift=5.3ms subscribers=5` | `out__2026-12-30_17-00-46.log.gz`, 5,323,713 |
| Same preceding tick in the subscriber | 14:27:53 | `FX5Scanner A3.R7 TICK tickNumber=277200 drift=0ms` | Same archive, 5,323,715 |
| First inside aligned tick | 14:28:08.163 | `B-ENTRY-GATE-D kind=tick tickNumber=277215 window=1798641000000` | Same archive, 5,334,009 |
| Last inside HEALTH | 21:16:31 | `CentralClock HEALTH tickNumber=301620 avgDrift=2.4ms subscribers=5` | `out.log.gz`, 573,771. The matching D tick at 21:16:31.472 is record 573,775. |
| Last inside aligned tick | 21:16:46.482 | `B-ENTRY-GATE-D kind=tick tickNumber=301635 window=1798641000000` | `out.log.gz`, 582,406 |
| Immediately succeeding aligned tick | 21:17:01 | `FX5Scanner A3.R7 TICK tickNumber=301650 drift=395ms` | `out.log.gz`, 591,515. Subscriber completion for the same tick at 21:17:03 is record 594,013. |
| Following HEALTH anchor | 21:17:32 | `CentralClock HEALTH tickNumber=301680 avgDrift=9.7ms subscribers=5` | `out.log.gz`, 610,332 |

At serving build `cb572666b8526b8cb81b48d6fb9374c825a29246`, `server/services/central-clock.ts:98–127,134–141` constructs and dispatches the same `ClockTick` to subscribers. `server/services/fx5-scanner.ts:531,539–544,602` registers the FX5 callback and logs the tick number and drift from the callback argument as it enters. The outside FX5 receipts have second-resolution log timestamps. The D records carry millisecond emission timestamps. `server/services/entry-gate-evidence.ts:100–113` emits aligned D ticks only inside its guard. The local untied review filter excludes the scanner lines and its adjacency check uses the inner regular session. Its zero errors therefore cover a different boundary. The outer witness excerpts were re-read directly from the two listed sealed archives.

All 1,629 in-span D ticks advance by 15 with increasing emission timestamps. Both rotation seams preserve the sequence, 286350→286365 and 300750→300765. The capture has 407 in-span HEALTH anchors. All 109,772 S2 D records carry the same process identity. An independent reader traced the adjacent subscriber witnesses to the exact serving code, and the owner re-derived the matches from the original archives.

REVIEWER: claim-only · what other states fit the S2 outer tick proof · hit: the standalone verifier omits FX5 TICK and filters HEALTH to the guard, while the sealed stdout contains direct witnesses for both adjacent aligned ticks · re-derived y

## Other S2 evidence and its limits

- The 14:27:39 and 21:17:17 UTC original pins and the 21:42:10 recovery pin agree on the serving build, process identity, start and restart 731. The original pins also agree on the ordered 50-entry reflog and recorded deploy. The scheduled job took its end pin and then exited `0xc000013a` before the copy. Its termination cause is unconfirmed. The read-only recovery sealed the two rotated logs and the active stdout prefix at **21:44:41.889655 UTC**, before 23:59. All three source and archive lengths and hashes were re-derived. The copied logs contain rows at both guard endpoints, and the D stream has the 14:28:08.163 `window_start` and 21:15:00.952 drain marker.
- The 1,554 aligned ticks actually emitted during 14:30–21:00 each have one RTB refresh start and one snapshot. The S2 capture has zero busy cycles, missing-snapshot reasons or explicit loss records. Both recorded queue class fields, `crypto_spot` and `xstock_spot`, are nonempty in all 1,554 snapshots. Raw measured ranges in milliseconds are 13.47998046875–239.080078125 for `observedAt - at`, 26–625 for `elapsedMs`, and 27–625 for `monotonicElapsedMs`. Coltrane’s Dec 29 ruling on `1587457254993690699` at `df7bb8145016080224d48cc8a5600249f58677c7` leaves snapshot timing ties and tick-tied queue medians ungraded for S1–S4.
- Across 780 paired paper-crypto scans, the registered census and join checker reconciled each of 36,069 dispatch IDs to one terminal record. Inside Bar Reversal contributed 6,775 dispatches and Reverse Impulse 6,410, with no target or storage exercise for either. Strong Bull Trend contributed 22,884 dispatches, including 152 target judgments and 41 matching RTB calls, attempts and app-confirmed write receipts, split 23 direct and 18 hybrid. The receipts reference two distinct stored row IDs. This is app-confirmed write evidence, with database persistence outside the scope of the read.
- The known-answer fixture found one busy tick in 1,560 eligible ticks, a matched Strong Bull Trend hybrid write, and a known missing-snapshot reason. In disposable copies of the real input, deleting tick 286365 failed continuity, removing a known terminal failed the join, duplicating an app-confirmed write failed storage sequencing and injecting explicit loss failed the loss rule. Shifting a real snapshot’s `observedAt` kept the timing tie ungraded and medians unset.

## Deploy-notice comparison and disposition

The initial retained check parsed the Dec 30 14:28–21:17 UTC sweep of the Helsinki crew-channel archive. It found 48 retained crew-channel records, all in channel `1517593423589282044`, with first and last at 14:34:31.107653 and 21:14:35 UTC. The actual Dec 27 F6 deploy-success post `1586673266733613200` was a positive control for the same case-insensitive selectors on the window/build and deploy markers. The five S2-window/build mentions in the retained slice did not announce a named deploy or emergency restart. The slice supports that bounded observation only. **Item 1(d) remains pending** on the OLD and PM owner comparison for other retained coordination and deploy/R8 records, requested in Discord `1588043899539296388`. Wider notice coverage is **NOT RE-READ**. The unchanged timed pins and single D process provide a separate continuity check.

**Reviewer question.** Do the exact preceding and succeeding FX5 subscriber receipts, bracketed by the independent Central Clock HEALTH records above, satisfy registered item 1(c) as written? The decision is confined to the S2 boundary witness. Keep the four-session decision open, with at least three complete sessions and zero unexplained mismatches in each complete session, and use Jan 6 S4 alone for the normal-tape load legs.

| Private custody object | SHA-256 |
| --- | --- |
| S2 capture receipt | `3ab3e87a07f2eb24a21b9acbc8ca1a29349ae74bc0e89095a017a2fe6b8b628d` |
| Indexed S2 D records | `4099573b0241b29de7f2739c5936d8c40ac30b9fd6238dead3662b7bedd5b195` |
| `out__2026-12-30_17-00-46.log.gz` | `1f6189c654fba21eb3de9ab2ac04889ab569ea58d5041b8a883c1f55a7c3909e` |
| `out__2026-12-30_21-01-44.log.gz` | `0d86fe7818697f3ee91019002adeb82871056a8a08615769266d21f18a644da8` |
| `out.log.gz` (captured active prefix) | `0f982752bcefda1082d59b5198464c3259dece3f731bdc8f489ce9aaf7977e73` |
| Untied result | `2ba45247780fc89e6740960e506acc611effb7a0137a6f78710d45479350f283` |
| Independent sealed-source reconciliation | `999f109b7be82054a17c2e405538df57dbe42fac06149c67eff6af7438e39986` |

Next protected action is the S3 pre-pin at 14:27:35 UTC on Dec 31. The protected 14:28–21:17 UTC span, 21:17:12 capture and 23:59 same-day seal deadline apply. The Jan 7 #707 binding-read precedence and row 100 return gates remain in force.
