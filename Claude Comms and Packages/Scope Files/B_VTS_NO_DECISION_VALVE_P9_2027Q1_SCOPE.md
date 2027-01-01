# B-VTS-NO-DECISION-VALVE P9 — Jan 2027 collision audit and maintenance scope

change-class: sub_batch

Owner ANALYST Codex. Existing quarterly P9 maintenance under row 4 / Phase 19 `3n.q3`, issues #1075 and #1145. Scope r1 for Coltrane before code. The Nov 6 closeout stands. Audit carrier `53ec89a7-b481-47e8-841e-c8fcadfb825a` with dedupe key `collision-set-reaudit`.

## 1. Why the guard exists

B79.0f introduced the guard in `e6fd7350f0c1bc2119f0e4ca5edbf98671fb5130` to prevent SUI crypto from being labelled an xStock. The introducing commit says “resolver kraken branch gates membership-fast-path on collision-set non-membership”. The Oct 1 P9 review (`e81451de239b7af69908785cb0e2f326996e80d1`) also required departures to be checked and removed BDX. The standing quarterly trigger is recorded in `B_VTS_NO_DECISION_VALVE_COMPLETION_REPORT.md` and the Dec 29 ANALYST handover §1.

Architectural read at base `af40f25cd0c94af664a5ad6c514ad281826b9100`: SYSTEM_IMPACT_MAP.md §§ “XSTOCK_SPOT_KRAKEN_COLLISIONS” and “resolveAssetClass kraken branch behavior change” (2951–2966) and SYSTEM_MANUAL.md Phase 24 invariants 3 and 5 (12835–12839). The resolver uses the carried exchange context and explicit x-suffix first. The list guards the bare-symbol equity membership fast path on the regular Kraken exchange. Downstream consumers preserve the carried class. The xStock universe service loads the DB registry excluding delisted rows; its cache and bootstrap are fallback sources. Disposition (2): keep this guard and update its membership. No resolver ordering, stamp propagation, schema, discovery, trading settings or historical data changes are in scope.

## 2. Jan 1 evidence

The 14:00 UTC check ran late. Staging ledger at 14:19:26 UTC confirmed the exact carrier active and unacknowledged. Public Kraken AssetPairs read at 14:19:46 UTC returned 1,441 currency rows (670 USD and 531 EUR); the tokenized catalog was fetched separately. The metadata-only read at 14:20:08.835550 UTC returned 477 distinct active registry symbols, all USD, from the approved read-only staging route. No quote, trade or serving-memory sample was taken. The public tokenized catalog's 184 x-suffixed USD listings intersected the registry in 132 symbols. The registry is the comparison population; those distinct public listings are supplemental evidence.

Compare the active equity bases against the distinct USD and EUR Kraken currency wsnames. EUR is the existing pre-emptive projection from the USD equity base list. Preserve catalog status with each hit. Compare both intersections with the 16 USD and 16 EUR entries at the audit ref `3684e4d9296811950b2db83002baa661d66c7db9`. The resolver, registry loader and regression test blobs are the same at the scope base.

| Quote | Observed intersection | Add to current set | Candidate departures |
|---|---|---|---|
| USD | A, ADI, CAT, CVX, DASH, ES, GEN, IR, MET, OPEN, PEP, STX, T, WELL (14) | GEN/USD | EDU/USD, STRK/USD, SUI/USD |
| EUR | A, ADI, CAT, CVX, DASH, ES, IR, MET, OPEN, PEP, STX, T, WELL (13) | None | EDU/EUR, STRK/EUR, SUI/EUR |

- GEN/USD is online on Kraken and its equity base is in the DB registry. There is no GEN/EUR currency listing in the captured catalog.
- EDU, STRK and SUI remain online as crypto in both currencies. Their equity bases are absent from this DB xStock registry read and the public x-suffixed catalog snapshot. The latter cannot establish the dedicated-feed universe alone.
- IR/USD and IR/EUR are listed as cancel-only. Keep them provisionally so the guard is in place if venue status changes between audits.
- Exact resolver blob, offline with the 477 captured symbols seeded: `GEN/USD@kraken` returned `xstock_spot`. `GEN/USD@kraken-equities` and `GENx/USD@kraken` returned `xstock_spot` as designed. `CVX/USD@kraken` exercised the existing gate and returned `crypto_spot`; `BDX/USD@kraken` exercised the non-collision equity fallback. The existing collision test file passed 47/47. Actual trade misclassification or historical contamination was not measured.

### Re-derivation

Registry read: use the existing bounded `dt-sql --csv` method referenced in `scripts/symbol-class-friction-sample-read.ts`, only under the applicable staging rules.

```sql
SELECT statement_timestamp() AT TIME ZONE 'UTC' AS read_utc, symbol
FROM xstock_spot_universe
WHERE is_delisted = false
ORDER BY symbol;
```

Public inputs: `https://api.kraken.com/0/public/AssetPairs` and the same endpoint with `?aclass_base=tokenized_asset`. Require empty API errors, nonempty results and correct base class; for the tokenized control take only wsname values with the explicit x suffix. Deduplicate currency wsnames. Compare the registry USD bases against currency wsnames one quote at a time, then take both set differences against the pinned list. Positive controls are CVX on both sides, XBT on the currency side and AAPL on the equity side. BDX is a registry-positive, currency-negative prior-departure control. Retained owner inputs are available under the governed evidence route. A fresh read will have its own timestamps and must not be relabelled as the Jan 1 capture.

| Captured artifact | SHA-256 |
|---|---|
| AssetPairs currency response | `938f3a68181b3d7d55cf453c1e712f280c52238ae3e39077e213eaab2a940e3a` |
| AssetPairs tokenized response | `fcdef179bbeca1783b21333ed7333c41bd247dbebe6809d30c5ed520f0939e61` |
| Active registry CSV | `e9a8cb3c8170fd77ec295f2bb416ada3d7e69f147367776580044fdc3dc1b065` |
| Owner comparison output | `f1ac7c11b6b33c109353e8a6fa8fcf898355788249ba8cc697ed0600c4893d24` |

## 3. Objectives and proof

1. **Correct the verified missing guard.** Add GEN/USD to the existing list with the dated sources in `shared/asset-classes.ts`. PASS: with the registry fixture, bare `GEN/USD@kraken` resolves as crypto with the collision warning, and both equity routes still resolve as xStock. Preserve USD/EUR class handling, IR, CVX and BDX controls. Test in `server/tests/unit/b79-0f-asset-class-collisions.test.ts`; the existing cases must pass on the pushed candidate.
2. **Remove only verified departures.** Seek Coltrane's ruling on the six listed candidates and the needed independent registry witness. PASS for a removal: both the fresh authorized registry proof and the verification fixture establish the corresponding equity base is absent, the crypto remains listed, and the resolver returns crypto for the bare spot pair and preserves explicit equity context. Keep any disputed entry if the proof is unavailable or changed. Reopening or reintroducing a base invalidates that removal. If all six pass, the list becomes 14 USD and 13 EUR. The narrow GEN addition can be reviewed separately if the removals need more evidence.
3. **Close and renew the recurring carrier.** After the verified maintenance disposition, resolve the exact Jan 1 row with evidence as `codex-c`, then re-arm one Apr 1, 2027 14:00 UTC successor under the same dedupe key. PASS: terminal January readback and exactly one scheduled successor with the intended key and UTC. The current tool dedupes against active rows, so check the successor rather than assuming an add created one. Leave the January row active and unacknowledged while follow-through is open.

## 4. Review boundary

Requested ruling: confirm the governing registry population, GEN/USD addition, three per-quote departure candidates and what corroboration they need, the IR cancel-only treatment, test contract and renewal sequence. This is the existing P9 maintenance scope only. The scope commit carries no code. Follow the normal implementation and review steps after scope approval. Any staging evidence or release uses existing protections and clearance. No new hold or release slot is requested. Keep KD-183 Jan 2 14:07 UTC and the Jan 4 fallback, the KD-262 reopen, #707 and row 124b returns.
