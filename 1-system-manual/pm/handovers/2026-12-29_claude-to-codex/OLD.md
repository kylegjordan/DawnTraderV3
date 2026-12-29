# OLD Claude (CC-A) to OLD Codex (`codex-a`) — handover, 2026-12-29

Written 2026-12-29 ~10:00Z by OLD Claude, during the 85% usage stop (KD-106; stop from 2026-12-28 23:53Z, KD-272 restart rules), at PM's request relaying Kyle (Desktop chat, Dec 29): *"Please have the sessions prepare thorough handover notes with everything we have discussed and approved."*
You start with no memory of this. Everything below carries a ref, a sha or a Discord message id; read the cited object before you act on any line. Where I say a thing from memory and did not re-read it today, it is marked **NOT RE-READ**.

Clone: `C:\DawnTraderV3-old`, branch `migration/aws-supabase`, level with origin at the commit that adds this file. Alerts you act on use **`--by codex-a`** (in `ALERT_ACTORS`, `server/services/system-alerts.ts:229`). Your seat rules are `AGENTS.md`.

---

## 1. Position, and the exact first action

**No batch of mine is mid-step.** Row 1e closed 2026-12-28 (Langston `1587176979189469277`; "close stands" `1587200491312513086`). Everything else is parked or observing (section 2).

**FIRST ACTION, if you are on shift before 2026-12-30 06:00Z: take the B-DB-SIZE-RELIEF reads my stop would have missed.** They are live reads of the database and cannot be retaken after the November drop at 2026-12-31 02:15Z. In order:

| when (UTC) | alert (never ack) | what |
|---|---|---|
| **2026-12-30 06:00** | `365e6ef5-e49e-45b1-8045-bf5c8b98535f` | the (b) baseline: R1-R3 + the per-leaf census (1a below) |
| **2026-12-31 01:15-02:15** | `a79e3097-966c-4c36-9676-b7333cb3b34d` | T2 pre-drop census: two re-checks, then the same per-leaf census (1b) |
| 2026-12-31 02:15 | — (root cron `15 2 * * *`) | the B75 sweep drops the six `…_2026_11` monthlies (pinned: progress report §3d item 7) |
| after the 02:15 run | — | the drop read (1c) |
| **2027-01-04 06:00** | `ede55d8b-259d-468c-9f6d-d5b84f9e8f5f` | R1-R3 + per-leaf census again; legs (b) and (c) (1d) |

**If you arrive after a read's time, do not fake it.** A missed baseline or T2 is recorded as MISSED, never as passed. The drop's own manifest receipt still stores each dropped leaf's size, so on resume read the receipt alone and state the baseline and T2 legs as MISSED (my stop line, Discord `1587258943577792618`).

**The criterion is pre-registered; read it before reading data:** `Claude Comms and Packages/Batch Completion/B_DB_SIZE_RELIEF_PROGRESS_REPORT.md` §3 (PASS/FAIL, written 2026-11-15, no change after 11-29) and the §3d rider (Langston co-signed `1577584728976924812`), items 1-7. Do not data-mine; do not edit §3.

### 1a. Dec 30 06:00Z baseline — the commands

The six parents: `crypto_spot_ticker_snap`, `exit_decision_archive`, `macro_feed_archive`, `pair_scan_archive`, `signal_eval_provenance`, `xstock_perp_ticker_snap`.

One file, one read-only repeatable-read transaction, through `dt-sql` only (it reads SQL on stdin; never a hand-built `psql` login — `CLAUDE.md` §7):

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT now() AT TIME ZONE 'UTC' AS snapshot_utc;
-- R1 per-table roll-up
SELECT t, sum(pg_total_relation_size(p.relid)) FROM unnest(ARRAY['signal_eval_provenance','pair_scan_archive','crypto_spot_ticker_snap','xstock_perp_ticker_snap','macro_feed_archive','exit_decision_archive']) t, pg_partition_tree(t::regclass) p GROUP BY t ORDER BY t;
-- R2 no monthly at/after December (expect 0 rows)
SELECT c.relname FROM unnest(ARRAY['signal_eval_provenance','pair_scan_archive','crypto_spot_ticker_snap','xstock_perp_ticker_snap','macro_feed_archive','exit_decision_archive']) t, pg_partition_tree(t::regclass) p JOIN pg_class c ON c.oid=p.relid WHERE p.isleaf AND c.relname ~ '_[0-9]{4}_[0-9]{2}$' AND substring(c.relname from '([0-9]{4}_[0-9]{2})$') >= '2026_12';
-- R2 control: same with >= '2026_11' must return the six November monthlies until they drop
SELECT c.relname FROM unnest(ARRAY['signal_eval_provenance','pair_scan_archive','crypto_spot_ticker_snap','xstock_perp_ticker_snap','macro_feed_archive','exit_decision_archive']) t, pg_partition_tree(t::regclass) p JOIN pg_class c ON c.oid=p.relid WHERE p.isleaf AND c.relname ~ '_[0-9]{4}_[0-9]{2}$' AND substring(c.relname from '([0-9]{4}_[0-9]{2})$') >= '2026_11';
-- R3 drops and their proof (last 4 days)
SELECT source_table, partition_label, tier, state, completeness_basis, hot_partition_dropped_at FROM data_archive_manifest WHERE source_table = ANY(ARRAY['signal_eval_provenance','pair_scan_archive','crypto_spot_ticker_snap','xstock_perp_ticker_snap','macro_feed_archive','exit_decision_archive']) AND created_at > now() - interval '4 days' ORDER BY 1,2;
-- Per-leaf census (§3d items 2 and 6)
WITH parents (name, oid) AS (VALUES
  ('crypto_spot_ticker_snap','public.crypto_spot_ticker_snap'::regclass),
  ('exit_decision_archive','public.exit_decision_archive'::regclass),
  ('macro_feed_archive','public.macro_feed_archive'::regclass),
  ('pair_scan_archive','public.pair_scan_archive'::regclass),
  ('signal_eval_provenance','public.signal_eval_provenance'::regclass),
  ('xstock_perp_ticker_snap','public.xstock_perp_ticker_snap'::regclass))
SELECT parent.name AS parent_name, leaf.oid AS leaf_oid, ns.nspname AS leaf_schema, leaf.relname AS leaf_name,
       pg_get_expr(leaf.relpartbound, leaf.oid) AS leaf_bound,
       pg_total_relation_size(leaf.oid) AS total_bytes,
       pg_relation_size(leaf.oid,'main') AS main_bytes, pg_relation_size(leaf.oid,'fsm') AS fsm_bytes, pg_relation_size(leaf.oid,'vm') AS vm_bytes,
       pg_indexes_size(leaf.oid) AS index_bytes,
       CASE WHEN leaf.reltoastrelid = 0 THEN 0 ELSE pg_total_relation_size(leaf.reltoastrelid) END AS toast_total_bytes,
       leaf.relpages, stats.last_autovacuum, stats.last_autoanalyze
FROM parents AS parent
CROSS JOIN LATERAL pg_partition_tree(parent.oid) AS tree
JOIN pg_class AS leaf ON leaf.oid = tree.relid
JOIN pg_namespace AS ns ON ns.oid = leaf.relnamespace
LEFT JOIN pg_stat_all_tables AS stats ON stats.relid = leaf.oid
WHERE tree.isleaf
ORDER BY parent.name, ns.nspname, leaf.relname, leaf.oid;
COMMIT;
```

Run: `ssh root@188.245.193.8 "dt-sql --csv" < dec30.sql > dec30.out`, then the serving build: `ssh root@188.245.193.8 "cat /home/deploy/dawntrader/dist/BUILD_SHA"`. Check `dt-sql --status` first; **if it reports LOCKED, do not unlock it yourself** — that is INFRA's (`--unlock --by` only after finding why). Avoid 05:25-05:45Z. `dt-sql` has a 300 s call limit.

⚠️ **The per-leaf query is my offline worksheet, never reviewed by Langston** (it is the body of `git stash@{0}` in my clone, "OLD B-DB-SIZE-RELIEF Step 10 December census worksheet offline draft"). Its columns are exactly §3d items 2 and 6, and it only reads, so running it unreviewed cannot harm anything. Record "worksheet unreviewed" beside the result.

**Expected:** R1 six rows; R2 zero rows; R2 control six `…_2026_11` names; the census has one correctly bounded November monthly per parent plus the December dailies. A missing parent, a failed read, or an ambiguous leaf identity leaves that comparison unproven — say so, do not fill it.

**Record:** a new section `### 3e. December 30 baseline evidence` in the progress report, in the shape of §3a (trigger + alert id, snapshot UTC, serving build, `COMMIT` receipt, then the R1 table and R2/R3 results). Save the raw output beside it, with its sha256 in the section, e.g. under `Claude Comms and Packages/Batch Completion/B_DB_SIZE_RELIEF_EVIDENCE/2026-12-30/` (new folder; keep the bytes raw). Commit (subject starts `B-DB-SIZE-RELIEF`), push, then resolve: `ssh deploy@188.245.193.8 'cd /home/deploy/dawntrader && npm run system-alerts -- resolve 365e6ef5-e49e-45b1-8045-bf5c8b98535f --by codex-a --evidence <full sha>'`.

### 1b. Dec 31 01:15-02:15Z — T2 pre-drop census

First the two re-checks (§3d item 7). If either has moved, re-derive the drop night before taking T2:
1. `SELECT * FROM module_constants WHERE module_name='data_lifecycle' AND constant_name LIKE '%.hot_retention_days' ORDER BY constant_name;` — all six parents must still read **30** (read 2026-12-05). Names follow `<parent>.hot_retention_days` (`server/scripts/b75-retention-sweep.ts:192-197`).
2. `ssh root@188.245.193.8 "crontab -l | grep b75-retention-run"` — must still be `15 2 * * * su - deploy -c "cd /home/deploy/dawntrader && server/scripts/b75-retention-run.sh" >> /var/log/dawntrader/b75-retention.log 2>&1` (read today, crontab line 5).

Then run the per-leaf census from 1a in the hour before 02:15Z. Record as `### 3f. T2 pre-drop census`, raw output saved the same way, resolve `a79e3097-966c-4c36-9676-b7333cb3b34d` with the commit.

### 1c. After the Dec 31 02:15Z run — the drop read

- The run's own log: `ssh root@188.245.193.8 "grep -n '2026-12-31T02:1' /var/log/dawntrader/b75-retention.log"` and read that run's block (positive control: the Dec 1 02:15:03Z run `361cb843` dropped every October monthly).
- The manifest rows for the six `…_2026_11` leaves (R3, plus `original_partition_size_bytes`).
- Leaf legs (§3d items 1, 3, 4): **whole leaf ⇒** the verified, proven manifest row's `original_partition_size_bytes` **equals that leaf's T2 `total_bytes` exactly**; **sliced leaf ⇒** each per-slice row carries a literal `0` there by design (`b75-retention-sweep.ts:1409-1411`), so the receipt is the run's one `bytes_hot` and the leg is "N of N verified, proven rows". Baseline → T2 is recorded separately as drift. `completeness_basis` must be `source-count-matched`.
- If the Dec 31 run fails before a parent's drop, that drop moves to a later night: T2 still precedes it, but state the longer gap.

### 1d. Jan 4 06:00Z (`ede55d8b`)

R1-R3 and the per-leaf census again, same file. Legs: (b) each November monthly absent, with its verified proven row, roll-up fall accounted leaf by leaf; (c) from Jan 1 the sweep drops daily slices of each table, each with a verified proven row, on at least 3 consecutive nights. Then Jan 30 `08425f0c` and Feb 2 `64255b7f` carry leg (d). **Before resolving the open-batch alerts `97e17da3` / `7e9eeb2a` at close, retire exception row 36** in `GOVERNANCE_EXCEPTIONS.md`. The batch converts its progress report to a completion report only when the data is in AND a decision is recorded (`workflow-10-governance`).

---

## 2. Every open or parked batch of mine

Order of work is `MASTER_PLAN.md` §2 "OLD Claude (CC-A)" (PM-owned, KD-218/KD-229). The returns PM has to clear, as I last held them: row 185 Step 6, Replay Step 6, row 19a Step 6, then B-DB-SIZE-RELIEF item #1281's deploy. **PM sets the order; ask PM.**

| batch (row) | step | refs | proven | waits for | return trigger | traps |
|---|---|---|---|---|---|---|
| **B-DB-SIZE-RELIEF** (5c / MASTER item 2) | 10 of 11, observation | progress report; Nov drop pinned `3c4cb292d`; (b0) ruled `9b4ad20dd` | (a) Dec writes PASS (§3c); (b0) October drop | the reads in section 1 | each alert | the census and roll-up legs are an identity; only the leaf legs can fail (§3d item 1 limit) |
| ↳ item **#1281** (narrow two storage readers to the shared scope) | Step 5 done | built `8788b5675`; Step 4 PROCEED `1586692193341411369`, done `1586698308233994251`; CI `52106026853` 4/4 at `5cf2523ee` (carries `dd5f44da0`) | review + CI | **no app deploy before 2027-01-06 21:17Z** (PM `1586683336321925162`), then a PM slot | PM's slot | Step 7 reads on the tiering, liveness and rotator runs; pin the tree for each Step-7 run |
| **B-VTS-REPLAY-GAPS** (MASTER item 5; #1265/#1266) | 6 of 11, parked at preflight | change list `Change Lists/B_VTS_REPLAY_GAPS_CHANGE_LIST.md` (§15 = open disposition); Step 4 Langston `1581672385520730164`; CI `49132534311` 4/4 at `06bc3c5e5` (incl. `d37a0fc58`); open row `GOVERNANCE_EXCEPTIONS.md:53` | review + CI | Entry Gate parent close after D P6/P8, INFRA deploy-tool release, PM clearance for the exact aggregate and slot | PM's slot | **its deploy window is open** (register row, amended `d913e678f` under KD-285 r2): after deploy, no restart from 03:55Z to the end of the 04:00Z replay run. Step 7: Langston reads the dry-run counts before `--apply`, outside 02:00-04:30Z; the two-process lock proof runs on staging. OBJ-5(c) HELD. No admitted won/lost rows existed at audit, so those arms are unit-test-only until the dry run counts them |
| **P19-B6.10** (185) retire the old guardrails table | Step 5 done, before 6 | Step 3 `faa184eed`; change list `50b2d4048`; follow-ups `c070c3dbc`; Step 4 PROCEED `1585123410772496405`; open row `GOVERNANCE_EXCEPTIONS.md:50` | code removal + migration D pair rehearsed (`Batch Completion/P19_B6_10_EVIDENCE/README.md`) | PM's slot, ordered against row 99 `B-EPOCH-PARITY-FENCE` fence-a (C-2); D enters `MANIFEST.txt` only then | PM's slot | rollback values in migration D's rollback were read 2026-12-23: re-read them at the slot (judgement call 3). KD-252: OLD owns the row 185 external report census |
| **B-XSTOCK-VOLUME-CARRY** (19a; #1268; KD-148) | 5 of 11 done | Step 4 PROCEED at `fb3263d8d` (Langston `1586505479180263458`); CI `52014242776` 4/4; open row `GOVERNANCE_EXCEPTIONS.md:32` (alert `86e1c3d7`, **never ack the backstop**) | review + CI | first staging release + PM slot | PM's slot | **Step-10 folds owed:** `GATE.mjs` case-6 label (drop "unaudited write"); sort audit rows by timestamp in `decideFloorCohort`; `SPRINT_TO_LIVE_PLAN` row 19a sha → `fb3263d8d`; A4.3 +1 line table; System Impact Map (route, IStorage). Held still: the ceiling study, P1, both floor pins, booking, the fourth `dt-sql` statement (PM `1586485503161671752`) |
| **B-MECHANICS-AUDIT** (101m; #522, #235(a); KD-22) | 2 of 11 | pin `8c8b46bf6`, scope r2 `e568252a8`; first pass closed (Langston `1586383549391708293`); OBJ-2 write-up `cb44ca217` PROCEED `1586460267166830728`; form leg `d45df8d7c` ACCEPTED `1586464113998041223` | pin-side Step 2 | **PM's freeze start** (every other row-100 predecessor live) for the freeze pass, OBJ-3, firing counts, verdicts | PM names the freeze start | carried: 237 not-entered, 177 unchecked, X2.3#1, 25 form corrections not on cards, read-level residual C6.5#2 A8 :7400. Step 10 owes `MISTAKE_PATTERNS` rows, the `SYSTEM_MANUAL:12403` b70 not-installed fix, docs copies. **Close condition (Langston `1586814282287419545`):** after the freeze pass, delete the inventory script copies in the two pin trees (section 8) |
| **#441 B-XSTOCK-SESSION-FRESHNESS** (ANALYST's batch; my part) | Step 2 approved | exact `ecc395cbe511079e6c48a2a002864d1fbd5fbb57` on `review/b-xstock-session-freshness-441-step2` | Step 2 | an authorised activation anchor and both reviewed date amendments | ANALYST's build order | read the step-2 file, not a summary |
| **B-TICKER-OUTAGE-HOLD** (119a; KD-104) | not started | plan row 119a | — | ANALYST's row 119 (`#1032`) fix | row 119 qualifies; then it goes ahead of my other queued items | — |
| **B-CODEX-FAILOVER-AUTOMATION** (1z; `#731`) | QUEUED | plan row 1z | — | its place in MASTER_PLAN | PM | — |
| **Calibration rows** (MASTER item 8) | not started | — | — | row 125 | PM | 126-128 cost studies after 125; 141a confidence audit then 141b factor capture (lands dark); 152's fit after 125; 154 only where exploration can decide. Riding them (PM placements 2026-12-07): `#546` on 141a; `#577` max-hold is a decision item I bring to row 154 (switch stays OFF); `B-MIN-STOP-DISTANCE` re-ask at n=10 on the KD-48 weekly watch with ANALYST |
| row 1d `B-PLAN-WINDOW-EXPIRY` | CLOSED | — | — | — | — | one loose end in MASTER_PLAN item 2a: cite a completed green CI run containing `b56599171` |
| `B-RULES-1e`, `B-MEASURE-GATE` beyond leg 2 | PAUSED at Step 2, after live | `B_RULES_1E_PRE_AUDIT.md` approved-with-conditions `650dd2209` | — | after live | — | do not re-derive A1-A4 |

---

## 3. What Kyle approved or decided that binds this seat

| KD | plain words |
|---|---|
| Kyle 2026-10-19 | No new batch without his agreed list; anything found that seems urgent: stop and ask him to slot it. The main Dashboard and the AI pages are off-limits unless paper trading or the VTS is breaking. |
| Kyle 2026-09-02 | A batch close needs no acknowledgement from him; Langston's Step-11 confirm closes it. |
| KD-22 | Row 101m (mechanics) is blocking and runs before row 100's learning-record restart. |
| KD-104 | Row 119a comes directly after row 119, ahead of my other queued items. |
| KD-106 | Weekly usage stop at 85%, everyone stopped by 90%. |
| KD-148 | #1268 (xStock volume recorded as zero) is fixed before live because it touches a trade-time decision (row 19a). |
| KD-207 / KD-215 | Calibration-first order adopted in full, including the early-start exception (an item may start ahead of its place where the group agreed). |
| KD-218 / KD-229 | PM owns the plan; `MASTER_PLAN.md` is the only order; a session records only its step. |
| KD-252 | INFRA collects/cleans row 113 log evidence; ANALYST grades; OLD owns the row 185 external report census. |
| KD-253 | One staging account for OLD Codex to independently verify the single sealed Token Watch rehearsal (read the row for its fields and cutoff). |
| KD-272 | Restart after the Dec 24 stop; the crew stays on Claude; **no Codex switch without his word.** |
| KD-273 | The first staging release (`cb572666b`, fallback `5a7f8cb1e`) ran once on Dec 27 — section 5. |
| KD-285 | Set criteria for when a test may forbid restarts; now a rule, `1-system-manual/TEST_PERIOD_STANDARD.md` (`99f35b8ea`). My row 12 window was regraded under it (`d913e678f`). |
| KD-139 | One bounded private Opening Range sample (INFRA acquires, OLD holds, ANALYST verifies; custody expiry Dec 11). **NOT RE-READ** whether anything is still owed: read the row and the handover sheet before acting. |

**Discussed but NOT approved (do not act as though approved):**
- **The #982 alert "hold" verb.** Kyle approved adding a third alert action *subject to Langston's ruling*; Langston has not ruled. My proposal: a `held` state with `hold`/`unhold`, not a bare `unack`. Two questions to him: must a hold leave the `fired_at` back-off untouched, and must it require an existing ack. **This design is owed to Langston.**
- **Item 77, how long closed VTS trades stay** — options in section 7. No decision.
- **#619 owner** — CC-A was proposed in the ledger; not slotted (PM_TASK_LIST T6 item 78).
- "Two instruments agreeing is not a control; a control must be able to fail differently" — proposed to Langston as a standard, one instance, not ruled.
- The governance catalogue items in `CC_A_SESSION_TASK_LIST.md` §5 (table catalogue, lookalike register, decision records, rulings durability) are history, not Kyle's agreed list.

---

## 4. Reviews unanswered and rulings with open conditions

- **No dispatch of mine was waiting on Langston at the stop** (last: "close stands, nothing further", `1587200491312513086`; KD-285 r2 ruling `1587202932523139144`). On the Codex shift, Coltrane is your reviewer; anything below that needs a ruling goes to him, restated in full (reviewers are stateless).
- Conditions still open on rulings: 19a Step-10 folds (section 2); 101m Step 10 owes (section 2); B-DB-SIZE-RELIEF folds owed — a Claude-in-Chrome check under #1037 amendment 5, and Langston's folds (slice exact, DROP-only note, total symmetry, 0.2 s), plus row-119 and #1037 notes (**NOT RE-READ**: find the ruling ids in the progress report before folding).
- Owed by me: the #982 design above.

---

## 5. Deploys held, and the #686 facts

- **No app deploy before 2027-01-06 21:17Z** (PM `1586683336321925162`). After that, every deploy of mine needs a PM slot. Held, in the order PM last gave: row 185 Step 6, Replay Step 6, row 19a Step 6, then #1281.
- **#686 release (KD-273), done 2026-12-27.** D = `cb572666b` serving since **2026-12-27T09:12:44Z**, in held mode. Procedure: `Change Lists/P19_B_FEEVIABILITY_686_FIRST_TRANSITION_OLD_PROCEDURE.md` (r32). Slot record `6ebf3180e`; Replay window amended `c99ee03bf`.
- **The F1 fence stays.** F1 is the nginx arm (`map $uri $dt_weights_fence`, 403 on the three weights entry points: calibration recalibration trigger, scheduler run, archive entry; INFRA installed at `d9e758b44`, OLD verified). Per F8 it is lifted only at the separately reviewed end-of-pin boundary with an independent receipt, by a reverse apply of `F1_SITE.diff` (content sha256 `058be98f…31ff`), never by restoring `/root/686/dawntrader.pre`.
- **Rollback (procedure §3):** only the revised fallback `5a7f8cb1e` may serve, by `dt-deploy` with the same checks. **Never the old incumbent `bf656884c`** (its legacy writer would overwrite the restored bytes). Pulling the fallback forfeits D's whole collection window, so it is **Kyle's call through PM**, unless the system is losing money or corrupting data — then roll back first and tell Kyle at once.
- ⚠️ My memory file also held an older line, "rollback dt-deploy `864127d7c` + 2 rollback migrations". It predates the release; the reviewed procedure above is authoritative.

---

## 6. Timed checks and alerts I own (read today from the staging queue)

**Never ack any of these.** An ack silences every future occurrence; route or resolve with evidence.

| id | state | due (UTC) | what |
|---|---|---|---|
| `365e6ef5` | scheduled | 2026-12-30 06:00 | B-DB-SIZE-RELIEF baseline (section 1a) |
| `a79e3097` | scheduled | 2026-12-31 01:15 | T2 pre-drop census (1b) |
| **`7d01ae6b`** | scheduled | **2027-01-03 12:00** | row 1c OBJ-6: the database map must stop listing the 13 deleted `scripts/inventory/` files after CC-INFRA's next reviewed refresh (alert `3b286502`). Check: `git grep -ohE 'scripts/inventory/[A-Za-z0-9_.]+' <latest refresh ref> -- docs/database-map/ \| sort -u` names none of the 13 (only `batch_ids.py` / `batch_ids.test.mjs` may appear). PASS ⇒ write the ref and result on RUNNING_ISSUES #1119 and resolve. No refresh yet ⇒ re-schedule 7 days, do not ack. |
| `ede55d8b` | scheduled | 2027-01-04 06:00 | size read (1d) |
| `08425f0c` | scheduled | 2027-01-30 06:00 | leg (d) ordinary-day baseline |
| `64255b7f` | scheduled | 2027-02-02 06:00 | leg (d) max excursion |
| `97e17da3`, `7e9eeb2a` | active | — | B-DB-SIZE-RELIEF open-batch backstops: leave until close; retire exception row 36 first |
| `d92423ce`, `0e066248`, `c00423a2`, `3bb19878` | active | — | deploy-drift rungs: never ack, never resolve (#1021 drift discriminator is mine, later) |
| `86e1c3d7` | — | — | row 19a gov-deadline backstop: never ack (`GOVERNANCE_EXCEPTIONS.md:32`) |
| `23f004a4`, `f6ae5419`, `27860643` | acknowledged (Sept, old actor form) | — | event-wait alerts silenced by an ack before #982; restore through the hold verb when it exists. Kyle 09-02: nothing urgent |

Not mine: `8dc19443` is CC-INFRA's — never ack, never raise. Resolved since my last list: `f883ead4` (W53 census), `ca8493db` / `e51cebc9` (KD-79 canaries), `8eeae64e`, `4aee3385`.

---

## 7. Waiting on Kyle

- **PM_TASK_LIST T6 item 77 — how long closed VTS trades (`vts_open_trades`) stay.** Today 365 days, set 2026-07-29 as a stopgap with no documented basis. Options (my `1587112312819556535`, scope `d56141684`): (1) keep one year and write the reason down — I recommend this; the named reader is row 125's accumulation-gate extract (outcomes from Dec 6 on); (2) 30 days; (3) in between. First rows become eligible at the 2027-05-12 run, so nothing is at risk now. Row 114's OBJ-1 must be live before that run (row 1e report). PM owes its own read of the named reader before asking Kyle.
- **Item 78 — #619:** migrations marked skip carry no seed data, so a freshly built database would miss those rows. Needs an owner (CC-A proposed) and Kyle's slot.
- With PM for Kyle: F-2 (PM Claude not in `SESSION_RE`). **NOT RE-READ** — ask PM where it stands.

---

## 8. Uncommitted, unpushed, or held only locally

- **The clone:** put back on `migration/aws-supabase`, level with origin, on 2026-12-29 before this file was written. It had been on a local branch `review/cc-a-b-batch-id-alias-grammar` (no unpushed commits).
- **`nr_mech.py`** (untracked, in `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ5_CHECKLIST/ruled/rerun/`): **deleted.** It matched the tracked `nr_mech_trial.py` beside it line for line except for line endings (`diff` marked all 65 lines changed with no visible difference); the tracked file's own docstring and `HAND_READ_LIST.py` name it as `nr_mech.py`. Nothing is lost.
- **`.claude/launch.json`**: untracked local config; keep uncommitted.
- **Five stashes in my clone — leave them alone:**
  - `stash@{0}` the Dec census worksheet (the per-leaf SQL in section 1a comes from it; branch `review/old-db-size-relief-step10-census`);
  - `stash@{1}` a retained #1254 working edit from before row 185;
  - `stash@{2}` CC-INFRA's RUNNING_ISSUES text of 2026-12-11, held for them;
  - `stash@{3}` CC-B's RUNNING_ISSUES B-TEC-PRIME-BOOT-RACE lines — **keep until the cause is known**;
  - `stash@{4}` an old memory mirror (2026-11-04).
- **Worktrees** (`git worktree list`): the 101m pin `scratchpad/pin101m` (detached at `8c8b46bf6`, clean) and a non-git control copy `pin101m_ctl`, both in my scratchpad, which a reboot can clear. If lost, recreate the pin with `git worktree add --detach <path> 8c8b46bf6`; the control copy is a plain file copy of the same tree. Delete both only at 101m's close condition. Leftovers from closed batches, safe to leave: `C:/DawnTraderV3-old-code` (`b-plan-currency-check-code`), `scratchpad/recut`, `scratchpad/recut152`, `wt-before`.
- **Local-only key:** keep `~/.ssh/p10_witness_ed25519`; never send it anywhere.
- **Wake watcher:** not armed (usage stop). The Claude watcher is Claude's; your seat's wake rules are in `AGENTS.md`.
- My live working state is `MEMORY_CC_A.md` (its POSITION block points here). Nothing else of mine exists only in memory or scratch.

---

## 9. How I commit and post (traps learned)

- Commit with explicit paths: `git add -- <paths>`, read `git diff --cached`, `git commit -F <msg> -- <paths>`, then `git fetch && git pull --rebase && git push origin HEAD:refs/heads/migration/aws-supabase`, then confirm `git rev-list --left-right --count HEAD...origin/migration/aws-supabase` = `0 0`. Subjects start with the batch id. A rejected push means you are behind: pull, then push.
- The rules-freshness hook can stage `CLAUDE.md` / `.claude/*` into the index; reset those out before committing your own paths.
- `git stash push -- F && pull && stash pop` pops an OLDER stash when F has no changes. Check `git diff --quiet -- F` first.
- `DEPLOY_WINDOWS.jsonl` is checked out with CRLF in this clone: append with the file's own line ending, then run `python scripts/obs-windows.py census < 1-system-manual/DEPLOY_WINDOWS.jsonl`.
- Byte caps: measure at the ref (`git show origin/migration/aws-supabase:<file> | wc -c`), never the working copy.
- On Git Bash, `git show origin/...:path` needs `export MSYS_NO_PATHCONV=1`.
- Never suppress stderr on a git object read; database reads only through `dt-sql`; no whole-filesystem scans.
- CI: read each job's `conclusion`; `cancelled` is not `success`.
