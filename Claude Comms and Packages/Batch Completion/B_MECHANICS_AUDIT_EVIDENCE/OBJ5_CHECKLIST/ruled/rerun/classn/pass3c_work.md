# Pass 3c worklist: sink correctness only

## S01 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R1 · CELLS: 2
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:591 / server/services/fx5-scanner.ts:621: the [] only feeds activePoolCount (server/services/fx5-scanner.ts:864) into scanResult (server/services/fx5-scanner.ts:876), returned at server/services/fx5-scanner.ts:1805 and dropped)
- CITED TERMINUS: server/services/fx5-scanner.ts:591
- AT: R1_PERITEM_P1_FILLED.md:49; R1_PERITEM_P1_FILLED.md:73

## S02 · catch server/services/signal-orchestrator.ts:3781
- COLUMN: R1 · CELLS: 8
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2457: the loop runs zero times; 0 added to the in-memory stats server/services/signal-orchestrator.ts:2767)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2457
- AT: R1_PERITEM_P1_FILLED.md:115; R1_PERITEM_P1_FILLED.md:118; R1_PERITEM_P1_FILLED.md:121; R1_PERITEM_P1_FILLED.md:178; R1_PERITEM_P1_FILLED.md:181; R1_PERITEM_P1_FILLED.md:184

## S03 · catch server/services/signal-orchestrator.ts:2525
- COLUMN: R1 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2518: void result dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2518
- AT: R1_PERITEM_P1_FILLED.md:244; R1_PERITEM_P1_FILLED.md:253; R1_PERITEM_P1_FILLED.md:262; R1_PERITEM_P1_FILLED.md:271; R1_PERITEM_P1_FILLED.md:280; R1_PERITEM_P1_FILLED.md:289

## S04 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- COLUMN: R1 · CELLS: 14
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:2965-2967: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:2965
- AT: R1_PERITEM_P2_FILLED.md:100; R1_PERITEM_P2_FILLED.md:109; R1_PERITEM_P2_FILLED.md:136; R1_PERITEM_P2_FILLED.md:145; R1_PERITEM_P2_FILLED.md:172; R1_PERITEM_P2_FILLED.md:181

## S05 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R1 · CELLS: 8
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:5990: returned boolean dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:5990
- AT: R1_PERITEM_P3_FILLED.md:13; R1_PERITEM_P3_FILLED.md:34; R1_PERITEM_P3_FILLED.md:49; R1_PERITEM_P3_FILLED.md:94; R1_PERITEM_P3_FILLED.md:145; R1_PERITEM_P3_FILLED.md:190

## S06 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R1 · CELLS: 8
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6050: returned boolean dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6050
- AT: R1_PERITEM_P3_FILLED.md:25; R1_PERITEM_P3_FILLED.md:43; R1_PERITEM_P3_FILLED.md:61; R1_PERITEM_P3_FILLED.md:106; R1_PERITEM_P3_FILLED.md:157; R1_PERITEM_P3_FILLED.md:202

## S07 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R1 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6077: returned boolean dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6077
- AT: R1_PERITEM_P3_FILLED.md:67; R1_PERITEM_P3_FILLED.md:112; R1_PERITEM_P3_FILLED.md:163; R1_PERITEM_P3_FILLED.md:208; R1_PERITEM_P3_FILLED.md:262; R1_PERITEM_P3_FILLED.md:289

## S08 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R1 · CELLS: 5
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6101: returned boolean dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6101
- AT: R1_PERITEM_P3_FILLED.md:70; R1_PERITEM_P3_FILLED.md:115; R1_PERITEM_P3_FILLED.md:166; R1_PERITEM_P3_FILLED.md:211; R1_PERITEM_P3_FILLED.md:292

## S09 · catch server/services/daily-loss-budget.ts:382
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:234: in-memory failure count, whose reader getDailyLossEvalStats (:237) has no caller found in server/)
- CITED TERMINUS: server/services/daily-loss-budget.ts:234
- AT: R1_PERITEM_P3_FILLED.md:412

## S10 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- COLUMN: R1 · CELLS: 5
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:847: void return dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/scanner.ts:847
- AT: R1_PERITEM_P4_FILLED.md:34; R1_PERITEM_P4_FILLED.md:55; R1_PERITEM_P4_FILLED.md:88; R1_PERITEM_P4_FILLED.md:115; R1_PERITEM_P4_FILLED.md:136

## S11 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- COLUMN: R1 · CELLS: 5
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:910: void return dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/scanner.ts:910
- AT: R1_PERITEM_P4_FILLED.md:37; R1_PERITEM_P4_FILLED.md:58; R1_PERITEM_P4_FILLED.md:91; R1_PERITEM_P4_FILLED.md:118; R1_PERITEM_P4_FILLED.md:139

## S12 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:224: void return dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:224
- AT: R1_PERITEM_P4_FILLED.md:226

## S13 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 3
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3534: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3534
- AT: R1_PERITEM_P4_FILLED.md:244; R1_PERITEM_P4_FILLED.md:250; R1_PERITEM_P4_FILLED.md:262

## S14 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 3
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3540: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3540
- AT: R1_PERITEM_P4_FILLED.md:247; R1_PERITEM_P4_FILLED.md:253; R1_PERITEM_P4_FILLED.md:265

## S15 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 2
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3586: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3586
- AT: R1_PERITEM_P4_FILLED.md:256; R1_PERITEM_P4_FILLED.md:268

## S16 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 2
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3607: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3607
- AT: R1_PERITEM_P4_FILLED.md:259; R1_PERITEM_P4_FILLED.md:271

## S17 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3636: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3636
- AT: R1_PERITEM_P4_FILLED.md:274

## S18 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3733: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3733
- AT: R1_PERITEM_P4_FILLED.md:277

## S19 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3806: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3806
- AT: R1_PERITEM_P4_FILLED.md:283

## S20 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3939: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3939
- AT: R1_PERITEM_P4_FILLED.md:286

## S21 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1497: the pair's remaining work is dropped; counters.errors is only copied to diagnostics at server/asset_classes/xstock_spot/scanner.ts:972 and logged at server/asset_classes/xstock_spot/scanner.ts:1120)
- CITED TERMINUS: server/asset_classes/xstock_spot/eval-cycle.ts:1497
- AT: R1_HANDLERS_FILLED.md:123

## S22 · catch server/asset_classes/xstock_spot/eval-cycle.ts:670
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:670: counter)
- CITED TERMINUS: server/asset_classes/xstock_spot/eval-cycle.ts:670
- AT: R1_HANDLERS_FILLED.md:132

## S23 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1158-1160: diagnostic fields, read by the diagnostics route server/routes.ts:7889; no gate reads them)
- CITED TERMINUS: server/asset_classes/xstock_spot/scanner.ts:1158
- AT: R1_HANDLERS_FILLED.md:148

## S24 · catch server/services/active-execution-engine.ts:6831
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:242 when disabled, the default, otherwise at :255/:265: dropped)
- CITED TERMINUS: server/services/aj19b-lifecycle-diagnostic.ts:242
- AT: R1_HANDLERS_FILLED.md:248

## S25 · catch server/services/daily-loss-budget.ts:382
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:234: in-memory evalFailures, no production reader found)
- CITED TERMINUS: server/services/daily-loss-budget.ts:234
- AT: R1_HANDLERS_FILLED.md:396

## S26 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R1 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:591: the scan promise's value is discarded; the initial call at server/services/fx5-scanner.ts:621 ignores it too)
- CITED TERMINUS: server/services/fx5-scanner.ts:591
- AT: R1_HANDLERS_FILLED.md:405

## S27 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R2 · CELLS: 24
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:581, server/services/fx5-scanner.ts:586, server/services/fx5-scanner.ts:621: every caller of scanMode discards the null)
- CITED TERMINUS: server/services/fx5-scanner.ts:581
- AT: R2_PERITEM_P1_FILLED.md:7; R2_PERITEM_P1_FILLED.md:10; R2_PERITEM_P1_FILLED.md:13; R2_PERITEM_P1_FILLED.md:16; R2_PERITEM_P1_FILLED.md:19; R2_PERITEM_P1_FILLED.md:22

## S28 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:581, server/services/fx5-scanner.ts:586, server/services/fx5-scanner.ts:621: activePoolCount 0 goes only into scanResult (server/services/fx5-scanner.ts:864, server/services/fx5-scanner.ts:876), which every caller discards)
- CITED TERMINUS: server/services/fx5-scanner.ts:581
- AT: R2_PERITEM_P1_FILLED.md:25; R2_PERITEM_P1_FILLED.md:52; R2_PERITEM_P1_FILLED.md:73; R2_PERITEM_P1_FILLED.md:85; R2_PERITEM_P1_FILLED.md:121; R2_PERITEM_P1_FILLED.md:136

## S29 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R2 · CELLS: 9
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:1697: return value dropped)
- CITED TERMINUS: server/services/fx5-scanner.ts:1697
- AT: R2_PERITEM_P1_FILLED.md:28; R2_PERITEM_P1_FILLED.md:55; R2_PERITEM_P1_FILLED.md:76; R2_PERITEM_P1_FILLED.md:88; R2_PERITEM_P1_FILLED.md:94; R2_PERITEM_P1_FILLED.md:100

## S30 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R2 · CELLS: 9
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:1719: void, nothing returned)
- CITED TERMINUS: server/services/fx5-scanner.ts:1719
- AT: R2_PERITEM_P1_FILLED.md:31; R2_PERITEM_P1_FILLED.md:58; R2_PERITEM_P1_FILLED.md:79; R2_PERITEM_P1_FILLED.md:91; R2_PERITEM_P1_FILLED.md:97; R2_PERITEM_P1_FILLED.md:103

## S31 · catch server/services/signal-orchestrator.ts:2406
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2781: scanOutcome reaches the entry-gate log only)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2781
- AT: R2_PERITEM_P1_FILLED.md:214; R2_PERITEM_P1_FILLED.md:217; R2_PERITEM_P1_FILLED.md:220; R2_PERITEM_P1_FILLED.md:223; R2_PERITEM_P1_FILLED.md:226; R2_PERITEM_P1_FILLED.md:229

## S32 · catch server/services/signal-orchestrator.ts:2525
- COLUMN: R2 · CELLS: 8
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2518: void, nothing returned)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2518
- AT: R2_PERITEM_P1_FILLED.md:241; R2_PERITEM_P1_FILLED.md:250; R2_PERITEM_P1_FILLED.md:259; R2_PERITEM_P1_FILLED.md:268; R2_PERITEM_P1_FILLED.md:274; R2_PERITEM_P1_FILLED.md:283

## S33 · catch server/services/signal-orchestrator.ts:3781
- COLUMN: R2 · CELLS: 7
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2457: the loop runs zero times; 0 added to the in-memory stats server/services/signal-orchestrator.ts:2767)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2457
- AT: R2_PERITEM_P2_FILLED.md:7; R2_PERITEM_P2_FILLED.md:64; R2_PERITEM_P2_FILLED.md:121; R2_PERITEM_P2_FILLED.md:178; R2_PERITEM_P2_FILLED.md:235; R2_PERITEM_P2_FILLED.md:292

## S34 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 2
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3507: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3507
- AT: R2_PERITEM_P5_FILLED.md:7; R2_PERITEM_P5_FILLED.md:67

## S35 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 3
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3534: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3534
- AT: R2_PERITEM_P5_FILLED.md:10; R2_PERITEM_P5_FILLED.md:70; R2_PERITEM_P5_FILLED.md:178

## S36 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 4
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3586: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3586
- AT: R2_PERITEM_P5_FILLED.md:16; R2_PERITEM_P5_FILLED.md:76; R2_PERITEM_P5_FILLED.md:127; R2_PERITEM_P5_FILLED.md:184

## S37 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 4
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3607: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3607
- AT: R2_PERITEM_P5_FILLED.md:19; R2_PERITEM_P5_FILLED.md:79; R2_PERITEM_P5_FILLED.md:130; R2_PERITEM_P5_FILLED.md:187

## S38 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 5
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3636: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3636
- AT: R2_PERITEM_P5_FILLED.md:22; R2_PERITEM_P5_FILLED.md:82; R2_PERITEM_P5_FILLED.md:133; R2_PERITEM_P5_FILLED.md:190; R2_PERITEM_P5_FILLED.md:235

## S39 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 5
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3733: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3733
- AT: R2_PERITEM_P5_FILLED.md:25; R2_PERITEM_P5_FILLED.md:85; R2_PERITEM_P5_FILLED.md:136; R2_PERITEM_P5_FILLED.md:193; R2_PERITEM_P5_FILLED.md:238

## S40 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3783: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3783
- AT: R2_PERITEM_P5_FILLED.md:28; R2_PERITEM_P5_FILLED.md:88; R2_PERITEM_P5_FILLED.md:139; R2_PERITEM_P5_FILLED.md:196; R2_PERITEM_P5_FILLED.md:241; R2_PERITEM_P5_FILLED.md:280

## S41 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3806: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3806
- AT: R2_PERITEM_P5_FILLED.md:31; R2_PERITEM_P5_FILLED.md:91; R2_PERITEM_P5_FILLED.md:142; R2_PERITEM_P5_FILLED.md:199; R2_PERITEM_P5_FILLED.md:244; R2_PERITEM_P5_FILLED.md:283

## S42 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3939: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3939
- AT: R2_PERITEM_P5_FILLED.md:34; R2_PERITEM_P5_FILLED.md:94; R2_PERITEM_P5_FILLED.md:145; R2_PERITEM_P5_FILLED.md:202; R2_PERITEM_P5_FILLED.md:247; R2_PERITEM_P5_FILLED.md:286

## S43 · catch server/services/active-execution-engine.ts:4722
- COLUMN: R2 · CELLS: 7
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4174: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:4174
- AT: R2_PERITEM_P5_FILLED.md:40; R2_PERITEM_P5_FILLED.md:100; R2_PERITEM_P5_FILLED.md:151; R2_PERITEM_P5_FILLED.md:208; R2_PERITEM_P5_FILLED.md:253; R2_PERITEM_P5_FILLED.md:292

## S44 · catch server/services/active-execution-engine.ts:4166
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4119: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:4119
- AT: R2_PERITEM_P5_FILLED.md:355; R2_PERITEM_P5_FILLED.md:361; R2_PERITEM_P5_FILLED.md:367; R2_PERITEM_P5_FILLED.md:373; R2_PERITEM_P5_FILLED.md:379; R2_PERITEM_P5_FILLED.md:385

## S45 · boundary _recordPriceSkip @ server/services/active-execution-engine.ts:1450
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:1538: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:1538
- AT: R2_PERITEM_P5_FILLED.md:421

## S46 · boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
- COLUMN: R2 · CELLS: 2
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:5094: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:5094
- AT: R2_PERITEM_P5_FILLED.md:433; R2_PERITEM_P5_FILLED.md:463

## S47 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 4
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:5990: return value discarded)
- CITED TERMINUS: server/services/active-execution-engine.ts:5990
- AT: R2_PERITEM_P6_FILLED.md:10; R2_PERITEM_P6_FILLED.md:157; R2_PERITEM_P6_FILLED.md:292; R2_PERITEM_P6_FILLED.md:496

## S48 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6050: return value discarded)
- CITED TERMINUS: server/services/active-execution-engine.ts:6050
- AT: R2_PERITEM_P6_FILLED.md:22; R2_PERITEM_P6_FILLED.md:169; R2_PERITEM_P6_FILLED.md:304; R2_PERITEM_P6_FILLED.md:349; R2_PERITEM_P6_FILLED.md:394; R2_PERITEM_P6_FILLED.md:508

## S49 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 9
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6077: return value discarded)
- CITED TERMINUS: server/services/active-execution-engine.ts:6077
- AT: R2_PERITEM_P6_FILLED.md:28; R2_PERITEM_P6_FILLED.md:67; R2_PERITEM_P6_FILLED.md:175; R2_PERITEM_P6_FILLED.md:211; R2_PERITEM_P6_FILLED.md:310; R2_PERITEM_P6_FILLED.md:355

## S50 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 10
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6101: return value discarded)
- CITED TERMINUS: server/services/active-execution-engine.ts:6101
- AT: R2_PERITEM_P6_FILLED.md:31; R2_PERITEM_P6_FILLED.md:70; R2_PERITEM_P6_FILLED.md:178; R2_PERITEM_P6_FILLED.md:214; R2_PERITEM_P6_FILLED.md:313; R2_PERITEM_P6_FILLED.md:358

## S51 · finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 17
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6635: void return, dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6635
- AT: R2_PERITEM_P7_FILLED.md:40; R2_PERITEM_P7_FILLED.md:64; R2_PERITEM_P7_FILLED.md:88; R2_PERITEM_P7_FILLED.md:112; R2_PERITEM_P7_FILLED.md:136; R2_PERITEM_P7_FILLED.md:160

## S52 · finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 17
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6636: void return, dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6636
- AT: R2_PERITEM_P7_FILLED.md:43; R2_PERITEM_P7_FILLED.md:67; R2_PERITEM_P7_FILLED.md:91; R2_PERITEM_P7_FILLED.md:115; R2_PERITEM_P7_FILLED.md:139; R2_PERITEM_P7_FILLED.md:163

## S53 · finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- COLUMN: R2 · CELLS: 17
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6647: void return, dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6647
- AT: R2_PERITEM_P7_FILLED.md:49; R2_PERITEM_P7_FILLED.md:73; R2_PERITEM_P7_FILLED.md:97; R2_PERITEM_P7_FILLED.md:121; R2_PERITEM_P7_FILLED.md:145; R2_PERITEM_P7_FILLED.md:169

## S54 · catch server/services/daily-loss-budget.ts:382
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:383: verdict dropped; the caller is fire-and-forget, server/services/active-execution-engine.ts:1869-1872)
- CITED TERMINUS: server/services/daily-loss-budget.ts:383
- AT: R2_PERITEM_P7_FILLED.md:415

## S55 · catch server/services/daily-loss-budget.ts:382
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:364: void return, dropped)
- CITED TERMINUS: server/services/daily-loss-budget.ts:364
- AT: R2_PERITEM_P7_FILLED.md:421

## S56 · catch server/services/daily-loss-budget.ts:382
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:374: void return, dropped)
- CITED TERMINUS: server/services/daily-loss-budget.ts:374
- AT: R2_PERITEM_P7_FILLED.md:424

## S57 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- COLUMN: R2 · CELLS: 7
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:947: void return, dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/scanner.ts:947
- AT: R2_PERITEM_P7_FILLED.md:439; R2_PERITEM_P7_FILLED.md:442; R2_PERITEM_P7_FILLED.md:445; R2_PERITEM_P7_FILLED.md:451; R2_PERITEM_P7_FILLED.md:454; R2_PERITEM_P7_FILLED.md:457

## S58 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
- COLUMN: R2 · CELLS: 6
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1481: void return, dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/eval-cycle.ts:1481
- AT: R2_PERITEM_P7_FILLED.md:475; R2_PERITEM_P7_FILLED.md:481; R2_PERITEM_P7_FILLED.md:487; R2_PERITEM_P7_FILLED.md:496; R2_PERITEM_P7_FILLED.md:505; R2_PERITEM_P7_FILLED.md:511

## S59 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- COLUMN: R2 · CELLS: 4
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:227: void return, dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:227
- AT: R2_PERITEM_P7_FILLED.md:523; R2_PERITEM_P7_FILLED.md:532; R2_PERITEM_P7_FILLED.md:541; R2_PERITEM_P7_FILLED.md:547

## S60 · catch server/asset_classes/xstock_spot/eval-cycle.ts:670
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:670: cycle diagnostic only)
- CITED TERMINUS: server/asset_classes/xstock_spot/eval-cycle.ts:670
- AT: R2_HANDLERS_FILLED.md:146

## S61 · catch server/services/active-execution-engine.ts:1504
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:1504: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:1504
- AT: R2_HANDLERS_FILLED.md:230

## S62 · catch server/services/daily-loss-budget.ts:382
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:383: diagnostic count only)
- CITED TERMINUS: server/services/daily-loss-budget.ts:383
- AT: R2_HANDLERS_FILLED.md:497

## S63 · catch server/services/fx5-scanner.ts:1806
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:591: the scan promise's value is discarded; the initial call at server/services/fx5-scanner.ts:621 ignores it too)
- CITED TERMINUS: server/services/fx5-scanner.ts:591
- AT: R2_HANDLERS_FILLED.md:504

## S64 · catch server/services/signal-orchestrator.ts:2406
- COLUMN: R2 · CELLS: 1
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2781: entry-gate log only)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2781
- AT: R2_HANDLERS_FILLED.md:581

