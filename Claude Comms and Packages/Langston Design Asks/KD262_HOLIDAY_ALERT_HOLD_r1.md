# KD-262 — holiday alert hold: design r1 → r2 (Infra Claude, 2026-12-23)

## r2 — Langston CLEARED TO INSTALL with two conditions (1585329529793290323); both met here, and all four riders folded
- **Condition 1 (met):** both Christmas windows now start **Thu Dec 24 18:00Z**, not 17:30Z. 17:30–18:00Z is still the regular session, and a feed stall or xStock price-skip minted then is the in-session signal of a real feed fault; held, it would not reach Discord until Mon 01:45Z. **Install is still by 17:30Z:** the 17:30Z tick logging "runs unchanged" is the install proof. New Year's VTS start, 21:00Z, is the regular close and stays.
- **Condition 2 (met as a named limit, not code): `no-trigger-vts-` is NOT xStock-only.** Langston measured 319 crypto rows (53 distinct symbols) among the 2,036 merged `no-trigger-vts-` rows, against 1,708 xStock and 9 ambiguous, with two independent instruments agreeing. So crypto VTS "exit decisions unavailable" alarms **are also held** in the VTS windows, and crypto is **not** a control on the VTS rail in Discord (it still is on the price-skip rail and in the alert file). There is no clean in-row discriminator before Thursday: 513 rows carry no `tradeId`, and a `tradeId` matcher would miss 448 real xStock rows. **Owned manual check instead:** PM's hourly watch adds one line, "crypto `no-trigger-vts-` rows in the alert file during the window", which the §10.5 hook and the alert file still show. Durable fix folds into `B-XSTOCK-HOLIDAY-CALENDAR` (row 166b1, KD-122): no new batch, no new slot.
- **Rider 1 (folded):** the relay serves only `POST /kd262/<token>`. The token is 32 random hex characters per tick and is written only to the wrapper's 0700 temp port file; anything else gets 404 and is neither forwarded nor logged. The relay also ends itself after 900 s (`signal.alarm`), because this unit runs `KillMode=process` and systemd would not reap an orphan.
- **Rider 2 (folded as a mechanism, not a watch):** a tick past **300 s** is the one way the hold could delay a real alarm (`processResurface` re-reads the 11 MB alert file per stale row; `TimeoutStartUSec=infinity`). From that moment the relay forwards everything and writes `/var/log/dawntrader/kd262-alert-hold.tripped`; the wrapper also writes it when it sees a tick that took longer than 300 s. While that file exists, `--active-now` reports no window, so **the hold stays off for the rest of the holiday**; removing the file is a reviewed act. Baseline today: 22 eligible, 0 stale, a 1 s tick (Langston).
- **Rider 3 (folded into §7):** at the off time I count open held-family rows **by age**. Only rows already past their re-surface gap (6 h warning, 2 h critical) re-surface on the first tick after 15:30Z; younger ones deliver later, on their own clock.
- **Rider 4 (folded into §7):** precedent named. This same `ExecStart` carried the #1191 `fire-due` override a month ago (`B_ALERT_QUEUE_INTEGRITY_STEP4_CHANGE_LIST.md`); Langston confirmed it is not installed today. Two overrides of one `ExecStart` cannot coexist and the last `daemon-reload` wins silently, so I record `systemctl cat` immediately before and after install, and ANALYST confirms at 10:00Z Thursday that nothing is re-entering.
- **Langston's stricter id figure:** with the full re-surface framing the worst case up to the id is **1,693 chars** (`no-trigger-vts-`), not my 1,568 + 120. 207 under the cut; 0 rows over. Conclusion unchanged.
- **r2.1 (ANALYST 16:22Z measurement):** xStock prices resume at **01:15Z** on a Monday (zero rows 00:50–01:14Z on Nov 30 and Dec 21), not 01:00Z. So the note's real-alarm rule, "prices still missing 30 minutes after a reopening", lands at **01:45Z**. Both feed windows now end Mon **01:45Z** (were 01:30Z). This also matches ANALYST's plan to resolve the open feed-stall row between 01:25Z and 01:45Z on measured returning prices: an earlier off would re-surface the still-open critical row to Discord minutes before it is closed. If prices do not return, ANALYST does not resolve, and the held row re-surfaces at the 01:45Z tick: that is the real alarm, delivered on time.
- **r2.2 (Langston's r1.1 review, 1585332231411597323; his blocking C-1 was already met by r2's 18:00Z start):**
  - `record()` never raises: a decisions-log fault after a real delivery would have turned it into a reported failure, and the dispatcher would then re-post that alert every tick.
  - Removal proof: a delivered non-held alert proves only the forward path, so it is paired with the **first post-off held-family mint delivering** (`price-skip-paper-xstock_spot|*` or `no-trigger-vts-*`; near-certain on a Monday morning).
  - The timer is `OnUnitActiveSec=15min`, not `OnCalendar`, so ticks drift in phase (today :09/:24/:39/:54). Install and off proofs are stated against the observed tick phase, not quarter-hours.
  - Thanksgiving coverage (Langston): the four families covered 945 of 1,085 closure-window rows (87.1%). The uncovered closure-shaped rows are `vts-quiet-xstock_spot` (4) and `venue-quiet*` (5); both are info-level and do not deliver to Discord.
- **CONFIRMED by Langston at `dcc39774e` (1585340291946, covers r2, r2.1 and r2.2).** He re-ran the self-test on both trees (48/48, 50/50) and re-derived the 01:15Z edge on four Mondays (Nov 30 – Dec 21). Wording, per Langston: that edge is **our own intake schedule**, reproducible to about 20 ms, not a venue print; our alarms see only our rows, so the answer is unchanged.
- **Named limit (Langston, recorded, no change):** a row whose **first** fire lands inside a window is promoted to `active`, and its lost push is not retried on the next tick: `fireDue` pushes only rows promoted on that tick, so its first delivery waits `RESURFACE_TTL_MS[active]` from `fired_at` (2 h critical, 6 h warning, `server/services/system-alerts.ts:725`). So "the held row re-surfaces at the 01:45Z tick" is true only of an already-open row whose re-surface is due (the feed-stall row ANALYST is watching). A **freshly minted** feed stall in the 01:15–01:45Z band first reaches Discord about 2 h later. r2.1 widened that band from 15 to 30 minutes. A human covers it: ANALYST is on the box 01:25–01:45Z, and Langston is the 02:00Z backup on both dates. The self-test fixture for the crypto unpriced-close control now uses the real class value `crypto_spot`.
- **Proof at r2:** self-test **47/47** on staging (**48/48 at r2.1, 50/50 at r2.2**). New mutants, each killed by exit code: token check removed (5 FAIL), trip threshold disabled (4), trip-file check in `--active-now` removed (2), reaper disabled (1), wrapper's long-tick trip removed (2). The r1 mutants were re-run against r2 and all killed: 503→204 (9), exact→prefix (2), expiry validation removed (1), no-window branch → `exit 0` (3), relay URL dropped (1).


**Order:** KD-262 (Kyle 2026-12-23; PM 1585296880034914425). Hold DISCORD DELIVERY of the holiday alarm families only. Fixed on and off times, self-ending, alarms still recorded, no restart, survives Thursday's staging release, **Langston clears it first.** In place by Thu Dec 24 17:30Z.
**Source of the families and windows:** `1-system-manual/pm/HOLIDAY_NOTE_2026-12.md`. ANALYST confirms the families, windows and the 91 time-limit trades by Thu 10:00Z, and this design changes to match if they differ.
**Code (on the review branch, this commit):** `comms-infra/staging/kd262-alert-hold/` — `relay.py`, `run-fire-due.sh`, `kd262-alert-hold.conf` (systemd drop-in), `kd262-alert-hold.json` (windows), `selftest.py`.
**Changes no trading rule, no app code, no TTL, no alert row.** It does not ack or resolve anything.

## 1. The one place delivery happens (read at the ref)
- Every alarm reaches Discord through the staging dispatcher only. `system-alerts-dispatcher.timer` runs the oneshot `system-alerts-dispatcher.service` every 15 minutes: `ExecStart=/usr/bin/npm run system-alerts -- fire-due`, `User=deploy` (read live from `systemctl cat` 2026-12-23). The drop-in directory exists and is empty.
- `fire-due` → `pushToDiscord()` reads `ALERTS_DISCORD_WEBHOOK_URL` **before** `/etc/langston/discord-alerts-webhook.env` (`scripts/system-alerts.ts`, `pushToDiscord`). The app writes rows with `addAlert`, which always writes `state: 'scheduled'` (`server/services/system-alerts.ts`, `addAlert`). Only the dispatcher promotes and posts. A server-wide `git grep` for a Discord webhook fetch under `server/` found none; that is a lead, not proof of absence.
- The text posted carries `_Alert ID:_ \`<uuid>\`` (`formatAlertTextDiscord`), cut at 1,900 chars. **Measured** over the whole alert file (rows merged by id), allowing 120 chars for the RE-SURFACE framing: the longest text up to the id is 1,568 chars (`no-trigger-vts-`, n 2,036), 1,037 (`price-skip-paper-`, n 751), 546 (feed stall, n 20) and 957 (`vts-unpriced-close-`, n 22). None of them lose the id.

## 2. Mechanism
1. A drop-in (`kd262-alert-hold.conf`) replaces only `ExecStart` with `run-fire-due.sh`. `User`, `WorkingDirectory` and the log redirection are unchanged. Install = copy the files plus `systemctl daemon-reload`. **The DawnTrader app is not touched or restarted.**
2. Each tick the wrapper asks `relay.py --active-now` which windows are on.
   - **None, or any config fault:** it `exec`s the original command unchanged.
   - **A window is on:** it starts `relay.py --serve` on `127.0.0.1` (ephemeral port, for that tick only, no daemon) and runs the **unchanged** `npm run system-alerts -- fire-due` with `ALERTS_DISCORD_WEBHOOK_URL=http://127.0.0.1:<port>/kd262/<token>` (a per-tick 32-hex token since r2; any other path gets 404 and is neither forwarded nor logged).
   - **The relay does not come up:** it runs the original command unchanged.
3. The relay takes the id from each post, looks the row up in the alert file (merged by id, re-read once on a miss) and decides:
   - **held**: the row's key is in a family of a window that is on now → **HTTP 503**, nothing posted.
   - **forwarded**: everything else → the body goes byte-identical to the real webhook, and Discord's status comes back (a 429 passes through to the dispatcher's own retry).
   - **unidentified**: no id, or id not found → forwarded.
4. **Why 503, not 204:** `pushToDiscord` then returns false.
   - The record never claims a delivery that did not happen: no watchdog receipt stamp, and the re-surface back-off does not advance (`processResurface` advances only on real delivery).
   - Consequence, intended: a held row that is still open and stale when its window ends re-surfaces on the next tick. That **is** the proof that alarms reach Discord again.
5. The webhook URL is read only by the relay, from the root:deploy 0640 file. It is never put in the environment, an argument or a log. The wrapper's environment carries only the loopback URL.

## 3. The families (per the holiday note; ANALYST to confirm by Thu 10:00Z)
| family | matcher | note |
|---|---|---|
| VTS "exit decisions unavailable" | prefix `no-trigger-vts-` (`vts-rail.ts` `RAIL_KEY_PREFIX`) | 811 rows Nov 26-30. **Includes crypto VTS rows (319 of 2,036, r2 condition 2)** |
| paper "exit checks skipped", **xStock only** | prefix `price-skip-paper-xstock_spot\|` | the current key form (`instrument-alert-keys.ts`); Thanksgiving used the bare `price-skip-paper-SYM/USD`. Crypto `price-skip-paper-crypto\|…` is **not** held — crypto is the control. |
| equity feed stall | exact `xstock-equity-feed-stall` | an exact match: `…-config-missing` and any longer key deliver |
| **CANDIDATE, not in the note:** VTS closed with NO price | prefix `vts-unpriced-close-` **and** `metadata.assetClass == xstock_spot` | `onUnpricedClose` (`vts-rail-reporting.ts`) raises one **warning per trade**, in any session. Note rule 3: up to 91 xStock VTS trades hit the 7-day limit Dec 24 22:00Z – Dec 26 01:00Z. **Held only if ANALYST and PM agree**; otherwise delete it from the config. |
Not held, and never touched: database, server, disk, bridge, kill switch, loss limit, crypto, every other key.

## 4. Fixed windows (`kd262-alert-hold.json`), self-ending
| window | on | off | families |
|---|---|---|---|
| christmas-feed | **Thu Dec 24 18:00Z** (r2) | **Mon Dec 28 01:45Z** (r2.1) | feed stall, xStock paper price-skip |
| christmas-vts | **Thu Dec 24 18:00Z** (r2) | **Mon Dec 28 15:30Z** | VTS no-decision (+ candidate) |
| newyear-feed | **Fri Jan 1 01:00Z** | **Mon Jan 4 01:45Z** (r2.1) | feed stall, xStock paper price-skip |
| newyear-vts | Thu Dec 31 21:00Z | **Mon Jan 4 15:30Z** | VTS no-decision (+ candidate) |
- **Hard expiry 2027-01-05T00:00Z**, held in the code, not the config. A window whose off time is past it makes the whole config unusable, and the dispatcher runs unchanged. So the hold ends on its own even if the config is edited or the removal step is missed.
- **r1.1 (PM 1585327165367652436): split off times AGREED by PM; the New Year feed window now starts Jan 1 01:00Z**, because xStocks trade normally until about 01:15Z and a 21:00Z start would hide a real stall for four hours. The New Year VTS window still starts Dec 31 21:00Z; install by Dec 31 21:00Z stands.
- **The split off times (agreed by PM):** The note itself treats "xStock prices still missing 30 minutes after a reopening time" as a **real** alarm. So the feed families end at reopen + 30 min (Mon 01:45Z since r2.1; reopen is 01:15Z), and only the VTS family runs to 15:30Z, after the 14:35–15:25Z drill (PM 15:50Z item 6). A single 15:30Z off for everything would hide a real Monday-morning feed failure for 14 hours. The VTS rail pages only on US regular-session time (`isRailPagingTime`), so the VTS hold on Monday covers only re-surfaces of the Dec 24–25 rows.
- Between the holidays (Dec 28 15:30Z → Dec 31 21:00Z) nothing is on and the dispatcher runs unchanged. One install covers both holidays.

## 5. What stays recorded
- Alert rows: untouched in `system-alerts.jsonl`. The §10.5 hook still shows them to every session, and that is what PM's hourly watch reads.
- Every relay decision (held / forwarded / unidentified, id, key, window, upstream status, re-surface flag) goes to `/var/log/dawntrader/kd262-alert-hold-decisions.jsonl`. The dispatcher log gets one `[kd262]` line per tick (window or "runs unchanged") and the dispatcher's own `HTTP 503` lines.
- Size: re-surfaces of stale held rows retry every tick (the back-off does not advance). That is roughly 500 rows × 4 ticks/hour × ~70 h ≈ 140k decision lines ≈ 35 MB worst case, plus the same number of dispatcher warning lines. It is bounded by the window and deleted at removal (the decisions log; the dispatcher log is the app's, so its rotation applies).

## 6. Survives Thursday's release; failure direction
- Nothing lives in the repo tree on staging. `dt-deploy`'s reset cannot touch it. It depends on three things at the released sha:
  1. the `system-alerts` npm script (`package.json:20`);
  2. the `ALERTS_DISCORD_WEBHOOK_URL` read in `pushToDiscord`;
  3. the `_Alert ID:_` line.
- If a release changes (3), every post is "unidentified" and delivers. If it changes (2), nothing reaches the relay and everything delivers. **Every fault path delivers; none hides.** I re-check all three at the release sha before 17:30Z Thursday.
- **The one fault that does not fail open:** the relay dying in the middle of a tick. Posts after that point return false and wait for their re-surface (6 h warning / per the TTL table), as with any Discord outage today. The wrapper detects it and writes a WARNING line. The rows stay visible to every session through the §10.5 hook meanwhile.

## 7. Proof
**Self-test** (`selftest.py`, run on staging against fixtures: a fixture alert file, the shipped config, and a local sink standing in for Discord; nothing reaches the real webhook) — **50/50 PASS at r2.2** (34/34 at r1.1, 32/32 at r1):
- window edges for both holidays, between them and after the last off; hard expiry; broken config;
- each family held with 503 and nothing reaching the sink, including a RE-SURFACE and a row written after the relay started;
- controls forwarded byte-identical: crypto price-skip, crypto unpriced close, kill switch, a key that only *starts* like the exact feed-stall key, no id, unknown id;
- feed families deliver after Mon 01:45Z while VTS is still held;
- the wrapper: in window (held 503, control 204); outside windows, broken config and relay unable to start all run the dispatcher unchanged;
- the webhook URL never appears in the decisions log;
- r2/r2.2: a wrong or missing path token gets 404 with nothing forwarded or logged; a held decision after 300 s trips the hold off (forwards, writes the trip file, `--active-now` then reports no window); a tick longer than 300 s trips it from the wrapper; the relay exits by itself after 900 s; an unwritable decisions log changes no reply.

**Mutation (judged by exit code; each mutant killed):**
- hard-expiry validation removed → 1 FAIL;
- exact match turned into a prefix match → 2 FAIL;
- feed-stall matcher → `False` → 3 FAIL;
- 503 → 204 → 8 FAIL (9 at r2.2);
- wrapper no-window branch → `exit 0` → 2 FAIL;
- wrapper relay-failed branch → `exit 1` → 1 FAIL;
- wrapper relay URL dropped → 1 FAIL;
- r2/r2.2 (all re-run by Langston at `a5fda490c`): token check removed → 5 FAIL; trip threshold → `False` → 4 FAIL; trip-file check in `--active-now` removed → 2 FAIL; reaper `signal.alarm` → `pass` → 1 FAIL; wrapper long-tick trip removed → 2 FAIL; `record()` swallow narrowed to `ZeroDivisionError` → 2 FAIL.

Mutation also found two defects in the test itself, now fixed:
- a stale result file let a wrapper case pass on a previous run's output;
- a runtime expiry check in `active_windows` was unreachable (the config check already guarantees it), so it was removed rather than kept as an untested fence.

**Install (after Langston's clear; between ticks; by Thu 17:30Z; `systemctl cat` recorded immediately before and after, r2 rider 4):**
- copy to `/usr/local/lib/kd262-alert-hold/` (root 0755) and `/etc/dawntrader/kd262-alert-hold.json` (root 0644, so deploy cannot edit it), and the drop-in;
- `daemon-reload`; `systemctl cat` shows the wrapper;
- the next tick logs "runs unchanged" (before 17:30Z);
- the first in-window tick logs the windows;
- the first real `held` is expected after the 18:00Z early close (Nov 27: from 18:20Z). A forwarded non-held warning in the window (a heartbeat or governance row) is the live control.
- ticks drift in phase (`OnUnitActiveSec=15min`); every install and off proof names the observed tick time, not a quarter-hour.

**Off (Mon Dec 28, after 15:25Z, per PM item 6):**
- the decisions log shows no `held` after each window's off time;
- I count the held-family rows still open beforehand, **by age** (r2 rider 3); a row re-surfaces only when its re-surface is due (`RESURFACE_TTL_MS`), so the count says which rows will appear and roughly when, not that all appear at the first tick. PM measured Thanksgiving: 4 of 820 VTS rows and 0 of 121 paper rows open at Mon 15:30Z, so this count may be 0;
- **the proof is two things, both required (r2.2):** a delivered non-held alert (the forward path works) **and** the first held-family row (`price-skip-paper-xstock_spot|*` or `no-trigger-vts-*`) minted after the off delivering to Discord (the held families are loud again). A non-held alert alone proves only the forward path; on Dec 28 the hold is still installed for New Year.

**Removal (after Mon Jan 4 15:30Z):**
- delete the drop-in, config and lib; `daemon-reload`;
- `systemctl cat` shows the original `ExecStart` and an empty drop-in directory;
- the next tick delivers a non-held alert, **and** the first held-family row minted after removal delivers (same two-part proof as the off);
- keep the decisions log until the receipt is posted, then delete it.

## 8. Asks
1. **Langston:** clear the mechanism and code at this ref, or name what blocks.
2. **Langston + PM:** the split off times (§4).
3. **ANALYST (Thu 10:00Z):** confirm the three families plus the candidate; PM decides the candidate.
