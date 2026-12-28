# B-RTB-REFRESH-INCARNATION (row 99b, #1275) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. This text goes into the System Manual and the System Impact Map only after 99b is live on staging and its Step 7 read is done (pre-audit P8, §7).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. Change-class: **architecture**, so both documents are REQUIRED rows.

## 1. System Manual — new paragraph at the end of §19.0 (Queue admission)

**The refresh works on the copy it read (B-RTB-REFRESH-INCARNATION, `#1275`, live <DEPLOY SHA, DATE>).** Because a re-issue replaces a row in place (same `id`, same `signal_id`, new `queued_at`), the RTB refresh pass could read one copy, work, and then write back or delete onto the replacement it never saw. Both of the pass's writers now match one **incarnation**, `(id, mode, queued_at)`: the write-back (`updateRtbSignalsBatch`) and the bulk delete (`deleteRtbSignalsByIncarnation`). A write that matches nothing is re-read once, in one statement, and sorted into three outcomes: **re-issued** (left alone for the next pass), **removed elsewhere**, or **read failed**. Promotion follows the same rule: the engine passes the `queued_at` of the copy it ranked, and if the row has been re-issued since, `promoteSignal` returns `reissued`, a `defer` outcome that is not charged and not parked, and the row waits for the next rank. The refresh state records the incarnation it last saw (`queuedAtMs`), so a re-issue resets the xStock price-breach streak (a breach is consecutive refusals on the SAME levels) while keeping the strategy's `min_rr` read and the shadow sampler. **What changes for trading:** an xStock re-issued between two refusing passes is now held rather than retired; no threshold or constant moved. *The original directive asked for a `transaction(...)`; that is provenance, not a standing requirement: each row's write is independent and incarnation-scoped.*

## 2. System Impact Map — S6 (RTB `signalRefreshStates`), appended to the row

**Incarnation stamp (`B-RTB-REFRESH-INCARNATION`, `#1275`, live <DEPLOY SHA, DATE>):** the entry carries `queuedAtMs`, the `queued_at` of the copy it last saw. A pass that finds a different `queued_at` resets `priceBreach` only (keeps `rrFloor` and the three shadow fields) and logs `[B-RTB-REFRESH-INCARNATION][BREACH_RESET]`. After a bulk delete, the entry is removed for every attempted id EXCEPT those the re-read proved re-issued, whose entry is kept, unlatched, with the breach reset (never created if absent). **The state is shared across a re-issue by design; before this batch neither map said so.**

## 3. System Impact Map — RTB entry, one added line

**The refresh's writers and the promotion claim are incarnation-scoped** (`#1275`): write-back and bulk delete match `(id, mode, queued_at)`, unmatched ids are re-read once and bucketed re-issued / removed elsewhere / read failed; a claim on a re-issued row returns `reissued` (defer, uncharged). **Counters:** five fields on the active funnel tracker's refresh record, per (mode, class), outside its balance identity — `reissuedMidPassUpdate`, `reissuedMidPassDelete`, `removedMidPass`, `reissueReadFailed`, `reissuedAtClaim`; per-row log lines `[B-RTB-REFRESH-INCARNATION][REISSUED_MID_PASS]` and `[REISSUED_AT_CLAIM]`. The upsert's purposeful-omission list names the P7 fence as the contract for the priced-pass carry; `consecutive_unpriced_passes` is logged only and read by no gate.

## 4. Other Step 10 rows already known (judged at close)
- Step 7 result per arm: each counter with a positive control, or stated `UNEXERCISED` (a zero is not a pass).
- `DEPLOY_WINDOWS`: amend the window's `expected_by` / `review_by` from the real anchor at the Step 6 turn.
- `RUNNING_ISSUES #1275`: the close, citing the Step 7 read.
- Order: live before row 106's Step 7 and before row 100.
