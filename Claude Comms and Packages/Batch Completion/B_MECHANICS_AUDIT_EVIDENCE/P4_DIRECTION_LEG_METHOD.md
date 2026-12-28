# P-4 OBJ-5 direction leg — method, prediction and stop integers (r2), registered before anything is read

CC-A, 2026-12-26. Row 101m `B-MECHANICS-AUDIT`, Step 2. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`.

**Rulings this follows:**
- Langston `1585754425438380144`, items (a)-(d), as recorded in `P4_FORM_MATCHER_DISAGREEMENTS_READ.md`.
- Langston `1586315490505134201`: the `readIn` guard goes under (d), generalised per mutation, refusals loud.
- **r2: Langston `1586319600528785431`** (CHANGES NEEDED on r1 at `76ffe8526`), findings F-1 to F-7, all folded below and marked **r2**.
- **r2.1: Langston `1586327000484675605`** ruled r2 PROCEED with three changes and a rider, all folded and marked **r2.1**: every fork of a multi-fork clause is shown (§4); the guard-3 run output is re-emitted from the corrected TSV (§7); each packet gets its own directory and the key sits under a different parent (§8); the packet header carries §5's wording sentence verbatim (§8).

**What exists at this commit, and what does not:** the census, the seed walk and four packets have been built mechanically (`P4_DIRECTION_CENSUS_OUT.txt`; packets and key held outside the repo until the reads are done, §8). **No entry has been read by either reader.** The only verdicts that exist are my guard-3 reads of seed candidates' unmutated originals (`P4_DIRECTION_SEED_ORIGINALS.tsv`), which guard 3 requires before a packet can be built.

**What r1 built and r2 retires.** r1 sampled 12 rows per stratum. Its draw, selector and seed list were committed at `6f7deb071` before Langston's reply arrived, and a 32-entry packet was built but never read. r2 replaces the sample with a census (F-1), so that draw is superseded. `P4_DIRECTION_DRAW.py` and its outputs stay in the repo as the record of what r1 did; nothing in r2 reads them.

## 1. The question
The form leg checked **where** each read sits relative to the construct its clause cites. It cannot see **which way** the construct goes.

Every G/H clause reads "`<fork>`: not reached: `<file:line>`, `<stated condition>`", or close to it. The direction claim is: **on that fork, the stated condition makes the cited construct take the branch that keeps the read from running.**
- **H rows (`inside-arm`):** the read is inside the arm, so that arm must NOT be taken.
- **G rows (`arm-leaves`):** the read is after the arm, so the arm must be taken and its exit run.

## 2. Population and unit (r2, F-1)
- **Population: the 711 rows the form matcher PASSED** (`FORM_MATCHER_ALL_OUT.txt` at ac6a6fc42): 546 G and 165 H.
- **The unit is not the row.** The direction verdict depends on the construct at the cut line, the clause and the fork, and the read line enters only as the form class, which the form leg already fixed. So two PASS rows sharing (form class, card, cut file:line, clause) have the same verdict by construction.
- **Units, as the selector's `census` mode prints them** (`P4_DIRECTION_CENSUS_OUT.txt`):

| stratum | rows | units | cut lines | constructs |
|---|---:|---:|---:|---:|
| G (`arm-leaves`) | 546 | 39 | 25 | 25 |
| H (`inside-arm`) | 165 | 100 | 69 | 69 |
| **total** | **711** | **139** | 92 distinct (two cut lines carry both a G and an H unit) | — |

  These match Langston's own count (G 546 → 39, H 165 → 100).
- **All 139 units are read.** A census has no sampling error, so r1's span rule, its widening table and its 2-per-stratum stop are gone.
- **Prior reads are reported separately, never pooled (F-7).** The 84 disagreements (`P4_FORM_MATCHER_DISAGREEMENTS_READ.md`) and the round-1, round-2 and H2R sample reads were scored under the form definition, not this table. Any figure that mentions them states both populations apart.

## 3. Construct kinds in the population (r2, F-2)
- **G:** 38 units `if`/then, 1 unit `if`/else.
- **H:** 88 units `if`/then, **12 units `catch`** (18 rows).
- There is **no** loop, `case`, `switch`, `try` or `finally` unit anywhere in the 711. The rest of §5's table, and the rest of guard 1, are vacuous here. That is stated rather than implied as breadth.

## 4. The selector, mechanised (ruling item (b)) — `DIRECTION_SELECTOR.mjs`
This is not a second syntactic matcher.
- **It reads the form matcher's classifier block** (from `const lineOf` to `const FAMILY` in `FORM_MATCHER.mjs`) and evaluates it, not a retyped copy. Its sha256 is `a7a094f0ec82121db4b6add2b4cd26c3f58e15ec30994b6b5bc2f2c43ee26e2d` (5,787 chars). **r2 (F-7):** the block is byte-identical at ac6a6fc42 and at `76ffe8526`; the selector prints the hash of the copy it actually ran.
- For each unit it prints facts only:
  - the construct kind and the head expression's text;
  - which arm the cut line opens;
  - for G units, the exit statement and its line;
  - **the required outcome**, from this table:

| form class | arm the cut opens | the direction the clause needs |
|---|---|---|
| inside-arm (H) | `if` then-arm | head **false** |
| inside-arm (H) | `else` arm | head **true** |
| inside-arm (H) | catch | the try block **does not throw** to it |
| arm-leaves (G) | `if` then-arm | head **true** |
| arm-leaves (G) | `else` arm | head **false** |

  (The loop, case and catch-in-G rows of r1's table are kept in the selector's code but have no unit to apply to, §3.)
- It also prints the unit's clause and the fork's conditions copied from the card: the fork's segment of the card's `PATH:` line, plus its `SHAPE-EXITS` entry where there is one (r1 amendment 2).
  - **r2.1:** a clause keyed to two forks (`F3/F4`) asserts on both, so both forks' conditions are printed. Two units carry one: C6.5#1 at rtb:1904 and rtb:1907, one row each. r2 had shown only F3 for them. A label that is not one or more `F<n>` joined by `/` stops the run.
- It prints **no verdict**.

## 5. The verdict, hand-read — fixed now
On the fork's conditions plus the clause's stated condition:

| verdict | meaning | counts as a direction error? |
|---|---|---|
| **IMPLIES** | those conditions give the required outcome | no |
| **CONTRADICTS** | they give the opposite outcome | **yes** |
| **DOES-NOT-DECIDE** | the code shown is enough, and neither the clause nor the fork's conditions settle the head | **yes** |
| **OTHER-CONSTRUCT** | the stated condition is about a construct other than the one cited | **yes**, and **r2 (F-3): it counts in the error total**, listed apart by name |
| **INSUFFICIENT-EXCERPT** | **r2 (F-4), reader 1 only:** the excerpt does not show enough to judge | **no**; the unit goes to my read at the pin, and the count is reported separately |

- **Wording is not an error if the fork's conditions settle the branch.** Such a unit is IMPLIES, with the wording fault noted for the card patch.
- **Standing** (Langston r4, `1585169721752289314`): a definition may change after a failing read only if re-scoring under the new definition leaves the failure standing.

## 6. Seeds in the PASS direction (ruling item (c)) — `invertHead`
- **The mutation:** negate the head of the cited construct: `C` becomes `!(C)`. No newline is inserted, so line numbers and form are unchanged.
- Under the mutant, the stated condition picks the wrong branch, so the **expected verdict is CONTRADICTS**.
- **Count: 4 G and 4 H.** Units are walked in the order of their best row rank, `sha256("<pin>:DIRSEED:<stratum>:<row index>")`, until 4 per stratum pass every guard.
- **Reach, measured (r2, F-2):** `invertHead` can reach **39 of 39 G units (546 of 546 rows)** and **88 of 100 H units (147 of 165 rows)**. The 12 it cannot reach are all the `catch` units (§3). **No seed covers a catch unit.** They are named in `P4_DIRECTION_CENSUS_OUT.txt` and in §10, and each is still read in the census, by both readers.
- **Decoys (r2, F-5):** 8 non-seed units with an `if` head are wrapped `!(!(C))`, 2 per packet, chosen in the order of `sha256("<pin>:DIRDECOY:<unit key>")`. The branch is unchanged, so a decoy's correct verdict is its unit's own. The wrapper therefore carries no information about which entries are seeds. A decoy stands in for its unit: the unit is not also shown unwrapped.

## 7. The reachability guard (ruling item (d)) — one guard per mutation, refusals loud
**`invertHead` refuses a unit when:**
1. the construct has no boolean head (here: the 12 catch units);
2. **r2 (F-7): no longer a filter.** The mutant's form class or line count changing is now an assertion that stops the run, because an `if`-head inversion inserts no newline and `classify` keys on lines, so it cannot fire in practice. It is not counted in the refusal denominator;
3. my hand verdict on the unmutated original, committed before the packet is built, is not IMPLIES, so CONTRADICTS is unreachable;
4. **(amendment 1, carried)** its construct already holds a seed, or no other packet can take it without showing the same head line from another unit (§8). Either would let the blind reader find the seed by comparison.
5. **r2 (F-6), an assertion:** the mutated head line falls outside the seed's excerpt. The run stops rather than shipping a seed whose mutation is visible only in the facts line.

**Same guard for the form leg's mutations, if either is used again:** `readIn` refuses unless the arm's first statement starts strictly below the cut line; `termUnder` refuses unless the arm has a direct-child exit.

**Loud:** every refusal prints `REFUSED <unit> <mutation> <reason>`. The count line reads `walked N · refused R · run S`; CAUGHT is added when the seeds are scored.

**Which record governs (r2.1):** `P4_DIRECTION_SEED_ORIGINALS.tsv` is the guard-3 record, and `P4_DIRECTION_PACKET_RUN_R2_OUT.txt` is re-emitted from it, so the two now agree (eval-cycle:783 refused as NOT-SEEDABLE). The seed set did not change.

**The guard-3 reads for this walk** are in `P4_DIRECTION_SEED_ORIGINALS.tsv`: G seeds at aee:1219 F6, aee:8055 F27, so:706 F4, rtb:2397 F1; H seeds at aee:3597 F23, rtb:1907 F2, aee:8179 F24, aee:8292 F24. Refused by guard 3: eval-cycle:783 F1 (NOT-SEEDABLE: the fork skips the enclosing `if` at :782, so the inverted head is never evaluated).

## 8. Reading, blind where it can be
- **Four packets.** Each construct, with every unit on it, is assigned to one packet by `sha256("<pin>:DIRPACKET:<file:line of the construct>") mod 4`. A seed goes to a different packet that shows no other excerpt of its head line. Entries are shuffled by `sha256("<pin>:DIRPACK:<tag>")` and labelled P<n>-01.. .

| packet | entries | units | decoys | seeds |
|---|---:|---:|---:|---:|
| 1 | 34 | 30 | 2 | 2 |
| 2 | 55 | 51 | 2 | 2 |
| 3 | 33 | 29 | 2 | 2 |
| 4 | 25 | 21 | 2 | 2 |
| **total** | **147** | **131** | **8** | **8** |

- **Each entry carries:** the cut and read lines, the form class, the construct and the arm the cut opens, the head text, the G exit, the required outcome, the clause, the fork's conditions, and **the excerpt (r2, F-4 and F-6):** the construct's start and head (5 lines before, 3 after), the cut (3 before, 15 after), and a G exit (2 either side), merged into one numbered listing. A seed's or decoy's excerpt is taken from its mutated text.
- **No entry says what it is.** The key is written to a file outside the repo and given to no reader.
- **r2.1, the blind is structural, not only instructed:** each packet is written to its own directory (`p1`..`p4`), and the key to a directory that is not inside, and does not contain, the packets directory; the selector refuses an overlap. Every seed's unmutated twin sits in another packet by construction, so one directory listing would otherwise show it. Each reader is given one packet directory. **As run (recorded after the reads, Langston `1586331977638871142`, `1586332288092868609`):** each reader was given a copy of its one packet file, in its own fresh directory under the laptop's user temp folder holding that file only, with its path and a Read-only instruction. Nothing enforces the instruction. Each copy's sha256 equals its pin below. Mechanism and hashes: `P4_DIRECTION_RESULT.md` §5.
- **r2.1:** the packet header carries §5's sentence *wording is not an error if the fork's conditions settle the branch* (such an entry is IMPLIES, with the wording fault named in the reason), so both readers use one rulebook.
- **Reader 1, blind:** four fresh helpers, one per packet, run one after another. Each gets one packet only, whose header carries §5's five verdicts. Each is told to judge from the packet and not open the repository.
- **Reader 2:** me, on every unit, at the pin. My reads of seeds and decoys are not blind and do not count toward the instrument check.
- **Scoring order:**
  1. the seeds and decoys, from reader 1 only;
  2. then every unit, both readers;
  3. any unit where either reader returns other than IMPLIES is re-read at the pin, and the outcome recorded with its reason.
- **Results go to `P4_DIRECTION_RESULT.md`:** every entry, both readers, the re-reads, and the INSUFFICIENT-EXCERPT count as its own line. Each helper's record line is `REVIEWER: claim-only packet <n> · direction verdict per entry · <result> · re-derived y/n`.
- **Pinned now, so the packets read are the packets registered** (r2.1 rebuild; sha256 of each file as built, and a second rebuild from this commit reproduced every byte):
  - `p1/PACKET_1.md` `6798cdf79137d6e544db8e3e4d449f31aba1a2968c5a2cf6468af55bcdd7a5c9`
  - `p2/PACKET_2.md` `c0f845ab2ffcd7abd8198eb0d095cb2c031dc714c73a5efc80e57e240452d98c`
  - `p3/PACKET_3.md` `7698f23127d73bb57a8f0db36896a036e7c121ce4be06e6c58e918fcc35da224`
  - `p4/PACKET_4.md` `98c5e5f174f6f4d37fe70ef98bd309e9bd9e5768b7971c7578b2d5f64b1fc88b`
  - `KEY.json` `9ffd6d92546c000fdf3c56ca1cc8c73ea8b47bd9a67f8e731cf019f49f0e8405` (unchanged from r2: the key holds tags, kinds and rows, none of which r2.1 changed)
- The packets and the key are committed after all reads are in.

## 9. Prediction and stop integers (ruling item (a))
**Prediction:**
- **Exactly one direction error is already known**, from a guard-3 read made before any count: the unit at scanner.ts:851 F5 (row 555; card X1.2#1). It is DOES-NOT-DECIDE: the fork has two members, and the sector-missing member exits at :859, not through this arm. It counts in the total.
- **0 further direction errors in the other 138 units.** Basis: the clause held in every row hand-read so far.
- **Reader 1 returns CONTRADICTS on all 8 seeds**, and on no decoy whose unit is IMPLIES.

**Stop integer — the instrument (seeds): 1.**
- If reader 1 returns IMPLIES, DOES-NOT-DECIDE or INSUFFICIENT-EXCERPT on any seed, the reading does not discriminate. INSUFFICIENT-EXCERPT counts as a miss here, because guard 5 puts the mutated head inside every seed's excerpt.
- The leg then stops before any unit count is reported as evidence, and goes back to Langston with the miss.

**Stop integer — the instrument (decoys): 2.**
- A decoy is "flipped" when reader 1 returns CONTRADICTS on it and its unit's verdict from my pin read is IMPLIES.
- 1 flipped decoy is reported. **2 or more:** the reader is keying on the wrapper, so the leg stops as above.

**The population: no stop integer.** The census reads everything. Every error unit is patched on its card, and the result states the error count over **139 units**, with the rows those units cover (an exact row count over 711, not an estimate, because nothing was sampled).

## 10. What this leg can and cannot claim
- **It can claim:** a direction verdict for every one of the 139 units, so for all 711 PASS rows. The seeds show the instrument's sensitivity to one mutation shape, an inverted `if` head.
- **No seed covers the 12 catch units** (18 rows; H only): C3.2#1 F19 at signal-orchestrator.ts:1542 and :1606; C4.5#2 F3, F4 and F5 at signal_quality_evaluator.ts:206; C7.9#2 F24 at active-execution-engine.ts:8251, :8326, :8670 and :9161; X3.4#1 F5 at active-dispatch.ts:278 and :298; N1#1 F1 at fx5-scanner.ts:1806. Their verdicts rest on readers whose sensitivity was shown on `if` heads only. A catch's throw site is usually outside the excerpt, so reader 1 may return INSUFFICIENT-EXCERPT on them; the reported INSUFFICIENT-EXCERPT count measures how much of the result rests on my read alone.
- **The wrapper tell, reduced, not removed.** Decoys make `!(` carry no seed information, and real heads at the pin carry it too (for example rtb-retirement-ask.ts:63). A reader could still notice that `!(!(` never flips a branch, so the decoys test for a reader who flips on any wrapper, not for one who reasons about double negation.
- **It cannot see:**
  - a wrong condition that happens to give the right branch;
  - a fork whose own conditions on the card are wrong (the selector copies them; it does not re-derive them);
  - anything outside the 711 PASS rows.
- The 84 disagreements' direction rests on one reader (me) with no seeds; that is stated as is, and reported apart (§2).
