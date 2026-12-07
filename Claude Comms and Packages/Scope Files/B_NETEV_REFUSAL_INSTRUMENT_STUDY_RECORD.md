# B-NETEV-REFUSAL-INSTRUMENT — STUDY RECORD, THE INSTRUMENT HALF (row 152, roadmap 25-15, `#205`)

> Written per `1-system-manual/STUDY_FRAMEWORK.md` §1-§4 (scope OBJ-6, pre-audit P-9).
> **Registered:** 2026-12-06T15:47Z, CC-A (OLD Claude), at Step 3, before deploy. **No refusal outcome exists yet** — the resolver has not run against staging — so no decision-grade result has been seen by anyone when this is registered (framework §3).
> **Frozen at release:** the UTC stamp is appended in §6 when the OBJ-5 release proof passes. Until then this record may be corrected by an appended amendment only.
> Scope: `B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md` · Pre-audit and plan: `B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md` (Langston's Step-2 ruling at §11, Discord `1579113376208912595`).

**What this record is, and is not.** This batch builds the *instrument*: a durable record of every Net-EV refusal in paper mode, a count of what the capture lost, and a frozen, costed outcome for each refusal. It does **not** ask or answer whether the Net-EV gate refuses the right signals. That study is the A4 fit after row 125.
The framework has five plan records. Three are filled here because they belong to the instrument: **population and source**, **run and recovery**, and **the outcome and decision-time rules**. The other two, **question and decision** and **design and controls**, together with the decision rules, are left blank on purpose. They are completed at the A4 fit by an appended amendment (§5), and this text is never rewritten.

---

## 1. Population and source

| item | value |
|---|---|
| **Environment** | Staging (Hetzner `188.245.193.8`), **paper mode only**, active trading ON. The VTS is **excluded** — it has its own refusal sites and is out of scope (scope §5). Live mode is not in the population (Phase 21). |
| **Unit** | **One refusal record = one decision at one site in one cycle.** The record is per cycle, **not** per independent block: a pair refused again every cycle produces many rows and one decision (Step-2 ruling C-1). Any study that counts decisions must collapse repeats first and state how it did. |
| **The four sites** (pre-audit §3.2; `server/services/data-archive/refusal-capture.ts`) | **A0** — the signal orchestrator's class/leg fill-policy refusal, **before** the SQE → `signal_eval_archive`, stage `fill_policy`. **A1** — the SQE refusal (the existing P19-B5a archive row) → `signal_eval_archive`, stage `sqe`. **B1** — the RTB refresh's SQE revalidation failure → `signal_eval_archive`, stage `rtb_revalidate`. **C1** — the active execution engine's paper SHADOW Net-EV backstop → `switch_on_shadow_evidence`, `proof_type = 'ev_reject'`. |
| **Identity** | The attempt id `signalId` (from `generateSignalId`) sits at the top level of `gate_decision` for A0, A1 and B1 (partial expression index `((gate_decision->>'signalId')) WHERE gate_decision ? 'signalId'`, ruling R-4); C1 carries it as the `signal_id` column. `evaluation_id` stays **null and counted** until CC-C's 124b lands. |
| **Exclusions at capture** | A refusal with no `signalId`, or no asset-class stamp, is **not written** (refuse, never mislabel — C-5). Each such skip is **counted** in the capture ledger. A C1 row written before this deploy has no levels; the resolver grades it Data-blocked. |
| **Denominator filter** | **A1 must be filtered on `reason`.** 99.2% of A1 rows are concurrency refusals, not Net-EV (pre-audit N1, C-2): over 2026-12-04..06 the archive held 4,007 `sqe` rows from the signal orchestrator (`duplicate_pair_active` 3,975, `RegimeWeight` 32) and **zero** Net-EV refusals. Net-EV admission moved to A0 and the open-gate backstop (System Manual, B8.5a). |
| **Expected volume** | **A0: about 15-40 thousand rows a day** (1,639 an hour, peak 2,231, `out.log` 10:00-12:24Z on 2026-12-06, every one `maker_not_positive`, 45 symbol/strategy pairs; a 2.4-hour window, not decision-grade). Storage about 7-36 MB a day plus the index and the outcome table. A1 Net-EV: zero in the 3-day read above. B1 and C1: unmeasured at registration — the first verified capture gives the first count. |
| **When each input exists** | Every decision field is written **at the decision instant** by the site itself (row-125 field contract, pre-audit §4): `signal_id`, `evaluation_id`, `site`, `decided_at`, `symbol`, `asset_class`, `strategy`, `mode`, `net_ev`, `net_ev_taker`, `net_ev_maker`, `fill_policy`, `reason`, `calibration_epoch`, `source_pool`, `admission_basis`. The side quote is read **afterwards** by the resolver, but only from snapshots captured **at or before** `decided_at`. |
| **Calibration epoch** | `getCalibrationEpoch('paper_sim', class)` (`server/core/metrics/calibration-epoch.ts`), stamped on every record. **Never pool across an epoch boundary**, and date each boundary by its deploy, not by `updated_at` (`ADJUSTMENT_FRAMEWORK` epoch rule 7). |
| **Hot windows (source coverage)** | `signal_eval_archive` keeps **15 days** in the live database; after that, rows move to the warm archive through the B75 lane (`data_archive_manifest`: warm, active). `refusal_outcome`: 90 days hot (`data_lifecycle refusal_outcome.hot_retention_days`), exported to warm and then deleted. `refusal_capture_ledger`: 30 days hot (`refusal_capture_ledger.hot_retention_days`). **Read each retention value from `module_constants`. The figures here are the values seeded at registration.** |
| **Window start** | The observation window opens at the **first end-to-end verified capture** after deploy, and not before (KD-184 r4 line 168). Its `DEPLOY_WINDOWS.jsonl` row is filed; the `amend` row at 2026-12-06T13:05Z records that the row's `opened_at` is when the **row** opened. |
| **Held populations** | Window-level accounting — OBJ-5(c)'s "every attempt in exactly one state" — is **held** until row 119a and `#1265`/`#1266` land (KD-186 r4 line 17). The `filled` and `never-filled` states wait for CC-C's 8a fill-stage interface. **Until then, no count of refusals across a window is decision-grade.** |
| **Known gaps** | The receipt clock is ours. `entry_ref_receipt_age_ms` is `decided_at` minus the snapshot's `captured_at`, with no venue timestamp behind it (C-8); the venue-side discriminator is row 14a's work. Crypto quote gaps are skewed (p50 9.3 s, p90 70.5 s, p99 561.6 s, max 2,523.8 s, mean 38.4 s; one-hour read on 2026-12-05, `q152d` and the gap read, pre-audit §3.7), so the crypto tail grades Data-blocked by design. |

## 2. Run and recovery

| item | value |
|---|---|
| **Code refs** (commits on `migration/aws-supabase`) | `2b4fbea57` — capture at A0/A1/B1/C1, the capture ledger, the R-4 index · `0260e20dc` — the outcome resolver and the `refusal_outcome` table · `ca1aab07f` — the B1 text file removed under rule 18 (R-2) · `17ecaf5cd` — unit-level ledger detection proofs. The release ref is stamped in §6. |
| **Capture** | Synchronous, try/catch-wrapped entry points; nothing awaits on the decision path. The archive batch writer flushes every 5 s. |
| **Capture ledger** | `refusal_capture_ledger`: **one row per site per minute**, written for every site every minute, zero-attempt minutes included, so a **missing** row means the process was not running to write it (C-6). Written/lost counts are charged to the minute the row was **captured** in, not to the minute a warning printed (C-7). A minute closes 2 minutes after it ends. A minute is **complete** only if: not partial, no kill-switch-off time, nothing pending at close, nothing lost, no refusal skipped for a missing id or stamp, and written equals attempted. **An incomplete minute stays visible and is never filled in.** |
| **Outcome resolver** | `server/services/data-archive/refusal-outcome-resolver.ts`. First pass 10 minutes after start, then **every 6 hours**, one pass at a time; an overlapping pass is skipped and counted. Reads source rows and ticks only up to **15 minutes** behind now (settle lag), so a late-flushed snapshot cannot reorder a crossing that is already frozen. Manual run: `npm run netev:refusal-outcome-resolve` (`server/scripts/b-netev-refusal-outcome-resolve.ts`). |
| **Idempotence and recovery** | `refusal_outcome` is insert-once: UNIQUE (`signal_id`, `site`, `decided_at`), `ON CONFLICT DO NOTHING`. A re-run, a manual run overlapping a timed one, or a restart mid-pass writes nothing twice. A failed pass loses nothing: rows it had not written stay unresolved for the next pass. A restart during the proof run voids that run's interval (it is re-run) and is otherwise counted by the ledger. |
| **Freeze deadline** | Each outcome is frozen **inside** the 15-day hot window. Day 14 with no crossing writes `pending/expired`. **If the resolver is down for long enough that a refusal passes day 15 unresolved, that refusal is lost to the study** (its source row has left the live database). The ledger shows the capture; the missing outcome row is the gap. **Who watches it:** the batch owner, at the Step 7 proof and at each A4 read. |
| **Kill switch** | `signalEvalEnabled` (seed `b70_signal_eval_capture_enabled`). Minutes with it off are marked incomplete, never read as quiet. |
| **Evidence store** | Decision and outcome rows: the live database, then the B75 warm archive. Proof-run commands and results: committed in Git with the release proof (OBJ-5), so Langston can re-derive them. **Hand reads go through `dt-sql` only.** |
| **Who checks completeness** | CC-A (owner) at Step 7, and Langston independently at Step 8. At the A4 fit, whoever runs the study re-checks the ledger for the window they read, before any count. |
| **Who decides** | The instrument's release: Langston at Step 8. Anything the study later concludes about the Net-EV gate goes through the normal gates; changing gate thresholds is Kyle's decision. |
| **Protected windows** | The `DEPLOY_WINDOWS.jsonl` row for this batch. No deploy 14:30-21:00Z. |
| **Stop conditions** | Stop and re-run if the proof run's interval spans a restart. Stop the release if any OBJ-5 leg fails. Langston rules on whether the instrument can be released with the held legs (5(c)) published as incomplete — the plan as filed asks for that (pre-audit P-8). |

## 3. Outcome and decision-time rules

**The grades** — KD-184 r4 line 215, verbatim (ruling N6). These are the only values the table's CHECK allows:

| grade | when |
|---|---|
| `Fill-bounded for economic bound` | an **ask** was present in the latest snapshot of the refusal's own asset class at or before `decided_at`, within the receipt-age ceiling |
| `Price-only for movement only` | no ask, but a **last** price was present within the ceiling |
| `Data-blocked until refusal instrument passes` | no snapshot inside the ceiling, or neither ask nor last; **or** levels missing; **or** stop ≥ entry; **or** target ≤ entry. `grade_detail` names the cause |
| `pending/expired` | priced, but neither stop nor target crossed within 14 days of `decided_at` |

⚠️ `SPRINT_TO_LIVE_PLAN.md` row 125 still reads "Fill-bounded / Price-only / Unobservable". That is corrected at Step 10 (C-4). **The grade names above are the authority.**

**Entry.** Spot, **long only**. Buy on the **ask** when it is present (Fill-bounded). Otherwise enter on **last** (Price-only). The snapshot must be at or before `decided_at`, and its receipt age must not exceed the ceiling.
**Receipt-age ceiling.** `data_lifecycle refusal_outcome.entry_quote_max_receipt_age_ms`, read with **no code default**: if it is undefined or not positive, the pass refuses. **Seeded at 75,000 ms**, just above the measured crypto p90 gap (70.5 s), so a refusal is priced off a quote no more than about one ordinary gap old, and the tail grades Data-blocked rather than borrowing a price minutes old (C-9). It is a Kyle/Langston setting. Changing it affects only rows resolved afterwards, because each row stores the age it was graded at.
**The walk.** From `decided_at` (exclusive) to `decided_at` + 14 days. Fill-bounded rows walk the **bid**, where a sale would fill; Price-only rows walk **last**. The first tick at or below the stop, or at or above the target, ends the walk. **The stop is tested before the target on every tick.** Minute buckets of min and max narrow the search; the crossing itself is always found on the ticks of its minute. The stop and target are the refused signal's **own** levels: `gateDetail` entry/stop/target for A0, A1 and B1, and the new `entry_price`/`stop_price`/`target_price` columns for C1.
**Exit and cost.** A stop or target exit books at the walked price. Fill-bounded rows take fees at the class's **taker** rate on both legs (cost model `getFrictionForAssetClass`, DB-governed `fee_model`; current per-class rates `#1010`; **read them live, never from here**): `gross = (exit − entry) / entry`, `fees = feeRateTaker × (entry + exit) / entry`, `net = gross − fees`. **Price-only rows carry no fees and no economic claim**: they describe price movement only.
**Freeze.** A row is written once, when its outcome is final: a crossing, Data-blocked, or `pending/expired` at day 14. It is **never recomputed**. A row younger than 14 days with no crossing is not written; it is walked again on the next pass. The decision fields are **copied** into the outcome row, so the outcome survives the source row's removal (R-1).
**Join to trades.** The join is two hops: refusal → `execution_attempt_audit.signal_id` → `.trade_id` → `closed_trades.id` (C-3). **The first hop reads only rows with `trade_id IS NOT NULL`.** Several audit rows per `signal_id` are normal (a guardrail block then a retry already produced two), and row 8a (`B-OPEN-REFUSAL-DURABLE-ROW`) adds a `REFUSED` row for every failed open carrying the same `signal_id`; an unfiltered join would count one signal once per attempt (agreed with ANALYST Claude, Discord `1579394768159645707`, 2026-12-07). `execution_attempt_audit` has no retention policy today; row 8a's OBJ-4 proposes one, and the decision stays with Kyle via PM.
**Known limits of the outcome rule** (open at registration, for the A4 design to address and not for this instrument): the walk does not model slippage, partial fills, depth or latency beyond the receipt age. The exit model is the refused signal's own stop and target, not the trade-management rules that apply to an opened position (break-even, trailing stop). A Fill-bounded outcome is an **economic bound**, not a simulated fill. The crypto grade is limited by `#205`'s intraday-density limit.

## 4. Observations (framework §4)

*Entries are appended below as they happen: runs, observations, deviations and readouts. None yet.*

## 5. To be completed at the A4 fit (after row 125) — by appended amendment only

- **Question and decision**: what the study asks of the refusals, the baseline, and what would change a gate.
- **Design and controls**: the comparison, the known pass and fail cases, competing explanations, and how cycle repeats collapse into independent blocks.
- **Measures and decision rules**: denominators (the A1 `reason` filter is already required, §1), minimum effects, how missing data and incomplete minutes are handled, and when results may be inspected.

## 6. Freeze and amendments

| id | UTC | author · reviewer | change |
|---|---|---|---|
| R0 | 2026-12-06T15:47Z | CC-A · Langston at Step 4 | Registered (instrument half). No outcomes yet exist. |
| *freeze* | *at release* | CC-A · Langston at Step 8 | *Release ref and UTC freeze stamp appended here when the OBJ-5 proof passes.* |
