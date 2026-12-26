# B-MECHANICS-AUDIT — OBJ-2 class A: how the helper's lead is settled (r2, Langston r6 folded)

**Pin:** `8c8b46bf6` (code). **Lead:** `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ2_RERUN_PIN.md`. **Author:** OLD Claude, 2026-12-26. **Supersedes** r1 (`B_MECHANICS_AUDIT_OBJ2_METHOD_r1.md`, kept). **Ruling folded:** Langston r6, Discord `1586392980351357012`: approved with conditions, one required change, one refusal. Nothing has been run yet; this is the method the chunks run under.

## 0. What changed from r1
| r1 | r2 | source |
|---|---|---|
| P1: the helper's table stands as reader A, whole row | reader A = the helper's **verdict and evidence columns only**; its **reach column is struck** | r6 Q1 |
| P2: B never sees A; I diff | unchanged, plus a published **settled-for-A / settled-for-B** count, with a stop rule | r6 Q1, second condition |
| §3 stratum N "returns undefined or omits", use site only | N rows **also take the catch walk**, and each names which failure its class is about | r6 required change |
| Q2 NOT-FAIL-CLOSED "name the first use" | first use with a **four-way terminator**; no nameable first use = **UNREADABLE** | r6 Q2 |
| Q3 logged/silent mark | approved; always published as silent + logged (the lead's 31/20 header does not reconcile with its rows: see §4) | r6 Q3 |
| Q4 hop column from the hop table | confirmed, **plus** the hop table's run settles the B/C/D reach cells under r5 | r6 Q4 |
| §3 "Lead: 149 A-CONFIRMED, 12 RECLASS-C" | **150 + 12 = 162** | r6 record correction 1 |
| `OBJ2_ENCFN.cjs` required TypeScript from my clone's absolute path | portable (see §5) | r6 record correction 2 |

## 1. Reader A — verdict and evidence only (r6 Q1)
- The lead's reach cells came from a narrower instrument than r5: text search plus a one-off caller walk, `code-refs.mjs` on 7 symbols, with `scripts/`, tests and `server/routes.ts` edges excluded (the lead's own method section). That exclusion leans toward UNREACHED. So **no UNREACHED cell from the lead is carried, and no live-fallback figure is quoted, until reach is re-derived under r5.**
- **The 13 class-A rows the lead marks UNREACHED** (re-counted from Part 1 at `OBJ2_RERUN_PIN.md`, same 13 as r6): A001 A002 A028 A029 A044 A045 A055 A069 A074 A086 A126 A233 A234. Their reach is settled in the functions hop table's own r5 walk (pre-audit §4.4), not in a separate pass.
- Reader B returns verdict and evidence only. Reach is not asked of either reader.

## 2. Reader B and the settle (P2, P3, unchanged in shape)
- B works from the site only: path:line, the accessor, the enclosing function (`OBJ2_CHUNKS/OBJ2_ENCFN_PIN.tsv`). B never sees A's row. I diff A against B mechanically and settle every disagreement at the pin, keeping the losing reading verbatim.
- **Settled-for-A vs settled-for-B (r6 Q1, second condition).** Each chunk's settle file, and the assembled index, publish the count of disagreements settled for A and settled for B (a disagreement settled for neither is counted separately, with the third reading). **Stop rule: if the running total is worse than 2:1 toward A once there are 20 or more disagreements, I stop and bring it to Langston before the third reader draws.** The reason is his: by dropping r4(c)(1)'s diff step I am sole adjudicator while holding the lead, and OBJ-5's own sample passed AGREE and failed RULED.

## 3. The two strata, corrected (r6 required change)
Re-derived at the pin, `module-constants-service.ts`:
- `getCachedNumberRequired` and `getCachedStringRequired` **throw** on a missing or bad value (`:498`, `:525`).
- `getCachedConstant` (`:409`) **throws on a cold module** (`:416`); otherwise returns `undefined` for an absent row.
- `getCachedNumbersForModule` (`:449`) **throws on a cold module** (`:455`); otherwise a missing key **and** a non-numeric value both vanish from the returned record, so the use site cannot tell them apart.
- `getConstant` (`:179`) awaits `loadModule` (`:116`), whose database read has no try/catch, so a failed read **throws**; otherwise an absent row returns `undefined` or the call's own default.

| stratum | accessors | rows | lead split | what reader B reads |
|---|---|---|---|---|
| R | `getCachedNumberRequired` 161, `getCachedStringRequired` 1 | 162 | 150 A-CONFIRMED + 12 RECLASS-C | the catch walk: does any catch between the site and r5's terminator substitute a value or a stored decision? |
| N | `getConstant` 78, `getCachedConstant` 26, `getCachedNumbersForModule` 26 | 130 | 73 A-CONFIRMED + 39 RECLASS-C + 18 NOT-FAIL-CLOSED | **both** the use site (absent row) **and** the catch walk (cold module or failed read) |

**Every N row states which failure its class is about: `absent` (undefined or omitted key), `throw` (cold module or failed read), or `both`.** Where the two failures land in different classes the row carries both, and the class reported is the less safe one, with the other kept in the note. For `getCachedNumbersForModule` the row also says whether the use site separates a missing key from a non-numeric value (it cannot, by construction of the record; the row says what the use site does with an omitted key).
**Every row names its awaiting construct in one word** (`await` / `Promise.all` / `.catch` / `sync`). Bookkeeping, not a defect claim: r6 measured no `allSettled` and no `.catch` on an accessor line at the pin.
The brief is per **row**, not per chunk: 6 functions hold both strata.

## 4. The verdict classes (r6 Q2, Q3)
- **A-CONFIRMED**: the absent value refuses, throws to a caller that does not substitute, or the dependent action does not happen.
- **RECLASS-C**: a literal, stored or default behaviour is used in its place. **Mark, not class: `silent` or `logged`.** `logged` names the emitting call and its stream (console.warn, console.error, a counter). Published always as silent + logged, never a bare 51. **The lead's header split (31 silent + 20 logged or counted, `OBJ2_RERUN_PIN.md`:18) does not reconcile with its own rows:** read row by row, its 51 notes give 32 silent (A200 and A201 say `silent` though the value feeds a log line), 17 logged or counted, 1 both (A087: absent row silent, throw logged) and 1 unmarked (A147). So no split is quoted until the chunks re-derive it, against a brief whose test says "silently". **This mark is not the OBJ-4 COUNTED value-reader test and must not be read as one: OBJ-4 asks whether a counter's value is consumed; this asks only whether the substitution leaves a trace.**
- **NOT-FAIL-CLOSED**: no value is supplied in code and nothing refuses. **The row names the first use, and the walk stops at the first of:** (1) a branch condition; (2) an arithmetic or comparison result that becomes a level, score or size; (3) a durable write or an emitted message; (4) a return out of the enclosing function. The row says which of the four. All 18 lead rows sit in stratum N (r6 re-derived).
- **UNREADABLE**: no first use can be named. It is reported as unfinished, not as a finding.

## 5. Chunks (P4, P5 approved)
- 292 rows, 137 functions, 56 files; `position_from = accessor` on 292 of 292, 0 `<top>`, 6 `<anon>`; the largest function holds 16 rows (`b72-warmup.ts` `warmModuleConstantsForSyncCallers@222`), so a function is never split and chunks are about 20 rows: about 15 chunks.
- **`OBJ2_ENCFN.cjs` is now portable.** TypeScript resolves from `TS_PATH` if set, else from the pin checkout, else from the current folder. It reads input with either line ending (the committed `OBJ2_SITES.tsv` checks out with CRLF on Windows, and the r1 script then failed to find any accessor). Re-run from my clone with no `TS_PATH`, and with `TS_PATH` set: output byte-identical both ways (md5 `38aa0e7f106d0282beed481ac894df74`) and identical row for row, 292 of 292, to the committed `OBJ2_ENCFN_PIN.tsv`. Re-run: `node OBJ2_CHUNKS/OBJ2_ENCFN.cjs <pin checkout> OBJ2_CHUNKS/OBJ2_SITES.tsv`.
- Third-reader sample under pre-audit §3.2, thresholds unchanged, strata AGREE and RULED, by a reader who read no chunk; held behind the §2 stop rule.

## 6. Hop column (r6 Q4)
The Part 2 hop column (150 B/C/D rows) is filled from the functions hop table alone. **That table's run also settles the B/C/D reach cells under r5, with tests, `scripts/` and `server/routes.ts` edges included**, because the lead's 131/19 split came off the same narrow corpus as the class-A 13. No B/C/D reach figure is quoted until then.

## 7. Cannot see
- Database rows: whether any row is absent, so whether any substitution ever fires.
- Function-level reach: a branch inside a reached function may never run.
- `OBJ2_ENCFN.cjs` takes the innermost function around the accessor's first occurrence on the cited line.
- Any figure above taken from the lead (the 150/12 and 73/39/18 splits, and the per-row 32/17/1/1 mark count) is the lead's own count, re-counted by me from its table, not re-derived at the code. The chunks re-derive it.
