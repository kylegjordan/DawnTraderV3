# B-ENTRY-GATE increment E — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after E is live (after D's P6/P8 window closes, never inside it, never in D's build) and its Step 7 event count is read (pre-audit P5, P6).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. ⚠️ **Before Step 10: measure the `hold_breach` NetEV-delete item on `#1224` (my carry).**

## 1. System Manual `:760` and `:762` — wording replaced in place

- `:760`: "On every pass that finds an **admissible** ask" → "On every pass that finds **an ask the retirement decision rules usable (inside, or holding a breach)**". Add after the first sentence: **Since increment E (live <DEPLOY SHA, DATE>) one predicate, `usableAsk` in `rtb-price-retirement.ts`, decides this from the decision's action, never from a reason string. An ask that is present but not usable (for example `ask_expired` or `stop_not_finite`) is treated as no price: no re-price, no priced stamp, `consecutive_unpriced_passes` rises, and EntryWindow counts `skip_price_refused` with the decision's reason. The shadow archive still records the raw ask and now records the reason.** `hold_breach` stays usable by design (today's behaviour); it hands the re-price a price already through the plan's stop, which was considered and left for a later decision.
- `:762`: "requires a priced pass" — add: **a pass counts as priced only when its ask was usable (increment E).**
- **Population boundary (r3, A-10, C-4):** E's deploy sha and date on site-B1 `rtb_revalidate` (where `repriceRan` separates the passes) and on the P7 priced series: passes before that date counted an expired ask as priced; after it they do not. Never pool across the boundary.

## 2. System Impact Map `:686` (increments B/C entry) — appended

**(3) Increment E (live <DEPLOY SHA, DATE>):** the acting consumers of the refresh's ask (the priced-hour tally, the priced stamp, the re-price) read `usableAsk(ask, decision)`, which returns the ask only for `inside` or `hold_breach`; the shadow archive reads the raw ask plus the decision's `reason`. No new log line: the `[B-RTB-REFRESH-LIVE-PRICE][PASS]` tally carries `unpriced:ask_expired`, and the EntryWindow skip line names the reason.

## 3. Other Step 10 rows already known
- `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:7`: dated note that its first clause now matches its enumeration.
- `B_ENTRY_GATE_PROGRESS_REPORT.md` §7: record increment E (sha, date, Step 7 count against the floor of ≥10 `xstock_spot:unpriced:ask_expired` passes on E's one build; no tally line = VOID).
- A note to CC-A for row 152 and on row 125's record (the boundary).
- `DEPLOY_WINDOWS` row `B-ENTRY-GATE-INC-E`: amend `until_event` after PM's post-release turn; close with a reason code when the count is read.
