# B-XSTOCK-BAR-AVAILABILITY — #707 Step 9 verified-fill reader review

**Decision requested:** review the offline reader, proposed snapshot and controls against membership amendment r1.12 at `54c14d301ee56984d25c92ec29b97e8e9c709cf3` (Coltrane PASS Dec 29 at 14:36:50 UTC on `1587478826793832561`). This package is for the repricing comparison. KD-291-A1 causal analysis has its own evidence and clearance.

## Exact review package

From the clone root run `python3 -B scripts/analysis/707-verified-fill-review/reader.py` (Windows: use `py -B`). The command runs local fixtures and makes no connection. The SQL template is an input to the timestamp-rendering controls and is never executed by the program.

| File in `scripts/analysis/707-verified-fill-review/` | Role | SHA-256 of Git blob bytes |
| --- | --- | --- |
| `reader.py` | Receipt validation, UTC bounds, hashes, membership report and synthetic controls | `407d7a2a45537fb9cc6b75554ca671cffcad30b06cce245fcad96f8144cc4740` |
| `fill_contract.py` | Shared before/after membership, stop geometry and classifier controls | `00498cfebfee3c595ad03af7982c3fb74d63d7c6f27c1752429a8d2c685b2a82` |
| `snapshot.sql.template` | Candidate read-only statement for exact later review on its intended route | `4a52442cd52660d779266ea23b75206796bfe68c8a3fe0b9926dbc1060be6d12` |
| `snapshot-control.mjs` | Isolated PostgreSQL execution and link-retention control for the rendered statement | `b1696ee06c3f2a212ef70d3d5896be4ac6759b8eb063c3ebba871d46ebc993ac` |

The earlier local checkpoint is recorded at `dde7346a1ac346cab289a7ae50d329d8c0a6eae5` (seven-job CI `52594861094`). Its aggregate Dec 8–28 UTC preview was 151 booked closes, 39 never-filled cancellations and 11 unverified among 201 exact trade IDs. Its closed-only evidence cannot certify contemporaneous open fills.

## CI classification

Run `52605698022` flagged the offline CSV parser as a database connector and the template placeholder check as a source-mutation harness. This revision uses the CSV receipt terminology for the parser error and records the exact fixture and renderer classification in the mutation-anchor manifest. The statement and the fill rules are unchanged.

## Fixture results

- Each synthetic window includes 10 trade IDs, with five on each side of 18:00 UTC. Each admits three fills: one booked close and two filled-open trades. The verified fills include two maker and one taker entries per window. Seven records per window are excluded: two ambiguous links, one invalid stop, one invalid fill price, one never-filled cancellation, one priced pending order and one unverified fill. The fixture preserves the original stop fraction at 0.02 for all three qualified fills despite a changed position stop.
- The two raw capture hashes are `6b49b51615b364634e30c188ad886a42b4cefb30e639ddb1380d184846d6211f` (pre) and `95c7555d60727d0ffe3370bc951de997db4d1c767171cf12e8dfb642d6fb9b81` (post). Physical order changes the raw hash while exact trade-and-link hashes remain stable. A wrong-lane second link changes the per-ID hash and fails membership.
- The three accepted synthetic receipt shapes and 16 refusals cover the command status, exact CSV envelope, duplicate keys and IDs, competing linkage, bounds, epoch and serving identity. There are 23 classifier controls, including four contradictions on a never-filled cancellation. A linked open position or separately verified fill on that same canceled trade is a conflict. Five renderer checks cover normalized UTC bounds and refusal of missing offset, non-increasing bounds and malformed input.
- The transport witness carries build, boot ID, PID and restart count from before and after the query. The outer statement clock is an upper bound on materialization. Pre-epoch proof requires this upper bound strictly before the epoch. Post-epoch membership uses the same fill rules for orders opened at or after the epoch. The two arm fixtures cannot measure how many pre-epoch orders fill afterward. The classifier demonstrates proved and unresolved crossings separately, and the binding package still owes a source-linked straddler count or an explicit unverified population. A placement clock, quote receipt, symbol-only log or overwritten position timestamp cannot date a fill.

## Coltrane amendment, Dec 29 21:05:21 UTC

The original review on request `1587576328939372778` accepted the three blob hashes and synthetic replay, then returned two gaps. At `1c9beb821`, a linked open position with a `never_filled` close timestamp one microsecond after cutoff qualified as a fill. The same rows at the cutoff conflicted. The amended classifier reports a conflict in both cases. Its additional controls cover the future close with an open position and with an independently verified fill. The open-only positive with the same registered stop still qualifies.

For the SQL control, run `node scripts/analysis/707-verified-fill-review/snapshot-control.mjs <local-PGlite-0.3.15/dist/index.js>`. The isolated in-memory engine is PostgreSQL 17.5 (cached PGlite archive SHA-256 `7131c18c05a96c5317d33ff1456b7f5ea75cf894074f4f829a6dfcbca1df6012`). It runs the exact rendered statement against two synthetic trades and four position rows. The positive trade returns its one matching link and grades `filled_open`. The conflict trade returns both exact-ID links, including one with mismatched mode, and grades `ambiguous_link`. An unrelated position does not appear. Adding `AND t.mode = p.mode` only to the in-memory join drops one conflict link and makes the trade incorrectly grade `filled_open`. This demonstrably fails the same membership check.

The offline check creates the parser envelope from the engine's result. The installed review still owes the matching/disagreeing positive case through the exact rendered query on the reviewed route, including the original CSV and exit-status receipt. No live access was used by either synthetic runner.

## Evidence still required

1. An approved installed `dt-sql` output and exit status, a same-route positive control and verified serving and statement witness. The CSV tags in the fixtures are a proposed transport shape.
2. A bounded installed plan with the exact rendered statement. The incumbent `cb572666b852` declares the opened-at index (`shared/schema.ts:2105`) and instrument/class/mode uniqueness and a strategy index for positions (lines 2195–2202). It leaves the JSON trade-ID join's actual access path unproved. Any replacement join must retain disagreeing linked candidates for the classifier.
3. NEW's qualified two-interval epoch and four stored-bar windows, bound to the last full US session before the actual epoch and the registered 21-day pre-window. Jan 7 03:20–08:00 UTC remains provisional. The 20,000-draw, 0.30 separation and three TSM regime gaps remain in the reviewed method. The exact binding read and separate KD-291-A1 input and decision evidence remain gated.

**Review focus:** reproduce the synthetic output, challenge a pending-versus-filled pair and the epoch cutoff, check the SQL preserves conflicting linked positions within one statement, and state whether the installed transport, plan, cutoff and straddler evidence requirements are sufficient for a later review of the binding reader.
