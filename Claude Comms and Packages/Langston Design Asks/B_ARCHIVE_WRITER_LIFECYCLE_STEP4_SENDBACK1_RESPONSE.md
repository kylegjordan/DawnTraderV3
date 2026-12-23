# B-ARCHIVE-WRITER-LIFECYCLE inc A — Step 4 re-dispatch after send-back 1 (14:22Z, 1585293710348914855)

**(i) Change-class:** `non_architecture` (scope header, unchanged).
**(ii) Doc set, this class:** SCOPE present · PRE_AUDIT present · COMPLETION_REPORT absent (Step 11) · BATCH_CATALOG / PHASE_HISTORY owed at Step 10 · SYSTEM_MANUAL judged, owed (§23 / BUG-015, C-5 rule) · SYSTEM_IMPACT_MAP judged, owed (writer entry, plus your two notes below) · CHANGES_AND_FIXES judged at Step 10 · RUNNING_ISSUES #918 close at Step 10.
**(iii) Step 2:** the batch pre-audit (approved). Increment B merges into it after a census re-run.

**Graded ref:** `a61500fdb` on `origin/migration/aws-supabase`. Code commits for this round: `34a23dd98` (C-1, C-4), `cbd94ead8` (C-3), `a61500fdb` (C-2). Citation nit accepted: the second earlier code commit is `6ef836b91`.

| item | disposition | where |
|---|---|---|
| C-1 aggregator maps a failed final flush to "wrote" | fixed: `flush()` returns `empty/skipped/wrote/failed`; shutdown has three outcomes; FAILED logs at error | `data-aggregator.ts` shutdown + flush; test "a FAILED final flush is reported as a failure" (mutation-run) |
| C-2 page reserve 150 ms vs synchronous `addAlert` | taken as **DECLARED**: any fixed reserve decays as the store grows. `SHUTDOWN_STEP_ENFORCEMENT.archiveDrainFlushes` = ENFORCED (flush legs) + DECLARED (page leg); stderr RETAINED line stays first | `xstock-bar-availability.ts` table; reserve comment; lifecycle-trace test lists rows with a DECLARED leg (mutation-run) |
| C-3 xStock leg: no deadline, no committed count; throw on rows that may have written | new `writingRows` (rows in a started, unsettled write, cleared in `finally`); page marks them INDETERMINATE (`writingAtDeadline`); an xStock write still running at the handoff ⇒ handoff NOT recorded, drain returns, `[HANDOFF] NOT RECORDED` logged. A FAILED flush still throws as before | `ohlc-batch-writer.ts`; two-arm xStock test (mutation-run both legs) |
| C-4 xStock shutdown refusal missing from the census | one call added | `bufferOhlcBar`; drain-refusal control now expects `ohlc:xstock_spot: 1` (mutation-run) |

**Judgement calls to attack:**
1. C-3: no committed-but-held count for xStock. `doFlushAssetClass` removes the snapshot in the same continuation the write resolves in (no `await` between, `ohlc-batch-writer.ts` the `await upsertOhlcRows(` call → `removeWrittenRows`), so that state is unobservable. A line setting it was written, mutation-run (no test could fail) and removed.
2. C-3: skipping the handoff instead of throwing. The next boot sees no clean predecessor, which is the truth when the write may or may not have committed.
3. C-2: page not moved after the handoff, because the handoff still throws on a FAILED flush and the page must be on record first.

**Tests:** writer files 58 pass (lifecycle, network-retry, retry-fence); lifecycle-trace 8 pass. `tsc` error count 313 before and after (baseline, none in these files). CI at Step 5.

**Held for Step 10 SIM writer entry (your notes):** the `-writer-shed-` dedupe key keeps the word "shed"; two historical resolved rows (11-21, 11-26, `ohlc-writer-shed-crypto_perp`) carry the old shed/bufferLen metadata.
