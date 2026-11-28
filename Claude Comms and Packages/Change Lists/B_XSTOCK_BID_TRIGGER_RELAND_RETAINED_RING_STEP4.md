# B-XSTOCK-BID-TRIGGER-RELAND — retained-ring increment 1, Step 4

## Dispatch header

- Declared change-class: `architecture` in `Scope Files/B_XSTOCK_BID_TRIGGER_RELAND_SCOPE.md`.
- Step 2: `Scope Files/B_XSTOCK_BID_TRIGGER_RELAND_INCA_PRE_AUDIT.md` §D at `6ae3f7fb25f1260492c7785445172bced02690f6`, approved Nov 28 10:32:44Z. D1 storage design approved 12:20:38Z at `82bfd4b7c198f3ab7c49ff491c3dbaa2d52897c1`. Warning recurrence control `6633516770e45bb75d5a966586990e897af0e5e1`.
- Diff base: `2b74f5dd2693c5af6ab8b581b59cf1cbc244aed2`. Runtime code checkpoint: `0cbb80bd1cca796ac760c00240b4940437cd8cd3`.
- Exact Step 4 candidate: `08005c7ea79356c75f5e3416e80b8e61194b2a97` on `review/analyst-xstock-retained-ring-step4`. CI `46152615109` passed all four jobs. Discord request `1576245740005490881` on November 28 corrected the base in the exact package. Coltrane's ruling is pending.

| Architecture document | This increment |
|---|---|
| Scope | Present at `Claude Comms and Packages/Scope Files/B_XSTOCK_BID_TRIGGER_RELAND_SCOPE.md` |
| Pre-audit | Present at `Claude Comms and Packages/Scope Files/B_XSTOCK_BID_TRIGGER_RELAND_INCA_PRE_AUDIT.md` §D |
| Completion report | Increment result absent, due at close |
| Batch catalog | Increment result absent, due at Step 10 in `1-system-manual/BATCH_CATALOG.md` |
| Phase history | Increment result absent, due at Step 10 in `1-system-manual/PHASE_HISTORY.md` |
| System Manual | Increment update absent, due at Step 10 in `1-system-manual/SYSTEM_MANUAL.md` |
| System Impact Map | Increment update absent, due at Step 10 in `1-system-manual/SYSTEM_IMPACT_MAP.md` |
| Changes and fixes | Applicable, due at Step 10 in `1-system-manual/CHANGES_AND_FIXES.md` |
| Running issues | Applicable to the pending ring evidence, due at Step 10 in `1-system-manual/RUNNING_ISSUES.md` |
| Post-audit roadmap | Judged N/A, existing batch path and follow-up placement apply |
| Deleted components | Judged N/A, no component retirement |
| Phase 19 plan | Applicable, due at Step 10 under rows 3n.q7 and 3n.q8 in `1-system-manual/PHASE_19_PLAN.md` |
| Adjustment framework | Judged N/A, no calibratable setting added or changed |

## Diff and acceptance

**New database fence and boot claim.** The migration adds writer identity and sequence, a singleton guard, and two triggers. The statement trigger takes the shared lock before any symbol row can lock. The row trigger rejects stale or legacy authority after activation and refuses a changed replay. In the new boot module, activation and restore are distinct statements inside the same READ COMMITTED transaction.

```ts
const generation = (await query(
  `UPDATE xstock_book_state_ring_writer_guard SET generation = generation + 1, boot_id = $2::uuid
   WHERE singleton AND generation = $1::bigint RETURNING generation::text`,
  [expected, bootId],
)).rows[0]?.generation;
if (typeof generation !== 'string') throw new Error('xStock retained-ring boot claim lost to another writer');
const authority = { bootId, generation };
const { rows } = await query(RESTORE_SQL);
return { authority, rows };
```

The return is published after COMMIT. If COMMIT is ambiguous, one new connection and the original deadline cover guarded proof of the exact generation and boot ID plus a fresh read. An unproved claim leaves the old rows intact and that boot does not write.

**Modified snapshot settlement.** A snapshot formerly reported the upsert reply. It now logs the submission before I/O and grades each submitted symbol after a separate primary read. The affected row count stays separate from durable proof.

```sql
WHEN r.writer_generation > ${authority.generation}::bigint
  OR (r.writer_generation = ${authority.generation}::bigint AND r.writer_boot_id = ${authority.bootId}::uuid
      AND r.writer_sequence > ${sequence}::bigint) THEN 'superseded'
WHEN r.writer_generation = ${authority.generation}::bigint AND r.writer_boot_id = ${authority.bootId}::uuid
  AND r.writer_sequence = ${sequence}::bigint
  AND ROW(r.spreads, r.seed_basis, r.source, r.written_at, r.persisted_at)
      IS NOT DISTINCT FROM ROW(x.spreads, x.seed_basis, x.source,
        to_timestamp(x.written_at_ms / 1000.0), to_timestamp(${submittedAt}::double precision / 1000.0))
  THEN 'confirmed'
```

The new warning monitor keeps the original unresolved age for each symbol as new snapshots arrive. Its own timer can trigger while a write is stalled. Only durable evidence for that symbol's current invocation removes it. A prior incident's ledger row does not satisfy the new attempt. Retry preserves elapsed time and appends one new row after evidence-backed resolution releases the existing key.

```ts
for (const result of results) {
  if (!('durableVersion' in result) || this.outstanding.get(result.symbol)?.sequence !== sequence) continue;
  this.outstanding.delete(result.symbol);
  if (incident.attempted) incident.recovery.set(result.symbol, result.durableVersion);
}
if (this.outstanding.size > 0) return;
this.incident = undefined;
if (incident.attempted) this.logRecovery(incident);
```

**Modified restored-ring evidence.** The tracker carries both stored stamps and original source into the seed record. The engine captures the chain that the current exit evaluation actually consumed, before any advance can change it, and reads the refusal tally by position and opened-at time. The release grade stops at the first decided tick in the same episode.

```ts
const rings = t.restoredRing;
const matched = rings?.openUse;
if (rings) rings.openUse = null;
if (rings && matched && evaluation?.chain) {
  const direction = priced ? bid <= stop ? 'atOrBelowStop' : 'aboveStop' : 'unpriced';
  const release: MatchedRingRelease = {
    episode: t.episodes, firstUse: matched.first, lastUse: matched.last, evaluation,
    bid: Number.isFinite(bid) ? bid : null, stop: Number.isFinite(stop) ? stop : null, direction,
  };
  rings.releaseDirections[direction]++;
  rings.firstMatchedRelease ??= release;
  rings.lastMatchedRelease = release;
}
```

**Evidence and limits.** The §D checkpoints record 232 offline tests across seven suites for the episode linkage and price/decision/close controls. The D1 group passed 51 tests across six suites with a disposable PostgreSQL 17.12 database, including both same-process completion orders, mixed symbol settlement, both guard acquisition orders, lost-reply cases, an actual old Node exit followed by a fresh replacement process, and five-minute warning recurrence through the real file ledger. The old database statement survived the Node exit while blocked. The replacement acquired the guard after that statement settled and restored the changed payload and both timestamps. Local timing on 50 pairs of 250 symbols put the production write plus readback p95 at 20.60 ms, and the uncontended boot claim plus ring read p95 at 4.03 ms. The timing excludes live transport, production load and log delivery. The deployed-role checks, rollback permissions and actual Discord delivery need separate staged evidence.

## Review question

Does this exact diff preserve trustworthy per-symbol settlement across application exit and replacement boot, carry the restored-ring evidence to the exact refused position evaluation, and re-arm the warning when another incident recurs? Please challenge the startup lock ordering and lost-reply proof, same-symbol/same-process scope of durable evidence, first decided tick attribution, and the old-warning/new-incident boundary. Staged role, rollback, timing and live delivery remain separate acceptance gates. #1191 has its own joint staging return. A14's serving receipt remains unproved.
