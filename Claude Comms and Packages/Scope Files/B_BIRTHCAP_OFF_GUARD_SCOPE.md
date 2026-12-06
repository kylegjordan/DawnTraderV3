# B-BIRTHCAP-OFF-GUARD — SCOPE (Step 1, r1)

change-class: non_architecture

| field | value |
|---|---|
| batch | `B-BIRTHCAP-OFF-GUARD` |
| plan row | `SPRINT_TO_LIVE_PLAN.md` §4 row **19b** (Infra Claude, after 19a started — KD-213) |
| decision | **KD-141** (`1-system-manual/pm/DECISIONS.md:165`, Kyle 2026-12-01: *"Yes, both"*) |
| design source | `B_TOKEN_WATCH_BIRTH_CAP_CHANGE_LIST.md` §9h guard proposal + §9i (Langston gate `1577265209607856240`, `cf59d886f`) |
| owner | Infra Claude (CC-INFRA) |
| reviewer | Langston |
| lines cited at | `be3322b76` (`token-watch/birthcap.py` unchanged since `7edad1bb4`) |

## What this batch is for (plain language)

Token Watch's Birth Cap turns the token vendor's new-token feed on and off on a timetable so that we stay inside the free monthly credit allowance. On Nov 27–29 the vendor confirmed every OFF and kept delivering anyway — 27 times, about 8.9k credits over plan. The controller saw it and raised a critical page every time; nothing acted on the pages for 76 hours, and the controller itself never tried again. Four to seven more days like that would use up the month's margin.

This batch makes the Birth Cap act on its own when the feed does not go quiet after an OFF: send the OFF again, then switch off every webhook on the key, and keep the leaked deliveries from distorting the next month's plan. Its strongest property, in Langston's ordering: **it acts on observed silence (or the lack of it), not on a cause we inferred.**

## Change-class: `non_architecture` — why

Token Watch is a research side-system, not the trading pipeline. The batch changes one controller (`token-watch/birthcap.py`), adds one vendor call (`token-watch/providers.py`), and their tests. No trading component, no database table, no app deploy. The System Manual is silent on Token Watch by design (it documents the trading system); the SIM's Birth Cap row (`SYSTEM_IMPACT_MAP.md:1349`) is the architectural record and is **judged applicable** at Step 10.

## Objectives (KD-141's five items, in its order) and their verification

**OBJ-1 — (a) On a failed OFF, send OFF again, automatically, once; escalate if it fails again.**
- Trigger: the existing `birthcap-off-failed` detection (`birthcap.py:431-438`: 60 s grace `BIRTHCAP_OFF_GRACE_S`, threshold `max(4, 0.25 × rate before OFF)`, rolling over the whole OFF window via `failed_off_minutes` `:214`). **No new page — that page exists** (§9i carry 1).
- Bounded by the existing daily call ceiling and hard ceiling (`:361-362`, `:396-404`). One retry per OFF event, not one per tick: the detector re-fires on every tick while hits exist.
- On the second failure: escalate (OBJ-3), never a third PUT of the same body.
- **⚠️ Design finding that changes KD-141's wording (disposition 1 — folded here):** §9i's rewritten item 1 says *"set `applied` back to unknown so the next tick re-PUTs OFF."* At `be3322b76` that does **not** produce a re-PUT. `applied = None` sends the next tick down the lost-state branch (`:373-386`), which spends 100 credits on a GET and sets `applied` from the vendor's `active` flag; if the vendor reports `active=false` (as every failed PUT echoed it, §9g point 4), `applied` becomes `off`, `applied != want` is false at `:394`, and **no PUT follows**. So the re-PUT must be forced, not left to the lost-state path. Step 2 chooses between: calling `do_switch("off")` from the detector branch, or marking a distinct suspect state that the switch branch at `:394` treats as "not off". Either way the retry is recorded in `switches.jsonl`, charged (`_charge_switch` `:573`), counted against `calls[today]`, and a successful re-PUT moves `off_at` (so the page key `birthcap-off-failed-<off_at>` at `:436` changes — Step 2 decides whether the retry keeps the first key).
  - `NOT RE-READ` (mechanism claim, read by me at the ref, not routed to a fresh reader — Langston is the second pass): that `applied = None` leads to a GET and no PUT when the vendor reports inactive.
  - `NOT RE-READ`: that a GET during a failed OFF returns `active=false`. The design does not depend on it — a forced re-PUT works whichever way the GET would answer.
- **Verify:** unit tests driving `tick()` (the production entry point, not the helper): (i) a confirmed OFF followed by post-grace births ⇒ exactly one more OFF PUT, recorded and charged; (ii) still not quiet after the retry ⇒ escalation (OBJ-3) and no further PUT; (iii) ceiling reached ⇒ no retry, the breaker page instead; (iv) quiet after the retry ⇒ no escalation. Each proved by a mutation run that removes the guarded line, judged by exit code.

**OBJ-2 — (b) A never-quiet OFF window is graded as such, never `ok`.**
- `_window_close_check` already names it: `end_reason = "off" if quiet else "off-not-quiet"` (`:645`). `_window_compare` (`:666`) has no branch for it, so the window grades `ok` or `divergent` on billing alone — and a leak is billed correctly, so it reads `ok`.
- KD-141 wording: *"grade a never-quiet OFF window as a page."* Step 2 settles with Langston whether the page here is a second page for the same event OBJ-1's detector already raised (KD-141 item (a) says "no new page"), or a verdict `off-not-quiet` recorded on the window row and carried into the cumulative leg and OBJ-5. **The outcome either way: the window row never reads `ok`.**
- **Verify:** test — a window closed `off-not-quiet` ⇒ its row's verdict is not `ok`; control — a quiet OFF still grades as before.

**OBJ-3 — (c) On a not-quiet OFF that survived the retry, list every webhook on the key and turn each one off.**
- §9h point 1: the guard must enumerate every webhook on the key, not only the id it holds (a second subscription during Nov 27–30 cannot be ruled out after the fact).
- Needs a new list call in `providers.py` (today only `webhook_put` `:156`, `webhook_get` `:162`, `helius_usage` `:168`), through `_helius_admin` (`:149`, key in the header, never the URL). One 100-credit GET, only on this path; each disable is a full-body PUT charged like any switch and bounded by the same ceilings.
- Then a critical escalation page saying the controller has done everything it can and what is still arriving — the one page a person must act on.
- **Verify:** tests with a fake provider holding two webhooks ⇒ both disabled, all calls recorded and charged, page raised; ceiling reached ⇒ nothing called. Test that the collector's outbound fence (`test_pipeline` §6, `7edad1bb4`) admits the new call and still refuses the planted ones.

**OBJ-4 — (d) Replan on actual spend when the vendor meter runs ahead of plan by more than the reserve.**
- Today a replan fires only on: no plan, cycle end, or `st["replan"]` (`:311-330`), set only by divergence, a frozen or backwards meter, rpc overrun or by hand (`_flag_replan` `:561`). A failed OFF only pages; the overbill leg only pages (§9h C4: *"nothing self-corrects"*).
- Measure at the hourly cross-check (`_hourly_crosscheck` `:462`, which already reads the vendor meter): spend since `planned_at` against what the plan expected for the elapsed time; ahead by more than `reserve` ⇒ `_flag_replan("spend-ahead:<hour>")`. The replan re-derives from the vendor's `creditsRemaining`, the authority (`plan_cycle` `:110`).
- **Verify:** tests — meter ahead by more than the reserve ⇒ replan flagged once, recorded in `st["replans"]` with its reason; within the reserve ⇒ none; a cycle reset ⇒ none.

**OBJ-5 — (e) Leaked births stay out of the launch-rate average.**
- `trailing_launch_rate` (`:759`) divides each day's rows by `on_fraction` (`:741`), which counts only confirmed PUTs (`kind=="put" and ok`). Births that leak through a confirmed OFF are counted as ON-time launches, inflating the rate and every replan whose window includes the leak (§9h fact 2; Langston confirmed at §9i).
- KD-141 wording: *"keep leak days out of the launch-rate average."* Step 2 chooses between dropping a day with a not-quiet OFF from the average and counting only births inside ON time (plus grace) on every day. **Order dependency: OBJ-4 must not ship without OBJ-5** — a spend-triggered replan would otherwise inherit the inflated rate.
- **Verify:** test — a day with a planted leak ⇒ the rate equals the leak-free day's; control — a clean day unchanged.

## Deploy, install, observation
- Installs on Helsinki through the reviewed Token Watch installer (no app deploy; `INSTALLED` record updated and every hash checked against the git blobs, as at `387b9fc3f`).
- Owed riders that ride the next reviewed Token Watch install are carried with it, not re-scoped here (the P10 riders recorded in the B-TOKEN-WATCH-FOLLOWUP-MEMORY change list; `#1269` follow-ons).
- Step 7 cannot wait for a real vendor failure. Verification is the tests plus a live read that the installed controller still switches normally for one full day (transitions, echoes, zero post-grace births, first ON minute — the existing Step-9 checklist). **The live failure path stays proven by tests only, and the completion report says so.**

## Provenance (Tier 1 — behaviour changes)

Corpora searched: `BATCH_CATALOG.md` (entry `:1702`), `RUNNING_ISSUES.md` (Birth Cap close `:11745`, `#1269` `:11959-11965`; no existing issue for the OFF guard), the B-TOKEN-WATCH-BIRTH-CAP change list §9–§9i, `git log -- token-watch/birthcap.py` at `be3322b76` (16 commits). `bridge/canonical/`: not applicable — Token Watch was created 2026-11 (KD-90), after the governance change.

| component | introducing commit, verbatim | disposition |
|---|---|---|
| failed-OFF detector `:431-438` | `9fc98626e`: *"failed-off detector (rows/minute after off+60 s >= max(4, 0.25 x prior rate))"* | **(2) relevant, needs updating** — detects correctly, never acts |
| switch branch `:394` / lost-state GET `:373` | `9fc98626e`: *"full-body PUT with the response as read-back (no GET; no authHeader held)"* | **(1) correct as built** — the retry is added beside it, not into it |
| replan trigger `:311-330` | `04d10459a`: *"item 2: a confirmed webhook divergence sets replan."* | **(2) needs updating** — add a spend trigger |
| `trailing_launch_rate` / `on_fraction` | `04d10459a`: *"BLOCKER: trailing_launch_rate counted DELIVERED rows, which the cap holds at its allowance, so the plan's rate converged on the allowance, duty >= 1, always_on"* | **(2) needs updating** — the de-censoring is right; leaks were not foreseen |
| `_window_close_check` / `_window_compare` | `4b6606813`: *"quiet-minute close (900 s cap for a failed OFF)"* | **(2) needs updating** — names `off-not-quiet`, never grades it |
| `providers.py` vendor calls | `9fc98626e` (same batch): *"through `_request`, the one egress"* (`providers.py` header) | **(1)** — one new call added in the same form |

Tier 2 (read, not changed): `liveness.py` planned-OFF reader (silence inside a planned OFF is not a gap — unchanged); `config.py` constants `:466-483`; `ops/birthcap_mint.py` (page delivery).

## Open questions — Kyle's, via PM (not decided by KD-141, not blocking this scope)
1. **The 76-hour unanswered page.** 27 critical pages stayed active Nov 27 21:44Z → Dec 1 09:35Z and no session acted. This batch removes the need for a person on the first two responses, but OBJ-3's final page still needs one. Proposal stands with PM, unplaced.
2. **Credit exhaustion mid-cycle:** whether the vendor bills over or stops the feed is not established (hypothesis only, §9h C4). A risk call.

## Disposition line (§9.4) for the design finding above
`DISPOSITION: folded into this batch — OBJ-1 forces the re-PUT instead of relying on the lost-state GET.`
