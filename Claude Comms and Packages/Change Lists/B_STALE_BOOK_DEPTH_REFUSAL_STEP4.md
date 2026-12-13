# B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) — Step 4 change list, increment 1

**Owner:** ANALYST Claude (CC-C) · **Reviewer:** Langston · **One gate:** the Step-3 diff review.

## Header (workflow-04 three fields)

| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `architecture` (scope header, verbatim) |
| ii | DOC SET for `architecture` | SCOPE — present, `Claude Comms and Packages/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_SCOPE.md` · PRE_AUDIT — present, `…/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_PRE_AUDIT.md` (r2 b5a5e7925, r3 §5.5/§16 in aa09a8bec) · COMPLETION_REPORT — absent, owed Step 11 (likely a PROGRESS report first: increment 1 is records-only and the decision waits on data) · BATCH_CATALOG — absent, owed Step 10 · PHASE_HISTORY — absent, owed Step 10 · SYSTEM_MANUAL — absent, owed Step 10 (depth-gate staleness terms) · SYSTEM_IMPACT_MAP — absent, owed Step 10 (adapter ring + epochs, archiver ring, 14 audit columns) · PHASE_19_PLAN — `N/A — no row there` · SPRINT_TO_LIVE_PLAN row 8b — owed at close |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_PRE_AUDIT.md` — your r2 PROCEED 1581703215999885407, with the condition "the ring may not land without that site" (the per-symbol subscription epoch). |

## The ref

- **Graded ref:** `origin/migration/aws-supabase` at `39a487a803a281b91e91b28c0b8e759709fa3648` (merge of my work with 18 incoming commits; none overlap these paths).
- **Code commits:** `b5d761c67` (P-4 ring module, `server/services/execution/book-gap-ring.ts` + `b-stale-book-gap-ring.test.ts`) and `aa09a8bec` (everything else, 21 paths).
- Review range: `git diff b5d761c67^ aa09a8bec -- <paths>` (the 18 incoming commits are not in these paths).

## What it does, in one paragraph

Records-only. Every depth refusal on the open path (xStock attach-set kinds as before; crypto `stale_book` / `no_book` / `thin_book` newly) and every OPENED row (the control) now carries the three staleness terms from pre-audit §6: **term 1** the age the gate judged (xStock row + tick parts kept beside the merged age); **term 2** the symbol's own expected inter-arrival = p95 of its last 64 in-epoch gaps (NULL under 8), with sample and excluded counts; **term 3** feed liveness as DISTINCT-SYMBOL COUNTS over a short and a long window, window lengths written beside the counts, and (crypto) the trusted-book denominator. Plus `book_trust_state` (crypto) and `xstock_venue_session`. **No gate decision reads any of it** — the depth gate's verdict, kinds and the inc0 pass literal are unchanged.

## Files (21 in aa09a8bec + 2 in b5d761c67)

| file | change |
|---|---|
| `server/services/execution/book-gap-ring.ts` (b5d761c67) | NEW — `BookGapRings`: per-symbol Float64Array(64) ring, two-epoch drop rule, nearest-rank p95, `record` never throws |
| `server/exchanges/kraken/kraken-websocket-adapter.ts` | +51: connection epoch, per-symbol book epoch, ring write beside the one `bookUpdatedAt` stamp, `getBookGapStats`, `countTrustedBooksUpdatedSince` |
| `server/services/passive-archive/equity-spot-archiver.ts` | +24: xStock ticker ring (epoch A = socket generation, B = per-symbol snapshot counter), `getEquityTickGapStats`, `countEquitySymbolsSeen` |
| `server/services/active-execution-engine.ts` | +171: readers, ages carried out of the gate, three attach sites |
| `server/services/execution/depth-source.ts` | `applyXstockEntryTickAge` also returns `rowAgeMs`, `tickAgeMs` (merge unchanged) |
| `server/asset_classes/xstock_spot/market-hours.ts` | +33: `classifyXstockVenueSession` (bounds are the caller's; null → null) |
| `server/asset_classes/xstock_spot/fill-safety-config.ts` | +9: `peekXstockFillSafetyConfigCached` (cache only, no DB on the open path) |
| `shared/schema.ts` + migration + rollback + MANIFEST | 14 nullable, no-default columns on `execution_attempt_audit`; lock_timeout 5 s |
| tests | 4 new files (feed-readings 218, subscription-epoch 128, xstock-tick-ring 83, venue-session 47); inc0 assertion tightened |
| analysis | `scripts/analysis/b8b/stale_book_refusals.ts` + output, `stale_book_xstock_own_rows.sql` + output (OBJ-1 / P-1 run) |
| governance | pre-audit r3 (§5.5 records the run, §16 NOT RE-READ labels), `DEPLOY_WINDOWS.jsonl` amend row |

## Load-bearing snippets

### A. Your r2 condition — the per-symbol subscription epoch (adapter)

```ts
// fields (adapter ~:468)
private readonly bookGapRings = new BookGapRings('kraken-book');
private bookConnEpoch = 0;
private readonly bookEpoch = new Map<string, number>();
private bumpBookEpoch(symbol: string): void {
  this.bookEpoch.set(symbol, (this.bookEpoch.get(symbol) ?? 0) + 1);
}
```
Bump sites in aa09a8bec:
- **connection epoch** `bookConnEpoch++`: `start()`, `handleOpen()` (every reconnect path reaches it), `softResubscribeAll`.
- **book epoch** `bumpBookEpoch(sym)`: snapshot install (`isSnapshot || !orderBooks.has`), both `unsubscribeFromSymbols` branches (your condition 3: a position close cancels the book mid-connection while the stamp survives), the batch book subscribe (`for (const n of named)`), the single-symbol book subscribe (before `ws.send`), `confirmBookUntrusted`, `restoreBookTrust`.

The stamp + write (the only write site):
```ts
const _stampMs = Date.now();
this.bookUpdatedAt.set(internalSymbol, _stampMs);
// B-STALE-BOOK-DEPTH-REFUSAL P-4: record-only; `record` never throws.
this.bookGapRings.record(internalSymbol, _stampMs, this.bookConnEpoch, this.bookEpoch.get(internalSymbol) ?? 0);
```

### B. Term 3, crypto — one call, one `now`, trusted books only

```ts
countTrustedBooksUpdatedSince(shortSinceMs: number, longSinceMs: number) {
  let liveShort = 0, liveLong = 0, trustedBooks = 0;
  for (const [sym, at] of this.bookUpdatedAt) {
    if (!this.orderBooks.has(sym) || !this.isBookTrusted(sym)) continue;
    trustedBooks++;
    if (at >= longSinceMs) liveLong++;
    if (at >= shortSinceMs) liveShort++;
  }
  return { liveShort, liveLong, trustedBooks };
}
```

### C. Ages out of the gate — the WeakMap side channel (engine)

```ts
const _gateAgesBySnapshot = new WeakMap<DepthSnapshot, OpenGateAges>();
export function depthGateAges(gate: OpenDepthGateResult): OpenGateAges | undefined {
  if (!gate.pass) return gate.ages;
  return _gateAgesBySnapshot.get(gate.snapshot);
}
...
const _ages: OpenGateAges = { bookAgeMs: snapshot ? snapshot.ageMs : null, bookRowAgeMs: _rowAgeMs, bookTickAgeMs: _tickAgeMs };
if (!warmth.warm) return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages };
...   // every later refusal arm carries `ages: _ages`
_gateAgesBySnapshot.set(snapshot, _ages);   // just before the pass literal, which is untouched
```

### D. xStock reader — long count IS `cohortT`, no second tick read

```ts
const cohortT = warm ? countEquitySymbolsUpdatedSince(nowMs - EQUITY_TICKING_WINDOW_MS) : null;
...
feedLiveSymbolsShort: warm ? countEquitySymbolsUpdatedSince(nowMs - XSTOCK_FEED_LIVE_SHORT_MS) : null,
feedLiveWindowShortMs: XSTOCK_FEED_LIVE_SHORT_MS,      // 15_000
feedLiveSymbolsLong: cohortT,
feedLiveWindowLongMs: EQUITY_TICKING_WINDOW_MS,
feedSymbolsSeen: countEquitySymbolsSeen(),
...readGapStats('xstock', symbol, () => getEquityTickGapStats(symbol)),
xstockVenueSession: readXstockVenueSession(symbol, nowMs),
```

### E. Attach sites (three, engine)

- Depth refusal: xStock attach-set as before, plus `_openClass === 'crypto_spot' && cryptoDepthKindTakesFeedReadings(_gate.kind)` → `readCryptoFeedReadings(symbol, depthGateAges(_gate))`.
- Consumption-freshness audit row and the OPENED row: both classes, with `depthGateAges(_gate)`.

## Checks

- `npx tsc --noEmit -p .` = **313**, baseline 313 (re-run after the merge at 39a487a80).
- Batch tests after the merge: 6 files / 87 tests pass (the 4 new, the gap ring, inc0).
- Full unit run before the merge: 6895 tests pass; 6 files fail, none touching a changed path — local causes named in the aa09a8bec message (an untracked agent worktree under `.claude/worktrees` counted by scanner-retire, a CRLF `.mjs` SyntaxError, two tests needing a local Postgres). **CI is the authority; I will report its 4 jobs at Step 5.**

## Judgement calls I want attacked

1. **The WeakMap side channel (C).** Chosen so the pass literal stays byte-identical to the inc0 fence. Alternative: add `ages` to the pass literal and amend the fence. Is a module-level WeakMap keyed on the snapshot object acceptable, or is it hidden state you would rather see on the result?
2. **Epoch-bump completeness (A).** Pre-audit §6.2 claims no path other than these re-trusts or re-opens a book without a bump. **That claim is mine alone — labelled NOT RE-READ in §16.** A missed path inflates the expected gap, the direction that passes a dead book once a later increment gates on it.
3. **Bump-before-send in the single-symbol subscribe.** If `ws.send` throws, the epoch has already moved; I judged that harmless (it only drops one gap). Agree?
4. **Crypto attach set = stale_book / no_book / thin_book only** (warmth kinds). insufficient_depth, one_sided and hollow kinds carry no crypto readings.
5. **`readXstockVenueSession` returns NULL when the fill-safety config is not cached** rather than reading the DB on the open path (rule 15: no default window).
6. **The xStock ring's epoch B is a per-symbol snapshot counter**, on the claim the venue sends one snapshot per subscribe.

## NOT RE-READ (load-bearing claims not routed to a fresh reader)

- The §6.2 no-bump completeness claim (judgement call 2).
- The §5.5 crypto reading in the pre-audit.

---

## r2 — Step-4 fixes for Langston's CHANGES NEEDED (Discord 1581724560452223147, verified at 705a4c439)

**Re-gate ask: BLOCKER-1 only.** Everything else below is recorded, not re-asked.

### BLOCKER-1 — the two fractional ms-age columns are now doubles (accepted as ruled; your preferred option)
`shared/schema.ts` (execution_attempt_audit):
```diff
-  bookAgeMs: bigint("book_age_ms", { mode: "number" }), // the age the depth gate judged (xStock: the merged row/tick age)
-  bookRowAgeMs: bigint("book_row_age_ms", { mode: "number" }), // xStock: now − the depth row's own stamp
+  bookAgeMs: doublePrecision("book_age_ms"), // ... Fractional ms on xStock, so a double, as `entry_book_age_ms`
+  bookRowAgeMs: doublePrecision("book_row_age_ms"), // xStock: now − the depth row's own stamp (fractional ms, from the DB epoch read)
```
`drizzle/migrations/2026-12-13-b-stale-book-depth-refusal.sql` (not deployed anywhere, so the edit is free):
```diff
-  ADD COLUMN book_age_ms                bigint,
-  ADD COLUMN book_row_age_ms            bigint,
+  ADD COLUMN book_age_ms                double precision,
+  ADD COLUMN book_row_age_ms            double precision,
```
Header comment updated to say why. **Not widened:** `book_tick_age_ms` (`nowMs - tick.tsMs`) and `book_gap_expected_ms` (nearest-rank p95 = a ring element, `book-gap-ring.ts:127-131`) stay `bigint`. The rollback file drops columns by name and is type-blind, so it is unchanged. The 14-column count check is unchanged.
New fence, `b-stale-book-feed-readings.test.ts` §6: both columns double in schema AND migration, plus a control that the two integral columns stay bigint.

### Your residual on the WeakMap — added
§5 new test: the gate body, sliced from `_evaluateOpenDepthGate(` to the next member (`private get MONITOR_INTERVAL_MS()`), holds exactly ONE `pass: true`; controls: the end index is found (never a slice to end of file) and the slice holds more than five `pass: false` arms.

### FINDING-2 — took the comment option, stated for increment 2
`depthGateAges` doc now says `undefined` = the arm carries no ages, and names the arms: config missing, venue pause, `depth_verdict` and the three `cold_tick` kinds, noting the last two DO read a book, and that an increment adding either kind to an attach set must assign `_ages` above its return. Reason for the comment over the assignment: neither kind is attached, so assigned ages would be written nowhere today; the obligation is now on the line increment 2 must edit.

### FINDING-3 — fixed
`book-gap-ring.ts` doc: the non-existent `forget` is gone; it now says slots are never pruned and are bounded by the symbol universe the feed subscribes to.

### Recorded, no change owed
- **Epoch completeness:** NOT RE-READ label removed on your mechanism argument (single stamp site, unreachable while not trusted). **The epoch test does NOT exercise the two trust-transition bumps** (`confirmBookUntrusted`, `restoreBookTrust`): no precision is set, so the checksum is skipped and the book never leaves `trusted`. They are structurally redundant; silence from that test is not evidence they fire.
- **Judgement call 6:** discharged on structure (one `subscribe()` call site inside `connect`, generation bumped in the same function); the one-snapshot-per-subscribe claim is not relied on.
- **Step 7 owes:** the NULL rate on `xstock_venue_session` per class. If high, the fix is a cadenced warm of the fill-safety resolver, never a DB read on the open path; increment 2 needs it before leaning on that column.

### Checks after the fix (local, at the commit below)
- tsc 313 (baseline 313).
- `server/tests/unit/b-stale-book-*` 5 files 58 tests pass; `b-price-feed-coverage-inc0` + `b-open-refusal-durable-row` pass.
- CI is the authority at Step 5.
