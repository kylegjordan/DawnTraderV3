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

**Positive control.** The same `git grep -n -w` at the pin returns `validateActivePortfolioValue`'s one known reference, the import at `active-execution-engine.ts:300`, so the search can see a reference to these names when one exists. A second control: `calculatePositionSize` returns 44 non-test hits.

**Blind spots.** A name search cannot see a call whose name is built at run time (`obj[name]()` with a computed `name`), or an entry reached only through a string-keyed registry that stores the name in a form other than the bare identifier. It does see calls through `any`-typed receivers and re-exports, because it is textual. A compiler-walk path missing from a reader's list is read as one of these blind spots or a W4/W6 walk limit (`OBJ4_REWALK_RUN1.md`), never as the compiler being wrong, until the row is re-read at the code.

## 3. Pre-registered: the third-reader sample and the walk diff

**Third-reader sample (P-4).** Recorded now, before any row is drawn. Rows already exist for T1-T4, so the draw is mechanical and does not use them:
- **n = 16:** 2 rows from each of the 8 chunks (T1-T8), stratified by chunk.
- **Draw:** within each chunk, sort the settled rows by id. Take index `int(sha256("<pin>:<chunk>:<k>"), 16) mod rows` for k = 0, 1. On a collision, step k up until the index is new.
- **The reader:** a fresh context with the brief and the site list only. It sees neither reader's file, nor the settled table, nor the walk.
- **A disagreement is a different verdict class** (ABSORBED / PARTIAL / NOT ABSORBED / UNREACHED-ASSERTED), or a different set of unabsorbed legs on a PARTIAL. Wording, path order and absorber-kind spelling do not count.
- **Consequences, fixed now:**
  - Any disagreement in a chunk means I re-read that whole chunk at the code.
  - 3 or more disagreements of 16 means the sample widens to 4 per chunk (32).
  - If the widened rate is 5 or more of 32, every chunk is re-read.

**Compiler walk diff.** Expected directions, stated before the T4-T8 walks are diffed:
- (a) The walk lists a caller the readers did not. Expected often, because W1-W5 over-list. Each one is checked at the code: a real non-test caller re-opens the row; a W1-W5 artifact is noted.
- (b) The readers list a caller the walk did not. Expected rarely, from W4 (an anonymous-function stop) and W6 (a cast-erased call). Each one is checked at the code: a real caller is a walk blind spot and the row stands; a non-caller is a reader error and the row is re-read.
- (c) Both are silent on a caller that exists. This direction cannot be seen by this diff. The third-reader sample and the UNREACHED reach statement are the checks on it.

## 4. The definition is frozen

The frozen definition is brief r3 (upheld `1585239647045296221`) plus brief r4. Brief r4 adds only the reporting requirements in sections 1 and 2:
- No PARTIAL row exists in T1-T3, so the section 1 requirement re-reads nothing.
- Section 2 is applied retroactively to T1-T3 in the table above.

**Any further change to the definition re-reads every settled chunk, not only the remaining ones.**

## Housekeeping

Every OBJ-4 chunk commit carries `B-MECHANICS-AUDIT OBJ-4` at the start of its subject. The brief has been committed in the repo since chunk T1 (`2d251e2ed`), at `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ4_CHUNKS/OBJ4_ABSORB_BRIEF.md`.
