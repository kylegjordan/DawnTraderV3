# B-BIRTHCAP-OFF-GUARD — STEP 4 CHANGE LIST

**READY-AT:** `d9cb93d1d338328bce7c7c45afdb7859ca4dca8b` (gate D condition C-5, the last code; pushed 2026-12-07). Code pieces in order: P1–P3 `72f8b828e`, P5 `61ef462ec`, P4 `275873d40`, P6 `0d154a30d`, CI fix `f29f79a12`, P7 `e967273fd`, gate-A fixes + P8 `f0f6aaf3b`, gate-C condition `36ce09b79`, gate-D C-5 `d9cb93d1d`. Line numbers in each section are at that piece's own commit.
**CI, per commit (stated in full, red included):** run 47726103956 at `368eb5ae9` (contains P1–P3): TypeScript, Build, Docker green; **Test Suite FAILED** — the mutation-anchor manifest still declared 89 entries for `mutate_birthcap.py`, and one comment apostrophe in `config.py` made the DB-helper validator stop counting its DATABASE_URL marker. It stayed red through P5, P4 and P6. **The fix `f29f79a12` has no run of its own, and neither has `72f8b828e`** (corrected at gate A): the green of record for P1–P3 is run 47731413399 at the merge `cca07722e504b796eeee564b7c46fbf8e7037b68`, which contains the fix, 4/4 green. Head run 47733479156 at `7ed72e8e8` (contains the fix): 4/4 green. P7 `e967273fd`: run 47738477520 at `b263e0aeb` (contains it), 4/4 green. READY-AT push `bfa074ccb`: run 47739438508, 4/4 green. Gate-A fixes + P8 `f0f6aaf3b`: its own run 47748670674 was CANCELLED by the next push; graded by run 47749335782 at `1f306ce83` (contains it), 4/4 green. **Step 5, green of record (Langston `1579403282458083349`): run 47769210456 at `5500c4dad` (contains `d9cb93d1d`, ahead 3 / behind 0, the three touching nothing under `token-watch/` nor the manifest), 4/4 green per job; the Test Suite's blocking token-watch step reports `175 of 175 killed (4 workers)`.**
**Nothing is installed.** The live controller is `token-watch/birthcap.py` as installed by B-TOKEN-WATCH-BIRTH-CAP; this batch changes nothing on staging until its P7 install.

## THE THREE HEADER FIELDS

**(i) DECLARED CHANGE-CLASS:** `non_architecture` (scope header, `e2244d043`).

**(ii) THAT CLASS'S DOC SET, ROW BY ROW**

| document | class says | state at this ref |
|---|---|---|
| scope | REQUIRED | present — `Scope Files/B_BIRTHCAP_OFF_GUARD_SCOPE.md` (r1 `e2244d043`) |
| pre-audit | REQUIRED | present — `Scope Files/B_BIRTHCAP_OFF_GUARD_PRE_AUDIT.md` (`bc06907ca` → `833814336` → `5f4a568f2`) |
| completion report | REQUIRED | absent — Step 11 (a progress report first if the post-install observation window is still running at Step 10) |
| `BATCH_CATALOG.md` | REQUIRED | absent — Step 10 |
| `PHASE_HISTORY.md` | REQUIRED | absent — Step 10 |
| `SYSTEM_MANUAL.md` | judged | judged N/A at Step 10 unless you rule otherwise: Token Watch is a co-tenant study, no trading architecture |
| `SYSTEM_IMPACT_MAP.md` | judged | applicable — Step 10: the controller gains a second write path to vendor subscription state (the re-PUT) and a vendor read (the list call) |
| `CHANGES_AND_FIXES.md` | judged | judged at Step 10 |
| `RUNNING_ISSUES.md` | judged | judged at Step 10 |
| `POST_AUDIT_ROADMAP.md` | judged | N/A — no roadmap item |
| `DELETED_COMPONENTS_LOG.md` | judged | N/A — nothing deleted so far |
| `ADJUSTMENT_FRAMEWORK.md` | judged | N/A — no trading parameter |
| `PHASE_19_PLAN.md` | not P19-* | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` (row) | REQUIRED if a row | present — row 19b (`SPRINT_TO_LIVE_PLAN.md:123`), batch id leads the item cell |
| memory (shared + `MEMORY_CC_INFRA.md` + Langston's) | REQUIRED | Step 10 |
| task list | REQUIRED | Step 10 |
| `DEPLOY_WINDOWS.jsonl` row | pre-audit P7 | filed at Step 2 (`833814336`); amended at the P7 install |

**(iii) STEP-2 REFERENCE:** `Scope Files/B_BIRTHCAP_OFF_GUARD_PRE_AUDIT.md` at `5f4a568f2` — CONFIRMED by you, Discord `1579245275132731576`. CI of record for that ref: run 47702569211, 4/4 green per job.

---

## 0. P0 RECEIPT — what one vendor list call costs (pre-audit §1.8, §2 P0)

**The gate, as written in the pre-audit (§2 P0):** *"if the delta is not 100, the charge in the design and the tests changes before any code is written."*

**When and where.** Inside the controller's planned OFF window of 2026-12-06, OFF PUT `22:48:20.302727Z` (switch log line 354, `ok: true`, `echo_active: false`), next ON due `23:08:20Z`. Runner on staging as user `tokenwatch`, `TOKEN_WATCH_ROOT=/var/lib/token-watch`, calling the installed `providers.helius_usage()` (uncharged) and `providers._helius_admin("GET", HELIUS_WEBHOOKS_BASE)` (the call under test). The probe filters the response before writing it: no `authHeader` value is recorded, only whether one is set.

**The object, committed:** `Scope Files/B_BIRTHCAP_OFF_GUARD_evidence/P0_list_call_meter_20261206.jsonl` (7 lines; sha256 `0748ca9c4a562f09003e322841d0608be66ffb6120045fe9d0ecdd4e06070a08` on staging and on the copied file, the same bytes), with the probe `P0_probe.py` and the schedule `P0_run.sh` beside it, copied byte-for-byte from `/root/ic_p0/`.

| # | at (Z) | read | `creditsUsed` | move since previous | births lines today |
|---|---|---|---|---|---|
| t0 | 22:50:00.57 | usage | 324,191 | — | 26,546 |
| t1 | 22:53:00.86 | usage (control) | 324,205 | **+14** | 26,546 |
| L | 22:53:30.70 → 22:53:30.84 | **list GET** — `status: ok`, `count: 1` | — | — | 26,546 |
| t2 | 22:56:30.40 | usage | 324,305 | **+100** | 26,546 |
| t3 | 22:59:30.56 | usage | 324,305 | 0 | 26,546 |
| t4 | 23:02:30.77 | usage | 324,305 | 0 | 26,546 |
| t5 | 23:05:30.91 | usage | 324,305 | 0 | 26,546 |

**The webhook list (L).** Exactly one webhook on the key: `d3f861dd-3c9e-415c-8b07-7c6267fc2b67`, our URL (`https://188.245.193.8.sslip.io/token-watch/webhook`), `enhanced`, `["CREATE"]`, 0 addresses, auth header set — and **`active: false`**, matching the controller's OFF. Same webhook as §9h point 1 (Dec 1).

**No other webhook write in the window.** The switch log's last record at 23:06:16Z is still line 354, the 22:48:20Z OFF; there is no PUT between it and the end of the reads. The births file did not grow across all six reads (26,546 lines throughout), so no birth was delivered inside the measured span.

### The two measured facts, each with its control

1. **Treatment interval (t1 → t2), which contains the list call: the meter moved +100.** Its control is the three intervals after it (t2 → t5, nine minutes, no list call, no PUT, no birth): **0** each.
2. **Control interval (t0 → t1), before the list call: the meter moved +14**, with no birth delivered and no PUT. **Unattributed** — this object cannot say what those 14 credits were.

### The ruling (Langston, Discord `1579275176149778433`, at `3cbee53be`)

**100 is booked as a hard UPPER BOUND on one list call; the supported interval is (0, 100]. The pre-audit gate is satisfied and P1 proceeds.** Booking the upper bound into our own ledger (`_charge_switch`, and the switch reserve the tests assert against) can only over-count what the vendor bills: it spends reserve early and never lets the meter run past our count. **No lower bound is cited for this charge, and the call is not re-measured.**
Conditions, all before P3 lands: (i) the P3 constant's comment says *upper bound, n=1, one webhook, one key*; (ii) this Change List carries the two facts above with their controls (done here); (iii) nothing cites a lower bound; (iv) no re-measurement; (v) one line in pre-audit §1.8 (done in the P1 commit).
`RULED ON REPORTED FACT` (Langston): *"switch log line 354, no PUT"* — he did not read the switch log himself. The bound is robust to it: a PUT in the window would add to the +100, which only makes 100 a looser upper bound, never an under-count.
★ **Method lesson, recorded for the next meter probe:** take the flat control intervals BEFORE the treatment, not only after it — the unattributed +14 is what a pre-treatment flat run would have excluded.

**What this does not establish.** One call, one window, one key. It does not show the list charge is flat across response sizes (we have one webhook), nor that it is independent of time of day. Nothing here measures a list call made while births are flowing; P3 only calls it after a confirmed leak, when the meter is already moving, so the controller will never be able to read the list charge off the meter itself — it books the 100 from this receipt.

### Cleanup
`/root/ic_p0/` on staging is removed after this file is pushed (the receipt's object lives here now).

---

## 1. P1 — ONE forced re-PUT of the OFF body per OFF event (OBJ-1; pre-audit §2 P1)

**What it fixes.** The live controller never re-sends OFF once it has recorded `applied = "off"`, so a vendor-side OFF that silently failed (the 27 real `birthcap-off-failed` alarms, BIRTH_CAP §9g) leaks births for the rest of the window and only pages. P1 answers the first confirmed leak of an OFF event with exactly one re-PUT of the OFF body.

**Code (`token-watch/birthcap.py`, line numbers at this commit):**
- **New `_off_retry()` (`:260`).** Called directly from the failed-OFF detector, never by clearing `applied` (that would route through the plan and could re-PUT ON). Gate: `used = max(switches_on_day(log), calls[today])` — the switch log is the count and the state counter its floor, the same rule the breaker uses. At the ceiling it does NOT PUT and raises its own page `birthcap-off-retry-blocked-<event>`. Otherwise one `do_switch("off")`, recorded in the switch log with `reason: "off-retry"`, counted in `calls[today]`, charged through `_charge_switch` (100 credits, the switch charge, unchanged), and stamps `off_retry_at`.
- **Detector (`:466-478`).** `off_at` stays the event's identity and its page key and is never rewritten; `off_rate_per_min` is NOT re-measured. After a retry, hits are counted from `max(off_at, off_retry_at)` plus the existing grace, so the leak that triggered the retry is not counted again. The retry fires only when `off_retry_at` is unset — once per event.
- **Confirmed switch clears retry state (`:452-453`).** `off_retry_at` and `off_escalated` are popped on any confirmed switch, so the next OFF event starts clean.

**Design choices, stated so they can be ruled on:**
1. **A failed retry is not re-sent and adds no new page.** `applied` stays `"off"`; the event's existing `birthcap-off-failed-<event>` page already stands, and a still-leaking event is P3's to escalate, not P1's to retry again.
2. **The `records is None` guard in `_off_retry` is defensive only** — unreachable through `tick`, because an unreadable switch log already forces `want = "on"`, so `applied == "off"` cannot coexist with it there.
3. **The P3 hook point** is the `if hits:` branch with `off_retry_at` already set; P3 adds the escalation there, guarded by `off_escalated != off_at`.

**Tests (`token-watch/tests/test_birthcap.py` §6b, 13 checks; suite 155 passed, 0 failed, exit 0):** precondition (the plan wants OFF over the leak); exactly one OFF PUT and no GET; record reason + 100 credits; one switch charge in the journal; `calls[DAY] == 1`; page key and `off_at` unchanged, `off_retry_at` set; `off_rate_per_min` unchanged; quiet inside the retry's grace (no PUT, no page); a second leak re-pages under the SAME key with no third PUT; switch log at the ceiling ⇒ blocked page, no `off_retry_at`; state counter at the ceiling with an empty log ⇒ blocked page; no breaker page; a confirmed ON clears both retry fields.

**Mutants (`token-watch/tests/mutate_birthcap.py`, 13 added):** never retried · retry every tick · re-measure the rate · rewrite `off_at` · state-only gate · log-only gate · blocked page under the off-failed key · retry not counted · not charged · not recorded · hits counted from `off_at` · `off_retry_at` pop removed · `off_escalated` pop removed.
**Result (local run, exit code 1): 99 of 102 killed; all 13 P1 mutants KILLED.** The 3 survivors are the pre-existing timeout / process-group mutants, which survive on the Windows runner only (no process groups there) and are untouched by this batch: *"after the group kill, communicate() again"*, *"the per-call timeout is not cut"*, *"a timeout kills only the child"*. The "not charged" mutant first survived because the test crashed without a FAIL line; the test now checks the journal exists before reading it, and the re-run kills it. **The CI Test Suite (Linux) is the run of record; its result is stated with the commit's CI.**

---

## 2. P2 — a never-quiet OFF window is flagged, whatever it billed (OBJ-2; pre-audit §2 P2, Langston Step-2 condition 2)

**What it fixes.** A window whose OFF never went quiet (`end = "off-not-quiet"`) was compared and recorded with a verdict that speaks only to billing: a leak is billed correctly, so it reads `ok`; and a window under the 200-credit base never leaves `small`. Nothing in the row said the OFF had failed to hold.

**Code (`token-watch/birthcap.py`, line numbers at this commit):**
- **`_window_compare` (`:729`):** `row["not_quiet"] = end_reason == "off-not-quiet"`, set **before** the verdict branches and **orthogonal** to them. `verdict` keeps its billing meaning unchanged.
- **Cumulative (`:782`):** `not_quiet_windows` counted over the kept rows, beside `reset_windows` / `unpaired_windows` / `meter_fault_windows`.
- **No new page.** The OFF event already pages under P1's key (`birthcap-off-failed-<event>`, then the retry / blocked page); a second page for the same event would be noise.

**Design choices, stated so they can be ruled on:**
1. **Not-quiet windows STAY in `summed`.** They are billed correctly, so they are neutral to the vendor-vs-census ratio; dropping them would shrink the cumulative leg without making it more right. The count exists so they stay visible after the row scrolls out of the `--status` tail.
2. **The flag keys on `end_reason`, never on `verdict`** — which is the whole of condition 2: a verdict-keyed fix misses the small window.

**When a small not-quiet window can exist (worked out for the test, recorded because it is not obvious):** an ON window always holds two switches, so its base is ≥ 200 and it is never `small`. A small not-quiet window arises only in a window **adopted** at install/restore — holding only the OFF switch — whose OFF leaks **below** the failed-OFF threshold `max(4, 0.25 × rate)`, so the leak never pages and `_quiet_minute` never finds a birth-free minute before `BIRTHCAP_WINDOW_QUIET_MAX_S`.

**Tests (`token-watch/tests/test_birthcap.py` §10b.1, 7 checks; suite 162 passed, 0 failed, exit 0):** the leaking window (base ≥ 200) keeps verdict `ok` and is flagged; cumulative counts it (1 of 1 window); the adopted-window path is set up and its precondition asserted (`open_reason = "adopt"`); that window is `small`, switch credits 100, base < 200, and flagged; it raises no off-failed, divergence or off-retry page; it is counted and included in `summed`; control — a window that goes quiet ends `off`, is not flagged, verdict `ok`, count 0.

**Mutants (5 added):** never flagged · flag keyed on the billing verdict · flag set on any window not ending at a quiet OFF · not-quiet windows dropped from `summed` · count removed.

**Result (local run, exit code 1): 104 of 107 killed; all 5 P2 mutants KILLED; no mutant NOT-APPLIED.** The 3 survivors are the same pre-existing Windows-only timeout / process-group mutants named under P1. Two fixes on the way there: (a) the *"flag set on any window not ending at a quiet OFF"* mutant first survived — no test held a window cut by the window cap rather than a quiet OFF — so the existing cut-window test (a window with no OFF boundary, cut at two plan blocks) gained one check: a CUT window is not flagged and counts 0; (b) the pre-existing meter-fault mutant reported NOT-APPLIED because P2's edit moved its anchor line — re-anchored to `r.get("verdict") in ("frozen", "backwards")),`, and the re-run applies and kills it. **The CI Test Suite (Linux) is the run of record.**

**⚠️ CORRECTION TO THE PRE-AUDIT (wrong object):** the pre-audit's P2 said the export tool surfaces the flag. **It does not.** `token-watch/tools/export_birthcap_review.py` is a fixed snapshot exporter for the Nov 17–24 OBJ-2 review window: it copies `births/*.jsonl` and `provenance/switches.jsonl` with a manifest and never reads `windows_checked`. **The reader that surfaces the flag is `birthcap.py --status`** — the window rows in its tail (`STATUS_TAIL` = 12) and the new `not_quiet_windows` count in `cumulative`, which survives the tail.

---

## 3. P3 — list, disable duplicates at our receiver, page the rest (OBJ-3; pre-audit §2 P3, Langston Step-2 condition 6)

**What it fixes.** After P1, an OFF event that leaks through its one retry has nothing left to do but page every tick. The likeliest live cause of a leak that survives a confirmed OFF echo is a SECOND webhook on the key pointing at our receiver — the vendor keeps delivering through it whatever we do to ours. P3 answers the first leak after the retry's grace with ONE escalation per event: list the key's webhooks, disable every other active one that points at our receiver, and page what was done and what was left, by id.

**Code (line numbers at this commit):**
- **`token-watch/providers.py:168` `webhook_list()`** — one `GET` of `HELIUS_WEBHOOKS_BASE` (`config.py:444`) through the existing admin helper, so it goes through the provider fence and the pacer like every other vendor call (fence checks below).
- **`token-watch/birthcap.py:302` `_escalation_call()`** — one escalation call as a switch-log record (`kind`, `requested_at`, `responded_at`, `ok`, `credits`, `reason: "off-escalate"`). A 4xx is charged **0** (the vendor refused it, A3); any other failure is charged in full.
- **`token-watch/birthcap.py:320` `_off_escalate()`** — the escalation (behaviour below).
- **Detector (`:590-594`)** — `elif st.get("off_escalated") != st["off_at"]`: runs only on a tick where the retry has ALREADY happened (never on the retry's own tick — the `elif`), and only once per event.
- **`:98` `SWITCH_LOG_CALL_KINDS = ("put", "get", "list", "disable")`** — `switches_on_day` counts all four against the day's ceiling. The `on_fraction` and planned-window readers read only our webhook's confirmed ON/OFF records and are unchanged (tested, §6d).
- **`config.py:466` `BIRTHCAP_ESCALATIONS`** = `provenance/off_escalations.jsonl` — the pre-image of every webhook the escalation disables. **`config.py:470` `BIRTHCAP_LIST_CREDITS = 100`** with the P0 upper-bound comment, and an import-time assert (`:510`) that it equals `SWITCH_CREDITS`, because the list is booked as one switch unit in the ledger — a different price needs its own ledger kind first.

**Design choices, stated so they can be ruled on:**
1. **Our own webhook is never PUT a third time.** It has had its OFF and its retry; if the vendor still lists it active, the page says so by id and that is the person's case. A third identical PUT is what P1 already rules out.
2. **`off_escalated` is set to the event's `off_at` inside `book()`, i.e. only when a call is actually made** (gate A, §9 P3-2; this item first read "BEFORE any call"). `book(rec)` runs after the list attempt whether it succeeded or not, so a list that fails or raises is still not re-charged every tick, and a restart with the state on disk (or the call in the switch log, §9 P1-1) does not escalate again (tested). **The exemption is asymmetric:** blocked by the ceiling BEFORE any call ⇒ nothing is marked and it runs again the next UTC day; blocked AFTER the list is booked ⇒ the event is spent, the duplicate stays active, and the critical page is its only carrier.
3. **Only webhooks whose `webhookURL` equals ours are touched** (condition 6). A webhook pointing anywhere else is listed in the page as "never touched", whatever its state. An already-inactive duplicate is not PUT again.
4. **A duplicate is disabled by echoing back ITS OWN listed body fields** (`_WEBHOOK_BODY_FIELDS` = the five keys of `BIRTHCAP_WEBHOOK_BODY`: `webhookURL`, `transactionTypes`, `accountAddresses`, `webhookType`, `txnStatus`) with `active: false` — never our body, which would overwrite its addresses and types. No `authHeader` and no extra field is sent. **Any of the five missing from the listing ⇒ the webhook is LEFT, with the reason, never a partial PUT** (gate A, §9 P3-1). Residual: a listed `encoding` is not echoed, so the disable PUT may normalise it to the vendor default on a webhook we are switching off; the pre-image is the restore. **A disable counts as done only when the vendor's echo says `active: false`**; otherwise it is named in the page as failed.
5. **The pre-image (the listed object, `authHeader` removed) is written to provenance BEFORE the disable call**, so the action is recorded and reversible even if the process dies mid-call. The test's fake vendor checks, at the moment of the disable call, that the pre-image is already on disk.
6. **The day's count and the ceiling are checked before EVERY call** (the list, then each disable), using the same rule as the breaker: `max(switches_on_day(log), calls[today])`. Each call is then counted, written to the switch log and charged, whatever its result.
7. **The page `birthcap-off-escalated-<event>` (critical) always fires** — including when the ceiling stopped every call and when the list failed — and states: the minutes still arriving, what was disabled, what was tried and failed, what was left and why, the ceiling if it stopped anything, and where the pre-images are.
8. **An unrecognised list response** (neither a list of objects nor `{"webhooks": [...]}`) **is recorded as a failed, charged call**, and nothing is disabled on it.
9. **The list call is booked at 100 credits — the P0 UPPER BOUND** (Langston `1579275176149778433`: true price in (0, 100], n=1, one webhook, one key; no lower bound is ever cited).

**Tests (`token-watch/tests/test_birthcap.py` §6c + §6d, 22 check sites; suite 186 passed, 0 failed, exit 0):** one list, our own webhook not PUT, only the duplicate disabled; the duplicate's OWN body echoed with `active: false`, no secret or extra field; pre-image in provenance once, before the call, without `authHeader`; list and disable recorded under their own kinds (never `put`), ok, 100 credits each; both counted and both charged as `switch`; the page fires critical and names what it did and left, by id; foreign and idle webhooks untouched; the event marked escalated with the off-failed page beside it; a further leak does not escalate again (no second list, PUT or page); ceiling already reached ⇒ no call, page names the ceiling; ceiling reached BY the list ⇒ list made and counted, disable not made, page names the duplicate as not disabled; the `{"webhooks": [...]}` shape accepted; an unrecognised response recorded failed and charged, nothing disabled; a 4xx charged 0, a 5xx charged in full; a disable whose echo still says active counted as failed and named; our own webhook listed active ⇒ still not PUT, named in the page; an event already escalated on disk ⇒ nothing; §6d: `switches_on_day` counts list and disable (4, not 2), `on_fraction` and the planned off windows unchanged by them.

**Fence (`token-watch/tests/test_pipeline.py`, 3 checks, all pass, exit 0):** `webhook_list()` makes exactly ONE `GET` of `HELIUS_WEBHOOKS_BASE` through the provider module; that host is classified (in `RATE_PER_MIN_BY_HOST` or `UNPACED_HOSTS`) and `_pace` admits it; CONTROL — two planted look-alike hosts (`webhooks.planted.example`, `api-mainnet.helius-rpc.com.planted.example`) still raise in `_pace`, so the admission check can fail.

**Mutants (`token-watch/tests/mutate_birthcap.py`, 22 added):** own id re-PUT · a foreign-URL webhook disabled · an inactive duplicate PUT again · OUR body sent instead of the listed one · pre-image keeps `authHeader` · pre-image not written · pre-image written after the call · `off_escalated` not set · the list ignores the ceiling · a disable ignores the ceiling · a 4xx charged · an unrecognised response accepted as ok · echo not checked · list recorded as `put` · disable recorded as `put` · `SWITCH_LOG_CALL_KINDS` shrunk to `("put", "get")` · no page when the ceiling blocks the list · not counted · not charged · not in the switch log · escalation fires on the retry's own tick · escalation repeats every tick.
**Result:** local run, exit code 1: 126 of 129 killed (8 workers); all 22 P3 mutants KILLED; no mutant NOT APPLIED; the 3 survivors are the pre-existing Windows-only process-group ones ("after the group kill, communicate() again", "the per-call timeout is not cut", "a timeout kills only the child") - CI Test Suite (Linux) is the run of record.

---

## 4. P5 — only births delivered while the feed was ON count toward the launch rate (OBJ-5; pre-audit §2 P5)

**What it fixes.** `trailing_launch_rate` de-censors each day's delivered births by dividing them by that day's measured ON fraction. Before P5 it counted EVERY row in the day's births file — including births the vendor delivered through a confirmed OFF (a leak). A leak is delivered in OFF time but was divided by the ON fraction as if it had arrived while ON, so the rate rose by the leak ÷ ON fraction, and the next plan under-sized the allowance (§9h of the Birth Cap record: leaks inflate `trailing_launch_rate`). P5 counts only births whose `first_seen_at` falls inside an ON span.

**Code (line numbers at this commit):**
- **`token-watch/birthcap.py:924` `on_spans(records)`** — the ON spans, from the same confirmed switch records `on_fraction` reads (`kind == "put"` and `ok`): a span opens at each confirmed off→on and closes `BIRTHCAP_OFF_GRACE_S` (60 s, `config.py:475`) after each confirmed on→off. A log with no confirmed switch is one unbounded span `[(None, None)]` — all ON, exactly as `on_fraction` reads it.
- **`:946` `_in_spans(t, spans)`** — start inclusive, end exclusive; `None` = unbounded.
- **`:950` `trailing_launch_rate(now, records)`** — each row's `first_seen_at` is tested against the spans; each day's count is still divided by `on_fraction(records, day)` and a day under 5 % ON is still skipped. **`records is None` (switch log unreadable, `:461-463`) is unchanged: every row counts and every day counts as fully ON.**
- **Only caller: `:465`**, inside the replan block (`plan is None`, a new cycle, or a requested replan) — so parsing every row costs one pass over seven files per replan, not per tick.

**Design choices, stated so they can be ruled on:**
1. **The grace belongs to the TRANSITION, not to every PUT.** Births in the 60 s after a confirmed on→off are the vendor's in-flight tail (A5: 49 s measured) — the same grace the leak detector gives — and count. **An off→off re-PUT (the P1 retry) does not reopen it**: births 30 s after the retry are leak births and are not counted.
2. **Only our own confirmed puts move the state.** An unconfirmed put (`ok` false) and the P3 `list` / `disable` records never open or close a span — `on_fraction` already reads only confirmed puts, and the two must agree on what ON means or the ratio is of two different things.
3. **A row whose `first_seen_at` is missing or unparseable is COUNTED.** Over-counting raises the rate, a higher rate shrinks the next plan's ON time, and that is the spend-safe direction. Dropping it would be the opposite (and silent).
4. **No new configuration.** The grace reuses `BIRTHCAP_OFF_GRACE_S`; a separate constant would let the detector and the rate disagree on when a pause starts.

**Residual, stated:** after a confirmed off→on, deliveries take roughly as long to resume as the in-flight tail takes to stop, so the first ~55 s of each ON span can hold fewer births than true demand. That biases the rate slightly DOWN — the opposite direction to the leak, and bounded by one minute per ON transition; for example, four ON transitions in a day would be ~220 s of under-count in ~18 hours ON (≈0.3 %), an illustration, not a measurement. Not corrected: correcting it would need a second, unmeasured constant.

**Tests (`token-watch/tests/test_birthcap.py` §11b, 8 checks; suite 194 passed, 0 failed, exit 0):** the §11 seven capped days each gain 60 births LEAKED at 08:00 (inside the 06:00–12:00 OFF): the rate stays **400** (300 ON rows ÷ 0.75; 480 if the leak were counted) — CONTROL: the same files read **360** a day without the switch log, so the leak rows are present to be excluded; one day with a confirmed OFF at 06:00 and ON at 12:00: 10 births at 06:00:30 (inside the grace) count, 10 at 06:01:30 do not, 10 at 13:00 count ⇒ 320 ÷ 0.75; an off→off re-PUT at 06:05 does not reopen the grace (its 10 births 30 s later are not counted, 400); an UNCONFIRMED ON put at 07:00 moves nothing (births at 08:00 still OFF, 400); four unreadable rows (bad JSON, no `first_seen_at`, `null`, a JSON list) are counted ⇒ 304 ÷ 0.75; `on_spans` on a log with no confirmed switch returns `[(None, None)]`; a `disable` record carrying `requested: "on"` never opens a span.

**Mutants (`token-watch/tests/mutate_birthcap.py`, 9 added):** every row counts again · no grace after a confirmed OFF · an off→off re-PUT reopens the grace · an unreadable row dropped · unconfirmed puts move the state · list/disable records move the state · the open span after the last ON dropped · an off→on does not open a span · the span start ignored. **Considered and not added:** `on_spans(records or [])` in place of the `None` branch — it is EQUIVALENT (an empty log gives one unbounded span, so every row counts and `on_fraction` is skipped for `None` either way), so no test could kill it; recorded so the gap is deliberate.
**Result:** local run (Windows, 8 workers), exit code 1 by design: **135 of 138 killed; all 9 P5 mutants KILLED; no mutant NOT APPLIED** (138 result lines = 135 KILLED + 3 SURVIVED). The 3 survivors are the pre-existing Windows-only process-group mutants (`communicate() again after the group kill`, `the per-call timeout is not cut`, `a timeout kills only the child`) — they need POSIX process groups and are killed on Linux. **The CI Test Suite (Linux) is the run of record.**

## 5. P4 — a meter running ahead of the plan by more than its reserve replans the same day (OBJ-4; pre-audit §2 P4, Langston `1579238227125080168`)

**What it fixes.** A plan is made once per billing cycle (or on a requested replan) and nothing then checked whether the vendor meter was keeping to it. In November the leak spent ahead of plan for days and the plan only caught up at the next cycle. P4 compares the meter with the plan once per UTC day and, when the meter is ahead by more than the plan's own reserve, asks for a replan from the meter now.

**Code (line numbers at this commit):**
- **`token-watch/birthcap.py:702` `_spend_ahead_check(st, now, usage, hour)`** — all in credits: `spent = remaining_at_plan − creditsRemaining` (the vendor meter, rpc included); `expected = (births_allowance_per_day + switching_per_day + rpc_rate_per_day) × days since planned_at`; **fires when `spent − expected > reserve`** (strictly more) → `_flag_replan(st, "spend-ahead:<hour>")` (`:736`), which the next tick applies like any other replan and records in `replans` with that reason. Every verdict is kept in `st["spend_check"]` (day, at, spent, expected, ahead, reserve, elapsed_days, verdict `fired` / `within` / `other-cycle`).
- **Once per UTC day (`spend_check_day`, `:715-716`)** — the day-boundary instrument Langston adopted at Step 2: inside a day the daily backstop makes spend lumpy, and an hourly straight-line compare reads that shape as overspend (worst clean excursion 88 % of the reserve; at the day boundary ~+40/day, pre-audit §1.6). Price, stated: at the measured meter factor 0.99 a November-sized overspend is seen up to 23 h later.
- **The day is marked only once a verdict is reached** (`:722`, `:734`) — a usage read that throws (e.g. no `creditsRemaining`) leaves the day open, so the next hour retries.
- **Not across a cycle boundary (`:719-723`)** — the usage read's cycle, normalised to the plan's `cycle_start` form, must equal the plan's; otherwise verdict `other-cycle`, no replan (a reset is the cycle replan's job, and the two meters are not comparable).
- **`switching_per_day` is read with a 0 default (`:727`)** — the always-on and refused plans carry none.
- **Placement: `_hourly_crosscheck` `:630`**, right after `usage = usage_fn()` and ABOVE both of its early returns (two consecutive hours; the previous snapshot must open its hour), so a missed tick, a mid-hour first tick or a restart that lost the snapshot still runs it. **Its own `try` (`:629-632`)**: a failed check is logged and cannot cost the hour its snapshot.

**Tests (`token-watch/tests/test_birthcap.py` §11c, `:1291-1379`, 14 checks; suite 208 passed, 0 failed, exit 0).** One plan built so every operand shows: 29,600 births + 2,400 switching + 1,000 rpc = 33,000/day, reserve 5,000, planned 11-27 12:00:30, so the first check of 11-29 is exactly 1.5 days later (expected 49,500). 5,100 ahead fires (and with no usage snapshot at all, as after a restart); the replan is applied at the next tick, recorded with its reason and re-anchors the plan; the next hour, still ahead, is not re-evaluated; the next UTC day evaluates afresh (expected 82,500); 4,900 ahead is `within`; EXACTLY 5,000 ahead does not fire; an always-on plan with no `switching_per_day` reads 0 (expected 45,900) and fires; a skipped hour (snapshot 12 h old, tick mid-hour) skips the hourly compare but still runs spend-ahead; a vendor cycle that is not the plan's gives `other-cycle` — CONTROL: the same 60,000 inside the plan's cycle fires; a usage read with no `creditsRemaining` fails alone (snapshot still taken, day not marked) and the next hour retries and fires (56,000 spent: 5,125 ahead of the 50,875 expected at 01:00:30).
⚠️ **Test-only isolation, stated:** the fake vendor does not bill switch PUTs into its meter, so from the second whole hour the HOURLY compare can add its own `divergence-hour` piece to the joined replan reason. The once-a-day and retry checks therefore read only the `spend-ahead` pieces of the `+`-joined reason (`_sa`, `:1322`), and the next-day check clears that piece first. Production is unaffected — the real meter does bill the PUTs (§9h of the Birth Cap record: zero-PUT hours p50 0.991).

**Mutants (`token-watch/tests/mutate_birthcap.py:341-370`, 13 added):** births allowance dropped · switching dropped · rpc dropped · elapsed from the cycle start instead of the plan · `>=` · reserve ignored · no cycle guard · no once-a-day marker · switching read without its default · day marked before the verdict · placed below the two-hour guards · own `try` dropped · a fired check does not replan.
**Result:** local run (Windows, 8 workers), exit code 1 by design: **148 of 151 killed; all 13 P4 mutants KILLED; no mutant NOT APPLIED** (151 result lines = 148 KILLED + 3 SURVIVED). The 3 survivors are the same pre-existing Windows-only process-group mutants as in §4 — they need POSIX process groups and are killed on Linux. **The CI Test Suite (Linux) is the run of record.**

## 6. P6 — every item's tests, driven through `tick()` (pre-audit §2 P6)

The pre-audit asks that **every case is driven through `tick()`, the production entry point**, and that each guarded line is mutated by line number with the patch confirmed applied and the result judged by exit code. Most of P6 was built together with the items it tests. This section maps where each one lives and closes the one gap.

| item | cases (pre-audit §2 P6) | where, driven through `tick()` |
|---|---|---|
| P1 | one forced re-PUT, recorded, charged, counted, key unchanged; still leaking ⇒ OBJ-3, no further PUT; ceiling ⇒ no retry + `off-retry-blocked`; LOG-count gate; `off_rate_per_min` unchanged; quiet after the retry ⇒ no escalation | `test_birthcap.py` §6b (`:271`) |
| P2 | `off-not-quiet` with base < 200 ⇒ `not_quiet: true`; quiet control; `summed` includes it | §10b.1 (`:918`) — adopted window, ticks at `:930-939` |
| P3 | two webhooks, foreign untouched + named; foreign-id URL match ⇒ listed body echoed `active: false`, pre-image without `authHeader` before the call; ceiling ⇒ nothing called, `off-escalated` names it; outbound fence admits the list URL, refuses the planted ones | §6c (`:346`); fence `test_pipeline.py:248-279` |
| P4 | ahead > reserve ⇒ one `spend-ahead` replan; within ⇒ none; cycle reset ⇒ none; skipped hour / restart still evaluates | §11c (`:1316`) — restart `:1339`, skipped hour `:1381` |
| P5 | planted-leak day ⇒ rate equals the leak-free day's; clean control; `records=None` ⇒ fraction 1.0 | §11b (`:1217`) calls `trailing_launch_rate` **directly** ⇒ **the gap, closed below** |

**THE GAP, with its evidence before the fix.** §11b proves the function, not the path: no check drove the P5 rate through `tick()`. Measured on a scratch copy with the P6 mutant below applied (`birthcap.py:465` → `trailing_launch_rate(now, None)`, so the plan is built from the raw rate and the switch log is never passed): **the existing suite passed 208/0, exit 0, so the mutant SURVIVED.** With the new block inserted the same mutant fails one check (`FAIL :: 360.0`, 209 passed / 1 failed).

**THE FIX — §11b.1 (`test_birthcap.py:1291`).** Two runs of a tick with no plan, so `tick()` reads the switch log itself and builds the plan. Each run has the same 7 days of births: 300 a day in ON time plus 60 leaked at 08:00, which is OFF time.
- With §11's switch log written (ON 18 h, OFF 6 h a day), the plan's `launch_rate_per_day` is **400**: 300 ON births ÷ 0.75 ON fraction. The leaked births are excluded, so it is not 480.
- **CONTROL:** with an empty log the same files plan at **360**, the raw 360 a day. This shows the log is what removes the leak.

**Clean suite:** 210 passed, 0 failed, exit 0.

**Mutant added (`mutate_birthcap.py`, after the P4 block):** `P6: tick plans from the raw rate (the switch log is not passed)`.
**Result:** 149 of 152 killed; the P6 mutant KILLED (FAIL :: 360.0); the 3 survivors are the pre-existing Windows-only process-group mutants; nothing NOT APPLIED; Linux CI is the run of record.

## 7. P7 — Langston's `#1269` riders, and the install procedure (pre-audit §2 P7)

The pre-audit says the riders owed from `B-TOKEN-WATCH-FOLLOWUP-MEMORY` P10 ride this install. Two are code and land here; the third is a procedure and is written down here for Step 6.

**Rider 1 — the `ExecStartPost` fence (`test_birthcap.py` §12b).** The birth cap unit runs the tick as `tokenwatch` and the mint as root after it (`ExecStartPost=+`, the `+` is what grants root); a failure pages through `OnFailure=token-watch-failed@%n.service`. §12b reads `systemd/token-watch-birthcap.service` and checks all four lines, then reads `deploy/install_storage.sh` and checks `ops/birthcap_mint.py` is in `OPS`, so the file the unit runs is the file the installer installs.

**Rider 2 — the installer's import check imports the mint (`install_storage.sh:230-234`).** It imported `config, budget, liveness, birthcap` and not `ops/birthcap_mint.py`, which the unit runs as root after every tick. A mint that could not import would install clean and then fail every tick's unit. The check now puts `ops/` first on the path and imports `birthcap_mint` too. §12b checks the line. **Corrected at gate C (§11):** this read *"(as systemd does when it runs the file from `ops/`)"*, and that was wrong — the check runs from the tree root, so the root is on the path whatever the mint does; systemd runs the mint as a script, where only `ops/` is. A second probe that stands where the unit stands now covers that (§11).
- Run locally against the tree: imports clean, exit 0.
- **Control:** a scratch copy with `assert False, "planted"` appended to `ops/birthcap_mint.py` fails the same command with `AssertionError: planted`. So the check reaches the mint.

**Clean suite:** 213 passed, 0 failed, exit 0.

**Mutants added (`mutate_birthcap.py`, after the P6 mutant; anchors each occur exactly once):**
1. `P7 rider 1: the mint runs as tokenwatch (the + is dropped from ExecStartPost)`
2. `P7 rider 1: the installer stops installing ops/birthcap_mint.py`
3. `P7 rider 2: the import check stops importing birthcap_mint`

Manifest entry #27 (`mutate_birthcap.py`) declared 152 → 155; `mutation-anchor-check.mjs --ci` exits 0.
**Result:** 152 of 155 killed; all three P7 mutants KILLED (each fails its §12b check); the 3 survivors are the pre-existing Windows-only process-group mutants; nothing NOT APPLIED; Linux CI is the run of record.

**Rider 3 — the install procedure (Step 6, not code).** Langston's split PROCEED (`1578306186560671766`, FOLLOWUP-MEMORY Change List :1254) set two conditions; both bind this install:
- **C1.** Stop `token-watch-birthcap.timer` before the first `install` line and start it after `daemon-reload`. `install` without `-C` rewrites every file in place, so a one-minute birth cap tick could read a half-written file. **Never start the copy at HH:12:00** (the summary tick).
- **C2.** As a readback, not an assumption: no follow-up run is live and no periodic lock is held, read immediately before the first `install` line.
- Then `INSTALLED` is updated and every installed hash is checked against the git blob at the installed ref.
- His rider for this change — make the installer skip or atomically swap unchanged files (`install -C`, or temp + `os.replace`). `DISPOSITION: folded into this batch as P8 (§8), per Langston's ruling 1579327972467282022 at Step 4 gate 0.` C1 still binds this install: P8 changes how a file goes in, not whether the birth cap tick runs during the copy.

**Observation (pre-audit P7):** one full UTC day after install that the controller still switches normally — transitions, echoes, zero post-grace births, first ON minute. The `DEPLOY_WINDOWS.jsonl` open row was filed in the Step-2 commit.

## 8. P8 — the installer leaves an unchanged file alone and swaps a changed one in whole (Langston's rider, folded at gate 0)

**Ruling:** Discord `1579327972467282022` — fold the `B-TOKEN-WATCH-FOLLOWUP-MEMORY` atomic/skip rider in as P8, with four conditions, and record the transfer in that batch's close ledger and here, "or the rider is discharged in neither". The transfer is recorded in `B_TOKEN_WATCH_FOLLOWUP_MEMORY_CHANGE_LIST.md` (at the rider's line) and on `RUNNING_ISSUES` #1132.

**Why:** a bare `install` over a live file rewrites every file on every run, so a one-minute timer could import a half-written module. Rider 3's timer stop (C1) covers the birth cap reader for one install; P8 makes every later install safe without it.

**What changed (`token-watch/deploy/install_storage.sh`, worktree lines; re-cited at the P8 ref in the dispatch):**
- **`swap_in()` (:67-72), with its comment (:56-66).** It returns without writing when the live file is byte-identical to the staged one **and** already `644 0 0` — **C-1**, mode and owner are part of the match. It compares with the **live** file, never the previous blob — **C-2** (the box-edit guard ignores carriage returns, so a skip keyed on the blob would leave CRs live and record a hash of bytes the box does not hold). Otherwise it removes any stale `<target>.new`, installs the staged file to `<target>.new` beside the target, and `mv -f`s it over the target — a rename on one filesystem, so a reader opens the old file or the new one, never a partial one. It never renames from the stage (the stage is under `/root`, the targets under `/opt` and `/etc`; a cross-filesystem rename is a copy).
- **The C-3 refusal (:109-113), at the top of section 2, before anything touches the live tree.** Any `*.new` under `/opt/token-watch` (depth 2, so `ops/` and `tools/` are covered) or any `token-watch-*.new` in `/etc/systemd/system` refuses the run: it is a swap a killed run never finished. The message says each target still holds what it held before, and that the box-edit guard will name any file that run did replace. A failed `find` also refuses.
  - **Scope choice, for you to rule on:** in `/etc/systemd/system` only `token-watch-*.new` counts, because other packages' units live there and a stranger's `.new` is not ours to refuse on. `swap_in`'s own `rm -f "$2.new"` covers the same file at each target in any case.
- **Callers:** the file loop and the unit loop (:258-259) and the `INSTALLED` record (:270) now go in by `swap_in`. Untouched as you ruled: `DEST`/`UNITS` stay constants, and `daemon-reload`, the verify block and the :210 remediation text are unchanged.

**Tests (`token-watch/tests/test_birthcap.py` §12c, behavioural — C-4).** §12c cuts `swap_in` and the C-3 block out of the installer text, runs them in a temp tree (owner dropped from `install`, the `644 0 0` match rewritten to the running user's ids), and checks:
- (a) an identical file keeps its inode — the skip took;
- (b) a changed file gets a new inode and the staged bytes; a file absent on the box is installed;
- (c) an identical file at `chmod 600` comes back `644` — mode drift is repaired, not skipped. **Local run: SKIP** — the Windows checkout cannot hold 0600; Linux CI runs it;
- (d) no `*.new` survives anywhere under the temp tree;
- (e) **positive control** for C-3: a clean tree prints `CLEAN`; an unrelated `other.service.new` is not refused; `ops/b.py.new` and `token-watch-n.service.new` each make the run exit 1 with "an unfinished swap is on the box".
- Plus two text checks: the `.new` install line and the `= "644 0 0" ]` match each occur once.
- `test_install_history.py`: its `INSTALLED`-write anchor now reads the `swap_in` line, and `swap_in` is in its live-write verb list.

**Clean suite:** 222 passed, 0 failed, exit 0 (one SKIP, case (c), above).

**Mutants added (`mutate_birthcap.py`, after the P7 mutants) — your four plus one for the C-3 refusal:**
1. `P8 C-1: the skip line is dropped (an identical file is rewritten every run)`
2. `P8 C-1: the skip no longer compares bytes (a changed file is skipped)`
3. `P8 C-1: the skip no longer checks mode and owner (a drifted mode is left)`
4. `P8 C-2: the swap copies instead of renaming (the .new survives, the inode is kept)`
5. `P8 C-3: a left-over .new no longer refuses the next run`

Manifest entry #27 declared 155 → 160; `mutation-anchor-check.mjs --ci` exits 0 (48 harnesses, 0 findings).
**Result:** local Windows run (8 workers, combined with gate A): 167 of 170 killed; the 3 survivors are the known Windows-only process-group mutants ("after the group kill, communicate() again", "the per-call timeout is not cut", "a timeout kills only the child"), which need POSIX process groups — Linux CI is the run of record. All five P8 mutants KILLED.

## 9. Gate A response — Langston `1579333403613069384` (P1 PROCEED · P2 PROCEED with 2 conditions · P3 NOT CLEARED)

Worktree line numbers below; re-cited at the gate-A ref in the re-dispatch.

**CI pin, corrected as ruled.** `f29f79a12` has no run of its own, and neither has `72f8b828e`. The green of record for P1–P3 is run **47731413399 at the merge `cca07722e504b796eeee564b7c46fbf8e7037b68`**, which contains the fix (4/4). The P7 READY-AT push `bfa074ccb` is run 47739438508, 4/4 green; P7 `e967273fd` is covered by run 47738477520 at `b263e0aeb` (contains it), 4/4 green. The header line above is corrected to say this.

**P1-1 — fixed, the "once" now reads the log as the count does.** `_event_call_at(records, reason, off_at)` (`birthcap.py:265`) returns the `requested_at` of the LATEST logged call (`max`, as its docstring says) with that `reason` whose `requested_at >= off_at` (one record per event by construction, so nothing turns on first-vs-latest). Before the leak check, the tick restores `off_retry_at` from an `off-retry` call (:612-615) and `off_escalated` from an `off-escalate` call (:616-617). A tick killed between its PUT and its state save therefore cannot re-arm the retry or the escalation.
- Tests: the retry restored from the log with no state (and its control: an `off-retry` call before this `off_at` does not count); the same pair for the escalation.
- Mutants: the retry restore disabled; the escalation restore disabled; the `requested_at >= off_at` bound dropped.

**P2-1 — fixed by extending the flag, with one residual stated.** When the leak detector fires for the window's own OFF, the tick writes `leak_at` on the open window (:627-629). `_window_compare` sets `row["not_quiet"]` when `end_reason == "off-not-quiet"` **or** the window carries `leak_at`, and copies `leak_at` onto the row (:930-932). So a leaking OFF cut short by an applied replan (`end = "reopened"`) is counted in `not_quiet_windows`. **`not_quiet_windows` is a LOWER BOUND on leaking OFFs, not a census of them:** an OFF whose window closed quiet and THEN leaked is carried by the `birthcap-off-failed-<event>` page, not by any window row (Langston, gate A `1579365902686748825`).
- **Residual (stated, not fixed):** a window that has already closed `off` — a full silent minute after the grace, at or after the 120 s proof time — is gone when births resume later, so that leak is not on any window row. Its carrier is the `birthcap-off-failed-<event>` page, keyed on the same `off_at`, which still fires. OBJ-2 is about a window that never went quiet; this one did.
- Tests: a leak followed by a replan to ON at off+4m gives `end == "reopened"`, `not_quiet` true, `leak_at` on the row, and `not_quiet_windows == 1`. The control (no leak, replan at off+90 s, before the proof time) gives `reopened`, `not_quiet` false, no `leak_at`, and `not_quiet_windows == 0`.
- Mutants: `leak_at` never written; the `leak_at` arm of the flag dropped.

**P2-2 — the two denominators are now both on the line.** The cumulative line carries `windows` (the summed, comparable windows), `not_quiet_windows` (counted over every kept window) and a new `kept_windows` (that count). The comment beside them (:986-987) says never to form `not_quiet_windows / windows`.
- Test: the unpaired-window case, where `windows == 0` and `kept_windows == 1`.
- Mutant: `kept_windows` counts `summed`.

**P3-1 — fixed: the body is validated against the known-good set, never against absence.** `_WEBHOOK_BODY_FIELDS = tuple(BIRTHCAP_WEBHOOK_BODY)` (:315) — exactly the five keys of the full body. Before any disable, `missing = [k for k in _WEBHOOK_BODY_FIELDS if k not in w]` (:384); a listed webhook missing any of them is **not disabled** and goes to `left`, with the page naming the field and saying that a partial PUT is refused. The body sent is then every one of the five (:403).
- **`encoding` is dropped.** It is not in `BIRTHCAP_WEBHOOK_BODY` (`config.py:450-456`), it was never read off a real response (P0 projected six fields, not it), and the pre-image written before the call keeps whatever the vendor listed, so a restore loses nothing.
- Tests: a duplicate missing `txnStatus` is left with the field named and no PUT made; the sent body equals exactly the five keys.
- Mutants: the missing-field check emptied together with a partial body; `encoding` added back to the field list.

**P3-2 — fixed: a blocked escalation no longer spends the event.** `off_escalated` is set inside `book()` (:361), which runs only when a call is actually made. An escalation blocked by the ceiling makes no call, marks nothing, and runs again once the UTC day rolls. **Residual (Langston, gate A):** the exemption is asymmetric — blocked BEFORE any call re-runs next day; blocked AFTER the list is booked spends the event, and the critical page is the only carrier for a duplicate still active (stated in §3 item 2). **The comment landed after gate D (§12): two lines at the top of `book()`, `birthcap.py:361-362`.**
- Test: blocked on day 1 (no call, not marked), then escalates on day 2.
- Mutant: the mark put back before the ceiling check.

**P3-3 — fixed.** A listed item whose `webhookID` is missing, not a string, or empty goes to `left` as "(a listed webhook with no webhookID, url=…, active=…: never touched)" (:385-387). No vendor call is made on it.
- Tests: the three no-id variants.
- Mutant: the id check disabled.

**P3-4 — residual stated, as ruled, in both places.** The LIST price was measured on the vendor's TOTAL meter (`creditsUsed`), while the charge is booked into `switch_charged`, which is compared against the `webhooks` bucket. That a LIST bills that bucket is an inference from the PUT (measured) and the existing GET charge. Bound: at most 100 per escalation call, on the census side — it can hide at most 100 of overbill in the cumulative leg and add at most 100 to the window's |dv − expected|, against a base in the thousands. Now written in the `BIRTHCAP_LIST_CREDITS` comment (`config.py:470-474`) and the `webhook_list` docstring (`providers.py:169-171`).

**Suites (local, Windows):** `test_birthcap.py` 239 passed, 0 failed. Mutants: ten gate-A mutants added after the P8 five (manifest #27 declared 160 → 170). Six existing mutants re-anchored because gate A changed their target lines, each to the same behaviour at its new text: "another receiver" (now an `elif` after the no-id branch), "OUR body" (body now takes all five fields), "once per event" (the mark moved into `book()`; the old 4-space anchor matched twice), "not counted against today's calls" (book now opens with the mark), "retry repeats" (the P1-1 restore added a second `if not off_retry_at`), "never-quiet not counted" (the cumulative line gained `kept_windows`). `mutation-anchor-check.mjs --ci` exits 0: 48 harnesses, 1378 arms, 0 findings. **Result:** local Windows run (8 workers): 167 of 170 killed; all ten gate-A mutants and all six re-anchored mutants KILLED; the 3 survivors are the known Windows-only process-group mutants — Linux CI is the run of record.

## 10. Gate B response — Langston `1579372165923471441` (P4/P5 PROCEED, three observations)

No code change was asked. The three observations are dispositioned here so each has a home:
- **OBS-1** — one sentence at Step 10 stating the net bias of the P5 span filter on the launch rate is about zero. `DISPOSITION: folded into this batch, Step 10 (System Manual).`
- **OBS-2** — the Step-6 one-day observation quotes `st["spend_check"]` once and requires it to be `within` or `fired`; any other value goes back to Langston before close. `DISPOSITION: folded into this batch, Step 6 observation.`
- **OBS-3** — nothing owed. `DISPOSITION: no work — withdrawn, citing 1579372165923471441.`
- The System Impact Map entry names `_spend_ahead_check` as the P4 replan trigger at Step 10.

## 11. Gate C response — Langston `1579374071857291368` (riders 1 and 3 PROCEED · rider 2 PROCEED with one condition, before the Step-6 install)

**The condition.** The rider-2 check (`install_storage.sh:255`) runs `python3 -c` from the tree root, which puts the root on `sys.path`, so it passes whether or not the mint can find the root on its own. systemd runs `python3 /opt/token-watch/ops/birthcap_mint.py` — a script, so `sys.path[0]` is `ops/` alone and `config`/`store` are reachable only through the mint's own `sys.path.insert` at `ops/birthcap_mint.py:31`. Langston measured both arms (exit 0 vs `ModuleNotFoundError: No module named 'config'`). §7's "as systemd does" was my wrong claim and is corrected there.

**What landed.**
- `install_storage.sh:257-261` — a second probe beside the first (which stays, for module-level asserts): `( cd "$stage/ops" && env -u PYTHONPATH TOKEN_WATCH_ROOT="$stage/importcheck" python3 -c "import birthcap_mint" )`. From `ops/`, `python3 -c` puts exactly `ops/` first, the way the unit does. The comment above the first check no longer claims it matches the unit.
- `test_birthcap.py:1683-1695` (§12b) — checks the probe line exists once with `env -u PYTHONPATH`, then RUNS that composition (`cwd=ops/`, PYTHONPATH unset) and requires exit 0.
- `mutate_birthcap.py:381-384` — two mutants: line 31 of the mint deleted; the probe's `cd "$stage/ops"` turned back into `cd "$stage"`. Manifest #27 declared 170 → 172; `mutation-anchor-check.mjs` 0 findings.

**Evidence (local, Windows).**
- Suite: 241 passed, 0 failed, exit 0.
- Both new mutants KILLED by exit code (rc=1), each failing exactly its own gate-C check (run through the harness's own `run_mutant`, indices 155-156 of 172).
- **Control on the shell line itself**, in a scratch copy: intact tree → exit 0; line 31 removed → exit 1, `ModuleNotFoundError: No module named 'config'`; the OLD check on that same broken copy → exit 0. So the new probe discriminates and the old one does not.
- Linux CI is the run of record for the full 172.

**The `birthcap.py` comment (gate A P3-2 residual)** waited until after gate D so the graded `birthcap.py` stayed byte-stable; it landed with C-5 (§12).

## 12. Gate D response — Langston `1579385856609882206` (P8 PROCEED · one fold-in condition C-5 · Step-5 line corrected)

**The condition (C-5).** The unfinished-swap search in `install_storage.sh:111` is scoped: `-maxdepth 2` under `$DEST`, and only `token-watch-*.new` under `$UNITS`. Langston measured both correct at the ref (16 of 16 unit names start `token-watch-`; deepest target is depth 2) but found nothing fencing either against the lists the installer actually writes, and no test or mutant on the `cannot search` arm.

**What landed.**
- `test_birthcap.py` §12c, after case (e) — three checks:
  - every name in `UNIT_FILES` matches the glob the stale search uses (the glob is read out of the installer, not restated in the test);
  - every file in `OPS`, `PINNED`, `CORE` and `TOOLS` sits within the `-maxdepth` the stale search uses (also read out of the installer);
  - **(f)** the `cannot search` arm, run: the §12c harness with `DEST` pointed at a path that does not exist exits 1 with `cannot search`, prints no `CLEAN`, and does not print the stale-swap message — so the two refusals stay distinguishable.
- `mutate_birthcap.py`, after the P8 C-3 mutant — three mutants: the `cannot search` refusal turned into `|| true`; one unit renamed outside the glob (`tw-birthcap.service`); one tool placed one level deeper (`tools/x/export_birthcap_review.py`). Manifest #27 declared 172 → 175.
- `birthcap.py:361-362` — the owed gate-A P3-2 comment, at the top of `book()`. It first went in one line lower, between the mark and the counter, which split the anchor of an existing mutant (`mutate_birthcap.py:310`); `mutation-anchor-check.mjs` reported it ZERO, and moving the comment above the mark cleared it. No code line changed.

**Evidence (local, Windows).**
- Suite: 244 passed, 0 failed, exit 0 (was 241; one SKIP, §8 case (c), unchanged).
- The three C-5 mutants and the C-3 mutant (indices 161-164 of 175): all KILLED by exit code (rc=1), each failing its own check.
- The eleven existing mutants whose anchors sit in or around `book()` (indices 30, 35, 96, 101, 114, 124-128, 173): all KILLED, rc=1 — the comment moved no behaviour.
- `mutation-anchor-check.mjs`: 48 harnesses, 1383 arms, 0 findings.
- **Step 5 is NOT this local run.** As Langston ruled, it needs a fresh green at the landed ref reporting 175 of 175 (172 + these three); the header's CI pin moves with it.

**Residuals (no new work).**
- **The OWNER half of the C-1 match is text-checked only.** `swap_in` skips only when the live file is `644 0 0`; a non-root runner cannot `chown`, so owner drift has never been exercised by any test here. Nobody may cite the tests' silence for it (#661 leg 3). The test name says so.
- **`f0f6aaf3b`'s commit message is wrong in one place.** It says the `swap_in` and C-3 tests are in `test_install_history.py`. They are in `test_birthcap.py` §12c; `test_install_history.py` only had its `INSTALLED`-write anchor moved to the `swap_in` line. §8 above is the body of record. The commit is pushed and graded, so it is not amended; this line is the correction.
- Langston's note on (d)/(e): the clean-tree premise of (e) comes from (d) running just before it; the C-2 mutant breaks both. Do not reorder them.
- **The depth fence is a census of the four lists, not of every `$DEST` target** (Langston, confirm `1579403282458083349`): `swap_in`'s third call writes `$DEST/INSTALLED` (`install_storage.sh:276`), which the fence does not enumerate. Harmless today — a literal at depth 1 — but do not read the fence as covering it.

**Gate D closed.** Langston confirmed C-5 and run 47769210456 as the Step-5 green of record (`1579403282458083349`), re-deriving the fences himself at `ebef565e3` (16/16 units in the glob, 26/26 files within depth 2) and the mutant count by AST (175). He could not read the job log (403), so his 175/175 is derived from the blocking step's success, not quoted from the log.

## 13. Step 6 — the install, the 12-07 abort, and the re-run order

**The C2b ruling (Langston `1579438120318013514`, 12-07 10:03Z) stands.** Stop the seven timers (timers only, never a service), let every run end on its own, then C1, the C2 readback, the install, the restore, with a named restore command and an abort deadline, and verify the follow-up catch-up by `LastTriggerUSec` reaching T4.

**12-07 attempt — aborted before the install.** `/root/ic_s6b.sh` stopped all seven timers and waited on the follow-up run. At 10:40:01Z the PM usage stop (KD-106) sent it TERM; its trap restored all seven timers, the backstop was disarmed, and `INSTALLED` stayed `688a34d7e` with 3 history lines. Nothing was installed. Langston confirmed on 12-10 (`1580679178120859799`) that no review was lost.

**Finding — pausing the birth cap controller left the feed silent and paged it (alert `a7beb59e`, owner CC-INFRA, mine by cause).**
- The birth cap switched the feed OFF on its plan at 10:02:20Z, then its timer was stopped with the other six. No tick ran until the trap restored it; the 10:40:02Z tick switched the feed ON (`journalctl -u token-watch-birthcap`, 12-07 09:55–11:05Z).
- Census, `births/2026-12-07.jsonl` by `first_seen_at`, 09:30–12:00Z (3,333 rows): exactly one silence longer than 300 s, **10:03:10.53Z → 10:40:56.20Z, 2,265.7 s**. The `gaps.jsonl` row (`started_at` 10:03:10.53Z, `ended_at` 11:39:55Z, 5,804.8 s, estimate 1,390.7) closes only at the next hourly feed check (`OnUnitActiveSec=3600s`; journal 11:40:02Z "feed recovered after 5805s"), so its end and duration overstate the silence; the census figure is the real one. The feed-watch timer was itself one of the seven paused, so the page fired on its first run after the restore (10:40:02Z reading, alert minted 10:40:06Z).
- **Why it paged, and why that is correct.** `liveness.planned_windows` (`/opt/token-watch/liveness.py:91-123`) ends an open OFF window at `last_tick + BIRTHCAP_CONTROLLER_STALE_S (300) + BIRTHCAP_RESTART_GRACE_S (90) + 120` = 510 s after the controller's last tick, because a stopped controller cannot be keeping the feed off on purpose (Langston gate B). With the timer stopped after its 10:04:20Z tick, the window closed about 10:12:50Z, so the rest of the silence counted as a real gap. The detector worked as built; the procedure was wrong.
- **The planned part of the silence is not a loss.** At the plan's duty (`on_s` 5,723.7 of a 7,200 s block) an OFF lasts about 1,476 s, so roughly 25 of the 37.8 minutes would have been silent anyway; the excess is the ~13 minutes after the plan would have switched back ON. ⚠️ That split is from the plan's averages, not from the switch log, and is NOT RE-READ.
- **Disposition:** folded into this batch, as the re-run order below. `a7beb59e` is resolved with evidence (the census rows above, the restored feed and the gap ledger), never acked; the row keeps the first gap's start, and `gaps.jsonl` shows no later gap.

**The re-run order (`/root/ic_s6c.sh`, narrows C2b's hold, sent to Langston before it runs).**
1. Fetch, confirm `d9cb93d1d` is on the branch, take the installer from the blob; arm a backstop restore at 2026-12-11 01:45:00Z.
2. Stop the **six** non-birth-cap timers only; wait until their services are all inactive and the minute is outside 10–13. Abort deadline 2026-12-11 01:30:00Z.
3. If `/root/ic_s6c.abort` exists (a Langston objection), stop here and restore.
4. **C1:** wait for a moment just after a birth cap tick (service inactive, second 25–45), then stop the birth cap timer. The controller is paused for about a minute, inside the 510 s the detector allows, so even an OFF feed stays a planned window.
5. **C2 readback on all seven** (service states, `/proc/locks` on the `periodic.lock` inode, `lslocks`), then the install, then the restore of all seven timers, backstop disarmed.
6. Catch-up proof: `LastTriggerUSec` of the follow-up timer ≥ T4. The birth cap state (`applied`, `last_tick`) is logged before the pause, after C1, and one tick after the restore.
Restore command if anything dies: `systemctl start token-watch-birthcap.timer token-watch-followup.timer token-watch-summary.timer token-watch-tier.timer token-watch-cold-offbox.timer token-watch-store-watch.timer token-watch-feed-watch.timer`.

**Alert `a577a4c6` (critical, routed to CC-INFRA by Langston's marker) — the 12-09 20:31Z OFF that did not take.**
- `provenance/switches.jsonl`: the 20:31:20Z OFF PUT returned **HTTP 500 Internal Server Error** from the vendor (a server-side error, the same class as the 27 resolved in the backstop's §9g). The next tick read the webhook back (`echo_active: true`, 20:32:20Z) and its OFF PUT succeeded (`echo_active: false`, `echo_disabled_at` 20:32:20.806Z). The plan's ON followed at 20:50:20Z.
- **Births:** the failure kept the feed ON one minute longer; it caused no gap. Census `births/2026-12-09.jsonl` by `first_seen_at`: 40 births between the failed PUT and the good one (20:31:20–20:32:20Z), 28 inside the 120 s in-flight grace after it, **0 from 20:34:20Z to the ON at 20:50:20Z** — the measured switch. Positive control: 192 births in the six minutes before the failure, 29 in the two minutes after the ON.
- **Credit cost of the failure:** 200 credits — the failed PUT (100) and the read-back GET (100). The hour's `switch_credits` of 400 is those two plus the good OFF and the ON.
- Resolve with this evidence, never ack (its key is timestamp-stamped and cannot self-clear).

**Alert `a22e63f4` (critical, routed to CC-INFRA by Langston's marker `1580907050341236828`) — the 12-11 09:18Z ON that did not take.** Read 2026-12-13 from the controller's own state; the alert was untouched while the laptop was down (12-11 02:44Z → 12-13 09:11Z).
- `provenance/switches.jsonl` lines 461–464: the 09:18:20.70Z ON PUT **timed out** after 20.7 s (`URLError: <urlopen error timed out>`, no HTTP status — a transport timeout, not a vendor error). The 09:19:20Z read-back GET also timed out. The 09:20:20Z GET read `echo_active: false` and the same tick's ON PUT succeeded (`echo_active: true`, responded 09:20:21.30Z). **Recovery minute: 09:20Z** — two controller ticks, no hand action. The next transitions (10:53:20Z OFF, 11:18:20Z ON) took normally.
- **Births:** this failure ran the other way from the 12-09 twin — it kept the feed **OFF** two minutes longer than planned, so it **caused a gap**. Census `births/2026-12-11.jsonl` by `first_seen_at` (29,666 rows in the file): **0 births from the failed PUT to the good one (09:18:20.70–09:20:20.38Z)** — the dark window, which reads zero by construction because the feed was off. First birth after the good ON at 09:21:13.01Z. Positive control: 16 births in the two minutes after the ON, 88 in the four after that, 132 in 08:40–08:46Z before the 08:54Z OFF; last birth before the window 08:55:08.45Z (inside the 120 s grace after that OFF). **Births missed: not measured** (a feed that is off records nothing); at the post-ON rate (104 in 6 min) two minutes is on the order of 35 — an estimate, not a count.
- The gap is under the 300 s silence line, so `gaps.jsonl` has no row for it (file last written 12-07) — consistent, not a miss.
- **Credit cost of the failure (our ledger's `credits` field):** 300 — the timed-out PUT (100), the timed-out GET (100) and the read-back GET (100). Whether the vendor billed the two timed-out calls is not established.
- Resolve with this evidence, never ack.

## 14. Step 6 — the install, done 2026-12-11 01:37:32Z

**Result: installed.** `d9cb93d1d338328bce7c7c45afdb7859ca4dca8b` is on staging (previous `688a34d7e`). The run was `/root/ic_s6e.sh` (sha256 `3bfec4ea954d1343…`, same bytes as the scratch copy), as transient unit `ic-s6e`, start 00:08:14Z, end 01:38:28Z, `Result=success`, rc 0. Log `/root/ic_s6e.log`.

**The two runs before it, and why each stopped.**
- `ic_s6c` (23:29:29Z) was stopped by me at 23:37:34Z to swap in `ic_s6d`, which carried Langston's additions: the enabled-flag assert, the hard instant (last tick + 510 s) printed before the stop, the lock-file and holder-PID check at C2, and the after-restore check that a tick landed after the stop. Its trap restored all seven timers at 23:37:34Z.
- `ic_s6d` (23:37:34Z) **aborted at C2 on a false positive, 00:04:26Z, before the install.** The lock file was absent (the normal state between runs), so `stat` printed nothing, and the `/proc/locks` check then grepped for `:` with an empty inode — which matches every line. It saw three unrelated locks and refused. `lslocks` showed none, and every service was inactive. The script restored all seven timers at 00:04:26Z, but left its backstop armed (the restore did not disarm it). The birth cap had been paused 00:04:25→00:04:26Z with the feed ON, so no gap.
- `ic_s6e` fixes both: the `/proc/locks` grep runs only on a real inode, and `restore()` disarms the backstop. The lock verdict is recorded as file age against 30 min (Langston `1580733037388369951`).

**The run, from its log.**
| point | time (Z) | what was read |
|---|---|---|
| six non-birth-cap timers stopped | 00:08:16 | all six `inactive`; birth cap timer `active` |
| follow-up run ends on its own | 01:36:46 | `Deactivated successfully`; 512.0M peak (its cap — not an OOM) |
| six services inactive | 01:36:57 | — |
| hard instant fixed | — | last tick 01:36:20 → hard instant 01:44:50 |
| **C1** birth cap timer stopped | 01:37:26 | timer and service `inactive`; feed `applied=on` (so a pause cannot leave it silent) |
| **C2** readback, all seven | 01:37:26 | seven services `inactive`; `lslocks` none; lock file absent → clear |
| installer | 01:37:32 | exit 0; `INSTALLED d9cb93d1d…`, `history_kept: true`, actor `cc-infra` (claim; transport `unknown`) |
| restore, all seven timers | 01:37:32 | all seven `active`; backstop disarmed |
| first birth cap tick after the stop | 01:38:21 | 389 s inside the hard instant; tick `action: None` |
| follow-up catch-up | 01:37:32 | `LastTriggerUSec` = T4 |

The restore's last line, *"Failed to stop ic-s6e-restore.timer: Unit … not loaded"*, is harmless: `restore()` had already disarmed the backstop a few lines earlier and the script tried a second time.

**Independent readback, 01:39:54Z (`ic_hchk.py`, run on staging and removed).** For every file in the INSTALLED record: sha256 of the live file = sha256 of the blob at `d9cb93d1d` — **42 of 42, 0 mismatches**; the control (a deliberately wrong hash) came back False. `INSTALLED.history` has 4 lines. All seven timers loaded and active. Feed watch shows no wall-clock next run because it is a relative timer (1 h after its last run, 01:37:32Z ⇒ about 02:37Z); that is normal. The `ic-s6e*` units are gone; no lock file.

**What the installer does not do, and what the restore did instead.** The installer prints that it does not enable timers, and that the cold-offbox, store-watch and feed-watch timers are enabled by hand (feed watch only after the A7 drill). The restore did not enable anything new: it started the same seven timers that were running before the install. Nothing was switched on that was off.

**Two unit failures caused by the restore, both raised alerts (state `scheduled` at 01:37Z):**
- **`6a3f1d56-a38d-4ea4-a67a-1432d6f88cec` — follow-up exit 75 at 01:37:32Z.** Starting all seven timers at once fired the follow-up catch-up and a summary run in the same second. Summary took the shared lock; the follow-up logged *"another periodic job holds the lock — cycle SKIPPED"* and exited 75. A lock race the restore caused, not a code fault. **DISPOSITION: folded into this batch** — resolved with evidence once the next follow-up run exits 0; never acked. **Lesson for any future restore: start the timers one at a time, summary last.**
- **`0c9976a6-c2ad-4f33-9928-9a7aca26257e` — summary exit 3 at 01:37:44Z.** Summary did publish, then its memory tripwire (exit 3 when peak memory passes 70% of its 384 MiB cap) fired at 279.3 MiB. `summary.py`, its unit, `obs_fold.py` and `follow_up.py` are unchanged between `688a34d7e` and `d9cb93d1d` (`git diff --stat` prints nothing), so the install did not cause it. Real summary builds are rare (the follow-up usually holds the lock at :12), and their peaks have climbed with the data: 234.2 MiB (12-02), 243.5 (12-04), 279.3 (12-11). The tripwire's own comment says raising or removing the cap is a P10/P15 item of B-TOKEN-WATCH-FOLLOWUP-MEMORY. **DISPOSITION: added to B-TOKEN-WATCH-FOLLOWUP-MEMORY**, decided with P15 at its 12-12T06:00Z grade. The alert stays open until then.

**Carried forward from Langston, for any later relaunch of this kind of script (`ic-s6f` template, `1580753983956459662`, `1580761063744348233`):** four guard negative tests sent to him first; an UNREADABLE branch on any file read (record the exit status and the literal value each sample); never read a `ps` exit status off a pipeline. Also: TERM does not unwind the periodic lock (no SIGTERM handler), so a killed job leaves a lock that only ages out after 30 min.

**Cleanup:** `/root/ic_s6c.*`, `/root/ic_s6d.*` and `/root/ic_s6e.*` on staging removed after this record is pushed.

## 15. Step 7 observation checkpoint — 2026-12-17

Graded Dec 12 first, the first complete UTC day after the `d9cb93d1d` install. Joined the retained switch requests and echoed state in `/var/lib/token-watch/provenance/switches.jsonl` to `first_seen_at` in the daily Token Watch birth census. The read included both day boundaries, retained OFF transitions that crossed midnight, and counted arrivals after the 60-second grace. The first-ON result uses a rolling 60 seconds from the matching ON echo.

| UTC day | Birth records | Matching PUT echoes | OFF spans intersecting day | Spans with post-grace births | Post-grace births | ON returns with births in first 60 s |
|---|---:|---:|---:|---:|---:|---:|
| Dec 12 | 29,663 | 24/24 | 13 | 6 | 11 | 11/12 |
| Dec 13 | 29,633 | 24/24 | 13 | 5 | 12 | 11/12 |
| Dec 14 | 29,622 | 24/24 | 13 | 7 | 21 | 11/12 |
| Dec 15 | 29,638 | 18/18 | 10 | 3 | 17 | 8/9 |
| Dec 16 | 29,636 | 22/22 | 12 | 3 | 18 | 10/11 |

REVIEWER: fresh claim-only read, Dec 12. Independently reproduced 11 distinct launch rows in 6 of 13 OFF spans after the echoed OFF plus 60 seconds and through the next ON request. A five-minute ON control at 00:01–00:06 UTC returned 141 births. All 11 rows landed within 9.833 seconds after grace. Nine of those launches were also created after grace. The census witnesses receiver ingestion. The source subscription is unverified. The production detector counts complete post-grace minutes, and all 13 Dec 12 spans had zero births in those minutes. The 06:33:21 UTC ON return had zero arrivals in the first rolling minute and six in the first complete wall-clock minute at 06:34 UTC. The fresh reader matched live `birthcap.py` and `receiver.py` to `d9cb93d1d`.

Dec 13–16 are follow-through owner reads (NOT RE-READ). On Dec 17 the spend check at 00:00:20 UTC recorded `within`. The observed days miss the registered zero-post-grace criterion. Step 7 and its observation window remain open pending the reviewer’s disposition of the literal criterion, the grace-tail behavior and the next eligible observation. The registered deadline is Dec 20 00:00 UTC and review is due Dec 21 00:00 UTC.

**Re-read recipe for Dec 12.** Use the confirmed `kind=put` rows from `switches.jsonl` that straddle the day. Check `ok` and that `echo_active` matches `requested`. Pair each confirmed OFF echo with the next ON request, joining by interval rather than by wall-clock minute. Count birth rows with `first_seen_at` at or after `responded_at(OFF) + 60 s` and before `requested_at(ON)`, clipped to `[Dec 12 00:00Z, Dec 13 00:00Z)`. Repeat with the ON response as the endpoint to check the acknowledgement gap. For full-minute grading, start at the next minute boundary after OFF plus grace and stop at the last complete minute before ON. For resumption, separately count `[responded_at(ON), responded_at(ON) + 60 s)`. The five-minute ON positive control is `[00:01Z, 00:06Z)`. Use timestamps and counts only in the review record. This check is for the headless controller’s OFF/ON behavior and has no affected browser surface.

### Dec 17 reviewer disposition and next reads

Coltrane ruled at 14:22:50 UTC on request `1583126316138627134` at `2b0b5b35da3ca301a748ed9be486f1185bca739c`. Keep Step 7 and the window open. The Dec 12 independent census missed the literal zero-post-grace criterion. Coltrane verified the installed controller, receiver and config hashes and reproduced the detector boundary with planted arrivals. Four grace-tail arrivals did not trigger it. Moving the fourth into a complete minute containing three others crossed its firing threshold. His account could verify the live hashes and run the installed helper, while the independent census above supplied the birth and switch ledger read. The receiver’s records show ingestion. Source subscription identity is still unverified.

Grade Dec 17, 18 and 19 after each UTC day closes. Carry the last confirmed state in from before midnight and use enough next-day ledger to finish a crossing interval and its first ON minute. Keep request and response instants, matched echoes, retries and failed PUTs in sequence. A repeated matching OFF while already OFF does not restart grace. A failed PUT or timeout is not a confirmed transition. Use a valid GET readback as state evidence at its recorded instant and mark any uncertain boundary ungraded. Count distinct arrivals for each confirmed interval from the OFF response plus 60 seconds inclusive to the ON request exclusive. Report the ON request-to-response gap and the rolling first ON minute separately, and include a known ON positive control. A day without sufficient boundary evidence is ungraded. Preserve exact per-span times and counts for independent re-read.

Next full-day grade is Dec 18 00:00 UTC for Dec 17, with a boundary catch-up if the ongoing span or first ON minute has yet to complete. If no day qualifies by Dec 20 00:00 UTC, record the miss for the Dec 21 00:00 UTC review. Keep the 60-second threshold and registered window in place.

### Dec 19 UTC — Dec 17 and 18 closed-day catch-up

**NOT RE-READ — owner grades.** Read Dec 17 at 23:50:13 UTC on Dec 18, and Dec 18 at 00:01:32 UTC on Dec 19. Used the primary switch ledger before and after each UTC boundary and the retained daily birth records. Repeated matching OFF does not reset grace. Counted distinct (mint, created-at) pairs at first receipt from each OFF echo plus 60 seconds to the next ON request, clipped to day. Kept the ON request-to-echo gap, complete UTC minutes, and the rolling first 60 seconds after the ON echo separate. The first-ON column uses the next day's records when needed and is included in that next day's daily return total. No source subscription identity claim.

| UTC day | Birth file records / distinct keys | Confirmed PUTs / requests | Closed intersecting OFF spans | Spans with post-grace births | Post-grace births / complete-minute births | ON receipts with arrivals in first 60 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Dec 17 | 29,663 / 29,660 | 22/22 | 12 | 4 | 11 / 0 | 11/11 |
| Dec 18 | 29,843 / 29,842 | 16/16 | 9 | 2 | 3 / 0 | 7/8 |

| UTC date graded | OFF echo | ON request | ON echo | Post-grace | Complete-minute | ON request-to-echo | First rolling ON minute |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Dec 17 | 2026-12-16T20:36:22.353111Z | 2026-12-17T00:00:20.867550Z | 2026-12-17T00:00:21.650571Z | 0 | 0 | 0 | 9 |
| Dec 17 | 2026-12-17T00:18:22.529451Z | 2026-12-17T00:43:20.694977Z | 2026-12-17T00:43:21.490014Z | 2 | 0 | 0 | 11 |
| Dec 17 | 2026-12-17T02:18:22.530531Z | 2026-12-17T02:43:20.538896Z | 2026-12-17T02:43:21.433886Z | 2 | 0 | 0 | 1 |
| Dec 17 | 2026-12-17T04:18:22.170769Z | 2026-12-17T04:43:22.258693Z | 2026-12-17T04:43:23.065540Z | 0 | 0 | 0 | 11 |
| Dec 17 | 2026-12-17T06:18:22.564289Z | 2026-12-17T06:43:21.429905Z | 2026-12-17T06:43:22.253589Z | 0 | 0 | 0 | 2 |
| Dec 17 | 2026-12-17T08:18:20.736008Z | 2026-12-17T08:43:22.233329Z | 2026-12-17T08:43:23.190454Z | 0 | 0 | 0 | 5 |
| Dec 17 | 2026-12-17T10:18:20.793601Z | 2026-12-17T10:43:21.437269Z | 2026-12-17T10:43:22.285374Z | 0 | 0 | 0 | 7 |
| Dec 17 | 2026-12-17T12:18:20.889041Z | 2026-12-17T12:43:20.567795Z | 2026-12-17T12:43:21.500458Z | 0 | 0 | 0 | 4 |
| Dec 17 | 2026-12-17T14:18:21.707269Z | 2026-12-17T14:43:22.340641Z | 2026-12-17T14:43:23.145723Z | 2 | 0 | 0 | 10 |
| Dec 17 | 2026-12-17T16:18:20.868431Z | 2026-12-17T16:43:22.199731Z | 2026-12-17T16:43:22.988659Z | 5 | 0 | 0 | 7 |
| Dec 17 | 2026-12-17T18:18:21.544508Z | 2026-12-17T18:43:22.021050Z | 2026-12-17T18:43:22.825430Z | 0 | 0 | 0 | 5 |
| Dec 17 | 2026-12-17T19:48:21.484376Z | 2026-12-18T00:00:20.717786Z | 2026-12-18T00:00:21.501151Z | 0 | 0 | 0 | 26 |
| Dec 18 | 2026-12-17T19:48:21.484376Z | 2026-12-18T00:00:20.717786Z | 2026-12-18T00:00:21.501151Z | 0 | 0 | 0 | 26 |
| Dec 18 | 2026-12-18T01:32:22.577668Z | 2026-12-18T01:58:21.626340Z | 2026-12-18T01:58:22.336965Z | 0 | 0 | 0 | 6 |
| Dec 18 | 2026-12-18T03:32:20.617627Z | 2026-12-18T03:58:22.305588Z | 2026-12-18T03:58:23.085364Z | 2 | 0 | 0 | 4 |
| Dec 18 | 2026-12-18T05:32:20.935300Z | 2026-12-18T05:57:22.298068Z | 2026-12-18T05:57:23.118767Z | 0 | 0 | 0 | 0 |
| Dec 18 | 2026-12-18T07:32:21.819364Z | 2026-12-18T07:57:22.269933Z | 2026-12-18T07:57:23.216451Z | 0 | 0 | 0 | 2 |
| Dec 18 | 2026-12-18T09:32:22.114131Z | 2026-12-18T09:58:21.394375Z | 2026-12-18T09:58:22.264194Z | 0 | 0 | 0 | 8 |
| Dec 18 | 2026-12-18T11:32:21.062458Z | 2026-12-18T11:58:22.316892Z | 2026-12-18T11:58:23.136265Z | 1 | 0 | 0 | 6 |
| Dec 18 | 2026-12-18T13:32:21.349481Z | 2026-12-18T13:58:21.483132Z | 2026-12-18T13:58:22.215878Z | 0 | 0 | 0 | 2 |
| Dec 18 | 2026-12-18T15:13:21.248925Z | 2026-12-19T00:00:21.638872Z | 2026-12-19T00:00:22.423568Z | 0 | 0 | 0 | 3 |

Five-minute positive controls after the midnight ON echoes counted 151 births on Dec 17 and 175 on Dec 18. An independent counting expression run by the owner reproduced five Dec 17 late arrivals in the 16:18 UTC span and two Dec 18 late arrivals in the 03:32 UTC span. At Dec 18 05:57:23.118767 UTC the first rolling minute had zero arrivals, and the first complete UTC minute starting 05:58 UTC had 21. Daily allowance truncation was recorded at Dec 17 19:48:21 UTC (29,629 against 29,600 at the tick) and Dec 18 15:13:20 UTC (29,708 against 29,600 at the tick). Both reopened on the next midnight echo. At the Dec 19 rollover the controller showed `on`; `spend_check` was `within` at 00:00:21 UTC. The first-minute control counted three births after the confirmed 00:00:22 UTC echo. The installed controller, receiver, config and liveness files matched all four reviewed blobs at `d9cb93d1d` on the Dec 18 23:53 UTC read.

**Keep Step 7 open.** Both days miss the literal zero-post-grace criterion. Zero arrivals in complete post-grace minutes cannot override it. The Dec 19 day remains in observation through Dec 20 00:00 UTC. Wait for any crossing OFF interval and its first ON minute before final grading. Preserve the Dec 21 00:00 UTC reviewer return and all separate P10/Opening Range conditions.

### Dec 19 UTC final registered day — Step 7 owner grade, checked Dec 20

**NOT RE-READ — owner measurement.** Repeated the retained staging-only read at 08:35:40.433573 UTC Dec 20. Matched successful switch requests to active-state echoes and counted the first receipt per distinct mint and creation time, clipped to Dec 19 UTC. Repeated OFF calls did not restart the registered 60-second grace. Raw mint IDs stayed on staging. Positive control reproduced the published Dec 18 count of 29,842 distinct arrivals, 16/16 matched switch requests, three late arrivals in two of nine intervals, and 175 arrivals in the initial five minutes after the midnight ON echo.

Dec 19 had 29,659 retained arrival records and 29,658 distinct arrivals. All 22/22 Dec 19 switch requests matched their echoes. The 12 closed intervals include the carry from Dec 18 and the final one that ended after Dec 20 00:00 UTC. Fourteen distinct Dec 19 arrivals landed after grace across 8 of 12 intervals. Across those 12 intervals the complete post-grace UTC minutes held zero arrivals and the ON request-to-echo spans held zero. Ten of the 11 ON echoes inside Dec 19 had an arrival in the first rolling minute. The initial midnight five-minute control counted 167 arrivals. The final Dec 20 ON echo had three in its first minute, separate from the Dec 19 ON denominator.

| OFF echo | ON request | ON echo | Post-grace | Complete-minute | ON request-to-echo | First rolling ON minute |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 2026-12-18T15:13:21.248925Z | 2026-12-19T00:00:21.638872Z | 2026-12-19T00:00:22.423568Z | 0 | 0 | 0 | 3 |
| 2026-12-19T00:46:21.782588Z | 2026-12-19T01:12:21.624573Z | 2026-12-19T01:12:22.432782Z | 0 | 0 | 0 | 12 |
| 2026-12-19T02:46:20.683241Z | 2026-12-19T03:12:21.946459Z | 2026-12-19T03:12:22.731505Z | 0 | 0 | 0 | 4 |
| 2026-12-19T04:46:21.322599Z | 2026-12-19T05:12:21.417377Z | 2026-12-19T05:12:22.221156Z | 2 | 0 | 0 | 6 |
| 2026-12-19T06:46:22.346044Z | 2026-12-19T07:12:22.335648Z | 2026-12-19T07:12:23.134555Z | 0 | 0 | 0 | 11 |
| 2026-12-19T08:46:21.028322Z | 2026-12-19T09:12:22.273788Z | 2026-12-19T09:12:23.053150Z | 5 | 0 | 0 | 6 |
| 2026-12-19T10:46:20.655076Z | 2026-12-19T11:12:22.341304Z | 2026-12-19T11:12:23.145834Z | 2 | 0 | 0 | 5 |
| 2026-12-19T12:46:21.187176Z | 2026-12-19T13:12:22.275080Z | 2026-12-19T13:12:23.113506Z | 1 | 0 | 0 | 9 |
| 2026-12-19T14:46:22.536505Z | 2026-12-19T15:12:20.521027Z | 2026-12-19T15:12:21.313600Z | 1 | 0 | 0 | 0 |
| 2026-12-19T16:46:22.110134Z | 2026-12-19T17:12:22.313536Z | 2026-12-19T17:12:23.129285Z | 1 | 0 | 0 | 12 |
| 2026-12-19T18:46:21.168823Z | 2026-12-19T19:12:20.683417Z | 2026-12-19T19:12:21.764157Z | 1 | 0 | 0 | 6 |
| 2026-12-19T20:37:22.578989Z | 2026-12-20T00:26:20.625378Z | 2026-12-20T00:26:21.351892Z | 1 | 0 | 0 | 3 |

**Registered condition missed. Keep Step 7 open for Coltrane's Dec 21 00:00 UTC review.** This owner grade covers the final registered day, including both boundaries. Warning `8aa3bb6f-de8f-473d-ab38-e2073487ff3f` remains active and unacknowledged pending review and canonical register disposition. No timer or runtime changes. OLD and PM receipt `1584126641838366752`.

### Dec 21 01:19:56 UTC — Coltrane receipt and replacement-day gate

Coltrane replied to INFRA receipt `1584378908378136705` and confirmed **row 19b stays at Step 7, P7 MISS**. He independently verified that staging warning `8aa3bb6f-de8f-473d-ab38-e2073487ff3f` resolved at 01:15:50.968 UTC through the CLI as `codex-infra`, with `3704ddb84d68b91b435eb1fe6754e689339a4a22` as evidence. INFRA re-read that terminal ledger row. The acknowledgement fields were filled by the single resolution operation. The original Dec 19 observation at `c14ea3d6e391b4f874074d1dd0d84d2b254a77f6` remains NOT RE-READ for its source evidence.

INFRA read back the close entry on canonical shared at `3704ddb84d68b91b435eb1fe6754e689339a4a22`, with exact CI `50702929979` four jobs green. Coltrane reported that his refreshed mirror still returned `42e8bae7e` and refused the exact close SHA. His independent verification of the register change remains open. Return that exact close to him for independent readback once it is reachable through his normal review path.

Before Step 8, INFRA must register one replacement full UTC day and name the independent reader and review time through the existing scheduling and access process. The installed-ref re-read must retain both UTC midnight boundaries, match transitions and any retries or readbacks, count distinct first receipts from OFF echo plus 60 seconds through the instant before the next ON request, and keep the request-to-echo counts separate. PASS requires zero distinct post-grace arrivals across all confirmed OFF spans and a birth in every rolling first ON minute. Carry the ON positive control and OBS-2 `spend_check` value of `within` or `fired` from the 00:03:11 UTC ruling on request `1584359795895570574`.

This receipt covers the expired-window record and warning. Replacement timing, reader and review time remain pending. P10 #1246 recovery and the independent row 19c reader, database-owner exclusion and cleared-slot gates stay in force.
