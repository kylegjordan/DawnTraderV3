# B-LANGSTON-TWO-WORKERS — PROGRESS REPORT

## OPEN — waiting on the after-window: the day-3, day-7 and day-21 reads (second worker switched on 2026-11-20T18:36:29Z)

> Batch `B-LANGSTON-TWO-WORKERS` · issue `#1248` · owner Infra Claude · plan row `SPRINT_TO_LIVE_PLAN.md` 4a · change-class `non_architecture` (scope header).
> When the reads are in and a decision has been taken on them, this file is renamed to `B_LANGSTON_TWO_WORKERS_COMPLETION_REPORT.md` (`workflow-10-governance`).
> The step-by-step evidence is in `Claude Comms and Packages/Change Lists/B_LANGSTON_TWO_WORKERS_CHANGE_LIST.md`. This report points at it rather than copying it.

## 1. What the batch is for

Kyle, KD-44: *"Need to observe how well it works and if the quality of the reviews is impacted."*

Langston answered one message at a time, so a quick question from one session queued behind a fifteen-minute review from another. This batch gives his bridge two workers that take work by **lane**. One batch's review stays in order on one lane, and different batches run side by side. The batch shipped:

- the lane queue;
- the two-worker bridge, with a shared circuit breaker and cap;
- per-review scratch directories;
- the memory-write retry;
- the operator flags `langston-bridge-flag` (drain, one-worker);
- the task log `/var/log/langston-tasks.jsonl`.

It was installed with the **one-worker flag SET**, so the first two weeks measured a one-worker baseline.

## 2. Steps done, with evidence

| step | evidence |
|---|---|
| 1 Scope | `Scope Files/B_LANGSTON_TWO_WORKERS_SCOPE.md` r2, Langston APPROVED, seven conditions folded |
| 2 Audit + plan | `Scope Files/B_LANGSTON_TWO_WORKERS_PRE_AUDIT.md` r2a at `1e29bdb38`, Langston PROCEED |
| pre-registration | `Scope Files/B_LANGSTON_TWO_WORKERS_PRE_REGISTRATION.md`, committed before any baseline figure was read; amendment A-1 |
| 4 Code review | Langston part 1 PROCEED `1568135957126058046`, part 2 PROCEED `1568140829212803113`; Coltrane concurrency pass (1)-(4) PROCEED at `dd6238954` |
| 5 CI | run `42178305136` at `f6ea3f3d3`, 4/4 per job |
| 6 Install | bridges at `06e2e8079`, restarted 2026-11-06T14:05:30Z on one worker. The P6 concurrency smoke test passed. Langston's loaded set went 143,478 → 142,325 B. Commits `a322a5a52`, `1cc3ef936`, `e05423e5a`, `9e980b42e` |
| 7 Baseline reads | 11-07 (`f3559a23f`), 11-10 (`d2f745e97`), 14-day read (`251b4a116`): the three-day gate was met on 11-14 |
| 7 Switch-on gate | dispatch `1573403067146174626`; Langston **PROCEED** `1573405021331259394` with four conditions (§4 below) |

## 3. The one-worker baseline (from the 14-day read, re-derived by Langston)

- **Qualifying days:** 11-07 (159), 11-13 (82) and 11-14 (108). Each is a count of `langston_inbound` rows in that UTC day of `/var/log/cc-discord-inbox.jsonl`, against a threshold of 80; the counting control reads 11-05 = 201. 11-16 (107) also qualified, but it falls outside the first three.
- **Text-task wait** (post → start), pooled across the three days: **n=351, median 4.63 min**. Per day: 6.29, 8.01 and 0.003 min.
- **⚠️ Langston's framing, adopted:** the pooled median is a mix of days, not a baseline. 108 of the 351 rows come from 11-14, which never queued.
  - **The tail is the quantity that matters:** **48 of 351** baseline text tasks waited **over 20 min** (27.3 % of 11-07 alone), with a maximum of 95.76 min.
  - On 11-16, 34 of 102 waited over 20 min (33.3 %); p90 47.96 min.
  - §2's "no contention to relieve" reading is therefore refuted, not available.
- **His two-worker replay** of the logged service times (an upper bound):
  - baseline over-20 count goes 48 → 4, and p90 goes 25.33 → 5.87 min;
  - on 11-16, 34 → 13. The 13 survivors are in the shared lane, the residual A-1 named.
  - Model control: the one-worker replay gives a median of 4.58 vs 4.63 logged, and an over-20 count of 47 vs 48.
- **Outcomes:**
  - text population: 345 reply and 6 timeout;
  - **all kinds: 371 reply and 7 timeout**;
  - all 18 timeouts in the log are exactly 15.0 min, the invoke ceiling;
  - replies under 40 characters: 0.
- **One worker held:** every task row before the switch-on is on `task-worker-1`, and none of the intervals overlap (796 of 796 at the 14-day read).

## 4. Langston's four switch-on conditions and how each is met

1. **The q1 BEFORE sample, enumerated before the after-side exists.** See §5.
2. **The day-7 reader says that a non-qualifying day is not a W pass.** It is in the day-7 body in §6.
3. **The flip is confirmed by read-back, not by exit code:** a `task-worker-2` row and a first overlapping interval in the task log. Recorded in §6 after the flip.
4. **The weekly usage figure is checked with PM before the flip (KD-106).** At 85 % or above, the flip waits for the weekly reset. Asked in `1573406057227755583`; the answer is recorded in §6.

## 5. q1 BEFORE sample — the last 8 Step-2/Step-4 gate verdicts on baseline-rule days before install

**Rule, written before any after-side verdict exists:**

- **Days:** the pre-registration's baseline-rule days before install, 11-04 and 11-05 (§2/§3: the only days in the 14 days before install with 80 or more text arrivals).
- **Population:** `kind == "langston_outbound"` rows dated 11-04 or 11-05 in `/var/log/cc-discord-inbox.jsonl` that do both of these:
  - carry a ruling (PROCEED, CHANGES / CHANGES NEEDED, APPROVED, SEND BACK / SENT BACK, or DISCHARGED);
  - rule on a Step-2 (pre-audit) or Step-4 (code) dispatch. A re-review that discharges that gate's conditions counts.
- **Excluded:**
  - rulings that name Step 8 or Step 11;
  - operational go/no-go calls that answer no review dispatch;
  - board-field notes that report an earlier verdict rather than rule.
- **Selection:** the last 8 by message id.

| # | message id | UTC | to | gate |
|---|---|---|---|---|
| 1 | `1568022332541505581` | 11-05 22:00:58 | OLD Claude | Step 4, increment 2 re-review: conditions DISCHARGED, PROCEED |
| 2 | `1568027617523802263` | 11-05 22:21:58 | OLD Claude | Step 4, increment 3 Part A: CHANGES-NEEDED |
| 3 | `1568029636317810811` | 11-05 22:30:00 | OLD Claude | Step 4, increment 3 Part B: CHANGES NEEDED |
| 4 | `1568031129670516767` | 11-05 22:35:56 | OLD Claude | Step 4, Part C: CHANGES-NEEDED |
| 5 | `1568034096863649823` | 11-05 22:47:42 | Infra Claude | Step 2 (card at Pre-Audit), folded pre-audit text: SEND BACK |
| 6 | `1568046395670401135` | 11-05 23:36:34 | OLD Claude | Step 4, increment 3 Part A re-review: DISCHARGED, PROCEED |
| 7 | `1568049610679656449` | 11-05 23:49:21 | OLD Claude | Step 4 re-review: GATE DISCHARGED, PROCEED |
| 8 | `1568051958571466774` | 11-05 23:58:43 | OLD Claude | Step 4, increment 3 Part B amendment at `905f5fa48`: APPROVED with two conditions |

**Excluded inside the span of the eight, with the reason:**

- `1568024554180452366`: a Step 8 ruling.
- `1568038842471288833`: a Step 11 ruling.
- `1568044465074217033`: an operational call ("let tonight's prune run"), not a gate.

Excluded just before row 1: `1568022657771905046`, a board note (Review = Approved) citing two earlier verdicts.

**Labelled `NOT RE-READ`:** the gate assignment of each row was made from the row's own text by me, with no fresh reader. Langston, or Coltrane at q1, may re-derive it from the ids. Coltrane gets each verdict's **dispatch** text and ref, never the verdict (§4).

## 6. The flip and the readers

- **Condition 4, the weekly usage figure:** PM Claude read "Weekly · all models" at **28 %**, resetting 2026-11-26 23:00Z (msg `1573406161838018747`). That is below the KD-106 85 % line, so the flip went ahead.
- **Idle check before the flip** (bridge journal, Helsinki): at 18:36:19Z the queue depth was 0 and nothing was running on either worker. The last task ended 18:32:50Z.
- **The flip:** `langston-bridge-flag one-worker off --by cc-infra` at **2026-11-20T18:36:29Z** (`T`). It printed `one-worker: on -> off (by cc-infra)`; `status` read `{"drain": false, "one-worker": false}`; the file `/etc/langston/bridge-one-worker` is gone. No restart: `_may_take` reads the flag before every take (`discord-langston-bridge.py:992-999`).
- **Condition 3, the read-back: MET, 2026-11-20T19:00:01Z.** The exit code above is not the confirmation; these rows are. Read from `/var/log/langston-tasks.jsonl` on Helsinki by `tw_readback.py` (rows with `started >= T`, T = 1795199789.5 = 18:36:29.5Z). Population: 801 rows in the file, 2 after `T`; 1 `task-worker-2` row; 1 overlapping pair. Positive control for the instrument: the same read at 18:37:45Z returned `after_T 0 worker2 0 overlap 0`, so the zero-then-one change is the flip, not a reader that always matches.
  - First `task-worker-2` row: `{"message_id": "1573408161224728628", "started": 1795200138.276, "ended": 1795200352.179, "worker": "task-worker-2", "lane": "shared", "outcome": "reply", "reply_len": 3157}` — 18:42:18Z to 18:45:52Z.
  - First overlap, its partner: `{"message_id": "1573408601089908888", "started": 1795200243.147, "ended": 1795201091.804, "worker": "task-worker-1", "lane": "batch:B-TOKEN-ECONOMY", "outcome": "reply", "reply_len": 12148}` — 18:44:03Z to 18:58:11Z. The two ran together for 109 s (18:44:03Z to 18:45:52Z), on different workers and different lanes, and both replied.
- **The three readers**, minted on staging as `deploy` in the app directory at `T`. Each has owner CC-INFRA, is resolved with evidence, and is never acked:

| reader | alert id | triggers at |
|---|---|---|
| day-3: q5/q6 stops | `5437766c-fc28-4bf2-a409-2b0d73c6d9c6` | 2026-11-23T18:36:29Z |
| day-7: W, q1-q3, q5, q6 | `ad4a3ea7-141a-4da1-9040-06bd87921f21` | 2026-11-27T18:36:29Z |
| day-21: q4 later-caught misses | `d78d017b-5724-472b-a4aa-375d90f3dd14` | 2026-12-11T18:36:29Z |

> **PREVIOUSLY STATED** (pre-registration §5): `--category observation`. **NOW:** `--category verification`. **REASON:** the alert tool refuses `observation`. The categories it will create are `ALERT_CATEGORIES` in `server/services/system-alerts.ts`, and `observation` is not among them. The first attempt with the pre-registered text returned rc=1 for all three and wrote nothing (the read-back finds exactly three rows). Only the category changed; the titles, times and owner are as registered.

**Day-7 reader body, as minted (condition 2):**

> Read /var/log/langston-tasks.jsonl on Helsinki and apply W, q1-q3, q5, q6 per Scope Files/B_LANGSTON_TWO_WORKERS_PRE_REGISTRATION.md section 4, with the q1 BEFORE sample in Batch Completion/B_LANGSTON_TWO_WORKERS_PROGRESS_REPORT.md section 5. W is graded ONLY on a qualifying day (80 or more langston_inbound text arrivals in the UTC day). A non-qualifying day is NOT a W pass: if the 7 days hold no qualifying day, W is NOT-RUN and is reported so, not passed. On a q1 fail or a q5/q6 stop run 'langston-bridge-flag one-worker on --by cc-infra'. switch-on 2026-11-20T18:36:29Z. Owner CC-INFRA. Resolve with evidence, never ack.

## 6b. The Step 9 fold and the observation (Langston C-4, msg `1573419152167665767`)

The Step 9 fold (code `021d015d4`, merged at `2b7396593`) changes which invokes happen: a self-advance now skips an item a real inbound holds, and a self-advance whose item settled or was re-held after the pick is dropped before invoking (`dropped_not_ready`). Its install restarts the bridge, at idle.

- **The observation RESTARTS at the install.** `T'` = the install time, recorded here at install. The three readers above are resolved at the install with evidence citing this section, and re-minted at `T'` +3 d, +7 d and +21 d with the same bodies and `T'` in place of `T`.
- **Why restart rather than argue per criterion:** W's worker occupancy, q5's per-day invoke denominator and q6's parked-self-advance leg all count invokes, and the fold removes exactly the duplicate invokes they would count. Showing any of them insensitive would need the number of double reviews since `T`, and nothing records that. The restart costs the hours between `T` and the install.
- **Rows between `T` and `T'` are kept and reported, labelled pre-fold, never graded.** The closed interval `[T, T')` = `[2026-11-20T18:36:29Z, 2026-11-21T00:13:33Z)` (Helsinki task log, 1,111-line snapshot sha256 `db7ddc2746ef…`, rows by `started`): **38 rows**, 20 on `task-worker-1` and 18 on `task-worker-2`; 28 text, 8 self-advance, 2 escalated; 36 `reply` and **2 `timeout`** — self-advance `adv-1573430397369581773` (started 20:26:47Z) and text `1573462006424670410` (started 22:23:17Z). The reader's control for the outcome field: the whole log holds 25 `timeout` rows, so it can see one.
- **Reader rule added by the fold:** a `dropped_not_ready` row is not an invoke. It is left out of q5's per-day invoke count and reported as its own count. It is not a q6 degraded invoke either: the item was never invoked.
- **`DEPLOY_WINDOWS.jsonl`: no row needed.** That register guards staging app deploys made by `dt-deploy`. This observation lives in the Langston bridge on Helsinki, which no `dt-deploy` touches. The only thing that disturbs it is a bridge install, and that is this batch's own, owner CC-INFRA.

## 6c. Early legacy reader and corrected day-3 arm — 2026-11-23

The graded window starts at the fold install, `T' = 2026-11-21T00:13:33Z`, so its true day-3 reader is due at `2026-11-24T00:13:33Z`. The original alert `5437766c-fc28-4bf2-a409-2b0d73c6d9c6` retained the pre-fold schedule and fired at `2026-11-23T18:41:00Z`, about five hours early. The complete task-log population at the early safety read was 88 rows started at or after `T'`; zero were `dropped_not_ready`, so the invoke population was 88. The task log held 925 rows with `started` in total, which is the file-read positive control.

| UTC day | invokes | q5 failure outcomes | q5 failure share | overlapped invokes | mean duration of overlapped invokes | q5 stop? | q6 degraded invokes | q6 stop? |
|---|---:|---:|---:|---:|---:|---|---:|---|
| 2026-11-21 | 26 | 0 | 0.000% | 12 | 329.315 s | **NO** | 0 | **NO** |
| 2026-11-22 | 62 | 1 timeout | 1.613% | 34 | 413.283 s | **NO** | 0 | **NO** |
| 2026-11-23 through 22:54Z | 0 | 0 | N/A | 0 | N/A | **NO** | 0 | **NO** |

- **q5 outcome leg:** the 2026-11-22 timeout is message `1574185381199487010`. One outcome is not more than three and 1.613% is not more than 5%, so the conjunctive stop does not fire. There were no q5 failure outcomes on 2026-11-21.
- **q5 duration leg:** 2026-11-22 has at least 20 overlapped invokes, but their 413.283 s mean is below 600 s. The overlap reader's live positive control is messages `1573508431829016618` and `1573508961045577891`, which overlapped for 412.747 s.
- **q6:** across the 88 invokes there were zero `post_failed`; all 87 replies were at least 2,202 characters, so no gate reply can be under 40 characters; and there were zero self-advance invokes, so there cannot be a self-advance parked for a missing marker. The task-log kind reader finds 15 historical self-advance rows, most recently `adv-1573462006424670410`, so the zero after `T'` is not a blind kind reader. The reader's in-memory threshold self-test also classifies a synthetic `post_failed`, a 12-character gate reply and a self-advance missing-marker row before it reads the live file.
- **Decision at the early read:** neither pre-registered q5 stop nor q6 stop had fired, and the one-worker flag remained off. This is not the day-3 completion because the replacement window had not elapsed.
- **Corrected readers:** `94c24825-f527-4aff-ae39-623ada338b19` is scheduled for exactly `T' + 3 d`; `1bb7196a-1042-44d7-89d3-966414bfc61a` for `T' + 7 d`; and `12875bf3-97b5-435c-9809-c55a00b7e002` for `T' + 21 d`. Each body names the observation restart. The three obsolete pre-fold alerts `5437766c-fc28-4bf2-a409-2b0d73c6d9c6`, `ad4a3ea7-141a-4da1-9040-06bd87921f21` and `d78d017b-5724-472b-a4aa-375d90f3dd14` are resolved with their replacement ids as evidence; none was manually acknowledged.

## 6d. True day-3 q5/q6 reader — 2026-11-24

The registered window is exactly `[2026-11-21T00:13:33Z, 2026-11-24T00:13:33Z)`. The official read ran at `2026-11-24T00:14:27Z`, after the bound. The task log held 925 rows with a numeric `started` value as the file-read positive control; 88 rows started inside the window, zero were `dropped_not_ready`, and the graded invoke population was therefore 88.

| UTC day | invokes | q5 failure outcomes | q5 failure share | overlapped invokes | mean duration of overlapped invokes | q5 stop? | q6 degraded invokes | q6 stop? |
|---|---:|---:|---:|---:|---:|---|---:|---|
| 2026-11-21 | 26 | 0 | 0.000% | 12 | 329.315 s | **NO** | 0 | **NO** |
| 2026-11-22 | 62 | 1 timeout | 1.613% | 34 | 413.283 s | **NO** | 0 | **NO** |
| 2026-11-23 | 0 | 0 | N/A | 0 | N/A | **NO** | 0 | **NO** |

- **q5:** no day had more than three failure outcomes and more than 5% failures. The only failure was the 2026-11-22 timeout. That day had at least 20 overlapped invokes, but their 413.283 s mean was below 600 s. The overlap reader's positive-control pair remained messages `1573508431829016618` and `1573508961045577891`, overlapping for 412.747 s.
- **q6:** there were zero `post_failed` outcomes; all 87 replies were at least 2,202 characters, so the gate-reply-under-40 subset is necessarily empty; and there were zero self-advance invokes in the window. The kind reader still found its historical positive control: 15 self-advance rows, most recently `adv-1573462006424670410`. Before reading the live file, its discriminator classified a synthetic post failure, 12-character reply and missing-marker self-advance.
- **Day-3 decision:** neither absolute stop fired. The one-worker flag remains off; no switch is made while Langston is off. Correct reader alert `94c24825-f527-4aff-ae39-623ada338b19` was resolved at `2026-11-24T00:16:08Z` by `codex-infra`, with pushed evidence ref `aa5d83fb7eb550eb087a41d45a5f04d9e676876e`; the resolve command was used, never the ack command. The observation continues to the day-7 reader.

## 6e. Day-7 read (alert `1bb7196a`) — read 2026-12-02, after the window

The registered window is exactly `[2026-11-21T00:13:33Z, 2026-11-28T00:13:33Z)`. The read ran on 2026-12-02, late: the alert came due 2026-11-28T00:13:33Z and was not read on time. The population is unaffected because the window is closed and the task log is append-only. Task log `/var/log/langston-tasks.jsonl` on Helsinki at the read: 1,001 lines, sha256 `51514de913c7…eccf744`. Positive control for the reader: it reproduces the §6d day-3 table exactly (26 / 62 invokes, 12 / 34 overlapped, 329.315 s / 413.283 s).

| UTC day | invokes | q5 failure outcomes | overlapped invokes | mean overlapped duration | q5 stop? | q6 degraded | q6 stop? | `langston_inbound` text arrivals | qualifying (≥ 80)? |
|---|---:|---:|---:|---:|---|---:|---|---:|---|
| 2026-11-21 | 26 | 0 | 12 | 329.315 s | **NO** | 0 | **NO** | 17 | no |
| 2026-11-22 | 62 | 1 timeout (`1574185381199487010`) | 34 | 413.283 s | **NO** | 0 | **NO** | 60 | no |
| 2026-11-23 → 11-27 | 0 | 0 | 0 | N/A | **NO** | 0 | **NO** | 0 each day | no |
| 2026-11-28 to 00:13:33Z | 0 | 0 | 0 | N/A | **NO** | 0 | **NO** | 0 | no |

- **Population:** 88 invokes in the window, zero `dropped_not_ready`. Langston was off from about 2026-11-22T23:41Z until 2026-12-01, so the last five full days hold no invokes and no arrivals.
- **q5:** no stop. One failure outcome in the whole window (the 11-22 timeout, 1 of 62 = 1.613 %), and the only day with ≥ 20 overlapped invokes has a 413.283 s mean, under 600 s.
- **q6:** no stop. Zero `post_failed`, zero gate replies under 40 characters, zero self-advance invokes in the window (historical positive control as §6d).
- **W: NOT-RUN.** No day in the window had 80 or more `langston_inbound` text arrivals (most was 60, on 11-22), so per the reader body *"if the 7 days hold no qualifying day, W is NOT-RUN and is reported so, not passed."* Reported beside it, ungraded: 75 text tasks in the window, 0 over 20 minutes, shared-lane share 58.7 %.
- **q1: NOT RUN.** The after sample is the first 8 overlapped Step-2/Step-4 gate verdicts, and the q1 instrument is a Coltrane blind second pass, which is held with the batch's other Coltrane items. No q1 fail is recorded because none was measured; this is not a q1 pass.
- **q2 / q3 (descriptive, my own reader, `NOT RE-READ`):** 120 `langston_outbound` rows in the window: 39 PROCEED, 19 send-back, 62 other (non-verdict or operational). The 58 verdicts carry 84 numbered items between them.
- **Decision at the day-7 read:** no q5 or q6 stop fired and no q1 fail was measured, so the one-worker flag stays **off** (two workers). The overall criterion (§7) is **not met**, because W is NOT-RUN — the batch stays open. *(Corrected 2026-12-02, §6f: this line first read "because W is NOT-RUN and q1 NOT RUN". q1 NOT RUN satisfies the criterion's "q1 not failed" leg; W alone blocks the close.)* Proposed to Langston: W stays open to the first qualifying day after the 2026-12-01 return (2026-12-01 held 55 arrivals; no qualifying day yet), read with the day-21 reader `12875bf3` or a fresh reader if that day falls after it. His ruling is recorded here when given.

## 6f. Langston's W ruling and the catch-up q5/q6 read — 2026-12-02

**Ruling** (Langston, `1577504106703224967`, 2026-12-02): W stays open; the proposal is approved with two conditions — a new reader, and q5/q6 read on every day, not only on the qualifying one. His re-derivations are his, cited by that id: the task-log hash matching §6e, the arrivals, and the baseline figures below.
- **Why W stays open is not a concession.** W was registered event-keyed — "the first qualifying day after switch-on" — and never had a deadline. The 7-day window was only where the read was scheduled. W has not been relaxed: the 80-arrival bar and the 20-minute mark are unchanged.
- **Coverage, not a result** (`#661` leg 2). About 1.1 working days of the after-window were measured. From 11-23 to 11-30, `cc_outbound` ran at 86 to 366 rows a day while every Langston kind was 0. His bridge unit last started 2026-12-01 08:47:05Z, `NRestarts=0`.
- **80 is reachable.** In the baseline, 8 of the 14 active days from 11-04 to 11-22 qualified (82, 90, 102, 107, 108, 159, 188, 201). On 12-01 there were 55 arrivals in a 15.2-hour part-day: 3.62 an hour against the baseline's 3.33, about 87 as a full-day equivalent.

**Catch-up q5/q6 read**, run 2026-12-02 ~02:03Z over `[2026-11-28T00:13:33Z, 2026-12-02T00:00:00Z)` with the §6e reader. The task log held 1,007 lines, sha256 `fedd377b8a63…`. Positive control: the same run reproduces the §6d/§6e day-3 rows exactly (26 / 62 invokes, 12 / 34 overlapped, 329.315 s / 413.283 s, one 11-22 timeout).

| UTC day | invokes | q5 failure outcomes | overlapped | mean overlapped | q5 stop? | q6 degraded | q6 stop? | arrivals | qualifying? |
|---|---:|---:|---:|---:|---|---:|---|---:|---|
| 2026-11-28 → 11-30 | 0 | 0 | 0 | N/A | **NO** | 0 | **NO** | 0 each day | no |
| 2026-12-01 | 64 | 3 timeouts (`1577334253643898911`, `1577396284208193717`, `1577457608816857149`) = 4.688 % | 18 | 370.694 s | **NO** | 0 | **NO** | 55 | no |

- **q5:** no stop. The 3 timeouts on 12-01 are close to the line. The stop needs both legs, and neither holds. Count leg: 3 timeouts, which is not more than 3. Rate leg: 3 / 64 = 4.688 %, which is not more than 5 %. 18 overlapped invokes is under the 20 the duration leg needs.
- **Reader trap** (Langston `1577509084285116658`): q5's count leg is *more than* 3; q6's is 3 *or more* (`PRE_REGISTRATION:27-28`). Adjacent legs, different comparators.
- **q6:** no stop. 0 `post_failed`, 0 replies under 40 characters (the shortest was 1,529), 0 self-advance invokes.
- Zero `dropped_not_ready` rows. Workers split 34 / 30. The one-worker flag is still unset: `/etc/langston/bridge-one-worker` is absent, read at the same time.
- 2026-12-02 had 19 arrivals by ~02:03Z.

**New reader:** alert **`01206ed8-01f2-45e3-a5e2-ab788a5d5989`**, owner CC-INFRA. It was first minted as `e0ed4406-6b5d-4fb8-91cb-10ab95e6c8d7`, then resolved and re-minted at 02:10Z with the body corrected per Langston `1577507133803597888`, due 2026-12-03T00:13:33Z, dedupe key `b-langston-two-workers-daily-read-2026-12-03`. It grades (a) W on the first UTC day after 2026-11-21T00:13:33Z with ≥ 80 `langston_inbound` text arrivals, and (b) q5/q6 on every UTC day from 2026-11-28T00:13:33Z up to that day.
- On a q5/q6 stop: `langston-bridge-flag one-worker on --by cc-infra`, then Kyle through PM.
- "Daily" is done by hand: each read resolves the row with evidence and mints the next day's. The alert's recurrence field is reserved in the schema and unused (`server/services/system-alerts.ts:377-378`).
- **The chain is not the guarantee** (Langston `1577507133803597888`). A manual chain has already failed here once: two of `#1074`'s weekly reads never happened. A missing day's row means the chain broke, not that the day was quiet. The guarantee is the A-2 fallback, carried by `12875bf3`, an alert that already exists. It fires on 2026-12-12T00:13:33Z whether or not any daily row was minted. The reader body says this.
- Never acked. `12875bf3` (day-21, q4) is otherwise untouched.

**The Coltrane hold on q1 — owner CC-INFRA.** No outside gate holds it. I release it by:
1. enumerating the after sample by the §5 rule: the first 8 overlapped Step-2/Step-4 gate verdicts after 2026-11-21T00:13:33Z;
2. committing that sample;
3. dispatching Coltrane with the dispatch text and the ref, never the verdict.

If the batch closes with q1 unrun, the close answers the wait question (W), not the quality question (KD-44), and the report will say so.

**Withdrawn finding:** no work. The alert-rail silence over 11-23 → 11-30 is the same stopped Langston service as the coverage gap above, not a separate fault.

## 6g. The daily reader on 2026-12-03 — W graded on its first qualifying day (alert `01206ed8`)

**Read** 2026-12-03, by Infra Claude, as root on Helsinki, over `/var/log/langston-tasks.jsonl`. Two snapshots, minutes apart, one row apart: the W read saw 1,110 lines (sha256 `b494d8c0ffab…`); the q5/q6 read at 01:34:22Z saw 1,111 (sha256 `db7ddc2746ef…`). The extra row is a 12-03 task, so no 12-02 figure below differs between them.

**The first qualifying day of the graded after-window is 2026-12-02: 117 `langston_inbound` arrivals** (bar ≥ 80). 11-21 had 17, 11-22 had 60, 11-23 → 11-30 had 0, 12-01 had 55.
- **2026-11-20 is named, not skipped.** It had 102 arrivals and the switch-on was at 18:36:29Z that day, so by the arrivals rule alone it qualifies. It is excluded because the Step 9 fold restarted the observation at `T' = 2026-11-21T00:13:33Z` (§6b): everything between `T` and `T'` is pre-fold, reported and never graded. "First qualifying day after switch-on" in this section means the first in the window that restart defines.

**W — population:** text tasks (`kind == "text"`, numeric `posted` and `started`, not `dropped_not_ready`) started in the UTC day; wait = `started − posted`, in minutes.
- **Day key.** §3's baseline assigned tasks by the UTC day they were **posted** (that key reproduces its 351 / 48 and 11-16's 102 / 34 exactly). For the four days below, the posted key and the started key give identical populations, so the table holds under either. Over the whole after-window they differ by one task (246 posted vs 247 started), which sits at the `T'` boundary.
- **p90 convention.** Nearest rank, `sorted[ceil(0.9n) − 1]`, the same convention as §3's baseline. It reproduces §3's 11-16 p90 of 47.96 min exactly (interpolation gives 47.93) and its pooled 25.33. §3's replay figure of 5.87 is Langston's model output and has not been re-derived here.

| UTC day | text tasks | median wait | p90 | over 20 min | max | shared-lane share | workers 1 / 2 |
|---|---:|---:|---:|---:|---:|---:|---|
| **2026-12-02 (graded)** | **117** | **0.002 min** | 3.961 min | **0** | 12.58 min | 54.7 % | 56 / 61 |
| 2026-12-01 | 55 | 0.002 | 2.719 | 0 | 11.90 | 58.2 % | 28 / 27 |
| 2026-11-22 | 59 | 0.002 | 2.188 | 0 | 11.85 | 61.0 % | 29 / 30 |
| 2026-11-21 | 16 | 0.002 | 0.510 | 0 | 3.08 | 50.0 % | 7 / 9 |

- **Criterion, as pre-registered:** "PASS: under 20 min on the first qualifying day after switch-on". **Outcome: 0.002 min on 2026-12-02. W PASS.**
- **Beside it:** median over the last 7 days `[11-26, 12-03)`, 172 text tasks, is 0.002 min, 0 over 20. Over the whole after-window `[11-21T00:13:33Z, 12-03)`, 247 text tasks, 0 over 20.
- **Positive control:** the same run reproduces §6e's day-7 window exactly: 75 text tasks, 0 over 20 minutes, shared-lane share 58.7 %.
- **Direction only, as §8 says:** the one-worker median was already under the mark. The tail is the real comparison: the worst wait on the qualifying day was 12.58 minutes, and no task in the whole after-window waited 20.

**q5/q6 for the new day**, with the §6e reader, same run as the control rows (11-21 and 11-22 reproduce §6d/§6e exactly):

| UTC day | invokes | q5 failure outcomes | overlapped | mean overlapped | q5 stop? | q6 degraded | q6 stop? | arrivals |
|---|---:|---:|---:|---:|---|---:|---|---:|
| 2026-12-02 | 118 | 1 timeout (`1577579532502704138`) = 0.847 % | 64 | 376.865 s | **NO** | 0 | **NO** | 117 |

- q5: the count leg (more than 3) and the rate leg (more than 5 %) both fail. The duration leg has 64 overlapped invokes (≥ 20), but the mean is 376.865 s, under 600 s.
- **Definition, used by every overlap figure in this report: two invokes overlap when their intervals intersect strictly**, i.e. `a.started < b.ended AND b.started < a.ended`. When one worker finishes a task and starts the next, it writes `ended == next started`. That is one worker running tasks in sequence, not two at once, and closed intervals would count it as overlap. The choice matters because it decides the ≥ 20 gate on the duration leg. Langston's independent re-derivation got 81 overlapped / 354.653 s with closed intervals, and exactly 64 / 376.865 s with strict ones (`1577863285120958526`).
- q6: 0 `post_failed`, 0 replies under 40 characters (shortest 1,493), 0 self-advance invokes.
- Zero `dropped_not_ready` rows across `[11-28T00:13:33Z, 12-03)`; workers 90 / 92. The one-worker flag `/etc/langston/bridge-one-worker` is absent, read at 01:34:22Z.
- **Reading, per §7's note:** 12-02 is a qualifying day with heavy overlap, so this is a non-fire of a conjunctive stop on exactly the kind of day where that is weaker evidence. **No q5/q6 stop fired.** That is not the same as saying invoke health was clean.

**What this settles:** W is graded, so the daily chain's reason for existing is gone. No q5/q6 stop fired on any day from switch-on to 2026-12-02. q1 is still NOT RUN (the Coltrane hold above). Under §7 that does not fail the overall test, but the close will say that it answers the wait question, not the quality question.
**Concurrent event, stated so it is not mistaken for a cause:** the B-TOKEN-ECONOMY P1–P3 bundle installs on the Langston host in the 2026-12-03 01:45–03:45Z window, after every figure above was read.

## 6h. Day-21 read: q4 later-caught misses (alert `12875bf3`) — read 2026-12-13, reported, not graded

**Late:** due 2026-12-12T00:13:33Z, read 2026-12-13 after the laptop restart. q4 is reported, not graded (pre-registration §4 row q4, and §7 here), so nothing in the close criterion waits on it.

**The quantity, as pre-registered:** "later-caught misses: a defect found at Step 7+ or after close in work a gate passed | gates in both windows".

**Windows.**
- BEFORE gates: Langston Step-2/Step-4 pass verdicts dated 11-04 or 11-05, the same baseline-rule days as the q1 sample (§5). Follow-up read to 2026-11-27.
- AFTER gates: pass verdicts from `T'` = 2026-11-21T00:13:33Z to the read time 2026-12-12T00:13:33Z. Follow-up read over the same span.

**Instrument 1: Langston's own later rulings** (`/var/log/cc-discord-inbox.jsonl` on Helsinki, `kind == "langston_outbound"`).
- Gates, both windows, by a keyword rule: a ruling word (PROCEED, APPROVED, DISCHARGED, CHANGES / CHANGES NEEDED, SEND BACK / SENT BACK) plus a Step-2/Step-4 word (Step 2, Step 4, pre-audit, code review, diff review). Pass verdicts:
  - BEFORE: **75**;
  - AFTER: **171**.
  A row counts as a pass when the FIRST ruling word in it is PROCEED, APPROVED or DISCHARGED. These are keyword counts, an upper bound, not the hand-classified population §5 uses. A verdict puts up to six batch ids it names (sorted) into its window's batch set; that set is 53 ids BEFORE and 107 AFTER, and it also holds some non-batch tokens the id pattern matches (for example `BLOCKER-1`), which only widen it.
- Later rulings: in the first 1,500 characters, a late-stage word (Step 7, 8, 9 or 11; post-close; after close; reopen) and a negative word (CHANGES, SEND BACK / SENT BACK, NOT CONFIRMED, NOT VERIFIED, FAIL, REJECT, defect, regression, broke, wrong), on a batch in that window's set, dated inside the follow-up span.
  - Candidates: **15 BEFORE, 13 AFTER**.
  - One ruling, `1574059564003754106`, falls in both spans. Its gates passed on 11-05 (`1567830296206901349`, `1567846333862121483`), so it counts as BEFORE.
  - I read each candidate by hand and classified it.

| window | later-caught miss in gated work | ruling | what was caught |
|---|---|---|---|
| BEFORE | spec | `1574059564003754106` (11-22, Step 8) | B-XSTOCK-CORRELATION-COLLECT: the pre-registered denominator ruling was "VOID AS SPECIFIED"; two body corrections; one new finding |
| BEFORE | document | `1568024554180452366` (11-05, Step 8) | B-VTS-NO-DECISION-VALVE: (f)'s attribution sent back, two change-list corrections; "Not a bounce of the result" |
| BEFORE | document | `1568038842471288833` (11-05, Step 11) | B-CLOSE-WRITER-COSTS: one word wrong at six sites |
| BEFORE | document | `1568249931809030237` (11-06, Step 11) | B-BOOK-STATE-RESTART-DURABLE: one cell in the running plan to flip |
| AFTER | — | — | none found |

- **The other candidates are not misses:**
  - Step-2 or Step-4 CHANGES caught at the gate itself, which is the gate working;
  - Step-8 PROCEEDs that list only non-failures (for example B-NEW-40, `1573704029442412579`);
  - a register recount (`1578897641956311052`), which is not the batch's own work.
- **Result, two raw counts and not a rate:** BEFORE gated work has **4** later-caught misses (1 spec, 3 document, 0 code) and AFTER gated work has **0**, and that AFTER zero is censored, because an AFTER gate passed late in the window has had only days to surface a later catch while every BEFORE gate has had 21 days or more. The 75 and 171 above are keyword upper bounds on the gates, drawn by a broader rule than the candidate rule that produced these counts, so neither count is divided by them and the pair is not an improvement figure (Langston, `1581612927960621118` item 3, condition (i)).
- **Positive control:** the same rule returns the BEFORE rows above, so it can see a later-caught ruling. The AFTER zero comes from an instrument shown able to return one.

**Instrument 2: `MISTAKE:` trailers** (rule 28.a). These are commits on `origin/migration/aws-supabase` whose `[batch-id]` is in that window's gated set.
- Candidates, unclassified: **144** dated 11-04 to 11-26, and **166** dated 11-21 to 12-12.
- **Not used for the count.** A trailer records a session's own wrong claim (a citation, a count, a word) and does not say which step found it. Most are not defects in gated work. Counting them would answer a different question.

**What this does not establish:**
- **Censoring.** BEFORE gates have had 21 days or more to surface a later catch. An AFTER gate passed late in the window has had only days, and many AFTER batches have not reached Step 7 yet. An AFTER zero at day +21 is therefore weaker than a BEFORE count.
- **Different work.** The two windows hold different batches with a different mix. A difference in counts is not an effect of the second worker.
- **Reach.** Neither instrument sees a defect a session found after close if that session neither drew a Langston ruling nor wrote a trailer. Instrument 1 also misses a ruling whose late-stage or negative word falls after its first 1,500 characters.
- **`NOT RE-READ`:** the classification is mine, from each ruling's own text. q4 changes no decision, so it was not given a fresh reader. Langston can re-derive it from the message ids and the two rules above.

## 6i. Step 9 — the file-name lane rule (2026-12-27)

A dispatch that named a document in its opening opened a lane for a batch it was not about. The fix (`3c2abd18d`, `a2f2b5006`, carries `8901498a6`) stops a file or folder name counting as a batch id; Langston PROCEED `1586839138186043543`. Full record: change list, "Step 9 — the file-name lane rule". The known gap (a path naming the task's own batch now goes to `shared`) is recorded on `#1248`. No registered read was open, so the restart counts for nothing. Installed 2026-12-27T22:18:57Z (change list for the receipt).

## 6j. q1 AFTER sample — enumerated by the §5 rule (2026-12-27)

**Rule (§5, written 2026-12-02, before this enumeration):** the first 8 overlapped Step-2/Step-4 gate verdicts after
2026-11-21T00:13:33Z, in message-id order. "Overlapped" is the pre-registration's §1 definition: another task's
[start, end] in `/var/log/langston-tasks.jsonl` intersects this one's. The inclusion and exclusion terms are §5's.

**How it was read:** a script on Helsinki took every `text`/`reply` task in `/var/log/langston-tasks.jsonl` posted after
the cut, kept the overlapped ones, joined each to its reply in `/var/log/cc-discord-inbox.jsonl` (`langston_outbound`
with `reply_to` = the task's message id), kept those whose reply carries a ruling word, and printed the dispatch and
the reply heads in message-id order. The 16 task rows with no post time are all `self_advance`, so the text-only filter
excludes them anyway. Gate assignment was then made by me from each dispatch's own text.

| # | dispatch id | UTC | lane | gate |
|---|---|---|---|---|
| 1 | `1573508431829016618` | 11-21 01:20:44 | batch:B-XSTOCK-BAR-AVAILABILITY | Step 4, R7d diff |
| 2 | `1573658829516701818` | 11-21 11:18:22 | batch:B-WORKFLOW-IMPROVE | Step 4, gate 3 (re-sent) |
| 3 | `1574042286751219743` | 11-22 12:42:05 | shared | Step 2, B-DB-READONLY-ROLE merged audit and plan |
| 4 | `1574047891704778783` | 11-22 13:04:21 | batch:B-XSTOCK-BAR-AVAILABILITY | Step 4, R2' |
| 5 | `1574047926240546889` | 11-22 13:04:30 | shared | Step 4, B-DB-READONLY-ROLE CI carrier `5c3dc612a` |
| 6 | `1574056968786550969` | 11-22 13:40:25 | shared | Step 2, B-AI-BRIEF-OFF |
| 7 | `1574076675421896847` | 11-22 14:58:44 | batch:B-XSTOCK-BAR-AVAILABILITY | Step 4, R2' round 2 at `9876582f9` |
| 8 | `1574076759333142670` | 11-22 14:59:04 | shared | Step 2, B-DB-REGIME-ENUM-ALIGN |

The ids are the DISPATCHES (what Coltrane gets, with their refs); each verdict is the `langston_outbound` row whose
`reply_to` is that id.

**Excluded inside the span, with the reason** (overlapped, ruling-bearing, not a Step-2/Step-4 gate):
- Step 8: `1573508961045577891`, `1573523237197971617`, `1574020007661408428`, `1574030166592852089`, `1574057357732876359`.
- Step 11: `1573523343531970735`, `1574021724092104876`, `1574043238854041745`, `1574048480530272419` (a close follow-up).
- Step 1 scope rulings: `1574033119823274039`, `1574047972746985493`, `1574051982111678506`.
- `1573661002971611199`: a withdrawal; Langston replies that there is nothing to rule on.

**Labelled `NOT RE-READ`:** as at §5, the gate assignment is mine, from each row's own text. Coltrane or Langston may
re-derive it from the ids.

**State:** the sample is fixed. The q1 pass itself (Coltrane, blind, 8 + 8 dispatches) is NOT RUN. Whether to run it
goes to Kyle through PM, because Kyle's standing rule is that he requests Coltrane unless he assigns others.

## 7. The pre-registered close criterion (quoted from `B_LANGSTON_TWO_WORKERS_PRE_REGISTRATION.md` §4, unchanged)

- **W:** "PASS: under 20 min on the first qualifying day after switch-on"; the 7-day median is reported beside it. Per A-1, a miss is read beside the after-window's shared-lane share.
- **q5:** "STOP (absolute): more than 3 such outcomes in a UTC day AND more than 5 % of that day's invokes; or the mean overlapped invoke over 600 s on a day with ≥ 20 overlapped invokes".
- **q6:** "STOP (absolute): 3 or more in a UTC day".
- **q1:** "FAIL if after exceeds before by 3 or more". Coltrane gets the dispatch text and the ref, never the verdict.
- **Overall:** "PASS = W met AND no q5/q6 stop tripped AND q1 not failed." A q5/q6 stop sets the one-worker flag at once; a q1 fail sets it at the day-7 read. Either goes to Kyle through PM with the numbers. q2-q4 are reported, not graded; q4 is read at day +21.
- **How a q5 non-fire reads** (Langston `1577509084285116658`; no criterion or threshold changes). The q5 stop is conjunctive, so its rate leg gets harder to trip as a day gets busier. On 12-01's 64 invokes, 4 timeouts would trip it (6.25 %). On a qualifying day, 80 arrivals is about 93 invokes at 12-01's ratio (64 invokes / 55 arrivals); there 4 timeouts is 4.30 % and does not trip it, and it takes 5 (5.38 %). The qualifying days are the ones W is graded on and where overlap is highest. So a q5 non-fire on a qualifying day is weaker evidence than one on a quiet day, and the close will say "no q5/q6 stop fired", never "invoke health was clean".

## 8. What is unproven

- **Invoke health under concurrency (q5/q6):** no invoke has overlapped before the switch-on, so the day-3 read is the first data of any kind.
- **W can say a direction only:** the pooled one-worker median is already under the 20-min mark. The tail (over-20 count, p90) carries the real comparison and is reported beside W, ungraded.
- **The replay assumes unchanged service times,** and concurrency can lengthen them. q5's mean-overlapped-invoke rule is what would show it.
- **Three of q5/q6's failure outcomes have never been seen live.** Across the whole task log only two `outcome` values have ever been written: `reply` (1,086) and `timeout` (25), counted by Langston at the 1,111-line snapshot (`1577863285120958526`). `bridge_error`, `worker_error` and `post_failed` have never fired, so for those three the only proof that the reader would see one is §6d's synthetic discriminator. That is a test of the reader's logic, not evidence that the bridge writes those values the way the reader expects.
- **A 7-day after-window may hold no qualifying day.** Only 4 of the 14 baseline-window days qualified. W is then NOT-RUN, not passed (condition 2).

## 9. Governance files changed so far

- `Scope Files/B_LANGSTON_TWO_WORKERS_SCOPE.md`, `..._PRE_AUDIT.md`, `..._PRE_REGISTRATION.md`
- `Change Lists/B_LANGSTON_TWO_WORKERS_CHANGE_LIST.md`
- `GOVERNANCE_EXCEPTIONS.md`: the declared-open row since 2026-11-06T14:05:30Z (re-justified 2026-12-27)
- `SPRINT_TO_LIVE_PLAN.md`: row 4a
- `RUNNING_ISSUES.md` `#1248`: the Step-9 lane rule's accepted gap (2026-12-27)
- Langston's `MEMORY.md`: delivery-board section shortened, retry recipe (Step 6)
- this report

Owed at Step 10: `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, the System Impact Map (the bridge, the task log, the flags). The System Manual is judged N/A (comms only), recorded as an `na-skip` row for Langston to confirm.
