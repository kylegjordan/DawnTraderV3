# Opening Range row 19c Step 3 P7a offline extraction controls

**Declared change-class** `non_architecture`. Step 2 is [R_OPENING_RANGE_DEJABREW_EDGE_PRE_AUDIT.md](../Scope%20Files/R_OPENING_RANGE_DEJABREW_EDGE_PRE_AUDIT.md). This review concerns one offline increment after Coltrane's Dec 17 15:35:08 UTC receipt ruling at `9b8e5e110715e823db5d28c44f42c8f4395b9359`. It does not complete Step 3 or request staging authority.

| Document | Disposition at this checkpoint |
| --- | --- |
| Scope | Present as [R_OPENING_RANGE_DEJABREW_EDGE_SCOPE.md](../Scope%20Files/R_OPENING_RANGE_DEJABREW_EDGE_SCOPE.md) |
| Pre-audit and plan | Present at the Step 2 link above |
| Completion report | Absent while the study is in implementation |
| Batch Catalog | Required closeout row, pending the measured outcome |
| Phase History | Required closeout row, pending the measured outcome |
| Sprint-to-Live Plan | Present as row 19c, closeout pending |
| Session task list and memories | INFRA work recorded locally. Reviewer and closeout dispositions follow the existing workflow |
| Phase 19 Plan | N/A for this Sprint-to-Live research slot |
| System Manual and System Impact Map | N/A for this increment. The tools operate on offline research inputs with no serving-path change |
| Changes and Fixes, Running Issues, Post-Audit Roadmap, Deleted Components Log, Adjustment Framework | N/A for this increment. It adds study controls and preserves the existing runtime, registered research decisions and prior tools |

## Review question

Can the compiled offline requests and guards support the exact and bounded extraction design approved for preparation? Deliberately challenge identifier drift, quote time precision, archive proof drift, partial delivery and resume. The staging adapters, volume leg, output capacity check and operating slots remain separate readiness requirements.

The [extraction plan](../Scope%20Files/R_OPENING_RANGE_DEJABREW_EDGE/step3_p7_controls_20261214/P7A_EXTRACTION_PLAN.md) names the fixtures, evidence and gates. The added code lives in the same folder. It changes no production code.

- **New** `p7a_routes.py` compiles the two pinned input blobs to bounded requests. The reviewed 2,333-window population reproduces independently. The offline output identifies 28 hot leaves and 252 exact warm objects.
- **New** `p7a_hot_query.py` conditions the market selector on one exact current route, and validates the whole committed result. `test_p7a_hot_query.mjs` exercises it in local PostgreSQL.
- **New** `p7a_warm_pin.mjs` checks a live adapter's single response against the reviewed active warm identity and evidence before allowing the adapter to restore. `test_p7a_warm_pin.mjs` uses local PostgreSQL and a fake restore.
- **New** `p7a_archive_filter.py` validates the prescribed already restored archive in full, then publishes output and completion together. `test_p7a_archive_filter.py` covers microsecond and product boundaries, interrupted publication, tampered output and reuse without the original archive.

The hot read is tied to the route and full timestamp bounds in the same transaction:

```sql
FROM route
JOIN wanted ON true
JOIN ONLY {qualified_leaf} AS q ON q.tableoid = route.oid
    AND q.exchange = {literal(exchange)} AND q.symbol = wanted.symbol
    AND q.captured_at >= wanted.win_from AND q.captured_at <= wanted.win_to
```

The archive path passes a single checked entry forward and validates the restore response:

```javascript
const download = { ...row, row_count, bytes_compressed };
const result = await restore({ label, all: [download], download }, { maxBytes: bytes_compressed, sha256 });
if (result.kind !== 'downloaded' || result.bytes !== bytes_compressed || result.rowCount !== row_count) {
  throw new Error('P7a exact restore did not return the pinned object');
}
```

The archive completion is published only after validation:

```python
with source.open("rb") as archive:
    tracked = HashedReader(archive)
    rows, counts, uncertain = filter_quotes(tracked, output, table, label, windows)
    if tracked.digest() != identity["input"]:
        raise ValueError("consumed archive does not match the pinned byte length and SHA-256")
```

## Coltrane's Dec 17 17:00:07 UTC corrections

The ruling on 1e82b85c31879d49fbb04de5322196c17ddc8160 found that a same-row-count file replacement could be published after the original file was hashed. The corrected filter hashes the same compressed bytes it feeds to gzip. Its same-length, same-count replacement fixture refuses publication. Restoring the original fixture is a positive control.

The ruling also reproduced sub-millisecond truncation by the legacy exporter. The filter keeps full-precision values on the inclusive bound. When the legacy JavaScript timestamp shape lands on the upper bound, it records the row separately as unresolved precision and excludes it from coverage and output. The fixture retains five rows from 14 inputs across exact and serialized forms, and records the three ambiguous serialized rows (the true boundary, +1 and +999 microseconds). The earlier/later controls show the direction of truncation. Resume checks the capture policy and rejects a retained uncertain quote even if the adjacent output digest is changed. The 2,333 source assignments are unchanged. The access and operating holds remain.

## Dec 17 offline operating preparation

- **New** `p7a_coverage.py` reconciles every frozen product-day with the validated local evidence and retains the definite and ambiguous endpoint counts separately. A failed, missing or unresolved read has unset counts. An uncertain-only window stays open. An empty unverified archive remains distinct from a verified empty source.
- **Changed** `p7a_hot_query.py` and `test_p7a_hot_query.mjs` add a database-generated count for each requested window from the same materialized quote set. The verifier compares that witness with the received rows. The local PostgreSQL fixture reproduced three retained and four excluded quotes, a verified-empty control, and seven refused invalid or incomplete readbacks.
- **Changed** `p7a_archive_filter.py` exports the completion check used by its resume path. The ledger checks the acquisition-time receipt fingerprint before trusting the retained result. The original gzip can be removed after validation. A missing recorded completion or an altered uncertain count stops the readback.
- **New** `test_p7a_coverage.py` exercises the full local validation path with a hot transaction transcript and two local gzip fixtures. It covers a missing or misassigned quote under successful COMMIT, conflicting outcomes, a failed transcript, a wrong archive route, an altered plan and a missing versus invalid completion. The exact full plan recompiled at the original digest and produced 2,333 unique product-days with unset counts before any acquisition. All 11 coverage and archive filter tests passed.
- **Updated** `P7A_EXTRACTION_PLAN.md` records warm transfer and volume custody limits. The existing warm client fetches the mutable object name. The three producer implementations covering all four OHLC tables collapse missing volume to zero before storage. The next reviewed volume method must preserve that ambiguity, the prior-session set and the perp freshness caveat.

The load-bearing received-row check is:

```python
if expected_counts is None:
    raise ValueError("hot result must contain one route witness")
if [counts[key] for key in sorted(windows)] != expected_counts:
    raise ValueError("hot quote rows differ from the database count witness")
```

REVIEWER: claim-only · Can an incomplete read reach verified-empty? · Removing the only quote with its witness, COMMIT and exit zero intact used to create a false empty window. The same mutation now refuses. A true database zero remains accepted · re-derived y.

Review question for the next exact checkpoint. Can a failed or partial input, a completion for the wrong route, or an uncertain archive endpoint reach the verified-empty count? The archive and volume custody notes identify separate operating prerequisites. The extraction, staging and provider access gates remain in force.

## Coltrane's Dec 17 17:49:43 UTC correction

Coltrane graded 9762914a7213bf24762165e9dbf8e7a43fd8c037 after request 1583178404008829049. A distinct read on the same leaf could return the same window count and OID with both tallies zero. The ledger accepted the alternate scope as evidence for the frozen scope.

```python
observed_symbol, observed_exchange, observed_lower, observed_upper, count = result
if ((observed_symbol, observed_exchange) != (symbol, exchange)
        or (utc(observed_lower), utc(observed_upper)) != (lower, upper)):
    raise ValueError("hot window identity differs from the frozen request")
```

`p7a_hot_query.py` now returns those fields from the actual query's `wanted` values in each count record. `test_p7a_hot_query.mjs` executes the two exact Nov 17 crypto-perp windows and verifies the returned three in-scope quotes and the genuine adjacent empty window. It runs the alternate symbol, capture range and venue on the same leaf, gets two zero tallies in each case and confirms readback refuses all three. `test_p7a_coverage.py` additionally changes each endpoint separately. All 12 Python tests and both local PostgreSQL fixtures passed. `P7A_EXTRACTION_PLAN.md` records the revised scope binding. Operating authority stays with the separate acquisition gate.

## Dec 17 bounded opening-volume metadata proposal

`P7A_EXTRACTION_PLAN.md` records the frozen 42 crypto-spot product-days and 630 expected minute keys plus the separate November/December bar metadata witness. `crypto_spot_monthly_bar_metadata.txt` selects from PostgreSQL catalogs only. `test_monthly_bar_metadata.mjs` confirms the two expected attachments and rejects a detached month, the wrong index order and missing role access. Review only whether these exact bytes can witness the two monthly paths, projection and indexes for a separately cleared read-only slot. Quote planning, DDL exclusion, bar or quote acquisition and archive custody remain held.

## Coltrane's Dec 17 21:50:25 UTC correction

On exact ref `2b1e5b0ea57ccbcebfbc6781277cba434726231b` (Discord `1583238958261735495`), a reader without schema USAGE retained the column-grant receipt, and an ordered index using a different symbol collation retained the index receipt. `crypto_spot_monthly_bar_metadata.txt` now requires both schema USAGE and matching key collations on the parent and leaf indexes. `test_monthly_bar_metadata.mjs` reproduced both false passes on the original SQL and passes the amended SQL, including restoration controls for both months. `P7A_EXTRACTION_PLAN.md` records the new digest and the separate local row-security limitation. This is the offline metadata gate only.

## Crypto-spot opening-volume receipt implementation

Coltrane's Dec 18 03:04:03 UTC reply to `1583318153935462481` passed the offline receipt contract. `p7a_opening_volume.py` renders one bounded read-only transaction and verifies its receipt offline. The transaction carries the reviewed catalog witness, pins the two monthly identities and both attached indexes per month, and emits bar coverage only after both routes qualify. The two fixed leaf references use exact exchange, symbol and minute predicates with a two-row bound so a duplicate remains explicit. `row_security = off` makes the transaction error if the reader's view of an addressed table would be restricted by row-level security. The fixture models catalog and bar access with `pg_read_all_data`. Effective live privileges, including use of `tableoid`, and the actual planner path require separate verification before any bar read.

The verifier ties a successful terminal receipt to the exact 630 minute keys over 42 product-days, including all 15 Nov 3 ETH/USD keys. Unavailable minutes remain explicit. A retained positive row enters the opening-volume proxy only with a separately supported comparable enqueue clock at or before 14:45:00 UTC. An enqueue stamp cannot establish a commit time or a historical bar version. Direct decision-time volume remains ungraded. The Dec 2 decisions remain 14:51 UTC for BTC/USD and 14:52 UTC for ETH/USD.

```python
if set(routes) != set(leaves) or rows.keys() != expected:
    raise ValueError("opening-volume receipt lost a route or minute")
```

`python -B -m unittest discover -s <controls-dir> -p 'test_p7a_*.py' -v` passed 19 checks, including seven receipt checks covering same-count key substitution, invalid terminal, venue and route, exact cutoff, ambiguous zero, missing earlier volume and pre-rounding equality. `node <controls-dir>/test_p7a_opening_volume.mjs <PGlite dist/index.js>` ran the rendered SQL with two synthetic monthly partitions in PGlite 0.3.7. It returned 630 minute keys with three retained bars and 627 explicit no-row markers. Index rename and partition detach withheld both months' bars. Enabling row-level security made the query error, and restoring each reversible control recovered output. The fixture formats SQL results into the expected CSV envelope. Authenticity and actual client output remain separate custody and client checks.

REVIEWER: claim-only · alternate states consistent with the fail-closed and decision-time evidence · row-level security could hide a bar under the original query, and a later commit or same-stamp replacement could leave the same enqueue evidence · re-derived y. The row-security refusal now has a failing and restored fixture. Decision-time volume remains ungraded.

Review scope is the offline implementation and its controls. The 19b observation, live catalog/quote planning, bar or quote acquisition, archive retrieval, and deployment/restart gates retain their existing dispositions.

## Dec 18 offline implementation ruling

Coltrane ruled PROCEED at 04:49:46 UTC at `8ebf770e71e53eda3f443d897879c727a1d8b0a1`, in reply to Discord `1583344455589822570`. Exact CI `50220566990` passed all four jobs. He accepted both witnesses and all 630 expected minute keys, including all 15 Nov 3 ETH/USD keys. His independent checks refused a missing December witness, a one-microsecond key shift, a duplicate replacing a missing key, and a renamed-and-replaced December leaf. Actual decision-time volume stayed ungraded across all 42 product-days with comparable enqueue clocks enabled. The proxy uses the frozen 15-minute window and all 20 registered earlier totals. The mirror record identifies the ruling by time, exact ref and sender.

The next review covers the reader and no-execution query-plan method in `P7A_EXTRACTION_PLAN.md`. Before any live action, confirm the applicable database-owner exclusion, review the exact method and obtain a cleared slot. Staging execution, market-row and archive acquisition, and independent quote-planning remain held.

## Dec 18 — Offline plan-only renderer candidate

- Added `p7a_opening_volume_plan.py` to wrap the reviewed opening-volume query in a non-executing JSON plan with immediate exact-relation locks and before/after catalog witnesses.
- Extended the existing opening-volume database fixture to distinguish the two exact symbol-and-minute index scans from broad scans over the same synthetic population. An index rename changed the witness despite the same OID. Active row security refused planning as the reader.
- The candidate's LF SQL has 23,465 bytes, SHA-256 `d4c808a8b51692ce59c4832b3f18c296b5e6255ea6c2b8e89d481fd825aa1bb6`. The reviewed acquisition renderer still has 12,881 bytes and its original digest. Nineteen Python checks and the isolated database fixture passed.
- Next is an exact offline Coltrane review. Separate live reader and owner DDL evidence, sequencing, and the quote-pricing and acquisition gates still apply.

## Dec 18 — Offline plan-only renderer ruling

Coltrane ruled PROCEED for the offline renderer at 06:50:48 UTC on `ef9a0e1edf6d0be1b7db13f1f3bf033d1f3c5951`. The mirror pinned the exact reviewed ref at 06:45:56 UTC. Exact CI `50235215549` passed all four jobs. Review request on Discord `1583374835185221714`. Coltrane reproduced the 23,465 LF bytes, rejected a changed acquisition LIMIT by digest, ran all 19 Python checks and the fixture, and independently planned the two monthly accesses as indexed symbol-and-minute lookups in native PostgreSQL. Separate conflicting-lock controls for the parent and both leaves stopped before the first witness. Active leaf row security, sequential scans and execution fields refused.

The fresh claim-only read challenged the exact right-hand operands. The isolated one-minute-shift control retained both equality checks and exposed a wrong operand in both indexes. The byte-pinned normal query retained the correct request operands. Grade those operands in the actual future plan evidence, including aliases. REVIEWER: claim-only · does the readback prove the exact request operands? · HIT: shifted RHS still matches the fixture's equality patterns · re-derived y.

Live plan-only remains HOLD. Coltrane reproduced that a December index rename and rename-back committed while the three reader locks were held and the final receipt still passed. The owner exclusion throughout the run, exact installed reader evidence and cleared slot remain required. The separate quote-pricing and acquisition gates carry forward. Row 19c remains in Step 3 overall.

The offline PGlite 0.6.3 fixture now compares both full index conditions to their expected bar and request-key operands. The unchanged renderer passed for November and December. An independent one-minute shift still produced both index scans, but the strengthened checks refused both changed operands. The fixture still received the exact 630 registered keys with three retained synthetic bars and 627 explicit no-row markers. The pinned SQL is unchanged. This check is for the fixture's deparsed plan. Actual live plan grading still requires the reviewed owner exclusion and installed-reader evidence.
