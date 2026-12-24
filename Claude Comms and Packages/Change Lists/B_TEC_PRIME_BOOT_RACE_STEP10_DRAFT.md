# B-TEC-PRIME-BOOT-RACE (row 172, #1053) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 172 is live (held, KD-87/185) and its Step 7 read is done.** Written offline 2026-12-24 at PM's request. Code cited per the change list at `e939087a3`; re-read every line number at the deploy ref (the pre-audit's A6 line numbers are older still). Change-class: **architecture**. Already done: the `TRAILING_STATE_FILE` line-drift fix (`f3619533f`).

## 1. System Impact Map (pre-audit A6)
- **TEC live-subsystem bullet (A6 `:1624`), boot order rewritten:** "B72 warm-up → **TEC config prime (`primeTECConfig`, hard-fail) → trailing-state load (`loadTrailingStates`)** → boot orchestrator (VTS auto-start, passive mode only) → paper-engine resume. Since B-TEC-PRIME-BOOT-RACE (row 172, live <SHA, DATE>) the TEC block runs straight after the B72 warm-up instead of after the routes print, and a fence (`assertTECPrimedBeforeStarter`) stops the boot (`[TEC_BOOT_ORDER_FATAL]`) if either starter is reached unprimed. **The fence cannot fire on the shipped build** — a failed prime exits first — so the evidence of order is the log ordering, not the fence's silence."
- **Cache-miss signature (A6 `:1636`):** `[TEC_CACHE_MISS_FATAL]` means a config read before the prime, **or a starter ran before the prime**. It instruments the CONFIG leg only; the trailing-state leg has no instrument — a missing state silently re-initialises — and is fenced by source order alone.
- **Boot sequence (A6 `:2811`, `:1641`):** same order as above; add the two fence sites (before the boot orchestrator; before the paper-engine resume `try`, outside its swallowing catch).
- **Stated reach limit:** the fences cover the two traced starters; a starter launched as a module-load side effect of an `index.ts` import is outside both (side effects not enumerated).
- **Stated harm limit (Step 4 fold B):** under the old order the 5 s persistence debounce could overwrite the good trailing-state file with flag-less states before it was read — mechanism established in code, occurrence never measured.

## 2. System Manual (A6: `:5288`, `:12772` judged)
- If either passage states the boot order, replace it with the order above in one sentence and cite the batch. If neither does, record `N/A — boot order is a SIM-level fact here` in the tier ledger with the line numbers read.
- **Load-leg hard-fail is NOT claimed:** `loadTrailingStates` catches every read or parse error and boot continues with an empty map; the ORDER is guaranteed for both legs, the HARD-FAIL for the config leg only. Making the load leg hard-fail is a scope decision (rule 24 outcome 2), not done.

## 3. MULTI_ASSET_VTS_EXPANSION_PLAN (`:486-487`)
The five-step canonical boot order gains the two starters after the TEC block.

## 4. Reviews owed AT Step 10 (P-8) — each ends in a §9.4 disposition, none is pre-judged here
| item | what the review must settle |
|---|---|
| **F-1** passive-mode VTS cycle 1 runs before `rehydrateOpenVtsTrades` | does cycle 1 reach TEC with an empty map? Read the provenance of the rehydrate comment; staging runs active mode so only code and history can answer. Defect ⇒ a proposal for Kyle's list; otherwise withdrawn with the citation. |
| **F-2** the engines resume before `assertSingleTenantDB` | is the single-tenant check legacy (Phase-2C era)? If live, a schema failure exits after trading started. Note: 2d's boot-wait makes this check one of four waited steps — read both batches together. |
| **F-3** the boot orchestrator's catch-fallback starts the VTS regardless of mode | trace Batch 52 Fix 16C (the comment's cited origin): was "assume passive" intended when the mode read fails? |
Plus the `3n.c` items, written by CC-C at my close ref (boot item closes at the OBJ-1 staging-verified ref; the swallow moves to `3n.c`).

## 5. Other rows
- `RUNNING_ISSUES` `#1053`: annotate with the live ref, the Step 7 log triple and N (the discriminator: `Loaded 0` proves ordering only), and close at Step 11. The `/tmp` trailing-state store finding (Langston, narrowed at `e939087a3`) stays with its own home under `3n.c`; cite it, do not re-describe it.
- `SPRINT_TO_LIVE_PLAN` row 172: live state.
