# B-MECHANICS-AUDIT — OBJ-2 class A: how the lead is settled (r3, Langston C-1/C-2 folded)

**Pin:** `8c8b46bf6`. **Author:** OLD Claude, 2026-12-26. **Supersedes** r2 (kept; every r2 section stands except as changed here). **Folded:** Langston `1586395526935347371` (C-1 bounce, C-2 required, three smaller). Chunk 1 was stopped before it finished; no chunk has settled.

## 0. What changed from r2
| r2 | r3 | source |
|---|---|---|
| population: five accessors, 292 rows | **312 rows**: + 9 `getModuleConstants` sites, + 1 `getCachedModuleRowsForAssetClass` site (stratum **N2**), + 10 production direct reads of the table that bypass the service (stratum **D**, found by me while checking C-1) | C-1; §2 |
| failures `absent` / `throw` / `both` | **`absent`, `throw`, `wildcard`**, each classed separately; the row takes the least safe | C-2 |
| Required readers throw on a missing or bad value | **and on a cold module** (via `getCachedConstant`, `:496`/`:523` → `:416`; doc comment `:486`) | smaller 1 |
| `getConstant` "or the call's own default" | **no default parameter** (`:179-183`); a site `??` is a substitution at the site | smaller 2 |
| `logged` names the emitter | **`[module-constants][STALE_SERVE]` (`maybeWarnStaleServe`, `:70`) is excluded by name** | smaller 3 |
| await `await` / `Promise.all` / `.catch` / `sync` | **+ `floating`** (an unawaited async call) | smaller 3 |

## 1. Accessor set, enumerated from the service's exports at the pin
`grep -n "^export" server/services/module-constants-service.ts` gives 17 exports. **Value resolvers (in the population):** `getConstant` `:179`, `getModuleConstants` `:231`, `getCachedModuleRowsForAssetClass` `:388`, `getCachedConstant` `:409`, `getCachedNumbersForModule` `:449`, `getCachedNumberRequired` `:491`, `getCachedStringRequired` `:517`. **Excluded, with basis:** `countModuleRowsByAssetClass` `:214` and `hasExplicitAssetClassRow` `:275` return a count and a boolean about row presence (they are what a site uses to guard against the wildcard, and are read as such inside the wildcard failure); `getOldestSettingsAgeMs` `:334` returns a cache age; `prefetchModule` `:362` warms the cache; `setConstant` `:575` writes; `invalidateModuleCache`, `clearModuleConstantsCache`, `_seedModuleCacheForTests` manage the cache; `ResolutionKey`, `GLOBAL_KEY` are types and a constant. None hands a setting value to a caller.
**N2 call sites** (`git grep` at the pin, tests excluded, export lines dropped; Langston's 9 + 1 reproduced exactly): A293-A301 `getModuleConstants` (fill-safety-config `:80`, price-liveness `:107`, archive-config `:62` `:71`, close-fill-contract-config `:74`, depth-gate-config `:68`, exit-strategy-ablation-aggregator `:174`, exit-strategy-replay-service `:90`, trailing-exit-controller `:441`); A302 `getCachedModuleRowsForAssetClass` (level-build-config `:48`).

## 2. Stratum D — reads that bypass the service (folded into the work in hand)
Checking C-1 I searched for reads of the table outside the service. Census: `OBJ2_CHUNKS/OBJ2_D_CENSUS.txt` (two instruments, every one of 122 hits classified, 0 unclassified). **10 production rows enter the population, A303-A312:** qd-probe-service `:65`, data-archive/cold-limits `:31`, data-archive/hot-horizon `:34` (an exported SQL string), data-archive/xstock-revision-verdict-hold `:60` (an exported SQL string), database-monitor `:35`, execution/exploration-lane `:142`, startup/calibration-epoch-ledger-check `:207`, storage `:3987` and `:4239`, guardrail-settings `:165`. For an exported SQL string the reader reads every place it is executed.
**Proposed excluded: 19 direct reads in 15 files under `server/scripts/`** (listed in the census). Basis: each is an operator-run tool whose own main is the entry point; a missing setting stops that run at the operator, not a trading, exit or archive path the running system takes. **Yours to rule:** if they come in, they form one more chunk.
**Cannot see:** a table name interpolated into SQL, a `FROM` split from the table name across lines, any other query builder. Instrument 2's control is the service's own two reads; instrument 1 has no in-service positive (its positives are the rows themselves).

## 3. Readers for the added 20 rows
They have no lead row, so **both readers are new** (r1 Q1's fallback, for these rows only): chunks Q18 (N2, 10 rows) and Q19 (D, 10 rows), each read twice, independently, under the same brief; I diff and settle, and the settled-for-A/B count is kept separately from the lead's chunks (there is no lead to favour).

## 4. The wildcard failure (C-2)
Resolution is most-specific-wins (`scoreRowForKey`), so a missing per-class, per-strategy or per-regime row resolves a broader row if one exists, and `getCachedNumberRequired` throws only when nothing matches at any specificity (`SYSTEM_IMPACT_MAP.md:1636` names this failure for `getModuleConstants`). The reader records the key's concrete dimensions and searches the seed migrations (`drizzle/`) for a broader row of that module and constant. Seeded, and no explicit-row guard at the site ⇒ `wildcard=RECLASS-C`. None seeded ⇒ `wildcard: none seeded`, database state not visible. Not applicable to an all-`*` key, to `getCachedModuleRowsForAssetClass` (exact asset class, no resolution), or to a D query that pins every dimension.
**Consequence for the 292:** the lead never read this failure, so a reader-B `wildcard=C` against a lead `A-CONFIRMED` will be a disagreement in the diff. I settle it at the code like any other, and count it as its own line in the settle file so it is not mistaken for reader-A error on the failures the lead did read.

## 5. Brief and chunks
`OBJ2_CHUNKS/OBJ2_READER_B_BRIEF.md` rewritten to r3 (resolution section, three failures each classed, STALE_SERVE exclusion, `floating`, stratum D). `OBJ2_CHUNK_CUT.py` → `OBJ2_CHUNKS.tsv`: 19 chunks, 312 rows, no row twice (R 162, N 130, N2 10, D 10). `OBJ2_ENCFN_ADD.tsv` maps the 20 added rows (by the same script; 3 are `<top>` or `<anon>`: A305, A306, A308).

## 6. Not re-read
The 10 D rows' membership rests on my reading each in context (shown in the census commit); the 88 COMMENT classifications rest on a lexical rule stated in the census header, not on reading each line.
