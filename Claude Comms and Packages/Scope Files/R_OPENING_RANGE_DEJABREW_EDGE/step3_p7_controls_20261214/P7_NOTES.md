# R-OPENING-RANGE-DEJABREW-EDGE — plan-P7 controls: design notes r1 (for Langston, before any control is run)

Row 19c (KD-237), STEP 3 of 11. Plan row P7 (pre-audit line 300): *"Run the controls; a failed positive control stops
the read-out until explained."* The controls are frozen in pre-audit Part 2 (line 244). This note says how each will be
run, names one gap that stops two of them as planned, and asks six rulings. **No control has been run and no new
outcome has been read.** Label throughout: exploratory (KD-216).

Inputs at the ref: `step3_p6b_pricing_20261214/p6b_trades.csv` (`fd7c40613`, the priced discovery trades),
`step3_p2_20261213/rerun2_trades.csv` (the 19a bar re-run, 2,391 rows), `p6b_price.py` `walk19a` (lines 195–262),
staging `/home/deploy/ic19c_keep/quotes_merged.csv.gz` (P6 merged quotes).

---

## 0. Population reconciled (1,001 vs 989)

Counted from `rerun2_trades.csv`, dates ≤ 2026-12-02 (`p7_population.py <scope-folder>`, local, status/side/basis only):
1,001 discovery longs; 12 carry bar basis `unverified-legacy` or `gate-deployed-unrecorded` and are the ones P4's
`p4_window.py` drops (its line `if r['side'] != '1' or r['basis'] in EX or r['date'] == '2026-12-03'`) ⇒ **989**, the
frozen population. P7 uses the same filter for every rule, placebo and control row. *(Bar basis is a different thing
from the quote object's completeness basis — P4's "540/989 from an unverified-legacy object" is the latter.)*

## 1. ⛔ THE GAP — the quotes needed for two of the four controls were never pulled

P4 rehydrated quotes **"for signal mornings only"** (plan row P4, as approved) and cut each key to
[signal − 2 min, signal + 100 min] captured (`p4_window.py:1-4`). Measured on the merged file
(`/home/deploy/ic19c_keep/quotes_merged.csv.gz`, every row, staging, content time = captured − class offset, xStock perp
at the class −10 s; script `p7_qreach.py`, run as deploy on staging; **NOT RE-READ** by a fresh reader — re-derive with it):

| group | no-break mornings (discovery, before the basis filter) | with ANY quote in open+15…+99 | product-days | any quote in open+75…+149 | every minute open+75…+149 |
|---|---|---|---|---|---|
| crypto perp | 12 | **0** | 129 | 46 | 4 |
| crypto spot | 22 | **0** | 282 | 128 | 2 |
| xStock perp | 189 | **0** | 900 | 370 | 21 |
| xStock spot | 144 | **0** | 999 | 444 | 0 |

(product-days = rows with status event / no_event / data_gap_after_event; the "any quote" column is not a coverage
claim — those quotes are the tails of the rule trades' own windows.) **So:** the timing-matched control has no quote on
any of its mornings, and the placebo (range one hour later) has almost none in its window. Both are defined at rung 2
(H is "per filled trade at rung 2"), so neither can be run as frozen from what we hold.

The positive controls are unaffected: the look-ahead entry sits one minute before the honest entry, inside the P4 window,
and the planted edge is arithmetic on `p6b_trades.csv`.

**Disposition (§9.4): 1 — folded into P7.** P7 depends on it. Proposed as **P7a**, a second rehydration with P4's exact
instrument (`p4_job.sh`: checksum, manifest rows = lines read, per-object filter and stream exit codes, NO-WINDOW-ROWS
vs INSTRUMENT-FAILED, uncovered counted never dropped), widened in two ways only:
- **keys:** every discovery product-day in the 989 population's products, event or not (363 no-break mornings after the
  basis filter; 293 of them fall inside an object P4 already restored, 70 on 44 table-days that P4 never needed);
- **window:** captured [open − 2 min, open + 185 min] — covers the control (content open+15…+89) and the placebo
  (content open+60…+149), with xStock spot captured up to ~31 min after content under the P5 availability variant
  (149 + 31 = 180) and perps captured up to 50 s before content.
P4's run was 213 objects, 40.1 GB compressed, 16:08→18:46Z with restarts; P7a is the same objects plus at most 44, so
expect roughly 3 h of staging time (estimate from P4's wall clock, not measured) at `nice 19 / ionice 3`, no table written, each object deleted after its filter.

## 2. The four controls — how each runs

All four reuse `walk19a`'s rules unchanged (open 13:30Z before 2026-11-01, 14:30Z after; entry = open of bar after the
signal; A exit = close of entry+9; B stop = range low, target = entry + risk, walk to open+89, both-hit = stop) and P6's
rung-2 fill rule unchanged (ask in, bid out, first quote ≤ 10 s after the decision instant, uncovered otherwise,
per-symbol xStock perp offsets primary, class −10 s arm shown never pooled). Discovery only; no holdout row is read.
Resampling as frozen: trading morning, 5-morning blocks, 10,000 draws, one fixed seed recorded in the receipt.

**(1) Planted look-ahead** — the same long, entered at the **signal bar's own close** instead of the next bar's open.
Rung 1 on bars and rung 2 on quotes (decision instant = the signal bar's label time; for xStock spot that is the
19a-comparable instant, i.e. without the availability lag). Reported beside the honest rule per group.

**(2) Planted edge** — +0.10% added to every rule-A exit on **one product, named now: PF_QQQXUSD** (tied largest discovery
long count with SPY/USD, 79 each; the perp is chosen because xStock spot carries two decision-instant variants, which
would split the check). Run with the **same bootstrap seed** as the unplanted run.

**(3) Perp offset-0 alignment** — passed at A-5; cited, not re-run.

**(4a) Timing-matched control** — for each rule long (product p, entry offset m minutes from the open): every no-break
discovery morning of p, a long entered at the open of bar m, same A and B rules (B's stop = that morning's range low,
which is below the entry by construction). The control is matched to the rule on the **cell (p, m)**, never on the
morning: a control entry is on a no-break morning of p, so it is never on the rule's own morning. Incremental =
Σ over cells of w_c × (rule mean − control mean), w_c = the rule's filled-trade share in cell c (§9.1, 4a). **4a is
not paired**: the shared draws give a common calendar and blocks, not a pairing. Counts after the basis filter (`p7_counts.py <scope-folder>`; no-break mornings / distinct entry offsets, offsets taken per product):
crypto perp 8 / 24, crypto spot 22 / 28, xStock perp 189 / 45, xStock spot 144 / 44 ⇒ **9,520** candidate control
entries (Σ over products of that product's offsets × its no-break mornings: cp 123, cs 469, xp 5,103, xs 3,825) before
rung-2 coverage. *(An earlier working count of 9,616 used the 1,001 population; the 96 extra were all crypto perp.)*
Crypto perp has 3 (PF_XBTUSD) and 5 (PF_ETHUSD) no-break mornings: **thin; n stated beside every crypto perp figure**
(carry (d)).

**(4b) Placebo** — the same rule with the range built from open+60…+74, the break looked for in open+75…+119, A exit
entry+9, B walk to open+149. Bar reach (all 90 bars open+60…+149 present): xStock perp 798/978, xStock spot 853/1,077,
crypto spot 246/313, crypto perp 86/166 product-days; a day without them is a data gap, as in the honest rule.

## 3. Pass and fail, written now

| control | PASS | FAIL ⇒ |
|---|---|---|
| (1) look-ahead | look-ahead minus honest, rung 1 and rung 2, has a block-bootstrap lower bound > 0 in at least the group(s) D3 names | read-out stops until explained |
| (2) planted edge | on PF_QQQXUSD every reported A estimate and bound moves by **+0.10% ± 1e-9**, and on **every other product by 0 ± 1e-9** (same seed) | read-out stops until explained |
| (4a) timing control | the control arm's rung-2 absolute, **weighted to the rule's cell composition** (§9.1, 4a), has upper bound **< H** in every pooled group (D4); a bound touching or spanning H is UNINFORMATIVE, not PASS; a group failing the floor or the feasibility read is UNGRADEABLE with its n, not PASS. The unweighted control mean is printed beside it, ungraded | lower bound **> H** (DRIFT): the rule's absolute result is reported as explained by drift at that clock time, and only the incremental result is read |
| (4b) placebo | it does **not** meet the rung-2 effect condition (absolute lower bound > 0 **and** incremental lower bound > H against its own cell-weighted comparator: cells from the placebo's own entry offsets, controls on placebo no-break mornings, weights from the placebo's own rule side) in any pooled group. PASS needs absolute upper bound ≤ 0 or incremental upper bound < H, and names the leg that carried it; anything between is UNINFORMATIVE | the read-out says the effect is not specific to the opening range |

## 4. Rulings asked (one each)

- **D1. P7a** — approve the second rehydration as in §1 (keys, window, instrument unchanged)?
- **D2. Holdout quotes** — the holdout's own control and placebo mornings (Dec 7–11) will need the same quotes at P9.
  Pull them in P7a into a **separate sealed file** (sha in the receipt, not opened until P9), or pull at P9? Pulling a
  quote is not reading a return; Dec 7 leaves the hot table about Dec 15 and would then need a warm restore.
- **D3. Look-ahead pass** — the frozen wording says only "must show a gain the honest rule does not". On a one-minute
  bar the signal bar's close and the next bar's open are normally a tick or two apart on every group, so the frozen plant
  may show almost nothing anywhere — a control too weak to fail informatively. *(Expectation, NOT MEASURED; P7b reports
  the per-group mean gap close(signal) → open(signal+1) first.)* Proposal: keep (1) as frozen and report it, and grade a
  **supplementary plant that knows the break before it happens — enter at the signal bar's OPEN** — on every pooled
  group. Agree, or another plant?
- **D4. Timing-control fail** — is §3's "absolute lower bound ≤ H" the right reading of "must not show the effect" for
  a control that is a generic long?
- **D5. "Unusually active"** — none of the 19a bar files carries volume (columns of `rerun2_trades.csv` and the staging
  bar inputs checked); the four bar tables do (`volume` in `ohlcColumns`, `shared/schema.ts` at the ref). Needed for
  scope §5 item 3 and for Part 2's "share of control mornings it fires on". Pull the opening 15 bars' volume in P7a from
  the same sources 19a used (#1030 noted for perps), or leave it to P8? (I lean P7a: one restore, not two.)
- **D6. Planted product** — PF_QQQXUSD as named in §2(2)?

## 5. Carries from the P6 PROCEED (`1581871721328156744`), restated

(a) C-6's zero is bounded to 3,227 reachable walk bars — never "availability does not change outcomes". (b) The 1.0 bps
residual gate binds nothing today; its zero is not proof. (c) The 7 displaced legs are a nonzero positive control and are
said so wherever returns are narrated. (d) Crypto perp: 10.154 s cadence against a 10 s window, n = 46 — never pooled with
xStock spot, n beside every figure. (e) Perp rung 3 stays PROVISIONAL until Kraken's futures fee schedule is re-read
with URL and date.

## 6. After the rulings

P7a job and receipt (instrument table per object) → P7b script (`p7_controls.py`, reusing `walk19a` and P6's fill code
by import, not copy) → staging run under `/home/deploy/ic19c_p7/` → receipt with the §3 table filled → Langston.
Then P11 → P8 → P10 → P9 → P12 → P13.

## 7. Dec 17 design ruling and offline P7a preparation

Coltrane ruled at 13:48:07 UTC on request `1583117561954828401`, graded at `0b11dc1b58aac259d8dec76f058ab4a0d2a8c28f` (CI `49206191816`, four successful jobs). P7a may prepare all discovery keys using the P4 archive integrity checks and the widened capture interval. Dec 7–11 quotes are acquired at P9, including from warm storage where hot retention has elapsed. Dec 4 stays separate. P7b requires 19c-AMD-6 in the pre-audit and a smoke test proving that the reused pricing helpers can be imported without running the CLI. The arithmetic plant adds exactly `0.001` to each eligible `PF_QQQXUSD` rule A return and uses the same resampling draws as the unplanted calculation. Require the registered shift for the target product and zero shift for every other product. Keep the approved volume read in P7a, including up to 20 strictly earlier eligible sessions per product for the frozen 80th percentile, missing-history counts, and the `#1030` perp caveat.

`p7a_discovery_keys.py` reads `step3_p2_20261213/rerun2_trades.csv` and builds source-independent keys for the 18 products with a frozen discovery long. It retains the original event, no-event, and gap statuses, since a gap at the honest open does not decide availability at the shifted placebo open. A key requests a capture window but carries no assumption about quote or bar coverage. The offline census is 2,333 unique product-days through Dec 2, including 363 no-event product-days.

Recomputed §2 placebo reach on these exact keys with the six SHA-256-matched P6b input bar files and the P6b exchange filter. Counted distinct minute labels only, with no price or return calculation. This is coverage of the retained P6b inputs (NOT RE-READ). A partial or empty window may require a separate bar acquisition before it can be graded.

| Group | Frozen keys | Full 90 shifted bars | Partial | No bars | Full-window positive control |
|---|---:|---:|---:|---:|---|
| Crypto perp | 108 | 64 | 44 | 0 | PF_ETHUSD, Sep 17 |
| Crypto spot | 298 | 239 | 49 | 10 | BTC/USD, May 1 |
| xStock perp | 906 | 774 | 132 | 0 | PF_AAPLXUSD, Apr 29 |
| xStock spot | 1,021 | 853 | 168 | 0 | AAPL/USD, May 1 |

SPY/USD on Nov 30 had 90 observed bar labels at the honest open and 30 in the shifted window. Preserve the shifted gap rather than equating it with a no-break observation.

The P6 archive filter and P6 hot query generator both accept per-key bounds. A local fixture used a retained discovery archive row captured Nov 2 at `16:00:00.733Z`. The old P4 filter dropped it and the reused P6 archive filter with the new key retained it. The generated hot predicate also selected it on a local fixture. Both widened paths excluded rows one second outside the bounds, and the hot predicate excluded a different symbol. These are selection checks. A PostgreSQL readback and manifest/source reconciliation are still due. The nominal capture envelope for the registered ten-second windows runs from open−50 seconds to open+182 minutes 36 seconds using the latest placebo decision at open+150 minutes, the 1,046-second AMD-4 bound, the +900-second spot capture offset and ten seconds to fill. Check actual measured decision instants per key before pricing. A fill window outside the capture remains an extraction gap.

The retained P6 quote stream provides a direct coverage control. A read of the SHA-256-matched merged file checked all 2,320,283 rows against the frozen rerun2 keys. There were 0/363 eligible no-event keys in it. By group the counts were 0/8 crypto perp, 0/22 crypto spot, 0/189 xStock perp and 0/144 xStock spot. This is a statement about this FILE, not about whether the quotes exist: the merged file is cut to signal mornings, [signal-2 min, signal+100 min] (`step3_p4_20261213/p4_window.py:1-4`), so a no-event morning has no key in it by construction, and any wider window read off this object (a whole UTC day included) adds nothing. Whether the quotes exist in the hot or warm table is what P7a measures. The zero is controlled: the same instrument (`p7_qreach.py`) returns 46 / 128 / 370 / 444 product-days with a quote in open+75...+149, so it can return a positive (Langston 1585561471398584392). The same read found 988/989 frozen signal keys, with `PF_AAPLXUSD` on Apr 30 the known missing signal key. These counts establish what was retained in P6. The archive and hot metadata reads below will determine candidate routes for P7a.

Coltrane requested changes at 14:22:05 UTC on `6be6b93bd37c2a739863fb469cb29857baacb737`. Run the following two SELECTs together as one `dt-sql` input, with repeatable-read, read-only transaction control and UTC formatting. Accept neither result unless `dt-sql` exits successfully and both result sets parse with the expected columns. Discard partial output on any failure. A failed input is a failed read, a completed snapshot can yield an unresolved route, and a later successful exact market-row read can yield zero rows. The revision awaits exact review and a cleared read window.

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL TIME ZONE 'UTC';

SELECT m.source_table, m.partition_label, m.tier, m.state, m.min_ts, m.max_ts,
       m.row_count AS manifest_row_count, m.bytes_compressed, m.completeness_basis,
       m.checksum, m.verification_method,
       CASE WHEN m.tier = 'cold' THEN NULLIF(m.provider_file_id, '') IS NOT NULL END
           AS cold_version_bound,
       e.source_row_count, e.exported_row_count, e.downloaded_row_count,
       (e.source_table, e.partition_label, e.tier) =
           (m.source_table, m.partition_label, m.tier) AS evidence_identity_matches,
       e.object_checksum = m.checksum AS evidence_checksum_matches
FROM public.data_archive_manifest AS m
LEFT JOIN public.data_archive_exact_evidence AS e ON e.manifest_id = m.id
WHERE m.source_table IN (
    'crypto_perp_ticker_snap',
    'crypto_spot_ticker_snap',
    'xstock_perp_ticker_snap',
    'xstock_spot_ticker_snap'
)
  AND m.state IN ('verified', 'active', 'migrating', 'migrated')
  AND m.min_ts < TIMESTAMPTZ '2026-12-03 00:00:00+00'
  AND m.max_ts >= TIMESTAMPTZ '2026-04-29 00:00:00+00'
ORDER BY m.source_table, m.min_ts, m.partition_label, m.tier;

WITH RECURSIVE wanted(source_table) AS (
    VALUES ('crypto_perp_ticker_snap'), ('crypto_spot_ticker_snap'),
           ('xstock_perp_ticker_snap'), ('xstock_spot_ticker_snap')
), roots AS (
    SELECT w.source_table, root.oid, pt.partdefid,
           pt.partstrat = 'r' AND pt.partnatts = 1
               AND a.atttypid = 'pg_catalog.timestamptz'::regtype
               AND a.attname = 'captured_at' AS captured_at_range
    FROM wanted AS w
    JOIN pg_catalog.pg_namespace AS ns ON ns.nspname = 'public'
    LEFT JOIN pg_catalog.pg_class AS root
        ON root.relnamespace = ns.oid AND root.relname = w.source_table
    LEFT JOIN pg_catalog.pg_partitioned_table AS pt ON pt.partrelid = root.oid
    LEFT JOIN pg_catalog.pg_attribute AS a
        ON a.attrelid = root.oid AND a.attnum = pt.partattrs[0] AND NOT a.attisdropped
), tree(source_table, oid, depth, detach_pending, under_default) AS (
    SELECT r.source_table, i.inhrelid, 1, i.inhdetachpending, i.inhrelid = r.partdefid
    FROM roots AS r
    JOIN pg_catalog.pg_inherits AS i ON i.inhparent = r.oid
    JOIN pg_catalog.pg_class AS c ON c.oid = i.inhrelid AND c.relispartition
    UNION ALL
    SELECT t.source_table, i.inhrelid, t.depth + 1,
           t.detach_pending OR i.inhdetachpending,
           t.under_default OR i.inhrelid = pt.partdefid
    FROM tree AS t
    JOIN pg_catalog.pg_partitioned_table AS pt ON pt.partrelid = t.oid
    JOIN pg_catalog.pg_inherits AS i ON i.inhparent = t.oid
    JOIN pg_catalog.pg_class AS c ON c.oid = i.inhrelid AND c.relispartition
)
SELECT r.source_table, r.oid IS NOT NULL AS root_exists,
       COALESCE(r.captured_at_range, false) AS captured_at_range,
       ns.nspname AS leaf_schema, c.relname AS leaf_name,
       CASE WHEN c.oid IS NOT NULL THEN pg_catalog.format('%I.%I', ns.nspname, c.relname) END
           AS qualified_leaf,
       t.depth, t.detach_pending, t.under_default, c.relkind AS leaf_kind,
       pg_catalog.pg_get_expr(c.relpartbound, c.oid) AS partition_bound
FROM roots AS r
LEFT JOIN tree AS t ON t.source_table = r.source_table
    AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_partitioned_table AS pt WHERE pt.partrelid = t.oid)
LEFT JOIN pg_catalog.pg_class AS c ON c.oid = t.oid
LEFT JOIN pg_catalog.pg_namespace AS ns ON ns.oid = c.relnamespace
ORDER BY r.source_table, ns.nspname, c.relname;

COMMIT;
```

Keep both archive tiers in the receipt. Exclude warm `migrating` and `migrated` rows as restore candidates, following the B75 chooser. A verified or active cold sibling can be a candidate, but an unbound cold version stays unresolved until there is separately verified custody. Exact-evidence identity, matching checksum and equality of source/export/download/manifest counts are required to label a copy source-count-matched. Keep absent exact proof as unverified, and flag conflicting proof or conflicting copies rather than choosing a tier. Where eligible copies agree in bounds, checksum, count and compressed bytes, use the existing warm preference. Count selected bytes once per resolved `(source_table, partition_label)`, even if more than one frozen key uses it. No storage locator or provider ID is returned.

Require exactly the four named roots and their `captured_at` range-key checks before accepting the catalog census. Only schema-qualified, attached, ordinary leaves with a direct, finite, unambiguous UTC range can be matched from this catalog output. Preserve default, non-range, nested or pending-detach entries as unresolved, including a root with no supported leaves. Parse leaf bounds as `[from,to)` and intersect with each frozen key's exact inclusive `[capture_lo,capture_hi]`. Intersect archive `[min_ts,max_ts]` the same way, respecting its inclusive upper bound. An overlap proposes a route and records its covered subinterval. Retain archive/hot overlaps and uncovered sections for reconciliation and keep Dec 4 and Dec 7–11 out of this acquisition. Before extraction, repeat the selected route checks against current attachment, bounds, lifecycle and evidence. A subsequent exact product-and-window read and object integrity checks establish coverage. This window would authorize only the two metadata reads.

Offline execution of the pinned SQL in an isolated PostgreSQL fixture (PGlite 0.6.3) returned both expected result sets. Four in-scope manifest rows survived six seeded rows. The migrated warm and active cold pair stayed visible, the cold binding was a boolean, and the fixture distinguished missing proof, matching counts and checksum, and a mismatched count and checksum. The four named roots included a missing root and an empty range root. The five seeded leaves covered a qualified direct range, default, list, nested and pending-detach case. An inserted write was denied by the read-only transaction and a broken second SELECT failed the input. This proves SQL behavior on the fixture. The staging catalog and grants, archive contents and per-key route assignments are still unverified.

## 8. Dec 24 P7b import refactor (offline, no data, nothing run on staging)

19c-AMD-6 requires a smoke test proving the reused pricing helpers import without running the CLI. At the receipt blob
(`p6b_price.py` git blob `78d23005d653286dbedf4ca5179ba71b7517cf4c`, the `script` line of `P6B_RECEIPT.md`) the argument
parser and the whole run sat at module level, so an import exited 2.

The refactor is mechanical. The 35 statements before the pipeline are unchanged. The 12 functions the pipeline defined
(`keyset`, `walk19a`, `read_rows`, `interval`, `band_of`, `lookup`, `in_p4`, `p4_rule`, `asof`, `final_rev`,
`avail_walk`, `make_row`) move to module level unchanged. The remaining 170 pipeline statements form `main(argv=None)`
in their original order. `global` names every name they bind, so each helper reads the same module globals as before.
The one edit is `ap.parse_args()` -> `ap.parse_args(argv)`, and the file ends with the `__main__` guard.

- `p7b_prove_equiv.py <old> <new>` checks this against both syntax trees (comments and layout ignored), in five parts,
  and prints EQUIVALENT. Run against the receipt blob read with `git show`, it exits 0.
- `test_p7b_import_smoke.py` checks four things: the import exits 0, prints nothing and writes nothing; `walk19a` is
  correct on a synthetic morning (event, entry at the next bar's open, rule A exit at the 10th bar's close, rule B target
  and stop, the data-gap refusal); the command line still refuses without arguments; and a positive control, where a copy
  with the guard removed exits 2 on import. Against the receipt blob, the same test fails.
- `mutate_p7b.py --old <receipt blob>`: 8 mutants (the guard removed, a helper changed (caught by both the proof and the
  smoke test), a name dropped from `global`, a pipeline statement changed, a fixed argv, a statement after the guard, a
  constant before the pipeline) must each fail by exit code with the expected line. All 8 are killed, and the unmutated
  control passes. It is registered in the mutation-anchor manifest as #56.

**What this does not establish.** The P6b outputs were not re-produced. Equivalence is structural, not a re-run, and
the receipt stays pinned to the old blob. A P7b run on staging would print the new blob, and this section and the proof
are what link it to the receipt. Re-running P6b on staging to show byte-identical output needs a slot, and is not
claimed here. `p7_controls.py` itself is not written yet. It reuses `walk19a` and the leg lookup by import.

## 9. P7b resampling: the choices the freeze leaves open (proposal r1, Dec 24, for Langston before `p7_controls.py`)

The freeze fixes the unit (trading morning), blocks of 5 consecutive mornings, 10,000 draws and one recorded seed
(Part 2 `:221`). The search cells' bound is fixed too: one-sided 95%, Bonferroni-adjusted per claim (`:235`). It does
not fix the five choices below, and each of them can move a control between PASS and FAIL. No code depends on them yet.
Searches: `git grep` over `*.py`, `*.mjs` and `*.ts` finds no 5-morning block bootstrap in the repo.
`scripts/analysis/paper_standard/bootstrap.py` resamples whole sessions with BCa for a different study and is not reused.

| # | choice | proposal | why |
|---|---|---|---|
| R1 | block scheme | **moving blocks**. The calendar is the sorted list of distinct trading mornings in the group being graded, n of them. Each draw takes ceil(n/5) block starts uniformly from the n-4 overlapping blocks and truncates the concatenation to n mornings. With n < 10 the group is **ungradeable**: it is reported with its n and passes nothing. | Overlapping blocks keep every within-week dependence pattern. Non-overlapping blocks would drop the tail morning(s) when n is not a multiple of 5. The n < 10 floor gives at least two blocks. |
| R2 | statistic per draw | **mean per filled trade**: the sum of the drawn mornings' trade returns divided by their trade count. A morning drawn twice counts twice. For a paired comparison (D3), the per-opportunity difference is the trade. For 4a the unit is the cell (product, entry offset), not the morning: §9.1, 4a estimand. | H is defined per filled trade (`:225`). |
| R3 | bound | **one-sided 95% percentile**: the lower bound is the 5th percentile of the 10,000 draw statistics (type-7 interpolation), and the upper bound the 95th. Controls are **not** Bonferroni-adjusted; each control is one pre-registered test. | It matches the search cells' level without their search adjustment. BCa is skipped because the 4a ratio-of-means has no clean jackknife unit across arms. |
| R4 | shared draws (D4) | **one calendar per group** = the union of mornings over every arm graded together. Each draw is one list of morning indices, applied to every arm. A morning absent from an arm adds 0 to that arm's sum and its count. A draw in which an arm has no trade gives that arm no statistic: its bound is taken over the remaining draws, and the number of empty draws is printed beside it. The planted-edge run (2) reuses the unplanted run's index lists, not just the same seed. | D4 asks for "share the morning-block resampling draws across arms". Reusing the index lists makes the ±1e-9 check exact regardless of how many random numbers each arm consumes. |
| R5 | seed | **20261213** (the freeze date), one `random.Random(seed)` per group in the fixed order xStock perp, xStock spot, crypto spot, crypto perp. The seed, the order and the calendar length are printed in the receipt. | It is fixed before any control is priced. A group that becomes ungradeable does not shift the other groups' draws. |

**Planted edge (2), arithmetic stated:** every eligible PF_QQQXUSD rule A return gets exactly +0.001 at both rungs. With
R4's shared index lists, every reported A estimate and percentile bound for that product moves by +0.001 and every
other product by 0, both within 1e-9. The test fails on any other shift.

### 9.1 Langston's rulings on R1-R5 (1585508138625401027), now binding on P7b

All are disposition (1), folded into P7b; no new plan row, no Kyle slot. The table above is r1 as proposed; where it
and this list differ, this list governs.

- **R1 CHANGED: circular blocks.** Index mod n, n possible starts, so every morning lies in exactly 5 blocks. Moving
  blocks put the first and last four mornings in 1-4 blocks against 5 for the interior (8 mornings at every n; weights
  1,2,3,4,5,5,4,3,2,1 at n = 10). The rest of R1 stands: calendar = sorted distinct mornings, ceil(n/5) starts per
  draw, truncate to n. Receipt per group: n, block-start count, morning count before and on/after 2026-11-01.
- **Floor per arm (R1 x R4):** n >= 10 counts each arm's mornings carrying >= 1 FILLED trade, on that arm's own
  mornings, never the union calendar's length. For 4a, the rule arm and the control arm each need 10 of their own
  (they are on disjoint mornings by construction).
- **R2 AGREED:** the denominator is filled trades only; an uncovered rung-2 trade never enters as 0; covered and
  uncovered are printed per arm per group.
- **4a estimand (ruled 1585513414078373969, replacing the same-morning unit; MISTAKE: wrong-object, the control's
  defining predicate puts it on a different morning from every rule trade):** the matching key is the **cell
  c = (product, entry offset)**, never the morning.
  1. Point (undrawn calendar): Σ_c w_c × (rule mean_c − control mean_c), w_c = rule fills of c / all rule fills, from
     the rule side, fixed before any control is priced. In draw d the weights are the **drawn rule composition**
     (plug-in): w_c(d) = rule fills of c among the drawn mornings / all drawn rule fills; control cell means over the
     drawn mornings with multiplicity; a drawn control fill is required only for cells with w_c(d) > 0. (Frozen weights
     against a drawn rule mean leave a draw-varying composition term; frozen weights on both sides need a drawn rule
     fill in every cell, absent from about 37% of draws for a one-morning cell.)
  2. The 4a absolute is the control arm weighted the same way, Σ_c w_c × control mean_c, graded by D4; the unweighted
     control mean is printed beside it, ungraded (a wide gap is itself the diagnostic).
  3. A cell with rule fills and no covered control entry in the whole population is dropped from both sides and
     counted; weights are renormalised once, before the run. Printed: the dropped cells' share of rule fills, and the
     rule's absolute restricted to the matched cells beside the unrestricted one.
  4. Empty draws are all-or-nothing (no per-draw renormalisation over surviving cells) and feed the 5% rule.
  5. Receipt: matched-cell count, min / median / max control mornings per cell.
  6. **Feasibility, before pricing, from counts only:** the predicted empty-draw share is computed on the group's own
     draw lists from the cell counts (no return is read; it is exact for those lists, not the e^-k approximation). A
     share >= 5% makes the group UNGRADEABLE before the run, stated with its n. **No coarsening ladder is declared**, so a
     thin group is ungradeable. (Langston's expectation, not measured: crypto perp is where this bites.)
  7. Planted edge through 4a: the incremental moves by plant × Σ over the product's cells of w_c(d) in each draw, the
     point by plant × Σ of the product's w_c (stated before the run), lo/hi inside [m, M]; **the control side moves by
     exactly 0**, per draw and in every reported number, to 1e-9.
  8. 4a is NOT paired (see §2). D3 is paired and unaffected.
  9. The placebo's comparator is built the same way from its own cells, controls and rule side.
- **R3 AGREED, plus:** a negative control (4a, 4b) whose bound is too wide to have excluded H is **UNINFORMATIVE, not
  PASS**, with its width and n printed. The basic (reverse-percentile) bound is printed beside the percentile bound as
  an ungraded sensitivity; any PASS where the two disagree on sign is flagged. No Bonferroni: four controls raise the
  false-stop rate, which costs time, not credibility.
- **R4 CHANGED, empty draws:** with an empty-draw share < 5% the arm is graded, the share printed and the bound marked
  conditional; with a share >= 5% it is **ungradeable at that bound** (the 5th percentile would sit in the discarded
  region).
- **R5 CHANGED:** per-group generator `random.Random(f"{seed}:{group}")`, base seed 20261213. Print base seed, derived
  seed and calendar length per group, and the interpreter version.
- **Planted edge:** the product-level shift is +0.001 only because the index lists are shared and the plant changes
  no coverage. The graded quantity is the pooled group, where the shift is 0.001 x (PF_QQQXUSD rule-A fills / group
  rule-A fills). That prediction is computed and stated before the run and asserted to 1e-9, at rung 2 and rung 3
  (rung 3 moves identically only because fees apply to the same fills).
- **Citation corrected:** `:221` fixes unit, blocks and draws, not a seed. The one-recorded-seed obligation comes from
  §2 and the Dec 17 ruling's "same resampling draws".

### 9.2 Langston's rulings on the engine at `af206b081` (1585511673303801993), folded

He re-derived the suite on his side (14/14 reproduced; `af206b081` was off-branch, content re-hashed).

1. **Group plant, per draw: discharges "assert the group shift to 1e-9", with two conditions, both folded.**
   (a) The check now reaches the graded output. With m, M the least and greatest per-draw shift, every order statistic
   moves inside [m, M] and a type-7 quantile is a convex combination of two of them, so `lo` and `hi` are asserted inside
   [m, M]. The basic bounds are held to the IDENTITY of their construction against the measured point shift,
   d(basic_lo) = 2*d(point) - d(hi) and d(basic_hi) = 2*d(point) - d(lo), to 1e-9 (Langston 1585515865087017112: the
   earlier band [2*predicted - M, 2*predicted - m] admitted the swapped reflection, basic built off the wrong
   percentile, because d(lo) and d(hi) both lie in [m, M]; with the swap the R3 sensitivity could never flag a PASS).
   `bound_from_stats` now has a direct derivation test on ASYMMETRIC stats (test 6b; constant stats make the two
   reflections identical), and the 4a plant check carries the same identity on the incremental. The point is asserted
   against `predicted_group_shift` inside the check. (b) The receipt names the blind spot (`PLANT_GROUP_BLIND`): the check is
   invariant to a wrong shared filled-trade count, so it cannot evidence R2(a). The failing-draw figure is now the full
   count with the first five listed, not a cap.
2. **Placebo PASS leg: confirmed** (a conjunctive FAIL takes a disjunctive refutation; FAIL implies not-PASS, so order does
   not matter). The strict `ihi < H` is kept and its docstring says it is deliberate. `classify_placebo` now names the
   carrying disjunct (`absolute` / `incremental` / `both`) and carries both legs' numbers.
3. **His eight probes**, six of which survived at `af206b081`, are fenced: one-conjunct placebo cases both ways; incremental
   `hi` exactly H; a group draw whose emptiness changed; a thin-arm fixture (fills on 3 of 40 mornings, 45 of 2,000 real
   draws empty, independently counted, graded-conditional) that reaches the empty-draw path; product basic bounds checked;
   the failure count compared with an independent count. Mutants M15-M25, 25/25 killed.

4. **The 4a estimand** was ruled separately (1585513414078373969) and is written into §9.1 above. `incremental_table`
   is removed: the 4a path is new cell-keyed code (`cell_tables`, `match_cells`, `empty_mask`, `weighted_draws`,
   `grade_4a`, `check_plant_4a`); `arm_table` stays for the absolute and paired arms. Test section 4 is rewritten with a
   disjoint-arms fixture and a cross-product fixture as first-class cases. The old behaviour, pairing on the morning,
   is mutant M4 and is killed. Rule and control counts differ in every cell of both fixtures, so weighting by the
   control count is caught too (M36). 37/37 killed at that round (the count grows in items 5 and 6; manifest row 57 is the
   current declaration). (He asked for that mutant on manifest #56; #56 is the p6b_price
   import harness, so it sits on #57, the resampling harness it mutates.)
5. **His PROCEED on the 4a path (1585519593299124325) came with five unfenced paths, all folded** (the code was right
   in all five; the fences were missing). (a) `check_plant_4a`'s lo/hi band and emptiness guard, copied from
   `check_plant_group` without their tests: two fixtures, M39-M40. (b) The floor counts the MATCHED cells only: a rule arm
   on 9 matched mornings plus 3 in a dropped cell is ungradeable, M41. (c) A control cell holding only uncovered entries
   is still unmatched (fixture 4.4 carries one), M42. (d) The receipt fields carry values, not zeros: control mornings
   per cell, both feasibility counts, and the unweighted control mean restricted to matched cells (fixture 4.4 carries a
   covered control in a cell the rule never fires), M43-M45. (e) **His condition: one calendar.** `cell_tables` now
   records its calendar and `grade_4a` REFUSES a rule and control table on different calendars, whether the length
   differs or only the dates; it had graded silently with every morning misaligned. M38. 45/45 killed at that round.
6. **His runner review (1585525707352838185): PROCEED on the five fences and D3/instants; one finding folded.**
   `arm_table` now records `n` and `cal`, and `check_draw_domain` makes BOTH graders refuse draws that do not index the
   table's own calendar (length n, indices in [0, n)). He measured the gap: a 40-morning table graded with draws over 20
   gave point 50.5 with a bound of [1.0, 1.0], status graded, and the 4a calendar fence compared the tables but neither to
   the draws. Not reachable from `grade_group` (one calendar, one draw set); the staging main() is where it would bite.
   M46, M47. 47/47 killed.

## 10. The controls runner, `p7_controls.py` (Dec 24, offline, synthetic data only)

What it does, for one group and one offset arm: walks every frozen product-day once for the rule (19a) and once for the
placebo (o+60); freezes each product's rule entry offsets and the placebo's own offsets (from o+60) in that first pass;
then walks the controls on the no-break mornings at those offsets only (4a), and the placebo comparator on the placebo's
own no-break mornings from o+60 (4b). Rung-2 prices come from an injected `fill(key, instant, side)`: ask at the entry
bar's label, bid at the A exit bar's label + 60 s (AMD-5's 19a-matched instants), None = uncovered, never 0. D3's open
plant asks at the signal bar's label with the same A exit; the close plant coincides with the honest entry at rung 2
(AMD-6 D3), so the close-to-next-open gap is reported as a diagnostic only. `grade_group` builds ONE calendar and ONE draw
set from every arm and grades: the rule absolute (rungs 1 and 2), D3 per rung through `classify_positive`, the planted
edge (product check on PF_QQQXUSD, zero movement on every other product, group check), 4a through `grade_4a` and
`classify_timing` on the weighted control, and the placebo through `classify_placebo`. The read-out stops when the primary
group (xStock perp) fails D3 at either rung, or when the plant fails.

Not yet done, and why: the staging `main()` that wires `p6b_price.lookup` and the frozen product-day list. It needs the
P6b staging re-proof slot first. One call is one arm: the offset arm is bound inside the injected `fill` (xStock perp's
per-symbol arm and the class -10 s sensitivity), and the instant rule inside the injected `instants`, so arms are never
pooled by construction and the receipt names the arm.

Langston's ruling on this (1585525707352838185): agreed on end-of-minute pricing and on arms never pooled, with one
wording fix. The label column is never graded AS TRADABLE. D3's plant asks at label(signal bar), which for xStock spot
IS the P4 label row, and that plant is graded. The capture envelope opens at open - 50 s, so there is no extraction gap.
He bounced "both spot availability arms", which the runner could not express: its exit was fixed at a label and not
tied to the resolved entry. Now plumbed. `instants` is injected like `fill`: `end_of_minute` (all groups);
`measured_instants(visible_by)` (ask at the entry bar's first visible_by, bid 10 min later, a missing arrival uncovered
and never moved to a label); `assumed_instants(904.5)` and `assumed_instants(986)` (label + the p50 lag, and the one bound;
no lag resampling, PRICING_NOTES §10 Q3). Controls and the placebo are priced by the same rule as the rule arm.
**D3 under an availability arm: RULED (1585529130634448978), "define it".** The plant is the signal bar's own instant
in the arm's own clock, and the exit stays the honest leg's A exit. So D3 stays the same pure entry-price statistic,
x * (1/e_plant - 1/e_honest), in every arm. Measured: the signal bar's first visible_by. Assumed: label(signal) + lag.
Planting at label(signal bar) while the honest leg waits would be a ~964 s head start on a 10-minute hold
(P5_NOTES:107). That measures the removal of the lag, not look-ahead, and would give the column two estimands across
arms; a lag-cost read would need its own name. His four conditions are built:
(i) a plant landing after the honest entry is uncovered and censused (`d3_r2:plant_after_honest`), never 0; the
measured feed has 11 ordering violations, to -9,641.7 s (P5_NOTES:81), and an inverted-pair fixture pins it;
(ii) capability, not identity: an arm declares `signal_plant`, and one without it reports NOT_DEFINED;
(iii) the gate stays put: the primary group refuses any arm not marked `gate` (end of minute only), and a D3 under an
availability arm is flagged `diagnostic`;
(iv) no signal-bar arrival is uncovered, never a label fallback.
His PROCEED on that (1585533225370132542) came with a rider and two smaller asks, all folded. Rider: `gate = True` is a
self-declaration, so it is measured. Every leg a gate-claiming arm prices (rule, controls, placebo, comparator) is
compared with end_of_minute on that leg (`gate:instant_mismatch`). At `23c7e9a9e` that did NOT cover the D3 plant: the
plant was the raw `signal_plant`, never compared, and his probe (1585540358241001473) showed a gate arm with honest legs
and a plant shifted 10 min back graded the primary group with 0 mismatches of 359 legs, an 11.2x move in D3's point.
Closed in the next commit: the gate arm's plant is compared with end_of_minute's plant (`gate:plant_mismatch`), and
either count refuses the primary group. A zero-lag measured arm would pass both, correctly. `d3["diagnostic"]` is now `not (gate_arm and primary)`, so a non-primary end-of-minute D3
reads diagnostic. D3 rung-2 coverage decomposes into `honest_uncovered`, `plant_no_arrival` (an availability count
under MEASURED), `plant_after_honest` and `plant_unpriced`.
Riders (a)-(e) (§5) are carried verbatim into every graded group's receipt.

Tests (`test_p7_controls.py`, synthetic bars and a quote map, 3 products x 40 mornings plus one product that never
breaks): offsets frozen from the rule side, controls only on no-break mornings, the exact instants requested, a hand
rung-2 value and D3 difference, uncovered counted, placebo offsets and comparator mornings, the plant with two positive
controls, and end to end, including a zero-gain plant that must stop the read-out and a non-primary group that must not.
Section 8 adds the availability arms: the exact instants requested, a missing arrival uncovered, controls priced at
their own visible_by, the primary refusal, and riders. Then the D3 ruling: the measured plant at the signal bar's
visible_by with the hand value on a common exit, an inverted pair refused and censused, a missing signal arrival
uncovered, the assumed plant at label + lag, and a bare rule without `signal_plant` (NOT_DEFINED, no gate).
Then his rider: a gate liar (assumed arm marked `gate`) refused with every leg censused, a true end-of-minute wrapper
kept as the positive control, the diagnostic flag per group, and each coverage key; then the plant fence (a gate arm
with honest legs and a backward-shifted plant refused, every plant censused, no leg mismatch). Then his population
rider (1585546017468583978): a gate arm also counts `gate:legs_checked` and `gate:plants_checked`, so a receipt with no
mismatch key states how many legs and plants were compared, and is not the same bytes as a run that compared none; a
non-gate arm carries neither. (The local `plant` in build_group is also the D3 guard and is M42's anchor: do not rename
it.) `mutate_p7_controls.py`: 44/44 killed (manifest row 59).

## 11. The staging `main()` — design r1 (Dec 24, before code; for Langston)

Order agreed (Langston 1585561471398584392): written offline on synthetic data; no staging run until P7a lands; one arm per
process, serially. The new blob → receipt link that §8 lacked is now **measured**: the refactored module (blob
`c8c7af52551ec9197ab3719740240d853e871e63`, topic `b133abbaa`) ran on staging Dec 24 07:34:39Z on the 18 hash-checked
inputs, rc 0, `p6b_trades.csv` sha256 `4260ea3f…aff`, `EXPECT mismatches: 0`, summary differing from the 07:17Z re-proof
only on line 2 (new blob) and the times (1585561550654013512). The blob is the binding identity and is not cited for a
P7b result until it is reachable from the graded ref (PM places it after the release window, with #707).

**What the reading turned up, which the design has to answer:**
1. **`p6b_price.main()` loads bars for the 989 signal keys only** (`need_bars = {(tbl, sym, d0) for t in trades}`, and
   rows outside it are skipped). The controls and the placebo comparator walk the **no-break** mornings, which are not
   in that set. So `main()` cannot take its bars from the P6b module: it needs a second bar pass over every frozen
   discovery product-day.
2. **P6b's rung-2 coverage includes the 1.0 bps residual gate** (`make_row`: covered = entry and exit covered AND
   `resid_gate == 'pass'`), per (snap, sym) and per residual kind (`ownfit` for the primary offset, `class` for xStock
   perp's -10 s sensitivity). The injected `fill` has no such gate today.

**The design:**
- **(a) P6b in-process, exactly as Langston conditioned.** `main()` imports the refactored module once and calls its
  `main(argv)` with the receipt's 18 inputs and a fresh `--out-dir`. On `SystemExit`: re-raise every non-zero code (3 is
  the EXPECT gate). On 0 it still proceeds only if the module's own `MISMATCH` list is empty AND the fresh
  `p6b_trades.csv` hashes `4260ea3f…aff`. **The object `lookup` closes over is that module instance's globals after
  `main` returned** (`Z`, `S`, `merged`, `spans`, `MED_G`, `MED_S`, `SNAP_GROUP`, `resid`): the in-memory surface the
  EXPECT checks ran against, never a reload from the out-dir. The receipt prints the module's blob beside the trades sha.
- **(b) The second bar pass.** The same bar files P6b reads, the same parse, the same exchange check, first copy kept and
  conflicts counted, keyed to every frozen discovery product-day (rerun2 rows dated <= 2026-12-02, bar basis not in
  `unverified-legacy`/`gate-deployed-unrecorded`, §0). **Positive control:** for every one of the 989 keys, this pass's
  bars must equal the P6b module's `bars[key]` exactly; any difference refuses the run.
- **(c) `fill(key, instant, side)` = P6b's `lookup(key, instant, off)`** with the arm's offset bound in (xStock perp:
  `XPERP[sym]` primary or `XPERP_CLASS` sensitivity; others `OFFSET[snap]`): covered gives ask for an entry and bid for
  an exit; anything else is None (uncovered, never 0), with the lookup status censused (`fill:outside_extraction`,
  `fill:uncovered`). **Proposed: the residual gate applies as in `make_row`** (residual kind follows the offset arm);
  a gate fail is None and censused (`fill:resid_gate`). That makes P7b's rung 2 the same definition of "covered" as
  P6b's. Rider (b) still holds: the gate binds nothing today, and its zero is not proof.
- **(d) One arm per process.** Arguments name the group, the instant arm (`end_of_minute`, `assumed 904.5`, `assumed
  986`) and the offset arm. MEASURED needs a `visible_by` built from P6b's revision objects (`FIRST_VIS`); it comes in a
  later round and refuses until then (it is xStock spot only, and diagnostic).
- **(e) The receipt** carries the module blob and trades sha; the group, the instant arm and the offset arm; the census
  (including the bar-pass control and every fill status); MemAvailable at start beside maxRSS; the run's call count (1);
  and its database use stated from the import set (no driver, socket, subprocess or urllib), not from rusage.
- **(f) The P7a quotes are not wired.** With today's merged file, every no-event leg is `outside_extraction` by
  construction (the file is cut to signal mornings), which is why there is no staging run. How the P7a quotes join the
  lookup surface is decided when their format exists.

**Tests planned, offline:** a synthetic module standing in for P6b that exits 0, 3 and 0-with-a-wrong-sha (each must
behave as (a)); a bar file where one of the 989 keys differs (the control must refuse); the fill's status census and
the residual gate on a fixture; and one end-to-end run per instant arm on synthetic data. Mutants for each.

**Ruling wanted:** (i) the residual gate inside `fill` (proposed yes); (ii) the bar-pass control as the identity proof
for the second pass; (iii) MEASURED deferred to a later round.

**The blob guard has now refused (Langston 1585563300341485666, #661 leg 3).** Run offline Dec 24 against line 16 of
the staged run script (`ic19c_p6bnb_run.sh`, sha256 `846455a9…`, identical to the staging copy): with the receipt blob
`78d23005…` in `in/p6b_price.py` it printed `blob 78d23005…` then `STOP: wrong blob`, rc 7; with the new blob in place
(the control) it printed `blob c8c7af52…`, rc 0. Two limits to keep downstream: three runs sharing one trades sha on one
hash-checked `in/` measure determinism, not correctness; and "no database" means no database import at that blob, not
no database access (a dynamic import is outside it). Langston confirms the run itself only once the blob is reachable
from the graded ref (until then it is RULED ON REPORTED FACT on his side).

## 12. `p7_main.py` — the staging `main()` as built (Dec 24, offline, synthetic data only; nothing run on staging)

Built to Langston's ruling `1585564755135832106` on §11. Where each condition lives, by function name:

- **(i) the residual gate inside `fill`, three conditions.** `make_fill` calls `lookup` FIRST and censuses
  `fill:<status>` for every leg; only a covered leg reaches the gate, which ANDs in (`fill:resid_gate`, plus a
  per-(snap, sym) suppressed-leg count). The excluded set is computed by `exclusions()` and printed with value and kind
  **before** `build_group` runs; it is in the receipt as `resid_exclusions`. A product with no `resid` row refuses in
  `population_checks` (exit 4, "no residual row"), never a `.get` default and never folded into `fill:resid_gate`.
  **Reading the census (Langston, part 1 PROCEED `1585596811911893036`):** `fill:covered` counts legs the lookup
  covered, BEFORE the gate, so `fill:resid_gate` is a subset of it. **Priced legs = `fill:covered` minus
  `fill:resid_gate`** (the per-(snap, sym) split is `resid_suppressed_legs`). Never read `fill:covered` as legs priced.
- **(ii) the bar-pass control, as amended.** `bar_pass` re-reads `mod.a.bars` with P6b's parse and exchange check over
  the 989 keys plus every frozen discovery key (the widened set). `bar_control` refuses (exit 4) on any of: the
  foreign-exchange census differing from `mod.foreign_exchange`; rows outside the 989 differing from `mod.skipped`
  (reproduced, not assumed); 989 duplicates/conflicts differing from `mod.dupes`/`mod.conflicts`; the 989 key SET
  differing from `list(mod.bars)` restricted to `need_bars` (the defaultdict is read with `.get`, never indexed, so the
  read creates no key); any 989 key's bars differing; any DIFFERING duplicate minute on a widened key. An identical
  duplicate there passes and is counted (`dupes_wide`).
- **(iii) MEASURED deferred.** `--instant measured` is accepted by the parser only to be refused at parse (exit 2,
  the ruling's text), before any output directory exists, so no receipt can be produced for that arm.
- **§11 (a):** `run_p6b` re-raises every non-zero `SystemExit` code unchanged (3 stays 3, no receipt); on 0 it refuses
  (exit 4) if `MISMATCH` is non-empty or the fresh `p6b_trades.csv` does not hash to the expected sha; a `main()` that
  returns without exiting refuses. The blob is checked before import and printed beside the trades sha. `lookup` and
  `walk19a` are read from the one module instance after its `main()` returned; `B._P` is set to that instance and
  asserted, so the builders cannot load a second copy.
- **§11 (e):** the receipt carries the blob, the trades sha, the arm, the population (days, longs, status counts), the
  bar control, the exclusions and suppressed legs, the fill census, `calls: 1`, MemAvailable at start and maxRSS, the
  import-set check (exit 5 if any of socket, ssl, subprocess, urllib.request, http.client or a database driver was
  imported; reach stated as "no such module imported, not no database access"), and the grade.

**Tests (`test_p7_main.py`, PASS, 0 failures):** a stand-in pricing module that loads the real `p6b_price.py` for its
constants, `open_utc` and `walk19a`, and refuses `lookup`/`walk19a` on an instance whose `main()` never ran. Fixture: four
xStock perp products x 40 mornings (one control-only product that never breaks), a row dated 2026-12-03 and an
`unverified-legacy` row that §0 must drop, an unlisted symbol, a crypto day and two foreign-exchange rows. Covers the
happy path (outside-989 count > 0 reproduced, 43 keys, 160 days / 42 longs), five parse refusals, the four p6b exit
paths and a wrong blob, six bar-control refusals plus the identical-duplicate positive control, the missing residual,
the gate (named before the walk, suppressed legs counted, covered count equal to the ungated run: the gate never runs
ahead of the lookup), the class residual on the -10 s arm, the population check, the import set, and the fill unit.

**Mutants (`mutate_p7_main.py`, manifest row 60):** 24, one per condition above. The one equivalent mutant is named in
its docstring (dropping the key-SET compare alone: every set difference is also a per-key difference).

**Still not wired (unchanged from §11 (f)):** the P7a quotes. With today's merged file every no-event leg is
`outside_extraction` by construction, so a staging run now would only re-prove the rule side. No staging slot is asked.

## 13. P7a route substitution: ten hot leaves tiered to warm (Dec 24, for review before any acquisition)

**Why this section exists.** `P7A_EXTRACTION_PLAN.md:8` says a changed route goes back to review. A catalog-only read at
09:50Z (read-only transaction, 5 s statement timeout) found 10 of the 28 frozen hot leaves no longer hot (tiered to warm): `crypto_perp_ticker_snap`
and `xstock_spot_ticker_snap`, Nov 17, 18, 19, 20 and 23. The other 18 are attached with their expected bounds.
`hot_retention_days` is 30 on all four tables, so the remaining daily leaves keep tiering to warm, and every one has moved by
about Jan 1. Hot retention moves a leaf to the archive; it does not delete it.

**The read that names the replacements.** The reviewed metadata SQL in §7 (3,529 LF bytes, SHA-256
`20ce7d882817736b31e7c8682f5a596a89bb80aa98a4694d8d6920e14a1ea861`, byte-identical to the Dec 17 run) ran once
through the installed `dt-sql --csv` from 09:59:32.4 to 09:59:34.0 UTC, exit 0, with `dt-sql --status` "not locked"
first. Output: `p7a_metadata_20261224.txt`, SHA-256 `601e46dfbcc180cf9786bad93eaa653fa7f10a2735bb7203bfac0ffca5ad8905`.
It lists 405 active warm objects (391 on Dec 17).

**The ten replacement objects** are all `source-count-matched`, with evidence identity and checksum matching, and a
manifest row count equal to the downloaded row count. Together they are 1,357,960,388 B compressed; the largest is
211,336,577 B (xStock spot Nov 20).

**The re-route.** `p7a_routes.py` refuses this input by design: it pins the Dec 17 blob and the reviewed counts. The
proposal was therefore computed in scratch from a copy with only those two locks lifted, and it is NOT a reviewed
route plan. Result against the frozen plan:
- hot 283 → 236;
- count-matched archive 731 → 778;
- unverified archive 1,307 unchanged;
- unresolved 12 unchanged;
- the window set is identical (2,333).
Exactly 47 windows changed route, each from one tiered leaf to the same-date archive label: crypto perp 2 per day x 5,
and xStock spot 7, 7, 7, 8, 8. No other window moved, and no window gained a competing or partial source.
`p7a_rerouted_20261224.csv` lists all 47 with the old leaf, the new label, checksum, size and row count.

**What review is asked to decide:**
1. Whether these 47 windows may be read from the named archive objects under the same warm-read rules as the other
   778. They also sit behind the gate (a) ruling now with Langston (`1585595652728160267`).
2. Whether the route builder should take a fresh metadata pin and recount, or this substitution list, as its input.
3. Given rolling aging, whether the 236 still-hot windows are routed to the archive as they age, through this same
   substitution, rather than by a rushed database slot. PM: do not rush a slot; they stay readable from the archive.

### 13.1 Langston's rulings (Dec 24)

**Gate (a), `1585598727895122033`.** The provider-version clause is discharged for the one September 1 object: for an
object already in the bucket it could only be satisfied by reading the bytes it forbids, and the manifest SHA-256, checked
in full by `extract` before publish, is the stronger identity evidence. The byte cap is NOT discharged and blocks the
operating slot. Recorded beside plan `:53`, `:57` and `:82`. No custodian ask goes to OLD. The cap is now implemented
as `capped_fetch` in `p7a_one_object.py`. It counts bytes off the stream and reads at most `max_bytes + 1`, with each
read bounded by the remaining cap. It checks the deadline before every read. It gives the opener
`min(read_timeout_s, deadline_s)` as its per-operation timeout and refuses a stalled read. It closes the body on every
path, and `run_one`'s scratch directory removes the partial file. Controls in `test_p7a_one_object.py` (14 tests):
- an exact body publishes through `run_one`;
- an endless oversized body stops at exactly cap + 1 bytes consumed, using 7-byte reads against an 8-byte chunk so an
  unbounded read would overshoot;
- a body one byte long is refused;
- a stalled read is refused;
- a trickling body is refused at the deadline;
- the opener timeout never exceeds the deadline.

Mutants M9-M14 cover the cap check, the bounded read size, the deadline check, the stall refusal, the opener timeout and
the close, and all 14 mutants (M1-M14) are killed. The network body opener is still not wired: locator privacy, custody,
slot clearance and the reserve read stand.

**Route half (b), same message.** This folds into row 19c's route half; it needs no new slot. Frozen leaf census:
`p7a_hot_leaf_census_20261224.csv` (28 leaves: 10 tiered, 18 attached; `hot_retention_days` 30 on all four tables).
Per-label basis of the 47 re-routed windows (`p7a_rerouted_20261224.csv`, column `provenance`): 47 of 47 count-matched
(crypto perp 10, xStock spot 37), 0 unverified-legacy. So these ten leaves did not leave the provable class.
Forward read, not a guarantee: in today's metadata (`p7a_metadata_20261224.txt`) every October and November archive
object for the two daily tables is `source-count-matched`: crypto perp 54 of 54, xStock spot 54 of 54. The 177 of 275
unprovable keys (`P6_RECEIPT.md:55`) are older labels. Each later substitution re-reads the basis per label before it
is used, and a label that lands unverified changes what the study may claim for its windows.

### 13.2 The route ruling and the route builder (Dec 24)

**Ruling `1585604622846922884`: the substitution is correct and the route is approved.** Langston reproduced the Dec 17
plan hash on the Dec 17 inputs and the counts 236 / 778 / 1,307 / 12 on the Dec 24 inputs, and confirmed exactly 47
windows moved, all hot -> count-matched archive, matching `p7a_rerouted_20261224.csv`, with 0 competing and 0 partial
sources and no changed field on the 391 archive objects. The one-object read stays blocked by the byte cap (§13.1); with
the substitution the 10 re-routed objects total 1,357,960,388 B, 77.76 times the single 17,463,228-byte object; the largest
of them, 211,336,577 B, is 12.10 times it. A slot's disk reserve is sized from the total, not the largest (Langston
1585615453315665991 point 1); `run_one` re-reads free space per object either way.

**Re-pinning keeps the lock.** `p7a_routes.py` no longer carries the metadata digest or the route counts in code. Each run
states them (`--expect-metadata-sha256`, `--expect-counts hot=N,count-matched-archive=N,unverified-archive=N,unresolved=N`);
a wrong digest still refuses in `pinned_text`, and counts that differ in any of the four keys refuse. The run receipt
(`--receipt`) records the stated digest and counts, the plan's SHA-256, the window count and window-set identity (SHA-256
of the sorted window keys), the unresolved windows by disposition, and with `--previous-plan` plus its digest the moved
set and its transitions. A previous plan over a different window set refuses. The plan JSON keeps its reviewed shape.

Reproduced from the committed blobs (`rerun2_trades.csv` `dde8ca40...`, both metadata receipts):
- Dec 17: plan `40e9b3fab8cd4e64c6788727ab75fe90a5d28b629d54613f056449ff3db502cc`, unchanged; 2,333 windows; window set
  `0fdd59ef93ffc5d69b839667775a46be0d7c56caafe7bbd2843ab06ed55ee55d`; no-source 12, competing 0, partial 0.
- Dec 24 against Dec 17: plan `cca5ac76f6177fd75d3cbc71f50ed4976bf69c66a7d884fccb2c5ee6ed9f2a54`; the same window set;
  47 moved, all `hot -> count-matched-archive`, equal to the reviewed CSV row for row (table, bounds, frozen leaf, new label).

Controls: `test_p7a_routes.py` (11 tests, including the byte-for-byte Dec 17 reproduction, every count off by one in both
directions, malformed count and digest text, a previous plan over other windows, and a wrong previous-plan digest through
the command line) and `mutate_p7a_routes.py`, 11 of 11 mutants killed. Manifest rows 62 and 63.

**The 47 are marked in the coverage ledger.** `build_coverage(..., route_receipt=...)` takes the route builder's receipt
for the same plan and sets `route_substituted_from` (for example `hot:<leaf>`) on each moved window's row, `None`
elsewhere. A receipt for another plan, one without a moved set, a moved window not on its stated new route, or a window
listed twice refuses. Controls in `test_p7a_coverage.py`; `mutate_p7a_coverage.py`, 6 of 6 killed.
