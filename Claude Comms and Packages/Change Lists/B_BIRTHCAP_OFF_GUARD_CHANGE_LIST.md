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

## 15. Dec 30 retained OFF and natural ON incident read

Both active critical alerts `6e7f733b-804e-4f48-b252-59757585a5f8` and `49ff88fd-12ed-445c-8619-a7f13fc36209` were read directly and remained unacknowledged. The 02:49:20.462705 UTC OFF PUT echoed inactive and the expected URL, with authenticator presence false and compound validation false. The natural 02:50:20.458568 UTC GET also read inactive. An automatic OFF retry again returned inactive with authenticator presence false. The census counted 51 rows from the OFF request through retry plus 120 s, and zero from the end of that proof delay to the 03:32:25 UTC retained read. The controller projected ON for 03:43:20 UTC.

The ten minutes printed by `49ff88fd` contain 570 births. All ten fall after the confirmed 01:43:20.701912 UTC ON and before the 02:49:20 OFF request. The preceding 00:49 OFF had zero rows from 120 s after its request up to that ON, with 48 rows recorded in the two minutes immediately following ON as a control. At the 02:50 GET the controller could recover applied OFF without a new OFF boundary. Installed `birthcap.py` SHA-256 is `84b5ebec056e6b027628f4d678a057070b466aa5953d5907ea048611efa69e1f` and matches Git blob `b0732331b92be157479950d8709a6453daeebe67` at `d9cb93d1d`. The owner ran the pinned minute detector on the exact ten bucket counts plus the 02:49 control. The prior event stops cleanly at ON, while passing that prior boundary through 02:50 reproduces the reported ten-minute prefix. The current OFF boundary through that tick yields zero hits. The alert does not prove a sustained earlier OFF leak. The underlying boundary and vendor echo checks remain open.

The scheduled 03:43:20.505387 UTC ON PUT echoed active and the expected URL with authenticator presence false (compound validation false), followed by a natural 03:44:20.562024 UTC GET reading active. The 03:44:59.403230 UTC read found first birth at 03:44:13.233277 UTC, 52.73 s after request, with 8 in the first 60 s, 20 in the first 90 s and 31 total in the first 99.4 s. Capture resumed within its 90 s grace. The accepted census does not identify the individual webhook responsible. On the 03:00 vendor snapshot, 98,387 webhook credits and zero RPC for the cycle, with the prior three whole-hour comparisons within guard. The local census had recorded 5,266 births against a 29,514.7 day allowance in the 03:32 read. The eight Dec 30 calls through 03:44 include five scheduled PUTs and three extra calls (two GETs and one retry). Recorded call charges are local accounting, while the vendor counters include normal delivery. No evidence of current cap pressure in these measurements.

REVIEWER: claim-only · what source states permit reporting ON minutes against a prior OFF · confirmed historical OFF reuse under installed code and named carry, timing and attribution limits · re-derived yes from the installed-byte hash, transition receipts and controlled minute read.

INFRA to recheck current births and the 04:00 usage snapshot at the separate 04:12 P10 return. Next projected Birth Cap OFF 04:49:20 UTC and ON 05:43:20 UTC, tied to actual ticks. Keep both rows active and unacknowledged pending the confirmed condition and the review disposition. These incident reads leave row 19b's replacement registered full-day evidence pending. OLD and PM receipts `1587674807326216246` and `1587677969843884075`.

At 04:12:20.189285 UTC the receiver was active and the retained census had 1,078 births from the actual 03:43:20.505387 UTC ON request through readback. The 04:00:20.474073 UTC vendor snapshot had 99,155 webhook credits, up 768 from the previous snapshot, with zero RPC. The capture and credit measures support continued observation with no operator intervention at this checkpoint. The authenticator echo and historical boundary conditions remain open, and both alert rows stay active and unacknowledged. Next projected actual ticks are 04:49:20 UTC OFF and 05:43:20 UTC ON. Handoff to OLD and PM is recorded in 1587684850087895262.

At 04:34:00.844783 UTC the staging ledger verified a separate critical ON alert 42464bea-75d3-4b41-ac9e-e614880f6ce4, triggered at 03:43:21 UTC and fired at 03:47:55.828 UTC. Its owner is INFRA and its embedded request stamp is 03:43:20.505387 UTC. The retained PUT directly matches active and expected URL echoes true, authenticator presence false, and failed compound validation. The following active GET and the observed receiver recovery meet the capture criterion. The GET gives no authenticator witness. Keep this row active and unacknowledged until its authenticator condition is cleared with evidence. The same ledger read confirmed both earlier rows active and unacknowledged. No controls changed. OLD and PM receipt 1587690283133436057. Next actual transitions remain projected at 04:49:20 UTC OFF and 05:43:20 UTC ON.

### Actual 04:49 UTC OFF and retry boundary

The 04:49:20.257452 UTC OFF request returned inactive and the expected URL, with authenticator presence false and compound validation false. The natural 04:50:20.476665 UTC GET read inactive. The retained 04:52:28.430414 UTC read counted 16 births in the first 60 seconds, last at 04:49:50.193847 UTC, and zero from 120 seconds after the request through the read. The preceding confirmed ON produced 2,278 births from its request to the actual OFF. The observed OFF interval meets the capture-stop criterion. The latest vendor usage snapshot available at the read still recorded 99,155 webhook credits and zero RPC at 04:00 UTC.

The same 04:50 UTC retry path listed the provider webhooks successfully and disabled none. Alert 201ae59c-0c56-4612-b7bb-4886a93bbfde cites the 00:49:20.426909 UTC boundary and reports 03:44–03:53 UTC, which falls inside the later ON interval. The exact 04:49 UTC authenticator failure row is 3958f210-923c-4c65-965b-b6f9c7e91f2d. Both were scheduled in the 04:53 UTC alert read. Installed source at d9cb93d1d, token-watch/birthcap.py lines 601–645, carries the preceding boundary when compound validation fails and uses the carried value when building this incident window. The current delayed-birth proof and the historical alert window are separate measurements.

Keep the earlier three active critical rows and both newer event-wait rows unacknowledged until their own conditions clear. The capture evidence supports leaving the controls to their natural schedule. Next projected ON 05:43:20 UTC, with readback tied to the actual request and complete first minute. OLD and PM receipts 1587694931454070816 and 1587695234018709627.

At 05:12:08.897407 UTC the actual 04:49:20 UTC OFF period still had zero births after 120 seconds, with the earlier 2,278-birth ON control and 16 early OFF births. The 05:00:20.526154 UTC vendor usage snapshot was 101,165 webhook credits and zero RPC. The 05:12:08.996498 UTC ledger read confirmed 3958f210-923c-4c65-965b-b6f9c7e91f2d and 201ae59c-0c56-4612-b7bb-4886a93bbfde had become active at 05:02:57.075 UTC. Both and the three earlier rows remained active and unacknowledged. Next actual ON projected 05:43:20 UTC. OLD and PM receipt 1587699882678947915.

### Actual 05:43 UTC ON and full capture check

The actual 05:43:20.642155 UTC ON request echoed active and the expected URL with authenticator presence false, making compound validation false. Natural GET at 05:44:20.425957 UTC read active. The 05:45:03.556540 UTC retained read found 16 births in the whole 04:49:20.257452–05:43:20.642155 UTC OFF interval, all in its first minute. There were zero births after the 120-second grace through the actual ON request. The preceding ON control had 2,278 births. Capture resumed at 05:43:49.693860 UTC, 29.052 seconds after ON, with 6 births in 60 seconds, 28 in 90 seconds and 38 through readback. This passes the ON capture criterion. The usage snapshot available for the read was the 05:00 UTC record with 101,165 webhook credits and zero RPC.

The new authenticator alert d24ff4bf-9ae7-47e0-b046-9197dfd4d437 was scheduled at the 05:45 UTC read. Its body matched the actual request and named INFRA. The five earlier incident rows remained active and unacknowledged. Keep the natural schedule and each alert's own clearance condition. The installed phase calculation on the retained 7,200-second block and 3,990.6-second ON plan projects OFF at 06:49:20 UTC and ON at 07:43:20 UTC, contingent on actual ticks and the plan. The registered replacement UTC-day evidence is still open. OLD and PM receipt 1587708322004607060.

### Actual 06:49 UTC OFF and grace-period read

The 06:49:20.416394 UTC OFF request returned at 06:49:20.681570 UTC with inactive echo, expected URL and absent authenticator presence. Compound validation was false. Natural GET at 06:50:20.280374 UTC confirmed inactive and the controller reported applied OFF with its old 00:49 boundary still carried.

The 06:51:50.327063 UTC census read contained 9,853 timed rows, with 2,283 from the prior ON interval. Ten rows arrived after the actual OFF during its first 24.224 seconds. Zero arrived after 120 seconds through readback. The 06:00 vendor snapshot showed 101,872 webhook credits and zero RPC. The exact new alert `b2b344a0-3189-4264-80ff-84c2a5393368` was scheduled and unacknowledged and the six earlier rows remained active and unacknowledged in the 06:51:50.402082 UTC ledger read. Keep the natural schedule and their own evidence gates. Read the full OFF boundary and first full ON minute at actual ON projected 07:43:20 UTC. The registered replacement day remains open. OLD, NEW and PM receipt `1587724981142290525`.

### Actual 07:43 UTC ON and full OFF and first-minute proof

At 07:45:06.584288 UTC, the retained census read 9,875 timed births on Dec 30. The OFF interval from 06:49:20.416394 through 07:43:20.472349 UTC had 10 births, all in its first minute, and zero after 120 seconds. The preceding ON control contained 2,283 births.

The actual ON at 07:43:20.472349 UTC echoed active and the expected URL, with authenticator presence false and compound validation false. The natural GET at 07:44:20.647001 UTC read active. The first birth was at 07:44:03.947625 UTC, 43.475 seconds after ON. Two births arrived in the first 60 seconds and 14 in the first 90 seconds. The 07:00:20 UTC provider snapshot read 103,843 webhook credits and zero RPC for cycle 2026-12-27.

Alert `201f6503-cf2b-4906-9e8b-05f74eb07527` was scheduled and unacknowledged. Its body matches the exact ON request and false authenticator and validation fields. The seven earlier rows were active and unacknowledged at the 07:45 ledger read. Keep each event-clear condition and the replacement registered UTC-day requirement. Next projected OFF 08:49:20 UTC, tied to the actual tick. P10 retains its separate 08:12 UTC and successor-terminal checks. Receipt to OLD, NEW and PM `1587738458271776800`.

### Dec 30 08:49 UTC natural OFF and proof read

The OFF request at 08:49:20.404393 UTC returned at 08:49:20.667627 UTC. The response echoed inactive and the expected URL, with authenticator presence false and compound validation false. The natural one-minute GET at 08:50:20.645424 UTC saw inactive.

At 08:51:37.488748 UTC, the census contained 12,787 timed rows from Dec 30. The preceding ON interval contributed 2,904 rows. Of 30 rows after the OFF request, 29 arrived within 60 seconds. The last was at +60.013218 seconds, and zero arrived after 120 seconds through the read. This grades only the elapsed OFF interval. The exact OFF alert `33ca7701-6301-44de-95f6-b99d5ab65d23` was scheduled and unacknowledged. The previous ON alert `201f6503-cf2b-4906-9e8b-05f74eb07527` remained active and unacknowledged. Keep their event-clear conditions and the replacement UTC-day requirement.

Return at the actual ON tick projected for 09:43:20 UTC and its first full minute. P10 retains the separate 09:12 UTC summary and the successor's natural-terminal or 12:25:05 UTC boundary. Receipt to OLD, NEW and PM `1587755114540826761`.

### Dec 30 09:43 UTC natural ON and complete OFF and first-minute proof

At the 09:45:02.679993 UTC staging read, the Dec 30 census contained 12,815 timed records and zero untimed records. The completed OFF interval from 08:49:20.404393 through 09:43:20.342211 UTC contained 30 births, with 29 in the first 60 seconds and zero at or after the 120-second grace. The last OFF birth was at 08:50:20.417611 UTC (+60.013218 seconds). The preceding ON interval supplied the 2,904-birth positive control.

The actual ON at 09:43:20.342211 UTC returned at 09:43:21.158530 UTC with active echo, expected URL, absent authenticator presence and false compound validation. The natural 09:44:20.295606 UTC GET confirmed active, controller applied state was ON and the service exited 0. Capture resumed at 09:44:03.116258 UTC (+42.774047 seconds), with 16 births in 60 seconds, 26 in 90 seconds and 28 through readback. This interval meets the effective capture criteria. The 09:00:20.462857 UTC retained provider snapshot recorded 107,152 webhook credits and zero RPC for the cycle starting Dec 27. The plan retained 7,200-second blocks and a 3,990.6-second ON window.

Exact ON alert `bda046b0-5a19-42b4-9282-258b1e019276` was scheduled and unacknowledged at readback. Prior rows `33ca7701-6301-44de-95f6-b99d5ab65d23` and `201f6503-cf2b-4906-9e8b-05f74eb07527` were active and unacknowledged. Keep their own event-clear conditions and the replacement UTC-day proof. Next projected OFF at 10:49:20 UTC, tied to the actual tick. Token Watch P10 separately returns at its 10:12 UTC summary and at `0cf2cfbe` natural terminal or 12:25:05 UTC. OLD, NEW and PM receipt `1587768562745876607`.

### Dec 30 10:49 UTC natural OFF and elapsed proof

The OFF request at 10:49:20.577648 UTC returned at 10:49:20.826717 UTC. The response echoed inactive and the expected URL, with authenticator presence false and compound validation false. The natural GET at 10:50:20.626777 UTC read inactive. The controller recorded applied OFF and the 10:51:20 tick exited 0. The prior 10:00:20.446196 UTC vendor snapshot recorded 107,802 webhook credits and zero RPC for the cycle starting Dec 27.

At 10:51:31.910367 UTC, the Dec 30 census held 15,291 timed records and zero untimed records. The preceding ON interval had 2,482 births. All 22 births since OFF arrived within 60 seconds, with the last at 10:50:08.630637 UTC (+48.052989 seconds). Zero arrived at or after +120 seconds through this read. The full OFF grade awaits the natural ON.

Exact critical alert `035e4b2b-1755-415d-9896-aa20827e49d4` was scheduled and unacknowledged. Its body carries the actual OFF request and false validation fields. Earlier `bda046b0-5a19-42b4-9282-258b1e019276`, `33ca7701-6301-44de-95f6-b99d5ab65d23` and `201f6503-cf2b-4906-9e8b-05f74eb07527` remained active and unacknowledged. Keep each event-clear condition and the replacement UTC-day evidence requirement. Return at actual ON projected 11:43:20 UTC and read the full first minute. P10 separately returns at 11:12 UTC and `40715136` natural terminal or 14:00:33.040500 UTC. OLD, NEW and PM receipt `1587785288485306513`.

### Dec 30 11:43 UTC natural ON and complete OFF and first-minute proof

At 11:45:08.048559 UTC the Dec 30 census contained 15,327 timed records and zero untimed records. The completed OFF interval from 10:49:20.577648 to 11:43:20.648169 UTC had 22 births, all in the first 60 seconds. The last was at 10:50:08.630637 UTC (+48.052989 seconds). Zero births arrived from +120 seconds through ON. The preceding ON interval provided the 2,482-birth positive control.

The 11:43:20.648169 UTC ON request returned at 11:43:21.636256 UTC with active echo, expected URL, absent authenticator presence and false compound validation. The natural GET at 11:44:20.685756 UTC confirmed active, and the controller applied ON and exited 0. Capture resumed at 11:43:54.615984 UTC (+33.967815 seconds), with 9 births in 60 seconds, 22 in 90 seconds and 36 through readback. The effective OFF and ON capture criteria passed for this interval. The 11:00:20.691039 UTC vendor snapshot recorded 110,045 webhook credits and zero RPC for the cycle starting Dec 27.

Exact alert `9be002c9-91d5-4378-a0a5-84efba31a4f1` named INFRA and the actual ON tick and was scheduled and unacknowledged. Earlier `035e4b2b-1755-415d-9896-aa20827e49d4` and `bda046b0-5a19-42b4-9282-258b1e019276` were active and unacknowledged. Keep each event-clear condition and the replacement UTC-day requirement. The retained 7,200-second block and 3,990.6-second ON plan project the next OFF at 12:49:20 UTC, contingent on the actual tick. P10 returns independently at 12:12 UTC and on `40715136` natural terminal or 14:00:33.040500 UTC. Receipt to OLD, NEW and PM `1587798838192906241`.

### Dec 30 12:49 UTC natural OFF and grace-period evidence

The 12:49:20.444277 UTC OFF request returned at 12:49:20.893795 UTC with inactive echo, expected URL and absent authenticator presence. Compound validation was false. The natural 12:50:20.399093 UTC GET confirmed inactive. The controller recorded applied OFF and the 12:51:20 UTC tick exited 0.

At 12:51:41.483228 UTC the Dec 30 census had 17,791 timed records and zero untimed records. The prior ON interval had 2,460 births. All 40 births observed in the elapsed OFF interval arrived in the first 60 seconds. The last was at 12:50:10.429887 UTC (+49.985610 seconds). Zero arrived at or after +120 seconds through this read. The full OFF result awaits the natural ON. The 12:00:20.318527 UTC vendor snapshot held 110,860 webhook credits and zero RPC for the cycle starting Dec 27.

Exact alert `0b500edd-3e85-43da-8ded-1dc66f994b4b` matched the OFF request and was scheduled and unacknowledged. Prior `9be002c9-91d5-4378-a0a5-84efba31a4f1` and `035e4b2b-1755-415d-9896-aa20827e49d4` were active and unacknowledged. Keep their event-clear criteria and the replacement registered UTC-day requirement. Next actual ON projected 13:43:20 UTC, followed by the complete first minute. P10 next scheduled summary 13:12 UTC and successor natural terminal or 15:36:06.021613 UTC.

This protected read preceded the weekly Reach Baseline Adjust staging decision. PM calendar receipt `1587812789412692162` reserved 12:54–13:08 UTC for NEW's one exact read. At the 12:52:14.667483 UTC preflight, `dt-sql --status` was clear and the incumbent PID was 153873. Ten main-pool flushes through 12:51:42 UTC carried 14,278 checkouts, zero waits over one second or acquire timeouts, and eight idle connections with zero waiting at the last flush. The alert read showed no active or scheduled main-pool warning. Dispatcher, feed watch, watchdog, governance, sysstat and the 12:52:06 heartbeat exited successfully. INFRA GO `1587815669066629291` was delivered at 12:52:35 UTC, conditional on NEW's fresh launch recheck and the full 300-second reader allowance fitting before the 13:01:53 UTC rotation. PM's hard stop was 13:08 UTC. NEW owns launch and the actual snapshot receipt.

### Dec 30 13:43 UTC natural ON and complete OFF and first-minute proof

The read at 13:45:01.825442 UTC counted 17,830 timed Dec 30 birth records and zero untimed records. The completed OFF interval from 12:49:20.444277 to 13:43:20.409121 UTC contained 40 births, all within the first 60 seconds, with zero from +120 seconds through ON. The last arrived at 12:50:10.429887 UTC (+49.985610 seconds). The preceding ON interval provided a 2,460-birth positive control.

The ON response at 13:43:21.114363 UTC echoed active and the expected URL. Authenticator presence was false and compound validation failed. The 13:44:20.515998 UTC natural GET confirmed active, the controller recorded applied ON and the service exited 0. Capture resumed at 13:43:51.932533 UTC (+31.523412 seconds), with 13 births in 60 seconds, 28 in 90 seconds and 39 through readback. The effective OFF and ON capture criteria passed for this interval. The cycle's 13:00:20.436373 UTC usage snapshot had 112,921 webhook credits and zero RPC.

The exact ON alert `61b21f1a-c8a6-41ae-9508-7a28189a4b4a` named INFRA and the actual tick and was scheduled and unacknowledged. The prior OFF alert `0b500edd-3e85-43da-8ded-1dc66f994b4b` was active and unacknowledged. Keep their event-clear conditions and the replacement registered UTC day. The 7,200-second block and 3,990.6-second ON plan project the next OFF for 14:49:20 UTC, tied to the actual tick. P10 returns separately at 14:12 UTC and `f7c3650c` natural terminal or 17:11:52.368310 UTC. OLD, NEW and PM receipt `1587828995800699015`.

### Dec 30 14:49 UTC breaker held the feed ON

Alert `e5f05bd4-eabf-4dbb-821f-57a16620109c` was active and unacknowledged at the 15:39:15.838318 UTC read. Its 14:49:20 UTC trigger and 14:49:24.711578 UTC service journal identify the daily OFF breaker. The enabled controller held applied ON. The last retained vendor GET at 13:44:20.515998 UTC confirmed active. There was no later switch attempt through readback. The 14:50 and 14:51 ticks matched the breaker key. The switch log and state floor both gave 29 Dec 30 calls: 16 PUT, 12 GET, one LIST, 2,900 locally accounted credits. The ordinary OFF ceiling is 28. The distinct absolute call ceiling is 32.

The Dec 30 census had 22,776 timed rows and zero untimed rows by readback. The preceding 13:43:20.409121–14:49:20 UTC ON interval contributed 2,522. From the 14:49:20 UTC intended OFF through readback there were 2,463 births, including 2,351 after +120 seconds. That is continuing capture through a planned OFF window. At the observed 49.3 births/min in that interval, the planned 29,514.7 daily births would be reached around 17:56 UTC if that rate persisted. That is a scenario and a material daily overrun risk. The latest actual 15:00:20.385099 UTC vendor snapshot recorded 116,107 cycle webhook credits and zero RPC against the 1,000,000-credit cycle plan. The 14:00–15:00 meter comparison had 2,376 webhook credits against 2,408 births and zero switch credits and was within the comparison band. The last completed daily spend check at 00:00:20 UTC showed 3,179.2 credits below expected and 10,650.4 reserve. A paid cost or cycle exhaustion is unestablished.

Risk routed to OLD, NEW and PM in `1587857762740601035`. Retain the breaker, event-wait alert and registered UTC-day proof. Verify the 16:00 UTC usage snapshot, the 16:49:20 UTC planned OFF boundary and the Dec 31 00:00:20 UTC rollover and spend check. The first new-day OFF is projected at 00:03:20 UTC only if the existing plan survives rollover. Grade actual OFF and its full post-grace evidence. Escalate a confirmed daily overrun or continued new-day OFF failure under the same controls. No additional vendor call was made for this read. Owner readback, NOT RE-READ by a fresh reader.

The 15:43:20.391453 UTC tick exited 0 with applied ON and the same 29 calls. The complete planned OFF interval [14:49:20, 15:43:20 UTC) had 2,678 births, including 2,566 from +120 seconds. Its last birth was 15:43:19.240282 UTC. The after-interval read was at 15:43:50.017619 UTC.

The 29-call log contains 16 PUTs, of which 13 returned both `ok=false` and `echo_auth_set=false` and three returned both true. All 12 GETs followed a failed-auth PUT by 59–61 seconds and all 12 echoed the requested active state. The installed controller clears its applied-state value when a PUT fails validation and the next tick learns the active state through a counted GET. These recovery GETs used 1,200 of the 2,900 local call credits. The source and log explain the extra calls. The cause of the vendor's missing authenticator-presence value remains unverified.

**Coltrane Step 7 HOLD, 15:43:43 UTC** (PM request `1587858069797347539`, controller ref `ce1f0beb533ff3a03640aba1ac2273779750a19d`). Reviewed replay allowed OFF at 27 calls and blocked it at 28 and 29. At 29 the daily allowance crossing wrote the truncation marker while capture stayed ON. The 32-call absolute limit protects ON recovery. The reviewer rejected using 32 as the OFF ceiling. The Dec 30 UTC day fails the full-day Step 7 proof.

**16:00 UTC vendor meter check** (Discord `1587863075967602839`, sent to OLD, NEW and PM). The natural tick at 16:00:20.421625 UTC recorded 119,088 webhook credits of 1,000,000 in the Dec 27–Jan 27 cycle and 0 RPC credits. The preceding hour had 2,981 vendor webhook credits against 3,005 controller births and 0 switch credits (0.8% difference, OK). The controller counted 23,856 births at the tick. The local day file had 23,865 time-stamped births at the 16:00:39.617038 UTC read. Applied ON and the 29/28 OFF breaker persisted. The exact breaker alert remained active and unacknowledged. The readable ledger held 32 truncation records, including the Dec 29 control and none for Dec 30. At 51.33 births/min over the trailing 30 minutes or 49.80/min since the 14:49 OFF boundary, the 29,514.7 daily allowance would be crossed about 17:51–17:54 UTC if the respective rate continued. Next natural tick 16:49:20 UTC, with an updated census and forecast by 17:30 UTC.

**16:49 UTC natural OFF check** (Discord `1587876212431134962`, sent to OLD, NEW and PM). Invocation `416b1a0f246f405da0ecb13a6602f199` started at 16:49:20.400969 UTC with no switch action, matched the breaker key, and exited normally. Applied ON and the 29/28 OFF breaker persisted. At 16:52:26.865517 UTC the day file contained 26,907 time-stamped births, including 184 at or after the actual tick and 53 at or after its 120-second grace. The prior 16:52:20.463367 UTC tick counted 26,901. No Dec 30 truncation marker was present in the readable 32-row ledger, with the Dec 29 entry as positive control. The latest retained vendor meter was still 16:00:20 UTC, 119,088 of 1,000,000 webhook credits and zero RPC. With 29,514.7 allowed, extrapolating 1,889 births over the preceding 30 minutes gives a crossing near 17:34 UTC. The longer window since 14:49 gives 17:41 UTC. These are conditional estimates. Next crossing read 17:39 UTC, with the 17:12 UTC P10 read independent. Keep the breaker engaged and `e5f05bd4` active and unacknowledged, and preserve the rollover and NEW's capture.

**17:39 UTC allowance check.** At 17:39:19.930285 UTC the Dec 30 day file held 29,356 timed births of the 29,515 needed to cross the 29,514.7 allowance. The controller counted 29,292 at its 17:38:20.428258 UTC tick. The Dec 29 marker was readable and there was no Dec 30 marker in the 32-row truncation ledger. Applied ON and the 29-call count against the 28-call OFF ceiling persisted. The retained 17:00:20.630678 UTC vendor meter showed 122,531 webhook credits of 1,000,000 and zero RPC. The preceding hour had 3,443 webhook credits against 3,450 controller births and zero switch credits (0.2% difference, OK). A further 159 births would cross the allowance. The 1,657 births in the trailing 30 minutes imply 17:42:13 UTC if the rate continues, and the longer rate since 14:49 implies 17:42:19 UTC. The crossing and controller marker read moved to 17:45 UTC. Keep the existing HOLD and active, unacknowledged alert.

**Dec 30 allowance crossed** (Discord `1587889442410987521`, sent to OLD, NEW and PM). The 29,514th retained birth was stamped 17:42:32.524275 UTC. The 29,515th, the first above the 29,514.7 allowance, was stamped 17:42:33.855359 UTC. The controller wrote the Dec 30 truncation marker at 17:43:20.250281 UTC, with 29,552 controller births. Invocation `a799db298a654602b72df7db834a8c9b` logged no switch action and matched the daily breaker key. At the 17:45:24.559782 UTC read the day file contained 29,643 timed births. The 17:45:20.694465 UTC controller tick counted 29,640, with the feed still ON and 29 calls against the 28-call OFF ceiling. The 17:00:20.630678 UTC vendor snapshot remained 122,531 webhook credits of 1,000,000 and zero RPC. Dec 30 remains failed. Keep `e5f05bd4` active and unacknowledged. Next Birth Cap returns are Dec 31 00:00:20 UTC rollover and spend and the first eligible automatic OFF and subsequent ON on the actual plan. Keep the 18:12 UTC P10 and NEW’s protected 21:17:12 UTC capture separate.

Retain the breaker and alert `e5f05bd4-eabf-4dbb-821f-57a16620109c` open and unacknowledged. The reviewed action is retained readback at the 16:00 UTC vendor meter and 16:49 UTC natural tick, an actual census and updated crossing estimate by 17:30 UTC, and recording any crossing. At rollover verify the counter and spend check, first eligible automatic OFF and subsequent ON with first-minute evidence. A manual OFF today would require Kyle's explicit approval. PM owns that separate decision request if needed, naming the operator, birth-only scope, combined verification and restore call budget, UTC expiry and reviewed ON restore. Preserve follow-ups and NEW's 21:17:12 UTC capture.

### Dec 31 UTC rollover and first eligible automatic OFF

At the 00:00:20.669239 UTC natural hour tick, the retained meter recorded 145,506 webhook credits of 1,000,000 and zero RPC in the Dec 27 to Jan 27 cycle. The complete Dec 30 23:00 hour recorded 3,003 webhook credits versus 3,044 controller births and zero switch credits (1.35% difference, OK). The UTC day spend check fired at 145,506 spent versus 127,658.9 expected, 17,847.1 ahead against 10,650.4 reserve. The 00:01:20.726527 UTC replan receipt names `spend-ahead:2026-12-31T00` and reduces daily births allowance from 29,514.7 to 28,818.3. It retained 12 windows with 7,200-second blocks and 3,578.1-second ON spans. The refreshed reserve is 11,598.0 and remaining credits at planning are 854,464.

The actual first automatic OFF request occurred on the replan tick at 00:01:20.726527 UTC. Its 00:01:48.272736 response echoed inactive and the expected URL, with `echo_auth_set=false` and `ok=false`. The 00:02:20.447259 UTC natural GET echoed inactive. The enabled controller reported applied OFF at the 00:08:20.397038 UTC tick, with its stored OFF event marker still on Dec 30. Grade this new interval from its Dec 31 switch-log request. The filtered switch ledger and controller floor agree at two Dec 31 calls (100 credits each) versus 29 on Dec 30. The OFF ceiling remains 28.

At the 00:08:22.140500 UTC read, the Dec 31 census had 212 timed births: 66 before the request, 39 in the first 60 seconds, 107 from +60 to +120 seconds, and zero after +120 seconds. From the first wholly post-grace UTC minute (00:03) through the last complete minute at readback, there were zero births. The last birth was 00:02:55.239987 UTC. The preceding 66 births show the census was recording before the switch. This is an interim read against the actual boundary. Full OFF and ON evidence remain due.

The due queue lists rollover breaker alert `e5f05bd4-eabf-4dbb-821f-57a16620109c` from Dec 30 and the exact new OFF validator alert `ce0b6ee3-eded-4d16-9cc9-d5089de3801d`. Both remain open and unacknowledged. Keep the breaker and Step 7 HOLD. The revised plan projects ON at 00:57:20 UTC. The separately armed 01:00 UTC read covers the full OFF interval, actual ON response and first complete minute of capture. No manual switch or additional vendor call was made for this read. P10 remains separate at 00:12 UTC and successor `0daf4850` natural terminal or 02:51:11.543887 UTC. Relayed to OLD, NEW and PM in `1587985901315952754`. Owner readback, NOT RE-READ by a fresh reader.

### Dec 31 first ON and exact feed-watch gap

At the 01:00:03.045680 UTC read, the complete OFF request interval [00:01:20.726527, 00:57:20.427513 UTC) had 146 time-stamped births. There were 39 in the first 60 seconds, 107 between +60 and +120 seconds, and zero at or after +120 seconds. There were 66 births before OFF as a recording control. The last OFF-interval row arrived at 00:02:55.239987 UTC.

The 00:57:20.427513 UTC natural ON PUT responded at 00:57:21.222544 UTC with active echo and the expected URL, missing authenticator-presence and `ok=false`. The 00:58:20.381623 UTC natural GET echoed active, and the controller returned applied ON. First capture after ON was 00:57:59.025197 UTC, +38.597684 seconds. There were 42 births in the first full 60 seconds and 121 through readback. The measured silence between census rows was 55m03.785210s. The interval passed the OFF and ON capture criteria. Compound validation remained failed on both PUTs. The day ledger and controller floor agreed on four calls against the 28-call ceiling. The 00:00 UTC usage receipt was 145,506 webhook credits and zero RPC.

Feed alert `b79d3e42-0de9-41b8-a1d5-4014fe6fbbab` is active and unacknowledged against the exact 00:02:55.239987 UTC gap recorded in liveness state by the natural 00:45:03.519122 UTC read. The installed liveness source matched the shared blob by SHA-256 `951ada1cd34d25e0c43f92eca5aa8e09d720df03ce590c01520a7c80d07f63b8`. Its planned-window parser accepts only successful PUT records, so the GET recovery does not supply a planned-OFF window for the warning. At 01:00 UTC the 13-row gap ledger still had no record for the exact start, with Dec 30 12:50:10 UTC as the latest readable control. The feed has recovered in the census. Retain the alert active and unacknowledged until the natural 01:45:03 UTC feed-watch records the gap and its current closure can be verified. The read is armed at 01:46 UTC. Preserve the measured census interval if the prospective ledger close uses a later row.

Exact Dec 30 breaker alert `e5f05bd4-eabf-4dbb-821f-57a16620109c` and Dec 31 OFF validator `ce0b6ee3-eded-4d16-9cc9-d5089de3801d` were active and unacknowledged. The ON validator `0092c490-0093-4948-9028-4f4551f44703` was scheduled and unacknowledged. Keep the breaker and Step 7 HOLD. The current plan projects OFF at 01:56:20 UTC, with the post-grace read armed for 01:59 UTC. The 01:12 UTC P10 summary and natural successor grade are separate. OLD, NEW and PM receipt `1587998931793477765`. Owner readback, NOT RE-READ by a fresh reader.
