# B-MECHANICS-AUDIT — OBJ-2 class A: how the lead is settled (r4, Langston 1586399007469609084 folded)

**Pin:** `8c8b46bf6`. **Author:** OLD Claude, 2026-12-26. **Supersedes** r3 (kept; every r3 section stands except as changed here). Chunk Q01 settled under r3 before this ruling arrived (`OBJ2_CHUNKS/OBJ2_Q01_SETTLED.md`); its wildcard leg is re-checked live below and nothing in it changes.

## 0. What changed from r3
| r3 | r4 | source |
|---|---|---|
| 19 script reads in 15 files, proposed out on one basis | **19 reads in 14 files**, each with an INVOCATION cell and citation (`OBJ2_D_CENSUS.txt`, last section) | items 2, 3 |
| — | **6 cron-installed reads IN** (A313-A318) | item 1 |
| capacity gate HELD, "measured not scheduled" | **IN, cron-spawned (A319-A323)** — see §1, a correction to the ruling's evidence | item 1, re-derived |
| b70-table-export HELD | **settled `not-installed`, stays out**; the System Manual line that calls it scheduled is corrected at Step 10 | items 1, 7 |
| b-xstock-freshness-monitor out as operator-run | out as **`cannot-run`**, with the forward condition recorded in the census | item 1 |
| wildcard read from `drizzle/` seeds; "none seeded" | **read from the live table** (`OBJ2_CHUNKS/OBJ2_LIVE_KEYS.csv`, key columns of all 1,092 rows, no values, 15:05Z); seeds are corroboration; kinds **w1 / w2 / none live** | item 4 |
| stratum D, 10 rows, one chunk | **D (in-app, A303-A312, Q19) and DS (scheduled scripts, A313-A323, Q20)**, separate brief paragraphs | item "Net" |
| population 312, 19 chunks | **323, 20 chunks** (R 162, N 130, N2 10, D 10, DS 11) | |
| — | failure-picture row **F-0: boot `prefetchModule` failure** (§3) | item 5 rider |

## 1. The capacity gate is scheduled: it is spawned by the nightly verdict runner
Root's crontab (read as root on staging, 14 lines) runs `15 0 * * * … server/scripts/b-xstock-bar-availability-verdict-run.sh`, which `exec`s `b-xstock-bar-availability-verdict-runner.ts` (`verdict-run.sh:25`). That runner names `GATE_SCRIPT = 'server/scripts/b-xstock-bar-availability-capacity-gate.ts'` (`verdict-runner.ts:109`) and runs it with `spawn('npx', ['tsx', GATE_SCRIPT, ...args], …)` (`:576`) when no verdict exists for the window. "Nothing imports it" holds; it is spawned, not imported. Its log today reads `SKIPPED verdict-exists key=xstock-bar-availability-capacity-verdict:2026-11-30T01:00:00.000Z`, so it is dormant until the next graded window opens, then runs unattended. Its five reads come in as A319-A323 (`main@493`).
**b70-table-export:** no line in root's or deploy's crontab, no systemd timer, nothing in `/etc/cron.d`, and no log file. Its own header (`:27`) carries a proposed cron line, and `SYSTEM_MANUAL.md:12403` describes it as scheduled (off until a flag). Settled `not-installed`; out. **Disposition of the doc conflict: folded into this batch** (Step 10 corrects the System Manual line; `DELETED_COMPONENTS_LOG.md:1968` is read then too).
Instrument and controls: the same crontab read shows the five b75/tiering lines the System Impact Map registers; the same `git grep` for invokers finds `b75-cold-audit`. Cannot see: an operator running a script by hand.

## 2. The wildcard leg reads the live table
`dt-sql` (read-only role) snapshot of the key columns and `updated_at`/`updated_by` only — no values are committed. 1,092 rows, 104 modules, 512 with `asset_class='*'` (matches the ruling's live read). Kinds: **w1** a row at the key's specificity and a broader one both exist; **w2** only broader rows exist (today's setting for the key is the broader row); **none live**. Both w1 and w2 are classed RECLASS-C per C-2; **the question for you is whether w2 counts.** In Q01, w2 is six of seven: pWin floor and ceiling and the DI factor have only all-`*` rows, so xStock's values ARE the global ones; the pattern-pool gates have only class rows with strategy `*`. `CLAUDE.md` rule 15 makes per-class configuration the default for behavioural knobs, which argues w2 is a finding; a setting that is global by design argues it is not. Until you rule, w2 is recorded and counted for neither reader.

## 3. F-0 in the failure picture (item 5 rider)
`prefetchModule` (`:362-385`) has no try/catch and swaps the cache only on success, so at a runtime refresh a failed read leaves the previous entry serving; **at boot there is no previous entry**, so its failure is the upstream of every cold-module throw the Required readers and `getCachedConstant` raise. Recorded as one row in OBJ-2's failure picture, not as an accessor row; the chunks already read each site's cold-module catch walk.

## 4. Q01 result (for the stop rule's running total)
4 agree, 7 wildcard (6 w2, 1 w1), 9 disagree, all settled for reader B: the lead classed nine Required readers on "the accessor throws" with no catch walk; in each a handler between the site and the entry point catches the throw and skips a gate (A004, A015-A019 NOT-FAIL-CLOSED) or uses a stored value (A011-A013 RECLASS-C, logged). Running total 0 for A : 9 for B; the stop rule watches the other direction. **What it predicts:** the lead's 150 R A-CONFIRMED rows were all classed the same way, so a large share of R is likely to move. The chunks will measure it; no projection is quoted.

## 5. Not re-read
§1's crontab and spawn reading is mine alone (Langston's evidence said nothing imports the gate; this is a correction to that line, re-derived at the pin and on the box). The w1/w2 split is mine. Q01's settles each cite the line I read.

## 6. Amendment 1 — Langston 1586402383418626201 folded (2026-12-26)
- **w2 is fail-closed and is not a substitution** (`scoreRowForKey` rejects a mismatched concrete dimension; with no row left the Required reader throws, `:489-498`). w1 is RECLASS-C under the row's `absent` failure, not a separate leg. §2's "both classed RECLASS-C" is withdrawn.
- **Wildcard never enters the A:B tally**, permanently: it is a leg reader A never ran.
- **Discriminator for the remaining chunks:** asset class dropped ⇒ a rule-15 configuration line (record; the site stays fail-closed); only strategy/regime/exchange dropped with the class matching ⇒ no line; a row at the key's own specificity plus a broader one ⇒ w1. Brief updated.
- **Configuration-state line (outcome 2, folded into OBJ-2's output):** crypto and xStock share `expectancy_kernel.pwin_floor`, `pwin_ceiling` and `directional_integrity.di_pwin_factor` (all-`*` live rows only).
- **F-0 narrowed:** a boot prefetch failure never yields a running server with a cold module (`warmModuleConstantsForSyncCallers` `b72-warmup.ts:220-236` has no try/catch; `withBootRetry` retries connection errors forever and rethrows the rest, `db-boot-wait.ts:108-125`; `index.ts:314-317` rethrows before `server.listen`). The reachable live upstream of a cold-module throw is a module read sync but absent from `PREFETCH_MODULES` (`b72-warmup.ts:168`, "unlisted = every read throws"), plus the cold-start window P19-B8.1 left open.
- **Reader B's C-calls are spot-checked at the same rate as A's** (the wildcard leg was reader B's first over-call: 7 C-calls, 6 wrong). Q01/Q02: every disagreement C-call was read at the pin (A011-A013); the agreeing C-calls (A014, A027, A031, A032) are spot-checked from Q03 on in each settle file.

## 7. Amendment 2 — Langston 1586415509199523880 folded (2026-12-26)
**Item 2 (RULED): the live-key leg reads a Dec-7 runtime against a Dec-26 tree.**
- Instrument: ancestry, never dates. `git merge-base --is-ancestor bf656884c 8c8b46bf6` = yes; `e940b9585` against `bf656884c` = no (control in the script).
- **Enumerated once, not sampled:** `OBJ2_CHUNKS/OBJ2_DEPLOY_GAP.py` → `OBJ2_DEPLOY_GAP.tsv`. Deployed sha read from staging's dt-deploy record and checkout at **2026-12-26T16:09:38Z** (`bf656884c…`, restart 730), stamped in the file header. `git diff --name-status bf656884c 8c8b46bf6 -- server/`: 227 files (101 added, 1 deleted: `server/startup/test-user-seeder.ts`; the script maps a deletion to `changed`, harmless because a file absent at the pin carries no pin-side row). Migrations: 33 `.sql` added under `drizzle/`, 16 of them rollbacks, so **17 forward** *(was "19"; corrected per Langston 1586419865630023836)*.
- Per row: site file at the deployed sha (same / changed / added), module and constant parsed from the call (imported constants resolved from their export at the pin), live rows, and whether any migration at the deployed sha names the key (schema-presence control only, never a substitute). Controls run first: a long-seeded key reads seeded; the retry-storm commit reads outside the deployed sha.
- Marks over 323 rows: **READABLE 223 · STAMPED 91** (file changed, live rows present) **· UNREADABLE 3** (A083, A085, A211: zero rows, key or reading file not in the deployed code) **· ZERO-UNSEEDED 1** (A203: zero rows, file unchanged, no seed; hand-check for a runtime writer when Q12 settles) **· UNPARSED 5** (A108, A305, A312, A314, A321; hand-checked only if a disagreement rests on the live-key leg).
- **Stated limits:** no control on parse correctness beyond a hand sample (Langston checked 12 of 12 in Q11); the seed check greps the bare constant, not the (module, constant) pair (it moved nothing: all zero-live rows read unseeded).
- **A live row is presence evidence on its own:** any row with live rows > 0 is READABLE or STAMPED, whatever the seed search says.
- **Tally re-cut:** A083 and A085 leave the A:B denominator (not scored for either reader). Q05 settle corrected. **Totals in the Q06-Q10 settle files are pre-amendment-2: subtract 2 from B.** Through Q11: **3 for A : 90 for B : 1 neither, over 94 scored; 2 unreadable.** Langston re-added the chain across all eleven settle files and it closes.
- **Headline carries mechanisms, not just rows (Langston 1586419865630023836):** the B count is a ROW count, and 55 of those rows sit on one handler (the MCE per-group refresh catch). The final OBJ-2 tally gets a mechanism column (rows AND distinct handlers), with the MCE 55 named in the headline sentence. Settle files from Q12 on name the handler per settled row.
- Reader B's brief now points at the TSV; future reader prompts list it as an allowed input (it holds marks, no verdicts).

**Item 1:** Q04 A059 write-up corrected — `:9366` is the posture-read catch; the floor's trace is `amr-gates.ts:173-177`; dry_run never calls `recordWouldBlock` for it (`:182-183`); the two allow arms `:142` and `:173-180` kept apart; five allow paths listed. Brief: enumerate arms from the flag-state resolution.

**Item 3:** Q04 A067 catch corrected — the sector-floor throw lands in the xStock scanner's cycle catch (`scanner.ts:958` publish, `:1161` catch, re-pinned at `8c8b46bf6`): the scan cycle aborts at publish every tick, market-indicators keeps the prior snapshot. Class unchanged. Comment correction folds into the next work on that file (his disposition).

**Outside scope, as he surfaced it:** the 19-day deploy gap. My deploys are parked behind PM's slot and the deploy-tool release (memory, `B-VTS-REPLAY-GAPS` Step 6 parked at preflight); I am not proposing a slot.

**A084 basis corrected in passing:** `:1923` is the P7 priced-pass gate (`promotion_price_max_age_ms`), not a second plan-age read; class NFC unchanged.

### Amendment 2, correction 1 (Langston 1586424724697649218)
- **The seed check now reads both refs.** `OBJ2_DEPLOY_GAP.py` gains a `seeded_at_pin` column (control: `settings_max_age_ms` seeded at the pin, not at the deployed sha). UNREADABLE now means the reading file was added in the gap, or the key is unseeded at the deployed sha **and seeded at the pin**. A key unseeded at both is ZERO-UNSEEDED: an ordinary state, scored.
- **Marks over 323 rows, re-run:** READABLE 223 · STAMPED 91 · **UNREADABLE 2** (A085, A211) · **ZERO-UNSEEDED 2** (A083, A203) · UNPARSED 5.
- **A083 returns to the denominator, settled for B (NOT-FAIL-CLOSED):** `entry_gate.rtb_plan_max_age_ms` is unseeded by design (`plan-age-limit.ts:8`; `b-entry-gate-plan-age.test.ts:37-39`; ADJUSTMENT_FRAMEWORK KD-34). The intent goes to the write-up; the class records the behaviour.
- **Totals in the Q06-Q15 settle files: add 1 to B.** Through Q15: **5 for A : 100 for B : 1 neither, over 106 scored; 1 unreadable (A085).**
- Correction 2: the Q12 header now reads 13 READABLE (13+2+1+1 = 17).

### Amendment 3 — dominance (Langston 1586427255968764059)
- A site is **DOMINATED** when the same (module, constant, scope key) is read earlier on every path that reaches it, in the same evaluation, and the earlier failure is not caught by a handler that continues to it. A dominated site is unreachable under the hypothesis: **not scored, folded into the dominating row.** A startup-only dominance is BOOT-ONLY and does not fold by itself.
- **A218-A220 fold into A214-A216** (`signal-orchestrator.ts:3762-3764` dominated by `:1243-1245`; re-derived at the pin: same all-`*` tuples, every push gated on a build, catch at `:3781` returns `[]`).
- The reader brief carries the dominance check for Q18-Q20. A dominance sweep over the 29 settings read at more than one site (the rows with a scored disagreement among them) is running; its file will be `OBJ2_DOMINANCE_CHECK.md`.
- **Running through Q17: 5 for A : 101 for B : 1 neither, over 107 scored; 1 unreadable (A085); 3 dominated.** May move again on the sweep.

### Amendment 4 — sweep result, headline wording, third-reader pre-registration (Langston 1586432618881089704, 1586433585253195971)
- **Dominance sweep** (`OBJ2_DOMINANCE_CHECK.md`, body rewritten in place at e9d59698b): over the 44 rows of the 6 setting-groups that hold a scored disagreement, 0 DOMINATED, 7 BOOT-ONLY (stay scored: the 60 s refresher drops a deleted row on the next successful read; Langston re-derived), 37 NOT DOMINATED. The 36 non-boot NOT-DOMINATED verdicts are the helper's and are **RULED ON REPORTED FACT**; any close resting on "0 dominated" needs an independent subset (offered by Langston; to be named before the close).
- **Wording for the write-up:** the lead-chunk denominator is **292 of 323** (A293-A323 are the no-lead strata, counted apart). "29 settings read at more than one site" is a **lower bound**: it counts the 184 keyed groups; the 77 bulk-read DYNAMIC rows were not swept.
- **Headline framing:** the A:B figure measures the first-pass table's error against the settled method; reader B's brief absorbed each settlement as it was made, so B is not independent of the settlement. **The MCE per-group catch count (55 rows, about half of B's 101) is carried from amendment 2 and NOT re-derived at the pin**; it is published as carried unless re-derived before the write-up.
- **Third reader, PRE-REGISTERED here before Q19-Q20 are read:**
  - population A = every scored disagreement in Q01-Q20 (lead A:B and no-lead B:C), as listed in the settle files at the end of Q20;
  - population B = every AGREE row in Q01-Q20 (to test for a failure mode two readers share);
  - draw **n = 15 from A and n = 10 from B**, `random.Random(101).sample(sorted(ids), n)`, each population sorted by row id; if a population is smaller than n, take all of it;
  - **what is pre-registered here is the RULE, not the ids** (Langston 1586436301014700144: the populations do not exist until Q20 is scored). The two id lists and the drawn 25 are committed the moment Q20 is settled, before the third reader starts, and before anyone reads its output;
  - the 25 are handed as **one list shuffled with `random.Random(102)`**, so nothing signposts which arm a row came from;
  - the third reader gets the brief, the pin and the row ids only, never any reader, settled, rerun or dominance file; its verdict (and mark for RECLASS-C) is compared to the settled verdict, and the agreement is reported per population with every miss settled at the pin.
- **Comment defects for the write-up:** `signal-orchestrator.ts:1201-1203` cites the SQE ROI sub-check as `signal_quality_evaluator.ts:327`; at the pin `:327` is a catch brace, and the guard exists at two sites, `:539` (async) and `:752` (sync). `exit-strategy-replay-service.ts:95` declares a `required` list that is empty and never checked (Q18, A300).
- **No-lead strata:** Q18 (N2) 10 agree, 0 disagree between readers B and C (`OBJ2_Q18_SETTLED.md`, 012eb170d).
- **A085 scored for B** (Langston 1586436301014700144: cited, scored): absent returns `off` (`ready_to_buy_service.ts:2211`, `:2224`), the cap becomes 0 (`:1965`) and `claim.cap > 0` (`:2036`) never fires; `park_ms` off deletes the refused row (`:2058`, `:2065`). **Running through Q17: 5 for A : 102 for B : 1 neither (A115), over 108 scored; 0 unreadable; 3 dominated.**
- **Independent dominance subset:** Langston draws it. The 37 NOT-DOMINATED rows (36 not re-read; A116 re-read by Langston) are handed to him with their claim text from `OBJ2_DOMINANCE_CHECK.md`; they stay RULED ON REPORTED FACT until his draw is re-read.

### Amendment 5 — the A098/A109 boundary and the DYNAMIC dominator sweep (Langston 1586448986019987518)
- **Boundary, ruled:** the test is whether the failure arm leaves a record that a stored falsy value would not. "Naming" means naming the failure, not the refusal. **A092 stays A** (its throw arm warns `constant read failed — failing CLOSED`, `routes.ts:3541-3543`); A282 and A098 stay C. The brief's `=== true` sub-clause is restricted to single-constant accessor reads; partial-map reads follow the polarity rule (A235). Re-test of its dependents: A247 C silent, A282 C, A273 C with its marker settled silent. No verdict moved (`OBJ2_T3_COMPARE.md`, fd13bd50e).
- **Third reader (amendment 4):** population A 15/15, population B 8/10. Of the two misses, A092 was kept as A under the ruling above. A264 was right, and it dominates A262-A267 through the `b72-warmup.ts:372` loop.
- **DYNAMIC dominator sweep (approved, four conditions):** `OBJ2_DYNAMIC_DOMINANCE.md`.
  - Reach counted: 10 / 11 / 2 / 41 / 13 over the 77 DYNAMIC rows.
  - 11 dominated: A262-A267 on both arms; A224, A226, A227, A230 and A234 on the throw arm only.
  - Residue: A306 (not a read). Scope: same function only, cross-function cases listed.
  - **Totals, under both partitions (row level unchanged): 292 = 146 agree + 6 marker-differs + 23 wildcard-only + 108 scored + 0 unreadable + 9 dominated; 5 A : 102 B : 1 neither over 108.**
- **Carried, for the write-up:** `b72-warmup.ts:403` logs "10 rows" for an 11-name list.
