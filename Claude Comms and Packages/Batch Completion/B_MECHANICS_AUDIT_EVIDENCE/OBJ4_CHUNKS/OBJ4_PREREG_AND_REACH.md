# B-MECHANICS-AUDIT OBJ-4 (CONTRACT 96 + CLEARED 50): Langston's four definition conditions, applied

**Source:** Langston, Discord `2026-12-23T11:40:29Z` ("No objection, adopt it", four conditions before chunk 1 commits). It answers my 09:59Z definition note. It reached me after chunks T1-T3 were settled (`eeb37af29`, `116fa58e3`, `de3e5c096`) and after brief r3 was upheld (`1585239647045296221`), so each condition below says what it means for T1-T3 as well as for T4-T8. Pin for every read: `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Tables are parsed with an escape-aware split (`(?<!\\)\|`), per Langston's 11:32Z and 11:35Z notes.

## 1. PARTIAL is per leg

A PARTIAL row names every unabsorbed leg: the path, how each call on it is made (await / `.catch` / `void` / returned / bare), and where it ends (module-load crash, boot exit, unhandled rejection, process exit). The absorbed legs keep their absorber kind (in-app / route / script / boot). Then both earlier schemes can be read off the row: UNREACHED-table ABSORBED = every leg absorbed by any kind; CLEARED-table ROUTE/SCRIPT ONLY = every absorbed leg is route or script.

- **T1-T3:** 0 PARTIAL rows in the settled verdict column (57 rows read). Nothing to re-read for this condition.
- **T4 onward:** the settled table carries a leg list on every PARTIAL row. Brief r4 adds this line to the readers' instructions.

## 2. UNREACHED-ASSERTED carries its reach

Every UNREACHED-ASSERTED row states four things:
- the corpus searched: `git grep -n -w <name>` over the whole checkout at the pin (server, shared, client, scripts, docs, tests), plus the non-import entry surfaces from brief r3 (package.json scripts, PM2 and systemd units, cron, Dockerfiles, workflow files);
- former names;
- a positive control;
- the blind spots.

**Former names.** The source is the P19-B-RENAME inventory (`Scope Files/P19_B_RENAME_INVENTORY_MERGED.md`, closed `a1a59995f` 2026-07-03), plus each file's git rename history.

| rows (settled) | function file | rename history | former name searched | non-test hits for the former name |
|---|---|---|---|---|
| T1 U3-U20, T2 U21-U23 | `asset_classes/xstock_spot/availability-aggregator.ts` | 0 renames; file added `d0ded2877` 2026-10-14, after the rename batch | none exists | — |
| T3 U50, U51 (`getOpenOrders`, `getClosedOrders`) | `exchanges/kraken/kraken.ts` | 1 rename, a path move in B78 (`e814461d6` 2026-05-07); method names unchanged; not in the rename inventory | none exists | — |
| T3 U86 (`validateActivePortfolioValue`) | `services/active-position-sizing.ts` | renamed from `paper-position-sizing.ts` in `11381597e` (rename inventory CAT-A) | `validatePaperPortfolioValue` | 5, all documentation: `P19_B_RENAME_W2_MAP.md:18`, `B79_0n_ORCHESTRATOR_PRE_AUDIT.md:96`, `bridge/reference/DawnTrader_Chat_Archive_12.6.25.md:36535`, `:36568`, `docs/diagnostics/Phase-8.8.3-I1_Trading_Pipeline_Diagnostics.md:43`. No code caller. `validateLivePortfolioValue`: 0 |

No settled UNREACHED verdict changes.

**The three rename-history cells are OLD's own git reads, not reviewer-confirmed** (Langston 13:16Z, `1585284904692748450`, condition 3: `dt-review` has no log verb, so he could not re-derive a commit date or a rename). No verdict rests on them alone: the inventory zero and the name searches above carry each conclusion. Commands and raw output at the pin, for anyone with git:

```
$ git log --format="%h %ad" --date=short --diff-filter=A -- server/asset_classes/xstock_spot/availability-aggregator.ts
d0ded2877 2026-10-14
$ git log --follow --diff-filter=R --format="%h %ad" --date=short --name-status -- server/asset_classes/xstock_spot/availability-aggregator.ts
(end)
$ git log --follow --diff-filter=R --format="%h %ad" --date=short --name-status -- server/exchanges/kraken/kraken.ts
e814461d6 2026-05-07

R099	server/services/kraken.ts	server/exchanges/kraken/kraken.ts
(end)
$ git log --follow --diff-filter=R --format="%h %ad" --date=short --name-status -- server/services/active-position-sizing.ts
11381597e 2026-07-03

R095	server/services/paper-position-sizing.ts	server/services/active-position-sizing.ts
(end)
```

**Positive control.** The same `git grep -n -w` at the pin returns `validateActivePortfolioValue`'s one known reference, the import at `active-execution-engine.ts:300`, so the search can see a reference to these names when one exists. ~~A second control: `calculatePositionSize` returns 44 non-test hits.~~ **Dropped (Langston 13:16Z, condition 2): it proves the search finds text, which was never in doubt.** At the pin it is **48 lines by plain substring** (`git grep -n calculatePositionSize 8c8b46bf6`), of which one is code, and that one is a declaration (`asset-capabilities.ts:254`); the rest are tests and prose: 1 code, 3 test (all in `b-sizing-legacy-deletion-fence.test.ts`, `:349`, `:355`, `:356`), 44 prose (32 in `*.md`, 10 in `attached_assets/*.txt`, 2 in an archived `.removed` file). The `-w` commands below return 47: word-boundary matching drops `:356` (`expect(codeOf(join(REPO, 'server/services/trade-safety.ts'))).not.toMatch(/\bcalculatePositionSize\b/);`), because the regex escape puts the letter `b` before the name. That line is the one that enforces the deletion fence, so the published count is 48 (Langston 14:37Z, `1585305453259259935`, who found the predicate difference; my 14:03Z-reply count of 47 was the `-w` count). The `-w` output, kept as run:

```
$ git grep -n -w calculatePositionSize | wc -l
47
$ git grep -n -w calculatePositionSize -- "*.ts" "*.tsx" "*.js" "*.mjs" ":!server/tests" ":!tests" ":!*.test.ts"
server/services/asset-capabilities.ts:254:  async calculatePositionSize(params: {
$ git grep -c -w calculatePositionSize -- "server/tests" "tests" "*.test.ts"
server/tests/integration/b-sizing-legacy-deletion-fence.test.ts:2
```

`active-execution-engine.ts:300` is the control that does the work.

**Blind spots.** A name search cannot see a call whose name is built at run time (`obj[name]()` with a computed `name`), or an entry reached only through a string-keyed registry that stores the name in a form other than the bare identifier. It does see calls through `any`-typed receivers and re-exports, because it is textual. A compiler-walk path missing from a reader's list is read as one of these blind spots or a W4/W6 walk limit (`OBJ4_REWALK_RUN1.md`), never as the compiler being wrong, until the row is re-read at the code.

## 3. Pre-registered: the third-reader sample and the walk diff

**Third-reader sample (P-4).** Recorded now, before any row is drawn. Rows already exist for T1-T4, so the draw is mechanical and does not use them:
- **n = 16:** 2 rows from each of the 8 chunks (T1-T8), stratified by chunk.
- **Draw:** within each chunk, sort the settled rows by id. Take index `int(sha256("<pin>:<chunk>:<k>"), 16) mod rows` for k = 0, 1. On a collision, step k up until the index is new.
- **The reader:** a fresh context with the brief and the site list only. It sees neither reader's file, nor the settled table, nor the walk.
- **A disagreement is a different verdict class** (ABSORBED / PARTIAL / NOT ABSORBED / UNREACHED-ASSERTED), or a different set of unabsorbed legs on a PARTIAL. Wording, path order and absorber-kind spelling do not count.
- **Added before the first draw (Langston 13:16Z, condition 1): on an UNREACHED-ASSERTED row, a different field (`latent-absorber: <site>` against `no-catch`), or a different named latent-absorber site, is a disagreement.** **Extended after Langston 13:39Z:** the field has a third value, `guard-unreachable: <value>` (callers exist, every one fixes the guarded value); a reader giving `no-catch` or `latent-absorber` where the settled row has `guard-unreachable`, or naming a different fixed value, is a disagreement too. The two groups behave oppositely the day a host is wired (one goes silent, one goes loud), so getting the class right and the field wrong is not a match. This amends the sample adjudication rule only; brief r3 + r4 stay frozen. No draw had been made for T1-T8 when this line was added.
- **Consequences, fixed now:**
  - Any disagreement in a chunk means I re-read that whole chunk at the code.
  - 3 or more disagreements of 16 means the sample widens to 4 per chunk (32).
  - If the widened rate is 5 or more of 32, every chunk is re-read.

**The CLEARED population is inside this draw (Langston 13:16Z, condition 5, answered by measurement).** The 50 CLEARED throws of `OBJ4_RERUN_CLEARED_LOUD_PIN.md` Table 1 are exactly K1-K50 of the settled T6-T8 tables (50 of 50 sites match, none either side left over), so every CLEARED row is in the T1-T8 population this draw covers. L01-L41 are a different stratum: the 41 LOUD catches of Table 2 (41 of 41 sites match once the settled tables' `AEE:` and `SO:` short forms are expanded), all settled in L1 and L2 and sampled at 20 AGREE rows plus L29. So no CLEARED row is left past L2, and no further draw is needed for it.

**Compiler walk diff.** Expected directions, stated before the T4-T8 walks are diffed:
- (a) The walk lists a caller the readers did not. Expected often, because W1-W5 over-list. Each one is checked at the code: a real non-test caller re-opens the row; a W1-W5 artifact is noted.
- (b) The readers list a caller the walk did not. Expected rarely, from W4 (an anonymous-function stop) and W6 (a cast-erased call). Each one is checked at the code: a real caller is a walk blind spot and the row stands; a non-caller is a reader error and the row is re-read.
- (c) Both are silent on a caller that exists. This direction cannot be seen by this diff. The third-reader sample and the UNREACHED reach statement are the checks on it.

## 4. The definition is frozen

The frozen definition is brief r3 (upheld `1585239647045296221`) plus brief r4. Brief r4 adds only the reporting requirements in sections 1 and 2:
- No PARTIAL row exists in T1-T3, so the section 1 requirement re-reads nothing.
- Section 2 is applied retroactively to T1-T3 in the table above.

**Any further change to the definition re-reads every settled chunk, not only the remaining ones.**

## 5. Remediation pass over T1-T3: the guard question (registered 2026-12-23, before the pass starts)

**This is remediation outside the P-4 sample.** Its results move the widening count in neither direction. Scope as corrected by Langston (`1585385943928676553`).

**Why.** T1-T3 settled before Langston's 13:39Z wording added the `guard-unreachable` field. The whole re-read of T4+T5 (`OBJ4_T45_REREAD.md`, `17e75fec9`) moved 11 of 38 rows to it, and every one of the 11 had been recorded as ABSORBED, PARTIAL or NOT ABSORBED.

**Population, defined by the error, not the label.** Every T1-T3 row whose verdict asserts the throw can fire, i.e. ABSORBED, PARTIAL or NOT ABSORBED. Enumerated at `17e75fec9` from the three settled files by the first verdict-valued cell in each row, first row per id. That reading agrees with Langston's census at `bb2f8f31e`: 57 rows, 24 UNREACHED-ASSERTED, 30 ABSORBED, 3 NOT ABSORBED, 0 PARTIAL. **33 rows:**
- T1: U1.
- T2: U24 U26 U27 U29 U30 U32 U34 U35 U36 U38 U40 U41 U42 U44 U47 U49.
- T3: U52 U53 U54 U55 U56 U57 U61 U62 U63 U65 U68 U69 U70 U83 U84 U85.

4 of the 33 were third-read in the sample and matched (U26, U47, U65, U68).

**Excluded:** the 24 UNREACHED-ASSERTED rows. Those already concede the throw is unreachable, so a wrong field there refines a verdict rather than reversing it, and changes no fix-on-find consequence.

**The question, per row.** Does the function have non-test callers, every one of which fixes the guarded value (a literal, a const, a check upstream with nothing rewriting it in between)? If yes, the verdict becomes `UNREACHED-ASSERTED / guard-unreachable: <value>`, with the distance and the reason nothing in between rewrites it. The pass also checks each script leg for a non-zero exit under the 13:39Z exit clause, because the T4/T5 re-read found two rows (U174, U176) that the exit sweep had missed.

**Reader.** One claim-only reader, given the 33 sites, the brief and the pin, and not the settled records. OLD re-derives every disagreement at the pin.

**Consequence, fixed now.** The pass is exhaustive on its own question, so there is no widening rule and nothing behind it. Each find is re-classed in place in its settled file, with the losing reading kept, as in T4/T5.

**Residual to state at close.** The non-guard record quality of T1-T3 rests on six sampled rows with 0 errors. That is thin, and it is reported as thin, not as a clean bill.

**Counts.** Langston found that the chunk tables do not parse by column position. T3's header does not match its schema, T5-T8 rows split on escaped pipes, and there are repeated-id continuation rows. So no OBJ-4 count is published at Step 10/11 except from one normalised enumeration: single schema, escaped pipes, no repeated-id rows. Disposition: folded into this batch's Step 2.

## Housekeeping

Every OBJ-4 chunk commit carries `B-MECHANICS-AUDIT OBJ-4` at the start of its subject. The brief has been committed in the repo since chunk T1 (`2d251e2ed`), at `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ4_CHUNKS/OBJ4_ABSORB_BRIEF.md`.
