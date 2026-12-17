# B-VTS-CRYPTO-DI-CARRY — Step 4 code review

Row 99a, issue #1273, KD-240. **Declared change-class: `architecture`.** The review request names the exact pushed ref. The isolated review base is `a3cad1604d02c0a38bb6604d7cea542cd2fbace5` (CI run 50066688385, four jobs green). The pickup head `27835861797545b4b984aa7c897801c8a281b3b5` differs from that base only in the CC-B handover memory.

**Step 2:** `Claude Comms and Packages/Scope Files/B_VTS_CRYPTO_DI_CARRY_PRE_AUDIT.md`, Langston PROCEED at `31de9010a` (`1582005309927596084`). A9, A10 and A12 are folded, A11 is implemented, A13 is recorded.

| Class document | Status at Step 4 |
|---|---|
| Scope | Present, `Claude Comms and Packages/Scope Files/B_VTS_CRYPTO_DI_CARRY_SCOPE.md`. |
| Pre-audit | Present, path above. |
| Completion report | Absent, due at Step 11 after verified observations. |
| BATCH_CATALOG | Batch entry due at Step 10, required. |
| PHASE_HISTORY | Batch entry due at Step 10, required. |
| System Manual | Batch entry due at Step 10, required. |
| System Impact Map | Batch entry due at Step 10, required. |
| CHANGES_AND_FIXES | Conditional, apply at Step 10 if a separate change record is called for. |
| RUNNING_ISSUES | #1273 present, disposition due at Step 10. |
| POST_AUDIT_ROADMAP | N/A, sprint row 99a is the placed home. |
| DELETED_COMPONENTS_LOG | N/A, the carry adds fields and removes no component. |
| PHASE_19_PLAN | N/A, this is a sprint row. Step 10 names `SPRINT_TO_LIVE_PLAN.md` row 99a. |
| ADJUSTMENT_FRAMEWORK | Record the class-local epoch boundary at Step 10. |

## Modified — crypto VTS hand-off

Before, the scanner branch returned the pair with DBS and ATR, while the fallback used only the symbol and cold-start routing tags. Downstream DI was read through a cast.

```ts
// Scanner tail
dbsScore: (p as any).dbsScore,
dbsCategory: (p as any).dbsCategory,
dbsSlope: (p as any).dbsSlope,
atr: (p as any).atr,
// Cold start
validPairs.push({ symbol: canonicalSymbol, pool: 'rotational' as const, sourcePool: 'quant-trend' });
// Signal input
(pair as any).di as number | undefined
```

After, the scanner and fallback return a common type. Both carry finite DI, and the fallback carries the available DBS fields under its existing routing tags. The consumer and the DI distribution diagnostic both read `pair.di`.

```ts
// Scanner and cold-start pushes
di: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
// Cold-start additions
dbsScore: p.dbsScore,
dbsCategory: p.dbsCategory,
dbsSlope: p.dbsSlope,
// Signal input
pair.di
// DI distribution
if (pair.di !== undefined) {
  console.log(`[21][DI_DIST] ${pair.symbol} DI=${pair.di.toFixed(2)} pool=${pair.sourcePool ?? 'quant'}`);
}
```

Please check that an absent or non-finite value takes the kernel's existing default while a finite zero stays a measured input. Confirm that the cold-start routing tags and the strong-trend formula remain intact, and that actual cold-start use is still unproved on staging.

## New — forward migration and rollback

The forward file follows the ledger and row 103 capture migration. It locks the crypto VTS epoch row and requires matching live and ledger epochs in either the staging or bootstrap lineage.

```sql
UPDATE module_constants
SET value = to_jsonb(value::text::numeric + 1), updated_by = 'b-vts-crypto-di-carry', updated_at = now()
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
  AND asset_class = 'crypto_spot' AND constant_name = 'vts'
RETURNING value::text::numeric INTO updated_epoch;
```

The operator-run rollback requires the row 99a boundary to own the current epoch, advances it by one, copies its verdict, and removes one forward registration in the same transaction. The forward guard refuses after either rollback. Reintroduction needs a reviewed successor.

Please check both ownership guards, the ledger prerequisites, transaction atomicity and the distinction between runner and operator basis. The local migration tests read the SQL and manifest. They do not execute SQL against staging.

## Evidence and registered observation

- Both upstream branches are exercised with controlled scanner and Active Filter Pool inputs. The controls include defined, absent, zero and non-finite DI. The kernel tests cover the effect on quant-trend probability, the DBS-controlled strong-trend path and the provenance stamp. With the row 103 capture tests and epoch fences, all 76 targeted tests passed across six files. The TypeScript baseline check found the same 313 diagnostics as the saved baseline.
- `REVIEWER: claim-only · what other states are consistent · dropped upstream DI, fabricated default, wrong kernel arm, short-history 50 · re-derived y.` The owner verified both `getIdealPoolPairs` pushes and the typed consumer in `vts-runner.ts`, the unchanged maker/taker routing and the DBS-only strong-trend probability in `net-expectancy-kernel.ts`. An Active Filter Pool entry can lack DI, and the short-history value 50 can carry measured provenance. The fixtures establish the hand-off and default on controlled inputs. A12 records the outstanding live cold-start proof.
- The Step 7 witness excludes 0 and exactly 50. Report measured exact-50 rows separately and enumerate epoch-9 rows lacking the kernel provenance stamp. The report must carry A12's fence-only cold-start evidence limit and the Step 10 document obligations from A10.
- Deployment stays after row 2d and before row 100, subject to KD-185 and PM slotting. There is no live observation in this change list.

## Step 4 correction after Coltrane's Dec 17 send-back

- At `836e55396`, Coltrane replayed the 245 preceding manifest entries on PostgreSQL 17.5. The fresh database reached live and ledger crypto VTS epoch 6. The hard-coded epoch 8 guard refused. Fence A's two pre-ledger wildcard hand bumps account for the difference between the lineages. The replacement verifies the exact file, kind, from/to epochs and creation parent of all five edges. It supports bootstrap 6 → 7 and staging 8 → 9. The registered Step 7 staging cohort remains epoch 9.
- `scripts/db-migrate.ts` executes the SQL and then inserts the file name. At the old ref, stopping between those statements left a committed boundary with no registration. The forward file now inserts its own registration after the boundary and before COMMIT. The existing runner's second insert is conflict-safe. A registration failure rolls back the boundary and the live epoch with it.
- The PostgreSQL fixture uses the migrated bootstrap lineage and a two-epoch staging fixture. It runs the shipped SQL bodies and checks the boundary and registration together before the runner can insert. The controls include a duplicate registration, a gapped chain with the same filenames and latest epoch, a foreign rollback owner and refusal to reapply after a successful rollback. The older Fence A rollback tests reconstruct the pre-99a state inside their test transactions so the new protected boundary cannot mask their intended checks.
- An isolated local PostgreSQL 17.5 replay sent the shipped SQL and disconnected before the runner could insert its marker. A fresh connection saw one new boundary and exactly one marker on each lineage. On retry, the unmodified runner found zero pending files in a fixture manifest containing only row 99a. Actual rollback advanced 7 → 8 and 9 → 10 and removed the marker. The gapped and duplicate-marker controls left their original state intact. This covers the two fixture lineages. Exact CI provides the complete fresh-manifest run.
- **REVIEWER:** claim-only · what could still pass the lineage or registration evidence? · HIT: a gapped chain kept the old five names and counts, and the protection on the new boundary could mask older rollback guards · re-derived y. Match every edge and restore only the new migration's state in the affected older fixtures. A database commit does not establish an app restart.
- The DI producers, kernel behavior, 20-open witness, measured-50 and missing-provenance counts, and A12 live cold-start evidence limit are carried forward from the reviewed ref.
