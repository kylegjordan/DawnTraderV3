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

## 6b. The Step 9 fold and the observation (Langston C-4 and follow-up, msgs `1573419152167665767` and `1573434443270721617`)

The Step 9 fold (code `021d015d4`, merged at `2b7396593`) changes which invokes happen: a self-advance now skips an item a real inbound holds, and a self-advance whose item settled or was re-held after the pick is dropped before invoking (`dropped_not_ready`). Its install restarts the bridge, at idle.

- **The observation restarted at `T' = 2026-11-21T00:13:33Z`.** The Helsinki journal records the old bridge stopping at 00:13:33.291Z and the new process starting at 00:13:45.670Z. The legacy readers stayed scheduled at the original times through the early November 23 day-3 wake. The subsequent correction resolved all three and registered their replacements at `T'` +3 d, +7 d and +21 d with the restarted boundary in each body (§6c).
- **Why restart.** Langston accepted a clean window for the changed invoke population. The 11 pre-fold rows available for the first report were a partial sample and could not complete the three-day read. The task log already supported a duplicate-attempt count by pairing self-advance IDs with original invocations. Those rows are retained as pre-fold evidence outside the restarted grade.
- **Pre-fold stop check.** The full `[2026-11-20T18:36:29.500Z, T')` read contains 38 invokes, of which 37 started November 20 UTC and one November 21. On November 20, both failures were timeouts (2/37), and the 32 overlapped invokes averaged 459.245 s. The November 21 row was a reply with no overlap. Across both days there were no `post_failed` outcomes, the shortest of 36 replies was 1,306 characters, and all seven completed self-advance replies have same-ID queue markers in the retained outbound, including the retry after a timeout. The eighth self-advance timed out before it could post a reply. Neither pre-registered STOP tripped before the fold.
- **Reader rule added by the fold:** a `dropped_not_ready` row is not an invoke. It is left out of q5's per-day invoke count and reported as its own count. It is not a q6 degraded invoke either: the item was never invoked.
- **Duplicate-pair criterion from `T'`.** The reviewer added a daily report trigger at one or more self-advance invocations on an already replied item. A previously successful real invocation followed by another `reply` can pass the q5/q6 checks. Apply Amendment A-2 of the pre-registration. Report paired attempts and their outcomes so a timeout on the second invocation stays distinct from a second posted reply.
- **Pair readback.** The 925 retained task rows with numeric start times include eight pre-fold self-advances, all on November 20 UTC. Seven paired with an earlier real `reply` on the same ID and six posted a second reply. The fourth item Langston saw in flight (`1573430397369581773`) timed out on the self-advance. The remaining self-advance (`1573462006424670410`) followed a real `timeout`. It is the in-window exclusion control. The known duplicate (`1573408601089908888`) is the inclusion control and both replies are visible in the Helsinki journal. In `[T', 2026-11-28T00:13:33Z)`, none of the 88 invokes was a self-advance and no pair met the daily report threshold. That window supplies no natural exercise of the self-advance path.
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

## 6e. Day-7 quality evidence checkpoint — 2026-11-28

Read-only join of the retained Helsinki Discord inbox and task log. Day 7 ends at `2026-11-28T00:13:33Z`, seven days after the fold at `2026-11-21T00:13:33Z`. W stays **NOT RUN** (whole UTC-day arrival check already recorded: 76 total, at most 60 in a day against the 80 threshold). The exact timestamp window contains 75 text arrivals, including 15 on November 21 and 60 on November 22. Across 88 post-fold invokes, 46 overlapped. The intersection calculation found the established control `1573508431829016618` / `1573508961045577891` (412.747 s).

**q1 intake for the owner.** The before IDs are the eight fixed in §5. The after IDs are the first eight Step 2 or Step 4 gate verdicts in response message-ID order whose dispatch matches an overlapping invoke. The Step 8 response `1573510997195362315` and the Step 1 approval `1574052660531695717` (which mentions advancing to Step 2) are exclusion controls. Join each response to the exact dispatch ID and scope. A single ref can carry distinct gates.

| Side | Step | Dispatch ID | Verdict ID | Dispatch ref | Gate |
|---|---:|---|---|---|---|
| Before | 4 | `1568002687960743959` | `1568022332541505581` | `42a06e8d4` | Close Writer Costs inc 2 |
| Before | 4 | `1568009209067479214` | `1568027617523802263` | `b919b300b` | Close Writer Costs inc 3 A |
| Before | 4 | `1568009968655794291` | `1568029636317810811` | `b919b300b` | Close Writer Costs inc 3 B |
| Before | 4 | `1568010057218658489` | `1568031129670516767` | `b919b300b` | Close Writer Costs inc 3 C |
| Before | 2 | `1568010754999713804` | `1568034096863649823` | `d4c52b4c8` | Token Watch Follow-up Memory |
| Before | 4 | `1568029515236778150` | `1568046395670401135` | `60383840d` | Close Writer Costs inc 3 A re-review |
| Before | 4 | `1568033020932530311` | `1568049610679656449` | `6738d3b0a` | Close Writer Costs inc 3 C re-review |
| Before | 4 | `1568034872256233593` | `1568051958571466774` | `905f5fa48` | Close Writer Costs inc 3 B amendment |
| After | 4 | `1573508431829016618` | `1573510671549595761` | `c21c1502a` | xStock Bar Availability R7d |
| After | 4 | `1573658829516701818` | `1573662327868235786` | `b3bde2575` | Workflow Improve gate 3 |
| After | 2 | `1574042286751219743` | `1574043921418420305` | `1e774ac1f` | DB Readonly Role plan |
| After | 4 | `1574047926240546889` | `1574050947825672303` | `5c3dc612a` | DB Readonly Role test carrier |
| After | 4 | `1574047891704778783` | `1574051179325817044` | `052572603` | xStock Bar Availability R2′ round 1 |
| After | 2 | `1574056968786550969` | `1574059372915593276` | `5e3a34cec` | AI Brief Off plan |
| After | 2 | `1574076759333142670` | `1574079163512651828` | `9876582f9` | DB Regime Enum Align plan |
| After | 4 | `1574076675421896847` | `1574079693408305166` | `9876582f9` | xStock Bar Availability R2′ round 2 |

**q1 remains unscored.** The next authorized blind pass needs each original dispatch and its exact reviewed object. Withhold Langston's judgments, this owner ledger and the comparative tally. Verify full commit identity and exact object access first. Two observed cross-item disclosures need a blind-review disposition: DB Readonly Role's Step 4 request quotes the selected Step 2 ruling, and the xStock R2′ round 2 request cites the selected round 1 send-back. Both requests are pinned above.

**q2 and q3 screening.** The two registered baseline days have 343 retained Langston outbound messages outside the alert lane, including 288 linked to requests in the bounded inbox read. The seven-day post-fold window has 88, including 75 linked to text invokes. These are candidate-message counts. Exclude timeout notice `1574189163849322527`, linked to dispatch `1574185381199487010`. Confirm the step, gate and outcome from the request and ruling before counting a verdict.

- **q2 classification control, the 16 pinned q1 cases only:** before Step 2: 1 returned of 1; before Step 4: 3 of 7. After Step 2: 0 of 3; after Step 4: 1 of 5. The counted outcome is an explicit SEND BACK or CHANGES NEEDED. PROCEED with conditions remains PROCEED. The sole after return in this subset is xStock R2′ round 1 `1574051179325817044`. The two samples use different selection rules. The full per-gate-type rates remain open.
- **q3 numbered-entry controls:** the three pinned after Step 2 cases list four named conditions (DB Readonly Role `1574043921418420305`), five (AI Brief Off `1574059372915593276`), and seven entries under Conditions (DB Regime Enum Align `1574079163512651828`, including a citation correction in item 7). Scope these counts to the stated condition blocks. Some rulings attach other items or report a second gate in the same message. The full per-review count remains open.

**Return point.** Finish classifying retained responses by gate and outcome, then count gate-scoped named conditions, must-fixes and blockers from the adjudicated population. Keep the no-qualifying-day context explicit in the descriptive q2/q3 results. Keep `1bb7196a-1042-44d7-89d3-966414bfc61a` active and unacknowledged until the required disposition is evidenced. Retain the prior no-stop result, the day-21 q4 return, and the 14:55Z Birth Cap and P10 safe-lock reads.

## 6f. Retained day-7 verdict counts — 2026-11-28

Continued from `8cec8e42a`. I joined each reply to its original request. The 343 baseline and 88 post-fold outbounds screened in §6e contained 55 and 13 alert-origin replies respectively, as shown by the original inbox event type. The remaining text populations were 288 baseline and 75 post-fold messages, including the one post-fold timeout notice. Review bodies and original requests supplied the classifications. The counted pairs below each have unique dispatch and verdict IDs.

**q2, sent-back reviews.** Counted a return when the response returned the submitted gate for changes, including AMEND where the gate was held and the same work came back for review. Counted an advance when the response authorized the next step or explicitly discharged the reviewed condition. Approval with a binding condition can still advance. Retained a joint Steps 1+2 advance as one decision. Excluded alert work, status receipts, duplicate rulings, stale-object non-rulings and the timeout. Mixed outcomes or unclear disposition remain unassigned. Each cell is returns / classifiable decisions.

| Gate | Nov 4–5 baseline | Seven days from the Nov 21 fold |
|---|---:|---:|
| Step 1 | 22/40 | 1/5 |
| Step 2 | 32/52 | 2/6 |
| Joint Steps 1 and 2 | — | 0/1 |
| Step 3 | 1/1 | — |
| Step 4 | 29/84 | 6/22 |
| Step 6 | 0/1 | — |
| Step 7 | 0/1 | — |
| Step 8 | 1/4 | 0/7 |
| Step 9 | 6/19 | — |
| Step 10 | — | 0/1 |
| Step 11 | 2/4 | 0/4 |
| Named decision or verification | 3/14 | 0/4 |
| **All classifiable decisions** | **96/220** | **9/50** |

Reconciliation: of 288 baseline text replies, 220 have a classifiable decision, seven have an unassigned outcome and 61 are outside the decision count. Of 75 post-fold replies, 50 have a classifiable decision, five have an unassigned outcome and 20 are outside the decision count. The scope check detects the installer send-back `1567699483905491096` even though it also discharges an earlier blocker. It records `1568038842471288833` as an advance because the ruling explicitly authorizes closing with the two conditions. Board-only note `1568022657771905046` and timeout notice `1574189163849322527` control the exclusions.

- Baseline unassigned: `1567517585283747923`, `1567917879985307649`, `1567821413388263579`, `1567937981027852422`, `1567936210167406635`, `1568001457481850952`, `1568039856184234016`.
- Post-fold unassigned: `1573661772844367984`, `1573672336627081260`, `1574057040039383166`, `1574063200104620034`, `1574066755746144439`. The two Workflow Improve messages `1574063200104620034` and `1574066755746144439` demonstrate why single-message outcomes can understate the number of individually ruled gates.

**q3, required fixes.** Tally explicit new conditions, must-fixes, blockers or equivalent required clauses in unambiguous sections of the corresponding verdicts. For a mixed description, credit only the supported subtotal. The exact after Step 2 controls in §6e contribute 4, 5 and 7 respectively. This supports **at least 218 requirements in 99 of the 220 classified baseline reviews** and **at least 69 in 31 of the 50 classified after reviews**. The other 121 and 19 reviews have no credited subtotal in this pass. Treat these as partial counts with different coverage. The full-population q3 denominator and the treatment of compound q2 rulings remain open.

**Blind-review exposures, owner-side only.** DB Readonly Role Step 4 dispatch `1574047926240546889` identifies and summarizes the selected Step 2 verdict `1574043921418420305`. xStock Bar Availability R2′ round 2 dispatch `1574076675421896847` explicitly labels the selected round 1 code ref `052572603` as sent back, whose verdict is `1574051179325817044`. Preserve the registered sample. Before a later authorized blind re-review, settle how to withhold both earlier judgments while retaining the original request and exact artifact. The day-7 reminder remains active. W stays **NOT RUN** and q1 remains unscored.

<details>
<summary>Verdict IDs and credited required-fix subtotals</summary>

Each q2 group gives side, gate, and outcome (`a` advances, `r` returns). The q3 lines give each credited verdict ID and its counted subtotal.

```text
before 1 r | 1567521219266478111, 1567529338738315294, 1567534948917842022, 1567540787254665330, 1567550699208974379, 1567651432465694905, 1567695571857445036, 1567697256822612119, 1567705271541964941, 1567707795934154773, 1567714839605026837, 1567726908706267307, 1567738086719226017, 1567740446040391761, 1567758689841057974, 1567768042765688913, 1567774600543076413, 1567791399078727681, 1567803028747067413, 1567932423340302519, 1567943574400671785, 1567949281980059832
before 1 a | 1567524299475128411, 1567533511290658958, 1567555572532904057, 1567616707785400442, 1567659342986219551, 1567663142408814754, 1567691953825648721, 1567716407930650865, 1567718439328419861, 1567728936526544948, 1567749887875874878, 1567782618563346474, 1567760617870458931, 1567810312579842129, 1567818442730373241, 1567819543483781191, 1567838501301657644, 1567964250817826847
before 2 r | 1567564193547419820, 1567569509236084848, 1567572349421887549, 1567625112663105628, 1567633812358168728, 1567683726610141278, 1567710773030158337, 1567731381696733356, 1567742424087007294, 1567744485407072270, 1567754818213388407, 1567766233036759182, 1567776471974551654, 1567806611383263256, 1567823333649555470, 1567834671784402955, 1567836849035018331, 1567843791597994065, 1567849278288691271, 1567856006451433513, 1567866671425658892, 1567869171407257653, 1567896988127862805, 1567925117634216007, 1567926800720461897, 1567853940068978853, 1567939575660286008, 1567941147131650049, 1567946743960567900, 1567948089954803724, 1568009271143301263, 1568034096863649823
before 2 a | 1567537646564282402, 1567543503125225484, 1567578428968800338, 1567642547210166355, 1567693563855249539, 1567746144032002089, 1567763959790960641, 1567777711483789496, 1567787624616165478, 1567788637708488716, 1567796287091249224, 1567827634472353949, 1567846333862121483, 1567852903098621963, 1567861180708552766, 1567868122961289359, 1567876715919708241, 1567951856443859107, 1567950260574093333, 1567990046483550260
before 3 r | 1567875494190387261
before 4 r | 1567554396764639323, 1567558430317609021, 1567560782059933870, 1567591916714070107, 1567597154594193532, 1567601313414385736, 1567608299388670084, 1567619542614679563, 1567699483905491096, 1567712807875641464, 1567734075228164158, 1567747761950953613, 1567762650446823505, 1567771738958209025, 1567804765252100148, 1567881225975242864, 1567907580712583189, 1567983094827454467, 1568032556840910878, 1567972172696260735, 1567978568883900437, 1567984648066302014, 1567987113755021363, 1568027617523802263, 1568029636317810811, 1568031129670516767, 1568017619670532197, 1568043178555084913, 1568048262236344332
before 4 a | 1567565555425349674, 1567594087211729077, 1567613844035993695, 1567626035187679307, 1567627211631104161, 1567653240508645439, 1567567816284967055, 1567665455462617221, 1567669347781058611, 1567671267354480844, 1567672751295299672, 1567676755483959399, 1567720627597742214, 1567753951250481163, 1567755243557617757, 1567756556085235813, 1567769614941683843, 1567770440745623603, 1567781025021689877, 1567785061938372619, 1567792564575150111, 1567794709449932831, 1567797509039071283, 1567812863228121129, 1567815036813049948, 1567821039134572646, 1567830296206901349, 1567841780173508732, 1567860060695166998, 1567895376227205141, 1567911217417429013, 1567914990663368846, 1567922245471572149, 1567930379875258391, 1567933629752025189, 1567935567952613547, 1567941994788167751, 1567970027993440440, 1567976947374493849, 1567980961357103237, 1567988485317595317, 1567991429882581137, 1567994585123393633, 1567995978781294729, 1567999771413717092, 1568003135904153661, 1568005155797082183, 1568009642540273898, 1568013302376824903, 1568019910943055873, 1568022332541505581, 1568046395670401135, 1568049610679656449, 1568051958571466774, 1568050477927628924
before 6 a | 1568044465074217033
before 7 a | 1567963228695306344
before 8 r | 1568024554180452366
before 8 a | 1567661575106732106, 1567723845232894043, 1567890615553884191
before 9 r | 1567531639863775323, 1567612522608205978, 1567640714932781179, 1567674307012722859, 1567688723901186089, 1567709296769106041
before 9 a | 1567539158149505065, 1567546052301820018, 1567570609565601897, 1567583539611050217, 1567617584625487933, 1567637016080818357, 1567638380294971494, 1567646898255437905, 1567589632500310020, 1567701036053958808, 1567722211014352968, 1567729914176741487, 1567808314014699543
before 11 r | 1567728320269910067, 1568011991853826113
before 11 a | 1567736340664156171, 1568038842471288833
before other r | 1567664249864585348, 1567799833052323884, 1567864849642430517
before other a | 1567545452822397041, 1567632382973182003, 1567646384113459401, 1567657487803359314, 1567666376896684093, 1567732396894326918, 1567784012456525834, 1567918870788968580, 1567919847646564376, 1568020720724869231, 1568035338020987028
after 1 r | 1574035433191641152
after 1 a | 1574025526216101932, 1574052660531695717, 1574054372231483554, 1574101555827970152
after 2 r | 1574114943853142089, 1574118566813237361
after 2 a | 1574043921418420305, 1574059372915593276, 1574079163512651828, 1574123287120846969
after 1+2 a | 1574139970585886853
after 4 r | 1574051179325817044, 1574106681376374899, 1574121127553269781, 1574194767422562547, 1574196864100864091, 1574086571139793078
after 4 a | 1573496821119062017, 1573510671549595761, 1573662327868235786, 1573682180478075051, 1574013031460110468, 1574050947825672303, 1574070046152462520, 1574079693408305166, 1574095950950047877, 1574112442152386662, 1574144582826856609, 1574155338159231140, 1574165403054383175, 1574167979351085170, 1574191290420039731, 1574197973225574631
after 8 a | 1573492888678043812, 1573510997195362315, 1573525095614251190, 1573704029442412579, 1574021946004475926, 1574033312454811761, 1574059564003754106
after 10 a | 1574017339178094613
after 11 a | 1573524419488391220, 1574023561394266153, 1574044299778195468, 1574087675890114686
after other a | 1573515420814540851, 1574004423271649361, 1574029007144620194, 1574139474831478838

before | 1567524299475128411=1 1567529338738315294=1 1567533511290658958=2 1567537646564282402=6 1567539158149505065=1 1567540787254665330=3
before | 1567543503125225484=3 1567550699208974379=1 1567554396764639323=3 1567555572532904057=1 1567564193547419820=4 1567567816284967055=1
before | 1567570609565601897=2 1567572349421887549=2 1567578428968800338=4 1567589632500310020=2 1567591916714070107=3 1567601313414385736=2
before | 1567608299388670084=1 1567616707785400442=6 1567632382973182003=2 1567637016080818357=1 1567638380294971494=1 1567653240508645439=3
before | 1567659342986219551=4 1567663142408814754=1 1567669347781058611=3 1567672751295299672=3 1567676755483959399=3 1567691953825648721=3
before | 1567693563855249539=3 1567699483905491096=1 1567714839605026837=5 1567718439328419861=2 1567722211014352968=1 1567726908706267307=1
before | 1567729914176741487=3 1567731381696733356=1 1567732396894326918=3 1567740446040391761=5 1567742424087007294=1 1567746144032002089=3
before | 1567747761950953613=1 1567753951250481163=2 1567758689841057974=1 1567760617870458931=3 1567763959790960641=1 1567766233036759182=1
before | 1567769614941683843=1 1567771738958209025=2 1567774600543076413=3 1567776471974551654=2 1567781025021689877=2 1567784012456525834=2
before | 1567796287091249224=1 1567803028747067413=2 1567806611383263256=3 1567812863228121129=2 1567818442730373241=5 1567821039134572646=2
before | 1567830296206901349=2 1567838501301657644=6 1567843791597994065=2 1567849278288691271=4 1567852903098621963=2 1567860060695166998=3
before | 1567861180708552766=3 1567868122961289359=2 1567876715919708241=2 1567881225975242864=1 1567895376227205141=1 1567911217417429013=3
before | 1567939575660286008=2 1567943574400671785=1 1567948089954803724=1 1567950260574093333=1 1567951856443859107=2 1567970027993440440=1
before | 1567976947374493849=3 1567978568883900437=1 1567980961357103237=3 1567983094827454467=1 1567984648066302014=3 1567987113755021363=1
before | 1567990046483550260=4 1567991429882581137=2 1567994585123393633=3 1567995978781294729=1 1567999771413717092=2 1568017619670532197=1
before | 1568020720724869231=1 1568024554180452366=2 1568031129670516767=3 1568032556840910878=1 1568038842471288833=2 1568043178555084913=1
before | 1568044465074217033=2 1568048262236344332=2 1568051958571466774=2
after | 1573510671549595761=1 1573524419488391220=2 1573662327868235786=2 1574017339178094613=2 1574021946004475926=1 1574023561394266153=1
after | 1574025526216101932=3 1574029007144620194=4 1574035433191641152=1 1574043921418420305=4 1574050947825672303=1 1574052660531695717=4
after | 1574059372915593276=5 1574059564003754106=2 1574070046152462520=2 1574079163512651828=7 1574079693408305166=2 1574087675890114686=2
after | 1574106681376374899=1 1574114943853142089=1 1574118566813237361=3 1574121127553269781=1 1574123287120846969=3 1574139474831478838=3
after | 1574139970585886853=3 1574144582826856609=2 1574155338159231140=1 1574191290420039731=1 1574194767422562547=1 1574196864100864091=2
after | 1574197973225574631=1
```
</details>

Step 9 return: adjudicate the 12 compound or conditional replies, then complete the q3 required-fix review where the retained source supports it. Keep the existing 14:55 UTC Birth Cap return and the P10 safe-lock gate.

## 6g. Second retained-evidence pass — 2026-11-28

Using the same recorded population and counting rule, the second q3 pass found 57 additional explicit required items in 15 baseline reviews and 59 in the 19 remaining classified post-fold reviews. Within the original §6f population, the verified lower bound is now **275 requirements across 114 of 220 baseline reviews** and **128 across all 50 classified post-fold reviews**. The baseline still has 106 reviews with no scored subtotal. The count keeps definite obligations, including record corrections where explicitly requested. Restated earlier conditions and ambiguous subclauses receive no added credit here.

| Window | Additional per-verdict subtotals |
|---|---|
| Before | `1567619542614679563` = 3, `1567626035187679307` = 3, `1567646384113459401` = 2, `1567666376896684093` = 3, `1567701036053958808` = 3, `1567707795934154773` = 5, `1567819543483781191` = 2, `1567836849035018331` = 7, `1567896988127862805` = 6, `1567925117634216007` = 5, `1567933629752025189` = 2, `1567972172696260735` = 4, `1568005155797082183` = 3, `1568029636317810811` = 4, `1568034096863649823` = 5 |
| After | `1573492888678043812` = 2, `1573496821119062017` = 2, `1573510997195362315` = 4, `1573515420814540851` = 2, `1573525095614251190` = 3, `1573682180478075051` = 5, `1573704029442412579` = 3, `1574004423271649361` = 4, `1574013031460110468` = 3, `1574033312454811761` = 5, `1574044299778195468` = 1, `1574051179325817044` = 3, `1574054372231483554` = 4, `1574086571139793078` = 6, `1574095950950047877` = 2, `1574101555827970152` = 7, `1574112442152386662` = 1, `1574165403054383175` = 1, `1574167979351085170` = 1 |

The original q2 table uses one top-level verdict per reply. On re-read, baseline `1567917879985307649` is a definite Step 4 return: the review field was sent back and approval required a fresh read of C-1 to C-3. This raises the baseline to **97 returns in 221 single-outcome decisions**, including 30 in 85 at Step 4. The verified baseline q3 lower bound inside this newly admitted population is 278 requirements in 115 of 221 reviews, including those three conditions.

Three previously unassigned post-fold replies contain separable gates. `1574057040039383166` supplies a Step 11 advance and three Step 4 decisions (one advance, two returns). `1574063200104620034` supplies two Step 4 advances and one Step 4 return, with F-A through F-D one candidate and F-I a newly surfaced item. `1574066755746144439` supplies two Step 4 advances. With these nine separately scoped gates, the expanded post-fold q2 read is **12 returns in 59 adjudicated gates**. The compound replies' item totals are still outside the §6g q3 count. Six baseline and two post-fold replies still need a single-gate disposition. Mixed scope cases already present in §6f also need a consistent gate-splitting rule before a final all-gates rate.

Preserve both q1 exposure dispositions in §6f and the day-21 q4 return. The next Step 9 action is to apply a consistent treatment to the mixed verdicts and verify the remaining baseline q3 findings against their exact requests.

## 6h. Full retained verdict pass — 2026-11-28

This pass settles the eight previously unassigned replies and screens the 106 remaining baseline replies for explicit required items. The outcome unit is the requested gate. A reply with several independent, explicitly requested gates contributes one outcome to each. Findings and conditions within a single requested gate stay with that gate. A distinct action already accepted for a later review, an incidental status receipt and a decision the reviewer expressly declines to re-rule do not add a verdict.

| Reply | Original request | Gate disposition |
|---|---|---|
| `1567517585283747923` | `1567513058564120589` | Two named decisions advance with conditions. Langston confirmed the side and selected the economic test. The two r2 conditions are counted once across the reply. |
| `1567821413388263579` | `1567807725646123029` | Named verification sent back. The submitted preventive inference requires its own evidence before the same gate can advance. |
| `1567936210167406635` | `1567921260577685527` | Named design confirmation advances with three requested test changes. The other design item's review was pending elsewhere. |
| `1567937981027852422` | `1567924891036950569` | Excluded. The Step 2 addendum contains planning guidance, and the reviewer explicitly excludes it from the gate verdict. |
| `1568001457481850952` | `1567986045151346861` | Named design decision advances. The reviewer selected the proposed rule and added requirements. |
| `1568039856184234016` | `1568016148371345570` | Named #441 recommendation advances with conditions. The alert-routing receipt is outside the review population. |
| `1573661772844367984` | `1573660630345322568` | Step 3 sent back. Both submitted options were declined and the returned gate requires a replacement write. |
| `1573672336627081260` | `1573671756248522815` | Excluded. The requester expressly deferred code review and asked for sequencing advice. |

The multi-ask check on the original 270 verdict replies retained the exact request as the boundary. For example, `1567853940068978853` counts the fresh Step 2 r2 verdict once. Its receipt of a separate completed fold and its citation of a superseded ruling supply no extra gate. `1567619542614679563` covers three increments under one requested Step 4 gate, and `1567836849035018331` covers §4 under one requested Step 2 gate. The separately requested post-fold gates in §6g remain split.

**q2, sent back / adjudicated gates.** The 288 baseline text replies reconcile to 226 verdict replies and 62 outside the count. The 75 post-fold text replies reconcile to 54 verdict replies and 21 outside the count, including the timeout. Split replies account for the difference between source replies and gate decisions.

| Gate | Nov 4–5 baseline | Seven days from the Nov 21 fold |
|---|---:|---:|
| Step 1 | 22/40 | 1/5 |
| Step 2 | 32/52 | 2/6 |
| Joint Steps 1 and 2 | — | 0/1 |
| Step 3 | 1/1 | 1/1 |
| Step 4 | 30/85 | 9/30 |
| Step 6 | 0/1 | — |
| Step 7 | 0/1 | — |
| Step 8 | 1/4 | 0/7 |
| Step 9 | 6/19 | — |
| Step 10 | — | 0/1 |
| Step 11 | 2/4 | 0/5 |
| Named decision or verification | 4/20 | 0/4 |
| **Total** | **98/227** | **13/60** |

**q3, minimum explicit requirements.** One count per distinct required clause within a reply. A shared condition counts once across that reply's gates. The read includes binding record corrections and verification work. Previously discharged conditions, advisory notes, work expressly declined and alert-triage tails carry no new requirement. Unclear subclauses receive no credit. A zero in the ledger means the inspected reply supplied no additional clause meeting this rule.

| Window | Previously credited | Added in this pass | Minimum across the adjudicated replies |
|---|---:|---:|---:|
| Baseline | 278 | 302 from the remaining baseline replies and 18 from the newly adjudicated replies | **598 across 226 verdict replies** |
| Post-fold | 128 | 14 from four newly adjudicated replies | **142 across 54 verdict replies** |

The required-item pass covers each adjudicated source reply. These are counts of explicit items recoverable from the retained record. The two windows have different gate mixes and the pre-registered wait test remains W NOT RUN. The rate differences are descriptive.

<details>
<summary>Additional required-item counts by exact verdict ID</summary>

```text
baseline remainder
1567521219266478111=7 1567531639863775323=4 1567534948917842022=10 1567545452822397041=5 1567546052301820018=1 1567558430317609021=7
1567560782059933870=3 1567565555425349674=0 1567569509236084848=2 1567583539611050217=2 1567594087211729077=3 1567597154594193532=3
1567612522608205978=2 1567613844035993695=1 1567617584625487933=1 1567625112663105628=4 1567627211631104161=2 1567633812358168728=5
1567640714932781179=1 1567642547210166355=2 1567646898255437905=1 1567651432465694905=4 1567657487803359314=3 1567661575106732106=1
1567664249864585348=6 1567665455462617221=4 1567671267354480844=2 1567674307012722859=6 1567683726610141278=3 1567688723901186089=5
1567695571857445036=5 1567697256822612119=4 1567705271541964941=4 1567709296769106041=3 1567710773030158337=4 1567712807875641464=2
1567716407930650865=8 1567720627597742214=2 1567723845232894043=0 1567728320269910067=1 1567728936526544948=1 1567734075228164158=2
1567736340664156171=1 1567738086719226017=3 1567744485407072270=4 1567749887875874878=2 1567754818213388407=2 1567755243557617757=1
1567756556085235813=3 1567762650446823505=2 1567768042765688913=4 1567770440745623603=1 1567777711483789496=2 1567782618563346474=4
1567785061938372619=1 1567787624616165478=1 1567788637708488716=2 1567791399078727681=4 1567792564575150111=1 1567794709449932831=1
1567797509039071283=1 1567799833052323884=3 1567804765252100148=3 1567808314014699543=2 1567810312579842129=1 1567815036813049948=0
1567823333649555470=2 1567827634472353949=1 1567834671784402955=4 1567841780173508732=4 1567846333862121483=2 1567853940068978853=3
1567856006451433513=9 1567864849642430517=5 1567866671425658892=5 1567869171407257653=3 1567875494190387261=3 1567890615553884191=5
1567907580712583189=7 1567914990663368846=1 1567918870788968580=3 1567919847646564376=5 1567922245471572149=1 1567926800720461897=3
1567930379875258391=4 1567932423340302519=6 1567935567952613547=1 1567941147131650049=3 1567941994788167751=0 1567946743960567900=3
1567949281980059832=2 1567963228695306344=2 1567964250817826847=2 1567988485317595317=2 1568003135904153661=3 1568009271143301263=4
1568009642540273898=1 1568011991853826113=3 1568013302376824903=2 1568019910943055873=2 1568022332541505581=0 1568027617523802263=3
1568035338020987028=2 1568046395670401135=2 1568049610679656449=2 1568050477927628924=2

newly adjudicated baseline
1567517585283747923=2 1567821413388263579=5 1567936210167406635=3
1568001457481850952=5 1568039856184234016=3

newly adjudicated post-fold
1573661772844367984=1 1574057040039383166=10 1574063200104620034=2 1574066755746144439=1
```
</details>

Step 9 remains open for the q1 blind-grade authority and the two prior-judgment exposures in §6f. The q4 day-21 read and the active day-7 reminder retain their recorded conditions.

## 7. The registered close criterion and daily pair report

- **W:** "PASS: under 20 min on the first qualifying day after switch-on"; the 7-day median is reported beside it. Per A-1, a miss is read beside the after-window's shared-lane share.
- **q5:** "STOP (absolute): more than 3 such outcomes in a UTC day AND more than 5 % of that day's invokes; or the mean overlapped invoke over 600 s on a day with ≥ 20 overlapped invokes".
- **q6:** "STOP (absolute): 3 or more in a UTC day".
- **q1:** "FAIL if after exceeds before by 3 or more". Coltrane gets the dispatch text and the ref, never the verdict.
- **Overall:** "PASS = W met AND no q5/q6 stop tripped AND q1 not failed." A q5/q6 stop sets the one-worker flag at once; a q1 fail sets it at the day-7 read. Either goes to Kyle through PM with the numbers. q2-q4 are reported, not graded; q4 is read at day +21.
- **Duplicate pairs (A-2):** Report one or more per UTC day from `T'`, with outcomes and IDs. This reporting trigger is separate from the original pass and stop criteria.

## 8. What is unproven

- **Invoke health under concurrency (q5/q6):** no invoke has overlapped before the switch-on, so the day-3 read is the first data of any kind.
- **W can say a direction only:** the pooled one-worker median is already under the 20-min mark. The tail (over-20 count, p90) carries the real comparison and is reported beside W, ungraded.
- **The replay assumes unchanged service times,** and concurrency can lengthen them. q5's mean-overlapped-invoke rule is what would show it.
- **A 7-day after-window may hold no qualifying day.** Only 4 of the 14 baseline-window days qualified. W is then NOT-RUN, not passed (condition 2).

## 9. Governance files changed so far

- `Scope Files/B_LANGSTON_TWO_WORKERS_SCOPE.md`, `..._PRE_AUDIT.md`, `..._PRE_REGISTRATION.md`
- `Change Lists/B_LANGSTON_TWO_WORKERS_CHANGE_LIST.md`
- `GOVERNANCE_EXCEPTIONS.md`: the declared-open row since 2026-11-06T14:05:30Z
- `SPRINT_TO_LIVE_PLAN.md`: row 4a
- Langston's `MEMORY.md`: delivery-board section shortened, retry recipe (Step 6)
- this report

Owed at Step 10: `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, the System Impact Map (the bridge, the task log, the flags). The System Manual is judged N/A (comms only), recorded as an `na-skip` row for Langston to confirm.
