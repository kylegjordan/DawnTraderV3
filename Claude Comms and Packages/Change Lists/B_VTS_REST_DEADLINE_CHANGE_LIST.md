# B-VTS-REST-DEADLINE #1073 — Step 4 change list

**DECLARED CHANGE-CLASS** `architecture`, from the approved scope.

**STEP-2 REFERENCE** `Claude Comms and Packages/Scope Files/B_VTS_REST_DEADLINE_PRE_AUDIT.md`. Coltrane cleared P2 and P4 at 14:22:55Z on `80445012f0672018e155e702ecd34b3502973942` and the final P3 condition at 14:51:47Z on `9fb5d2f2d065472bff6b0a0bc49e0c4e2997de77`. The #961 writer prerequisite was shared `2d8635ed632d74ddc06778bb312f0a29b0baf481`, 45842708142 four green. This review asks whether the exact candidate correctly captures and distinguishes paper maker placement, skipped prices, and winning outcomes.

| Architecture document | Disposition at Step 4 |
|---|---|
| Scope | Present in Scope Files, `B_VTS_REST_DEADLINE_SCOPE.md`. |
| Pre-audit and implementation plan | Present at the Step-2 reference above, with the implemented P4 capture procedure. |
| Completion report | Absent. Step 11 after the authorized observation. |
| `1-system-manual/BATCH_CATALOG.md` | Batch update due at Step 10. |
| `1-system-manual/PHASE_HISTORY.md` | Batch update due at Step 10. |
| `1-system-manual/SYSTEM_MANUAL.md` | Batch update due at Step 10 for the entry evidence and interpretation. |
| `1-system-manual/SYSTEM_IMPACT_MAP.md` | Batch update due at Step 10 for paper writer and offline reader. |
| `1-system-manual/CHANGES_AND_FIXES.md` | Conditional update due at Step 10 for the transactional paper crypto correction. |
| `1-system-manual/RUNNING_ISSUES.md` | Existing #1073 home present. Update its disposition after the graded read. |
| `1-system-manual/POST_AUDIT_ROADMAP.md` | Judged N/A. Existing sprint row 4b placement and scope. |
| `1-system-manual/DELETED_COMPONENTS_LOG.md` | Judged N/A. No components deleted. |
| `1-system-manual/PHASE_19_PLAN.md` | Conditional review at Step 10 for compatibility with the existing P19-B7.2c policy. |
| `1-system-manual/ADJUSTMENT_FRAMEWORK.md` | Judged N/A. No new price threshold or tuning authority. |
| `1-system-manual/DEPLOY_WINDOWS.jsonl` | Present. The existing Step-2 record has Dec 18/19 12:00Z administrative dates until exact activation. |

## Code excerpts

**P1 changed.** The engine's existing independent success line carries the exact position and trade IDs and a versioned pending-maker receipt for the two paper spot classes. The guarded optional stamp follows the line and can fail independently.

```ts
const makerReceipt = paperSpotRest
  ? ` | makerAuditVersion=1 | makerAuditRole=pending_maker | mode=paper | assetClass=${_openClass} | makerPlacedAtMs=${_makerPlacedAtMs ?? 'unknown'}`
  : '';
console.log(`[AJ10.3][OPEN_POSITION_OK] positionId=${openPosition.id} | symbol=${signal.symbol} | tradeId=${trade.id}${makerReceipt}`);
if (paperSpotRest) {
  void storage.recordPaperMakerPlacement(openPosition, trade.id).then((recorded) => {
    if (!recorded) console.warn(`[#1073][MAKER_PLACEMENT_AUDIT_MISSING] tradeId=${trade.id} positionId=${openPosition.id}`);
  });
}
```

The existing ordinary success line was emitted without the suffix. The actual error handler remains with the call.

**P2 new.** The timer enters with epoch and callback number before any overlap return. Only this placement's successful adjacent observations with matching epoch and wall/monotonic checks can extend a span. A pending or failed evidence write cannot extend it.

```ts
const samePlacement = previous?.placedAtMs === placedAtMs && previous.deadlineAtMs === deadlineAtMs;
const sameEpoch = previous?.epochId === epoch.id && previous.periodMs === epoch.periodMs;
const adjacent = samePlacement && sameEpoch && previous.sample.slot + 1 === sample.slot
  && previous.sample.callbackNumber + 1 === sample.callbackNumber;
let discontinuity = sampleBreak(epoch, sample);
if (!Number.isFinite(placedAtMs) || !Number.isFinite(deadlineAtMs) || deadlineAtMs <= placedAtMs
  || sample.wallAtMs <= placedAtMs) discontinuity = 'placement';
```

**P3 changed.** Paper crypto uses a guarded pair transaction like the reviewed xStock writer. Legacy cancellation remains available for one exact key while the record-key lock excludes a concurrent insert. A stale or terminal stamp cannot merge late on the winning trade. The exact earlier accepted quote can be recorded on a fill processed after the deadline.

```ts
const [changed] = change.kind === 'fill'
  ? await tx.update(activeOpenPositions)
      .set({ state: 'open', currentPrice: change.currentPrice, lastUpdated: now })
      .where(pendingKey).returning(paperMakerTerminalPosition)
  : await tx.delete(activeOpenPositions).where(pendingKey).returning(paperMakerTerminalPosition);
if (!changed) return { status: 'not_pending' };

const evidence = linkedId === null ? {
  version: 1, positionId: position.id, outcome: 'cancel', timing: 'unknown', refusal: 'unknown', link: 'legacy_unique',
} : linkedMakerTerminal(position.id, change.kind, change.evaluatedAtMs, change.kind === 'fill' ? change : undefined,
  terminalMakerRefusal(changed, candidates[0].metadata, change.refusalEvidence));
```

The earlier crypto path updated the selected position and trade outside that pair transaction. The flatten caller now reports the committed result.

**P4 new.** The receipt reader takes retained output with an exact build and source inventory. The read-only PostgreSQL export independently enumerates exact and broader candidates. Grading keeps the trigger numerator separate from class coverage, distinguishes ordinary late evaluation from a truly late quote, and retains an exact outcome when the refusal cause is unknown.

```py
if quote_arrived < deadline:
    return result | {"receipt_timing": "early", "trigger": "no"}
result["receipt_timing"] = "at_or_after_deadline"
if result["refusal"] == "recovered_across_deadline" and passes_rest_limit(trade, stamp):
    result["trigger"] = "yes"
return result
```

**P5 carried.** Exact approved window row retained. It books no deployment. Activation, evidence retention and final grade occur through the existing coordination and observation procedure.

## Verification and challenge

- Exact safe parent `1eadf42f4770726aee7d2b88d6f5cf0cf70f9684` passed all four jobs in 45853995384. Alternate P2 cut `4a0bcf0f0` had two source-assertion failures in 45857330591. This candidate uses the verified green parent and adjusts only what the assertions need to find the unchanged xStock side/size argument and crypto cache reconciliation after the monitor begins receiving its optional attempt.
- Five focused Vitest files passed 53/53, including the two exact source suites and eight actual isolated PostgreSQL #1073 cases. TypeScript reported the same 314 findings as baseline. Twelve reader fixtures passed, including exact placement boundaries, an at-deadline constructed positive, a pre-deadline quote processed late, a noncrossing winning-side price, an interrupted source, an unmatched placement and a bad history digest. The at-deadline positive challenges the reader. It is no claim of a real paper fill, and the shipping evaluator refuses that arrival under a valid deadline.
- REVIEWER: claim-only · paper_rest_p4_reader · which objects could corroborate an individual trigger when source coverage fails · found an unlogged before-edge placement that could be skipped by the broad opened-time candidate cut, unverified history bytes and a missing crossing-price witness · re-derived yes at the engine clocks and actual reader inputs. The candidate export reaches the terminal day and discharges only candidates with an exact outside placement stamp. The reader checks the independent history file hashes and exact persisted crossing price. Re-derived with PostgreSQL and receipt fixtures. The wider no-reset and staging-world claims are NOT RE-READ.
- Please challenge the production handoff from scheduler to exact position, from independently logged receipt to DB evidence and from actual winning fill to graded verdict. Examine whether a missed callback or worker failure can masquerade as continuity and whether a reported flatten can count another writer's work. Use the Step-2 boundary and restore controls. The Step 7 observation remains a separate authorization.

## Step 4 r4 — queue and lifecycle riders

Coltrane returned CHANGES NEEDED at 16:59:01Z on `43fab10a80504a8eb38447f004d82633c25ae089` (45860276851 four green).
The corrections are confined to the placement stamp and the offline reader. The independent stdout placement receipt remains.

- Placement stamp: add the same target-trade terminal guard as the existing refusal stamp. The test holds the exact trade
  row, observes the fill and then the placement update queue, and releases the lock. In isolated PostgreSQL the previous
  candidate returned true for the queued stamp on 1/1 trials despite the committed fill. With the guard the fill still
  commits and the queued stamp returns false, with no placement metadata attached after the terminal receipt. The earlier
  pre-fill successful placement and repeated-stamp controls remain green.
- Offline reader: require either the exact surviving open position or an exact close at/after the recorded fill and by
  snapshot capture with that position absent. Retain the exact fill and quote timing when the terminal refusal summary
  has missing, nonforward or incoherent monotonic times. The writer bounds each endpoint clock difference, so the
  reader allows the two endpoint tolerances together when comparing elapsed wall and monotonic times.
- Re-derived the open-without-position false trigger and all four malformed clock subcases on the unfixed reader.
  The corrected reader also refuses a close before the fill, a closed trade with a still-open position and a future
  close. The same exact fill with a later observed close or its surviving position remains a positive control.
- Focused rerun passed 59/59 across five Vitest files, including all nine isolated PostgreSQL cases, and 14/14 reader
  fixtures. No observation dates or staging settings changed.

Please re-grade these two corrections on the exact candidate. Shared placement still requires the review and normal CI checks.

## Step 4 r5 — writer epoch and surviving rest clocks

Coltrane returned CHANGES NEEDED at 17:25:10Z on exact `7c623227490264f24dca9a7f80a355ff3cbd1a74`
(`45864824472`, four green). The queued placement stamp passed all nine isolated PostgreSQL cases and its
terminal-guard mutation. He withheld the offline verdict for impossible epoch slots and conflicting position clocks.
On r4, four malformed epoch variants and four conflicting or missing position-clock variants each falsely
produced a trigger. The exact records and both writer guards used in the earlier review still stand.

**Clock proof modified.** The writer already checks the same half-open slots with its real monotonic anchor.
The v1 summary now carries that additional anchor without rounding. The reader requires both anchors, the
claimed slot and the original per-sample clock allowance. Existing v1 summaries without both anchors yield
unknown attribution. Recovery also needs the separately committed through-deadline boundary on the same
trade, position and epoch. This is the same precursor the terminal writer uses when it attaches recovery.

```python
elapsed = mono - mono_anchor
return slot * period <= elapsed < (slot + 1) * period and abs(wall - wall_anchor - elapsed) <= allowance
```

**Position reconciliation modified.** The read uses the already exported position clock and deadline with
the exact position and trade IDs. A conflicting surviving position withholds deadline timing and attribution
for that rest. Its independently proved fill and raw clocks are retained. A well-linked and timed fill whose
recovery summary is malformed still preserves the fill and its early/late quote timing.

```python
deadline_known = has_number(deadline) and deadline > placed
position_clocks_conflict = position is not None and (
    position.get("placed_at_ms") != placed or (
        deadline_known and position.get("deadline_at_ms") != deadline))
```

REVIEWER: claim-only · r5_clock_fresh_reader · which objects can prove a possible recovery on the same rest ·
found missing monotonic anchor, fractional performance-clock rejection, malformed sample crash, missing position
clock checks and a missing corroboration of the committed refusal boundary · re-derived yes on writer, reader and export.
The actual TypeScript writer to Python reader control credited 1/1 authentic fractional-clock recoveries. The
same trace withheld attribution on 4/4 epoch mutations and 2/2 position-clock mutations. The checked-in Python
reader suite passed 17/17. Six recorder controls passed, with the fractional anchor checked at the writer.

## Step 4 r5 ruling and Step 5 placement

Coltrane approved exact `5c102e20f78505169e8aa16d6a6217551e15bc7b` at
2026-11-26 18:10:34 UTC. He reproduced the actual fractional-clock writer positive control,
withheld recovery for 5/5 altered clock traces and 4/4 conflicting or absent position clock traces,
and mutated each guard to prove the negative controls discriminate. Missing recovery evidence retained
the independently proved fill and quote timing. Reader fixtures 17/17 and recorder tests 6/6.
Exact CI run `45871798519` finished all four jobs green.

Placement replays the 16 non-memory paths from the approved delta on shared
`e0788331da088a498ca0a5089fd676942321de8a`. At replay `043cc70b737b31c537dc9cbe0c9bb70304b88762`
their paths, modes and all old/new blobs match the approved delta. This receipt and ANALYST POSITION
are the only edits after that replay. Shared placement requires all four jobs green on the exact
base and final candidate. The registered window authorizes no staging slot.

## December 23 offline re-check at shared `6dde05d40` (PM wait-fill item 3; no push of code, no deploy)

**What was checked.** For each parked piece, every file its placement commit changed, compared blob-for-blob between that commit and shared `6dde05d40`, with the commits that touched each moved file since (`git rev-list A..shared -- <file>`).

| parked piece | placement commit | files | unchanged | moved |
|---|---|---|---|---|
| #961 paper writer and reset corrections | `2d8635ed6` | 34 | 14 | 20 (17 code, test or script; my memory file, `RUNNING_ISSUES.md`, `SPRINT_TO_LIVE_PLAN.md`) |
| #961 retained ring increment 1 | `5f98bfd17` | 24 | 16 | 8 (6 code or test incl. the migration manifest; my memory file; its own Step-4 change list) |
| #1073 B-VTS-REST-DEADLINE | `043cc70b7` (evidence `ee5d5a46c`) | 16 | 9 | 7 (5 code or test; `DEPLOY_WINDOWS.jsonl`; its own change list) |

**1. All three are already on the shared branch** (each is an ancestor of `6dde05d40`), and **none is in the serving build `bf656884c`** (`git merge-base --is-ancestor` NO for all three). So there is nothing to re-apply: the next staging release of the shared branch ships them as they stand, together with every later edit below.

**2. What moved in their code paths** (other batches, after placement): `active-execution-engine.ts` (38–40 commits, e.g. B-RTB-REFRESH-INCARNATION, B-PAPER-LANE-PROVENANCE, B-OUTCOME-CORPUS-CAPTURE `43135352f`, B-STALE-BOOK-DEPTH-REFUSAL), `storage.ts` (12–13; B-EPOCH-PARITY-FENCE, B-OPEN-REFUSAL-DURABLE-ROW, B-DB-UNREACHABLE-POSTURE), `active-portfolio-manager.ts` (5–6; B-SYMBOL-CLASS-IDENTITY), `server/index.ts` (13; B-ARCHIVE-WRITER-LIFECYCLE, B-EXCURSION-RECORD, B-DB-UNREACHABLE-POSTURE), `routes.ts` (19), `active-engine-service.ts` (11), `rtb-metrics-service.ts` (6), `tec-evaluator.ts` (2), `trailing-exit-controller.ts` (2; B-TEC-PRIME-BOOT-RACE), `equity-spot-archiver.ts` (3), `operation-queue.ts` (1; row 119 increment A), `drizzle/migrations/MANIFEST.txt` (21). **Every `path:line` in these batches' change lists that points into those files has shifted and must be re-quoted at the release ref before Step 7 cites it.**

**3. Their own tests, edited later — checked for weakening (assertions removed vs added, per file):** paper-trade-transition-db 1/1 (the replaced assertion now also requires the `paperMakerTerminal` record); close-writer-costs-stop-cleanup 0/20 (+7 cases); entry-consumption-freshness 2/4 (`toEqual` → `toMatchObject` plus an explicit no-`postOpenError` check — the one loosening, offset by a named negative); feed-mismatch-fix 1/11 (alert key now per instrument, B-SYMBOL-CLASS-IDENTITY P11); close-writer-costs-p14 2/2 and p14b 1/1 (same key change; epoch stamp added); 8a-p4b paper xStock 1/3 (tick-read count re-scoped, 2 → 3 total with a per-section count of 1); inc2-chain, rest-deadline-paper-maker-db and class-leg-fill-mode +5/+5/+2 lines, no assertion removed. **No test of these batches lost a case or an assertion without a stronger replacement.**

**4. What this does not establish:** that the later engine edits preserve these batches' behaviour at runtime. That rests on the shared CI of the release ref (all four jobs) and on each batch's own Step 7 on staging, both still owed. Step 6 for all three still needs PM's slot and the staging gates recorded above.
