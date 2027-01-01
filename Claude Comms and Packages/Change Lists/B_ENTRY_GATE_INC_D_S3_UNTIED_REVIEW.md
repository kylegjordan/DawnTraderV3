# Entry Gate Increment D S3 evidence for review

**Step 6 evidence checkpoint, Jan 1, 2027.** S3 was the Dec 31 regular session from 14:30 to 21:00 UTC, with the protected 14:28 to 21:17 UTC guard and drain. Session key `1798727400000`. Please rule separately on pre-registration items 1(c) and 1(d) of the [Increment D Step 4 Change List](B_ENTRY_GATE_INC_D_STEP4_CHANGE_LIST.md) using the retained evidence below. The verdicts on S2 at `990d8943572a05a2216eb585f069a2cfb4142789` are precedent for the method. S3 still requires its own rulings.

## 1(c) Clock continuity and outer witnesses

| UTC on Dec 31 | Retained fields | Original archive and one-based decoded record |
| --- | --- | --- |
| 14:27:28 | Central Clock HEALTH, tick 363240, average absolute drift 4.9 ms, 5 subscribers | First rotation, 10,036,897 |
| 14:27:59 | FX5 Scanner callback, tick 363270, drift 0 ms | First rotation, 10,060,808 |
| 14:28:14.179 | First D tick 363285, session key `1798727400000` | First rotation, 10,075,461 |
| 14:28:29 | Central Clock HEALTH, tick 363300, average absolute drift 5.7 ms, 5 subscribers | First rotation, 10,085,213 |
| 21:16:45.359 | Last D tick 387705, same session key | Captured active prefix, 5,043,536 |
| 21:17:00 log second | Central Clock HEALTH, tick 387720, average absolute drift 5.5 ms, 5 subscribers | Captured active prefix, 5,050,502 |
| 21:17:00 log second | FX5 Scanner callback, same tick 387720, drift 0 ms | Captured active prefix, 5,050,503 |
| 21:18:01 | Central Clock HEALTH, tick 387780, average absolute drift 9.4 ms, 5 subscribers | Captured active prefix, 5,081,761 |

At serving build `cb572666b8526b8cb81b48d6fb9374c825a29246`, `server/services/central-clock.ts:43–44,98–127,134–141` measures successive emission times at a nominal 1,000 ms interval, keeps 60 absolute errors, and dispatches the same tick object synchronously. `server/services/fx5-scanner.ts:531,539–544,602` logs the subscribed tick ID before the first await. The D observer at `server/core/observability/entry-gate-evidence.ts:100–113` records aligned ticks only within the configured guard.

Each second-resolution FX5 witness is exactly 15 tick IDs from its neighboring in-guard D record. The 15 intervals between 363270 and 363285 are included in the HEALTH sample at 363300. Rounding the displayed absolute mean of 5.7 ms up to 5.75 ms gives a conservative total error bound of 345 ms over all 60 intervals, and thus also over those 15. The exact 14:28:14.179 D emission puts tick 363270 at or before **14:27:59.524 UTC**. The 15 intervals between ticks 387705 and 387720 are included in the HEALTH sample at 387720. The 5.5 ms displayed mean gives a conservative 333 ms bound from 60 × 5.55 ms. From 21:16:45.359 UTC plus 15 nominal seconds minus 333 ms, tick 387720 was at or after **21:17:00.026 UTC**. Moving that tick to 21:16:59.999 would require at least 360 ms of absolute error, beyond the measured bound. Both estimates use the emitted D timestamps and the actual HEALTH samples.

All 1,629 in-guard D ticks have increasing emission times and advance by 15. Both rotation joins preserve continuity, at 365295→365310 and 379650→379665. The 407 HEALTH anchors before the closing second in the guard advance by 60, with the leading and trailing witnesses shown above. The untied verifier covers adjacency around the inner 14:30–21:00 session. The sealed stdout excerpts cover the outer boundary. Replacing the immediate successor with 387780 fails adjacency, and removing 365310 fails continuity at 365325.

**Review question.** Do the adjacent FX5 witnesses, the HEALTH records and the clock-error bounds satisfy item 1(c) as written?

## 1(d) Named deploy and emergency restart

The retained Helsinki `dt-deploy-notice.service` journal for 14:25–21:21:30 UTC contains 624 lifecycle rows forming 208 successful poll invocations, including 205 starts inside the guard. The last pre-guard terminal was 14:26:07.935787 (invocation `38dd44921cbc45e0acc4ea2bdc8bfe19`). The first post-guard terminal was 21:18:25.965057 (`f0907e5c03f743f1812a498cdc97d7ed`) and the extra terminal was 21:20:26.191486 (`cfc32d11d0d040f89872d0791c1759c1`). The maximum gap between adjacent poll starts was 120.212485 seconds. The pairing check requires one start and one successful terminal for each invocation. Omitting the first post-guard terminal fails that check.

The same watcher recorded the Dec 27 named D deploy START at 09:13:11 UTC (Discord `1586673290175578227`) and OUTCOME at 09:13:36 UTC (`1586673291748188223`). There are zero watcher log rows from the S3 guard opening through the extra poll, and no cursor reset, shrink, read failure or post failure among the 23 retained watcher log rows from the positive control through that extra poll. The installed watcher blob recorded by the capture readback is `56a84c14498ba4d62aca67e65d96196591c0b19c`, matching the repository copy at `c167b76596878f7722bf2a16138d00323ed2add6`. The governed deploy appends its in-window notice before reset, and the watcher handles the notice cursor and posts separately from its service exit status. See `scripts/dt-deploy.sh:584–596` and `comms-infra/discord/dt-deploy-notice.py:199–235`. The retained evidence covers the governed notice path. The staging notice file was outside this read.

The 14:27:40 and 21:17:14 UTC pins agree on the serving build, PID 153873, restart 731, process-start epoch `1798362754484`, the ordered 50-entry reflog and the Dec 27 09:12:44 UTC deploy record. All 81,332 S3 D records carry process identity `153873:1798362754490`. The matching pins and continuous D series corroborate the watcher.

**Review question.** Do the retained watcher and serving evidence satisfy item 1(d) as written? If a dependency remains, identify the exact retained source or control needed.

## Custody and scope

The scheduled capture sealed three stdout sources at 21:19:32.466268 UTC. The copy spans 10:02:09–21:18:15 UTC and the in-process start and drain markers are present. The private evidence includes 1,554 one-to-one RTB refresh and snapshot joins and 27,073 terminal joins from 780 paired paper crypto scans. Storage was unexercised in S3. Those population results remain evidence for the final reconciliation.

| Private custody object | SHA-256 |
| --- | --- |
| Capture receipt | `313f24bbbe552f659c045248c89a63f0b7a9f878901552ab07699b52011798d7` |
| Indexed S3 D records | `d483f2c34fa43555ff61bdc5b7f63ce714320cd1d75a1246eb1278be2bada75d` |
| First rotation, `out__2026-12-31_15-01-39.log.gz` | `44e3f0e9a5436794604291dfddbb161c2920f8f91ab62e0a3dbfad002c5cc24f` |
| Second rotation, `out__2026-12-31_19-01-52.log.gz` | `006bcbc9c79d16984ad8ebb6ced2e2c9772f1d4163ed17d9175241a1e06b8d16` |
| Captured active prefix, `out.log.gz` | `09095c26d6856e89535287ebc04ac5c192e171f225611f19b9dbed402cfbe194` |
| Independent sealed-source readback | `31d6cfd5bf75c2825a1f441a444a36c377a0f9cb011a76e53b9ae5ce60de3298` |
| Untied result | `aa78186712ce7edf959f32311f00869436591a69dfd005000429e6a36f5f428c` |
| Retained watcher journal export | `3ce199d60ba03fd1c9ddadd4c456d0ff63aa40ecae19c65f7634fa10f77a4705` |
| Retained watcher log snapshot | `956470bea654c90e0d023e454a948380922a10ea6cdd218eb4a0b4c75669594c` |

The sealed bytes and operational receipts stay in private custody. Keep S3 completeness pending until the two exact S3 rulings. The four-session outcome remains open under the registered floor of three complete sessions with zero unexplained mismatches in each complete session. Jan 6 S4 alone supplies normal-tape load grading. Snapshot timing ties and tick-tied queue medians stay ungraded by Coltrane's ruling on Discord `1587457254993690699`. The #707 Jan 2 18:00 UTC checkpoint, Jan 6 capture and Jan 7 binding precedence govern the return.
