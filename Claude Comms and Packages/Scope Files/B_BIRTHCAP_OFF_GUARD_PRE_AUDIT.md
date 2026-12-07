# B-BIRTHCAP-OFF-GUARD — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture

| field | value |
|---|---|
| batch | `B-BIRTHCAP-OFF-GUARD` — `SPRINT_TO_LIVE_PLAN.md` §4 row **19b**, decision **KD-141** |
| scope | `B_BIRTHCAP_OFF_GUARD_SCOPE.md` at `e2244d043`; Step 1 APPROVED by Langston, Discord `1579219144082198640`, with six conditions (two BLOCKING) — answered in §3 below |
| lines cited at | `origin/migration/aws-supabase` `64f7a7495`. `token-watch/birthcap.py`, `providers.py`, `config.py` last changed at `7edad1bb4`, so every scope cite (`be3322b76`) still resolves |
| owner / reviewer | Infra Claude (CC-INFRA) / Langston |
| evidence committed with this document | `B_BIRTHCAP_OFF_GUARD_evidence/` — the hourly series and the five replay scripts (Langston cannot read `/var/lib/token-watch/births/` as `deploy`) |

---

## 0. PREVIOUSLY STATED vs NOW

> **PREVIOUSLY STATED (scope, "Deploy, install, observation"): "Installs on Helsinki through the reviewed Token Watch installer." NOW: Token Watch and the Birth Cap run on STAGING (`188.245.193.8`), installed by hand as root under `/opt/token-watch`. REASON:** read at the object 2026-12-06 — `token-watch-birthcap.service` (`User=tokenwatch`, `WorkingDirectory=/opt/token-watch`, `Environment=TOKEN_WATCH_ROOT=/var/lib/token-watch`), `/opt/token-watch/INSTALLED` = `688a34d7e`, installed 2026-12-04T10:14:50Z by cc-infra. Helsinki holds no Birth Cap state (read refused "No such file").

> **PREVIOUSLY STATED (scope OBJ-2): the outcome is a window *verdict* that is never `ok`. NOW: an orthogonal field `not_quiet` on the window row, set unconditionally; `verdict` keeps its billing meaning. REASON:** Langston condition 2 — below a 200-credit base the verdict defaults to `small` (`birthcap.py:683`), so a verdict-only fix would never fire on a small window.

> **PREVIOUSLY STATED (scope OBJ-4): a spend-ahead replan "re-derives from the vendor's `creditsRemaining`". NOW: true, and on November's data the replan it triggers changes nothing — the 29,600 births ceiling binds both before and after (raw allowance 30,514 at the fire). REASON:** replay from the recorded state, §3 condition 4(c). The trigger fires; the replan correctly finds the overspend absorbable.

No other number from the scope has moved.

---

## 1. THE AUDIT

### 1.1 Sources read (the six)

| # | source | read | what it gave |
|---|---|---|---|
| 1 | **Code at the ref** | `birthcap.py` whole tick path, `providers.py:145-172`, `config.py:306-310, 334, 428-495`, `ops/birthcap_mint.py`, `liveness.py:47-53, 87-88`, `tests/test_birthcap.py:79-108` | §1.3-§1.7 |
| 2 | **Runtime state + logs** | staging: the unit file, `INSTALLED`, `/var/lib/token-watch/state/birthcap.json` (the recorded Nov 27 plan and its `replans`), `provenance/switches.jsonl`, `births/2026-11-27..12-06.jsonl` | §1.2, §3 condition 4 |
| 3 | **System Impact Map** | `SYSTEM_IMPACT_MAP.md:1349` (BIRTH CAP row) | records the timer, the service as `tokenwatch`, the root mint via `ExecStartPost`, the `birthcap.enabled` gate, and outbound writes that flip the webhook's `active` flag at 100 credits a call bounded by `birthcap_switch_ceiling`. **Does not record:** the list call (new), the spend trigger (new), or that the switch log feeds the launch rate. Step 10 updates the row. |
| 4 | **System Manual** | — | **Silent by design**: it documents the trading system; Token Watch is a research side-system (KD-90). Not a gap. |
| 5 | **Ledger + batch records** | `BATCH_CATALOG.md:1702`; `RUNNING_ISSUES.md:11745`, `:11959-11965`; Birth Cap change list §9-§9i | no existing issue for the OFF guard; §9h point 1 (the list call, below); §9i gate |
| 6 | **`bridge/canonical/`** | N/A | Token Watch was created 2026-11 (KD-90), after the governance change. Searched by name: no coverage. |

### 1.2 Where it runs, and what an install can reach

- **Host: staging.** Timer `token-watch-birthcap.timer` fires each minute; `ExecStart=/usr/bin/python3 /opt/token-watch/birthcap.py --tick` as `tokenwatch`; `ExecStartPost=+/usr/bin/python3 /opt/token-watch/ops/birthcap_mint.py --mint` (the `+` runs it as root).
- **Install is a manual root copy, outside `dt-deploy`'s reach** (Langston smaller item). `dt-deploy` resets `/home/deploy/dawntrader`; nothing under `/opt/token-watch` changes on an app deploy. The `INSTALLED` record and its per-file hashes are the only install witness; superseded trees sit at `/opt/token-watch-p1.*.superseded`.
- **State files** (`STATE_DIR=/var/lib/token-watch/state`): `birthcap.json` (tick state), `birthcap_result.json` (tick → mint), `birthcap_carry.json` (mint), `birthcap.enabled` (gate, `birthcap.py:55`). Provenance: `switches.jsonl`, `planned_off.jsonl`, `truncated_days.jsonl`. Births: `births/<day>.jsonl`.

### 1.3 Census — writers, readers, mutators, deleters, schedulers (repo-wide, tests excluded)

| object | writes | reads | mutates | deletes |
|---|---|---|---|---|
| `birthcap.json` | `birthcap.py` | `birthcap.py`; `liveness.py:47-53` (`BIRTHCAP_STATE_NAME`) | `birthcap.py` only | none |
| `switches.jsonl` | `birthcap.py` (`_append`) | `birthcap.py` (`read_switches`); `liveness.py:87-88`; `tools/export_birthcap_review.py` | append-only | none |
| `birthcap_result.json` | `birthcap.py` | `ops/birthcap_mint.py` | — | — |
| `birthcap_carry.json` | `ops/birthcap_mint.py` | `ops/birthcap_mint.py` | mint | — |
| `births/<day>.jsonl` | the collector (not this batch) | `birthcap.py` (`read_new_births`, `trailing_launch_rate`); `tools/birthcap_reference.py`; `tools/backfill_creator_stake.py` | — | retention (not this batch) |
| window rows' `verdict` | `birthcap.py` `_window_compare` | **only `birthcap.py`** (`summed` `:727`, counts `:731-733`). Grep for `verdict` outside it finds only unrelated verdicts (`follow_up`, `obs_fold`, `summary`, `due_census`). | — | kept 72 h (`WINDOWS_KEEP_S`) |

- **Scheduler — exactly one:** `token-watch-birthcap.timer` (minute tick). The mint is its `ExecStartPost`, not a second scheduler, and is gated by the same `birthcap.enabled`. No cron, no other timer imports `birthcap`. **One member ⇒ no mutual-exclusion check needed**; the tick is single-writer of every object above.
- **Outbound vendor calls — exactly three today** (`providers.py:156, 162, 168`), all through `_helius_admin` (`:149`, key in the header). **There is no list function.**

### 1.4 The OFF path today (OBJ-1)

- Switch branch `:394-428`, taken when `applied != want`, behind the ceiling breaker and hard stop. On OFF it records `off_rate_per_min` (`:409`), calls `do_switch`, appends the record, charges, counts `calls[today]`; if the echo confirms it sets `applied`, `applied_at`, `off_at` and `window["off_at"]`. A failed PUT pages `birthcap-switch-failed-<min>` and sets `applied = None`.
- Lost-state branch `:360-386`, taken when `applied is None`: one charged GET, `applied` set from `obj.get("active")`.
- Detector `:430-438`: while `applied == "off"` and `off_at` set, `thr = max(4, 0.25 × off_rate_per_min)`, `hits = failed_off_minutes(st, off_at, now, thr)` (`:214`, minutes after `off_at + 60 s`). It re-appends the same dedupe key `birthcap-off-failed-<off_at>` **every tick**; delivery is deduped by `birthcap_mint`, so one page per OFF event reaches a person. It never acts.
- **Confirmed (Langston condition 1):** setting `applied = None` leads to the GET; if the vendor answers inactive, `applied` becomes `off`, `applied == want`, no PUT. The re-PUT must be forced.

### 1.5 Window grading today (OBJ-2)

- `_window_close_check` `:630-663`: `end_reason = "off"` on a quiet minute, else `"off-not-quiet"` after `WINDOW_QUIET_MAX_S` 900 s (`:645`).
- `_window_compare` `:666-738`: default verdict `small` (`:683`); `unpaired` `:690`; `reset` `:695`; `backwards` `:698`; `frozen` `:706`; `ok`/`divergent` only when base ≥ 200 (`:711-719`), `divergent` pages `birthcap-divergence-<key>` and replans. **`end_reason` is written to the row (`"end"`, `:681`) and used in page text only — no branch reads it.** A leak is billed correctly, so a leaking window grades `ok`.
- `summed` (`:727`) excludes `reset`, `frozen`, `backwards`, `unpaired`; the cumulative overbill page is `:734-738`.

### 1.6 Replan triggers and the reserve (OBJ-4)

- Replan at `:311-337`: no plan, cycle ended, or `st["replan"]` (set only by `_flag_replan` `:561-570`: divergence, frozen/backwards meter, rpc overrun, by hand). Each replan appends `{at, reason, allowance_before, allowance_after}` to `st["replans"]` (last 100 kept).
- `_hourly_crosscheck` `:462-537`: returns if this hour was already checked; then `usage = usage_fn()` (`:470`), `st["usage_snap"] = cur` (`:473`); then the consecutive-hour guard (`:474-475`) and the snapshot-open guard (`:480-483`); then the verdict ladder.
- `plan_cycle` `:110-150`: `remaining = creditsRemaining` (the vendor's whole remaining credit, rpc included); `reserve = max(rpc × days_left, launch × 60/86400, 0.20 × launch)`; `allow = min((remaining − reserve)/days_left − 2·w·100 − rpc, 29,600)`.
- **The daily backstop** `:344-350`: a UTC day whose births reach the allowance is switched off until midnight and logged to `truncated_days.jsonl`. **So on a clean day births are capped at the allowance by construction; spend can only run ahead of plan through a leak (births past a confirmed OFF) or extra switch calls.** Measured: clean days Nov 30-Dec 4 carried 29,637-29,686 births (allowance 29,600; the ~40 over is in-flight delivery after the truncation OFF) + 2,400 switch credits = 32,037-32,086.

### 1.7 The launch-rate average (OBJ-5)

- `trailing_launch_rate` `:759-774` counts each day file's lines (`:769-770`), divides by `on_fraction` (`:741-756`, confirmed `put` records only), skips days with fraction < 0.05, falls back to `EXPECTED_LAUNCHES_PER_DAY` (`:774`) when no day qualifies. With `records is None` (`RecordUnreadable`, `:317-319`) the fraction is 1.0.
- Leaked births sit outside ON time but are counted as ON-time launches, inflating the rate.

### 1.8 The list call (OBJ-3)

- §9h point 1 (`B_TOKEN_WATCH_BIRTH_CAP_CHANGE_LIST.md:332`): *"Vendor list GET, Dec 1 ~09:49Z (one charged call, 100 credits): exactly one webhook on the key. It is ours (`d3f861dd-…`), active, enhanced, CREATE type, 0 addresses."*
- **The endpoint shape is evidenced** (it returned the webhook objects). **The 100-credit charge is ASSERTED, not metered** — no meter delta was taken; `:356` notes the call was booked into our own `switch_charged`, which is our accounting, not the vendor's. **HYPOTHESIS until §2 item P0 measures it.**
- **P0 result (Langston ruling `1579275176149778433`, at `3cbee53be`):** one list call moved the meter by at most 100 — booked as an **upper bound, n=1, one webhook, one key**; the interval the object supports is (0,100]. ★ **Method lesson: a unit-price probe on a lagging meter needs its flat control intervals BEFORE the treatment, not only after** — P0's single pre-call control moved +14 and could not be attributed.

---

## 2. THE PLAN — every item back-references its finding

### P0 — Measure the list call before building it *(falls out of §1.8; Langston condition 6)*
One live `GET HELIUS_WEBHOOKS_BASE` with the key in the header, **inside a planned OFF window after the 60 s grace** (births ≈ 0, so the meter moves only for the call), with an uncharged usage read before and ≥ 2 minutes after (counter lag, A1). Record: HTTP status, the number of webhooks and their ids/URLs/`active` (no `authHeader` value is printed — the response is filtered before it is written), and the meter delta. **Gate on Step 3:** if the delta is not 100, the charge in the design and the tests changes before any code is written. Result goes to Langston as a receipt.

### P1 — OBJ-1: a forced re-PUT, once per OFF event *(§1.4; condition 1, condition 3)*
- In the detector branch, on the first tick with hits for this OFF event: recompute `used = max(switches_on_day(records, today), calls[today])` exactly as `:367` and `:395` do (the log is the count and the state counter only its floor, `:363`; gating on `calls[today]` alone would drop the log leg). If `used < ceiling` and `records is not None` (never switch OFF blind, `:403-404`), call `do_switch("off")` directly (not through `applied = None`), append the record with `reason: "off-retry"`, charge it (`_charge_switch`), count it. **The retry does NOT re-set `off_rate_per_min` (`:409`)** — re-measuring it mid-leak would count the leak itself, raise `thr` and desensitise the detector that triggered the retry.
- **`off_at` stays the event's identity**, so the page key `birthcap-off-failed-<off_at>` is unchanged (condition 3: keep the first key). Set `off_retry_at = now`; **the retry sets `off_retry_at` only and never rewrites `off_at`.** Hits are then measured from `max(off_at, off_retry_at)` + the 60 s grace, with the same threshold.
- Hits again after the retry ⇒ OBJ-3, once per event (`off_escalated = off_at`). **Never a third PUT of the same body.**
- At the ceiling: no retry, and **its own critical page `birthcap-off-retry-blocked-<off_at>`**, naming `used` and the ceiling. *(Corrected at Langston's Step-2 ruling `1579238227125080168`: this line read "the existing breaker page fires instead". It cannot — the breaker page `:396-398` sits inside `if applied != want` (`:394`), and in a leak `applied == want == "off"`; the detector's page re-appends one key every tick and is deduped at delivery. Without a key of its own, a leak that cannot be retried would raise no new page at all.)*
- Cleared when the next ON is confirmed (`off_retry_at`, `off_escalated` reset with `off_at`).

### P2 — OBJ-2: `not_quiet` on the window row *(§1.5; condition 2)*
- In `_window_compare`, **before the verdict branches**, set `row["not_quiet"] = (end_reason == "off-not-quiet")`. `verdict` keeps its billing meaning; the divergence page and replan at `:714-715` are untouched.
- Readers treat `not_quiet` as not-ok: the window's count line and the export tool surface it.
- **`summed` decision (condition 2 asks for it explicitly): INCLUDED.** A leak is billed correctly, so a not-quiet window is neutral to the vendor/census ratio the cumulative leg measures; excluding it would hide real spend from that leg. Recorded here as a decision.
- **No second page** — the event already pages through P1's key.

### P3 — OBJ-3: list, disable ours, page the rest *(§1.8; condition 6)*
- New `providers.webhook_list()` = `_helius_admin("GET", HELIUS_WEBHOOKS_BASE)`; `tick()` gains a `lister=providers.webhook_list` argument beside `put`/`get` (the test fake injects it).
- **Blast radius (condition 6, verbatim requirement): "disable only those matching our body's `webhookURL`, page the rest by id".** For each listed webhook whose `webhookURL` equals `BIRTHCAP_WEBHOOK_BODY["webhookURL"]` and is active: a full-body PUT of **that webhook's own listed body** with `active: false` (next line; no `authHeader` held — a full PUT keeps the stored one, A3). Any other webhook is **never touched**; its id goes in the page.
- **A URL-matching webhook is disabled by echoing back ITS OWN listed body with `active: false`, never ours.** `webhook_put` is a full-body PUT (`providers.py:157`): PUTting our body at a matching webhook whose id is not `BIRTHCAP_WEBHOOK_ID` would replace its addresses and types with ours. **Before each such call, its listed body (with `authHeader` removed) is written to provenance**, so the action is reversible and recorded. *(Langston Step-2 narrowing.)*
- Each call checked against `used` (recomputed as in P1) and the ceiling before it is made; recorded, charged, counted.
- Then one critical page `birthcap-off-escalated-<off_at>`: what was disabled, what was left and why, and what is still arriving — the page a person must act on. **It fires even when nothing was disabled**, and when the ceiling stopped the list or the disables it names the ceiling as the reason — otherwise the whole chain no-ops silently in the worst state (Langston Step-2 change 2).

### P4 — OBJ-4: spend-ahead replan *(§1.6; condition 4)*
- **Placement (condition 4(a)):** in `_hourly_crosscheck`, directly below `usage = usage_fn()` at `:470`, **above** the guards at `:474-475` and `:480-483`, so a missed tick or a restart still runs it.
- **Operands and unit (condition 4(b)), all in credits:**
  - `spent = plan.remaining_at_plan − usage.creditsRemaining` (vendor meter, whole credit, rpc included);
  - `expected = (births_allowance_per_day + switching_per_day (the plan's key; 0 for the always_on and refused plans, whose returns at `plan_cycle` `:136` and `:147` do not set it — read with a 0 default) + rpc_rate_per_day) × elapsed_days`, `elapsed_days = (now − plan.planned_at)/86400`;
  - fire when `spent − expected > plan.reserve`.
  - `reserve` is a **cycle-total holdback in credits**, subtracted once from `remaining` in `plan_cycle`; its branches only size it: `rpc × days_left` is the cycle's rpc, `launch × 60/86400` is one minute of launches (counter lag), `0.20 × launch` is one day at 20 % launch-rate error. In November the `0.20 × launch` branch won: **7,054.7**.
- Guard: only when the usage cycle start equals `plan.cycle_start` (a cycle reset is the existing replan's job).
- Fire ⇒ `_flag_replan("spend-ahead:<hour>")`; the event lands in `st["replans"]` even when the replan changes nothing.
- **RECOMMENDATION for Langston — evaluate it at the first cross-check of each UTC day, not every hour.** Reason, measured (§3 condition 4): the daily backstop makes spend lumpy inside a day, so an hourly comparison against a straight line reads that shape as overspend — worst clean excursion **6,231 credits = 88 % of the reserve**. At the day boundary the shape cancels: clean days drift ~+40/day.
- **RULING (Langston `1579238227125080168`): ADOPTED — evaluate at the day boundary.** His measurement off the committed series: hourly consumes 88.3 % of the reserve on clean data from an arbitrary baseline and 97.7 % from the real post-fire baseline; the day boundary consumes 3.8 % (worst contiguous +269 over the five clean days) and projects to ~1,614 = 22.9 % over a 30-day cycle. A replan re-anchors at an arbitrary hour, so the arbitrary-baseline figure governs.
- **The price of the recommendation, at the MEASURED meter factor.** At factor 1.0 the day boundary detects November's event 1 h later than hourly (+319 credits). **At the measured factor 0.99 (§9h C1, 0.991) it is 23 h later, and the drift at detection goes 7,387 → 10,204: 2,817 more credits undetected, ≈0.28 % of a cycle.** *(Corrected at the ruling: this line read "Detection is no slower on November's event", which holds only at factor 1.0.)*
- **Order: P4 does not ship without P5** (scope dependency). **Measured reason for P5-then-P4 (Langston):** on clean days P5 changes nothing (grace births stay counted); on a leak day it lowers `launch`, which lowers the `0.20 × launch` reserve and so tightens this trigger exactly when it is needed.

### P5 — OBJ-5: count only ON-time births *(§1.7; condition 5 — option 2)*
- Replace the line count at `:769` with a parse of `first_seen_at`, counting births that fall inside ON intervals built from confirmed `put` records, each extended by the 60 s grace (in-flight deliveries after an OFF are launches from ON time, A5 ~49 s). Divided by `on_fraction` as today.
- Why not drop leak days (Langston's reasoning): dropping them would empty `rates` and fall back to `EXPECTED_LAUNCHES_PER_DAY` (`:774`) exactly when the data is worst.
- **`RecordUnreadable` / `records is None`: unchanged** — no ON intervals are knowable, so the day keeps fraction 1.0 and the line count (`:317-319` → `:770`). That path already pages critical (`:353-358`). Stated and tested.
- Residual (hypothesis, stated): births in the ~55 s after an ON restore are missing (resume latency, A5); grace births after an OFF are counted. Opposite small biases; not corrected.

### P6 — Tests *(every item above)*
Extend the `Vendor` fake (`test_birthcap.py:79`) with `list()` and a configurable webhook set; extend the `tick()` helper (`:105`) to pass `lister`. **Every case is driven through `tick()`**, the production entry point:
- P1: confirmed OFF + post-grace births ⇒ exactly one more OFF PUT, recorded, charged, counted, page key unchanged; still leaking after the retry ⇒ OBJ-3 and no further PUT; ceiling reached ⇒ no retry and the `off-retry-blocked` page (the breaker page does not fire); a log showing more switches than `calls[today]` holds ⇒ the retry is gated on the log count; `off_rate_per_min` is unchanged by the retry; quiet after the retry ⇒ no escalation.
- P2: a window closed `off-not-quiet` with base < 200 ⇒ `not_quiet: true` (the case a verdict fix would miss); quiet control unchanged; `summed` includes it.
- P3: two webhooks, one foreign URL ⇒ only ours disabled, foreign id in the page, all calls charged; a URL-matching webhook with a foreign id ⇒ its own listed body echoed with `active: false` and its pre-image (no `authHeader`) in provenance before the call; ceiling reached ⇒ nothing called and the `off-escalated` page still fires naming the ceiling; the outbound fence (`test_pipeline` §6) admits the list URL and still refuses the planted ones.
- P4: meter ahead by more than the reserve ⇒ one `spend-ahead` replan recorded; within the reserve ⇒ none; a cycle reset ⇒ none; a skipped hour or restart still evaluates.
- P5: a day with planted leaks ⇒ rate equals the leak-free day's; clean control unchanged; `records=None` ⇒ fraction 1.0 path.
- **Mutation runs:** remove each guarded line by line number, confirm the patch applied, judge by exit code.

### P7 — Install and observation *(§1.2)*
- Manual root install on staging by the reviewed installer, `INSTALLED` updated, every hash checked against the git blob at the installed ref. Stop `token-watch-birthcap.timer` before the copy, start after reload (the owed P10 rider).
- The owed riders ride this install: the `ExecStartPost` fence in `test_birthcap`, `birthcap_mint` in the install import check (P10, B-TOKEN-WATCH-FOLLOWUP-MEMORY change list).
- **Observation: one full UTC day** that the installed controller still switches normally (transitions, echoes, zero post-grace births, first ON minute). **This is an observation window ⇒ its `DEPLOY_WINDOWS.jsonl` open row is filed now, in the Step-2 commit** (`workflow-02-audit-and-plan` DO 5; corrected at the Step-2 ruling from "Step-6 commit"), closed with a reason code when the day is graded; if the batch parks on it, a progress report and a `GOVERNANCE_EXCEPTIONS.md` declared-open row.
- **The completion report carries verbatim: "the live failure path stays proven by tests only."**
- **Residual, stated (Langston):** for a foreign webhook the terminal step of OBJ-3 is a human page — the exact leg KD-141 left undecided (the 76-hour unanswered page). The money-stopping leg (our webhook) is automatic, so this bounds the disposition, not the spend.

### UNAUDITED
None. Every plan item above points at a finding in §1.

---

## 3. LANGSTON'S SIX CONDITIONS — ANSWERED

1. **OBJ-1 forced re-PUT** — confirmed at the ref (§1.4); P1.
2. **OBJ-2 orthogonal field, set unconditionally, `summed` decided** — P2; `summed` INCLUDES it, reason stated.
3. **Page key** — the first key stays; `off_at` is identity; `off_retry_at` added; measured from `max(off_at, off_retry_at)` — P1.
4. **OBJ-4.** (a) placement and (b) operands/unit — P4.
   **(c) BLOCKING — "Would this trigger have fired on Nov 27-29's ~8.9k over-plan, from the recorded state?" YES, once.**
   - Method (a reconstruction, labelled as one): the recorded Nov 27 plan from `birthcap.json` (`planned_at` 2026-11-27T00:00:20.429Z, `remaining_at_plan` 1,000,000, launch 35,273.6, rpc 0, reserve 7,054.7, 12 windows, allowance 29,600, switching 2,400 ⇒ 32,000 credits/day). Spend per hour = births by `first_seen_at` + switch credits from `switches.jsonl`, scaled by vendor factor f ∈ {1.0, 0.99} (§9h C1 measured the meter at 0.991 of births in zero-PUT hours). Series and scripts: `B_BIRTHCAP_OFF_GUARD_evidence/` (extractor `obj4_extract_hourly.py`, read-only, run on staging; replay `obj4_replay_hourly.py`; day-boundary variant `obj4_replay_day_boundary.py`; clean excursion `obj4_clean_excursion.py`; daily totals `obj4_daily_totals.py`).
   - **Hourly placement:** fires at **2026-11-28T23:00Z** (f 1.0, ahead 7,322 > 7,054.7) or **11-29T01:00Z** (f 0.99, ahead 7,387). The baseline resets at the fire; no re-fire through 12-06T19:00Z (max ahead after: 6,890 at f 1.0, 4,184 at f 0.99).
   - **Day-boundary placement:** fires at **11-29T00:00Z** (f 1.0, ahead 7,641) or **11-30T00:00Z** (f 0.99, ahead 10,204).
   - **What the replan does: nothing, correctly.** Remaining 930,019 at the fire gives a raw allowance of 30,514 > the 29,600 ceiling, so the allowance stays 29,600. **That holds only because the 29,600 ceiling binds while days_left < ~28.9** ((930,019 − 7,054.7) / 32,000 = 28.84); the same overspend at a fire with more days left would cut the allowance. The slack before a replan would actually cut is 25,631 credits at the fire (32,951 at the plan). November's ~8.9k sat well inside it. **The trigger bites only when the margin is thin** — which is when it is needed. It is not "satisfied in form and useless": it fires on the event, records it, and would cut the allowance once the overspend ate into the slack.
   - **False-fire margin:** hourly, worst clean excursion 6,231 (f 1.0) / 5,409 (f 0.99), 12-02T13 → 12-04T21Z — 88 % of the reserve, thin. Day-boundary: clean drift ~+40/day. A false fire is cheap either way (an uncharged read and a replan that resets its own baseline), but the day boundary is the cleaner instrument — P4 recommendation.
5. **OBJ-5 option 2** — P5; the `RecordUnreadable` path stated and tested.
6. **OBJ-3 BLOCKING — "Cite endpoint and charge, or label it a hypothesis and verify before building."** Endpoint cited (§1.8, §9h `:332`); **charge labelled HYPOTHESIS**, verified by P0 before Step 3. Blast radius: P3, verbatim.

**Smaller items:** `DEPLOY_WINDOWS` open row — filed in the Step-2 commit (P7); installer outside `dt-deploy`'s reach — §1.2; `GOVERNANCE_EXCEPTIONS` declared-open row if parked — P7; the verbatim residual line — P7. All disposition (1), folded.

---

## 4. Reviewer record

REVIEWER: claim-only · "what other states of the world are consistent" (3 claims: OFF re-send mechanism, window-verdict reader absence, OBJ-4 arithmetic) · leads on all three, no claim refuted · re-derived y (switching_per_day key; clamp days_left)

The five leads were folded: §1.4 (the detector re-appends one dedupe key; `birthcap_mint` dedupes delivery), P1 (`off_retry_at` only, `off_at` never rewritten), P4 (`switching_per_day` 0-default for always_on and refused), §3(c) (when the ceiling binds), and this record.

**`NOT RE-READ`** — load-bearing figures not routed to the reader:
- §1.6 clean-day figures (29,637-29,686 births; 32,037-32,086 credits, Nov 30-Dec 4).
- P5 residual (≈55 s resume gap vs grace births; opposite small biases).
- §3(c) worst clean hourly excursion 6,231 (f 1.0) / 5,409 (f 0.99) = 88 % of the reserve.

---

## 4a. Step-2 ruling (Langston `1579238227125080168`, at `bc06907ca`)
PROCEED on both blocking conditions; every `birthcap.py`, `providers.py` and `config.py` cite re-read and resolving; 4(c) replay reproduced to the credit by his own script; the two `NOT RE-READ` §1.6 figures re-read and exact; P4 day-boundary ADOPTED. Three changes before Step 3, all folded above: (1) the `DEPLOY_WINDOWS` open row now, (2) P1's own `off-retry-blocked` page and an `off-escalated` page that fires even when nothing was disabled, (3) P1 gated on `used`, recomputed, and no re-set of `off_rate_per_min`. Plus the P3 own-body echo and pre-image, the P4 measured-factor price, the P5-then-P4 reason and the P7 residual.

## 5. Plain-language summary

The audit confirmed the scope's reading of the code and moved three things. The Birth Cap runs on the staging server, not Helsinki. The "never quiet" mark goes on its own field so small windows cannot slip past. And the overspend trigger, replayed against November, would have fired once on the leak, but the plan it rebuilt would have come out the same, because November's overspend fitted inside the month's spare margin. The plan: re-send OFF once, then switch off every feed pointing at our receiver and page anything else on the account; mark leaking windows; check spend against plan once a day; and count only births from switched-on time. One cost figure, the vendor's charge for listing feeds, gets measured live before any code is written.
