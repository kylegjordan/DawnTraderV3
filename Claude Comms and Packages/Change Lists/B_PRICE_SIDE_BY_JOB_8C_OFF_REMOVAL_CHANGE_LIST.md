# B-PRICE-SIDE-BY-JOB 8c-OFF-REMOVAL — Step 4 change list

**Declared change class:** `sub_batch`, as stated in the approved scope. The batch removes the dark-launch choice from an existing pricing path and deploys the row removal in a second, parent-ordered ref.

| Document | Status at the implementation refs |
| --- | --- |
| Scope | Present. `Scope Files/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_SCOPE.md`. |
| Pre-audit and plan | Present. `Scope Files/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_PRE_AUDIT.md`. |
| Completion report | Absent. Step 11 follows staging and governance. |
| Batch Catalog | 8c removal entry absent. Due at Step 10. |
| Phase History | 8c removal entry absent. Due at Step 10. |
| System Manual | Permanent active-crypto geometry change absent. Due at Step 10. |
| System Impact Map | Birth, open, P7 and row-set changes absent. Due at Step 10. |
| Changes and Fixes | N/A. This is the scoped follow-through to the reviewed 8c change and has its own change list and completion report. |
| Running Issues | Off-removal cross-reference absent. Check and update at Step 10. |
| Deleted Components Log | Present in A. Add the exact switch-row removal and staging evidence at Step 10. |
| Adjustment Framework | N/A. No strategy adjustment or threshold tuning. |
| Phase 19 Plan | N/A. Sprint-to-live row 17 carries this sub-batch. |

**Step 2:** `Scope Files/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_PRE_AUDIT.md` at approved ref `7c65050f5ab377e21782cd96a9d3c1314fa82377`. Coltrane's 2026-11-25T09:49:44Z seed-replay amendment is recorded in P7 at B.

| Exact implementation ref | Deployment effect |
| --- | --- |
| A `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016` | Removes live reliance on the switch from the reader, active birth, boot and shared knob shape used by both shadow paths. The active crypto open requires exact `sided`. The switch row remains available during the Phase A cutover. |
| B `3282a856fe3cb8356702e5e00c8713139173429c` | Direct child of A. Checks the live process and switch under the deployment lock, deletes only the switch row, and enforces the exact three physical crypto rows at boot. |

The parent week remains **NO-RESULT, no stop trigger, operational hold discharged**, at `34fec1121b8127fc987ab85c837cf31e366169e7`. The retired DB name is `crypto_birth_sided_enabled`. The tracked-tree fence has positive controls for immutable historical occurrences and rejects an occurrence outside the frozen allowlist.

## A · Modified active birth and open

Before, the active birth's bypass could create a midpoint stamp in `server/services/signal-orchestrator.ts`.

```ts
if (!_cbKnobs.sidedEnabled) {
  if (levelGeometryStampOf(rawSignal.metadata) === null) {
    rawSignal = { ...rawSignal, metadata: { ...(rawSignal.metadata ?? {}), levelGeometry: 'mid' } };
  }
} else {
```

After, the existing quote-based build reaches the same rebase and persists its stamp. A refused build exits here, before grid or sizing.

```ts
if (!_cb.ok) return _cbRefuse(_cb.reason);
rawSignal = {
  ...rawSignal,
  entryPrice: _cb.entryPrice,
  stopPrice: _cb.stopPrice,
  targetPrice: _cb.targetPrice,
  metadata: { ...(rawSignal.metadata ?? {}), ..._cb.stamp },
};
```

The active open admission check in `server/services/active-execution-engine.ts` changes from `levelGeometryStampOf(signal.metadata) === null` to `!== 'sided'` for crypto. The diagnostic names the rejected value. Existing xStock, VTS and historical readers still decode midpoint geometry, and crypto P7 snapshots and birth-to-open stamp hops stay in place.

## B · New migration and modified boot

The transaction locks writes for the brief census, deletes the exact switch row and compares the complete retained rows before and after. The fresh-seed exception requires the original writer and the identical non-null seed timestamp across all four rows.

```sql
IF switch_row.value = '0'::jsonb AND (
  switch_row.updated_at IS NULL OR EXISTS (
    SELECT 1 FROM module_constants
     WHERE module_name = 'level_basis' AND asset_class = 'crypto_spot'
       AND (updated_by IS DISTINCT FROM 'b-price-side-8c' OR updated_at IS DISTINCT FROM switch_row.updated_at)
  )
) THEN
  RAISE EXCEPTION '8c Phase B precondition: OFF row lacks matching original seed provenance';
END IF;
```

The boot verifier inspects raw rows after warmup. It counts rows even if the ordinary numeric resolver would hide them because they have other scopes or nonnumeric values.

```ts
const rows = getCachedModuleRowsForAssetClass(LEVEL_BASIS_MODULE, CRYPTO_KEY.assetClass);
if (rows.length !== REQUIRED_BOOT_ROWS.size) {
  throw new Error(`expected exactly ${REQUIRED_BOOT_ROWS.size} crypto_spot rows, found ${rows.length}`);
}
const remaining = new Map(REQUIRED_BOOT_ROWS);
for (const { constantName, value, exchange, strategy, regime } of rows) {
  if (!remaining.has(constantName) || value !== remaining.get(constantName)
    || exchange !== CRYPTO_KEY.exchange || strategy !== CRYPTO_KEY.strategy || regime !== CRYPTO_KEY.regime) {
    throw new Error(`unexpected name, dimensions or value for ${constantName}`);
  }
  remaining.delete(constantName);
}
```

## B revision 3 · Moved the staging prerequisite inside the deployment lock

Coltrane approved A and held B revision 2 (`87b780be815910c614907ba42f6587e84810c930`) in Discord `1575092604402409568`'s review thread. An external check could pass while a different governed deployment changes the process before this migration deletes the row. The old deployer proceeded from its dirty-worktree check directly to deployment notices and the checkout reset.

After that same dirty-worktree check, B revision 3 now reads the proposed target under the existing deploy lock. This excerpt shows the new decision point before any reset, build or migration.

```bash
B8C_TARGET=$(git ls-tree "$SHA" -- "drizzle/migrations/$B8C_MIGRATION") || fail "cannot inspect the target for the 8c migration"
if [ -n "$B8C_TARGET" ]; then
  B8C_SQL=$(git show "$SHA:$B8C_GATE_SQL") || fail "cannot read the target 8c deployment prerequisite"
  B8C_STATE=$(printf '%s\n' "$B8C_SQL" | "$STAGING_DB_READER") || fail "cannot read the 8c database prerequisite"
  case "$B8C_STATE" in
    PENDING_ON)
      [ "$(git rev-parse HEAD)" = "$B8C_PHASE_A" ] || fail "8c removal requires exact Phase A live before migration"
      node scripts/b8c-off-removal-verify-a.mjs "$B8C_PHASE_A" || fail "8c Phase A running-process proof failed"
      say "8c pending migration admitted: exact Phase A live and four-row switch ON gate passed"
      ;;
```

The SQL reads the row population and migration ledger in one statement through the installed, governed `dt-sql` reader. A pending migration requires zero ledger entries and the three exact retained rows plus the ON row. An already-applied migration requires one exact ledger entry and only the three retained rows. All remaining states, subprocess failures and missing evidence refuse. The already-applied branch allows normal later deploys, while earlier targets without the forward migration do not invoke this gate.

The root-owned `/usr/local/bin/dt-deploy` is installed separately from the checkout. Before shared promotion of B or any descendant, INFRA must install the reviewed bytes (`scripts/dt-deploy.sh` SHA-256 `8835871626b97951292081ff2b249a91f217a80886c678e3d029ae74221ecad6`) and verify the installed digest and rule-controlled ownership and mode. This is a prerequisite of this change. The A-phase deployment and a later retry both use the ordinary deployment and open-window checks.

## Proof and execution sequence

- Phase A focused tests passed 58/58 across five files. Phase B focused tests passed 111/111 across seven files, including the real birth and open entry points, exact boot population and existing hop checks. The TypeScript check found the same 314 known errors as the baseline, with no regression.
- Disposable PostgreSQL 15.20 passed 15/15 against the actual seed, forward, recovery and staging census files. The tests covered both allowed forward populations, state between the transaction and ledger write, recorded completion, invalid or mutated populations, drift during delete, restoration of the exact staging ON tuple and a duplicate ledger entry. The governed DB helper validator and all 30 of its mutation checks passed.
- The first B candidate `7f4ef0800` passed the complete empty-database replay of 227 manifest migrations in CI `45591698971`. The DB helper validator then rejected the fixture's independent connection. Revisions 2 and 3 reuse the approved pool and close each test session. Forward migration and rollback bytes are identical across the three candidates. Exact B revision 3 CI is `45595430916`.
- The Linux deployment sandbox passed 32/32 against the exact Git-index deployer bytes. Both the census and the verifier checked the actual deploy-lock SHA in the sandbox. Exact A and ON reached the migration command. An older running SHA with A on disk, OFF and a failed reader each retained the original HEAD and reached neither build nor migration. A recorded migration with the exact retained rows permitted a later deploy with a different running SHA.
- Phase A's process check compares git HEAD, built marker, deploy record and liveness to the same reviewed SHA. It also checks the running PM2 process and its timestamp relative to the bundle and deploy record. It rejects a wrong SHA and an older process serving the newer bundle file.
- Live B needs a positive Phase A process proof plus the exact four-row ON census, both under its own lock before reset. The governed staging reader returned `PENDING_ON` on 2026-11-25 before A was live. That is a positive control for the database half only.
- The preflight compared 227 recorded staging migration names with 226 forward filenames at A and 227 at B. The original 8c seed was present in both instruments. A had two pending migrations from other owners, for alert-orphan cleanup and universe refresh. B would add the 8c removal. Coordinate both pre-existing migrations and repeat the governed census immediately before any deploy.
- For recovery, return to exact A and prove it is live before reinserting the reviewed ON tuple. If the SQL and ledger are out of sync, settle the exact state under P7 before proceeding.

**REVIEWER: claim-only · identify the settling objects and other possible states for safe staging versus fresh replay · HIT: liveness rereads the bundle's disk stamp, the operator checks occur before the deploy lock, and the SQL transaction precedes the ledger write · re-derived y.** The staged old-reader positive control is the switch lookup at `e3a96a812:server/core/trading/level-build-config.ts:58`. Its pattern has no match in the three equivalent Phase A source files. The deployer's lock now spans the census, PM2 identity proof, build, migration and restart. The seed exception verifies row provenance. Because the runner records the ledger separately after the migration, a retry with three retained rows and no exact ledger entry stops for review.

**Review ask:** Regrade the exact B revision 3 against the Phase B blocker. Challenge whether any governed deploy can get from an older running SHA, OFF, failed proof or an inconsistent ledger to migration, and verify how the installed-deployer prerequisite closes the gate before shared promotion. A remains at the approved ref.

## Step 4 disposition

Coltrane: **PROCEED** on exact A `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016` at 10:19:14Z, and **BLOCKER-1 CLOSED / PROCEED** on exact B revision 3 `3282a856fe3cb8356702e5e00c8713139173429c` at 10:34:29Z (2026-11-25, dispatch `1575096609417592903`). He independently passed all 32 sandbox cases, verified B's direct A parent and reproduced the deployer digest. He requires all four jobs of exact B CI `45595430916` and verification of that digest with governed ownership and mode on staging before B is promoted to shared or deployed.

The producer-side mutation run independently rejected both suppressing the identity-verifier failure and sending the OFF result down the pending-ON branch. Staging still serves `e3a96a8126f0280a9568bb1823b9210783f0afe0`. The installed deployer at the preflight was root:root mode 0755 with SHA-256 `b60e42b1a93cf818e38af5cdc4eeee17ce27a209572a1c0458e34cd5e98928ec`, which differs from the required digest.

Staging coordination was dispatched to OLD, NEW and INFRA in Discord `1575096734860841062`. Another governed read reproduced both pending migrations at exact A. The same current register census found five open windows: B-RTB-PROMOTION-RETRY-STORM, B-TOKEN-WATCH-BIRTH-CAP, B-TOKEN-WATCH-FOLLOWUP-MEMORY, B-UNIVERSE-REFRESH-ACTS and B-XSTOCK-BAR-AVAILABILITY. Re-read the register and ledger immediately before both deployments and ask the owners about any impact. No staging deploy occurred during Step 4.

## Step 5 staging sequence

Exact B CI `45595430916` finished with TypeScript Check, Test Suite, Build and Docker Build all green. The Test Suite's fresh database migration, deploy sandbox and application tests passed. At the A-only integration candidate, the four affected local test files passed all 43 tests and the application and migration paths are byte-identical to exact A.

Integrate exact A as a parent of the shared branch first. A's application changes do not introduce the 8c migration. Keep B on its review refs until there is a permitted staging slot and exact A is live and proven. Publishing B earlier would cause ordinary deploy targets that inherit B to require exact A prematurely. Before publishing B check its four CI jobs, the installed deployer digest, the current staging identity, and the settled window and pending migration dispositions. B's locked gate still repeats its own checks at execution.

NEW confirmed the 2026-11-25T10:40:21Z HOLD on exact A while OLD's universe-refresh migration remains held. NEW can run its own reviewed rollback-row comparison and pre-counts immediately before a slot after 21:00 UTC, conditional on OLD clearing the hold and agreeing to fold in the alert-orphan migration. NEW owns the immediate orphan and total-count verification after that combined migration. Coordination is with PM (Discord `1575098895472795718`), OLD, NEW and INFRA.

INFRA installed the exact reviewed deployer on 2026-11-25 at 11:12:51Z (Discord `1575107040416899237`, evidence ref `4adf16fdb46f447af8fbcaa6a59a5ecd6c976414`). ANALYST read back root:root mode 0755 and the required SHA-256. The staging application HEAD, build marker and deploy record still identify `e3a96a8126f0280a9568bb1823b9210783f0afe0`, restart 715. The two app deployments remain separate from this completed installation. Recheck the installed digest immediately before publishing B.

## Phase B rebase checklist

- [ ] **Carry the slot-check directory rule onto B's copy of the fossil test.** Exact B `3282a856fe3cb8356702e5e00c8713139173429c` carries its own `server/tests/unit/b8c-off-removal.test.ts`, which still lists slot-check records file by file. Shared `61971da673051c31c24ff677d2594894e0db6fae` replaced those entries with the `isSlotCheckRecord` rule: exact prefix `1-system-manual/pm/slot-checks/`, direct children only, case-sensitive, plus a positive control on real records and six lookalike refusals. When B is rebased onto shared, B's test must keep that rule and drop the per-file entries; otherwise every new PM slot-check record that quotes the retired switch fails CI. Langston PROCEED on `61971da67` (Discord `1577339261265649785`), with CI `46671022038` 4/4 green on a head carrying the rule. His optional nit, a `.md` suffix check, is not taken in this fold. Disposition (1): folded into B's rebase.

## Follow-ups folded under 8c (Langston, Discord `1577343692203884759`, 2026-12-01)

Both came out of the VIA/USD VTS exit read (Discord `1577342903829659861`). Owner ANALYST. Neither is a new slot.

- [x] **Put the deciding quantities on the refusal line.** The hourly `[8a-P4c][VTS_XS_SYM]` line counts `too_old` and `too_wide` refusals but carries neither the effective age ceiling nor the computed width (`(ask-bid)/mid`, `vts-xs-guard.ts:47`) for the look that was refused. Without them the `too_old`/`too_wide` split cannot be re-measured, and the exit spread knob (`exit_max_spread_fraction`, 0.0107) cannot be tuned from the population it refuses. Add both fields to the refusal output. Disposition (2): added to 8c. **Implemented in the commit titled "deciding age and width on the VTS xStock hourly refusal line" (Step 3; Step 4 pending; sha in the Step-4 post):** the exit selector now passes the guard's own age, width and the width ceiling it applied through to the instrument, and the hourly symbol line appends `tooOldAgeMs`, `tooOldCeilMs`, `tooWideWidth` and `tooWideCeil` as `n:min/p50/max` over the looks the live guard refused (`n:0` when none). Each `n` sits beside the `live=[…]` refusal count, so a refusal that carried no value shows as a gap. Telemetry only: the selector's price, reason and ceiling are unchanged. Unit tests 78/78 on the three affected files; type-check baseline 314 = 314. Deploys with the Phase B slot.
- [ ] **Entry admissibility on a symbol whose book never permits an exit check.** VIA/USD gave 0 of 30 passing exit checks in the regular 14Z hour, and every row in the settled part of that hour was 1.46% to 3.4% wide against the 0.0107 knob. That is no exit route at any hour, not a near miss. No change to the exit knob is proposed (Kyle 2026-09-03 put the burden on the proposer). The open question is the entry side: whether the VTS should open an xStock whose recent book width already rules out every exit check. This sits under KD-19's entry-open question and is decided there. Disposition (2): added to 8c, against KD-19.

## P9 · Step 10 — the one-time cutover gate retired (CC-C, 2026-12-02, commit `6e74c4b59`)

Phase B is deployed (`dffd30c0e`, 11:44:40Z) and its migration is recorded once, so the gate that refused a Phase B deploy before Phase A was proven has done its only job. Leaving it would keep a dead branch in the one deploy path.

**Removed from `scripts/dt-deploy.sh`:** the `STAGING_DB_READER`, `B8C_PHASE_A`, `B8C_MIGRATION` and `B8C_GATE_SQL` constants and the gate block that ran the Phase A verifier and the stage-A census whenever the target sha carried the 8c migration.
**Archived (non-compilable `.removed`, logged in `DELETED_COMPONENTS_LOG.md` 2026-12-02):** `scripts/b8c-off-removal-verify-a.mjs`, `scripts/b8c-off-removal-stage-a-census.sql` → `1-system-manual/_archive/deleted-code/…20261202-B-PRICE-SIDE-BY-JOB-8C.removed`.
**Tests:** `scripts/test-dt-deploy-windows.py` — the gate cases collapse to one control: a target carrying the migration (and not the census file) deploys on the ordinary path (30/30 pass on Linux). The tripwire fakes named `dt-sql` and `node` leave `guard.log` empty, but that empty log is an uncontrolled zero on its own: what gives it reach is that the fakes sit on a prepended `PATH`, and the same case proves that prepend took effect because the fake `npm` recorded exactly `npm run build` and `npm run db:migrate` (`#661` leg 1). The harness's constants fence proves only `STAGING_DB_READER` and `B8C_PHASE_A` gone; `B8C_MIGRATION` and `B8C_GATE_SQL` are shown gone by direct grep of the shipped script (zero hits at `6e74c4b59`). `server/tests/unit/b8c-off-removal.test.ts` drops the verifier case and adds two governance records that name the retired switch to its fossil allowlist: the Step-7 record, and `SYSTEM_IMPACT_MAP.md`, whose S30 row records the deletion (`8ae570024` had broken the fossil test until this line; Langston Step-4 BLOCKER-1). `…-postgres.test.ts` drops the gate assertions and keeps the forward/rollback row proofs.

**No-caller census (§9.5(a-ii)).** `git grep -e B8C_ -e b8c-off-removal-verify-a -e b8c-off-removal-stage-a-census -e verifyPhaseA HEAD -- . ':!*.removed' ':!Claude Comms and Packages/Change Lists/*'` at `8ae570024`: hits only in `DELETED_COMPONENTS_LOG.md` (the removal record) and the env name `DT_B8C_LOCAL_POSTGRES` in the postgres test (a substring match, not a gate piece). **Positive control:** the same `B8C_` pattern finds 10 lines in `scripts/dt-deploy.sh` at the parent `be9db0253`. **State written by the gate:** none — it only read and refused, so no surviving reader can be stranded.

⛔ **`dt-deploy` DOES NOT INSTALL ITSELF (`#1004`).** Before any deploy of a head at or after `6e74c4b59`, `/usr/local/bin/dt-deploy` must be hand-installed from that blob and verified: `sha256 a3b7dd0108a412803aaf6c691c4fb9d688031c69ec00441ede21febd1e5125d9`. Until then the installed copy still carries the gate, and it REFUSES every deploy of a head at or after `6e74c4b59`: the gate fires because the migration file is still in the target, then `git show <target>:scripts/b8c-off-removal-stage-a-census.sql` fails because that file is archived at the target ("cannot read the target 8c deployment prerequisite"). The refusal is loud and comes before the reset, so nothing is disturbed, but deploys of the branch head are blocked until the install; deploys of earlier shas are unaffected. Verified 2026-12-02: the installed copy holds the gate (line 306), and `git ls-tree 6e74c4b59` lists the migration file and not the census file.
