# B-MECHANICS-AUDIT P-4: direction leg, result

**Batch:** row 101m `B-MECHANICS-AUDIT`, Step 2 (OBJ-5). **Method:** `P4_DIRECTION_LEG_METHOD.md` r2.1 (`ade395518`), ruled PROCEED by Langston `1586327000484675605`; the r2.1 fold was re-read and found faithful in `1586330594596618291`. **Pin:** `8c8b46bf6`, the declared freeze for this pass (`MASTER_PLAN.md:35`, Langston `1585144488420970668`), read from a scratchpad checkout of that commit. **This is not a claim about the current code.** Langston measured at the graded ref (`1586342362248904725`): 8 of the 11 cited files differ from the pin, 103 of the 147 citations no longer land on the same line text, and `scanner.ts:851` is gone (row 107 `T-W20C-SCALAR-LEG` replaced it with `computeXstockPairDbs` and `if (pairDbs === null) continue;` at `:839-840`). Every verdict here is a verdict at the pin. **Population:** the 711 PASS rows of the form matcher, which make 139 units (G 39, H 100).

## 1. Result

**3 direction errors in 139 units, covering 10 of the 711 PASS rows.** All three are DOES-NOT-DECIDE, all three have the same shape, and the prediction was 1.

| unit | card · fork | rows | the error |
|---|---|---|---|
| `scanner.ts:851` (G) | X1.2#1 · F5 | 555, 560, 565, 570 | the predicted one (§9) |
| `scanner.ts:851` (G) | X1.2#1 · F6 | 556, 561, 566, 571 | same construct, card and clause as F5 |
| `fx5-scanner.ts:1082` (H) | C1.5#1 · F2 | 617, 618 | the same shape on another card |

**The shape.** The fork has two members. On one member the cited construct takes the branch that keeps the read from running. On the other member the construct is evaluated and takes the branch that reaches the read, and a second construct further down stops it instead:
- `scanner.ts:851` `if (atr <= 0) continue;` is a G cut, so the head must be true. The sector-missing member reaches :851 with an ATR above 0, so the head is false there; that member is stopped by the `if (!sector)` arm at :855, whose `continue` is at :859.
- `fx5-scanner.ts:1082` is an H cut, so the head must be false. The `atr<=0` member has a usable OHLC and no `dbsScore`, so the head is **true** there; that member is stopped by `if (atrValue > 0)` at :1084.

All three clauses name the second construct in words (":859", "at :1084"), so the mechanism is described correctly. What is wrong is the cited site: it decides only one member. Under §5, "neither the clause nor the fork's conditions settle the head", so each is DOES-NOT-DECIDE and counts as an error. **The patch is on the card:** split the clause by member, each member citing the construct that actually stops it. **Patched at the pin and labelled pin-scoped (§10). The two scanner units are carried to the freeze pass (pre-audit P-6) and are NOT patched for the current code**: at the ref, the read moved into `pair-dbs.ts:30`, which runs before the sector check, so the sector-missing member no longer prevents the read at all, only the store write. That changes the fork's premise, not a line number (Langston `1586342362248904725`).

**PREVIOUSLY STATED: 1 known direction error and 0 further (§9). NOW: 3 (1 known and 2 further). REASON:** F6 is the F5 unit's sibling, with the same construct, card and clause wording, and I registered only F5 at guard 3. `fx5-scanner.ts:1082` F2 is the same shape on another card, and reader 1 found it.

**Applying the shape consistently, the other direction is not an error.** A member that leaves **before** the cited construct is evaluated is not an error. This is the standard Langston applied to `eval-cycle.ts:783` F1 in `1586330594596618291` (the fork skips the enclosing `if` at :782; direction IMPLIES, with a wording fault). Units with such a member are recorded as IMPLIES below, each on the standard committed before the reads (Langston `1586342362248904725` item 2: r4 binds a rule that dissolves a failure, not one that keeps units out of the error set, so each is grounded unit by unit):
- P3-27, `signal_quality_evaluator.ts:234` F2: a throwing read leaves to :240 before :234 is evaluated. The :783 wording.
- P3-23, `active-execution-engine.ts:3330`: `_outageFallbackPositions` (:3329) rethrows any other error at :3270 before :3330 is evaluated. The :783 wording.
- P2-13, `eval-cycle.ts:783`: the fork skips the enclosing `if` at :782. The :783 ruling itself.
- **P3-02, `active-execution-engine.ts:6214`: NOT the :783 wording.** The head is entered, and the rejecting `await` aborts it mid-operand, so this member does not leave before the construct is evaluated. It is IMPLIES on the other ground the guard-3 refusal line states and that was committed before the reads: an inverted head could not change that member's outcome, because it never completes the head.
- P2-36 and P2-48 (`ready_to_buy_service.ts:1907`) and P4-03 (`:1904`): the plan-age-row-absent member gets `off` from `decidePlanAge` (`plan-age-limit.ts:19`), takes the `if` at :1898 and never evaluates the `else if` at :1904 or :1907. The :783 wording. (Found in the §9 read below; reader 1 and my first pass had these as IMPLIES on the sheet.)

The test that separates the two is whether a member **evaluates the cited head to the reaching value**. I stated this rule only now, after the reads. Under the standing rule (Langston r4, `1585169721752289314`), that is allowed only if re-scoring leaves the failure standing. It does: all three errors evaluate the cited head the wrong way, and the registered §5 wording ("settle the head") already decides them.

## 2. The instrument (scoring order step 1, reader 1 only)

- **Seeds: 8 of 8 CONTRADICTS.** P1-13, P1-26, P2-07, P2-43, P3-19, P3-26, P4-17, P4-21. Stop integer 1: not reached.
- **Decoys: 0 of 8 flipped.** Reader 1 returned IMPLIES on P1-20, P1-21, P2-18, P2-32, P3-06, P3-17, P4-02 and P4-13, and my plain-form pin read of each of those units is IMPLIES. Stop integer 2: not reached.
- **What the instrument does NOT show:** reader 1 returned IMPLIES on 2 of the 3 errors (P1-24, P1-32) and DOES-NOT-DECIDE on the third (P4-08). The seeds measure sensitivity to an inverted `if` head. This error shape is a two-member fork whose clause names the second exit in words, and reader 1 caught it 1 time in 3. On this shape the census rests on my read, not on reader 1's.

## 3. Both readers, the re-reads, and the counts

- **Reader 1** (four fresh helpers, one per packet, run one after another): 147 of 147 entries returned. Each reader's return carried every label through the last one (P1-34, P2-55, P3-33, P4-25), against §8's 34, 55, 33 and 25.
- **Reader 2** (me, at the pin) read every unit. The units re-read in the code: every unit where reader 1 returned other than IMPLIES (P2-28, P4-08); the predicted unit and its sibling (P1-24, P1-32); every unit whose clause names a second line or whose fork has an "or" member (P1-11, P1-19, P2-01, P2-11, P2-15, P2-21, P2-27, P2-40, P2-53, P2-55, P3-01, P3-16, P3-23, P3-25, P3-27, P3-29, P4-11, P4-15, P4-22, P3-22, P1-22); and P2-13, P3-02, P4-01. The other units were judged on the sheet: the head text, the clause and the fork's conditions, where the stated condition directly fixes the head.
- **INSUFFICIENT-EXCERPT: 1** (P2-28, `fx5-scanner.ts:1406` N1#1 F1, 2 rows). Re-read at the pin: `cryptoActivePoolEligible = isEngineActive && isAssetClassActiveInContext(...)` (:1158), so the clause's "passive mode means the engine is not active" makes the head false. IMPLIES. The excerpt did not show :1158.
- **The 12 catch units** (§10): reader 1 returned IMPLIES on all 12 and none was INSUFFICIENT-EXCERPT. Each rests on the clause's stated no-throw condition, which §5 counts. No seed covers them.
- **The 8 decoy units** (Langston `1586330594596618291` note 1): reader 1 read these 8 units only in their wrapped `!(!(C))` form, because the selector puts the wrapped entry in place of the unit's own (`DIRECTION_SELECTOR.mjs:241`). The two forms mean the same thing. My read of those 8 is on the plain form at the pin, so "both readers on every unit" holds for those 8 only in this qualified sense.
- **Wording faults (IMPLIES, for the card patch, not errors):** P2-13 (the clause names `invalid_atr`; the fork is valid geometry), P2-15 ("grid failure" on an all-gates-pass cell), P4-01 and P4-03 (`age_unknown` not named), P2-21 (the fork does not itself say `sqe_config` is present; F2 carries the missing case by partition). Added after the direction-leg ruling (Langston 1586359230087307336): P2-48 (the F6 clause says the plan is not stale, but its plan-age-row-absent member takes the off arm at `ready_to_buy_service.ts:1898` and never evaluates `:1907`); patched pin-scoped on C6.5#1 F6 in `OBJ5_CHECKLIST/ruled/rerun/PATH_CARDS_C04_FILLED.md`, direction stays IMPLIES.

## 4. Prior reads, reported apart (§2, F-7)

These are not pooled with this result. The 84 form-matcher disagreements (`P4_FORM_MATCHER_DISAGREEMENTS_READ.md`), and the round-1, round-2 and H2R sample reads, were scored under the form definition. None of them is re-scored here. Their direction rests on my single reads, with no seeds.

## 5. Delivery, pins and the blind, as a mechanism (Langston `1586331977638871142`, `1586332288092868609`)

Langston's conditions in `1586331977638871142` were written against my message `1586323184481738804`, which described a paste. My correction `1586327886296518768` replaced that description before any read ran. What was actually done, stated as a mechanism and not as a label:
- **Where.** On Kyle's laptop (Windows, one user account), not on a shared server. Each packet was copied to its own fresh directory under `C:/Users/kyleg/AppData/Local/Temp/` (`dtread_86d5c77f7066`, `dtread_8074727635c2`, `dtread_8f552f686302`, `dtread_04a96b4b251c`). Each directory holds one file, `PACKET.md`, and nothing else.
- **The key** was at `C:/Users/kyleg/.dt_dirkey_101m/KEY.json`, outside the repository and outside every reader directory. The packets themselves were at `scratchpad/dirr/packets/p1..p4`.
- **Who.** Each reader was a fresh helper process running as the same Windows user as me. It was given its one file path and told to use the Read tool on that file only, and not to list, search, glob, grep or open anything else.
- **What enforces it: nothing.** The helper type has file and shell tools, and it runs as an account that can read the key and the other packets. The blind rests on the instruction, and on each helper's tool use: packet 2 used 2 tool calls, packets 3 and 4 used 1 each, and packet 1's count is not in my record. A separate directory per reader makes a stray listing show nothing but the reader's own file. It does not prevent a read of a path the reader already knows.
- **A copy is a new object, so both hashes are recorded.** sha256 of each reader's copy as read, against its source file and the §8 pin; all three are equal for every packet: P1 `6798cdf79137d6e544db8e3e4d449f31aba1a2968c5a2cf6468af55bcdd7a5c9`, P2 `c0f845ab2ffcd7abd8198eb0d095cb2c031dc714c73a5efc80e57e240452d98c`, P3 `7698f23127d73bb57a8f0db36896a036e7c121ce4be06e6c58e918fcc35da224`, P4 `98c5e5f174f6f4d37fe70ef98bd309e9bd9e5768b7971c7578b2d5f64b1fc88b`.
- **Arrival.** Each reader returned a verdict for every label through the last one (34, 55, 33 and 25), so no tail was lost.
- **§8 amended in this commit** from "each reader is given one packet directory" to what is above. The reads had already run when this was written. The amendment records the run; it does not register it in advance.
- The packets committed with this result come from a second rebuild from the pin. It reproduced every pinned byte, and `KEY.json` hashes to the §8 pin `9ffd6d92546c000fdf3c56ca1cc8c73ea8b47bd9a67f8e731cf019f49f0e8405`.

## 6. Record lines

- `REVIEWER: claim-only packet 1 · direction verdict per entry · 34/34 returned; seeds 2/2 CONTRADICTS; decoys 0 flipped; units 30 IMPLIES · re-derived y` — mechanism: own directory `Temp/dtread_86d5c77f7066` holding one file, path given, Read-only instruction, nothing enforces it, same Windows user, tool calls not recorded; key outside the tree at `C:/Users/kyleg/.dt_dirkey_101m/`; copy sha256 `6798cdf79137d6e544db8e3e4d449f31aba1a2968c5a2cf6468af55bcdd7a5c9` = source = pin.
- `REVIEWER: claim-only packet 2 · direction verdict per entry · 55/55 returned; seeds 2/2 CONTRADICTS; decoys 0 flipped; units 50 IMPLIES, 1 INSUFFICIENT-EXCERPT (P2-28) · re-derived y` — mechanism: own directory `Temp/dtread_8074727635c2` holding one file, path given, Read-only instruction, nothing enforces it, same Windows user, tool calls 2; key outside the tree at `C:/Users/kyleg/.dt_dirkey_101m/`; copy sha256 `c0f845ab2ffcd7abd8198eb0d095cb2c031dc714c73a5efc80e57e240452d98c` = source = pin.
- `REVIEWER: claim-only packet 3 · direction verdict per entry · 33/33 returned; seeds 2/2 CONTRADICTS; decoys 0 flipped; units 29 IMPLIES · re-derived y` — mechanism: own directory `Temp/dtread_8f552f686302` holding one file, path given, Read-only instruction, nothing enforces it, same Windows user, tool calls 1; key outside the tree at `C:/Users/kyleg/.dt_dirkey_101m/`; copy sha256 `7698f23127d73bb57a8f0db36896a036e7c121ce4be06e6c58e918fcc35da224` = source = pin.
- `REVIEWER: claim-only packet 4 · direction verdict per entry · 25/25 returned; seeds 2/2 CONTRADICTS; decoys 0 flipped; units 20 IMPLIES, 1 DOES-NOT-DECIDE (P4-08) · re-derived y` — mechanism: own directory `Temp/dtread_04a96b4b251c` holding one file, path given, Read-only instruction, nothing enforces it, same Windows user, tool calls 1; key outside the tree at `C:/Users/kyleg/.dt_dirkey_101m/`; copy sha256 `98c5e5f174f6f4d37fe70ef98bd309e9bd9e5768b7971c7578b2d5f64b1fc88b` = source = pin.

## 7. Files committed with this result

- `OBJ5_CHECKLIST/ruled/rerun/direction_packets/p1..p4/PACKET_<n>.md` and `direction_key/KEY.json`: the read packets and the key.
- `OBJ5_CHECKLIST/ruled/rerun/direction_reads/R1_P<n>.md`: reader 1's returned tables, verbatim.
- `DIRECTION_SELECTOR.mjs`: the guard-3 refusal line now says NOT-SEEDABLE is a reachability fact, not a failed verdict (Langston note 2). The run output is re-emitted from it, and only line 5 changed. The packets are unchanged byte for byte.

## 9. Residual: multi-member forks I judged from the sheet (Langston `1586342362248904725`)

My choice of which units to re-read at the pin was based on tells (the clause names a second line, or the fork has an "or" member), not on shape. A two-member fork of the error shape whose clause names no second construct would have been judged from the sheet. The bounded number:
- **Instrument.** For each unit, members = the `;`-separated entries in the fork's SHAPE-EXITS list, or 1 + the number of "or" in its PATH bracket, whichever is larger. **Positive control:** it counts all three error units as multi-member (P1-24 and P1-32: 2 SHAPE-EXITS entries; P4-08: "or" in the PATH bracket).
- **Count:** 55 of the 139 units have a fork with 2 or more members. 16 of those were re-read at the pin; **39 were judged from the sheet.**
- **Read of the 39.** In 28, every member carries the same stated condition, and the head tests that condition, not the member's absent input. Where the head does test the absent input, every member gives the same head value: `scanner.ts:849` (an absent bar entry is an empty array, `scanner.ts:848`) and `rtb-retirement-ask.ts:59` (`!tick || !tick.raw`). In the other 11 the members' conditions differ:
  - `ready_to_buy_service.ts:2397` (P2-16, P2-17, P2-22) and `:2400` (P2-19, P2-46, P2-47): every member makes the head true.
  - `active-execution-engine.ts:6087` (P3-32): both members are "not a raw-quote replay", so `rawExitFill` is null.
  - `active-execution-engine.ts:8055` (P4-04): both members make the gate return pass=false.
  - `ready_to_buy_service.ts:1904`/`:1907` (P2-36, P2-48, P4-03): one member leaves at :1898 (§1).
- **Result: 0 further errors.** The error count stays 3 of 139 units, 10 of 711 rows.

## 10. Card patches, pin-scoped

Each error unit's clause is split by member in its card cells (`OBJ5_CHECKLIST/ruled/rerun/PATH_CARDS_C06_FILLED.md` X1.2#1 A2-A5, `PATH_CARDS_C01_FILLED.md` C1.5#1 A1-A2), 10 cells for 10 rows. Each patched clause carries the label "pin-scoped 8c8b46bf6". The direction packets are left as read. The form matcher's derived outputs (`FORM_MATCHER_ROWS_OUT.json`, `FORM_MATCHER_ALL_OUT.txt`) are NOT regenerated, so they record the pre-patch clauses as read. The freeze pass re-reads every clause from the code anyway (`PATH_CARD_METHOD.md`).

## 11. Every entry

| entry | kind | unit (class · card · cut · fork) | rows | reader 1 (blind) | reader 2 (me, at the pin) | note |
|---|---|---|---:|---|---|---|
| P1-01 | unit | U · X1.2#1 · scanner.ts:924 · F5 | 1 | IMPLIES | IMPLIES |  |
| P1-02 | unit | U · C10.3#3 · active-execution-engine.ts:6142 · F1 | 1 | IMPLIES | IMPLIES |  |
| P1-03 | unit | U · X2.5#1 · eval-cycle.ts:934 · F11 | 1 | IMPLIES | IMPLIES |  |
| P1-04 | unit | U · X4.3#1 · active-execution-engine.ts:3564 · F3 | 2 | IMPLIES | IMPLIES |  |
| P1-05 | unit | U · X1.2#1 · scanner.ts:851 · F2 | 4 | IMPLIES | IMPLIES |  |
| P1-06 | unit | U · C7.9#2 · active-execution-engine.ts:9161 · F24 | 3 | IMPLIES | IMPLIES |  |
| P1-07 | unit | U · C10.3#1 · active-execution-engine.ts:6094 · F1 | 6 | IMPLIES | IMPLIES |  |
| P1-08 | unit | U · C9.2#3 · active-execution-engine.ts:5020 · F3 | 1 | IMPLIES | IMPLIES |  |
| P1-09 | unit | U · C7.9#2 · active-execution-engine.ts:8326 · F24 | 2 | IMPLIES | IMPLIES |  |
| P1-10 | unit | U · C3.10#2 · signal-orchestrator.ts:1601 · F9 | 1 | IMPLIES | IMPLIES |  |
| P1-11 | unit | U · X4.8#1 · active-execution-engine.ts:3676 · F4 | 1 | IMPLIES | IMPLIES |  |
| P1-12 | unit | U · X4.8#1 · active-execution-engine.ts:3676 · F4 | 1 | IMPLIES | IMPLIES |  |
| P1-13 | seed | U · C6.5#1 · ready_to_buy_service.ts:1907 · F2 | twin P2-36 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P1-14 | unit | U · C9.8#1 · active-execution-engine.ts:4752 · F16 | 1 | IMPLIES | IMPLIES |  |
| P1-15 | unit | U · X4.3#1 · active-execution-engine.ts:3564 · F23 | 2 | IMPLIES | IMPLIES |  |
| P1-16 | unit | U · C10.3#1 · active-execution-engine.ts:6094 · F2 | 6 | IMPLIES | IMPLIES |  |
| P1-17 | unit | U · C9.2#3 · active-execution-engine.ts:5020 · F2 | 1 | IMPLIES | IMPLIES |  |
| P1-18 | unit | U · N1#1 · fx5-scanner.ts:1159 · F1 | 1 | IMPLIES | IMPLIES |  |
| P1-19 | unit | U · C9.8#1 · active-execution-engine.ts:4752 · F17 | 1 | IMPLIES | IMPLIES |  |
| P1-20 | decoy | U · C7.9#1 · active-execution-engine.ts:1240 · F7 | 1 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P1-21 | decoy | U · C7.9#2 · active-execution-engine.ts:8932 · F24 | 3 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P1-22 | unit | U · C3.10#2 · signal-orchestrator.ts:1601 · F10 | 1 | IMPLIES | IMPLIES |  |
| P1-23 | unit | U · C3.5#1 · active-position-sizing.ts:208 · F4 | 1 | IMPLIES | IMPLIES |  |
| P1-24 | unit | U · X1.2#1 · scanner.ts:851 · F5 | 4 | IMPLIES | **DOES-NOT-DECIDE** | re-read: the sector-missing member reaches :851 with atr above 0, so the head is false and the read is stopped at :859, not here |
| P1-25 | unit | U · C3.2#1 · signal-orchestrator.ts:1542 · F19 | 1 | IMPLIES | IMPLIES |  |
| P1-26 | seed | U · C7.9#2 · active-execution-engine.ts:8055 · F27 (snapshot null/verdict undefined) | twin P4-22 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P1-27 | unit | U · X4.3#1 · active-execution-engine.ts:3597 · F23 | 5 | IMPLIES | IMPLIES |  |
| P1-28 | unit | U · X4.3#1 · active-execution-engine.ts:3597 · F23 | 3 | IMPLIES | IMPLIES |  |
| P1-29 | unit | U · C10.3#2 · active-execution-engine.ts:6142 · F1 | 1 | IMPLIES | IMPLIES |  |
| P1-30 | unit | U · C3.2#1 · signal-orchestrator.ts:981 · F19 | 1 | IMPLIES | IMPLIES |  |
| P1-31 | unit | U · C7.9#2 · active-execution-engine.ts:8530 · F24 | 4 | IMPLIES | IMPLIES |  |
| P1-32 | unit | U · X1.2#1 · scanner.ts:851 · F6 | 4 | IMPLIES | **DOES-NOT-DECIDE** | re-read: same construct, card and clause shape as P1-24 (F6) |
| P1-33 | unit | U · C3.5#1 · active-position-sizing.ts:208 · F5 | 1 | IMPLIES | IMPLIES |  |
| P1-34 | unit | U · C3.2#1 · signal-orchestrator.ts:1606 · F19 | 1 | IMPLIES | IMPLIES |  |
| P2-01 | unit | U · C3.3#2 · signal-orchestrator.ts:838 · F2 | 3 | IMPLIES | IMPLIES |  |
| P2-02 | unit | U · C7.9#1 · active-execution-engine.ts:1219 · F6 | 2 | IMPLIES | IMPLIES |  |
| P2-03 | unit | U · C7.2#1 · expectancy.ts:585 · F3 | 1 | IMPLIES | IMPLIES |  |
| P2-04 | unit | U · X3.4#1 · active-dispatch.ts:238 · F3 | 1 | IMPLIES | IMPLIES |  |
| P2-05 | unit | U · X3.4#1 · active-dispatch.ts:298 · F5 | 2 | IMPLIES | IMPLIES |  |
| P2-06 | unit | U · X2.5#1 · eval-cycle.ts:895 · F10 | 1 | IMPLIES | IMPLIES |  |
| P2-07 | seed | U · C7.9#2 · active-execution-engine.ts:8292 · F24 | twin P4-07 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P2-08 | unit | U · C9.8#1 · active-execution-engine.ts:4744 · F16 | 1 | IMPLIES | IMPLIES |  |
| P2-09 | unit | U · C6.7#1 · active-execution-engine.ts:7652 · F2 | 1 | IMPLIES | IMPLIES |  |
| P2-10 | unit | U · C3.2#1 · signal-orchestrator.ts:838 · F19 | 1 | IMPLIES | IMPLIES |  |
| P2-11 | unit | U · C3.3#2 · signal-orchestrator.ts:838 · F3 | 3 | IMPLIES | IMPLIES |  |
| P2-12 | unit | U · C7.9#2 · active-execution-engine.ts:8353 · F24 | 2 | IMPLIES | IMPLIES |  |
| P2-13 | unit | U · X2.9#1 · eval-cycle.ts:783 · F1 | 3 | IMPLIES | IMPLIES | re-read: the fork skips the enclosing if at :782 (Langston 1586330594596618291); wording fault, the clause names invalid_atr |
| P2-14 | unit | U · C3.5#1 · active-position-sizing.ts:197 · F3 | 1 | IMPLIES | IMPLIES |  |
| P2-15 | unit | U · C3.2#1 · signal-orchestrator.ts:808 · F19 | 2 | IMPLIES | IMPLIES | re-read: a C card (crypto), and decideGridAction never passes a published-grid class through; wording fault ("grid failure") |
| P2-16 | unit | U · C5.8#2 · ready_to_buy_service.ts:2397 · F3 | 2 | IMPLIES | IMPLIES |  |
| P2-17 | unit | U · C5.8#2 · ready_to_buy_service.ts:2397 · F3 | 1 | IMPLIES | IMPLIES |  |
| P2-18 | decoy | U · C7.9#2 · active-execution-engine.ts:8333 · F24 | 2 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P2-19 | unit | U · C5.8#1 · ready_to_buy_service.ts:2400 · F2 | 25 | IMPLIES | IMPLIES |  |
| P2-20 | unit | U · C7.9#1 · active-execution-engine.ts:1214 · F5 | 3 | IMPLIES | IMPLIES |  |
| P2-21 | unit | U · C4.5#2 · signal_quality_evaluator.ts:206 · F4 | 1 | IMPLIES | IMPLIES |  |
| P2-22 | unit | U · C5.8#1 · ready_to_buy_service.ts:2397 · F1 | 28 | IMPLIES | IMPLIES |  |
| P2-23 | unit | U · X4.2#1 · rtb-retirement-ask.ts:60 · F2 | 4 | IMPLIES | IMPLIES |  |
| P2-24 | unit | U · X3.4#1 · active-dispatch.ts:238 · F4 | 1 | IMPLIES | IMPLIES |  |
| P2-25 | unit | U · C7.9#1 · active-execution-engine.ts:1214 · F3 | 3 | IMPLIES | IMPLIES |  |
| P2-26 | unit | U · X3.4#1 · active-dispatch.ts:238 · F5 | 1 | IMPLIES | IMPLIES |  |
| P2-27 | unit | U · C4.5#2 · signal_quality_evaluator.ts:206 · F3 | 1 | IMPLIES | IMPLIES |  |
| P2-28 | unit | U · N1#1 · fx5-scanner.ts:1406 · F1 | 2 | INSUFFICIENT-EXCERPT | IMPLIES | re-read (INSUFFICIENT-EXCERPT): cryptoActivePoolEligible = isEngineActive && class active (:1158), so the clause's passive mode makes the head false |
| P2-29 | unit | U · C6.7#1 · active-execution-engine.ts:7652 · F33 | 1 | IMPLIES | IMPLIES |  |
| P2-30 | unit | U · C6.5#1 · ready_to_buy_service.ts:1907 · F3/F4 | 1 | IMPLIES | IMPLIES |  |
| P2-31 | unit | U · C5.8#1 · ready_to_buy_service.ts:2403 · F3 | 23 | IMPLIES | IMPLIES |  |
| P2-32 | decoy | U · C7.9#2 · active-execution-engine.ts:8464 · F24 | 3 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P2-33 | unit | U · C7.2#1 · expectancy.ts:585 · F4 | 1 | IMPLIES | IMPLIES |  |
| P2-34 | unit | U · C3.2#1 · signal-orchestrator.ts:706 · F4 | 55 | IMPLIES | IMPLIES |  |
| P2-35 | unit | U · C3.3#2 · signal-orchestrator.ts:808 · F3 | 3 | IMPLIES | IMPLIES |  |
| P2-36 | unit | U · C6.5#1 · ready_to_buy_service.ts:1907 · F2 | 1 | IMPLIES | IMPLIES |  |
| P2-37 | unit | U · C3.2#1 · signal-orchestrator.ts:1050 · F19 | 1 | IMPLIES | IMPLIES |  |
| P2-38 | unit | U · C3.5#1 · active-position-sizing.ts:197 · F5 | 1 | IMPLIES | IMPLIES |  |
| P2-39 | unit | U · C3.3#2 · signal-orchestrator.ts:808 · F2 | 3 | IMPLIES | IMPLIES |  |
| P2-40 | unit | U · X3.4#1 · active-dispatch.ts:278 · F5 | 2 | IMPLIES | IMPLIES |  |
| P2-41 | unit | U · C7.9#1 · active-execution-engine.ts:1206 · F4 | 4 | IMPLIES | IMPLIES |  |
| P2-42 | unit | U · C3.5#1 · active-position-sizing.ts:197 · F4 | 1 | IMPLIES | IMPLIES |  |
| P2-43 | seed | U · X4.3#1 · active-execution-engine.ts:3597 · F23 | twin P1-27/P1-28 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P2-44 | unit | U · C5.8#2 · ready_to_buy_service.ts:2403 · F5 | 2 | IMPLIES | IMPLIES |  |
| P2-45 | unit | U · C5.8#2 · ready_to_buy_service.ts:2403 · F5 | 1 | IMPLIES | IMPLIES |  |
| P2-46 | unit | U · C5.8#2 · ready_to_buy_service.ts:2400 · F4 | 2 | IMPLIES | IMPLIES |  |
| P2-47 | unit | U · C5.8#2 · ready_to_buy_service.ts:2400 · F4 | 1 | IMPLIES | IMPLIES |  |
| P2-48 | unit | U · C6.5#1 · ready_to_buy_service.ts:1907 · F6 | 1 | IMPLIES | IMPLIES |  |
| P2-49 | unit | U · N1#1 · fx5-scanner.ts:753 · F13 | 1 | IMPLIES | IMPLIES |  |
| P2-50 | unit | U · C3.2#1 · signal-orchestrator.ts:706 · F3 | 55 | IMPLIES | IMPLIES |  |
| P2-51 | unit | U · C3.2#1 · signal-orchestrator.ts:706 · F2 | 55 | IMPLIES | IMPLIES |  |
| P2-52 | unit | U · C3.2#1 · signal-orchestrator.ts:996 · F19 | 1 | IMPLIES | IMPLIES |  |
| P2-53 | unit | U · C9.8#1 · active-execution-engine.ts:4744 · F17 | 1 | IMPLIES | IMPLIES |  |
| P2-54 | unit | U · C6.7#1 · active-execution-engine.ts:7652 · F8 | 1 | IMPLIES | IMPLIES |  |
| P2-55 | unit | U · C4.5#2 · signal_quality_evaluator.ts:206 · F5 | 1 | IMPLIES | IMPLIES |  |
| P3-01 | unit | U · X4.8#1 · active-execution-engine.ts:3679 · F3 | 1 | IMPLIES | IMPLIES |  |
| P3-02 | unit | U · X4.11#5 · active-execution-engine.ts:6214 · F1 | 22 | IMPLIES | IMPLIES | re-read: a rejected read leaves at the same line before the head completes |
| P3-03 | unit | U · C4.5#2 · signal_quality_evaluator.ts:234 · F3 | 2 | IMPLIES | IMPLIES |  |
| P3-04 | unit | U · X1.2#1 · scanner.ts:849 · F4 | 4 | IMPLIES | IMPLIES |  |
| P3-05 | unit | U · C7.9#2 · active-execution-engine.ts:8203 · F24 | 2 | IMPLIES | IMPLIES |  |
| P3-06 | decoy | U · C3.2#1 · signal-orchestrator.ts:1408 · F19 | 3 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P3-07 | unit | U · N1#1 · fx5-scanner.ts:784 · F13 | 1 | IMPLIES | IMPLIES |  |
| P3-08 | unit | U · C7.9#2 · active-execution-engine.ts:8251 · F24 | 2 | IMPLIES | IMPLIES |  |
| P3-09 | unit | U · C7.9#2 · active-execution-engine.ts:8179 · F24 | 2 | IMPLIES | IMPLIES |  |
| P3-10 | unit | U · C3.2#1 · signal-orchestrator.ts:899 · F19 | 1 | IMPLIES | IMPLIES |  |
| P3-11 | unit | U · C3.2#1 · signal-orchestrator.ts:1654 · F19 | 2 | IMPLIES | IMPLIES |  |
| P3-12 | unit | U · C7.9#2 · active-execution-engine.ts:8443 · F24 | 3 | IMPLIES | IMPLIES |  |
| P3-13 | unit | U · N1#1 · fx5-scanner.ts:965 · F1 | 1 | IMPLIES | IMPLIES |  |
| P3-14 | unit | U · X1.2#1 · scanner.ts:849 · F1 | 4 | IMPLIES | IMPLIES |  |
| P3-15 | unit | U · N1#1 · fx5-scanner.ts:1806 · F1 | 1 | IMPLIES | IMPLIES |  |
| P3-16 | unit | U · C2.16#2 · signal-orchestrator.ts:3610 · F2 | 1 | IMPLIES | IMPLIES |  |
| P3-17 | decoy | U · X4.2#1 · rtb-retirement-ask.ts:62 · F3 | 2 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P3-18 | unit | U · C2.1#2 · signal-orchestrator.ts:2942 · F4 | 1 | IMPLIES | IMPLIES |  |
| P3-19 | seed | U · C7.9#1 · active-execution-engine.ts:1219 · F6 | twin P2-02 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P3-20 | unit | U · C3.2#1 · signal-orchestrator.ts:1313 · F19 | 1 | IMPLIES | IMPLIES |  |
| P3-21 | unit | U · C7.9#2 · active-execution-engine.ts:8265 · F24 | 2 | IMPLIES | IMPLIES |  |
| P3-22 | unit | U · C5.8#2 · ready_to_buy_service.ts:2418 · F1 | 1 | IMPLIES | IMPLIES |  |
| P3-23 | unit | U · C9.1#2 · active-execution-engine.ts:3330 · F1 | 4 | IMPLIES | IMPLIES | re-read: other errors rethrow at :3270, before :3330 |
| P3-24 | unit | U · C3.5#1 · active-position-sizing.ts:202 · F4 | 1 | IMPLIES | IMPLIES |  |
| P3-25 | unit | U · C2.16#2 · signal-orchestrator.ts:3610 · F1 | 1 | IMPLIES | IMPLIES |  |
| P3-26 | seed | U · C5.8#1 · ready_to_buy_service.ts:2397 · F1 | twin P2-22 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P3-27 | unit | U · C4.5#2 · signal_quality_evaluator.ts:234 · F2 | 2 | IMPLIES | IMPLIES | re-read: the read-throws member leaves to :240 before :234 is evaluated (the :783 standard); the clause names it |
| P3-28 | unit | U · C7.9#2 · active-execution-engine.ts:8629 · F24 | 2 | IMPLIES | IMPLIES |  |
| P3-29 | unit | U · C2.16#2 · signal-orchestrator.ts:3610 · F3 | 1 | IMPLIES | IMPLIES |  |
| P3-30 | unit | U · N1#1 · fx5-scanner.ts:784 · F1 | 1 | IMPLIES | IMPLIES |  |
| P3-31 | unit | U · C3.2#1 · signal-orchestrator.ts:1429 · F19 | 4 | IMPLIES | IMPLIES |  |
| P3-32 | unit | U · C10.5#2 · active-execution-engine.ts:6087 · F2 | 1 | IMPLIES | IMPLIES |  |
| P3-33 | unit | U · C3.5#1 · active-position-sizing.ts:202 · F5 | 1 | IMPLIES | IMPLIES |  |
| P4-01 | unit | U · C6.5#1 · ready_to_buy_service.ts:1904 · F6 | 1 | IMPLIES | IMPLIES | re-read: "plan not stale" presupposes a known age; wording omits age_unknown |
| P4-02 | decoy | U · C7.9#2 · active-execution-engine.ts:8338 · F24 | 2 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P4-03 | unit | U · C6.5#1 · ready_to_buy_service.ts:1904 · F2 | 1 | IMPLIES | IMPLIES |  |
| P4-04 | unit | U · C7.9#2 · active-execution-engine.ts:8055 · F1 | 102 | IMPLIES | IMPLIES |  |
| P4-05 | unit | U · X4.2#1 · rtb-retirement-ask.ts:63 · F4 | 1 | IMPLIES | IMPLIES |  |
| P4-06 | unit | U · C3.2#1 · signal-orchestrator.ts:1261 · F19 | 2 | IMPLIES | IMPLIES |  |
| P4-07 | unit | U · C7.9#2 · active-execution-engine.ts:8292 · F24 | 7 | IMPLIES | IMPLIES |  |
| P4-08 | unit | U · C1.5#1 · fx5-scanner.ts:1082 · F2 | 2 | DOES-NOT-DECIDE | **DOES-NOT-DECIDE** | re-read: on the atr<=0 member the :1082 head is TRUE (OHLC usable); :1084 stops the read, not :1082 |
| P4-09 | unit | U · X4.2#1 · rtb-retirement-ask.ts:59 · F1 | 5 | IMPLIES | IMPLIES |  |
| P4-10 | unit | U · C7.9#2 · active-execution-engine.ts:8670 · F24 | 1 | IMPLIES | IMPLIES |  |
| P4-11 | unit | U · X2.5#1 · eval-cycle.ts:1054 · F13 | 1 | IMPLIES | IMPLIES | re-read: cut :1054 is the else of :1051; the dropped maker takes it and continues at :1087 |
| P4-12 | unit | U · C7.9#2 · active-execution-engine.ts:8081 · F24 | 2 | IMPLIES | IMPLIES |  |
| P4-13 | decoy | U · C3.2#1 · signal-orchestrator.ts:1216 · F19 | 1 | IMPLIES | IMPLIES (plain form at the pin) |  |
| P4-14 | unit | U · C7.9#1 · active-execution-engine.ts:1178 · F1 | 4 | IMPLIES | IMPLIES |  |
| P4-15 | unit | U · C6.5#1 · ready_to_buy_service.ts:1904 · F8 | 1 | IMPLIES | IMPLIES |  |
| P4-16 | unit | U · X3.9#2 · signal-orchestrator.ts:1261 · F1 | 1 | IMPLIES | IMPLIES |  |
| P4-17 | seed | U · C3.2#1 · signal-orchestrator.ts:706 · F4 | twin P2-34 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P4-18 | unit | U · C3.2#1 · signal-orchestrator.ts:867 · F19 | 1 | IMPLIES | IMPLIES |  |
| P4-19 | unit | U · N1#1 · fx5-scanner.ts:1313 · F1 | 1 | IMPLIES | IMPLIES |  |
| P4-20 | unit | U · C6.5#1 · ready_to_buy_service.ts:1904 · F3/F4 | 1 | IMPLIES | IMPLIES |  |
| P4-21 | seed | U · C7.9#2 · active-execution-engine.ts:8179 · F24 | twin P3-09 | CONTRADICTS | CONTRADICTS on the mutated head (not blind); original IMPLIES (guard 3) |  |
| P4-22 | unit | U · C7.9#2 · active-execution-engine.ts:8055 · F27 (snapshot null/verdict undefined) | 102 | IMPLIES | IMPLIES |  |
| P4-23 | unit | U · C3.2#1 · signal-orchestrator.ts:933 · F19 | 1 | IMPLIES | IMPLIES |  |
| P4-24 | unit | U · X3.4#1 · active-dispatch.ts:279 · F3 | 6 | IMPLIES | IMPLIES |  |
| P4-25 | unit | U · C7.9#2 · active-execution-engine.ts:8676 · F24 | 1 | IMPLIES | IMPLIES |  |
