# B-BATCH-ID-ALIAS-GRAMMAR — STEP 4 CHANGE LIST (row 1b)

**Code commit:** `66134bf0e7603464e8e9936b5820a17cecb2f1a7` on `review/cc-a-b-batch-id-alias-grammar` (parent `7dc9b95aab2687d18348d0aec7392de01a5816bf`, the migration tip at the time). **Evidence commit:** `92618d49fc0fa3baa9aa24d41b90dc6f1120f239` (P-9 dry run only). This change list is committed on top of both. **Nothing is on `migration/aws-supabase`**: a push there is activation (the checker fast-forwards every tick).

## THE THREE HEADER FIELDS
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope header line 4) |
| ii | THAT CLASS'S DOC SET | **scope** present: `Claude Comms and Packages/Scope Files/B_BATCH_ID_ALIAS_GRAMMAR_SCOPE.md` · **pre_audit** present: `…/B_BATCH_ID_ALIAS_GRAMMAR_PRE_AUDIT.md` (r4) · **completion_report** absent (Step 11) · **batch_catalog** absent (Step 10) · **phase_history** absent (Step 10) · conditional, judged at Step 10: System Manual (governance checker is not System-Manual scope; judged there, not skipped), System Impact Map (the checker layer gains an input file: expected YES), CHANGES_AND_FIXES, RUNNING_ISSUES `#1116`, the plan rows |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_BATCH_ID_ALIAS_GRAMMAR_PRE_AUDIT.md`, r4 at `66134bf0e` (Step-3 deviations in its §4a; D-7 and D-8 new in §0) |

## TESTS (local; CI does not run on `review/**`)
poller 478/0 · census 240/0 · heartbeat 103/0 · plan-table 7/0 · batch_ids 152/0 · slot-check 87/0 · closeout self-test 7/0 · langston-id-parity RED as intended (22 agree / 21 disagree of 43, repo copy only). Mutations: 8 planted faults, 8 red (`Batch Completion/B_BATCH_ID_ALIAS_GRAMMAR_EVIDENCE/step3_mutations.txt`, re-runnable `step3_mutate.py`), plus the in-suite mutations (shuffle without the guard; empty alias map; Python grammar drift).

## P-9 DRY RUN (evidence commit; full output `…_EVIDENCE/p9_result.txt`, re-run commands in its header)
OLD tree `7dc9b95aa` vs NEW tree `66134bf0e`, both graded at `66134bf0e`, live unit environment (`GOV_SHADOW=0`, `GOV_CUTOFF=2026-06-24T12:07:01Z`), the live checker's 25 open keys.
- **(a) tick:** SET 1 = 0 · SET 2 = 0 · no batch enters or leaves grading · orphan sweep identical · two ids newly read in the window (`P19-B-FEEVIABILITY`, `R-XSTOCK-PATTERN-TYPE`) are not enforceable (no code commit in the window). **SET 3 whole history:** `F-G-2`, `P19-REORG-B3.3`, `P19-REORG-B3.3x` gain a scope first-add found under the alias, each earlier than the report, so pinned stays true and reopened false: no verdict flips; the other 12 identical.
- **(b) plan-line:** identical. **(c) census:** list (d) loses `124b`, (dx) loses `2a0f`; count b moves at three members (a report change). **(d)** 0. **(e)** only `P19-B-FEEVIABILITY` is in the window.
- **Control:** the same runs show the two trees differ where they should (window batch set, census, SET 3 scope times), and the three NEW-tree opens equal three keys open live.
- **Landing:** the migration tip will have moved by PM's time, so the landing commit is a rebase. I will re-run the tests and P-9 on the landing commit and cite them before pushing, per your condition; or tell me if you want the landing pinned some other way.

## PART A — THE RUNTIME CHECKER (the activation gate)
```diff
diff --git a/scripts/governance-checker/backtest.mjs b/scripts/governance-checker/backtest.mjs
index dac3d6362..de2f47692 100644
--- a/scripts/governance-checker/backtest.mjs
+++ b/scripts/governance-checker/backtest.mjs
@@ -6,9 +6,12 @@
 // If any assertion fails, the checker is NOT ready to ship. Run: node scripts/governance-checker/backtest.mjs
 
 import {
-  recentBatchIds, docPresent, preAuditStructure, netContentLines, isHollowFile, REPO_ROOT,
+  recentBatchIds, docPresent, preAuditStructure, netContentLines, isHollowFile, REPO_ROOT, loadAliasesAtGovRef,
 } from './checker.mjs';
 
+// B-BATCH-ID-ALIAS-GRAMMAR: every document lookup needs the alias map; refuse (throw) if it cannot be read.
+loadAliasesAtGovRef();
+
 // Per-batch file docs that reliably carry the batch-id in their name/entry (backtest-verifiable).
 const CHECK_DOCS = ['scope', 'pre_audit', 'completion_report', 'batch_catalog', 'phase_history'];
 const MARK = (b) => (b ? '✓' : '·');
diff --git a/scripts/governance-checker/batch-id-aliases.json b/scripts/governance-checker/batch-id-aliases.json
new file mode 100644
index 000000000..4912d29bc
--- /dev/null
+++ b/scripts/governance-checker/batch-id-aliases.json
@@ -0,0 +1,80 @@
+{
+  "readme": "B-BATCH-ID-ALIAS-GRAMMAR (#1116): the ONE place a batch's second name is defined. Each row maps an alias to its canonical batch id and cites the ruling that made it. Read by the governance checker AT THE GRADED REF (fail closed: a missing, empty or unparseable file refuses the tick), by scripts/crew-tooling, and by scripts/inventory/unify.py. Both names must parse whole under BATCH_ID_PATTERNS (config.mjs); resolution is one step and case-exact.",
+  "aliases": [
+    {
+      "alias": "B-GRID-REPRESENTABILITY",
+      "canonical": "F-G-1",
+      "ruling": "One batch, two names, both on its BATCH_CATALOG.md entry (\"F-G-1 / B-GRID-REPRESENTABILITY\"); carried from scripts/inventory/unify.py EQUIV (\"Langston-ruled equivalences\", 0f6f445f3) by B-BATCH-ID-ALIAS-GRAMMAR OBJ-1."
+    },
+    {
+      "alias": "B-EXIT-TRANSACTABLE-SIDE",
+      "canonical": "F-G-2",
+      "ruling": "One batch, two names, both on its BATCH_CATALOG.md entry (\"F-G-2 / B-EXIT-TRANSACTABLE-SIDE\"); carried from scripts/inventory/unify.py EQUIV (\"Langston-ruled equivalences\", 0f6f445f3) by B-BATCH-ID-ALIAS-GRAMMAR OBJ-1."
+    },
+    {
+      "alias": "B-ATR-SOURCE-FIX",
+      "canonical": "P19-B8.5l",
+      "ruling": "One batch, two names, both on its BATCH_CATALOG.md row (\"P19-B8.5l (B-ATR-SOURCE-FIX ...)\"); carried from scripts/inventory/unify.py EQUIV (\"Langston-ruled equivalences\", 0f6f445f3) by B-BATCH-ID-ALIAS-GRAMMAR OBJ-1."
+    },
+    {
+      "alias": "reorg-B2",
+      "canonical": "P19-REORG-B2",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B2.1",
+      "canonical": "P19-REORG-B2.1",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B2.2",
+      "canonical": "P19-REORG-B2.2",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B2.3",
+      "canonical": "P19-REORG-B2.3",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B3",
+      "canonical": "P19-REORG-B3",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B3.1",
+      "canonical": "P19-REORG-B3.1",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B3.2",
+      "canonical": "P19-REORG-B3.2",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B3.3",
+      "canonical": "P19-REORG-B3.3",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B3.3x",
+      "canonical": "P19-REORG-B3.3x",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B3.3y",
+      "canonical": "P19-REORG-B3.3y",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B4",
+      "canonical": "P19-REORG-B4",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    },
+    {
+      "alias": "reorg-B4.1",
+      "canonical": "P19-REORG-B4.1",
+      "ruling": "Langston Step-2 ruling on B-BATCH-ID-ALIAS-GRAMMAR Q2 (Discord 1586713313210015828): canonical P19-REORG-B<n>, the lowercase reorg-B<n> the commits carry is its alias. The twelve ids are the reorg-B<n> class enumerated at 428e8265f (OBJ-3)."
+    }
+  ]
+}
diff --git a/scripts/governance-checker/census.mjs b/scripts/governance-checker/census.mjs
index 45519456a..22485b1de 100644
--- a/scripts/governance-checker/census.mjs
+++ b/scripts/governance-checker/census.mjs
@@ -27,8 +27,8 @@ import { execFileSync } from 'node:child_process';
 import { writeFileSync, mkdirSync } from 'node:fs';
 import { join, dirname, resolve } from 'node:path';
 import { fileURLToPath, pathToFileURL } from 'node:url';
-import { BATCH_ID_PATTERNS, extractLeadingBatchId, batchIdToFileRegex, DOCS, CENSUS_BODY_MAX, isoWeek } from './config.mjs';
-import { findGlobDoc, showFileAt, lsTreeNamesAt, presprintRows, mapStatus } from './checker.mjs';
+import { BATCH_ID_PATTERNS, extractLeadingBatchId, DOCS, CENSUS_BODY_MAX, isoWeek, ALIAS_FILE, parseAliasFile, resolveBatchId, batchNames, batchNamesToFileRegex } from './config.mjs';
+import { findGlobDoc, showFileAt, lsTreeNamesAt, presprintRows, mapStatus, setAliasMap, aliasMap } from './checker.mjs';
 
 const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
 const REPO_ROOT = resolve(SCRIPT_DIR, '..', '..');
@@ -73,9 +73,15 @@ export function idsIn(text) {
   for (const m of String(text ?? '').matchAll(ID_RE)) if (!out.includes(m[0])) out.push(m[0]);
   return out;
 }
+// B-BATCH-ID-ALIAS-GRAMMAR P-6: a batch is found under ANY of its names (the alias map checker.mjs holds; runCensus
+// sets it from batch-id-aliases.json at the census ref), so an issue homed on one name and a plan line under the other
+// are the same batch. Unset ⇒ aliasMap() throws: the census refuses rather than count one batch as two.
 export function hasId(text, id) {
-  return new RegExp(`(?<![A-Za-z0-9-])${esc(id)}(?![A-Za-z0-9_])(?!-[A-Za-z0-9])(?!\\.\\d)`).test(String(text ?? ''));
+  const t = String(text ?? '');
+  return batchNames(id, aliasMap()).some((n) => new RegExp(`(?<![A-Za-z0-9-])${esc(n)}(?![A-Za-z0-9_])(?!-[A-Za-z0-9])(?!\\.\\d)`).test(t));
 }
+// Every id in a text under its CANONICAL name, each once.
+const canonIdsIn = (text) => [...new Set(idsIn(text).map((id) => resolveBatchId(id, aliasMap())))];
 const hasNum = (text, n) => new RegExp(`#${n}(?!\\d)`).test(String(text ?? ''));
 
 // ── sessions (owner display; the §6 recount) ─────────────────────────────────────────────────────────────
@@ -486,7 +492,8 @@ const AFTER_ROW = /\bafter row (\d+[a-z0-9]*(?:\.[a-z0-9]+)?)\b/g;   // deeper i
 const AFTER_S0 = /\bafter §0 `?([#A-Za-z0-9:._-]*[#:A-Z0-9][#A-Za-z0-9:._-]*)`?/g;
 const batchTokens = (cell) => new Set((String(cell).replace(/[*`]/g, '').match(/[#A-Za-z0-9._-]+/g) || []).map((t) => t.replace(/\.+$/, '')));
 export function listE(plan) {
-  const rows = plan.s4, s0Ids = new Set(plan.s0.flatMap((r) => idsIn(r.inFlight)));
+  // s0Ids holds canonical names, so a note naming either name of a §0 batch reaches it (P-6).
+  const rows = plan.s4, s0Ids = new Set(plan.s0.flatMap((r) => canonIdsIn(r.inFlight))), inS0 = (x) => s0Ids.has(resolveBatchId(x, aliasMap()));
   const refs = [], unmatched = [], viaS0 = [];
   let rowRefs = 0; const rowUnmatched = [];
   const earlierHas = (i, x) => rows.slice(0, i).some((e) => e.rowNo === x || batchTokens(e.batch).has(x));
@@ -495,14 +502,14 @@ export function listE(plan) {
       const x = m[1].replace(/[.:,]+$/, '');
       refs.push({ row: r.rowNo, target: x });
       if (earlierHas(i, x)) continue;
-      if (s0Ids.has(x)) { viaS0.push({ row: r.rowNo, target: x }); continue; }
+      if (inS0(x)) { viaS0.push({ row: r.rowNo, target: x }); continue; }
       const later = rows.slice(i + 1).find((e) => e.rowNo === x || batchTokens(e.batch).has(x));
       unmatched.push({ row: r.rowNo, target: x, why: later ? `later (row ${later.rowNo})` : 'names no row', owner: firstSession(r.owner) });
     }
     for (const m of r.note.matchAll(AFTER_S0)) {
       const x = m[1].replace(/[.:,]+$/, '');
       refs.push({ row: r.rowNo, target: `§0 ${x}` });
-      if (s0Ids.has(x)) viaS0.push({ row: r.rowNo, target: x });
+      if (inS0(x)) viaS0.push({ row: r.rowNo, target: x });
       else unmatched.push({ row: r.rowNo, target: `§0 ${x}`, why: 'names no §0 line', owner: firstSession(r.owner) });
     }
     for (const m of r.note.matchAll(AFTER_ROW)) {
@@ -514,12 +521,13 @@ export function listE(plan) {
 }
 
 // ══ PLAN LINES WITH A REPORT — lists (a) and (f) ═════════════════════════════════════════════════════════
-// Plan lines: §4 batch cells, §0 in-flight cells, §5 item cells; each id on them (config.mjs grammar).
+// Plan lines: §4 batch cells, §0 in-flight cells, §5 item cells; each id on them (config.mjs grammar), under its
+// canonical name, so a line naming either name of one batch is one line for that batch (P-6).
 export function planLines(plan) {
   const out = [];
-  for (const r of plan.s4) for (const id of idsIn(r.batch)) out.push({ key: `§4:${r.rowNo}:${id}`, id, closed: cellClosed(r.status), owner: firstSession(r.owner), where: `§4 row ${r.rowNo}` });
-  for (const r of plan.s0) if (!r.rowBacked) for (const id of idsIn(r.inFlight)) out.push({ key: `§0:${id}`, id, closed: s0Closed(r), owner: firstSession(r.session), where: '§0' });
-  for (const r of plan.s5) for (const id of idsIn(r.item)) out.push({ key: `§5:${id}`, id, closed: cellClosed(r.closes), owner: firstSession(r.owner), where: '§5' });
+  for (const r of plan.s4) for (const id of canonIdsIn(r.batch)) out.push({ key: `§4:${r.rowNo}:${id}`, id, closed: cellClosed(r.status), owner: firstSession(r.owner), where: `§4 row ${r.rowNo}` });
+  for (const r of plan.s0) if (!r.rowBacked) for (const id of canonIdsIn(r.inFlight)) out.push({ key: `§0:${id}`, id, closed: s0Closed(r), owner: firstSession(r.session), where: '§0' });
+  for (const r of plan.s5) for (const id of canonIdsIn(r.item)) out.push({ key: `§5:${id}`, id, closed: cellClosed(r.closes), owner: firstSession(r.owner), where: '§5' });
   return out;
 }
 // (f): closed-less lines whose id has a completion-named file. NEW = not in the previous census's set (condition 3).
@@ -538,7 +546,7 @@ export function listA(plan, addedNames) {
   const pls = planLines(plan), out = [];
   for (const name of addedNames) {
     if (!DOCS.completion_report.match.test(name)) continue;
-    const hit = pls.filter((p) => batchIdToFileRegex(p.id).test(name));
+    const hit = pls.filter((p) => batchNamesToFileRegex(p.id, aliasMap()).test(name));
     if (hit.length === 0) out.push({ file: name, verdict: 'in-no-plan-line', owner: null });
     else if (!hit.some((p) => p.closed)) out.push({ file: name, verdict: 'not-closed-in-plan', where: [...new Set(hit.map((p) => p.where))], owner: hit[0].owner });
   }
@@ -643,6 +651,8 @@ export function runCensus({ ref, prevRef, readers, prevF = null, historyDepth =
     if (typeof t !== 'string' || t.trim() === '') throw new Error(`census: git show ${ref}:${p} returned nothing — refusing`);
     return t;
   };
+  // P-6: the alias map at the census ref, before any id is read; a missing or malformed file refuses the census.
+  setAliasMap(parseAliasFile(read(ALIAS_FILE)));
   const ledger = parseLedger(read(CENSUS_SOURCES.ledger));
   // DRY RUN ONLY (Step 4 G7-8, Langston's same-ref control): `openScope: 'r1'` restricts OPEN to the audit's R1 set, so
   // placement at the audit's ref can be compared like-for-like with its 352/117 and 354/115. The live tick never sets it.
diff --git a/scripts/governance-checker/checker.mjs b/scripts/governance-checker/checker.mjs
index 2385cf9ac..9d892fd5a 100644
--- a/scripts/governance-checker/checker.mjs
+++ b/scripts/governance-checker/checker.mjs
@@ -16,7 +16,7 @@ import {
   CODE_PREFIXES, GOVERNANCE_PREFIXES, HOUSEKEEPING_ONLY_PATHS, HOUSEKEEPING_ONLY_BASENAMES,
   SCOPE_DIR, CHANGE_CLASS_MARKER, VALID_CLASSES, CORE_ENGINE_PATHS,
   extractBatchId, batchIdToFileRegex, LEDGER_ROWS, GOV_REF, PLAN_LINE, extractLeadingBatchId,
-  STATUS_PREFIXES,
+  STATUS_PREFIXES, BATCH_ID_PATTERNS, ALIAS_FILE, parseAliasFile, batchNamesToFileRegex,
 } from './config.mjs';
 
 const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
@@ -163,6 +163,34 @@ export function classifyCommit(files) {
   return { code, governance, housekeepingOnly };
 }
 
+// ── B-BATCH-ID-ALIAS-GRAMMAR OBJ-1 / C-1: the alias map every document lookup reads ──────────────────────────
+// A batch's documents can be filed under ANY of its names (F-G-2's scope is B_EXIT_TRANSACTABLE_SIDE_SCOPE.md;
+// reorg-B3.3's is REORG_B3.3_SCOPE.md), so every lookup below matches the canonical id AND every alias.
+// The map is SET once by the entry point that read ALIAS_FILE (the poller and the census at the graded ref,
+// loadAliasesAt; a preview or crew tool its own way). UNSET ⇒ every lookup THROWS: a lookup run without the
+// aliases reports a document filed under the other name as missing, i.e. it pages for a document that exists,
+// and a silently-empty map would do that with no error anywhere (the #449 shape).
+let ALIASES = null;
+export function setAliasMap(map) {
+  if (!(map instanceof Map)) throw new Error('setAliasMap: not a Map (load it with parseAliasFile)');
+  ALIASES = map;
+  return map;
+}
+export function aliasMap() {
+  if (!ALIASES) throw new Error(`checker.mjs: the batch-id alias map is not loaded; read ${ALIAS_FILE} at the graded ref (loadAliasesAt) before any document lookup`);
+  return ALIASES;
+}
+// Read the alias file AT `ref` and set it. showFileAt returns null for an absent file, which parseAliasFile
+// refuses ("empty or unread"); a malformed file throws too. The caller turns a throw into its own refusal.
+export function loadAliasesAt(ref, show = showFileAt) {
+  return setAliasMap(parseAliasFile(show(ref, ALIAS_FILE)));
+}
+// The offline tools (backtest, previews) read at GOV_REF, as every symbolic reader here does.
+export function loadAliasesAtGovRef() {
+  return setAliasMap(parseAliasFile(showFile(ALIAS_FILE)));
+}
+const namesRegex = (batchId) => batchNamesToFileRegex(batchId, aliasMap());
+
 // ── presence ─────────────────────────────────────────────────────────────────
 // file-glob doc: does a file in `dir` whose name matches BOTH the batch-id and the
 // doc's `match` pattern exist? Returns the matching path(s).
@@ -171,7 +199,7 @@ export function classifyCommit(files) {
 // serves both paths and no per-id ls-tree runs. Omitted, it is read here exactly as before.
 export function findGlobDoc(batchId, docKey, names = lsTreeNames(DOCS[docKey].dir)) {
   const spec = DOCS[docKey];
-  const re = batchIdToFileRegex(batchId);
+  const re = namesRegex(batchId);
   return names
     .filter((name) => re.test(name) && spec.match.test(name))
     .map((name) => join(spec.dir, name));
@@ -182,7 +210,7 @@ export function findEntryDoc(batchId, docKey) {
   const spec = DOCS[docKey];
   const content = showFile(spec.path);
   if (content === null) return false;
-  return batchIdToFileRegex(batchId).test(content);
+  return namesRegex(batchId).test(content);
 }
 
 export function docPresent(batchId, docKey) {
@@ -416,9 +444,12 @@ export function presprintRows(planText) {
   return { items, malformed, conflicts, headerLine: headers[0] };
 }
 // Exact ids in a cell, as a SET — never substring (Langston's pre-audit r3 condition: `B-TOKEN-WATCH` must not
-// match row 197a's `B-TOKEN-WATCH-AUTH`). EVERY config grammar form (the B79.0n form included, Langston Step-2 r5 fold) plus the F-G-* form it lacks (config.mjs:30-31) and
-// the PAPER-RESET-* procedure name.
-const CELL_ID = /(?<![A-Za-z0-9-])(?:P\d{1,3}-B\d+(?:\.\d+)?[a-z]?|B-NEW-\d+[a-z]?|B\d{2,}\.\d+[a-z]?(?:-[A-Z])?|B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*(?:\.\d+)?|T-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*|F-G-\d+[a-z]?|PAPER-RESET-\d+)(?![A-Za-z0-9_])(?!-[A-Za-z0-9])/g;
+// match row 197a's `B-TOKEN-WATCH-AUTH`; census.test.mjs PS10 is that fixture). DERIVED from BATCH_ID_PATTERNS
+// (B-BATCH-ID-ALIAS-GRAMMAR P-5, Langston Step-2 Q6): this was a third hand copy of the grammar, kept because the
+// commit grammar lacked the F-G-* form; that form is now a pattern line, so the reason for the copy is gone.
+// The one form that is NOT a batch id, the PAPER-RESET-<n> procedure name, is added here. The boundaries are
+// the copy's own: no letter, digit or hyphen before; no letter, digit, underscore or `-<alnum>` after.
+const CELL_ID = new RegExp(`(?<![A-Za-z0-9-])(?:${[...BATCH_ID_PATTERNS.map((re) => re.source), 'PAPER-RESET-\\d+'].map((src) => `(?:${src})`).join('|')})(?![A-Za-z0-9_])(?!-[A-Za-z0-9])`, 'g');
 export function idsInCell(cell) { return [...new Set(deMark(cell).match(CELL_ID) || [])]; }
 // The seven plain states (config.mjs STATUS_PREFIXES): strip leading non-alphanumerics, longest prefix wins.
 const PREFIXES_LONGEST_FIRST = [...STATUS_PREFIXES].sort((a, b) => b[0].length - a[0].length);
@@ -567,7 +598,7 @@ export function recentBatchIds(n = 200) {
 // `change-class:` marker. Returns { class, declared, scopePath } — class falls back to
 // DEFAULT_CLASS (strictest) when undeclared/missing/unparseable (fail-closed, Langston).
 export function readDeclaredClass(batchId) {
-  const re = batchIdToFileRegex(batchId);
+  const re = namesRegex(batchId);
   // prefer a file whose name has the batch-id AND looks like a scope (not pre-audit/change-list)
   // .sort() for deterministic selection when a batch has multiple scope files (Langston Step-4 a).
   const candidates = lsTreeNames(SCOPE_DIR).filter((n) => re.test(n) && /SCOPE/i.test(n)).sort();
diff --git a/scripts/governance-checker/config.mjs b/scripts/governance-checker/config.mjs
index b7158c66a..6b85a9194 100644
--- a/scripts/governance-checker/config.mjs
+++ b/scripts/governance-checker/config.mjs
@@ -11,11 +11,27 @@
 
 import { openSync, writeFileSync, fsyncSync, closeSync, renameSync } from 'node:fs';
 
-// Ordered most-specific → least-specific so the first match wins (sub-batch before batch).
+// B-BATCH-ID-ALIAS-GRAMMAR (#1116) — THE ONE SOURCE OF BATCH-ID FORMS. Every other reader derives
+// from this array (census ID_RE, checker CELL_ID) or is pinned to it by a test (scripts/inventory,
+// the Langston memory writer's repo copy). A new id form is not usable until it has a line here;
+// a second name for one batch needs a row in batch-id-aliases.json (resolved by resolveBatchId).
+// EVERY line opens with the same LEFT guard, (?<![A-Za-z0-9_-]): no letter, digit, underscore or
+// hyphen before the id. That guard, not the array's order, is what stops a line matching INSIDE a
+// longer id (B-DROUGHT-2 inside P19-B-DROUGHT-2; R-FROM-COST inside B-R-FROM-COST). The order is
+// hand-edited, so a fence that held only by position would break on the next insert. Proven by
+// running the fixture table over shuffled copies of this array (poller.test.mjs, "ALIAS-GRAMMAR").
+// Each line carries its example forms in a same-line comment (counted by the same test).
 export const BATCH_ID_PATTERNS = [
-  /\bP\d{1,3}-B\d+(?:\.\d+)?[a-z]?\b/,      // P19-B6, P19-B6.5a  (phase-scoped batch + sub-batch)
-  /\bB-NEW-\d+[a-z]?\b/,                     // B-NEW-53, B-NEW-53a (historical)
-  /\bB\d{2,}\.\d+[a-z]?(?:-[A-Z])?\b/,       // B79.0n, B4.6-B style
+  /(?<![A-Za-z0-9_-])P\d{1,3}-B\d+(?:\.\d+)?[a-z]?\b/,      // P19-B6, P19-B6.5a  (phase-scoped batch + sub-batch)
+  // The phase-scoped NAMED form carries the full multi-segment tail of the B-<NAME> line below: the naive
+  // \bP\d{1,3}-B-[A-Z][A-Z0-9]+\b reads `P19-B-DROUGHT-2 Step 3` as P19-B-DROUGHT (the #350 truncation).
+  /(?<![A-Za-z0-9_-])P\d{1,3}-B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*\b/,  // P19-B-PERPFEED, P19-B-DROUGHT-2
+  // The Phase-19 reorg family: canonical P19-REORG-B<n> (Langston Step-2 Q2). The lowercase reorg-B<n> the
+  // commits carry is its own line and an ALIAS of the canonical (batch-id-aliases.json; case-exact).
+  /(?<![A-Za-z0-9_-])P\d{1,3}-REORG-B\d+(?:\.\d+)*[a-z]?\b/, // P19-REORG-B2.3, P19-REORG-B3.3x
+  /(?<![A-Za-z0-9_-])reorg-B\d+(?:\.\d+)*[a-z]?\b/,          // reorg-B2.3, reorg-B3.3x (aliases of P19-REORG-B<n>)
+  /(?<![A-Za-z0-9_-])B-NEW-\d+[a-z]?\b/,                     // B-NEW-53, B-NEW-53a (historical)
+  /(?<![A-Za-z0-9_-])B\d{2,}\.\d+[a-z]?(?:-[A-Z])?\b/,       // B79.0n, B4.6-B style
   // B-GOV-4 OBJ-2: capture the FULL hyphenated name. The old `(?:-\d+)?` only allowed a
   // single numeric suffix (B-GOV-2) and TRUNCATED multi-segment names — B-TEC-SELFHEAL was
   // graded as the phantom `B-TEC` (#350 second failure mode). `(?:-[A-Z0-9]+)*` captures every
@@ -25,11 +41,20 @@ export const BATCH_ID_PATTERNS = [
   // (`[A-Z0-9]*\d[a-z]`) — the lettered sub-batch form B-RULES-1a / B-RULES-1e. Without it the old
   // pattern could not end on the digit (no word boundary between `1` and `e`), backtracked, and
   // graded the PHANTOM `B-RULES` for every B-RULES-1<x> commit. `B-RULES-1c/1d x` → B-RULES-1c.
-  /\bB-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*(?:\.\d+)?\b/,  // B-NAMES, B-GOV, B-GOV-2, B-TEC-SELFHEAL, B-NAMES.1, B-RULES-1e
-  // P31 (CD-A10): the T-* form (T-W20C-SCALAR-LEG), which no pattern matched, so those commits were
-  // untagged and the batch never graded. No F-G-* line: that grammar gap is B-BATCH-ID-ALIAS-GRAMMAR
-  // (#1116, Langston §10d Q7), not this batch.
-  /\bT-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b/,     // T-W20C-SCALAR-LEG
+  // The first segment needs TWO characters, so a one-letter name (B-R, B-R-FROM-COST) reads as nothing. That is
+  // deliberate: the only id ever filed in that form, B-R-FROM-COST, is RETIRED (Langston, B_EXIT_POLICY_EVALUATOR_
+  // PROBLEM_FRAMING_r3.md:3), and teaching the grader to read it would revive it (B-BATCH-ID-ALIAS-GRAMMAR §7a r4).
+  // ⚠️ A NEW id filed in that form would be UNGRADED, and the only signal is the poller's low-severity untaggedCode warning
+  // (no alert). Its carriers: CLAUDE.md §3.0 tells a namer not to use the form, and the negative fixtures
+  // (batch-id-fixtures.json not_ids; poller.test.mjs ALIAS-G) fail if this line ever starts reading it by accident.
+  /(?<![A-Za-z0-9_-])B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*(?:\.\d+)?\b/,  // B-NAMES, B-GOV, B-GOV-2, B-TEC-SELFHEAL, B-NAMES.1, B-RULES-1e
+  // P31 (CD-A10): the T-* form, which no pattern matched, so those commits were untagged and the batch never graded.
+  /(?<![A-Za-z0-9_-])T-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b/,     // T-W20C-SCALAR-LEG
+  /(?<![A-Za-z0-9_-])R-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b/,     // R-OPENING-RANGE-DEJABREW-EDGE, R-SBT-XSTOCK-PUBLISHED-BASELINE
+  // The F-G family (#1116, Langston §10d Q7). The bare parent F-G is graded as its OWN id (Q1) and is not
+  // aliased to a child: it spans both. Its lookaheads, not its position after F-G-<n>, keep it off F-G-1.
+  /(?<![A-Za-z0-9_-])F-G-\d+[a-z]?\b/,                       // F-G-1, F-G-2
+  /(?<![A-Za-z0-9_-])F-G(?![A-Za-z0-9_])(?!-[A-Za-z0-9])/,   // F-G (the bare parent; never the prefix of F-G-1 or F-Group)
 ];
 
 // Commits that legitimately carry NO batch tag (not code pushes — pre-audit §1.b.i).
@@ -40,8 +65,9 @@ export const HOUSEKEEPING_ONLY_PATHS = [
 ];
 export const HOUSEKEEPING_ONLY_BASENAMES = ['MEMORY.md', 'CLAUDE.md'];
 
-export function extractBatchId(subject) {
-  for (const re of BATCH_ID_PATTERNS) {
+// `patterns` defaults to BATCH_ID_PATTERNS; the order-independence test passes shuffled copies (B-BATCH-ID-ALIAS-GRAMMAR OBJ-2).
+export function extractBatchId(subject, patterns = BATCH_ID_PATTERNS) {
+  for (const re of patterns) {
     const m = subject.match(re);
     if (m) return m[0];
   }
@@ -74,9 +100,9 @@ export function parentBatchId(bid) {
 // NOTE (Langston Step-4 minor): a bracketed/quoted leading id (`[B-GOV-4] …`) returns null because
 // m.index fails on the `[`. Fine under the bare-id-leading convention (pre-audit §5); revisit only
 // if the subject-prefix convention ever changes (it would quietly drop those batches from grading).
-export function extractLeadingBatchId(subject) {
+export function extractLeadingBatchId(subject, patterns = BATCH_ID_PATTERNS) {
   const s = subject.replace(/^\s+/, '');
-  for (const re of BATCH_ID_PATTERNS) {
+  for (const re of patterns) {
     const m = s.match(re);
     if (m && m.index === 0) return m[0];
   }
@@ -96,6 +122,57 @@ export function batchIdToFileRegex(bid) {
   return new RegExp(`(?<![A-Za-z0-9])${flex}(?![._-]?\\d)(?![A-Za-z])`, 'i');
 }
 
+// B-BATCH-ID-ALIAS-GRAMMAR OBJ-1 (#1116): batch-id ALIASES, one batch with two names. The ONE place an
+// equivalence is defined is ALIAS_FILE. PURE (scope A1): config.mjs READS NOTHING. Every caller supplies the
+// file's text, read its own way (the poller at the graded ref, the crew tools from their blob or tree, the
+// tests inline), because config.mjs importing checker.mjs's git readers would be an import cycle on this
+// very module. A loader that degraded to an empty map would grade every aliased batch under two names with
+// no error anywhere, so parseAliasFile THROWS on anything it cannot trust, and every consumer below refuses
+// a missing map rather than treating it as empty.
+export const ALIAS_FILE = 'scripts/governance-checker/batch-id-aliases.json';
+export function parseAliasFile(text) {
+  if (typeof text !== 'string' || text.trim() === '') throw new Error(`${ALIAS_FILE}: empty or unread; refusing (an empty alias map grades one batch under two names)`);
+  let doc;
+  try { doc = JSON.parse(text); } catch (e) { throw new Error(`${ALIAS_FILE}: unparseable JSON (${e.message})`); }
+  const rows = doc && Array.isArray(doc.aliases) ? doc.aliases : null;
+  if (!rows || rows.length === 0) throw new Error(`${ALIAS_FILE}: no "aliases" rows`);
+  const map = new Map();
+  rows.forEach((r, i) => {
+    const where = `${ALIAS_FILE} row ${i + 1}`;
+    for (const k of ['alias', 'canonical', 'ruling']) {
+      if (typeof r?.[k] !== 'string' || r[k].trim() === '') throw new Error(`${where}: missing "${k}" (every row cites the ruling that made it)`);
+    }
+    for (const k of ['alias', 'canonical']) {
+      if (extractLeadingBatchId(r[k]) !== r[k]) throw new Error(`${where}: ${k} "${r[k]}" is not one whole batch id under BATCH_ID_PATTERNS`);
+    }
+    if (r.alias === r.canonical) throw new Error(`${where}: alias equals its canonical ("${r.alias}")`);
+    if (map.has(r.alias)) throw new Error(`${where}: duplicate alias "${r.alias}"`);
+    map.set(r.alias, r.canonical);
+  });
+  for (const [a, c] of map) {
+    if (map.has(c)) throw new Error(`${ALIAS_FILE}: "${a}" maps to "${c}", which is itself an alias; resolution is one step`);
+  }
+  return map;
+}
+function requireAliasMap(aliases, who) {
+  if (!(aliases instanceof Map)) throw new Error(`${who}: no alias map (load ${ALIAS_FILE} with parseAliasFile; a missing map is refused, never read as empty)`);
+}
+// The canonical id for any name; case-exact (REORG-B2.3 is not reorg-B2.3).
+export function resolveBatchId(id, aliases) {
+  requireAliasMap(aliases, 'resolveBatchId');
+  return aliases.get(id) ?? id;
+}
+// Every name of a batch: its canonical id first, then each alias of it.
+export function batchNames(id, aliases) {
+  const canonical = resolveBatchId(id, aliases);
+  return [canonical, ...[...aliases].filter(([, c]) => c === canonical).map(([a]) => a)];
+}
+// A filename matcher for a batch under ALL its names (C-1: a document filed under either name is found from
+// either). Each name keeps batchIdToFileRegex's exact-not-prefix boundaries.
+export function batchNamesToFileRegex(id, aliases) {
+  return new RegExp(batchNames(id, aliases).map((n) => `(?:${batchIdToFileRegex(n).source})`).join('|'), 'i');
+}
+
 // ─────────────────────────────────────────────────────────────────────────────
 // 2. PATH CLASSIFICATION (code vs governance) for commit classification + deadline.
 // ─────────────────────────────────────────────────────────────────────────────
diff --git a/scripts/governance-checker/ledger-rows-preview.mjs b/scripts/governance-checker/ledger-rows-preview.mjs
index bbf0ff283..ef0f1e610 100644
--- a/scripts/governance-checker/ledger-rows-preview.mjs
+++ b/scripts/governance-checker/ledger-rows-preview.mjs
@@ -14,13 +14,14 @@
 //    grep that file for the batch and row before pre-registering.
 import { execFileSync } from 'node:child_process';
 import { computeBatchStates, anchorClosedBatches, applyCutoff } from './poller.mjs';
-import { gitLog, completionReportCommitTime, scopeCommitTime, checkLedgerRows, findGlobDoc, REPO_ROOT } from './checker.mjs';
+import { gitLog, completionReportCommitTime, scopeCommitTime, checkLedgerRows, findGlobDoc, REPO_ROOT, loadAliasesAtGovRef } from './checker.mjs';
 import { ENFORCEMENT_CUTOFF_MS, LEDGER_ROWS, GOV_REF } from './config.mjs';
 
 const ref = GOV_REF; // P58 (6): the one GOV_REF/GOV_BRANCH resolution, config.mjs
 const commits = gitLog(300);
 const sha = execFileSync('git', ['rev-parse', '--short', ref], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
-const { batches } = computeBatchStates(commits);
+const aliases = loadAliasesAtGovRef(); // B-BATCH-ID-ALIAS-GRAMMAR: refuses (throws) if the alias file cannot be read
+const { batches } = computeBatchStates(commits, aliases);
 for (const b of batches) {
   b.completionAddTime = completionReportCommitTime(b.batchId);
   b.scopeAddTime = scopeCommitTime(b.batchId);
diff --git a/scripts/governance-checker/plan-lines-preview.mjs b/scripts/governance-checker/plan-lines-preview.mjs
index f199be85c..d3d8bf856 100644
--- a/scripts/governance-checker/plan-lines-preview.mjs
+++ b/scripts/governance-checker/plan-lines-preview.mjs
@@ -48,7 +48,7 @@
 import { execFileSync } from 'node:child_process';
 import { readFileSync } from 'node:fs';
 import { decidePlanLineTick } from './poller.mjs';
-import { showFileAt, lsTreeNamesAt, REPO_ROOT } from './checker.mjs';
+import { showFileAt, lsTreeNamesAt, REPO_ROOT, setAliasMap, loadAliasesAt } from './checker.mjs';
 import { PLAN_LINE, DOCS, GOV_REF } from './config.mjs';
 
 const args = process.argv.slice(2);
@@ -110,6 +110,7 @@ const FIXTURES = [
 function runFixtures() {
   let bad = 0;
   const sha = '0'.repeat(40);
+  setAliasMap(new Map()); // the fixtures name no aliased batch
   for (const f of FIXTURES) {
     const t = decidePlanLineTick({ enabled: true, refSha: sha, planText: f.planText, names: f.listing ?? LISTING, shadow: false });
     const e = f.expect, problems = [];
@@ -153,5 +154,6 @@ else {
   const names = args.includes('--listing-empty') ? [] : lsTreeNamesAt(sha, DOCS.completion_report.dir);
   console.log(`ref ${ref} @ ${sha} · plan ${planFile ? `from file ${planFile}` : PLAN_LINE.path} · listing ${names.length} entries` +
     ` · PLAN_LINE.enabled in source: ${PLAN_LINE.enabled} (treated as ON here)\n`);
+  loadAliasesAt(sha); // B-BATCH-ID-ALIAS-GRAMMAR: at the same sha as both reads; refuses (throws) if unreadable
   report(decidePlanLineTick({ enabled: true, refSha: sha, planText, names, shadow: false }));
 }
diff --git a/scripts/governance-checker/poller.mjs b/scripts/governance-checker/poller.mjs
index 2dd8c787e..f8239ea49 100644
--- a/scripts/governance-checker/poller.mjs
+++ b/scripts/governance-checker/poller.mjs
@@ -19,7 +19,7 @@ import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
 import { fileURLToPath } from 'node:url';
 import { dirname, join, resolve } from 'node:path';
 import {
-  extractLeadingBatchId, parentBatchId, DEADLINE_HOURS, OPEN_STATE_BACKSTOP_HOURS, OPEN_STATE_MAX_AGE_HOURS,
+  extractLeadingBatchId, resolveBatchId, parentBatchId, DEADLINE_HOURS, OPEN_STATE_BACKSTOP_HOURS, OPEN_STATE_MAX_AGE_HOURS,
   DEFAULT_CLASS, VALID_CLASSES, SHADOW_MODE, ENFORCEMENT_CUTOFF_MS,
   resolveEvidenceOrSentinel,
   EXCEPTIONS_V2_ENABLED, EXCEPTION_CONFIRMERS, EXCEPTION_ACCEPT_BY_TYPE, EXCEPTION_TYPES,
@@ -36,7 +36,7 @@ import {
 import {
   checkBatchDocset, classifyCommit, diffTouchesCoreEngine, readDeclaredClass,
   docPresent, completionReportCommitTime, scopeCommitTime, checkLedgerRows,
-  resolveGovRefSha, showFileAt, lsTreeNamesAt, findGlobDoc, planRowsByBatch, checkPlanState,
+  resolveGovRefSha, showFileAt, lsTreeNamesAt, findGlobDoc, loadAliasesAt, planRowsByBatch, checkPlanState,
 } from './checker.mjs';
 
 const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
@@ -54,14 +54,19 @@ const HOUR_MS = 3600 * 1000;
 
 // Group classified commits into per-batch states.
 // `commits`: [{ date:ISO, subject, files:[] }] newest-first or any order.
-export function computeBatchStates(commits) {
+// `aliases` (B-BATCH-ID-ALIAS-GRAMMAR OBJ-1, REQUIRED): the alias map from batch-id-aliases.json. Each leading id is
+// resolved to its canonical name, so commits made under either name of one batch grade as ONE batch, with one
+// deadline and one doc-set. No map is refused rather than read as empty (an empty map splits every aliased batch).
+export function computeBatchStates(commits, aliases) {
+  if (!(aliases instanceof Map)) throw new Error('computeBatchStates: no alias map (batch-id-aliases.json, parseAliasFile)');
   const states = new Map();
   let untaggedCode = 0;
   for (const c of commits) {
     const { code, governance, housekeepingOnly } = classifyCommit(c.files);
     // B-GOV-4 OBJ-1: grade only a LEADING-token batch-id. A mid-subject reference is contextual,
     // not the commit's own batch, and must not establish/refresh a gradable batch (#350a).
-    const bid = extractLeadingBatchId(c.subject);
+    const lead = extractLeadingBatchId(c.subject);
+    const bid = lead && resolveBatchId(lead, aliases);
     if (!bid) {
       if (code && !housekeepingOnly) untaggedCode++; // C4: untagged CODE push = blind spot
       continue;
@@ -882,7 +887,7 @@ export function decideMalformedAlerts(malformed, openAlertKeys, refSha) {
 // is behind). A listed file is therefore removed from this list one commit BEFORE the file itself is deleted
 // (B-STATUS-BOARD retirement, Langston r8 C-1: `status-board.mjs` left this list in commit 1; the file itself was
 // deleted in commit 2, after the 2026-11-07 13:42Z tick had run commit 1).
-export const DRIFT_LOADED_FILES = ['poller.mjs', 'checker.mjs', 'config.mjs', 'heartbeat-check.mjs', 'census.mjs'];
+export const DRIFT_LOADED_FILES = ['poller.mjs', 'checker.mjs', 'config.mjs', 'heartbeat-check.mjs', 'census.mjs', 'batch-id-aliases.json'];
 // The blob id of one checker file at a ref, or null when the path is absent there. Throws on any other
 // failure (a bad ref, a non-blob at the path, unexpected output) — the caller fails open on a throw.
 function gitBlobAt(ref, file) {
@@ -1111,7 +1116,30 @@ export function tick(nowMs = Date.now()) {
   } else if (act === 'resolve') {
     alertSink.resolve(state.openAlerts[DRIFT_KEY]); delete state.openAlerts[DRIFT_KEY];
   }
-  const { batches, untaggedCode } = computeBatchStates(commits);
+  // B-BATCH-ID-ALIAS-GRAMMAR P-2: the alias map, read AT THE GRADED REF, before anything groups or looks up a batch.
+  // Same contract as the rulebook below (#449): an unreadable or malformed alias file REFUSES the tick with a critical
+  // alert; it never grades with an empty map, which would split every aliased batch in two and page for documents
+  // filed under the other name.
+  let aliases;
+  try {
+    aliases = loadAliasesAt(gradedRefSha);
+  } catch (e) {
+    const ALIAS_KEY = 'gov-aliases-unreadable';
+    const body = `The governance checker could not read its batch-id alias file at ${BRANCH} (${gradedRefSha}): ${String(e.message || e).slice(0, 300)}. ` +
+      `Refusing to grade this tick: grading without it would treat each aliased batch as two batches and report documents filed under the other name as missing. No alerts opened or resolved. Fix the file at the ref.`;
+    if (!state.openAlerts[ALIAS_KEY]) {
+      const id = alertSink.add({ dedupeKey: ALIAS_KEY, severity: 'critical',
+        title: `governance-checker cannot read its batch-id alias file at ${BRANCH} — grading paused`, body }, nowMs);
+      if (id) state.openAlerts[ALIAS_KEY] = id;
+    }
+    state.gradedRefSha = gradedRefSha; // #637: fetch succeeded, so the sha is real
+    state.lastTick = nowMs; saveState(state);
+    return { opened: 0, resolved: 0, untaggedCode: 0, fetchOk: true, aliasesUnreadable: true };
+  }
+  if (state.openAlerts['gov-aliases-unreadable']) {
+    alertSink.resolve(state.openAlerts['gov-aliases-unreadable']); delete state.openAlerts['gov-aliases-unreadable'];
+  }
+  const { batches, untaggedCode } = computeBatchStates(commits, aliases);
   // B-GOV-4 OBJ-3/4: enrich each batch with the shared close-detection primitive (git FIRST-ADD
   // commit time of its completion report + scope), then PIN closed-quiescent batches to their
   // immutable close event BEFORE the grandfather cutoff — so a later leading re-mention of a closed
```

## PART B — CREW TOOLS, INVENTORY, PARITY TEST, POINTER TEXT
```diff
diff --git a/.claude/skills/workflow-hotfix/SKILL.md b/.claude/skills/workflow-hotfix/SKILL.md
index 138b62059..c6444ed3a 100644
--- a/.claude/skills/workflow-hotfix/SKILL.md
+++ b/.claude/skills/workflow-hotfix/SKILL.md
@@ -91,7 +91,7 @@ Implement, commit with explicit paths, push to `migration/aws-supabase`. ⚠️
 ## ⛔ 5. IT STILL GETS A RECORD — a fast path is not a silent one
 - **`CHANGES_AND_FIXES.md`** — symptom, mechanism, fix, blast-radius result, Langston's approval, the deployed sha.
 - **`RUNNING_ISSUES.md`** — open an entry if anything was deferred; **close the entry if this closed it**. If §2 path B turned up other sites or a larger fault, **each gets a named, placed home NOW** (§9.4) — "we'll get to it" is not a disposition.
-- **`BATCH_CATALOG.md`** — one row. **The commit subject leads with the batch-id** (the checker’s `extractBatchId` matches a batch-id ANYWHERE in the subject, so never put a CLOSED or not-yet-existent id in a subject you are only REFERENCING — it grades as a fresh batch needing docs and floods missing-doc alerts). **The change-class lives in the SCOPE FILE header (§2.35), not in the commit subject** — the checker does not read it from there.
+- **`BATCH_CATALOG.md`** — one row. **The commit subject leads with the batch-id** (the forms are `BATCH_ID_PATTERNS` in `scripts/governance-checker/config.mjs`, renamed batches are in `batch-id-aliases.json` beside it, and the checker’s `extractBatchId` matches a batch-id ANYWHERE in the subject, so never put a CLOSED or not-yet-existent id in a subject you are only REFERENCING — it grades as a fresh batch needing docs and floods missing-doc alerts). **The change-class lives in the SCOPE FILE header (§2.35), not in the commit subject** — the checker does not read it from there.
 - **A short completion note**, not a full report: what broke, what was done, how it was verified, what Langston said.
 
 ⚠️ **The lighter doc-set is the ONLY governance concession the hotfix path makes. The audit, the Langston gate and the verification are NOT concessions and are never traded away for speed.**
diff --git a/CLAUDE.md b/CLAUDE.md
index 84375df5f..28e02c36b 100644
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ -69,7 +69,7 @@ A batch is NOT done until every numbered objective from the scope is verifiably
 
 > **Naming note (B65.2, 2026-04-23):** the 11 stages below are **steps**, not phases — system-phase references (Phase 15c, Phase 16, Phase 19) are unchanged.
 
-> **Batch & phase NAMING (governed — the governance checker parses it):** phases `Phase NN`; batches `P<phase>-B<n>`, sub-batches `P19-B6.5a`, letter-named `B-<NAME>`; `B-NEW-NN` stays valid. **Every code or governance commit for a batch STARTS its subject with the batch-id.** ⛔ **Never put a closed or not-yet-existent batch-id ANYWHERE in the subject of a commit that only references it** — the checker matches it anywhere and floods alerts (#350); use a plain subject and cite it in the body. Exempt: commits touching only MEMORY.md, CLAUDE.md or `Cross-Session Briefs/`. *(Full text: `CLAUDE_MD_RULE_HISTORY.md` · `P5-45`.)*
+> **Batch & phase NAMING (governed — the governance checker parses it):** phases `Phase NN`; **batch-id forms: `BATCH_ID_PATTERNS` (`scripts/governance-checker/config.mjs`); renamed batches: `batch-id-aliases.json` beside it.** A first segment needs 2+ characters (`B-R-…` is never graded). **Every code or governance commit for a batch STARTS its subject with the batch-id.** ⛔ **Never put a closed or not-yet-existent batch-id ANYWHERE in the subject of a commit that only references it** — the checker matches it anywhere and floods alerts (#350); use a plain subject and cite it in the body. Exempt: commits touching only MEMORY.md, CLAUDE.md or `Cross-Session Briefs/`. *(Full text: `CLAUDE_MD_RULE_HISTORY.md` · `P5-45`.)*
 
 > **Change-class declaration in the scope header (Kyle directive 2026-06-18 — B-GOV-2; the governance-checker reads this):** every batch's scope file declares its change-class on a header line — `change-class: architecture | non_architecture | sub_batch | hotfix` — written at Step-1 so Langston reviews it before code exists. The checker grades the batch's doc-set against the declared class; an **undeclared (or unparseable) class defaults to the strictest set (architecture) + raises a flag** (fail-closed), and a declared class whose diff touches core engine paths is cross-checked (possible under-declaration → Langston). The class is amendable (a sub-batch that grows re-declares).
 
diff --git a/Claude Comms and Packages/Scope Files/B_XSTOCK_FEE_CONTRACT_SCOPE.md b/Claude Comms and Packages/Scope Files/B_XSTOCK_FEE_CONTRACT_SCOPE.md
index 567c434e4..2b9dc7b5d 100644
--- a/Claude Comms and Packages/Scope Files/B_XSTOCK_FEE_CONTRACT_SCOPE.md	
+++ b/Claude Comms and Packages/Scope Files/B_XSTOCK_FEE_CONTRACT_SCOPE.md	
@@ -148,7 +148,7 @@ Kyle was told on 2026-09-06 this would be scoped inside the batch. **Measurement
 - **Per-class fee dimension exists and is honoured** (`cost-model.ts:114-119`, primary-key `asset_class`). ⇒ no schema change.
 - **Tier automation deliberately deferred to Phase 21** (B-4.5 objective 4). Unchanged → `B-FEE-TIER-RESOLUTION`, POST_AUDIT_ROADMAP Phase 21, ahead of live-mode enablement (Langston 2026-09-06).
 - **Fee watcher** → `B-KRAKEN-FEE-WATCH`, row 2.4-FEE-b, immediately after this batch.
-- **Reward-to-risk from cost** → `B-R-FROM-COST`, CC-C, after row 3n.
+- **Reward-to-risk from cost** → `B-R-FROM-COST`, CC-C, after row 3n. *(Annotated 2026-12-27, B-BATCH-ID-ALIAS-GRAMMAR P-10: that name is RETIRED. The work was renamed `B-EXIT-POLICY-EVALUATOR`, P19 plan row 2.4h, and Langston retired the old name at the rename — `Langston Design Asks/B_EXIT_POLICY_EVALUATOR_PROBLEM_FRAMING_r3.md:3`. Do not cite it as a placement.)*
 
 ---
 
diff --git a/scripts/crew-tooling/closeout.mjs b/scripts/crew-tooling/closeout.mjs
index 6c424e82a..ecd726223 100644
--- a/scripts/crew-tooling/closeout.mjs
+++ b/scripts/crew-tooling/closeout.mjs
@@ -26,6 +26,15 @@ const HERE = dirname(fileURLToPath(import.meta.url));
 const ROOT = join(HERE, '..', '..');
 const cfg = await import(pathToFileURL(join(ROOT, 'scripts/governance-checker/config.mjs')).href);
 const { DOCS, CLASS_DOCSET, REQUIRED_IF, LEDGER_ROWS, PLAN_LINE, batchIdToFileRegex, CHANGE_CLASS_MARKER } = cfg;
+// B-BATCH-ID-ALIAS-GRAMMAR P-7: a batch's documents may be filed under any of its names, so --batch lookups match them all.
+// The alias file is read from the same working tree as config.mjs above, through the checker's own parser; a missing or
+// malformed file REFUSES, naming the file, rather than grading as if the batch had one name.
+function batchFileRegex(id) {
+  let aliases;
+  try { aliases = cfg.parseAliasFile(readFileSync(join(ROOT, cfg.ALIAS_FILE), 'utf8')); }
+  catch (e) { fail(`cannot read the batch-id alias file ${cfg.ALIAS_FILE}: ${e.message.split('\n')[0]}`); }
+  return cfg.batchNamesToFileRegex(id, aliases);
+}
 
 const args = process.argv.slice(2);
 const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
@@ -178,7 +187,7 @@ if (batchId) {
   changed = new Set(ns.map(([, p]) => p)); deleted = ns.filter(([s]) => s === 'D').map(([, p]) => p);
   headFiles = git('ls-tree', '-r', '--name-only', head).split('\n').filter(Boolean);
   // The declared class, read from the scope header with the checker's own marker (imported, never copied); undeclared -> the default class, flagged.
-  const sel = selectScope(headFiles, batchIdToFileRegex(batchId), (p) => git('show', `${head}:${p}`));
+  const sel = selectScope(headFiles, batchFileRegex(batchId), (p) => git('show', `${head}:${p}`));
   const { scope, declared } = sel;
   if (cls && declared && cls !== declared) console.log(`WARNING: --class ${cls} differs from the scope's declared class ${declared} (${scope}); grading --class as asked`);
   if (!cls) { cls = declared || cfg.DEFAULT_CLASS; classSource = declared ? `declared in ${scope}` : `${WHY_TEXT[sel.why](sel)} - graded as the default class, as the checker does`; }
@@ -190,7 +199,7 @@ const codeTouched = changed ? [...changed].filter((p) => /^(server|shared)\//.te
 
 function verdict(key, c) {
   if (!batchId) return null;
-  const re = batchIdToFileRegex(batchId);
+  const re = batchFileRegex(batchId);
   const d = DOCS[key];
   if (d && d.kind === 'file-glob') {
     const hits = headFiles.filter((f) => f.startsWith(`${d.dir}/`) && d.match.test(f.split('/').pop()) && re.test(f.split('/').pop()));
diff --git a/scripts/crew-tooling/gov-checklist.mjs b/scripts/crew-tooling/gov-checklist.mjs
index 29bdf76bd..db69320ce 100644
--- a/scripts/crew-tooling/gov-checklist.mjs
+++ b/scripts/crew-tooling/gov-checklist.mjs
@@ -33,7 +33,21 @@ writeFileSync(join(dir, 'config.mjs'), cfgSrc);
 const C = await import(pathToFileURL(join(dir, 'config.mjs')).href);
 rmSync(dir, { recursive: true, force: true });
 
-const fileRe = C.batchIdToFileRegex(bid);
+// B-BATCH-ID-ALIAS-GRAMMAR P-7: the alias file is materialised AT THE SAME REF as the table above and parsed by that table's
+// own parser, so a document filed under either name of the batch is found. A ref whose table has no alias file (it predates
+// the batch) is graded by its own one-name rule, said so in the output; a ref whose table HAS one refuses if it cannot read it.
+let fileRe, aliasNote;
+if (C.ALIAS_FILE) {
+  let aliases;
+  try { aliases = C.parseAliasFile(git('show', `${sha}:${C.ALIAS_FILE}`)); }
+  catch (e) { die(`cannot read the batch-id alias file ${C.ALIAS_FILE} at ${ref}: ${e.message.split('\n')[0]}`); }
+  fileRe = C.batchNamesToFileRegex(bid, aliases);
+  const names = C.batchNames(bid, aliases);
+  aliasNote = names.length > 1 ? `names searched: ${names.join(', ')} (${C.ALIAS_FILE})` : `no alias for ${bid} in ${C.ALIAS_FILE}`;
+} else {
+  fileRe = C.batchIdToFileRegex(bid);
+  aliasNote = `the table at ${ref} has no alias file; one name searched`;
+}
 let cls = opt('--class'), clsNote = cls ? 'given on the command line' : '';
 let scopePath = null;
 if (!cls) {
@@ -80,7 +94,8 @@ for (const k of set.conditional) if (!(sprint && k === 'phase_19_plan')) add(k,
 rows.push({ k: 'governance_exceptions', where: '1-system-manual/GOVERNANCE_EXCEPTIONS.md (a declared-open row)', status: 'CONDITIONAL', why: 'only if the batch enters OBSERVATION on a progress report: the completion glob cannot match a *_PROGRESS_REPORT.md, so only the open row suspends the deadline', grade: 'ungraded: reviewer' });
 
 console.log(`# Governance checklist — ${bid}`);
-console.log(`ref ${ref} = ${sha} · checker table read at that ref · class ${cls} (${clsNote})${sprint ? ' · sprint row' : ''}\n`);
+console.log(`ref ${ref} = ${sha} · checker table read at that ref · class ${cls} (${clsNote})${sprint ? ' · sprint row' : ''}`);
+console.log(`${aliasNote}\n`);
 console.log('| document | where | status | why | graded by | verdict (updated <sha> / N/A: reason) |');
 console.log('|---|---|---|---|---|---|');
 for (const r of rows) console.log(`| ${r.k} | ${r.where} | ${r.status} | ${r.why} | ${r.grade} | |`);
diff --git a/scripts/governance-checker/batch-id-fixtures.json b/scripts/governance-checker/batch-id-fixtures.json
new file mode 100644
index 000000000..944abf806
--- /dev/null
+++ b/scripts/governance-checker/batch-id-fixtures.json
@@ -0,0 +1,15 @@
+{
+  "_about": "B-BATCH-ID-ALIAS-GRAMMAR P-8/P-13: the shared fixture list every copy of the batch-id grammar outside the checker is pinned against. 'ids' must each read whole from a subject they appear in; 'not_ids' must read as nothing. The checker's own BATCH_ID_PATTERNS (config.mjs) is the reference: batch-ids.test.mjs fails when this list and it disagree.",
+  "ids": [
+    "P19-B6", "P19-B6.5a", "P19-B8.5l",
+    "P19-B-PERPFEED", "P19-B-DROUGHT-2", "P19-B-FEEVIABILITY", "P19-B-RENAME",
+    "P19-REORG-B2.3", "P19-REORG-B3.3x",
+    "reorg-B2", "reorg-B2.1", "reorg-B3.3", "reorg-B3.3x", "reorg-B4.1",
+    "B-NEW-53", "B-NEW-53a", "B79.0n", "B65.2-A",
+    "B-GOV", "B-GOV-4", "B-TEC-SELFHEAL", "B-NAMES.1", "B-RULES-1e", "B-BATCH-ID-ALIAS-GRAMMAR",
+    "T-W20C-SCALAR-LEG",
+    "R-OPENING-RANGE-DEJABREW-EDGE", "R-KRAKEN-OPENING-RANGE", "R-SBT-XSTOCK-PUBLISHED-BASELINE", "R-XSTOCK-PATTERN-TYPE",
+    "F-G-1", "F-G-2", "F-G"
+  ],
+  "not_ids": ["B-R-FROM-COST", "B-Q-NEW-WORK", "B-R", "B-X", "F-Group", "CC-A", "KD-67", "OBJ-4", "Step-4", "Pre-audit", "REORG-B2.3"]
+}
diff --git a/scripts/governance-checker/langston-id-parity.test.mjs b/scripts/governance-checker/langston-id-parity.test.mjs
new file mode 100644
index 000000000..af458b8e4
--- /dev/null
+++ b/scripts/governance-checker/langston-id-parity.test.mjs
@@ -0,0 +1,41 @@
+#!/usr/bin/env node
+// B-BATCH-ID-ALIAS-GRAMMAR P-13 (Q5 ruling, L1 Q5 condition, L2-C3): Langston's memory tool indexes batch-id references
+// in his memory text with its own expression (comms-infra/langston-memory/bin/langston_memory.py, ID_RE). It grades
+// nothing; a form it misses means a memory entry is not indexed under that id. This test makes drift between that
+// expression and the checker's BATCH_ID_PATTERNS VISIBLE: on the shared fixture list it FAILS when the two disagree.
+// ⚠️ It reads the REPO copy only. It cannot see the copy installed on Helsinki, and a green result says nothing about the
+// installed grammar. Infra Claude owns the install; this batch changes neither copy (Q5).
+// Run: node scripts/governance-checker/langston-id-parity.test.mjs   (exit 0 = the repo copy agrees on every fixture)
+import { spawnSync, execFileSync } from 'node:child_process';
+import { readFileSync } from 'node:fs';
+import { dirname, join, resolve } from 'node:path';
+import { fileURLToPath } from 'node:url';
+import { extractBatchId } from './config.mjs';
+
+const HERE = dirname(fileURLToPath(import.meta.url));
+const ROOT = resolve(HERE, '..', '..');
+const TOOL = join(ROOT, 'comms-infra/langston-memory/bin/langston_memory.py');
+const FIX = JSON.parse(readFileSync(join(HERE, 'batch-id-fixtures.json'), 'utf8'));
+let head = '(unknown)';
+try { head = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short=12', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* reported as unknown */ }
+console.log(`REPO COPY ONLY: ${TOOL.slice(ROOT.length + 1)} at ${head} (working tree). This test CANNOT see the copy installed on Helsinki; a green result says nothing about the installed grammar.`);
+const python = ['python3', 'python'].find((p) => spawnSync(p, ['-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)']).status === 0);
+if (!python) { console.log('langston-id-parity: REFUSED - no python3/python on PATH'); process.exit(2); }
+// The module is imported for ID_RE only: its top level defines constants and reads nothing (it acts only under __main__).
+const prog = 'import importlib.util, json, sys\n' +
+  'spec = importlib.util.spec_from_file_location("lm", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)\n' +
+  'subs = json.load(sys.stdin)\n' +
+  'print(json.dumps([[x for x in m.ID_RE.findall("x " + s + " y") if not x.startswith("#")] for s in subs]))\n';
+const subjects = [...FIX.ids, ...FIX.not_ids];
+const r = spawnSync(python, ['-X', 'utf8', '-I', '-c', prog, TOOL], { input: JSON.stringify(subjects), encoding: 'utf8' });
+if (r.status !== 0) { console.log(`langston-id-parity: REFUSED - could not load ID_RE from ${TOOL}: ${r.stderr.trim().split('\n').pop()}`); process.exit(2); }
+const got = JSON.parse(r.stdout);
+const disagree = [];
+subjects.forEach((s, i) => {
+  const js = extractBatchId(`x ${s} y`);
+  const want = js ? [js] : [];
+  if (JSON.stringify(got[i]) !== JSON.stringify(want)) disagree.push(`${s}: memory tool reads ${JSON.stringify(got[i])}, the checker reads ${JSON.stringify(want)}`);
+});
+for (const d of disagree) console.log(`  DISAGREE: ${d}`);
+console.log(`langston-id-parity: ${subjects.length - disagree.length} agree, ${disagree.length} disagree (of ${subjects.length} fixtures; repo copy only)`);
+process.exit(disagree.length ? 1 : 0);
diff --git a/scripts/inventory/batch_ids.py b/scripts/inventory/batch_ids.py
new file mode 100644
index 000000000..6d292b53d
--- /dev/null
+++ b/scripts/inventory/batch_ids.py
@@ -0,0 +1,92 @@
+"""B-BATCH-ID-ALIAS-GRAMMAR P-8: the ONE batch-id grammar and alias table the inventory scripts use.
+
+Python cannot import the checker's config.mjs, so ID_ALTERNATIVES below is a copy of BATCH_ID_PATTERNS, line for line,
+and scripts/inventory/batch_ids.test.mjs FAILS when the two read the shared fixture list
+(scripts/governance-checker/batch-id-fixtures.json) differently. Edit both together.
+The aliases are NOT copied: they are read from scripts/governance-checker/batch-id-aliases.json, the single source,
+resolved from this file's location; a missing or malformed file exits non-zero, naming the file."""
+import json, re, sys
+from pathlib import Path
+
+ALIAS_FILE = Path(__file__).resolve().parents[2] / "scripts" / "governance-checker" / "batch-id-aliases.json"
+
+_G = r"(?<![A-Za-z0-9_-])"  # the checker's left boundary, on every line
+ID_ALTERNATIVES = [
+    _G + r"P\d{1,3}-B\d+(?:\.\d+)?[a-z]?\b",
+    _G + r"P\d{1,3}-B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*\b",
+    _G + r"P\d{1,3}-REORG-B\d+(?:\.\d+)*[a-z]?\b",
+    _G + r"reorg-B\d+(?:\.\d+)*[a-z]?\b",
+    _G + r"B-NEW-\d+[a-z]?\b",
+    _G + r"B\d{2,}\.\d+[a-z]?(?:-[A-Z])?\b",
+    _G + r"B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*(?:\.\d+)?\b",
+    _G + r"T-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b",
+    _G + r"R-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b",
+    _G + r"F-G-\d+[a-z]?\b",
+    _G + r"F-G(?![A-Za-z0-9_])(?!-[A-Za-z0-9])",
+]
+_ALT = "|".join(f"(?:{a})" for a in ID_ALTERNATIVES)
+# A backtick-quoted batch id, as the plan and issue text write them; findall returns the id.
+NAME = re.compile(r"`(" + _ALT + r")`")
+# The same grammar unquoted, for scripts that read ids from running text; findall returns the ids.
+ANY = re.compile(r"(" + _ALT + r")")
+
+
+def is_batch_id(s):
+    return bool(re.fullmatch(_ALT, s))
+
+
+def load_aliases(path=ALIAS_FILE):
+    """alias -> canonical, with the checker's refusals (config.mjs parseAliasFile). Exits 2 on any failure."""
+    def die(msg):
+        print(f"batch_ids: REFUSED - the batch-id alias file {path}: {msg}", file=sys.stderr)
+        sys.exit(2)
+    try:
+        text = Path(path).read_text(encoding="utf-8")
+    except OSError as e:
+        die(f"unreadable ({e})")
+    if not text.strip():
+        die("empty")
+    try:
+        rows = json.loads(text).get("aliases")
+    except (ValueError, AttributeError) as e:
+        die(f"unparseable ({e})")
+    if not isinstance(rows, list) or not rows:
+        die('no "aliases" rows')
+    whole = re.compile(rf"^(?:{_ALT})$")
+    out = {}
+    for i, r in enumerate(rows):
+        for k in ("alias", "canonical", "ruling"):
+            if not isinstance(r, dict) or not isinstance(r.get(k), str) or not r[k].strip():
+                die(f'row {i} missing "{k}"')
+        a, c = r["alias"], r["canonical"]
+        for n in (a, c):
+            if not whole.match(n):
+                die(f"row {i}: {n} is not one whole batch id")
+        if a == c:
+            die(f"row {i}: alias {a} equals its canonical")
+        if a in out:
+            die(f"row {i}: duplicate alias {a}")
+        out[a] = c
+    for a, c in out.items():
+        if c in out:
+            die(f"{a} -> {c}, which is itself an alias (no chains)")
+    return out
+
+
+def canonical(name, aliases):
+    return aliases.get(name, name)
+
+
+if __name__ == "__main__":
+    # Test hook for batch_ids.test.mjs: read subjects as JSON on stdin, print what NAME reads from each, backtick-quoted.
+    if sys.argv[1:] == ["--read"]:
+        subjects = json.load(sys.stdin)
+        print(json.dumps([NAME.findall(f"`{s}`") for s in subjects]))
+    elif sys.argv[1:] == ["--read-text"]:
+        subjects = json.load(sys.stdin)
+        print(json.dumps([[ANY.findall(f"x {s} y"), is_batch_id(s)] for s in subjects]))
+    elif sys.argv[1:2] == ["--aliases"] and len(sys.argv) <= 3:
+        print(json.dumps(load_aliases(*sys.argv[2:3]), sort_keys=True))
+    else:
+        print("usage: batch_ids.py --read|--read-text < subjects.json | --aliases [path]", file=sys.stderr)
+        sys.exit(64)
diff --git a/scripts/inventory/dup_sweep.py b/scripts/inventory/dup_sweep.py
index 261da9b27..442b8471f 100644
--- a/scripts/inventory/dup_sweep.py
+++ b/scripts/inventory/dup_sweep.py
@@ -1,6 +1,11 @@
 """Sweep for plan rows the extractor dropped because a row id is reused. For every PHASE_19_PLAN table row
 (read at the ref) name its primary batch and check whether the inventory holds it by key, name, or any text."""
 import io, json, re, os, subprocess, collections
+import sys as _sys, os as _os
+_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
+from batch_ids import ANY as _BATCH_ANY
+# B-BATCH-ID-ALIAS-GRAMMAR P-8: a batch id by the one grammar, or a finding id (F-1, F-A(b)), whichever comes first.
+PRIMARY = re.compile(r"(" + _BATCH_ANY.pattern[1:-1] + r"|F-[0-9A-F](?:\([a-z]\))?)")
 HERE = os.path.dirname(os.path.abspath(__file__))
 REPO = r"C:\DawnTraderV3-new"
 subprocess.check_call(["git", "-C", REPO, "fetch", "-q", "origin"])
@@ -39,7 +44,7 @@ for t in tables:
     print(f"\n# table L{t['start']}: {t['header']}")
     for n, c in t["rows"]:
         rid = re.sub(r"[*`~]", "", c[0]).strip()
-        m = re.search(r"(B-[A-Z0-9][A-Z0-9-]+|P19-B[0-9][0-9.a-z]*|F-G-[0-9]|F-[0-9A-F](?:\([a-z]\))?)", " ".join(c[:2]))
+        m = PRIMARY.search(" ".join(c[:2]))
         nm = m.group(1) if m else ""
         held = (nm and (nm in keys or nm in names)) or (f"row:{rid}" in keys and not nm)
         in_blob = bool(nm) and nm in blob
diff --git a/scripts/inventory/inventory.py b/scripts/inventory/inventory.py
index 44cf2a0f2..3a18d7649 100644
--- a/scripts/inventory/inventory.py
+++ b/scripts/inventory/inventory.py
@@ -12,7 +12,9 @@ def read(name):
 
 DONE_PAT = re.compile(r"✅\s*\**\s*(DONE|CLOSED|SHIPPED|COMPLETE)|\bCLOSED\s+20\d\d-\d\d-\d\d|~~[^~]{0,80}~~\s*\|", re.I)
 OPEN_HINT = re.compile(r"not started|PLACED|held|queued|OPEN|IN FLIGHT|OBSERVATION|deferred|blocked|pending|TODO|next", re.I)
-NAME_PAT = re.compile(r"`((?:B|P\d+|T|F)-[A-Z0-9][A-Z0-9._\-]+)`")
+import sys as _sys, os as _os
+_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
+from batch_ids import NAME as NAME_PAT  # B-BATCH-ID-ALIAS-GRAMMAR P-8: the one grammar, pinned to the checker's
 ISSUE_PAT = re.compile(r"`?#(\d{3,4})`?")
 OWNER_PAT = re.compile(r"\b(CC-A|CC-B|CC-C|CC-INFRA|Infra Claude|Langston|Kyle|Coltrane)\b")
 
diff --git a/scripts/inventory/issues_deep.py b/scripts/inventory/issues_deep.py
index 3786755a1..89970555e 100644
--- a/scripts/inventory/issues_deep.py
+++ b/scripts/inventory/issues_deep.py
@@ -20,7 +20,9 @@ FOLDED = re.compile(r"FOLD(ED)?\s+(INTO|IN)\b|folded into|absorbed into|ABSORBED
 SUPERSEDED = re.compile(r"SUPERSEDED BY|superseded", re.I)
 HOME_LINE = re.compile(r"\bHOME\b[^\n]{0,260}")
 HOME_ROW = re.compile(r"\brow\s+[*`\s]*([0-9][0-9A-Za-z.\-]*[0-9A-Za-z])")
-HOME_NAME = re.compile(r"`((?:B|F|P\d+|T)-[A-Z0-9][A-Z0-9._\-]+)`")
+import sys as _sys, os as _os
+_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
+from batch_ids import NAME as HOME_NAME  # B-BATCH-ID-ALIAS-GRAMMAR P-8: the one grammar, pinned to the checker's
 
 starts = [(i, m) for i, l in enumerate(lines) for m in [HEAD.match(l)] if m]
 res = []
diff --git a/scripts/inventory/status_pass.py b/scripts/inventory/status_pass.py
index 376713897..5c0f3161b 100644
--- a/scripts/inventory/status_pass.py
+++ b/scripts/inventory/status_pass.py
@@ -10,6 +10,9 @@ HELPFUL items the far hits are read too — a missed close there costs attention
 Every hit is a LEAD for a reader, never a verdict.   Usage: python status_pass.py [ref]
 """
 import io, json, re, os, sys, subprocess
+import sys as _sys, os as _os
+_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
+from batch_ids import ANY as BATCH_ANY
 HERE = os.path.dirname(os.path.abspath(__file__))
 REPO = os.environ.get("DT_REPO", r"C:\DawnTraderV3-new")
 REF = sys.argv[1] if len(sys.argv) > 1 else "origin/migration/aws-supabase"
@@ -47,7 +50,7 @@ def nearest(body, pos):
     return abs(m.start() - pos), body[max(0, m.start() - 70):m.start() + 110].replace("\n", " ")
 hits = []
 for n, rid, body in trows:
-    names = set(re.findall(r"(B-[A-Z0-9][A-Z0-9-]+|P19-B[0-9][0-9.a-z]*|F-G-[0-9])", body))
+    names = set(BATCH_ANY.findall(body))  # B-BATCH-ID-ALIAS-GRAMMAR P-8: the one grammar
     for i in open_items:
         b = fb(i)
         own = bool(i.get("row")) and i["row"] == rid and rid_count[rid] == 1
diff --git a/scripts/inventory/unify.py b/scripts/inventory/unify.py
index 443982b73..10aea2171 100644
--- a/scripts/inventory/unify.py
+++ b/scripts/inventory/unify.py
@@ -13,11 +13,13 @@ OUT = r"C:\Users\kyleg\AppData\Local\Temp\claude\C--DawnTraderV3-new\0fe1c46a-a3
 def rd(n): return io.open(os.path.join(R, n), encoding="utf-8").read()
 def clean(t, n=420): return re.sub(r"\s+", " ", re.sub(r"[*`⭐⛔⚠️✅★⇒~>|]+", " ", t)).strip()[:n]
 
-NAME = re.compile(r"`((?:B|P\d+|T|F)-[A-Z0-9][A-Z0-9._\-]+)`")
-EQUIV = {  # Langston-ruled equivalences
-    "B-GRID-REPRESENTABILITY": "F-G-1", "B-EXIT-TRANSACTABLE-SIDE": "F-G-2",
-    "B-ATR-SOURCE-FIX": "P19-B8.5l",
-}
+import sys as _sys, os as _os
+_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
+from batch_ids import NAME, load_aliases, canonical, is_batch_id
+# B-BATCH-ID-ALIAS-GRAMMAR P-8: the grammar and the Langston-ruled BATCH equivalences come from the one source the checker
+# reads (scripts/governance-checker/batch-id-aliases.json, via batch_ids.py); this file held its own copy until then.
+# ISSUE_EQUIV / ALIAS below map ISSUE numbers, not batch ids, and stay here.
+ALIASES = load_aliases()
 ISSUE_EQUIV = {"560": "377", "581": "P19-B8.5l"}
 ALIAS = {"594": None, "983": "984"}  # #648 was renumbered FROM #594 (a different, closed issue); #984 from #983
 
@@ -35,7 +37,7 @@ for h, txt, rows in PT:
         body = " | ".join(c[1:])
         lead = re.sub(r"^[\s*⭐⛔⚠️✅★]+", "", c[1])
         nm = [NAME.match(lead).group(1)] if NAME.match(lead) else []   # its OWN identifier, never one it mentions
-        name = EQUIV.get(nm[0], nm[0]) if nm else ""
+        name = canonical(nm[0], ALIASES) if nm else ""
         prim = re.search(r"\(`?#(\d{3,4})`?", c[1])
         stcell = c[-1] if h == 31 else (c[3] if len(c) > 3 else "")
         items.append({"key": name or f"row:{rid}", "name": name, "row": rid, "phase": "19",
@@ -88,7 +90,7 @@ for tl, own in [("CC_A_SESSION_TASK_LIST.md", "CC-A"), ("CC_B_SESSION_TASK_LIST.
         if not re.match(r"^(\d+[a-z]?\.|[-*])\s", t): continue
         nm = NAME.findall(t)
         if not nm: continue
-        name = EQUIV.get(nm[0], nm[0])
+        name = canonical(nm[0], ALIASES)
         items.append({"key": name, "name": name, "row": "", "phase": "tasklist", "primary_issue": "",
                       "status_text": clean(t, 160), "text": clean(t), "src": f"{tl}:{ln}", "owner": own})
 
@@ -106,8 +108,8 @@ for it in items:
     h = it.get("declared_home") or ""
     if h in row_to_key:
         it["key"] = row_to_key[h]
-    elif re.match(r"^(B|F|P\d+|T)-", h):
-        it["key"] = EQUIV.get(h, h)
+    elif is_batch_id(h):
+        it["key"] = canonical(h, ALIASES)
     elif it["primary_issue"] in issue_to_key:
         it["key"] = issue_to_key[it["primary_issue"]]
 
diff --git a/scripts/pm/test-slot-check.mjs b/scripts/pm/test-slot-check.mjs
index d970ea43f..b97bb124c 100644
--- a/scripts/pm/test-slot-check.mjs
+++ b/scripts/pm/test-slot-check.mjs
@@ -23,6 +23,9 @@ const REC = '1-system-manual/pm/slot-checks/20261105T000000Z_CC-A_fixture.md';
 let failed = 0, total = 0;
 function check(name, ok, detail = '') { total++; if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? '\n      ' + String(detail).split('\n').slice(0, 6).join('\n      ') : ''}`); }
 const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
+// B-BATCH-ID-ALIAS-GRAMMAR P-7 / A-9: slot-check needs NO alias map. It compares ids as written (idsInCell against the plan's
+// own cells) and makes no document lookup; a lookup added here would need the alias file loaded first (checker.mjs aliasMap).
+check('A-9 slot-check makes no document lookup, so it needs no alias map', !/findGlobDoc|findEntryDoc|docPresent|aliasMap|loadAliases|batchNames/.test(readFileSync(SLOT_CHECK, 'utf8')));
 const root = mkdtempSync(join(tmpdir(), 'pm-slot-test-'));
 let seq = 0;
 const fresh = (label) => { const d = join(root, `${label}-${++seq}`); mkdirSync(d, { recursive: true }); return d; };
```
