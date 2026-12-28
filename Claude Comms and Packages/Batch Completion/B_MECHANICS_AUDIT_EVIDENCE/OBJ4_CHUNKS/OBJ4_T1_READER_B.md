# OBJ-4 chunk T1 — reader B

Pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded (HEAD matched, porcelain empty). Code read by grep and file reads only.
Abbreviations: AD = server/asset_classes/xstock_spot/active-dispatch.ts; AG = server/asset_classes/xstock_spot/availability-aggregator.ts; C = server/services/xstock-ohlc-cache.ts; PW = scripts/b-new-34b-prewarm-snapshot.ts.

## Shared chains
- **A-hot** (no entry point): AG internal -> AG:435 `return` (aggregateAvailableXstockOHLC) -> C:410 `await` (getAvailabilityDataBatch) -> C:439 `await` (getAvailabilityData) -> (iii) UNREACHED-ASSERTED: `getAvailabilityData\b`, `getAvailabilityDataBatch` over server, shared, scripts (only server/tests otherwise). No catch on the way.
- **A-pre**: AG internal -> AG:435 `return` -> C:456 `await` (prewarmAvailabilitySnapshot) -> PW:484 `await` (bound at PW:443-444) inside try PW:466 -> catch PW:495-499: `symbolErrors++`, `console.warn`, loop continues. In runAvailabilityPrewarm, which has no non-test caller (`runAvailabilityPrewarm` over server, shared, scripts: definition and tests only).
- **A-dry**: AG internal -> AG:455 `return` (previewAvailableXstockOHLC) -> PW:469 `await` (dynamic import PW:438-439) inside same try -> catch PW:495 (same as A-pre; same caller caveat). Preview returns at AG:295.
- **M** (manifest): persistSettledXstockWindowManifest AG:515 -> AG:646 `await` (buildEligibleXstockWindowEvidence) -> (iii) UNREACHED-ASSERTED: `buildEligibleXstockWindowEvidence`, `persistSettledXstockWindowManifest` over server, shared, scripts (otherwise server/tests only).

Tests listed, not walked: server/tests/unit/b-xstock-bar-availability-{aggregate,cache,prewarm}.test.ts, b-xstock-snapshot-retention.test.ts, server/tests/integration/b-xstock-bar-availability-revision.test.ts, and for U1 p19-b4a-c2-xstock-dispatch / p19-b4a-c3-gate-watchdog / p19-b6-5a-per-class-active-gate tests.

## Table

| id | path:line | function | throw (quoted) + guard | kind | paths | verdict | absorber kinds |
|---|---|---|---|---|---|---|---|
| U1 | AD:234 | dispatchXstockActiveSignal | `throw new Error(\`predictiveConfidence … out of [0,1] …\`)` if `!(c >= 0 && c <= 1)` | CONTRACT (out of range) | own try AD:171 -> catch AD:298-302: `_dispatchErrors++`, `console.error` CRITICAL, no rethrow. Only non-test caller server/asset_classes/xstock_spot/eval-cycle.ts:1444 (`void`; nothing escapes to it) | ABSORBED | in-app |
| U3 | AG:123 | resultRows | `throw new Error('… unexpected aggregate database result shape')` if result not array and `.rows` not array | CONTRACT (unsupported shape) | via AG:267 (both modes): A-hot, A-pre, A-dry. Via AG:309, AG:375 (non-preview): A-hot, A-pre. Via AG:575, AG:589: M (unreached) | ABSORBED (A-hot and M branches unreached) | script (PW:495) |
| U4 | AG:135 | iso | `throw new Error(\`… invalid database timestamp …\`)` if parsed time not finite | CONTRACT (invalid DB value) | AG:324, 341, 359, 397, all after the preview return: A-hot, A-pre | ABSORBED (A-hot unreached) | script |
| U5 | AG:142 | validateInterval | `throw new Error(\`… interval … is unsupported …\`)` if not 15 or 60 | CONTRACT (unsupported) | AG:163: A-hot, A-pre, A-dry | ABSORBED (A-hot unreached) | script |
| U6 | AG:165 | aggregateAvailableXstockOHLCInternal | `throw … invalid aggregate lookback` if not finite or <= 0 | CONTRACT (out of range) | A-hot, A-pre, A-dry | ABSORBED (A-hot unreached) | script |
| U7 | AG:168 | same | `throw … invalid requested cutoff` if cutoff given and not finite | CONTRACT (invalid input) | A-hot, A-pre, A-dry (none of these callers passes a cutoff) | ABSORBED (A-hot unreached) | script |
| U8 | AG:311 | same (tx callback) | `throw … expected one read observation, received …` if length != 1; non-preview | CONTRACT (invariant) | tx AG:179 rejects: A-hot, A-pre | ABSORBED (A-hot unreached) | script |
| U9 | AG:377 | same (tx callback) | `throw … aggregate revision exact-set mismatch …` if recorded != drafts | CONTRACT (invariant) | A-hot, A-pre | ABSORBED (A-hot unreached) | script |
| U10 | AG:384 | same (tx callback) | `throw … duplicate aggregate client key …` if key already mapped | CONTRACT (invariant) | A-hot, A-pre | ABSORBED (A-hot unreached) | script |
| U11 | AG:503 | assertEligibleXstockAggregate | `throw … ineligible xStock aggregate … state=…` if state not eligible_certified or any provenance/number check fails | CONTRACT (fail-closed) | (a) C:618 in writeBackAvailabilitySnapshot (bars pre-filtered to eligible_certified, C:617) -> C:423 `void …catch` C:423-428: `console.warn`; chain above is getAvailabilityDataBatch -> C:439 -> no caller. (b) C:618 -> C:459 `await` prewarmAvailabilitySnapshot -> PW:484 -> catch PW:495 count/warn. (c) AG:522, AG:530 -> M (unreached). (d) AG:633 buildEligibleXstockWindowEvidence -> unreached | ABSORBED (both catch chains have no production entry above them; c, d unreached) | in-app (C:423), script (PW:495) |
| U12 | AG:519 | persistSettledXstockWindowManifest | `throw … cannot manifest an empty xStock window` if `bars.length === 0` | CONTRACT (absent input) | M | UNREACHED-ASSERTED | none |
| U13 | AG:532 | same | `throw … manifest window is not strictly ordered` | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U14 | AG:535 | same | `throw … mixes symbols or intervals` | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U15 | AG:538 | same | `throw … mixes primary identities` | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U16 | AG:541 | same | `throw … contains duplicate buckets` if timestamp seen | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U17 | AG:577 | same (tx callback AG:568) | `throw … expected one manifest identity, received …` if length != 1 or no id | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U18 | AG:591 | same (tx callback) | `throw … expected one manifest read observation …` if length != 1 | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U19 | AG:597 | same (tx callback) | `throw … manifest read crossed primary identities` if identity differs | CONTRACT (invariant) | M | UNREACHED-ASSERTED | none |
| U20 | AG:628 | buildEligibleXstockWindowEvidence | `throw … exact decision window requires settled and forming bars` if `bars.length < 2` | CONTRACT (absent input) | (iii) `buildEligibleXstockWindowEvidence` over server, shared, scripts: definition and tests only | UNREACHED-ASSERTED | none |

## Cannot see
- U3-U11: whether an operator or a tool outside server/, shared/, scripts/ invokes runAvailabilityPrewarm or getAvailabilityData. The "script" absorber rests on a function with no non-test caller in those folders, so no production run reaching these catches was found. The CLI main() calls runPrewarm (PW:570), not runAvailabilityPrewarm.
- U3-U11: the verdict rule does not say how to count a branch that ends at no reference. I counted ABSORBED on the branches that reach a catch and named the unreached ones.
- U12-U20: computed-name or reflective access would not show to grep; no `import *` or `export *` of the aggregator was found.

## Diff against reader A

Kinds, call paths and throw lines match on all 19 ids. The only difference is how U3-U11 are labelled: whether a catch inside a function that only tests call (PW:495 in runAvailabilityPrewarm; C:423 under getAvailabilityData) counts as an absorber. Both readers found the same facts. The brief's step 3 (the walk ends at a catch) supports my reading if applied literally; its "UNREACHED-ASSERTED: no non-test caller at all" supports reader A's if callers are followed past the catch. No code line decides it; the session needs to fix the convention.

| id | AGREE / DIFFER | if DIFFER |
|---|---|---|
| U1 | AGREE | |
| U3 | DIFFER | Verdict: A UNREACHED-ASSERTED, no production absorber; B ABSORBED, script (PW:495). Same paths. Decided by convention; facts at PW:397 (only tests call it) and PW:495 |
| U4 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U5 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U6 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U7 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U8 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U9 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U10 | DIFFER | Same as U3 (A UNREACHED-ASSERTED / none; B ABSORBED / script) |
| U11 | DIFFER | A UNREACHED-ASSERTED, no production absorber; B ABSORBED, in-app (C:423) and script (PW:495). Same paths (C:618 -> C:423 and C:459; AG:522/530/633 unreached). Decided by the same convention: C:432 and PW:397 have no non-test caller |
| U12 | AGREE | |
| U13 | AGREE | |
| U14 | AGREE | |
| U15 | AGREE | |
| U16 | AGREE | |
| U17 | AGREE | |
| U18 | AGREE | |
| U19 | AGREE | |
| U20 | AGREE | |
