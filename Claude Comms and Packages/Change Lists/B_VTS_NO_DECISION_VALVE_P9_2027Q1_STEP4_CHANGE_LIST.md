# B-VTS-NO-DECISION-VALVE — P9 January 2027 collision audit, Step 4

**Declared change-class:** `sub_batch`

**Document set:** Each row below gives its status at this review and the work owed at close.

**Step 2:** `Claude Comms and Packages/Scope Files/B_VTS_NO_DECISION_VALVE_P9_2027Q1_PRE_AUDIT.md` at `5c083c99c16329e783b106102d134f37f5fecd68`.

| Document | Disposition |
|---|---|
| Scope | Present, `Claude Comms and Packages/Scope Files/B_VTS_NO_DECISION_VALVE_P9_2027Q1_SCOPE.md`. Step 1 approved at `45b983c153c593a36aa83b8047da1b6e5a000d5d`. |
| Pre-audit | Present at the Step 2 path above. Coltrane approved r2 on Jan 1 at 17:35:10 UTC, replying to `1588610813378433105`. |
| Completion report | Parent report present at `Claude Comms and Packages/Batch Completion/B_VTS_NO_DECISION_VALVE_COMPLETION_REPORT.md`. January maintenance receipt absent until release proof and the controlled alert handoff. |
| Batch Catalog | Present, `1-system-manual/BATCH_CATALOG.md`. Record the P9 result against the existing completed parent at close. |
| Phase History | Present, `1-system-manual/PHASE_HISTORY.md`. Add the January maintenance outcome at close. |
| System Manual | Present, `1-system-manual/SYSTEM_MANUAL.md`. Reconcile the guard inventory and quarterly evidence at close. |
| System Impact Map | Present, `1-system-manual/SYSTEM_IMPACT_MAP.md`. Reconcile the inventory and the stale count in the venue-grid comment at governance. |
| Changes and Fixes | Present, `1-system-manual/CHANGES_AND_FIXES.md`. Record the fix at close. |
| Running Issues | Present, `1-system-manual/RUNNING_ISSUES.md`. Keep #1075 and #1145 with their existing history and record the disposition of the outstanding candidates. |
| Post Audit Roadmap | Judged N/A. Standing maintenance under the completed parent supplies the work and recurrence. |
| Deleted Components Log | Judged N/A. This review adds one entry. |
| Adjustment Framework | Judged N/A. No settings, tuning or policy adjustment. |
| Phase 19 Plan | Present, `1-system-manual/PHASE_19_PLAN.md`. The existing 3n.q3 row is closed. |
| Sprint to Live Plan | Present, `1-system-manual/SPRINT_TO_LIVE_PLAN.md`. Row 4 is closed. |
| Shared and owner memory | Present, `.claude/memory/MEMORY.md` and `.claude/memory/MEMORY_CC_C.md`. Record the owner boundary separately from the review diff and record the result at close. |
| Reviewer memory | Judged N/A for owner edits. Send the exact evidence to Coltrane through the review handoff. |
| Owner task list | Present, `Claude Comms and Packages/SCRATCH_CHECKLIST_2026-07-27_Kyle-CCC.md`. Log the standing maintenance result at close. Other crew task lists are outside this owner scope. |
| Delivery board and deployment register | Existing parent card is Complete. No separate board placement or deployment window is requested for this diff review. Step 6 requires its own authorization. |

## Exact comparison

Review the candidate identified by the dispatch against its sole parent `5c083c99c16329e783b106102d134f37f5fecd68`. The two planned implementation paths and the evidence document are the diff. At pickup, the implementation files and cited resolver consumers matched fetched shared `ad6a2dfda9f9d38acd934ff139c69b2732cf8641`. The retained Step 2 captures cover the Kraken online currency listing and the active database xStock listing. Historical GEN trade reach remains unmeasured.

**MODIFIED — `shared/asset-classes.ts`, USD guard**

Before:

```ts
  'ES/USD',   // xStock: Eversource
  'IR/USD',   // xStock: Ingersoll Rand
  'STRK/USD', // xStock: Strategy (STRK)  | Crypto: STRK — 16 crypto VTS closes mis-stamped xstock_spot since 09-01
  'STX/USD',  // xStock: Seagate          | Crypto: STX  — 63 crypto VTS closes mis-stamped xstock_spot since 09-01
  'WELL/USD', // xStock: Welltower
  // EUR-quote regression-locks: XSTOCK_SPOT_SYMBOLS is /USD-only today, but
```

After:

```ts
  'ES/USD',   // xStock: Eversource
  'IR/USD',   // xStock: Ingersoll Rand
  'STRK/USD', // xStock: Strategy (STRK)  | Crypto: STRK — 16 crypto VTS closes mis-stamped xstock_spot since 09-01
  'STX/USD',  // xStock: Seagate          | Crypto: STX  — 63 crypto VTS closes mis-stamped xstock_spot since 09-01
  'WELL/USD', // xStock: Welltower
  'GEN/USD',
  // EUR-quote regression-locks: XSTOCK_SPOT_SYMBOLS is /USD-only today, but
```

**MODIFIED — `server/tests/unit/b79-0f-asset-class-collisions.test.ts`, registry fixture and exact inventory**

Before:

```ts
  // Extend with the 9 USD_COLLISIONS not in the bootstrap set.
  for (const sym of USD_COLLISIONS) {
    if (!fixture.has(sym)) {
      fixture.set(sym, { name: sym.split('/')[0], sector: 'XLK' });
    }
  }
  _replaceXstockUniverse(fixture);
```

After:

```ts
  for (const sym of OCTOBER_USD_COLLISIONS) {
    if (!fixture.has(sym)) {
      fixture.set(sym, { name: sym.split('/')[0], sector: 'XLK' });
    }
  }
  fixture.set('GEN/USD', { name: null, sector: 'XLK' });
  fixture.set('BDX/USD', { name: null, sector: 'XLV' });
  _replaceXstockUniverse(fixture);
});

afterAll(() => {
  _replaceXstockUniverse(originalUniverse);
});
```

The inventory expectation is the 32 prior pairs plus `GEN/USD`. Member sets re-derived from the declaration show 16 USD and 16 EUR on the parent and 17 USD and 16 EUR on the candidate. Both IR entries and all six EDU, STRK and SUI entries are retained. The candidate has no GEN/EUR or BDX/USD guard entry. The BDX route also asserts positive registry membership and absence from the guard.

## Discriminating controls and remaining proof

- The four targeted Vitest suites passed 92/92 with the guard restored: collision resolver, asset-class integrity, VTS no-decision valve and VTS trade persistence. Restored stdout SHA-256 `bee378dc7a2a408e2c6cc5b3098d165f385cd83f50eb11aa856448d3fd91e650`.
- Removed only the single `'GEN/USD',` line from the guard and ran the collision suite with the same fixtures, then restored the original bytes. Of its 49 tests, exactly the inventory and bare GEN assertions failed. Bare GEN returned `xstock_spot` with the independent registry seed. Both explicit GEN xStock routes and seeded BDX still passed without a warning. Mutation stdout SHA-256 `959baa310f4b1b135f07fd854bed3ea7f0741c663be66beeb5a6b4e69d97e6de`. The full receipt is retained with the quarterly audit evidence.
- **Review question:** Does the diff preserve exact quote membership, and do the independent registry seed and one-line mutation discriminate the bare crypto path from the explicit xStock paths and BDX? The approved source-reach review is recorded in Step 2 A1a, including the claim-only fresh reader and independent replay.
- For Steps 7 and 8, carry the full accepted O3 plan. The checked build must establish the outer loop, signal generation and prospective-open branches independently and connect the class to its immediate consumer. At each applicable fee, ATR/archive, friction, feedback and bootstrap sink, a valid xStock stamp must win with zero bare lookups, and an eligible paired missing or invalid stamp must reach the crypto fallback. The offline implementation tests grade resolver and existing consumer controls. Serving evidence and any historical GEN trade consequence remain open.

## Parked boundaries

Step 4 needs the exact Coltrane code ruling. Step 5 needs that ruling and all seven exact candidate jobs green, with a fresh current shared parent before any placement. Release and verification are separately gated. Keep `53ec89a7-b481-47e8-841e-c8fcadfb825a` active and unacknowledged until verified release and a reviewed disposition for all six retained candidates. After those conditions, resolve under `codex-c` with evidence, read back terminal state, then verify exactly one Apr 1, 2027 14:00 UTC `collision-set-reaudit` successor.

Between gates return to KD-183 Connection Drill Step 8, Condition B, Jan 2 at 14:07 UTC, with the Jan 4 fallback before 13:30 UTC. Preserve the Jan 4 holiday reopening read and the #707 and 124b return conditions.
