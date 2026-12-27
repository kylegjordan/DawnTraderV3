// B-GOV governance-checker — live poller (the always-on watcher layer).
// Runs as a systemd TIMER tick (NOT a while-true daemon — Item 4). Each tick:
//   fetch → classify new commits → update open-batch state → decide alerts → write/resolve
//   via the existing system-alerts CLI on staging → persist state → exit.
//
// 🚨 SCAFFOLDING / ACTIVATION NOTE (§9.1): the DECISION LOGIC below (computeBatchStates,
//    decideAlerts) is pure + unit-tested. The SIDE-EFFECT wrappers (gitFetch, alertSink,
//    state IO) only run once DEPLOYED to a LOCAL clone on the box with the systemd unit
//    installed. Until deployed + Langston Step-4 approved, this poller is INERT.
//
// DEPLOY CONSTRAINTS (Langston conditions):
//   C6  — repo MUST be a plain local clone (NOT the gdrive FUSE mount) or pure GitHub API.
//   C5  — open-batch STATE (this file's state json) is the source of truth for "closed",
//         never alert.acknowledged_at (ack ≠ resolve).
//   Item4 — own systemd unit/timer, isolated from the dawntrader node event loop.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import {
  extractLeadingBatchId, resolveBatchId, parentBatchId, DEADLINE_HOURS, OPEN_STATE_BACKSTOP_HOURS, OPEN_STATE_MAX_AGE_HOURS,
  DEFAULT_CLASS, VALID_CLASSES, SHADOW_MODE, ENFORCEMENT_CUTOFF_MS,
  resolveEvidenceOrSentinel,
  EXCEPTIONS_V2_ENABLED, EXCEPTION_CONFIRMERS, EXCEPTION_ACCEPT_BY_TYPE, EXCEPTION_TYPES,
  UMBRELLA_NOT_IMPLEMENTED, CLASS_OVERRIDE_VALUE,
  EXCEPTIONS_MALFORMED_PREFIX, EXCEPTIONS_MALFORMED_TYPE_CAP, EXCEPTIONS_MALFORMED_BID_CAP,
  GOV_REF, PLAN_LINE, DOCS,
  WEEKLY_CENSUS_ENABLED, MISTAKE_PASS_ENABLED, CENSUS_HOUR_UTC, isoWeek, writeStateAtomic,
} from './config.mjs';
import {
  runCensus, censusCounts, censusLists, censusMetadata, censusAlert, tallyMistakes, mistakePassAlert,
  gitReaders as censusGitReaders, writeCensusBoxFile,
  CENSUS_KEY_PREFIX, MISTAKEPASS_KEY_PREFIX, CENSUS_FAILED_KEY, MISTAKEPASS_FAILED_KEY,
} from './census.mjs';
import {
  checkBatchDocset, classifyCommit, diffTouchesCoreEngine, readDeclaredClass,
  docPresent, completionReportCommitTime, scopeCommitTime, checkLedgerRows,
  resolveGovRefSha, showFileAt, lsTreeNamesAt, findGlobDoc, loadAliasesAt, planRowsByBatch, checkPlanState,
} from './checker.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, '..', '..');
// P58 (6): ONE resolution of GOV_REF/GOV_BRANCH, in config.mjs; BRANCH stays as its alias here. Every REF
// READ in a tick uses the sha resolved from it (gradedRefSha), never this symbolic name (P58 (5)).
const BRANCH = GOV_REF;
const STATE_FILE = process.env.GOV_STATE_FILE || join(SCRIPT_DIR, '.gov-checker-state.json');
const STAGING = process.env.GOV_STAGING || 'deploy@188.245.193.8';
const STAGING_REPO = process.env.GOV_STAGING_REPO || '/home/deploy/dawntrader';

const HOUR_MS = 3600 * 1000;

// ── PURE DECISION LOGIC (unit-tested; no IO) ───────────────────────────────────

// Group classified commits into per-batch states.
// `commits`: [{ date:ISO, subject, files:[] }] newest-first or any order.
// `aliases` (B-BATCH-ID-ALIAS-GRAMMAR OBJ-1, REQUIRED): the alias map from batch-id-aliases.json. Each leading id is
// resolved to its canonical name, so commits made under either name of one batch grade as ONE batch, with one
// deadline and one doc-set. No map is refused rather than read as empty (an empty map splits every aliased batch).
export function computeBatchStates(commits, aliases) {
  if (!(aliases instanceof Map)) throw new Error('computeBatchStates: no alias map (batch-id-aliases.json, parseAliasFile)');
  const states = new Map();
  let untaggedCode = 0;
  for (const c of commits) {
    const { code, governance, housekeepingOnly } = classifyCommit(c.files);
    // B-GOV-4 OBJ-1: grade only a LEADING-token batch-id. A mid-subject reference is contextual,
    // not the commit's own batch, and must not establish/refresh a gradable batch (#350a).
    const lead = extractLeadingBatchId(c.subject);
    const bid = lead && resolveBatchId(lead, aliases);
    if (!bid) {
      if (code && !housekeepingOnly) untaggedCode++; // C4: untagged CODE push = blind spot
      continue;
    }
    if (!states.has(bid)) {
      states.set(bid, { batchId: bid, firstCode: null, lastCode: null, hasGovernance: false, _files: new Set() });
    }
    const s = states.get(bid);
    const t = Date.parse(c.date);
    if (code) {
      if (s.firstCode === null || t < s.firstCode) s.firstCode = t;
      if (s.lastCode === null || t > s.lastCode) s.lastCode = t;
    }
    if (governance) s.hasGovernance = true;
    for (const f of c.files) s._files.add(f); // B-GOV-2 OBJ-2: accumulate changed files for the path heuristic
  }
  // #508: a SUB-batch's governance push satisfies its PARENT's deadline obligation. The
  // P19-B8.4 false-overdue (twice-fired ad272ec6/ef35af7a): "P19-B8.4 Part-2a" code was
  // governed under the P19-B8.4b close, a DIFFERENT id here, so the parent's deadline never
  // cleared. Propagate hasGovernance child→parent (transitively), ONLY when the parent
  // itself exists as a graded batch. Scope: hasGovernance's sole consumer is the deadline
  // check — doc-set grading is untouched (each batch still owes its own docs).
  propagateGovernanceToParents([...states.values()]);
  // materialize files (OBJ-2) and drop the Set
  const batches = [...states.values()].map((s) => ({ ...s, files: [...s._files], _files: undefined }));
  return { batches, untaggedCode };
}

// B-GOV-3 OBJ-1: GRANDFATHER CUTOFF (pure, exported for unit test). A batch is enforceable iff
// its code CLOSES at/after the cutoff — keyed on lastCode (NOT firstCode) so a straddler that
// started before go-live but closes after is STILL enforced (Langston Step-2); a batch with no
// determinable code-close (lastCode null = code aged out of the window / governance-only) is
// grandfathered. ★ Used ONLY by the live tick — the Obj-3 backtest never calls it, so it grades
// historical fixtures with the cutoff bypassed (Langston Catch #1).
export function applyCutoff(batches, cutoffMs) {
  return batches.filter((b) => b.lastCode !== null && b.lastCode >= cutoffMs);
}

// B-GOV-4 OBJ-3: pin a CLOSED-QUIESCENT batch's enforcement timestamp to its completion-report
// FIRST-ADD (the immutable close event), so a later commit that merely LEADS with the closed id
// (e.g. `B-NEW-40 soak finding: …` touching scripts/) can no longer refresh lastCode and
// un-grandfather it (the #350 root vector). A re-open (the batch's LATEST scope first-add — see
// scopeCommitTime/Math.max — STRICTLY after the report first-add, i.e. a NEW scope rev filed
// post-close) is NOT closed-quiescent → keeps its real recent lastCode → re-enrolls. Also surfaces
// `hasCompletionReport` — the OBJ-4 doc-set SENTINEL (same shared primitive, no split-brain).
// PURE: caller injects `completionAddTime`/`scopeAddTime` (git first-add ms) onto each batch, so
// this is unit-testable without git. No scope-file requirement (empirically many legitimately-
// closed batches have no in-repo scope → requiring one would cry-SILENCE them; pre-audit §5).
export function anchorClosedBatches(batches) {
  for (const b of batches) {
    const closed = b.completionAddTime != null;
    const reopened = closed && b.scopeAddTime != null && b.scopeAddTime > b.completionAddTime; // strict >
    b.hasCompletionReport = closed;
    if (closed && !reopened) {
      b.lastCode = b.completionAddTime; // pin to the immutable close event
      // #605: ALSO pin the deadline's CLEAR-condition, not just its TRIGGER.
      // CITED BY SYMBOL + QUOTE, NOT BY LINE (Langston Step-4 ①): the first version of this
      // comment carried line numbers taken from the PRE-EDIT file — uniformly 28 short, the exact
      // net of this commit's own hunks — so a reader following them landed in the wrong guard.
      // Line numbers in a comment are self-staling: correct when typed, wrong 40 lines later in
      // the SAME edit. Symbols and quotes cannot rot.
      //   • `computeBatchStates` writes it WINDOW-SCOPED inside the `-n300` loop:
      //     `if (governance) s.hasGovernance = true;`
      //   • this function pins `lastCode` WHOLE-HISTORY: "pin to the immutable close event"
      //   ⇒ the anchor pinned the TRIGGER and left the CLEAR-condition drifting. Once a closed
      //     batch's governance commit scrolled out of the window, `hasGovernance` flipped false,
      //     `decideAlerts` block (1) — whose clear is `toResolveKeys.push(deadlineKey)` under an
      //     `if (s.hasGovernance)` test — stopped resolving, the `Governance overdue:` mint
      //     re-opened it with a freshly
      //     recomputed age, and an operator's out-of-band resolve was then dropped by the
      //     store-reconcile (`for (const k of decideStaleOpenAlertDrops(...)) delete
      //     state.openAlerts[k]`, #352's deliberate fail-open) ⇒ re-mint every tick, unclearable.
      // SAFE BECAUSE SELF-REVOKING, by construction rather than by care: `closed` derives from
      // `completionReportCommitTime` → `findGlobDoc` → `git ls-tree GOV_REF` — presence AT THE
      // REF, not history ("null if the doc is absent at GOV_REF"). Delete the report and `closed`
      // goes false, the pin lapses, window behaviour returns. A HOLLOWED (not deleted) report is
      // NOT caught: the live docgap block grades PRESENCE only (docPresent); isHollowFile and
      // preAuditStructure are called only by backtest.mjs. A hollowed completion report keeps the
      // pin — residual homed at B-GOV-LEDGER-GRADE (#1099). (B-PLAN-CURRENCY-CHECK P47.)
      b.hasGovernance = true;
    }
  }
  // ★ REQUIRED (Langston Step-1): re-propagate AFTER the pin, or this silently regresses #508.
  // ORDER IS THE WHOLE POINT — `propagateGovernanceToParents` runs INSIDE `computeBatchStates`,
  // and `anchorClosedBatches` is called LATER in the tick. So pinning a closed sub-batch's
  // `hasGovernance` after that pass would leave its PARENT unsatisfied — exactly the P19-B8.4
  // false-overdue #508 was built to kill — and it throws nothing, because a removed writer with a
  // surviving reader is silent (§9.5(a-ii)). The existing propagation tests inject states directly,
  // so they cannot catch it. Kept INSIDE the function that breaks the invariant so a caller adding
  // a second call site cannot forget it. Idempotent: only ever sets true.
  return propagateGovernanceToParents(batches);
}

// #605: extracted from computeBatchStates so it can run a SECOND time after anchorClosedBatches
// pins hasGovernance. PURE apart from the flags it sets on the passed batches; idempotent.
export function propagateGovernanceToParents(batches) {
  const index = new Map(batches.map((b) => [b.batchId, b]));
  for (const s of index.values()) {
    if (!s.hasGovernance) continue;
    for (let p = parentBatchId(s.batchId); p; p = parentBatchId(p)) {
      const ps = index.get(p);
      if (ps) ps.hasGovernance = true;
    }
  }
  return batches;
}

// B-GOV-4 OBJ-4b: decide which ORPHANED doc-gap alerts to resolve vs keep. An alert opened while a
// batch was in-window gets stranded once the batch leaves the `-n300` window (decideAlerts no
// longer iterates it → its key never re-enters toResolveKeys → re-surfaces forever; the P19-B6.6
// symptom). Resolve such orphans — but RE-VERIFY first via the injected `verify(bid,doc)` (the live
// tick passes a whole-tree GOV_REF check), NEVER blind-resolve: a genuinely-missing doc on a closed
// batch that merely aged out must STAY surfaced (Langston Step-2 Finding 2 — no cry-silence). PURE.
// B-PLAN-CURRENCY-CHECK P37: a 6th verifier for the plan-state rule's PER-LEG keys (`gov-planline:<bid>:s4|s5`).
// There is no window to age out of — the rule enrols from the plan — so an orphan is a key whose leg this tick did
// not grade: its id left the plan, lost its report, or its section stopped carrying it. `verifyPlanLine(bid, leg)`
// returns null for a leg graded this tick (decidePlanLineAlerts owns it: skipped here), true when the leg is not
// required at the ref (RESOLVE — verified, never blind), false to KEEP. The default, and what the tick passes
// when the flag is off, the plan is unreadable or the listing is empty, is () => false: FREEZE (Q16).
export function decideOrphanSweep(openAlertKeys, enforceableIds, verify, isClassDeclared = () => false, verifyLedgerRow = () => false, verifyPlanLine = () => false) {
  const resolve = [], keep = [];
  for (const key of openAlertKeys) {
    const docgap = /^gov-docgap:(.+):([^:]+)$/.exec(key);
    if (docgap) {
      const bid = docgap[1], doc = docgap[2];
      if (enforceableIds.has(bid)) continue;   // still in-window → handled by decideAlerts
      (verify(bid, doc) ? resolve : keep).push(key);
      continue;
    }
    // OBJ-2 (B-GOV-ORPHAN-CLASS): classundeclared orphans (out-of-window) — previously skipped here,
    // so a reclassified/parent-ride batch re-minted gov-classundeclared forever once it aged past the
    // window. Resolve when the batch's class IS declared (scope header OR a confirmed class-override);
    // keep it when genuinely undeclared (no cry-silence).
    const cls = /^gov-classundeclared:(.+)$/.exec(key);
    if (cls) {
      const bid = cls[1];
      if (enforceableIds.has(bid)) continue;   // still in-window → handled by decideAlerts
      (isClassDeclared(bid) ? resolve : keep).push(key);
      continue;
    }
    // B-TASK-LIST-SLOT (#1009): a ledger-row alert whose batch left the window gets the same
    // re-verify-never-blind-resolve treatment as a doc-gap. With no verifier injected the default is
    // KEEP — an un-wired caller can strand an alert, never silently clear a real gap.
    const lrow = /^gov-ledgerrow:(.+):([^:]+)$/.exec(key);
    if (lrow) {
      const bid = lrow[1], row = lrow[2];
      if (enforceableIds.has(bid)) continue;   // still in-window → handled by decideAlerts
      (verifyLedgerRow(bid, row) ? resolve : keep).push(key);
      continue;
    }
    // P37: the per-leg regex, bid in group 1 — so `gov-planline:<bid>:s4` is verified by its bid, never as
    // '<bid>:s4'. The three singletons (`gov-planline-unreadable`, `-listing-empty`, `-malformed`) use a
    // hyphen, never match here, and are owned by the tick (N7).
    const pl = PLANLINE_LEG_RE.exec(key);
    if (pl) {
      const v = verifyPlanLine(pl[1], pl[2]);
      if (v === null) continue;               // graded this tick → decidePlanLineAlerts owns it
      (v ? resolve : keep).push(key);
      continue;
    }
    // other orphan key types are not swept here
  }
  return { resolve, keep };
}

// OBJ-4 (B-GOV-ORPHAN-CLASS) pure core: given the openAlerts dedup cache (dedupeKey→alertId) and the
// set of alert-ids that are still LIVE in the store (active/scheduled), return the cache keys whose id
// is no longer live and must be dropped. `liveIds === null` (store unreadable) → drop NOTHING
// (FAIL-OPEN: a store hiccup must never blind-prune a genuinely-open alert). PURE — the tick wraps it.
// B-TASK-LIST-SLOT (#1009): the orphan-sweep verifier for ledger-row alerts, built here so it is unit-tested
// rather than living only inside tick(). An aged-out alert is satisfied when the row is present, the report no
// longer grades (null), the row name is no longer in LEDGER_ROWS (undefined), or a confirmed N/A exists.
export function makeVerifyLedgerRow(naConfirmed, check = checkLedgerRows) {
  return (bid, row) => check(bid)[row] !== false || naConfirmed.has(`${bid}:${row}`);
}

export function decideStaleOpenAlertDrops(openAlerts, liveIds) {
  if (!liveIds) return [];
  return Object.entries(openAlerts).filter(([, id]) => !liveIds.has(id)).map(([k]) => k);
}

// Decide which alerts to OPEN and which to RESOLVE, given batch states + declared
// exceptions (open/umbrella/na) + now. Pure: returns intents, performs no IO.
// `exceptions`: { open:Set<batchId>, openSince:Map<batchId,ms>, naConfirmed:Set<`batchId:doc`> }
export function decideAlerts(batchStates, exceptions, nowMs, opts = {}) {
  const deadlineMs = (opts.deadlineHours ?? DEADLINE_HOURS) * HOUR_MS;
  const backstopMs = (opts.backstopHours ?? OPEN_STATE_BACKSTOP_HOURS) * HOUR_MS;
  const maxAgeMs = (opts.maxOpenAgeHours ?? OPEN_STATE_MAX_AGE_HOURS) * HOUR_MS;
  const shadow = opts.shadow ?? SHADOW_MODE;            // OBJ-5d: shadow downgrades to info
  const coreCheck = opts.coreEngineCheck || diffTouchesCoreEngine; // OBJ-2 (injectable for tests)
  const confirmedOverride = opts.confirmedOverride || (() => false); // B-GOV-ORPHAN-CLASS OBJ-1 (injectable)
  const sev = (level) => (shadow ? 'info' : level);
  const open = exceptions.open || new Set();
  const openSince = exceptions.openSince || new Map();
  const na = exceptions.naConfirmed || new Set();
  const toOpen = [];
  const toResolveKeys = [];

  for (const s of batchStates) {
    const declaredOpen = open.has(s.batchId);
    const klass = s.declaredClass || DEFAULT_CLASS;

    // (0a) OBJ-1: class undeclared → fail-closed to strictest + a low-sev flag.
    const classKey = `gov-classundeclared:${s.batchId}`;
    if (s.classDeclared === false) {
      toOpen.push({
        dedupeKey: classKey, severity: sev('info'),
        title: `Change-class undeclared for ${s.batchId} — defaulting to strictest (architecture)`,
        body: `Batch ${s.batchId} has no parseable change-class in its scope header; the checker is grading it against the architecture doc-set. Declare 'change-class:' in the scope header to grade it correctly.`,
      });
    } else if (s.classDeclared === true) {
      toResolveKeys.push(classKey);
    }

    // (0b) OBJ-2: path-heuristic under-declaration guard.
    const underKey = `gov-underdeclared:${s.batchId}`;
    // OBJ-1 (B-GOV-ORPHAN-CLASS) suppress-at-source: a confirmed class-override IS Langston answering
    // "is this class right?", so it must NOT re-open underdeclared. Guard the OPEN condition (do NOT
    // push to toResolveKeys downstream — that add-then-resolves every tick and flaps). The existing
    // `else` resolves it. (Langston Step-2 correction.)
    if (klass !== 'architecture' && s.files && coreCheck(s.files) && !confirmedOverride(s.batchId)) {
      toOpen.push({
        dedupeKey: underKey, severity: sev('warning'),
        title: `Possible under-declared class: ${s.batchId} declared '${klass}' but its diff touches core engine paths`,
        body: `Batch ${s.batchId} is declared '${klass}', but its changed files touch core engine code (strategy-engine / MCE / SQE / TEC / regime / signal orchestrator). Confirm the class is right (it may need 'architecture' so SYSTEM_MANUAL + SIM are required) — Langston to judge.`,
      });
    } else {
      toResolveKeys.push(underKey);
    }

    // (1) Deadline alert (C8: clears on FIRST governance push).
    const deadlineKey = `gov-deadline:${s.batchId}`;
    if (s.hasGovernance) {
      toResolveKeys.push(deadlineKey); // first governance push clears the deadline obligation
    } else if (!declaredOpen && s.lastCode !== null && nowMs - s.lastCode > deadlineMs) {
      toOpen.push({
        dedupeKey: deadlineKey, severity: sev('warning'),
        title: `Governance overdue: ${s.batchId} code pushed ${Math.round((nowMs - s.lastCode) / HOUR_MS)}h ago, no governance push`,
        body: `Batch ${s.batchId} had a code push but no governance-bearing push within ${opts.deadlineHours ?? DEADLINE_HOURS}h. Either close it (push the completion report + doc updates) or declare it OPEN in GOVERNANCE_EXCEPTIONS.md.`,
      });
    }

    // (2) Stale-open route (C3 + OBJ-4c: OPEN can't be a silent permanent bypass).
    if (declaredOpen) {
      const since = openSince.get(s.batchId);
      const malKey = `gov-malformed-open:${s.batchId}`;
      if (since == null) {
        // OBJ-4c hole (Langston Step-4): an OPEN with no parseable since-date suspends the
        // deadline forever AND defeats both backstops silently. Surface it loudly instead of
        // letting a one-char date typo buy infinite suspension.
        toOpen.push({
          dedupeKey: malKey, severity: sev('warning'),
          title: `OPEN batch ${s.batchId} has no parseable 'open since' date — backstops cannot run`,
          body: `Batch ${s.batchId} is declared OPEN in GOVERNANCE_EXCEPTIONS.md but its open-since timestamp is missing/unparseable, so the 48h/7d backstops can never fire (a silent permanent bypass). Fix the date (ISO, e.g. 2026-06-18T12:00:00Z).`,
        });
      } else {
        toResolveKeys.push(malKey);
        if (nowMs - since > maxAgeMs) {
          toOpen.push({
            dedupeKey: `gov-openmaxage:${s.batchId}`, severity: sev('warning'),
            title: `Open batch ${s.batchId} has been OPEN > ${Math.round((opts.maxOpenAgeHours ?? OPEN_STATE_MAX_AGE_HOURS) / 24)}d — close it or re-justify`,
            body: `Batch ${s.batchId} has been declared OPEN past the max-age backstop. OPEN must not become a permanent bypass of the doc-set check — close the batch or explicitly re-justify in GOVERNANCE_EXCEPTIONS.md.`,
          });
        } else if (nowMs - since > backstopMs) {
          toOpen.push({
            dedupeKey: `gov-staleopen:${s.batchId}`, severity: sev('info'),
            title: `Open batch ${s.batchId} has been open > ${opts.backstopHours ?? OPEN_STATE_BACKSTOP_HOURS}h — still legitimately open?`,
            body: `Batch ${s.batchId} is declared OPEN (deadline suspended) but has been open over the backstop. If it is still legitimately open, leave this alert ACTIVE and keep its justification current in GOVERNANCE_EXCEPTIONS.md; if it has closed, ` +
              `close it there and resolve this alert. Do not acknowledge it: an acknowledgement silences this condition permanently.`,
          });
        }
      }
    }

    // (3) Doc-set gap (C8: persists until verified per Obj-13). B-GOV-4 OBJ-4: trigger on the
    // COMPLETION-REPORT SENTINEL (`hasCompletionReport`), NOT first-governance-commit — the report
    // is the Step-11 close artifact (mandatory §4), so by construction it cannot exist before the
    // batch is genuinely closing, eliminating the close-before-docset race (#397). The deadline
    // (block 1) still keys on hasGovernance, so a no-report/abandoned batch is NOT silenced — it
    // surfaces via the deadline. Durability under a slightly-early report = order-independent
    // auto-resolve (this re-resolve loop + the OBJ-4b orphan sweep), NOT push-order convention.
    if (s.hasCompletionReport) {
      const check = (opts.docsetCheck || checkBatchDocset)(s.batchId, klass, { requiredOnly: true });
      // Iterate the FULL required set (not just the missing slice) so a doc-gap RESOLVES
      // when the doc later lands — resolve-on-verified-state, Obj-13 (Langston Step-4 a).
      for (const doc of Object.keys(check.required)) {
        const key = `gov-docgap:${s.batchId}:${doc}`;
        const present = check.required[doc] === true;
        if (present || na.has(`${s.batchId}:${doc}`)) { toResolveKeys.push(key); continue; }
        toOpen.push({
          dedupeKey: key, severity: sev('warning'),
          title: `Missing required governance doc: ${doc} for ${s.batchId}`,
          body: `Batch ${s.batchId} (class ${klass}) closed but required doc "${doc}" is absent. Add it, or mark it N/A (Langston-confirmed) in GOVERNANCE_EXCEPTIONS.md.`,
        });
      }
      // (3b) B-TASK-LIST-SLOT (#1009) P1: Tier-1 LEDGER ROWS graded inside the completion report. Same
      // sentinel as (3) — a close-time obligation is graded only once the close artifact exists. Every
      // class. null = not graded (the report predates the row) ⇒ nothing owed ⇒ resolve, never open.
      const rows = (opts.ledgerRowCheck || checkLedgerRows)(s.batchId);
      for (const [row, graded] of Object.entries(rows)) {
        const key = `gov-ledgerrow:${s.batchId}:${row}`;
        if (graded !== false || na.has(`${s.batchId}:${row}`)) { toResolveKeys.push(key); continue; }
        toOpen.push({
          dedupeKey: key, severity: sev('warning'),
          title: `Completion report for ${s.batchId} is missing its Tier-1 ledger row: ${row}`,
          body: `Batch ${s.batchId}'s completion report has no ledger TABLE ROW for "${row}" with a ✅ verdict (workflow-10-governance, Tier 1). A prose mention does not count; "✅ mine / N/A ×3" does. Add the row, or mark it N/A (Langston-confirmed) in GOVERNANCE_EXCEPTIONS.md.`,
        });
      }
    }
  }
  return { toOpen, toResolveKeys };
}

// ── B-PLAN-CURRENCY-CHECK OBJ-1 (P36-P38) — the plan-state rule's decisions (`gov-planline`) ────────────────
// GATED by PLAN_LINE.enabled (config.mjs — read the value there): the tick reaches this only when it is true. History:
// dormant from landing until the P61 flip (84b1dbb71, 2026-09-30).
// Keys (Langston §10d Q15, §10g N7): one PER LEG, `gov-planline:<bid>:s4|s5`, at `warning` (Q17); and three
// singletons the tick owns — the plan unreadable (a GOVERNANCE problem: the plan text or its headers), the Batch
// Completion listing empty (an INFRA problem: the checker's git read), and the malformed-row list. The singletons
// use a hyphen, so none can match the per-leg regex in decideOrphanSweep. FREEZE (Q16): with the flag off, or with
// either read unusable, no per-leg key is opened or resolved and the orphan verifier keeps every one.
export const PLANLINE_UNREADABLE_KEY = 'gov-planline-unreadable';
export const PLANLINE_LISTING_EMPTY_KEY = 'gov-planline-listing-empty';
export const PLANLINE_MALFORMED_KEY = 'gov-planline-malformed';
const PLANLINE_LEG_RE = /^gov-planline:(.+):(s4|s5)$/;
const PLANLINE_PREVIEW = 'node scripts/governance-checker/plan-lines-preview.mjs --ref <sha>';

// The malformed singleton's signature — its CONTENT (rowNo+lineNo+cellCount per row), so a change in the list
// while the alert is open re-opens it with a fresh body instead of leaving a stale one (N7; the checker never
// rewrites the body of an open alert). null when there is nothing malformed.
export function planMalformedSignature(malformed) {
  if (!malformed || malformed.length === 0) return null;
  return malformed.map((m) => `${m.section}:${m.rowNo ?? ''}:${m.lineNo}:${m.cellCount}`).sort().join(',');
}

// Per-leg bodies name ONLY facts that do not move (N7 (b)): the id, the leg, the §4 row number(s), the report
// file(s) resolved for the batch, the requirement, and the preview command that shows the current line. They
// never name a line number or which test failed, so a partial fix or an edit above the row cannot leave the open
// alert's body wrong.
function planLegIntent(l, sev) {
  const where = l.leg === 's4'
    ? `§4 row${l.rowNos.length > 1 ? 's' : ''} ${l.rowNos.join(', ')}`
    : `§5 (observation windows) line${l.rowNos.length > 1 ? 's' : ''}`;
  const reports = l.reports.map((n) => `\`${n}\``).join(', ');
  const requirement = l.why.includes('ambiguous')
    ? `Its id is in more than one ${l.leg === 's4' ? '§4 row' : '§5 line'}; exactly one may carry it, and that one must be current.`
    : l.leg === 's4'
      ? `At a batch close the row's status must not be the machine default (empty, or QUEUED…) AND its report cell must name ${l.reports.length > 1 ? 'one of those reports' : 'that report'}.`
      : `At a batch close the line's report cell must name ${l.reports.length > 1 ? 'one of those reports' : 'that report'} (the window's close condition stays in \`closes\`).`;
  return {
    dedupeKey: `gov-planline:${l.bid}:${l.leg}`, severity: sev('warning'),
    title: `Plan not current for ${l.bid}: ${where} (SPRINT_TO_LIVE_PLAN.md)`,
    body: `Batch ${l.bid} has a completion report (${reports}), and its ${where} in 1-system-manual/SPRINT_TO_LIVE_PLAN.md is not current. ` +
      `The plan's §3 obligation: "The owner updates its row at every batch close (status + report link)". ${requirement} ` +
      `Update the plan, or mark it N/A (Langston-confirmed: \`${l.bid} | na-skip | ${PLAN_LINE.naKey}\` in GOVERNANCE_EXCEPTIONS.md). ` +
      `This alert resolves on the first tick at which the ${l.leg === 's4' ? 'row' : 'line'} passes. Current verdict: ${PLANLINE_PREVIEW}.`,
  };
}

// P36 (Langston §10g C1, N7): the per-leg decision, its own pure function — NOT a block inside decideAlerts,
// whose loop is the commit window's batches; this rule enrols from the plan. `legs` are checkPlanState's.
// A failing leg opens its key; a passing leg, or a confirmed na-skip `<bid>:plan_line` (one value covers both
// legs), resolves it. `malformed` non-empty opens the singleton — and when it is open under a DIFFERENT
// signature, resolves it and opens it again (the tick processes these resolves BEFORE the opens); empty
// resolves it. `enabled` false ⇒ nothing at all (FREEZE, Q16).
export function decidePlanLineAlerts(legs, malformed, na, opts = {}) {
  const enabled = opts.enabled ?? PLAN_LINE.enabled;
  const malformedSig = planMalformedSignature(malformed);
  if (!enabled) return { toOpen: [], toResolveKeys: [], malformedSig: opts.malformedSig ?? null };
  const sev = (level) => ((opts.shadow ?? SHADOW_MODE) ? 'info' : level);
  const toOpen = [], toResolveKeys = [];
  for (const l of legs) {
    const key = `gov-planline:${l.bid}:${l.leg}`;
    if (!l.fail || na.has(`${l.bid}:${PLAN_LINE.naKey}`)) { toResolveKeys.push(key); continue; }
    toOpen.push(planLegIntent(l, sev));
  }
  if (malformedSig === null) {
    toResolveKeys.push(PLANLINE_MALFORMED_KEY);
  } else {
    if (opts.malformedOpen && opts.malformedSig !== malformedSig) toResolveKeys.push(PLANLINE_MALFORMED_KEY);
    const at = opts.refSha ? `at ${opts.refSha}` : 'at the graded ref (its sha was unavailable this tick)';
    toOpen.push({
      dedupeKey: PLANLINE_MALFORMED_KEY, severity: sev('warning'),
      title: `SPRINT_TO_LIVE_PLAN.md has ${malformed.length} plan row(s) the checker cannot read`,
      body: `1-system-manual/SPRINT_TO_LIVE_PLAN.md ${at}: ` +
        malformed.map((m) => (m.section === 4
          ? `§4 row ${m.rowNo} (line ${m.lineNo}, ${m.cellCount} cells)`
          : `§5 line ${m.lineNo} (${m.cellCount} cells)`)).join('; ') +
        `. Each has a cell count other than its table header's, so the plan-state check skips it. Fix the row's cells ` +
        `(a stray \`|\` in a cell is the usual cause). The line numbers are as read at that sha; this alert resolves when ` +
        `none remain, and re-opens with a fresh list if the list changes while it is open.`,
    });
  }
  return { toOpen, toResolveKeys, malformedSig };
}

// P38 (N7): the two read singletons. Each read decides its own key: a failed read opens it, a good read resolves
// it. They are independent, so each key says only what its own read found.
export function decidePlanReadAlerts({ planError, listingEmpty, refSha, shadow } = {}) {
  const sev = (level) => ((shadow ?? SHADOW_MODE) ? 'info' : level);
  const toOpen = [], toResolveKeys = [];
  if (planError) {
    toOpen.push({ dedupeKey: PLANLINE_UNREADABLE_KEY, severity: sev('warning'),
      title: 'The plan-state check cannot read SPRINT_TO_LIVE_PLAN.md — plan rows are not graded',
      body: `The governance checker could not parse 1-system-manual/SPRINT_TO_LIVE_PLAN.md at ${refSha}: ${String(planError).slice(0, 300)}. ` +
        `The plan is absent or empty, or a table header differs from the one the checker reads (config.mjs PLAN_LINE; a header and PLAN_LINE change in ONE commit). ` +
        `No plan-row alert is opened or resolved until it reads again (FREEZE). A governance fix: correct the plan or PLAN_LINE.` });
  } else toResolveKeys.push(PLANLINE_UNREADABLE_KEY);
  if (listingEmpty) {
    // Step 4 G6-1 CONDITION 1 (Langston): health_check, not governance — by ALERT_CATEGORIES' own definitions this is
    // the checker's git read failing (system health), not a doc-set gap. The other plan-line keys stay governance.
    toOpen.push({ dedupeKey: PLANLINE_LISTING_EMPTY_KEY, severity: sev('warning'), category: 'health_check',
      title: 'The plan-state check read an EMPTY Batch Completion listing — plan rows are not graded',
      body: `\`git ls-tree\` of "Claude Comms and Packages/Batch Completion/" at ${refSha} returned no files (the reader returns an empty list on ANY error). ` +
        `The directory is never truly empty, so this is the checker's git read failing, not a governance state. No plan-row alert is opened or resolved ` +
        `until it reads again (FREEZE) — grading on an empty listing would call every leg "not required" and resolve every open one. An infra fix: the checker box's clone.` });
  } else toResolveKeys.push(PLANLINE_LISTING_EMPTY_KEY);
  return { toOpen, toResolveKeys };
}

// P37: the orphan verifier for per-leg keys, built from THIS tick's graded legs (read at the one resolved sha):
// a leg graded this tick → null (decidePlanLineAlerts owns it); any other leg → true (not required at the ref:
// its id left the plan, lost its report, or its section no longer carries it).
export function makeVerifyPlanLine(legs) {
  const graded = new Set(legs.map((l) => `${l.bid}:${l.leg}`));
  return (bid, leg) => (graded.has(`${bid}:${leg}`) ? null : true);
}

// P38: the whole rule for one tick, as a pure function of the two reads. Returns the intents, the orphan verifier,
// the liveness line (null when the rule does not run) and the malformed signature to store.
export function decidePlanLineTick({ enabled = PLAN_LINE.enabled, refSha, planText, names, naConfirmed = new Set(), malformedOpen = false, malformedSig = null, shadow } = {}) {
  if (!enabled) return { toOpen: [], toResolveKeys: [], verifyPlanLine: () => false, liveness: null, malformedSig };
  let join = null, planError = null;
  try { join = planRowsByBatch(planText); } catch (e) { planError = String(e.message || e); }
  const listingEmpty = !Array.isArray(names) || names.length === 0;
  const read = decidePlanReadAlerts({ planError, listingEmpty, refSha, shadow });
  if (planError || listingEmpty) {
    const why = [planError && 'plan unreadable', listingEmpty && 'Batch Completion listing empty'].filter(Boolean).join(' + ');
    return { ...read, verifyPlanLine: () => false, liveness: `[gov-checker] planline: enabled ref=${refSha} FROZEN (${why})`, malformedSig };
  }
  const reportsFor = (bid) => findGlobDoc(bid, 'completion_report', names).map((p) => p.replace(/\\/g, '/').split('/').pop());
  const { legs, graded } = checkPlanState(join, reportsFor);
  const d = decidePlanLineAlerts(legs, join.malformed, naConfirmed, { enabled, refSha, malformedOpen, malformedSig, shadow });
  const liveness = `[gov-checker] planline: enabled ref=${refSha} rows4=${join.rows4} rows5=${join.rows5} ids=${join.rows.size} ` +
    `graded=${graded.length} legs=${legs.length} fail=${legs.filter((l) => l.fail).length} malformed=${join.malformed.length}`;
  return { toOpen: [...read.toOpen, ...d.toOpen], toResolveKeys: [...read.toResolveKeys, ...d.toResolveKeys],
    verifyPlanLine: makeVerifyPlanLine(legs), liveness, malformedSig: d.malformedSig, legs, join };
}

// P38 + N8: the tick's entry. Reads NOTHING when the flag is off. Otherwise both reads are made at `refSha` —
// the resolver's sha (the default), the sha the resolve evidence carries and the liveness line prints — through
// the explicit-ref readers, so the rule cannot read a ref that moved after the resolve.
export function runPlanLineRule(ctx = {}, io = { showFileAt, lsTreeNamesAt }, refSha = gradedRefSha) {
  const enabled = ctx.enabled ?? PLAN_LINE.enabled;
  if (!enabled) return decidePlanLineTick({ enabled: false, malformedSig: ctx.malformedSig ?? null });
  return decidePlanLineTick({ ...ctx, enabled, refSha,
    planText: io.showFileAt(refSha, PLAN_LINE.path),
    names: io.lsTreeNamesAt(refSha, DOCS.completion_report.dir) });
}

// ── SIDE-EFFECT WRAPPERS (run only when deployed) ──────────────────────────────
// OBJ-5c: a failed fetch degrades to fetchOk=false (the tick then flags low-sev + skips
// evaluation, never a false RED off stale state).
// B-PLAN-CURRENCY-CHECK P58 / N8: the fetch is checker.mjs's resolveGovRefSha() — the ONE fetch point of the
// process — called IN PLACE OF the poller's own fetch; it reports a failed fetch (so gov-fetch-failed still
// fires) and stops ensureFetched from fetching a second time. The log runs AT THE RESOLVED SHA (P58 (4)),
// so the window, the checker's reads and the resolve evidence all name one commit. A failed fetch returns
// no commits: the tick grades nothing on that path (it did not before either — the log was read and dropped).
function gitFetchAndLog(n = 300) {
  const r = resolveGradedRef();
  if (!r.fetchOk) {
    console.warn(`[gov-checker] git fetch failed (stale local clone): ${String(r.fetchError).slice(0, 150)}`);
    return { commits: [], fetchOk: false };
  }
  const fetchOk = true;
  const out = execFileSync('git', ['log', r.sha, `-n${n}`, '--pretty=COMMIT|%H|%cI|%s', '--name-only'],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const commits = []; let cur = null;
  for (const raw of out.split('\n')) {
    const line = raw.replace(/\r$/, '');
    if (line.startsWith('COMMIT|')) { if (cur) commits.push(cur); const [, hash, date, subject] = line.split('|'); cur = { hash, date, subject, files: [] }; }
    else if (line.trim() && cur) cur.files.push(line.trim());
  }
  if (cur) commits.push(cur);
  return { commits, fetchOk };
}

// OBJ-5 host change: the checker runs ON STAGING, so the system-alerts CLI runs LOCALLY
// (no ssh per alert). GOV_REMOTE=1 falls back to ssh if ever run off-box.
const RUN_REMOTE = process.env.GOV_REMOTE === '1';
function runCli(cmd) {
  return RUN_REMOTE
    ? execFileSync('ssh', [STAGING, cmd], { encoding: 'utf8' })
    : execFileSync('bash', ['-lc', cmd], { encoding: 'utf8' });
}

// ⛔ NO catch-and-default here, deliberately (B-PLAN-CURRENCY-CHECK P64; Langston §10i). An unparseable
// state file THROWS out of tick(), and a throw that kills the tick is FAIL-CLOSED and intended: the
// tick grades nothing, writes no lastTick, and the SEPARATE heartbeat raises `governance-checker-silent`
// after the dead-man window. Defaulting to an empty state would instead forget every open alert id and
// the fetch-fail streak, and re-open alerts that are already open. What makes a torn file unlikely is
// the atomic write below, not a catch here.
function loadState() { return existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : { openAlerts: {}, lastTick: null }; }
// Exported for its own test (Step 4 BLOCKER-2): only this wrapper decides WHICH writer the poller's state uses.
export function saveState(s) { writeStateAtomic(STATE_FILE, s); }
// P64 (§10e Q20; §10i): write the whole JSON to a temp file in the SAME directory as the target, then
// rename() it over the target. A rename within one directory (one filesystem) replaces the target in a
// single step, so a crash or a failure between the write and the rename leaves the previous complete
// state in place, and a reader (this tick's next run, or the heartbeat) never sees a half-written file.
// Nothing is caught: a failed write or rename throws out of the tick (fail-closed, as above).
// The writer itself moved to config.mjs (Step 4 G5-6(a)) so the heartbeat uses the same one; re-exported
// here because the tests import it from this module.
export { writeStateAtomic };

// B-GOV-3 OBJ-2: SHADOW = LOG-ONLY. In shadow mode the sink writes the intended alert to a
// local log and NEVER touches the §10.5 queue. Why at the SINK (the producer), not the §10.5
// reader: the reader surfaces even `info` severity (state=active, unacked) — so the old shadow,
// which only downgraded severity, still PAGED (the 2026-06-19 88-alert flood). Log-only makes a
// shadow run observable ONLY by deliberate inspection of this file, never a page. Fixing it at
// the one producer beats making every §10.5 reader filter `category=governance`.
const SHADOW_LOG = process.env.GOV_SHADOW_LOG || join(SCRIPT_DIR, '.gov-checker-shadow.log');
function appendShadowLog(entry) {
  try { writeFileSync(SHADOW_LOG, `${new Date().toISOString()} ${JSON.stringify(entry)}\n`, { flag: 'a' }); }
  catch (e) { console.warn(`[gov-checker] shadow-log write failed: ${String(e.message).slice(0, 150)}`); }
}

// B-GOV-INTEGRITY-1 seam (Layer-B, checker side): the resolve CLI now HARD-REQUIRES
// re-derivable evidence (isValidResolutionEvidence). The checker only ever resolves a
// doc-gap it has VERIFIED satisfied at the graded ref (docPresent / na-skip / condition-
// cleared), so it genuinely HAS evidence — it just has to pass it. The honest, universal,
// re-derivable token is the graded-ref sha: a reader does `git show <sha>:<doc>` (or parses
// the na-skip row at <sha>) to re-confirm exactly what the checker saw. gradedRefSha is set
// once per tick after the fetch; if it can't be computed, resolve falls back to the sanctioned
// `NO-EVIDENCE-GIVEN` sentinel — an HONEST admission, never a fabricated reference (#447).
let gradedRefSha = null;
export function checkerResolveEvidence() {
  // #637: shape test delegated to config.mjs — the HEARTBEAT is a separate
  // process issuing its own resolves and must agree on the shape. One SSOT.
  return resolveEvidenceOrSentinel(gradedRefSha);
}
// P58 (5) / N8 (3): gradedRefSha is the RESOLVER'S sha — the sha every checker read in this process lands on —
// not a separate `rev-parse BRANCH` taken after the fetch and before the checker's own (former) second
// fetch. A failed fetch leaves it null, so a resolve on that path carries the honest sentinel. Exported (with
// the resolver injectable) so a test can assert the evidence equals the sha the reads used.
export function resolveGradedRef(resolver = resolveGovRefSha) {
  const r = resolver();
  gradedRefSha = r.fetchOk ? r.sha : null;
  return r;
}
// B-PLAN-CURRENCY-CHECK P41 (round 3): the add command, as an exported PURE function. For every existing caller
// (no category, no metadata, no storeDedupeKey) the string is byte-identical to the pre-P41 inline template
// (poller.test.mjs compares it with a literal captured before the edit). The weekly census and mistake pass pass
// `category` ('verification', §10e Q1 (ii)), their own counts-first `metadata` JSON (P45), and `storeDedupeKey`
// (`--dedupe-key`, the store's write-idempotency guard, §10e Q6) — appended LAST, and only when given.
export function buildAddCommand({ nowMs, category = 'governance', severity, title, body, dedupeKey, metadata, storeDedupeKey, repo = STAGING_REPO }) {
  const meta = metadata ?? JSON.stringify({ dedupe_key: dedupeKey, source: 'governance-checker' });
  return `cd ${repo} && npm run -s system-alerts -- add ` +
    `--triggers-at ${new Date(nowMs).toISOString()} --category ${category} --severity ${severity} ` +
    `--title ${shq(title)} --body ${shq(body)} --metadata ${shq(meta)}` +
    (storeDedupeKey ? ` --dedupe-key ${shq(storeDedupeKey)}` : '');
}
// B-CHECKER-REPACK-KILL P4/P4c: what every add the tick makes actually sends. (1) Every add carries the store's own
// duplicate guard (`--dedupe-key` = its dedupe key): a tick killed between an add and its state save would otherwise
// leave a row the checker never learns of, and the next tick would mint a second copy beside it (pre-audit A4). Set
// HERE, once, rather than at each of the eight add sites, so a future add cannot forget it; an explicit
// `storeDedupeKey` (the weekly legs) is kept as given. (2) With the key set, the store returns any non-resolved row
// for that key, an acknowledged one included (`addAlert`), so an ack on a checker row mutes its condition for good:
// every body therefore says so (a body that already says it is left alone).
export const RESOLVE_ONLY_NOTE = 'Do not acknowledge this alert: an acknowledgement silences this condition permanently. ' +
  'Resolve it, or leave it active until the checker resolves it.';
export function sinkIntent(intent) {
  const storeDedupeKey = intent.storeDedupeKey ?? intent.dedupeKey;
  const body = /do not acknowledge/i.test(intent.body ?? '') ? intent.body : `${intent.body} ${RESOLVE_ONLY_NOTE}`;
  return { ...intent, storeDedupeKey, body };
}
export const FETCH_KEY = 'gov-fetch-failed';
// Step 4 C-1 (Langston 1586877155197849803): the sink is built by an exported factory with the runner injected, so a
// test drives the REAL add and reads the command it sends. Before this every test drove sinkIntent and
// buildAddCommand directly, and deleting the sinkIntent call inside add() left the whole suite green.
export function makeAlertSink(run = runCli, shadow = SHADOW_MODE) { return {
  add(intent, nowMs) {
    const { dedupeKey, severity, title, body, category, metadata, storeDedupeKey } = sinkIntent(intent);
    // OBJ-2: shadow → log-only, no queue write. Return null so the tick does NOT record it in
    // state.openAlerts (there is no real alert id), and resolve() stays a no-op in shadow.
    if (shadow) { appendShadowLog({ phase: 'add', dedupeKey, severity, title, body, ...(category ? { category } : {}) }); return null; }
    const cmd = buildAddCommand({ nowMs, category, severity, title, body, dedupeKey, metadata, storeDedupeKey });
    const out = run(cmd);
    const m = out.match(/"id":\s*"([0-9a-f-]+)"/);
    return m ? m[1] : null;
  },
  resolve(alertId) {
    // OBJ-2: nothing is queued in shadow, so resolve is a no-op (log-only for symmetry).
    if (shadow) { appendShadowLog({ phase: 'resolve', alertId }); return; }
    const cmd = `cd ${STAGING_REPO} && npm run -s system-alerts -- resolve ${alertId} --by governance-checker --evidence ${checkerResolveEvidence()}`;
    try { run(cmd); }
    catch (e) {
      // An already-terminal / not-found resolve is benign; anything else is a REAL failure —
      // a silently-swallowed resolve = an alert we think we cleared but didn't (Langston Step-4 c).
      const msg = String(e.stderr || e.stdout || e.message || '');
      if (!/not found|already|terminal|resolved/i.test(msg)) {
        console.warn(`[gov-checker] resolve ${alertId} FAILED (non-terminal): ${msg.slice(0, 200)}`);
      }
    }
  },
  // OBJ-4 (B-GOV-ORPHAN-CLASS): the set of alert-ids that are still LIVE in the store — i.e. every
  // NON-TERMINAL state. The lifecycle (server/services/system-alerts.ts:45) is scheduled → active →
  // acknowledged → resolved; only `resolved` is terminal. `acknowledged` is CLAIMED-but-unfixed work
  // and is STILL LIVE (OLD Claude Step-4 catch) — omitting it would drop the openAlerts key for an
  // acked alert and re-mint a DUPLICATE of claimed work. Used by tick() to reconcile state.openAlerts
  // (a dedup cache) against the store (the SSOT). Returns null on ANY read problem so the caller FAILS
  // OPEN (skips the prune) — a store-read hiccup must never blind-prune a genuinely-open alert.
  liveAlertIds() {
    if (shadow) return null;                 // shadow writes nothing → nothing to reconcile
    try {
      const ids = new Set();
      for (const st of ['active', 'acknowledged', 'scheduled']) {  // all non-resolved states
        const out = run(`cd ${STAGING_REPO} && npm run -s system-alerts -- list --state ${st}`);
        // FORMAT DEPENDENCY (Langston Step-4 watch-item): parses `id=<uuid>` from the system-alerts
        // `list` line format. The throw-based fail-open above covers a FAILED read; it does NOT cover a
        // successful exit-0 read whose OUTPUT FORMAT later drifts (that would yield an empty set → mass-
        // prune). If `system-alerts list` output ever changes, THIS regex is the blast site — keep in sync.
        for (const m of out.matchAll(/id=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/g)) ids.add(m[1]);
      }
      return ids;
    } catch { return null; }                      // FAIL-OPEN
  },
}; }
const alertSink = makeAlertSink();
function shq(s) { return `'${String(s).replace(/'/g, `'\\''`)}'`; }

// Read the exceptions ledger from the GRADED REF, never the working tree. This is the #449
// root-cause fix: reading join(REPO_ROOT, …) let a stale checkout honour 1 na-skip row while
// origin carried 10, so every exception filed after the box's last redeploy was invisible and
// the checker manufactured a flood of false doc-gap alerts. checker.mjs:28 already declares the
// invariant — "all reads go through GOV_REF after a fetch, never a stale copy" — and docPresent
// honours it; loadExceptions was the one place that violated it. origin is fetched by
// gitFetchAndLog() earlier this tick, and the read is `git show <resolved sha>:<path>` (P58 (5)).
// FAIL-LOUD: an unreadable/empty rulebook must THROW, never fall back to an empty exception set —
// that silent-{} default is the original defect in a new mask (no suppressions ⇒ false-alarm flood,
// or, if the grader ever trusted it, silent under-enforcement). tick() catches the throw, raises a
// critical alert, and refuses to grade rather than grade permissively.
// P58 (5): read AT THE RESOLVED SHA (the #449 site), never the symbolic BRANCH a later fetch could move.
function readGovernedExceptions(ref) {
  const relPath = '1-system-manual/GOVERNANCE_EXCEPTIONS.md';
  const raw = execFileSync('git', ['show', `${ref}:${relPath}`],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (!raw || !raw.trim()) {
    throw new Error(`governed read of ${relPath} at ${ref} returned empty — refusing to grade with no rulebook (#449 fail-loud)`);
  }
  return raw;
}

// B-PLAN-CURRENCY-CHECK P21: the tick reads the rulebook through ONE of two PURE parsers, chosen by the
// committed flag EXCEPTIONS_V2_ENABLED (config.mjs; false = today's exact rule, so the push is inert to
// grading). The #449 fail-loud throw stays in readGovernedExceptions, ahead of either parser.
function loadExceptions(ref) {
  const raw = readGovernedExceptions(ref);
  return EXCEPTIONS_V2_ENABLED ? parseExceptions(raw) : parseExceptionsLegacy(raw);
}

// B-BATCH-ID-ALIAS-GRAMMAR (Langston Step-4 Part A C-1): every batch is graded under its CANONICAL id, so a ledger row
// keyed by an alias (a reorg-B<n> row is well-formed, so the malformed check cannot catch it) would match nothing. PURE:
// re-keys both parsers' output through resolveBatchId. When an alias row and a canonical row give the same batch two
// values, the CANONICAL row wins (open-since and class-override); an alias row never overrides one written by the
// canonical name. Measured by Langston at 66134bf0e: 0 of 182 ledger rows are keyed by an alias or a canonical, so this changes
// no grading at activation; it is for the next row.
export function canonicalizeExceptions(ex, aliases) {
  const canon = (bid) => resolveBatchId(bid, aliases);
  const isCanon = (bid) => canon(bid) === bid;
  const reMap = (m) => {
    const out = new Map();
    for (const [k, v] of m) { const c = canon(k); if (!out.has(c) || isCanon(k)) out.set(c, v); }
    return out;
  };
  const naConfirmed = new Set([...ex.naConfirmed].map((k) => {
    const i = k.indexOf(':');
    return i < 0 ? k : `${canon(k.slice(0, i))}${k.slice(i)}`;
  }));
  return { ...ex, open: new Set([...ex.open].map(canon)), openSince: reMap(ex.openSince), naConfirmed, classOverride: reMap(ex.classOverride) };
}

// TODAY'S RULE, unchanged — the loop body of the pre-batch loadExceptions, with only its read lifted
// into the `raw` argument. Selected while EXCEPTIONS_V2_ENABLED is false; DELETED with the flag in the
// batch's Step-10 commit. Exported so poller.test.mjs pins the flag-off behaviour.
export function parseExceptionsLegacy(raw) {
  const open = new Set(), openSince = new Map(), naConfirmed = new Set(), classOverride = new Map();
  // ONE confirmed-semantics predicate, reused by every row type (Langston B-GOV-ORPHAN-CLASS Step-1):
  // a disposition counts only when a real confirmer signed it (not the literal 'pending' placeholder).
  const isConfirmed = (by) => Boolean(by) && by !== 'pending';
  for (const line of raw.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 7) continue;
    const [, ts, bid, type, value, confirmedBy] = cells;
    if (!bid || bid.startsWith('_')) continue;
    if (type === 'open' && isConfirmed(confirmedBy)) {
      open.add(bid); const m = value.match(/\d{4}-\d{2}-\d{2}T[\d:]+Z/); if (m) openSince.set(bid, Date.parse(m[0]));
    }
    if (type === 'na-skip' && isConfirmed(confirmedBy)) naConfirmed.add(`${bid}:${value}`);
    // OBJ-1 (B-GOV-ORPHAN-CLASS): a CONFIRMED class-override row DECLARES the batch's class, so a
    // parent-ride sub-batch with no scope-header (B8.2b/c, B8.4b) stops re-minting gov-classundeclared.
    // value shape: `declared:<class> heuristic:<class>`. FAIL-CLOSED: an unconfirmed/pending row, or a
    // declared value that is not a VALID_CLASSES member, is IGNORED → the batch stays undeclared.
    if (type === 'class-override' && isConfirmed(confirmedBy)) {
      const m = value.match(/declared:(\w+)/);
      if (m && VALID_CLASSES.includes(m[1].toLowerCase())) classOverride.set(bid, m[1].toLowerCase());
    }
  }
  return { open, openSince, naConfirmed, classOverride };
}

// B-PLAN-CURRENCY-CHECK OBJ-10 (P21-P24) — the ledger rule behind EXCEPTIONS_V2_ENABLED. PURE: text in,
// sets out. Returns today's four outputs plus `malformed`: every row that cannot be honoured as written,
// as { lineNo (1-based), batchId (slugged), typeSlug, reason } — the reason never echoes a raw cell
// (P25 turns them into alerts). FAIL-CLOSED: a malformed row is IGNORED — the batch is graded as if the
// row were absent, never honoured by a first match. The grammar lives in config.mjs (EXCEPTION_*).
export function parseExceptions(raw) {
  const open = new Set(), openSince = new Map(), naConfirmed = new Set(), classOverride = new Map();
  const malformed = [];
  const lines = raw.split('\n');
  let commentFrom = 0; // line number of an open `<!--` block; 0 = outside a comment
  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    // Round 2 (R2-HY-4): an HTML comment is prose, never rows, however many `|` it holds.
    // Step 4 BLOCKER-1 (Langston, 2026-09-30): COMPLETE `<!-- … -->` spans are STRIPPED from the line —
    // repeatedly — and only an UNCLOSED opener enters block mode. The earlier form skipped every line that
    // merely contained `<!--`, so a valid row carrying an inline aside vanished with no alert (the #464
    // shape), and a line that closed one comment and opened another left the block closed. Strip the class,
    // not the instance: the text after a block's `-->` is read like any other line.
    let line = lines[i];
    if (commentFrom) {
      const end = line.indexOf('-->');
      if (end === -1) continue;
      line = line.slice(end + 3);
      commentFrom = 0;
    }
    for (;;) {
      const s = line.indexOf('<!--');
      if (s === -1) break;
      const e = line.indexOf('-->', s + 4);
      if (e === -1) { commentFrom = lineNo; line = line.slice(0, s); break; }
      line = line.slice(0, s) + line.slice(e + 3);
    }
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 7) continue;
    const [, , bid, type, value, confirmedBy] = cells;
    if (!bid || bid.startsWith('_')) continue;
    if (bid === 'batch-id' || /^:?-+:?$/.test(bid)) continue; // the table's header row and separator
    const flag = (reason) => malformed.push({ lineNo, batchId: slugBatchId(bid), typeSlug: slugType(type), reason });
    // P23: the closed grammar. Retired rows are skipped whole, confirmer included; deploy-hold is record-only.
    if (EXCEPTION_TYPES.retired.includes(type) || EXCEPTION_TYPES.recordOnly.includes(type)) continue;
    if (EXCEPTION_TYPES.notImplemented.includes(type)) { flag(UMBRELLA_NOT_IMPLEMENTED); continue; }
    if (!EXCEPTION_TYPES.honoured.includes(type)) { flag('unknown input-type: not in the closed grammar'); continue; }
    // P22: the confirmer. `pending` is unconfirmed and silent; anything else that fails is flagged.
    const verdict = confirmerVerdict(confirmedBy, type);
    if (verdict === 'pending') continue;
    if (verdict !== 'ok') { flag(verdict); continue; }
    if (type === 'open') {
      open.add(bid); const m = value.match(/\d{4}-\d{2}-\d{2}T[\d:]+Z/); if (m) openSince.set(bid, Date.parse(m[0]));
    }
    else if (type === 'na-skip') naConfirmed.add(`${bid}:${value}`);
    else {
      // P24: the WHOLE value must match — never a first match inside a longer value.
      const m = CLASS_OVERRIDE_VALUE.exec(value);
      if (!m) { flag('class-override value is not `declared:<class>` with an optional ` heuristic:<class>`'); continue; }
      classOverride.set(bid, m[1]);
    }
  }
  // An unterminated `<!--` swallowed every later line as prose — surface it rather than grade silently
  // on the rows above it alone, and STATE THE MAGNITUDE (Step 4 CONDITION-1): the number of table-shaped
  // lines (7+ cells) below the opener is how many exceptions may have been voided.
  if (commentFrom) {
    const swallowed = lines.slice(commentFrom).filter((l) => l.split('|').length >= 7).length;
    malformed.push({ lineNo: commentFrom, batchId: '_ledger', typeSlug: 'comment',
      reason: `unterminated \`<!--\` comment at line ${commentFrom}: every later line was skipped as prose, `
        + `including ${swallowed} table row(s) (lines with 7 or more cells) — each may be an exception that is no longer honoured` });
  }
  return { open, openSince, naConfirmed, classOverride, malformed };
}

// P22: 'ok' | 'pending' | a reason. The LEADING whitespace-delimited token, lowercased, split on '+';
// every part must be a roster token and at least one must be in the type's accept set.
function confirmerVerdict(cell, type) {
  const token = String(cell || '').split(/\s+/)[0].toLowerCase();
  if (token === 'pending') return 'pending';
  const parts = token.split('+');
  if (!token || !parts.every((p) => EXCEPTION_CONFIRMERS.includes(p))) {
    return `confirmer is not ${EXCEPTION_CONFIRMERS.join(', ')}, a '+'-joined set of them, or pending`;
  }
  const accept = EXCEPTION_ACCEPT_BY_TYPE[type];
  if (!parts.some((p) => accept.includes(p))) return `confirmer not permitted for ${type}: needs ${accept.join(' or ')}`;
  return 'ok';
}

// P25 (Q30): key tokens are normalised — slugged and length-capped, never the raw cell.
function slugType(t) {
  const s = String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '')
    .slice(0, EXCEPTIONS_MALFORMED_TYPE_CAP).replace(/-+$/, '');
  return s || 'empty';
}
function slugBatchId(b) {
  const s = String(b || '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+/, '')
    .slice(0, EXCEPTIONS_MALFORMED_BID_CAP).replace(/-+$/, '');
  return s || 'empty';
}

// P25 (Q30) pure core: malformed rows → `gov-exceptions-malformed:<batchId>:<type-slug>` intents at
// `warning`. Every OPEN key of that prefix that is no longer malformed at the ref resolves (the tick
// resolves with the graded-sha evidence). The key is not a decideOrphanSweep type, so the tick owns it.
export function decideMalformedAlerts(malformed, openAlertKeys, refSha) {
  const byKey = new Map();
  for (const m of malformed) {
    const key = `${EXCEPTIONS_MALFORMED_PREFIX}${m.batchId}:${m.typeSlug}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(m);
  }
  const at = refSha ? `at ${refSha}` : 'at the graded ref (its sha was unavailable this tick)';
  const toOpen = [...byKey].map(([key, rows]) => ({
    dedupeKey: key, severity: 'warning',
    title: `Exceptions ledger row not honoured: ${rows[0].batchId} (${rows[0].typeSlug})`,
    body: `GOVERNANCE_EXCEPTIONS.md ${at}: ` +
      rows.slice(0, 10).map((r) => `line ${r.lineNo} — ${r.reason}`).join('; ') +
      (rows.length > 10 ? `; and ${rows.length - 10} more` : '') +
      `. The row is IGNORED (fail-closed): the batch is graded as if the row were absent. Correct it under the ` +
      `ledger's edit rule (its grammar comment); this alert resolves on the first tick at which it parses cleanly.`,
  }));
  const toResolveKeys = openAlertKeys.filter((k) => k.startsWith(EXCEPTIONS_MALFORMED_PREFIX) && !byKey.has(k));
  return { toOpen, toResolveKeys };
}

// #490 recurrence guard ("who checks the checker"): detect when the DEPLOYED checker CODE has
// drifted from origin. #449 recurred once because the box silently fell 388 commits behind and
// nobody noticed — a manual git pull was a patch, not a fix. Compare the checker's OWN LOADED code
// against origin's; if they differ, the box is running logic that no longer matches what was reviewed
// and pushed. Scoped to the loaded files ONLY (NOT the whole repo, NOT even the whole checker subtree)
// so a routine governance-doc push never trips it — the checker's code changes ~5×/90d, docs push
// thousands of times (#490: grade the code, not the repo count; and grade what the process LOADS, not
// what sits beside it). origin is already fetched this tick. A read failure is NOT drift — don't
// manufacture a false alarm.
// Narrowed per Langston's drift-guard ruling (2026-07-11) to the files a checker process LOADS, not the
// whole subtree. B-PLAN-CURRENCY-CHECK P29 (OBJ-3 condition 2) widens "the poller process" to EVERY
// checker PROCESS on the box, because both run from this one clone and pick up new code only through
// the poller's ExecStartPre fast-forward (CE-A12): the poller (`ExecStart=node poller.mjs`; poller
// imports `./config.mjs` + `./checker.mjs`; checker imports `./config.mjs`) and the heartbeat
// (`node heartbeat-check.mjs`, its own unit; it imports `./config.mjs`). P43: the poller also imports
// `./census.mjs` (which imports `./config.mjs` + `./checker.mjs`). config imports nothing local, so the
// closure is exactly the list below. ⛔ A file joins this list ONLY in the commit that creates it
// (`census.mjs` joined in P43's commit, the one that created it): poller.test.mjs asserts every entry exists
// beside this file. The other files in the dir (README.md, the tests, backtest, the previews, the
// differential harness, the .service/.timer units) are NOT loaded by a checker process, so a
// docs/test/unit-only push must NOT flip the drift signal (the surviving false-positive in the subtree
// predicate). ★ CONSCIOUSLY ACCEPTED (Langston Step-4, 2026-07-11): a `.service`/`.timer` change (e.g. a
// changed `ExecStart`, or the auto-redeploy drop-in itself) is OUT OF SCOPE for THIS check — it is the
// unit that STARTS a process, not logic a process RUNS. Deploy-config drift is a separate concern (the
// drop-in is box-side config, not repo-graded); this guard answers only "is the running LOGIC current?".
// FAIL-OPEN (2026-07-11, unchanged): any read failure → drifted:false, never a manufactured false STALE —
// a git hiccup can't disable the enforcer. The ONE carve-out (Langston, §10e R1-Q15; §10j 3(d)): a listed
// path absent at BOTH refs is a NO-OP — skipped, COUNTED in `absentBoth` and LOGGED by the tick — so one
// such path no longer blinds the check for every other file. Absent at ONE ref only is still a read
// failure and still fails open (P29's named residual: a listed file deleted on the branch while the box
// is behind). A listed file is therefore removed from this list one commit BEFORE the file itself is deleted
// (B-STATUS-BOARD retirement, Langston r8 C-1: `status-board.mjs` left this list in commit 1; the file itself was
// deleted in commit 2, after the 2026-11-07 13:42Z tick had run commit 1).
export const DRIFT_LOADED_FILES = ['poller.mjs', 'checker.mjs', 'config.mjs', 'heartbeat-check.mjs', 'census.mjs', 'batch-id-aliases.json'];
// The blob id of one checker file at a ref, or null when the path is absent there. Throws on any other
// failure (a bad ref, a non-blob at the path, unexpected output) — the caller fails open on a throw.
function gitBlobAt(ref, file) {
  const out = execFileSync('git', ['ls-tree', '--full-tree', ref, '--', `scripts/governance-checker/${file}`],
    { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
  if (out === '') return null;
  const m = out.match(/^\d{6} blob ([0-9a-f]{40,64})\t/);
  if (!m) throw new Error(`git ls-tree ${ref} -- ${file}: unexpected output ${JSON.stringify(out.slice(0, 120))}`);
  return m[1];
}
// `blobAt(ref, file)` is injectable (the test seam); the refs are HEAD (what this box runs) and `originRef` —
// the tick passes the RESOLVED sha (P58 (5)); the symbolic BRANCH is only the default for other callers.
export function checkerCodeDrift(blobAt = gitBlobAt, files = DRIFT_LOADED_FILES, originRef = BRANCH) {
  const absentBoth = [];
  try {
    const compared = [], local = [], origin = [];
    for (const f of files) {
      const l = blobAt('HEAD', f);
      const o = blobAt(originRef, f);
      if (l == null && o == null) { absentBoth.push(f); continue; }
      if (l == null || o == null) throw new Error(`${f} is absent at ${l == null ? 'HEAD' : originRef} only`);
      compared.push(f); local.push(l); origin.push(o);
    }
    return { drifted: local.join('|') !== origin.join('|'), local: local.join('|'), origin: origin.join('|'), compared, absentBoth };
  } catch (e) {
    return { drifted: false, error: String(e.message || e), absentBoth };
  }
}
// B-STATUS-BOARD Step-4 record item 2: 'open' (drifted, none open) | 'resolve' (a CLEAN compare, one open) | 'none'.
// An ERROR is never a clean compare, so it never resolves (it is logged by the tick).
export function driftAlertAction(drift, hasOpen) {
  if (drift.drifted) return hasOpen ? 'none' : 'open';
  if (drift.error) return 'none';
  return hasOpen ? 'resolve' : 'none';
}
// The drift alert body names the files it compared — derived, never hard-coded (CE-A12(a)).
export function driftAlertBody(drift) {
  return `Deployed checker loaded-code (${drift.compared.join('|')}) ${drift.local} differs from origin ${drift.origin}. The box is ` +
    `running governance logic that no longer matches what was reviewed and pushed; grading may be wrong. ` +
    `Redeploy scripts/governance-checker/ (git pull on the checker box) and this clears. (#490 recurrence guard.)`;
}

// ── B-PLAN-CURRENCY-CHECK OBJ-3 / OBJ-4 (P40, P42, P46) — the weekly gate ─────────────────────────────────────
// ⛔ GATED: with WEEKLY_CENSUS_ENABLED and MISTAKE_PASS_ENABLED both false (config.mjs — read the values there) this
// function returns without touching `state`, so the tick is exactly the pre-P40 tick. Called at TWO sites in tick() — the
// rulebook-unreadable branch before its saveState, and after the orphan sweep before the final saveState — and
// NEVER on the fetch-fail path (there is no graded ref to read at).
// Each leg (the census; the mistake pass) has its OWN state keys and failure key, so one leg's fault never blocks
// the other. Per leg, when its flag is on:
//   • `<leg>EnabledSince` is set on the FIRST tick that reads the flag on — here, before the gate, whether or not
//     an add follows — and persisted by that tick's save (P28's liveness anchor; FR1-CE-8).
//   • THE GATE (condition 1: the SOLE dedupe; §10e Q10 catch-up): isoWeek(now) differs from the last recorded
//     week AND now ≥ Monday CENSUS_HOUR_UTC:00Z of this ISO week. A tick that fails leaves the week unset, so the
//     next successful tick of the week fires (a Tuesday catch-up); a first enable mid-week fires at once.
//   • SUCCESS = the add returned (an id, a null id after exit 0 — the store's `--dedupe-key` found the row, §10e
//     Q6 — or a logged shadow add). The week, its time, the graded ref and the alert id (or null) are recorded and
//     saveState runs IMMEDIATELY, before anything else can fail; then any open failure alert is resolved.
//   • FAILURE = anything thrown (a read, a parse, the box file, the add). The fixed-key failure alert opens
//     (`warning`, once), the week stays unset, the tick's other results are unchanged.
//   • SEVERITY (§10e Q13/Q14): `info`; `warning` when any EARLIER week's key of this leg is still live in this
//     tick's store snapshot, or when the store could not be read (liveIds null — the body says so). Category
//     `verification` at every severity (§10e Q1 (ii)): severity alone drives Discord delivery.
//   • The weekly keys are recorded in state.openAlerts, never resolved by the checker (owner CC-A resolves them),
//     and pruned only by the store reconcile (decideOrphanSweep does not match them).
// deps: { sink, save, readers, flags: { census, mistakePass }, ref, writeBox } — the tests pass fakes.
const WEEKLY_LEGS = [
  { name: 'census', flag: 'census', prefix: CENSUS_KEY_PREFIX, failKey: CENSUS_FAILED_KEY, what: 'weekly plan census',
    since: 'censusEnabledSince', week: 'lastCensusWeek', at: 'lastCensusAt', ref: 'lastCensusRef', id: 'lastCensusAlertId' },
  { name: 'mistakePass', flag: 'mistakePass', prefix: MISTAKEPASS_KEY_PREFIX, failKey: MISTAKEPASS_FAILED_KEY, what: 'weekly mistake-pattern pass',
    since: 'mistakePassEnabledSince', week: 'lastMistakePassWeek', at: 'lastMistakePassAt', ref: 'lastMistakePassRef', id: 'lastMistakePassAlertId' },
];
const DAY_MS = 24 * HOUR_MS;
// Monday CENSUS_HOUR_UTC:00Z of the ISO week containing `ms`.
export function weekGateMs(ms) {
  const d = new Date(ms);
  const fromMonday = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - fromMonday, CENSUS_HOUR_UTC);
}
// P42 / §10e Q13: `warning` iff an earlier week's key of this leg is live, or the store is unreadable.
export function weeklySeverity(openAlerts, prefix, week, liveIds) {
  if (liveIds == null) return { severity: 'warning', storeUnreadable: true };
  const earlierLive = Object.entries(openAlerts || {}).some(([k, id]) => k.startsWith(prefix) && k.slice(prefix.length) < week && id && liveIds.has(id));
  return { severity: earlierLive ? 'warning' : 'info', storeUnreadable: false };
}
function buildWeeklyIntent(leg, { state, week, nowMs, liveIds, ref, prevRef, d }) {
  const dedupeKey = `${leg.prefix}${week}`;
  const { severity, storeUnreadable } = weeklySeverity(state.openAlerts, leg.prefix, week, liveIds);
  if (leg.name === 'census') {
    const r = runCensus({ ref, prevRef, readers: d.readers, prevF: state.census?.prevF ?? null });
    const counts = censusCounts(r), lists = censusLists(r);
    const text = censusAlert(r, { week, severity, storeUnreadable });
    // §10e Q19: the box file is written BEFORE the add; a failure throws (the week is not recorded).
    d.writeBox(week, { week, ref, prevRef, generatedAt: new Date(nowMs).toISOString(), counts, selfCheck: r.selfCheck,
      a: r.a, b: { ...r.b }, c: r.c, d: r.d, e: r.e, f: { all: r.f.all, new: r.f.new }, g: r.g, ownerSources: r.ownerSources });
    return { intent: { dedupeKey, storeDedupeKey: dedupeKey, category: 'verification', severity, title: text.title, body: text.body,
      metadata: censusMetadata({ counts, dedupeKey, week, ref, lists }) }, after: () => { state.census = { prevF: r.f.all }; } };
  }
  const t = tallyMistakes(d.readers.bodies(prevRef, ref));
  const m = mistakePassAlert(t, { week, ref, prevRef, severity, storeUnreadable });
  return { intent: { dedupeKey, storeDedupeKey: dedupeKey, category: 'verification', severity, title: m.title, body: m.body, metadata: m.metadata }, after: () => {} };
}
function runWeeklyLeg(leg, state, nowMs, liveIds, d) {
  if (state[leg.since] == null) state[leg.since] = nowMs;
  const week = isoWeek(nowMs);
  if (state[leg.week] === week) return { ran: false, reason: 'week already run' };
  if (nowMs < weekGateMs(nowMs)) return { ran: false, reason: `before Monday ${CENSUS_HOUR_UTC}:00Z` };
  try {
    if (!d.ref) throw new Error('no graded ref this tick');
    // List (a)'s and the trailer count's window is by REF (FR1-CE-9, FR2-CE-4); the first run's is the branch as
    // of 7 days before it (R1-Q14 (b)).
    const prevRef = state[leg.ref] ?? d.readers.refBefore(d.ref, nowMs - 7 * DAY_MS);
    const { intent, after } = buildWeeklyIntent(leg, { state, week, nowMs, liveIds, ref: d.ref, prevRef, d });
    const id = d.sink.add(intent, nowMs);
    state[leg.week] = week; state[leg.at] = nowMs; state[leg.ref] = d.ref; state[leg.id] = id ?? null;
    if (id) state.openAlerts[intent.dedupeKey] = id;
    // Step 4 G7-13 (Langston's condition 3, answered with the store's code): a store DEDUPE HIT returns the EXISTING row
    // (server/services/system-alerts.ts addAlert: `result = existing`) and the CLI prints it, so its id IS parsed — a
    // null id outside shadow therefore means the CLI output was not parsed (format drift), not "a row we cannot name".
    // Shadow is silent (no row exists); the other case is said LOUDLY, because next week's severity cannot see it.
    else if (!(d.shadow ?? SHADOW_MODE)) console.error(`[gov-checker] ${leg.what} ${week}: the add exited 0 but printed no id — `
      + 'the row exists but is not tracked, so next week cannot escalate on it. Check the system-alerts add output format.');
    after();
    d.save(state);                                      // saved AT the add (CE-A7): a later throw cannot re-add
    const failId = state.openAlerts[leg.failKey];
    if (failId) { d.sink.resolve(failId); delete state.openAlerts[leg.failKey]; }
    console.log(`[gov-checker] ${leg.what} ${week}: added ${id ?? '(no id: shadow, or the store key already held a row)'} at ${intent.severity}`);
    return { ran: true, id: id ?? null, severity: intent.severity, week };
  } catch (e) {
    const msg = String(e.message || e);
    console.error(`[gov-checker] ${leg.what} ${week} FAILED (week not recorded; the next tick retries): ${msg.slice(0, 300)}`);
    if (!state.openAlerts[leg.failKey]) {
      // Step 4 G7-14 CONDITION 4 (Langston): health_check EXPLICITLY — a census that threw is the instrument failing,
      // not a doc-set gap; it used to inherit buildAddCommand's governance default.
      const fid = d.sink.add({ dedupeKey: leg.failKey, severity: 'warning', category: 'health_check',
        title: `governance-checker ${leg.what} failed — the week is not recorded`,
        body: `The ${leg.what} for ${week} threw at ${d.ref ?? 'no graded ref'}: ${msg.slice(0, 300)}. Enforcement results this tick are unaffected. ` +
          `The week stays unrecorded, so the next tick retries; this alert resolves on the first success. Check the governance-checker poller's journal on staging.` }, nowMs);
      if (fid) state.openAlerts[leg.failKey] = fid;
    }
    return { ran: false, error: msg, week };
  }
}
export function maybeRunWeekly(state, nowMs, liveIds, deps = {}) {
  const d = { sink: alertSink, save: saveState, readers: censusGitReaders, ref: gradedRefSha, writeBox: writeCensusBoxFile,
    ...deps, flags: { census: WEEKLY_CENSUS_ENABLED, mistakePass: MISTAKE_PASS_ENABLED, ...(deps.flags || {}) } };
  const out = {};
  for (const leg of WEEKLY_LEGS) {
    if (!d.flags[leg.flag]) continue;
    // The leg's own catch covers its work; this one keeps even a failing failure-alert add from killing the tick.
    try { out[leg.name] = runWeeklyLeg(leg, state, nowMs, liveIds, d); }
    catch (e) { console.error(`[gov-checker] ${leg.what}: could not raise its failure alert: ${String(e.message || e).slice(0, 300)}`); out[leg.name] = { ran: false, error: String(e.message || e) }; }
  }
  return out;
}

// The fetch-fail alert, opened or escalated info → warning (resolve the info row, re-add at warning, same key).
// B-CHECKER-REPACK-KILL P4 condition (2): with the store's duplicate guard on every add, an escalation whose
// resolve did not land gets the OLD info row's id back from the add. Recording that as "warning" would lose the
// escalation for good while the state claims it happened, so the state keeps the info row and "info", and the
// next failed tick tries the escalation again. Exported so a test can drive it with a sink that refuses resolves.
export function applyFetchFailAlert(state, want, payload, sink, nowMs) {
  if (!state.openAlerts[FETCH_KEY]) {
    const id = sink.add(payload(want), nowMs);
    if (id) { state.openAlerts[FETCH_KEY] = id; state.fetchFailSev = want; }
    return id ? 'opened' : 'none';
  }
  if (!(state.fetchFailSev === 'info' && want === 'warning')) return 'held';
  const oldId = state.openAlerts[FETCH_KEY];
  sink.resolve(oldId); delete state.openAlerts[FETCH_KEY];
  const id = sink.add(payload('warning'), nowMs);
  if (id && id !== oldId) { state.openAlerts[FETCH_KEY] = id; state.fetchFailSev = 'warning'; return 'escalated'; }
  state.openAlerts[FETCH_KEY] = oldId; state.fetchFailSev = 'info';
  // Step 4 judgement call 3: counted on the state as well as logged, so a refusal that persists is a readable fact in
  // state.json, not only a journal line. No code reads it: the heartbeat reads lastTick, the weekly-gate anchors and
  // gradedRefSha, none of them this field; its reader is a person opening state.json. Cleared by applyFetchOk, so it counts refusals since the last good fetch, not a lifetime total.
  state.fetchFailEscalationRefused = (state.fetchFailEscalationRefused ?? 0) + 1;
  console.warn(`[gov-checker] fetch-fail escalation NOT applied: the resolve of ${oldId} did not land ` +
    `(${id ? 'the add returned the same row' : 'the add returned no id'}); retrying on the next failed tick`);
  return 'escalation-refused';
}
// The good-fetch bookkeeping, lifted out of tick() (Step 4 C-4) so a test drives it: the streak, the severity and the
// refusal count reset, and an open fetch-fail row is resolved. Exported for that test only.
export function applyFetchOk(state, sink) {
  state.fetchFailStreak = 0; state.fetchFailSev = undefined; state.fetchFailEscalationRefused = 0;
  if (state.openAlerts[FETCH_KEY]) { sink.resolve(state.openAlerts[FETCH_KEY]); delete state.openAlerts[FETCH_KEY]; }
}
export function tick(nowMs = Date.now()) {
  const state = loadState();
  // OBJ-0 (auto-redeploy auditability, Langston Step-4 add #1): emit a POSITIVE per-tick record of
  // which deployed code version is running, so correctness doesn't lean solely on F9's canary FIRING
  // (a negative signal). The ExecStartPre ff-only pull keeps this current; this line makes it auditable.
  try {
    const runningSha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
    console.log(`[gov-checker] poller running at deployed HEAD ${runningSha}`);
  } catch { /* non-fatal: a rev-parse failure must never abort a tick */ }
  const { commits, fetchOk } = gitFetchAndLog();
  // OBJ-5c: if the fetch failed, do NOT evaluate off stale state — flag + exit. A PERSISTENT
  // blind streak escalates info → warning after 3 consecutive (Langston Step-4 c: a checker
  // alive-but-network-blind for hours mustn't look healthy behind one un-paged info alert).
  if (!fetchOk) {
    state.fetchFailStreak = (state.fetchFailStreak || 0) + 1;
    const want = state.fetchFailStreak >= 3 ? 'warning' : 'info';
    const payload = (sev) => ({ dedupeKey: FETCH_KEY, severity: sev,
      title: `governance-checker could not fetch origin (${state.fetchFailStreak} consecutive tick${state.fetchFailStreak > 1 ? 's' : ''})`,
      body: `git fetch failed; skipped evaluation to avoid false alarms off stale state. ${want === 'warning' ? 'Persistent — the checker has been network-blind across multiple ticks; enforcement is effectively paused. Investigate.' : 'Will retry next tick.'}` });
    applyFetchFailAlert(state, want, payload, alertSink, nowMs);
    // #637 (Langston's correction to option (a)): this path updates lastTick and
    // returns with gradedRefSha null (the resolver resolves nothing on a failed fetch). Persisting the LAST GOOD
    // sha here would let the heartbeat resolve carrying a ref this tick never
    // graded at — a stale-but-plausible token, which is worse than an honest
    // sentinel. Write NULL explicitly: this tick graded nothing.
    state.gradedRefSha = null;
    state.lastTick = nowMs; saveState(state);
    return { opened: 0, resolved: 0, untaggedCode: 0, fetchOk: false };
  }
  // Layer-B evidence seam (#447): the exact ref sha this tick grades at, so every resolve the checker
  // issues carries a re-derivable reference (`git show <sha>:<doc>`) that Layer-A can shape-validate.
  // P58 (5) / N8: it is now set by gitFetchAndLog → resolveGradedRef — the RESOLVER'S sha, the one every
  // checker read in this process uses — in place of the separate `rev-parse BRANCH` that stood here. A
  // rev-parse failure there throws out of the tick (fail-closed) rather than grading with no sha.
  applyFetchOk(state, alertSink);
  // OBJ-4 (B-GOV-ORPHAN-CLASS): per-tick store-reconcile. state.openAlerts is only a dedup cache; the
  // alert STORE is the SSOT. Snapshot the live (active+scheduled) id set ONCE here — BEFORE the drift/
  // exceptions/decideAlerts adds so the prune can't race this tick's own writes (Langston Step-2) — and
  // drop any cached key whose id is no longer live (resolved out-of-band). Otherwise the stale key
  // SUPPRESSES a legitimate re-open via the dedup guard and openAlerts silently re-accumulates (#352).
  // FAIL-OPEN: liveAlertIds() returns null on any read problem → skip the prune this tick.
  const liveIds = alertSink.liveAlertIds();
  for (const k of decideStaleOpenAlertDrops(state.openAlerts, liveIds)) delete state.openAlerts[k];
  // #490 recurrence guard: warn if the deployed checker code has drifted from origin, so a silent
  // redeploy gap can never again let the box grade with stale logic the way #449 hid for two weeks.
  const DRIFT_KEY = 'gov-code-drift';
  const drift = checkerCodeDrift(undefined, undefined, gradedRefSha);
  if (drift.absentBoth.length > 0) {
    console.warn(`[gov-checker] drift check: ${drift.absentBoth.length} listed file(s) absent at BOTH HEAD and ${gradedRefSha}, ` +
      `skipped as a no-op (R1-Q15): ${drift.absentBoth.join(', ')}`);
  }
  // B-STATUS-BOARD Step-4 record item 2 (Langston): an error is NOT a clean result. It was silent, and it resolved an open
  // drift alert — exactly when a failed fast-forward leaves a NEWLY listed file absent at HEAD only. Say it; resolve nothing.
  if (drift.error) console.error(`[gov-checker] drift check could not compare HEAD with ${gradedRefSha}: ${drift.error}`);
  const act = driftAlertAction(drift, Boolean(state.openAlerts[DRIFT_KEY]));
  if (act === 'open') {
    const id = alertSink.add({ dedupeKey: DRIFT_KEY, severity: 'warning',
      title: 'governance-checker code is STALE vs origin — redeploy the checker box',
      body: driftAlertBody(drift) }, nowMs);
    if (id) state.openAlerts[DRIFT_KEY] = id;
  } else if (act === 'resolve') {
    alertSink.resolve(state.openAlerts[DRIFT_KEY]); delete state.openAlerts[DRIFT_KEY];
  }
  // B-BATCH-ID-ALIAS-GRAMMAR P-2: the alias map, read AT THE GRADED REF, before anything groups or looks up a batch.
  // Same contract as the rulebook below (#449): an unreadable or malformed alias file REFUSES the tick with a critical
  // alert; it never grades with an empty map, which would split every aliased batch in two and page for documents
  // filed under the other name.
  let aliases;
  try {
    aliases = loadAliasesAt(gradedRefSha);
  } catch (e) {
    const ALIAS_KEY = 'gov-aliases-unreadable';
    const body = `The governance checker could not read its batch-id alias file at ${BRANCH} (${gradedRefSha}): ${String(e.message || e).slice(0, 300)}. ` +
      `Refusing to grade this tick: grading without it would treat each aliased batch as two batches and report documents filed under the other name as missing. No batch was graded on this tick. Fix the file at the ref.`;
    if (!state.openAlerts[ALIAS_KEY]) {
      const id = alertSink.add({ dedupeKey: ALIAS_KEY, severity: 'critical',
        title: `governance-checker cannot read its batch-id alias file at ${BRANCH} — grading paused`, body }, nowMs);
      if (id) state.openAlerts[ALIAS_KEY] = id;
    }
    state.gradedRefSha = gradedRefSha; // #637: fetch succeeded, so the sha is real
    state.lastTick = nowMs; saveState(state);
    return { opened: 0, resolved: 0, untaggedCode: 0, fetchOk: true, aliasesUnreadable: true };
  }
  if (state.openAlerts['gov-aliases-unreadable']) {
    alertSink.resolve(state.openAlerts['gov-aliases-unreadable']); delete state.openAlerts['gov-aliases-unreadable'];
  }
  const { batches, untaggedCode } = computeBatchStates(commits, aliases);
  // B-GOV-4 OBJ-3/4: enrich each batch with the shared close-detection primitive (git FIRST-ADD
  // commit time of its completion report + scope), then PIN closed-quiescent batches to their
  // immutable close event BEFORE the grandfather cutoff — so a later leading re-mention of a closed
  // id cannot refresh lastCode past the cutoff and re-grade it. Also sets hasCompletionReport (the
  // OBJ-4 doc-set sentinel). (Both git reads happen on-box at GOV_REF; the pure logic is in
  // anchorClosedBatches so it stays unit-testable.)
  for (const b of batches) {
    b.completionAddTime = completionReportCommitTime(b.batchId);
    b.scopeAddTime = scopeCommitTime(b.batchId);
  }
  anchorClosedBatches(batches);
  // B-GOV-3 OBJ-1: GRANDFATHER CUTOFF — enforce only on batches whose (now anchored) close is
  // at/after the cutoff (key on lastCode → a straddler that closes after go-live is still
  // enforced). Pre-cutoff batches are grandfathered (no retroactive flagging — the flood fix). A
  // batch with no determinable close (lastCode null) is grandfathered too. ★ This filter lives
  // ONLY in the live tick; the Obj-3 backtest tests docPresent/preAuditStructure directly and
  // applies no cutoff, so it grades historical fixtures with the cutoff bypassed (Langston Catch #1;
  // mechanism corrected B-GOV-4 Step-4 — the backtest calls neither computeBatchStates nor decideAlerts).
  const enforceable = applyCutoff(batches, ENFORCEMENT_CUTOFF_MS);
  // OBJ-1 (B-GOV-2): read each enforceable batch's declared change-class from its scope header.
  for (const b of enforceable) { const d = readDeclaredClass(b.batchId); b.declaredClass = d.class; b.classDeclared = d.declared; }
  // #449 fail-loud: loadExceptions now reads the ledger at the graded ref and THROWS on an empty/
  // unreadable rulebook. An enforcer that cannot read its suppressions must refuse to grade, not
  // grade permissively — grading with an empty exception set would re-open every legitimately-
  // dispositioned batch. Mirror the fetch-fail contract: raise a critical alert, persist, exit the
  // tick with zero opens/resolves so nothing is mis-graded off a rulebook we could not read.
  let exceptions;
  try {
    exceptions = canonicalizeExceptions(loadExceptions(gradedRefSha), aliases);
  } catch (e) {
    const EXC_KEY = 'gov-exceptions-unreadable';
    const body = `The governance checker could not read GOVERNANCE_EXCEPTIONS.md at ${BRANCH} (${gradedRefSha}): ${String(e.message || e).slice(0, 300)}. ` +
      `Refusing to grade this tick — grading with no rulebook would re-open every dispositioned batch (#449). No batch was graded on this tick. Investigate the checker's git access to the ref.`;
    if (!state.openAlerts[EXC_KEY]) {
      const id = alertSink.add({ dedupeKey: EXC_KEY, severity: 'critical',
        title: `governance-checker cannot read its rulebook at ${BRANCH} — grading paused`, body }, nowMs);
      if (id) state.openAlerts[EXC_KEY] = id;
    }
    // P40: the weekly legs still run with an unreadable rulebook — they read other files at the same sha.
    maybeRunWeekly(state, nowMs, liveIds);
    state.gradedRefSha = gradedRefSha; // #637: fetch succeeded, so the sha is real
    state.lastTick = nowMs; saveState(state);
    return { opened: 0, resolved: 0, untaggedCode: 0, fetchOk: true, rulebookUnreadable: true };
  }
  // rulebook read cleanly — clear any prior unreadable alert.
  if (state.openAlerts['gov-exceptions-unreadable']) {
    alertSink.resolve(state.openAlerts['gov-exceptions-unreadable']);
    delete state.openAlerts['gov-exceptions-unreadable'];
  }
  // P25 (B-PLAN-CURRENCY-CHECK OBJ-10), DORMANT behind EXCEPTIONS_V2_ENABLED: surface every ledger row the
  // parser could not honour, and resolve (graded-sha evidence) each open key that now parses cleanly.
  // Flag off → nothing opened AND nothing resolved: a reverted flag FREEZES an open malformed alert, never
  // auto-clears it.
  if (EXCEPTIONS_V2_ENABLED) {
    const mal = decideMalformedAlerts(exceptions.malformed, Object.keys(state.openAlerts), gradedRefSha);
    for (const a of mal.toOpen) {
      if (!state.openAlerts[a.dedupeKey]) {
        const id = alertSink.add(a, nowMs);
        if (id) state.openAlerts[a.dedupeKey] = id;
      }
    }
    for (const k of mal.toResolveKeys) {
      const id = state.openAlerts[k];
      if (id) { alertSink.resolve(id); delete state.openAlerts[k]; }
    }
  }
  // OBJ-1 (B-GOV-ORPHAN-CLASS): apply confirmed class-overrides here — AFTER loadExceptions (the
  // readDeclaredClass loop at :466 ran before the ledger was read) and BEFORE decideAlerts. PRECEDENCE:
  // a confirmed override WINS over the in-header change-class (the override is the Langston-confirmed
  // human disposition, gated on confirmed_by; the header is a self-authored mechanical declaration).
  // The supersede log goes to stdout → journald (durable, not console-scroll — Langston Step-2).
  for (const b of enforceable) {
    const ovr = exceptions.classOverride.get(b.batchId);
    if (!ovr) continue;
    if (b.classDeclared && b.declaredClass && b.declaredClass !== ovr) {
      console.log(`[gov-checker] class-override ${b.batchId} supersedes header ${b.declaredClass} -> ${ovr} (confirmed)`);
    }
    b.declaredClass = ovr;
    b.classDeclared = true;
  }
  // P38 (B-PLAN-CURRENCY-CHECK OBJ-1), gated by PLAN_LINE.enabled (read it in config.mjs; switched on by the P61 flip, 84b1dbb71): the plan-state rule. It reads NOTHING with
  // the flag off (so a plan edit cannot page while the rule is dormant). On: the plan and the Batch Completion
  // listing are each read ONCE, at gradedRefSha (the resolver's sha — the one the resolve evidence carries).
  // Resolves run BEFORE opens, so a changed malformed list resolves the old singleton and re-opens it. The
  // other rules continue whatever this rule finds: an unreadable plan or empty listing FREEZES only this rule.
  let planVerify = () => false, planOpened = 0, planResolved = 0;
  if (PLAN_LINE.enabled) {
    const plan = runPlanLineRule({ naConfirmed: exceptions.naConfirmed,
      malformedOpen: Boolean(state.openAlerts[PLANLINE_MALFORMED_KEY]), malformedSig: state.planMalformedSig ?? null });
    for (const k of plan.toResolveKeys) {
      const id = state.openAlerts[k];
      if (id) { alertSink.resolve(id); delete state.openAlerts[k]; planResolved++; }
    }
    for (const a of plan.toOpen) {
      if (!state.openAlerts[a.dedupeKey]) {
        const id = alertSink.add(a, nowMs);
        if (id) { state.openAlerts[a.dedupeKey] = id; planOpened++; }
      }
    }
    if (state.openAlerts[PLANLINE_MALFORMED_KEY]) state.planMalformedSig = plan.malformedSig; else delete state.planMalformedSig;
    planVerify = plan.verifyPlanLine;
    // The liveness line exists only when the rule runs (P38): the counts are a pure function of the two reads at
    // `ref=`, so an offline plan-lines-preview.mjs run at that sha reproduces them.
    console.log(plan.liveness);
  }
  const confirmedOverride = (bid) => exceptions.classOverride.has(bid);
  const { toOpen, toResolveKeys } = decideAlerts(enforceable, exceptions, nowMs, { confirmedOverride });
  // dedupe via own state (logical key → alert id); only add if not already open.
  for (const a of toOpen) {
    if (!state.openAlerts[a.dedupeKey]) {
      const id = alertSink.add(a, nowMs);
      if (id) state.openAlerts[a.dedupeKey] = id;
    }
  }
  for (const k of toResolveKeys) {
    const id = state.openAlerts[k];
    if (id) { alertSink.resolve(id); delete state.openAlerts[k]; }
  }
  // B-GOV-4 OBJ-4b: orphan re-verify sweep. Resolve doc-gap alerts whose batch left the -n300
  // window (decideAlerts no longer iterates them, so their keys can't re-enter toResolveKeys and
  // they re-surface forever — the P19-B6.6 symptom) — but RE-VERIFY at GOV_REF first (whole-tree
  // docPresent/N-A, not the window), never blind-resolve, so a genuinely-missing aged-out doc
  // stays surfaced (Langston Step-2 Finding 2).
  const enforceableIds = new Set(enforceable.map((b) => b.batchId));
  // OBJ-1/2/3 (B-GOV-ORPHAN-CLASS): resolve an out-of-window batch's EFFECTIVE class — a confirmed
  // class-override WINS over the scope header (same precedence as the in-window path at :492).
  const classFor = (bid) => exceptions.classOverride.get(bid) || readDeclaredClass(bid).class;
  const isClassDeclared = (bid) => exceptions.classOverride.has(bid) || readDeclaredClass(bid).declared;
  // OBJ-3: class-aware verifyDoc — an aged-out doc-gap resolves when the doc is present, na-confirmed,
  // OR NOT REQUIRED for the batch's class. Reuse checkBatchDocset's effectiveRequired (class.required ∪
  // REQUIRED_IF) so a P19 hotfix STILL requires phase_19_plan and a genuinely-missing required doc stays
  // surfaced (no cry-silence — Langston's prior Step-2 Finding 2 preserved).
  const verifyDoc = (bid, doc) => {
    if (docPresent(bid, doc) || exceptions.naConfirmed.has(`${bid}:${doc}`)) return true;
    const required = checkBatchDocset(bid, classFor(bid), { requiredOnly: true }).required;
    return !(doc in required); // doc not in the effective required set for this class → not owed
  };
  // B-TASK-LIST-SLOT (#1009): an aged-out ledger-row alert resolves when the row is now present, the
  // report no longer grades (null), or a confirmed N/A exists — re-verified at GOV_REF, never blind.
  const verifyLedgerRow = makeVerifyLedgerRow(exceptions.naConfirmed);
  const { resolve: orphanResolve, keep: orphanKeep } =
    decideOrphanSweep(Object.keys(state.openAlerts), enforceableIds, verifyDoc, isClassDeclared, verifyLedgerRow, planVerify);
  for (const key of orphanResolve) {
    const id = state.openAlerts[key];
    if (id) { alertSink.resolve(id); delete state.openAlerts[key]; }
    console.warn(`[gov-checker] orphan-sweep RESOLVED ${key} (verified satisfied at ${gradedRefSha})`);
  }
  for (const key of orphanKeep) {
    console.warn(`[gov-checker] orphan-sweep KEPT ${key} (still missing out-of-window — real gap, not silenced)`);
  }
  if (untaggedCode > 0) console.warn(`[gov-checker] ${untaggedCode} untagged CODE commits in window (low-sev; see Obj-9)`);
  // P40: the weekly census and mistake pass (gated by their config.mjs flags — read the values there), after every enforcement
  // decision of this tick, so a weekly fault can never change what the tick graded.
  maybeRunWeekly(state, nowMs, liveIds);
  // #637: publish the graded sha so the SEPARATE heartbeat process can cite it.
  state.gradedRefSha = gradedRefSha;
  state.lastTick = nowMs;
  saveState(state);
  // planOpened counts adds the sink CONFIRMED (it returned an id). planResolved counts resolve CALLS issued on a stored
  // id — NOT confirmed resolves: alertSink.resolve swallows a failed resolve and returns nothing — and it excludes the
  // per-leg orphan-sweep resolves, which sit in `resolved` (an intent count). Neither is a precision measure (#1107).
  return { opened: toOpen.length, resolved: toResolveKeys.length + orphanResolve.length, untaggedCode, planOpened, planResolved };
}

// CLI entry (only when run directly on the box)
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = tick();
  // Step 4 G6 CONDITION 3 (Langston): the plan-line counts were returned and read by nobody — they are printed here, and
  // the P61 flip carries the first live tick's line (with plan.liveness) before any plan-line alert is trusted.
  console.log(`[gov-checker] tick: opened=${r.opened} resolved=${r.resolved} untaggedCode=${r.untaggedCode} planOpened=${r.planOpened} planResolved=${r.planResolved}`);
}
