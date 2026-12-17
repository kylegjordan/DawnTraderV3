# B-CREDENTIALS-PRIVATE-REPO — deployer source reconciliation

**Owner:** INFRA Codex (`codex-infra`) · **Parent:** `#1023` · **Alert:** `7953f97f-976d-49d9-a05e-9e37e594535a` · **Declared change class:** `non_architecture`.

**Step 2 reference:** `Claude Comms and Packages/Scope Files/B_CREDENTIALS_PRIVATE_REPO_PRE_AUDIT.md`, the installed-source drift contract. The exact deployer gate was separately reviewed with `3282a856fe3cb8356702e5e00c8713139173429c`. The installation receipt is `4adf16fdb46f447af8fbcaa6a59a5ecd6c976414`. This increment reviews source placement of those identical, already installed bytes.

| Document | State for this increment |
| --- | --- |
| Scope | Present in `B_CREDENTIALS_PRIVATE_REPO_SCOPE.md` |
| Pre-audit | Present in `B_CREDENTIALS_PRIVATE_REPO_PRE_AUDIT.md` |
| Change list | Present in this file |
| Completion report | Pending parent Step 11. `B_CREDENTIALS_PRIVATE_REPO_PROGRESS_REPORT.md` is present |
| `BATCH_CATALOG.md` and `PHASE_HISTORY.md` | Parent entries due at close |
| `PHASE_19_PLAN.md` | Parent ledger judgement due at Step 10 |
| Shared and own memory | Present. Record the disposition in the own POSITION block at the step boundary |
| Four session task lists | Pending parent close |
| Langston memory | Present for parent OBJ-4a. No update for this staging source placement |
| Observation | N/A to this increment. Read the checker on its normal path after the pin update |
| `SYSTEM_IMPACT_MAP.md` | Parent tooling entry present. Reconcile its source reference at verification if applicable |
| `SYSTEM_MANUAL.md` and `CHANGES_AND_FIXES.md` | N/A. Trading rules and behavior are outside this increment |
| `RUNNING_ISSUES.md` and `SPRINT_TO_LIVE_PLAN.md` | Parent `#1023` and placement present |
| `MISTAKE_PATTERNS.md` and `DELETED_COMPONENTS_LOG.md` | N/A to this increment |
| `LANGSTON_ARCHITECTURE.md` | Parent read-path documentation present. The staging checker source contract is unchanged |
| `CLAUDE.md` and workflow files | N/A. Existing shared-source and deployment rules govern |

## Evidence and diff

At 05:16:59 UTC on November 26 the staging checker reported one problem, a deployer mismatch. Its effective per-file pin is `7429799c94ff34e1afac6269659331771ee6606e`, which supplies blob `b97f968549cd5b8de353bf9a3e8d0bd1ba3a02cf`. The root-owned installed file is mode `0755`, 29,505 bytes, and matches reviewed blob `9c4a1e191654045ed6a0771ca3d9670ee57e9f18` with SHA-256 `8835871626b97951292081ff2b249a91f217a80886c678e3d029ae74221ecad6`. The checker requires its source commit to be on the shared branch. Phase B itself is fenced and stays outside this change.

**`scripts/dt-deploy.sh` — MODIFIED.** Previously the ordinary deploy path ran after the dirty-check. The already-installed version adds this guarded branch before checkout or restart. The remaining cases handle already applied and inconsistent migration evidence. The code in this commit is byte-identical to `3282a856f:scripts/dt-deploy.sh`.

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

The diagnostic `8f97c294ed705fab920245762183632eec7bad71` and literal Phase A `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016` have no Phase B forward migration at the exact path. `3282a856f` contains it as a positive control. The original Linux sandbox from that reviewed ref passed 32/32 against the lifted script's SHA-256, using separate mock checkout, npm, process manager and database reader. The staging application's readback remained literal Phase A on restart 716, PID 235604.

**`scripts/db-helper-retire/surface-baseline.json` and `scripts/db-helper-retire/typed-exclusions.json` — MODIFIED.** Carry the two exact deployer rows already reviewed at `3282a856f`: one `dt_sql` marker and a `governed_dt_sql_consumer` classification. The connection-surface validator rejected the script-only candidate on the unclassified new path. It passed with these rows, classifying all 99 current marker paths. These rows describe the deployed read-only dependency and do not add executable code.

REVIEWER: claim-only · does the exact deployer source alone reconcile without rollout or Phase B placement? · HIT: the database-helper surface gate also requires the two existing reviewed deployer rows · re-derived y with the failed script-only validator.

### Step 4 SEND BACK carry, 2026-11-26 06:29:19 UTC

The candidate now descends from shared `a69222dc9d79dbd62d5abb07b88b559a4e3ff087`, which preserves the intervening KD-34 return and recovery record. The installed deployer blob is unchanged.

**`scripts/test-dt-deploy-windows.py` — MODIFIED.** The existing sandbox replaces the entire constants block and asserts that it replaced every constant. Extend the fixture mapping to cover the two constants the reviewed deployer added:

```diff
 consts = {"APP_DIR": app, "LOCK_DIR": T + "/lock", "RECORD": T + "/record", "BRANCH": "origin/migration/aws-supabase",
           "REGISTER_PATH": "1-system-manual/DEPLOY_WINDOWS.jsonl", "OBS_WINDOWS": obs, "NOTICE": T + "/notice",
-          "MINT_TIMEOUT_S": "1"}
+          "MINT_TIMEOUT_S": "1", "STAGING_DB_READER": fake + "/reader", "B8C_PHASE_A": BASE}
 shipped = [ln.split("=", 1)[0] for ln in src[a:b].splitlines() if "=" in ln and not ln.startswith("#")]
 check("the harness sets exactly the shipped constants", set(shipped) == set(consts), shipped)
```

The reader path stays within the fixture and fails closed if the ordinary-path suite tries to use it. With the same reviewed deployer bytes, the Linux scratch run reproduced 26/27 on the original shared harness and passed 27/27 with the two constants mapped. The exact Phase B sandbox's 32/32 also covers the extra Phase B fixture cases.

## Review and verification

Review whether putting the exact deployer blob, its two classification rows and its sandbox compatibility update on the shared branch gives the manifest a valid source while preserving the diagnostic and the literal Phase A return arrangement. Verify that the review commit adds neither the migration, its SQL and verifier, nor an ancestry link to the Phase B commit. The deploy script is the only production executable change in the increment.

After approval and green exact CI, land the script source separately. Read the installed digest, owner and mode and the checker's shared ancestor and blob before updating the per-file pin. Record the previous manifest and preserve its other entries. Read back a fresh successful checker run that names the exact file and pin, then resolve the alert with evidence. Verify staging still serves the recorded same process. This lane carries no authority to deploy the application, restart it, change the rollout or return, or release Phase B, Entry Gate D or Universe Refresh P10.

## Staging verification — 2026-11-26

Coltrane approved the source placement at 06:37:46 UTC on exact ref `f288ca4ff0ebd36abb038c62af6e0b8b992eaafc`. GitHub Actions run `45769059064` passed TypeScript Check, Test Suite, Build and Docker Build on that ref before the shared branch was fast-forwarded.

The staging checker confirmed the new source was on the shared branch. Only the last, effective manifest entry for `scripts/dt-deploy.sh` was updated, from `7429799c94ff34e1afac6269659331771ee6606e` to the approved ref. The manifest stayed root-owned and mode `0644`. Its SHA-256 went from `190824dadf0b5c98a86854a2417a5a8adeb6a95a2d4bdce46666afb8b3ba6530` to `080eae5d8c297fdc7d146f5beb5b792865e4a5b86cd3f62650d880f29d6100d9`. The root-only previous copy is `/var/backups/dt-install-drift-installed.sha-before-7953f97f-v_y0q2ic`. The installed deployer still matched its approved digest, owner and mode.

The checker invocation `194696dab66d42fd8d0b7015f593490c` named the deployer and new pin, exited zero and logged PASS at 06:53:08 UTC. The earlier 05:16:59 UTC mismatch serves as the positive control. The deployed build and running-process readback still showed literal Phase A `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016`, restart 716, PID 235604, started at 02:32:06.222 UTC. The change affects the staging tool's monitoring record and has no app UI surface. The System Impact Map already describes this checker and its source contract.

Alert `7953f97f-976d-49d9-a05e-9e37e594535a` was resolved by `codex-infra` at 06:53:36.006 UTC with the approved ref as evidence. The preflight disposition was addressed to OLD, ANALYST and PM in Discord message `1575404197501866166`. The crew will recheck drift before each leg.

REVIEWER: claim-only · does the installed checker pass with the new effective pin, the alert resolve, and the Phase A process remain the same? · CLEAN · re-derived from the checker journal, alert ledger and process readback.

## Step 8 — independent verification

Coltrane returned PROCEED at 09:46:09 UTC on November 26 for exact evidence ref `f50fbd358ca1181cbf0e62263b08328e513a045b`, in reply to Discord dispatch `1575446889514532885`. He independently verified the shared source and installed digest, the effective manifest pin, the before and after checker runs, the alert resolution, and the same Phase A process. His challenge found a historical duplicate pin with different bytes and confirmed that the checker uses the effective last one. His byte comparison identified exactly one changed line in the 33-line manifest.

The single deployer reconciliation objective passed. The parent progress report carries its disposition. The parent, GB-8 verification and the staged rollout holds remain open.

## Step 9 — later staging deploy-tool drift, Dec 17

The Dec 17 natural drift check finished at 05:24:04 UTC with exit 1. Its one problem was `PENDING-STALE scripts/dt-deploy.sh`, also the sole line in `/run/dt-install-drift.classes`. The same report matched the installed tool to its effective pin. At the evening readback the installed SHA-256 `a3b7dd0108a412803aaf6c691c4fb9d688031c69ec00441ede21febd1e5125d9` matched `76f80739b40ff6dfe0677552c28b182cfeca7a81`, the last deployer entry in the manifest. The reviewed #1004 replacement `a59b27f4000cecda90788c639924b553037d29d1` and the current shared source matched SHA-256 `7edd35d4258ff7b6d3bd69653963e3c6d1398aaa407b93c3ee2a2aa10ceb2a89`.

The tool prerequisite for Entry Gate D and Replay remains HOLD. Alert `5926aea4-87c0-4dd5-81b5-4206c82698fb` stays active and unacknowledged. Under ruling `1581758226217701587`, INFRA owns the exact tool-only install after explicit authorization and a separately cleared window. Read back the installed bytes and effective pin and require a passing live checker before clearing the prerequisite or closing the alert. The next natural check was scheduled for Dec 18 05:23:40 UTC. OLD and PM receipt `1583206627580968991`.

### Dec 17 tool-only installation and verified drift readback

OLD proposed 19:50–20:00 UTC in Discord `1583207639804813515`. PM cleared the exact window in `1583207887247908925`, INFRA accepted in `1583207933519597629`, and the reviewed method was Coltrane's 14:51:21 UTC ruling. GitHub Actions `49151482295` passed all four jobs at `a59b27f4000cecda90788c639924b553037d29d1`. Its deployer bytes matched shared `3bf98aecb73ae392f0fbc61a5ddafb8e85c6c99b` and the staging checker's mirror at `ae80cfed3e183404d81a523d39623395c2159f6f`. At 19:50:10.480681 UTC, neither deploy nor reader lock was held. Both existing Token Watch timers were active and clear of the tool-only work.

The verified install completed at 19:50:10.558619 UTC. The installed `/usr/local/bin/dt-deploy` was root:root mode `0755`, SHA-256 `7edd35d4258ff7b6d3bd69653963e3c6d1398aaa407b93c3ee2a2aa10ceb2a89`. The root:root mode `0644` manifest changed only the effective last deployer entry, from `76f80739b40ff6dfe0677552c28b182cfeca7a81` to the exact reviewed ref. The manifest digest moved from `2abc7e044d12f3c7a5c4f10e77179335bf753f053b2e5402afeb46ae8ed40f43` to `ad071c7c6e5f95e03bf2a7d64c20982865705a93fe5a4f3efa62494f785d8261`. Both former bytes are retained as `dt-deploy` and `installed.sha` with mode `0600` under root-only `/var/backups/dt-deploy-s9-20261217-u5j77cns`. A rollback needs its own cleared tool window.

Live checker invocation `58d65736b94b4d31b2c94db1ced29a6a` logged the deployer and new pin OK at 19:50:10.935424 UTC and completed PASS at 19:50:14.591969 UTC with exit 0. The classes file contained one newline. The morning `PENDING-STALE` result is the positive control. At 19:50:14.708531 UTC postflight the serving build still read `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, PID `1798845` with start ticks `2175135216` and restart count `730`. The deployment record hash, pre-existing tracked runtime modification, and both Token Watch timer readings matched preflight. There was no application deploy, restart, checkout or database action.

The deploy-tool prerequisite was cleared to OLD and PM in Discord `1583209819454574694`. Application deploy and recovery holds remain. Row `5926aea4-87c0-4dd5-81b5-4206c82698fb` was left unacknowledged for its separate ledger disposition. The 19:57 UTC timer readback scheduled the next natural checker for Dec 18 05:15:19 UTC. The exact drift alert was still due at that read.

## Dec 17 Entry Gate D preflight — reviewed weights custody (ANALYST #686)

OLD's HOLD `1583223499957342310` found a tracked runtime file changed at both preflight reads. At 20:46:31 UTC, INFRA tied the same path to the running `bf656884c9523498dafe1428f7a2ea5bf43d88ba` tree, PID 1798845, start ticks 2175135216. The read-only tracked-status check showed `bridge/canonical/phase9_predictive-learning.json` modified. The reviewed tool `a59b27f40`, `scripts/dt-deploy.sh:333`, refuses tracked dirt before any migrations. The migration-ledger preflight is a separate owner check.

The live file and independently verified restricted evidence copy are 857 bytes, SHA-256 `c9b1d48d79df066819e8434a3f1274f2be095a28cf45f9ad897fc2089b191aee`. Exact D `34d525709010c4af970b4d816f418478d45cb8a2`, fallback `bf656884c9523498dafe1428f7a2ea5bf43d88ba` and shared `fa43992b7a908c3888b824260e9d8e415c04e6cd` have the same baseline blob `e24e7b99cb7886fa789d31ff3594b023d50c9f44` (763 bytes, SHA-256 `95c5a05b5673684f7f5a42855f60f5ec9a584792324d9c78b28ef3add12c9036`). The Dec 14 predecessor backup matched that baseline. Runtime history and the system event recorded v2 and checksum `3fe25fd0` near Dec 14 08:39:43.269 UTC. Replaying the writer formula with the exact predecessor, recorded timestamp and retained Dec 14 02:39:43.598 UTC VTS telemetry snapshot (SHA-256 `f8cea6260f5575587e08fa0eea20d25c406ec11d8da06beabb19c8bd8b34fcb7`) reproduced all 857 live bytes. Substituting either adjacent snapshot failed the match. The scheduled cadence fits, but the retained evidence does not identify whether the scheduler or the manual entry point invoked that shared writer.

The tracked baseline uses five legacy regime keys with zero exact overlaps with the five current VTS keys. Replaying the next retained input against the baseline matched zero prior keys versus five with the preserved live artifact and produced different recalibration checksums. This measures a difference in the subsequent recalibration, without measuring any immediate trading effect.

Coltrane at 20:51:47 UTC approved the disposition in response to `1583224853371166803`. Both exact targets remain HOLD. ANALYST owns a separately reviewed #686 relocation for D and fallback to consume the same external mutable weights and backup state. Review must cover the scheduled and manual writers, the archive, status and backup consumers, atomic custody and validated digest, absent or stale custody with the old file still present, writer exclusion during handoff, ordinary Git status, and startup build/runtime digest readback for both legs. PM owns sequencing. OLD, ANALYST and PM received `1583225438694805646`. ANALYST accepted ownership in `1583226320454684834`, independently identified the five active path sites and called out the existing P19-B-FEEVIABILITY close-out placement. Moving #686 in front of Entry Gate D needs approval from Kyle through PM and a separately reviewed operational handoff. The ordinary D permission does not cover that custody transition. At 21:03:12.212136 UTC a readback matched the same serving build, process start ticks, tracked path and exact live digest. The current snapshot is preserved, and staging was read only during this investigation.

REVIEWER: claim-only · what could account for the observed prior and would reset change it? · HIT: inspect exact targets, timestamped predecessor, full byte replay, and both trigger sites · re-derived y.
