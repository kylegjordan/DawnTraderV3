# B-ROLLBACK-EPOCH-FORWARD — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture · SPRINT row 121, beside row 99 (KD-207 r4, KD-213) · owner CC-B · carries `#1045` (re-homed in this commit from CC-C / `PHASE_19_PLAN` 3b.b-c to CC-B / row 121; second instance recorded on the issue)
Scope: `B_ROLLBACK_EPOCH_FORWARD_SCOPE.md` (Langston PROCEED `1579431907341508760`, conditions C-1 to C-6 + three minor points).
**Every citation below is at `origin/migration/aws-supabase` = `adb0e6b9f` unless it names another ref.** Staging reads are through `dt-sql` (KD-96).

---

## 0. PREVIOUSLY STATED → NOW (top, per §9.2)

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | manifest entries 237 | **238** | re-counted at `adb0e6b9f`; one forward file landed since the scope's count |
| 2 | forward files with a sibling rollback 148 | **153** | same re-count; scope counted at an older ref |
| 3 | rollback files 162 | **163** (159 `-rollback.sql` + 4 `.rollback.sql`) | same re-count |
| 4 | rollbacks with no `_migrations` delete 120 | **121** | same re-count |
| 5 | arm (e) "54" `module_constants` DELETE/UPDATE sites | **35 files / 37 statements** | the 54 counted every `module_constants` mention; arm (e) is only DELETE/UPDATE statements keyed on `updated_by` (C-2) — table in §3.4 |
| 6 | epoch-moving rollbacks 7 | **9** (7 forward-bumping + the 2 broken ones) | the 7 were only the correct ones; objective 2 repairs the other 2, so the fence population is 9 |
| 7 | ledger constraints cited by line (`:136-171`) | **cited by constraint name** (C-6); the table body now sits at fence-a `:142-177` | lines move; names do not |
| 8 | SIM dt-deploy entry `:4073` | **`:4097`** | SIM grew |
| 9 | `#1045` at RUNNING_ISSUES `:9421`/`:9440` | **HOME line `:9448`** (entry head `:9429`) | ledger grew |
| 10 | SYSTEM_MANUAL Migration Management `:11542-11556` | **`:11555-11569`** | manual grew |
| 11 | `module_constants` 1,089 rows | **1,092** | staging re-read 12-13 (control for the 8 epoch rows) |
| 12 | staging `_migrations` = manifest | **234 applied vs 238 in manifest, plus 2 intentional orphans** | 6 manifest entries not yet applied (fence-a, fence-a2, r2doubleprime, retained-ring-writer-guard, rtb-promotion-retry-storm, db-unreachable-posture-settings-max-age) — all held behind the deploy gate |
| 13 | scope §5: the dt-deploy refusal reads `_migrations` "with the app's own DB login, **not dt-sql**" | **a fail-closed `dt-sql --csv` read** | measured: the `dt-sql` grant in `/etc/sudoers.d/dtsql` is read-only, single-attempt and locks on doubt — the app login would put a writeable credential in a script that runs `git reset --hard` and `db:migrate`. ⚠️ **The grant is narrow; the `deploy` ACCOUNT is not** (`sudo -n -l` as `deploy` also lists `(ALL) NOPASSWD: ALL`) — the narrowness is this script's reach, not the account's privilege. Exits are split by meaning (P6). **RULED YES by Langston at `2120ff2e6` (`1581611148019765260`).** |

---

## 1. THE SIX SOURCES — WHAT WAS READ

| # | source | read | what it gave |
|---|---|---|---|
| 1 | **code at the ref** | the 10 epoch-touching rollback files, fence-a + its rollback, `scripts/db-migrate.ts`, `scripts/db-migrate-session.ts`, `scripts/dt-deploy.sh`, `server/startup/calibration-epoch-ledger-check.ts`, `server/tests/unit/b-epoch-parity-fence-migrations.test.ts`, all 163 rollback files by census script | §2-§3 |
| 2 | **runtime + database** | staging `dt-sql`: the 8 epoch rows + `updated_by`, `module_constants` count, `_migrations` (234 rows); `dt-sql --status` as `deploy` (OK, rc 0); `/etc/sudoers.d/dtsql` | A2, A5 |
| 3 | **System Impact Map** | `:443` (the "no rollback file" claim), `:4097` dt-deploy entry, the boot-check entry | A8 |
| 4 | **System Manual** | Migration Management `:11555-11569` | A8 |
| 5 | **batch reports + ledger** | `#1045` (`RUNNING_ISSUES:9429-9448`), `B_EPOCH_PARITY_FENCE` scope/pre-audit (row 99), `ADJUSTMENT_FRAMEWORK` `:62`, CALIBRATION EPOCHS `:584`-end (rules 1-8, last line `:627`) | A1, A7 |
| 6 | **`bridge/canonical/`** | grep for the epoch across its 14 files: **0 hits — consulted, no coverage.** The epoch was born 2026-06-10 (`becf000dc`), after the governance change, so the canonical corpus cannot speak to it | provenance below |

**Provenance (§9.5(b)).** The epoch was introduced by `becf000dc` (2026-06-10, "Item 4 Phase B step 2"): per-source `calibration_epoch`, manual-but-mandatory bumps, Welford reset on mismatch, fail-hard boot assertion. **The forward-only rule exists in exactly one place: the 8a-p3 rollback header** (`2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql:3-8`): *"AN EPOCH ONLY MOVES FORWARD … a decrement would re-join post-rollback rows to a pre-batch epoch they no longer match in time."* `ADJUSTMENT_FRAMEWORK:62` says the opposite for every module (*"Roll back via inverse UPDATE"*), and the CALIBRATION EPOCHS section has no rollback rule. Introducing commits of the 10 epoch-touching rollbacks: `3b2c4966c`, `aee2bc191`, `16ab0293b`, `8ebd26994`, `084e6605f`, `d5c758f10`, `e01d63329`, `dec9bb9f4`, `49e463f26`, `2b4fbea57`. **Disposition of the two broken rollbacks: (2) relevant, needs updating to today's intent** — they were written before the forward rule was stated, and the rule is the governing intent.

---

## 2. ENTRY-POINT CENSUS (repo-wide, before any trace)

Who **runs** a rollback, who **writes** an epoch, who **reads** the ledger, who **sets** the deploy sha:

| question | members | count |
|---|---|---|
| what applies forward migrations | `scripts/db-migrate.ts` (called by `dt-deploy.sh:356-358` and by CI) | **exactly one** |
| what runs a rollback file | **nothing in code.** `db-migrate.ts:114-118` drops any name containing `rollback` from the forward set; `:121-126` throws if one is in the manifest. `dt-deploy` calls only `npm run db:migrate` (`:356-358`) plus an optional operator-named `--pre-restart` npm script; `package.json`'s only other SQL-applying script is `db:b69-retag` (`:13`, a forward file). PM2/cron not separately read — a hand `psql -f` outside these is invisible to this census. Rollbacks are hand-run by an operator (`psql -f`) | **zero automated; hand-run only** |
| who writes `calibration_epoch` values | the 13 forward files listed in fence-a `:89-101` + the 9 epoch-moving rollbacks + fence-a's own back-fill | enumerated in A3 |
| who reads `calibration_epoch_boundaries` | `server/startup/calibration-epoch-ledger-check.ts:159-160` (boot only) | **exactly one** (`git grep -l calibration_epoch_boundaries` at the ref over `server/ scripts/ drizzle/ shared/ client/` = 6 files: the boot check, `db-migrate-session.ts` (writer-side sha), fence-a, fence-a's rollback, and two test files; no other reader) |
| who sets the deploy sha a ledger row carries | `scripts/db-migrate-session.ts:23` (`DEPLOY_SHA_SETTING`), set per migrate run | **exactly one** |
| who **deletes** `_migrations` rows | the 42 rollbacks that do so (163 − 121); no code path | hand-run only |
| who schedules any of this | nothing; `dt-deploy` is operator-invoked; no cron, timer or bootstrap runs a migration or rollback | zero |

Only one applier and one ledger reader ⇒ no mutual-exclusion question for this batch.

---

## 3. AUDIT FINDINGS

### A1 — the rule has no governed home (objective 1)
`ADJUSTMENT_FRAMEWORK:62` instructs an inverse UPDATE for every module, which for `calibration_epoch` is the decrement the 8a-p3 header forbids. The CALIBRATION EPOCHS section (`:584` to the end, `:627`) has rules 1-8 and no rollback rule. The seed header `2026-06-10-item4-step2-calibration-epoch.sql:12` documents `DELETE FROM module_constants WHERE module_name = 'calibration_epoch'` as its rollback — that wipes every cell's lineage (`#1045` (b)).

### A2 — two rollbacks move epochs backward, and both are silent no-ops today (objective 2)
- **feed-sanity** (`2026-09-03-b-xstock-feed-sanity-rollback.sql:14-16`): DELETEs the xstock/paper_sim class row `WHERE updated_by = 'b-xstock-feed-sanity'` — the cell falls back to the wildcard, an effective decrement. Also: no `BEGIN/COMMIT`; a 12-row `book_state` DELETE at `:8-12`; **no `_migrations` delete**.
- **p4c-inc3** (`2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql:10-16`): UPDATEs vts crypto + xstock to `value - 1 WHERE updated_by = 'b-price-side-8a-p4c-inc3'`; its own header (`:3`) admits it "restores the NUMBER, not the prior updated_by stamps". Its spread-ceiling DELETE at `:6-8` is keyed the same way. It does delete its `_migrations` row (`:18`).
- **Staging, 12-13:** the 8 epoch rows' `updated_by` are `b-price-side-1250` (xstock paper_sim 8, xstock vts 11), `b-price-side-kd19` (crypto vts 8), `b-price-side-8a-p3` (crypto paper_sim 3), the fee-contract batch (xstock live 3), and the two 06-09 hand-bump stamps on the wildcards (*/live 2, */paper_sim 2, */vts 3). **Positive control: the same read returns a non-null `updated_by` for all 8 rows.** ⇒ **both ownership keys match 0 rows**, so each rollback today does nothing to the epoch and reports success. That is the safer failure, still silent.
- `#1045` (filed 09-11) named feed-sanity only; p4c-inc3 was written 09-30, after its census. **Recorded ON `#1045`, not as a new issue (§9.5(b-ii)).**

### A3 — the population (objectives 3, 5, 6)
- 401 top-level `.sql` files (plus 1 in `drizzle/migrations/held/`, `2026-11-08-b-db-size-relief-cutover-reversal.sql` — a non-rollback, unmanifested file; `db-migrate.ts:116` reads only the top level, so the runner never sees it, and the P3 fence glob is top-level too); 238 forward (= 238 manifest entries); 163 rollbacks (159 `-rollback.sql`, 4 `.rollback.sql`); 153 forward files have a sibling rollback; 121 rollbacks do not delete a `_migrations` row.
- **Epoch-moving forward files = 13**, and fence-a's back-fill list `:89-101` names all 13: seed 06-10, 06-11c amr-body, 06-12a evgap, 09-02 fg2-obj5c, 09-03 feed-sanity, 09-11 fee-contract, 09-15 8a-p3, 09-18 8a-p4b, 09-19 8a-p4b-c1, 09-30 p4c-inc3, 10-17 incb, 11-07 kd19, 11-08 1250. ⇒ **the ledger covers every epoch-moving forward file (objective 4's precondition holds).**
- **Epoch-moving rollbacks = 9:** 7 bump +1 with a before-image temp table and a `RAISE` post-check (fee-contract, 8a-p3, 8a-p4b, 8a-p4b-c1, incb, kd19, 1250) + the 2 broken ones. A tenth (netev-refusal-instrument) only drops a column named `calibration_epoch` and moves no value.
- **Four epoch-moving forward files have no rollback:** seed 06-10, 06-11c, 06-12a, 09-02 (objective 6).
- `.rollback.sql` naming: 4 files (`2026-07-05-p19-b8-2-balance-policy`, `2026-07-13-p19-b8-5b-provenance-scalars`, `2026-07-14-p19-b8-5-strategy-gates-crypto-seed`, `2026-07-15-p19-b8-5-exploration-lane`); **none mentions the epoch** — `git grep -l -i calibration_epoch` over `drizzle/migrations/*rollback*` returns 12 files, all `-rollback.sql` (the 9 epoch-moving ones, netev-refusal-instrument, fence-a, fence-a2). **Those 12 are the fence's epoch population: red on exactly 2 before P2, green on all 12 after.** Name forms checked: no `revert`, `undo` or `down` files exist (`git ls-tree` over `drizzle/migrations/`, positive control: the same listing returns the 163 rollback names).

### A4 — arm (e): `module_constants` DELETE/UPDATE keyed on `updated_by` (C-2)
35 files / 37 statements. Row 8 has two `LIKE` DELETEs; row 23 has a DELETE and an UPDATE.

| # | rollback file | statements | row-count check in file | disposition |
|---|---|---|---|---|
| 1 | `2026-04-23-b65-2-rollback.sql` | DELETE ×1 | no | LISTED |
| 2 | `2026-05-05-b72-lever-sweep-rollback.sql` | DELETE ×1 | no | LISTED |
| 3 | `2026-05-08-b79-tec-per-class-be-rows-rollback.sql` | DELETE ×1 | no | LISTED |
| 4 | `2026-05-11-b79-0m-a-xstock-regime-classifier-seeds-rollback.sql` | DELETE ×1 | no | LISTED |
| 5 | `2026-05-11-b79-0m-a-xstock-strategy-gates-seeds-rollback.sql` | DELETE ×1 | no | LISTED |
| 6 | `2026-05-11-b79-0m-b-xstock-tec-enable-rollback.sql` | DELETE ×1 | no | LISTED |
| 7 | `2026-05-24-b79-0n-strategy-per-class-rollback.sql` | DELETE ×1 | no | LISTED |
| 8 | `2026-05-25-b79-0n-confidence-chain-per-class-seed-rollback.sql` | DELETE ×2 (LIKE) | no | LISTED |
| 9 | `2026-05-26-b79-0n-scoring-perclass-seed-rollback.sql` | DELETE ×1 | yes | check present — Step 3 confirms it covers the keyed statement, else LISTED |
| 10 | `2026-05-26-b79-0n-tec-perclass-seed-rollback.sql` | DELETE ×1 | yes | same |
| 11 | `2026-05-27-b79-0n-rtb-phase1-rollback.sql` | DELETE ×1 | yes | same |
| 12 | `2026-06-06-b5-w21-max-holding-ms-rollback.sql` | DELETE ×1 | no | LISTED |
| 13 | `2026-06-11-b45-fee-model-tier1-rollback.sql` | DELETE ×1 | no | LISTED |
| 14 | `2026-06-16-p19-b5c-qd-probe-history-rollback.sql` | DELETE ×1 | no | LISTED |
| 15 | `2026-06-20-reorg-b2-per-class-roi-target-rollback.sql` | DELETE ×1 | no | LISTED |
| 16 | `2026-07-05-p19-b8-2-balance-policy.rollback.sql` | DELETE ×1 | no | LISTED |
| 17 | `2026-07-14-p19-b8-5-strategy-gates-crypto-seed.rollback.sql` | DELETE ×1 | no | LISTED |
| 18 | `2026-07-15-p19-b8-5-exploration-lane.rollback.sql` | DELETE ×1 | no | LISTED |
| 19 | `2026-07-15-p19-b8-6-maker-target-exits-rollback.sql` | DELETE ×1 | no | LISTED |
| 20 | `2026-09-03-b-xstock-feed-sanity-rollback.sql` | DELETE ×1 | no | epoch file — repaired under objective 2 |
| 21 | `2026-09-11-b-ohlc-frame-guard-rollback.sql` | DELETE ×1 | no | LISTED |
| 22 | `2026-09-13-b-geometry-reach-baseline-per-strategy-reach-rollback.sql` | DELETE ×1 | yes | check present — Step 3 confirms coverage, else LISTED |
| 23 | `2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql` | DELETE ×1, UPDATE ×1 | no | epoch file — repaired under objective 2 |
| 24 | `2026-10-07-b-venue-quiet-alerting-rollback.sql` | DELETE ×1 | no | LISTED |
| 25 | `2026-10-10-b-xstock-bid-trigger-reland-inca-rollback.sql` | DELETE ×1 | no | LISTED |
| 26 | `2026-10-11-b-price-staleness-bound-rollback.sql` | DELETE ×1 | no | LISTED |
| 27 | `2026-10-16-b-xstock-bid-trigger-reland-obj6-rollback.sql` | DELETE ×1 | no | LISTED |
| 28 | `2026-11-04-b-crypto-feed-watchdog-rollback.sql` | DELETE ×1 | no | LISTED |
| 29 | `2026-11-05-b-entry-gate-inc-b-rollback.sql` | DELETE ×1 | no | LISTED |
| 30 | `2026-11-05-b-entry-gate-rollback.sql` | DELETE ×1 | no | LISTED |
| 31 | `2026-11-05-b-xstock-correlation-collect-rollback.sql` | DELETE ×1 | no | LISTED |
| 32 | `2026-11-05-b-xstock-dbs-to-strategies-rollback.sql` | DELETE ×1 | no | LISTED |
| 33 | `2026-11-20-b-entry-gate-inc-c-rollback.sql` | DELETE ×1 | no | LISTED |
| 34 | `2026-11-20-b-entry-gate-xstock-price-age-rollback.sql` | DELETE ×1 | no | LISTED |
| 35 | `2026-11-22-b-universe-refresh-acts-rollback.sql` | DELETE ×1 | no | LISTED |

**LISTED** means: the fence records the file by name in an asserted list (count asserted), so a NEW file of this shape fails CI while these 33 stay green with a stated reason. They are not repaired here: none touches an epoch, and a row-count check on each is outside row 121's agreed scope. **The two epoch files leave the list when objective 2 repairs them.**

### A5 — the deploy path cannot see an unmatched migration (objective 4)
- `dt-deploy.sh:241-242` reads the register at `$BRANCH`, not at the target sha; `:233-235` checks ancestry; `:243-252` `win_refuse()` writes stderr + `logger -t dt-deploy`; exit codes in use: 1 (`fail()` and argument refusals, `:75-98`), 2 (`:217`), 3 (dirty tree, `:289-296`), 4 (fail-closed register, `:253-255`), 5 (window), 6 (documented `:16`). **7 is free as a dt-deploy exit**: the `7)` at `:268` is the window reader's *return* code, mapped to exit 5. `:338` is the `git reset`; `:356-358` runs `db:migrate`.
- Nothing compares the target sha's manifest with what the live database has applied. A deploy to an OLDER sha whose manifest lacks an applied migration leaves that migration's effects in place with code that does not expect them — the exact exposure SIM `:443` describes for one column.
- **Staging measurement, 12-13:** `su - deploy -c 'dt-sql --status'` → "OK — not locked", rc 0. `/etc/sudoers.d/dtsql` grants `deploy` exactly `dt-sql-login ""` and `dt-sql-login --csv`. `dt-sql` exits (`/usr/local/bin/dt-sql:20-31`, re-read 12-13): 1 SQL error, 2 pre-attempt refusal, **3 connection refused — address may be BANNED, do not retry**, 4 LOCKED, **5 BUSY — another call running, one at a time, never queued**, 6 transport. ⇒ dt-deploy can read `select name from _migrations` as `dt_reader`; **every non-zero exit refuses, but with exit 8 (the instrument) and per-arm text, never exit 7 (the finding)** — see P6. **BUSY is common, not exotic:** Langston measured `/var/lib/dt-sql/log.jsonl` (7,632 rows, 11-16 → 12-13; 4,030 exit records: 0:3,215 · 1:450 · 2:260 · 5:98 · 4:7), BUSY on 15 of 25 days and all 98 from caller `deploy` ⇒ roughly one deploy in forty would meet a read in flight. Consequence to state in the docs: **a `dt-sql` LOCK blocks every deploy until someone runs `dt-sql --unlock --by <actor>` after finding why it locked.** That is the fail-closed direction, deliberately.
- States the refusal must handle: (i) most forward files have no sibling rollback (238 − 153 = 85), so the per-migration override is the common path, not the exception; (ii) irregular rollback names (the 4 `.rollback.sql`) need a name map, not a suffix rule; (iii) a manifest entry renamed or removed — **C-5 settled below**; (iv) CI seeds `_migrations` from the manifest, so CI never exercises the refusal — the dry-run harness does; (v) the deploy account's access is the sudo grant above; (vi) 121 rollbacks do not delete `_migrations`, so "applied but not in target manifest" is also true after an honest hand rollback of those — the override records it; (vii) fence-a and fence-a2's rollbacks run AFTER the older deploy (their header, fence-a-rollback `:4`), so their path is the override.

### A6 — the boot check goes blind after fence-a's rollback (C-4)
`calibration-epoch-ledger-check.ts:217` `checkCalibrationEpochLedger`; `:222-238` catches any read error as "blind" and raises `calibration-epoch-ledger-check-blind` (`:153` dedupe key). After fence-a's rollback DROPs the table (fence-a-rollback `:24`) the read fails with `42P01` and the check cannot tell "rolled back on purpose" from "unknown blind".

### A7 — the ledger shape (C-1, C-3, C-6)
fence-a creates `calibration_epoch_boundaries` with: `calibration_epoch_boundaries_cell_epoch_key UNIQUE (source, asset_class, to_epoch)`, `_kind_check`, `_bump_check`, `_basis_check` (runner, runner-unstamped, `_migrations.applied_at`, provenance-unknown-pre-ledger), `_sha_check ((deploy_sha IS NOT NULL) = (deployed_at_basis = 'runner'))`, `_parent_check`, `_file_check`; `deployed_at`/`deployed_window` checks. Back-filled forward rows carry `migration_file` and `deployed_at` from `_migrations.applied_at` (fence-a `:300-340`; RAISE at `:330`), RAISING if missing. A hand-run rollback has no runner, no deploy sha and no `_migrations.applied_at` of its own ⇒ **none of the four existing bases fits it.**
fence-a-rollback's header already states the loss: *"any row a later migration inserted is not"* re-derived. A rollback's ledger rows are exactly such rows.

### A8 — the documents disagree with the repo
- **SIM `:443`:** *"the REVERSE path is the exposure and there is no rollback file (§7.1 keeps them out of git)"* — false: 163 rollback files are tracked, and the shared `MEMORY.md` was corrected for the same error on 2026-09-21.
- **SYSTEM_MANUAL `:11555-11569`** ("Migration Management" + "Migration Concerns"): says `drizzle-kit push` is the primary method, *"No rollback files exist"*, *"No migration runner in code"* and *"No rollback capability"* — all false at the ref: `scripts/db-migrate.ts` is the runner `dt-deploy` calls (`:356-358`), the manifest is the ordered list, and 163 rollback files are tracked. Langston's minor point: the topic spans two headings; both are rewritten from the code, not patched.

### A9 — row 99's predicate misses the class-row DELETE
`b-epoch-parity-fence-migrations.test.ts:69` `WRITES_EPOCH` matches `INSERT INTO | UPDATE … module_constants … 'calibration_epoch'` — **not DELETE**, so feed-sanity's backward move is invisible to it. `:80` `forwardFiles()` excludes only `-rollback.sql`, so the 4 `.rollback.sql` files are walked as "forward" (harmless today: none mentions the epoch). Langston's minor point holds: `:70` `WRITES_LEDGER` and `:73` `classify()` already form the shared predicate; row 121 extends that one, it does not write a second.

### Blind-spot lines (the audit aids' eight classes)
1. **Two value lists agreeing** — the fence's rollback population vs `db-migrate.ts`'s skip rule (`includes('rollback')`): compared by hand; both match on the substring, and the fence asserts its population by name so a drift fails.
2. **Literal copies of a list** — fence-a `:89-101` (13 files) vs this audit's 13: compared line by line, equal.
3. **Properties and fields** — `deployed_at_basis` values: compared by hand against `_basis_check`; C-3 adds one.
4. **Sibling producers of one label** — producers of `calibration-epoch-ledger-check-blind`: one (the boot check).
5. **What a site means** — "0 rows matched" for the two broken rollbacks is a real 0 (positive control in A2), not a failed read.
6. **Error paths** — `dt-sql` non-zero exits all refuse, split by meaning: exit 7 = unmatched migration (the finding), exit 8 = no result (the instrument), with per-arm text and a bounded retry on BUSY only (P6); the boot check's catch is split by SQLSTATE (C-4), and the field it reads is established at Step 3 (P8).
7. **A library's own behaviour** — `psql` runs a file without a transaction unless it says `BEGIN` (feed-sanity has none): repaired.
8. **Files outside the TypeScript programs (`scripts/`)** — the census tools do not see `scripts/`; `dt-deploy.sh`, `db-migrate.ts`, `db-migrate-session.ts` were read by hand in full at the cited lines.

---

## 4. CONDITIONS FROM THE SCOPE REVIEW — CLOSED

- **C-1 (latest may be the rollback's own creation row).** The "find through the ledger" rule (rule 5) takes, per cell, the row with the highest `to_epoch`, and requires it to be the forward migration's own bump **or** that migration's own creation row (matched on `migration_file`) **or** a later rollback's bump; otherwise `RAISE`. feed-sanity's cell is the creation case.
- **C-2 (arm (e) lists with dispositions and a count).** §3 A4: 35 files / 37 statements, per-file disposition, count asserted by the fence.
- **C-3 (operator-run basis).** Re-create only `calibration_epoch_boundaries_basis_check`, adding `'operator-run'`. A rollback's row carries `deploy_sha NULL` (already required by `_sha_check` for any non-runner basis), `deployed_at = now()` inside the file, and a `citation` that states its join key: *"operator-run rollback of <forward file>; verdict copied from the forward bump row (source, asset_class, to_epoch = N) — inference, not a fresh KD-207 ruling."* The boot check already accepts a null `deploy_sha`; a test asserts it for `'operator-run'`.
- **C-4 (blind vs rolled back).** New outcome `ledger-rolled-back` and a `readFenceAApplied` dependency: on `42P01` the check queries `_migrations` for `2026-12-07-b-epoch-parity-fence-a.sql` — **absent ⇒ log only (rolled back on purpose); present, or that read fails ⇒ blind, as today.** ⚠️ **Read-site NOT yet established (Langston FINDING-3):** the check keeps only `err.message` (`calibration-epoch-ledger-check.ts:224`) and delegates code-reading to `isDbConnectionClassError` (`:196-198`); nothing shows drizzle's `db.execute` puts the pg SQLSTATE on the thrown object. P8 produces a real dropped-table error first and quotes the field the detection reads.
- **C-5 (fail-closed read; state (iii)).** The `_migrations` read is `dt-sql --csv`; every non-zero exit refuses with exit **8** (the read produced no result — the instrument), with per-arm text and a bounded retry on `dt-sql` 5 only; exit **7** is reserved for an unmatched migration found (P6, Langston BLOCKER-1). State (iii): compare against the **target sha's** manifest (`git show "$SHA:drizzle/migrations/MANIFEST.txt"`); an applied name absent from it is "unmatched" unless it is on a checked-in **orphan allowance list**, which today holds exactly the 2 intentional orphans (b67-1-restore-shadow-flag, b-new-35-phase1-dedup-xstock-spot-rev6). A renamed entry therefore shows as unmatched and takes the override with its reason.
- **C-6 (constraint names).** Done throughout (§3 A7).
- **Minor points.** SYSTEM_MANUAL's two headings are both rewritten (A8). Scope Concerns 2 and 5 are withdrawn as false, per the ruling. Test `:70`/`:73` is the shared predicate (A9).

---

## 5. IMPLEMENTATION PLAN — every item points back at its finding

**Commit 1 — rule, fence, repairs (objectives 1, 2, 3, 6, 7).** Lands whenever Step 4 clears; no deploy needed for the governance text; the repaired SQL files are hand-run only.
- **P1 (← A1).** ADJUSTMENT_FRAMEWORK: new **rule 9** after `:627` carrying the scope's six rules verbatim; `:62` gets a carve-out ("except `calibration_epoch` — rule 9"); seed header `2026-06-10-item4-step2-calibration-epoch.sql:12` becomes a pointer to rule 9. Verify: grep for the wipe text returns 0 outside the history record.
- **P2 (← A2, C-1, C-3).** Rewrite feed-sanity and p4c-inc3 rollbacks in the 8a-p3 form: `BEGIN`; before-image temp table; each affected cell +1 (feed-sanity's class row is **kept** and bumped); one ledger row per cell (`kind='bump'`, verdict copied, `migration_file` = the rollback file, basis `'operator-run'`); delete the forward `_migrations` row (feed-sanity gains it); `RAISE` post-checks; `COMMIT`. feed-sanity's `book_state` DELETE (`:8-12`) stays as written, inside the transaction — it is not an epoch and its own header already orders "revert the code first". p4c-inc3's spread-ceiling DELETE stays, keyed as now (arm (e) LISTED shape, but the file leaves the list as an epoch file; the fence asserts its epoch arms). Verify on a scratch copy of the 8 epoch rows + ledger: each affected row +1, one ledger row per cell, `_migrations` row gone, `RAISE` fires when a row is missing.
- **P3 (← A3, A4, A9).** Fence test over `drizzle/migrations/*rollback*.sql`, sharing `classify()` from the row 99 test (extended so `WRITES_EPOCH` also matches DELETE). Arms (a) subtract, (b) delete an epoch row, (c) no `RAISE`, (d) no ledger row, (e) an `updated_by`-keyed DELETE/UPDATE without a row-count check unless LISTED, (f) an epoch-moving rollback without a `_migrations` delete. Tests the value `module_name = 'calibration_epoch'`, so the netev and fence-a/a2 rollbacks stay green. Population asserted by name. Mutation proof recorded at Step 3: red on exactly the 2 files before P2, green on all 12 epoch-related rollbacks after, red again when a `- 1` is re-inserted. ★ **Reach into row 99's FORWARD arm (Langston FINDING-2):** `classify()` is exported and feeds six forward assertions, two exact-set (`:109-110`, `:122-127`). The checked forward population is the four files carrying both a `DELETE FROM module_constants` and a `calibration_epoch` mention — seed 06-10 (`:12` comment), evgap (`:48` `'governance_modes'`), fee-contract (`:67` `'cost_model'`), geometry-baseline (`:21` comment; `:195` DELETE has no literal); after `stripComments` none puts `'calibration_epoch'` between `module_constants` and the next `;`, so the DELETE extension is safe today. **The mutation proof re-runs row 99's forward suite too**, not the rollback arm alone.
- **P4 (← A3; objective 6).** Fence header lists the 4 forward files with no rollback; no retroactive rollbacks.
- **P5 (← A8; objective 7).** Rewrite the SYSTEM_MANUAL Migration Management block (both headings) and correct SIM `:443`; add the refusal to the SIM dt-deploy entry `:4097` (that addition lands with commit 2).

**Commit 2 — refusal and ledger inserts (objectives 4, 5).** After row 99's ledger serves (fence-a applied on staging).
- **P6 (← A5, C-5).** dt-deploy: between `:296` and `:298` (before the reset at `:338`), read the target manifest and the live `_migrations`; refuse with **exit 7 = an unmatched migration found** + journal line naming each unmatched migration and its rollback file (name map for `.rollback.sql`); **exit 8 = the read produced no result**, with per-arm text naming the real next action — `dt-sql` 5 BUSY → "rerun in a few seconds" (never the word *locked*), 4 LOCKED → `dt-sql --status` then `--unlock --by <actor>` after finding why, 3 → do not retry (ban risk), 6 → TLS fault, 1/2 → SQL/usage fault; **a bounded retry on exit 5 ONLY** (every other non-zero stays single-attempt) (Langston BLOCKER-1; exit 8 is free in dt-deploy, measured by him at `2120ff2e6`); per-migration override `--allow-unmatched <name> --reason "<text>"` (no wildcard), recorded in the deploy record; **no override for an epoch-moving migration** (set read from the ledger's `migration_file` values). Verify: dry-run harness in the `scripts/test-dt-deploy-windows.py` style covering refuse (7), override, epoch-refuse, each instrument arm of exit 8 — `dt-sql` 5 (retry then refuse), 4, 3, 6, 1/2 — and the orphan list. **Insertion point is load-bearing:** at `:296`/`:298` the fetch at `:232` is done so `git show "$SHA:…MANIFEST.txt"` resolves, and the refusal lands BEFORE the in-window NOTICE tells owners a deploy is coming — the commit says so, so nobody moves it below the notice. **Install by hand and record the `sha256sum` against the blob at the deployed sha (`#1004`).**
- **P7 (← A7, C-3).** Ledger inserts in the 7 correct forward-bumping rollbacks (the 2 repaired ones already carry theirs from P2). Re-create `_basis_check` with `'operator-run'` in a small forward migration. B's files are planned, not at the ref, so their protection is the fence's prospective arm (d), proved by a fixture.
- **P8 (← A6, C-4).** Boot check: `ledger-rolled-back` outcome + `readFenceAApplied`; unit tests for absent / present / read-fails. **First:** produce a real dropped-table error through drizzle's `db.execute` (scratch copy) and quote the field carrying `42P01`; the detection reads that field, and the unit test's fake error carries the same shape.
- **P9 (← A7).** fence-a's rollback: guard the DROP — if any row has `deployed_at_basis = 'operator-run'`, `RAISE` with the instruction to export those rows first. That turns the silent loss A7 names into a stop.

**UNAUDITED:** none. Every plan item names its finding.

**No DEPLOY_WINDOWS row:** this batch's verification is a dry-run harness and a scratch-copy run, not an observation window on staging.

**Order with row 99 (scope §6):** one batch, two commits; commit 2 waits on fence-a serving, which waits on the R2'' deploy hold (no deploy before the B-ENTRY-GATE close).

---

## 5b. STEP-2 REVIEW — LANGSTON AT `2120ff2e6` (`1581611148019765260`)

**PROCEED on commit 1 (P1–P5). CHANGES-NEEDED on P6 (commit 2), folded above:** BLOCKER-1 exit 7/8 split + per-arm text + BUSY-only retry + harness arms (A5, P6, blind-spot 6) · FINDING-2 forward-arm population named and row 99's forward suite in the mutation proof (P3) · FINDING-3 SQLSTATE read-site established at Step 3 (C-4, P8) · §0 row 13 account-vs-grant sentence corrected · insertion-point reason recorded (P6). No DEPLOY_WINDOWS row (confirmed). Commit 2 is re-reviewed at its own Step 4.

## 6. FRESH-READER RECORD

- REVIEWER r1: claim-only (five mechanism/absence claims: one ledger reader; no code runs a rollback; 13 epoch writers and the fence-a list; 2 of 12 epoch rollbacks move backward; boot check never reads deploy_sha/basis) · what other states are consistent · all five matched the objects; one lead — the no-runner claim rested on a grep that did not read `dt-deploy` or the PM2/cron definitions · re-derived y: `dt-deploy.sh:356-358` runs only `db:migrate`; `--pre-restart` and `package.json:13` added to the §2 census row with the PM2/cron limit stated; `db-migrate.ts` line cites corrected to `:114-118`/`:121-126`.
- REVIEWER r2: object (this document read against the ref; 39 claims checked) · what other states are consistent · 2 mismatches + 3 leads · re-derived y: test cites `:71`/`:74` → `:70`/`:73` (A9 and §4); the 401 count is top-level only — `held/` file named and its invisibility to the runner and the fence stated; exit-code list completed (1, 2, 6 added; `:268`'s `7)` is a reader return code, so exit 7 is free); `#1045` re-homing stated in the header; p4c-inc3 UPDATE span changed to `:10-15` (reverted in r3); objectives 6 and 7 tagged on P4/P5. The two orphan names are staging-only (§0 row 12 read) and were not re-queried by the reader.
- REVIEWER r3: object (the r2 corrections read against the ref and the working-tree `RUNNING_ISSUES.md`) · what other states are consistent · 0 mismatches, 3 leads · re-derived y: the p4c-inc3 UPDATE runs `:10` to `:16` (the `updated_by` key is `:16`) — r2's `:10-15` was wrong and is reverted; the `#1045` re-homing is true only once `RUNNING_ISSUES.md` lands in the same commit, which it does; the ref advanced to `583405d1b` by one unrelated progress report, no cite affected. Loop closed at the cap: the last round read the object.


---

## 7. PLAIN-LANGUAGE SUMMARY

**What the audit found.** Each calibration epoch is a counter that tells the learning code "results from before this number don't mix with results after it." The rule is that the counter only ever goes up, even when we undo a change, because undoing a change is itself a change. Two of our undo scripts break that rule by counting down. Neither one actually does anything today, because the rows they look for have since been rewritten, but they report success either way. The rule itself is written down only in a comment inside one script, and the rulebook says the opposite. The deploy tool also can't tell when it is about to put back older code on top of database changes that code doesn't expect.

**The plan.** Write the rule into the rulebook. Fix the two scripts so they count up and log the step. Add a test that fails any future undo script that counts down or skips the log. Teach the deploy tool to refuse in that situation unless someone gives a reason, and to refuse outright when epochs are involved. Make the startup check tell "deliberately undone" apart from "can't see". It ships as two commits: the rule and fixes first, then the deploy refusal once row 99's log is running on staging.
