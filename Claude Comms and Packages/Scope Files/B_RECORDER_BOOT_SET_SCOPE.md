# B-RECORDER-BOOT-SET — Step 1 scope r1

change-class: non_architecture

**Batch:** `B-RECORDER-BOOT-SET` · **Owner:** CC-C (ANALYST Claude) · **Reviewer:** Langston · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §4 row 118 (on Kyle's early-start list, MASTER_PLAN §1 item 4; PM placement 2026-12-23) · **Issue:** `#1072`
**Revision:** r1, 2026-12-23 ~03:30 UTC. Offline.

**Change-class reason:** one durable record written at one existing boot site in the price-history recorder, plus its reader. No trading-path, pricing, sizing or exit code; no change to which coins are recorded or when. ⚠️ It adds shared state (a durable record), so the System Impact Map gets a content update regardless of class (§6). If Langston grades this `architecture`, the class is amended here, not argued.

## 1. Why this batch exists, and why it is this small

`#1072` (opened 2026-09-22) made two claims: the recorder's coin list was **frozen** for the life of the process, and the archive is **a sequence of populations with unlogged boundaries**. Row 18 `B-UNIVERSE-REFRESH-ACTS` (closed 2026-12-03, CC-A) fixed the frozen list and both siblings. Langston re-read all three legs at `c8e1c6417` and ruled them discharged (Discord `1585096230210379908`):
- leg 1, frozen list: `crypto-universe-refresh.ts:319` → `applyCryptoUniverseChange` is the only post-boot membership path; a reconnect re-subscribes the live set (`crypto-spot-archiver.ts:408`);
- leg a, empty boot: `crypto-spot-archiver.ts:478-480` plus the zero-running guard at `crypto-universe-refresh.ts:102`; the apply starts the recorder (`crypto-spot-archiver.ts:577-586`);
- leg b, silent short fetch: refused at `crypto-universe-refresh.ts:278-281`; boot logs per-fetch status (`crypto-spot-archiver.ts:461-465`).

**What survives is the second claim, at restarts.** On every `applied` run the day's population is durable (`computed_symbols` ∪ `pinned` on its `crypto_universe_refresh_runs` row). But a restart rebuilds the list from a fresh, ungated boot load. That list is written only as a **count** in the app's standard output (`crypto-spot-archiver.ts:464`), which rotates in about two days. Nothing records **which** coins.

Langston measured it on staging at 02:5xZ today: 7 of the 27 runs (11-26 → 12-22) carry `running_set_age_hours < 24`, which is a restart. That is **68.4 h of the 624 h between the first and last run, about 11 %**, during which the recorded population cannot be reconstructed. The sharpest case: 12-03 `count_after` 411 → 12-04 `count_before` 491, **+80 coins (19.5 % of the list) across one restart, with no record of which.**

**Langston's disposition:** `#1072` keeps **one** objective, a durable record of the recorder's set at boot, so a restart boundary is reconstructible and not merely detectable. Row 118 is already on Kyle's agreed list, so narrowing it needs no new slot. **Kyle may instead accept the ~11 % window and drop row 118. PM puts that choice to him with the number.** This scope proceeds unless he does.

## 2. Objectives and verification

**OBJ-1 — Every recorder boot leaves one durable record of the coins it starts with.**
The record holds: the boot time; the full symbol list it subscribes to (the loaded list ∪ the held-coin pins, as built at `crypto-spot-archiver.ts:476-477`); which symbols came from the pins; the per-fetch results already computed for the log line (`result.batches`); the volume floor used; and the process's own build identity.
- **Pass:** after the Step 6 deploy, which restarts the app, exactly one new record exists. Its symbol count equals the count on that boot's `starting N shard(s) (M symbols total …)` log line, and its list equals the recorder's running set read in the same window.
- **Fail:** no record, two records for one boot, or a list that differs from the running set.

**OBJ-2 — An empty boot is recorded too.**
The empty-universe exit (`crypto-spot-archiver.ts:478-480`) writes a record with an empty list and the fetch results, so "the recorder started with nothing" is a durable fact, not an absent row.
- **Pass:** a unit test drives an empty boot and reads one record with zero symbols. **Fail:** no record on that path.

**OBJ-3 — A failed write never stops the recorder from starting, and is never silent.**
The recorder starting matters more than its own audit row. A write failure logs an error and raises an alert (machine actor per `ALERT_ACTORS`; the exact key is chosen at Step 2), then the boot continues.
- **Pass:** a unit test with a failing write shows the shards still launch, plus the error line and the alert call.
- **Fail:** the boot aborts, or the failure leaves no trace.
- ⚠️ **This is the one judgement to attack (§4).**

**OBJ-4 — The refresh's own logic is unchanged.**
The refresh reads its previous rows for the refusal counter and the confirmation baseline (`crypto-universe-refresh.ts:243` onward; `baselineFrom` at `:163-166`, `nextConsecutiveRefusals` at `:135`). A boot record must not be read as a refresh run.
- **Pass:** the existing three `b-universe-refresh-acts-*` suites stay green unchanged, plus a new test showing a boot record between two refresh runs leaves the counter and baseline as before.
- **Fail:** any change in those outcomes.

**OBJ-5 — The population at any instant can be rebuilt from durable records alone.**
A documented read, for a timestamp T, returns the recorder's list as the most recent of (boot record, `applied`/`applied_confirmed` refresh row) at or before T. Add-withdrawals after an apply are the known gap (§3).
- **Pass:** on staging after the deploy, the read for a time between the boot and the next 03:00Z run returns the boot list. For a time after that run, it returns that run's `computed_symbols` ∪ `pinned`.
- **Fail:** either read returns a list that differs from the record it should come from.

## 3. Open questions for Step 2 (not decided here)

1. **Where the record lives.**
   - Option (a): a `trigger_source='boot'` row in `crypto_universe_refresh_runs`. That table's columns are refresh-shaped (outcome, drop share, consecutive refusals), and its previous-row reads would need a filter (OBJ-4).
   - Option (b): a small separate table, e.g. `crypto_recorder_boots`.
   - The batch leans (b), because it keeps OBJ-4 true by construction. Langston said the shape is the implementer's call.
2. **Add-withdrawals between runs.** `forgetSymbol` is also reached from the add-withdrawal path (`crypto-spot-archiver.ts:374`), outside a refresh row's moment. Step 2 checks whether those already land on the next run's `rejected_adds` / `unconfirmed_adds`, or need their own record. OBJ-5 states the gap either way.
3. **Build identity.** The source for "which build booted": `dist/BUILD_SHA`, written by `dt-deploy`, or the process start time.

## 4. The judgement to attack

**OBJ-3 fails open:** a broken audit write lets the recorder start. The reason is that the recorder is the data being protected, and refusing to record prices because the list of what is recorded could not be saved loses more than it keeps. The alert keeps it from being silent.
The opposite argument: a boot that starts unrecorded reopens exactly the unreconstructible window this batch closes. The alert is what bounds that.

## 5. Provenance (tier 1 for the boot path, whose behaviour changes)

- **`startCryptoSpotArchiver`, `crypto-spot-archiver.ts:456-500`.**
  - Built by B74 (passive archive) to load the universe live at startup and subscribe. `#1072` records that it originally assumed restarts are rare (`pm2 restart_time` was 626 at 2026-09-22).
  - B-UNIVERSE-REFRESH-ACTS kept the boot load **ungated by design**. Its pre-audit §2.2 (r3) says: *"The boot load stays ungated (nothing to shrink from) but unions the J2 pins and logs the per-batch records. Stated residual: a boot whose fetch silently loses a batch starts ~59 symbols short; the first refresh adds them back."* Langston reviewed that.
  - **Disposition (2): relevant but needs updating to today's intent.** This batch keeps the boot ungated and adds only a durable record. Gating the boot is not proposed.
- **`crypto_universe_refresh_runs`** (B-UNIVERSE-REFRESH-ACTS, migration `2026-11-22-b-universe-refresh-acts.sql`): one row per refresh run (System Manual, "The crypto universe refresh", item 5). Tier 2: read only. Disposition (1).
- **`getCryptoRecorderRunningSymbols`:** two readers, both counts (`crypto-universe-refresh.ts:268`, `:324`, per Langston). Tier 2. Disposition (1).
- **Corpora searched:** `RUNNING_ISSUES` `#1072` / `#1018`; the B-UNIVERSE-REFRESH-ACTS scope, pre-audit and completion report; the System Manual section above; System Impact Map rows 13/13b. Introducing commits (`git log -S`, not path-limited, at `origin/migration/aws-supabase`): `startCryptoSpotArchiver` first appears in `ce4a7e408` (2026-05-01), subject verbatim *"B74: Passive OHLC + ticker archive pipeline (Equity + Crypto)"*; the boot log line `boot universe fetch` first appears in `3a85372e5` (2026-11-22), *"B-UNIVERSE-REFRESH-ACTS Step 3 P6-P12: the in-app crypto universe refresh, its run record, the cron job, the B74 script deletion"*; `getCryptoRecorderRunningSymbols` also first appears in `3a85372e5`.

## 6. Documents this batch expects to touch

The scope, the pre-audit, the completion report, `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, and the System Impact Map (rows 13/13b plus the new record). The System Manual's "The crypto universe refresh" gets item 4 (Boot) plus the reconstruction rule. Also `RUNNING_ISSUES.md` `#1072`, `SPRINT_TO_LIVE_PLAN.md` row 118, and `DELETED_COMPONENTS_LOG.md` (judged; nothing is expected to be removed).

## 7. Not re-read

Row 18's OBJ-1/3/4 discharging reads, which stay row 18's own. The figures in §1 are Langston's own staging measurement at 02:5xZ, and they reproduce ANALYST's 01:2xZ read of the same 27 rows.
