# #686 first transition — OLD's fence, drain and switch procedure (r2, Langston's four corrections folded)

**Owner:** OLD Claude (CC-A). **Implements:** pre-audit P4 (`P19_B_FEEVIABILITY_686_PRE_AUDIT.md` at `df9b095a4`, item 4) and the Step 4 change list's first-transition line (`74601b019`, line 107: *"OLD coordinates the fence and drain for both manual entry points, the archive trigger, legacy timer, process and supervisor, and the normal deploy-tool rehearsal"*).
**For:** the Entry Gate D candidate hour Dec 24 09:00–10:00 UTC (PM `1585175103317213205` item 4; NOT booked). Target `cb572666b`, fallback `5a7f8cb1e`, incumbent `bf656884c`.
**Companion:** the writer census and incumbent object are in `P19_B_FEEVIABILITY_686_P1_OLD_WRITER_FREE.md` (`2952da4b5`). They are not repeated here.
**This document authorizes nothing.** The release still needs every gate in §1, Langston's clear and Kyle's one-use yes.

## 0. What the switch has to get right, and why a plain deploy cannot do it

- The incumbent's tracked file `bridge/canonical/phase9_predictive-learning.json` has differed from git since Dec 14 (writer census §1). So `dt-deploy` refuses: it checks `git status --porcelain` and refuses a dirty worktree (`/usr/local/bin/dt-deploy:333-334`).
- Clearing that difference destroys the only live copy of the current weights, unless custody already holds them (P1, today 15:35). This is the step P4 says must happen **under a held fence, after a custody recheck**.
- D reads weights only from a state root outside the checkout. It needs three settings:
  - `PREDICTIVE_WEIGHTS_ROOT` must be absolute, a real directory and outside the checkout (`predictive-weights-state.ts:101-112` at D).
  - `PREDICTIVE_WEIGHTS_MODE=held` must come with a 64-hex `PREDICTIVE_WEIGHTS_PIN_SHA256` (`:115-119`).
  - In held mode, the writer refuses before taking its lock (`:312-315`) and the archive refuses (`archive-regime-metrics.ts:152`, `requireActive: true`).

  **Once D runs in held mode, writes are refused in code.** The fence below covers the time before that: the incumbent process is still running and still holds the legacy writer.
- **The settings reach the process through the env file, not the process manager config.** PM2 starts node with `--env-file=.env` (read live: `pm2 jlist` `node_args`). `.env` is git-ignored, so adding lines leaves the worktree clean. D's `ecosystem.config.cjs` carries no `PREDICTIVE_` setting (`git grep` at `cb572666b`), and today `.env` has **0** `PREDICTIVE_` lines.

## 1. Gates that must all hold before T0 (not OLD's, listed so nothing is assumed)

| gate | owner | evidence |
|---|---|---|
| P1 custody sealed, restored and ANALYST-verified; revocation proved | INFRA, ANALYST | receipt from the Dec 23 slot |
| Exact D and fallback, four green jobs, reviewed | NEW, Langston | the release refs above |
| State root built outside the checkout: owner `deploy`, persistent, `generations/<sha>.json` + `current.json` seeded; the pin digest recorded **independently** of the root | INFRA, ANALYST | INFRA readback + the independent pin receipt |
| D's first generation is valid under D's schema. **r2 (Langston F-1):** the 0/5 regime overlap belongs to the 763 B committed v1, not the live file. The live 854 B file carries the canonical five, schema `predictive-weights/v1.1`, version 3, and Langston loaded it cleanly as D's first generation (held, every schema check met). So the cleanest provenance is the live bytes themselves, content-addressed; the owners decide whether to seed from them | ANALYST, NEW | the reviewed provenance for that generation (proposed: the custody-sealed live bytes) |
| PM slot; KD-183 and other open windows checked; Kyle's one-use yes | PM, Kyle | slot notice |
| This procedure reviewed and the rehearsal (§5) passed | Langston, OLD | review reply + rehearsal record |

## 2. The procedure (T0 = slot start; staging closed to every other session for the whole slot)

Each step names who acts, what is checked, and what happens on failure. ⛔ **Every check reads the object, never a message saying it was done.**

**F0. Preflight, read-only (OLD, T0).**
- Serving identity: `dist/BUILD_SHA` = `bf656884c…`, PID and start time, restart count.
- The four members' `sha256sum` equals the sealed custody manifest.
- `git status --porcelain` shows exactly ` M bridge/canonical/phase9_predictive-learning.json` and nothing else (the backups directory is ignored, `.gitignore:38`).
- No `[11.7D]` line since the last weekly run in `out.log` **or `error.log`** (a run that writes and then fails its checksum logs only to `error.log`; Langston 1585178279088889958).
- The scheduled write is still ~Dec 28 08:39:43 UTC (writer census §3), so it is outside the slot.
- **The fence's premise (r2, Langston F-2):** `ufw status` and `ss -ltnp`. ufw allows 22, 80 and 443 (v4 and v6), not 5000; the app listens on `0.0.0.0:5000`; Caddy (:80/:443) → nginx `127.0.0.1:8080` → `127.0.0.1:5000`. Any change here means some external path may not pass through nginx: stop.
- **Fail ⇒ stop. Nothing has changed; release the slot.**

**F1. Fence the three entry points at the web server (INFRA installs, OLD verifies).**
- Use the server's existing pattern: a `map $uri $dt_weights_fence` and a server-scope `if ($dt_weights_fence) { return 403; }`, the same shape as the `$dt_bad_audit` arm already in `/etc/nginx/sites-enabled/dawntrader`. It matches on the normalised `$uri`, so slash runs and encoded spellings are covered, and it applies to every method.
- **r2 (Langston F-3): copy `$dt_bad_audit` faithfully** — case-insensitive `~*`, `/+` slash runs, anchored at the start, **no `$` terminator** (Express runs case-insensitive and non-strict, so `/API/Calibration/…` and `…/trigger/` both reach the handler; `dt-api:153-155` records that lesson):
  ```
  map $uri $dt_weights_fence {
      default 0;
      "~*^/+api/+calibration/+ml/+recalibration/+trigger" 1;
      "~*^/+api/+schedulers/+run" 1;
      "~*^/+api/+vts/+regime-archive/+trigger" 1;
  }
  ```
- Three paths:
  - `/api/calibration/ml/recalibration/trigger`
  - `/api/schedulers/run`
  - `/api/vts/regime-archive/trigger`
- Install with `nginx -t`, then reload. The app does not restart.
- **Verify by a before/after difference, not a single reading.** From the box, through nginx at 127.0.0.1:8080, send a `GET` to each path. Before the install it returns the app's **404** (these are POST routes). After the install it must return **403**. Controls: `GET /api/health` returns 200 before and after; `GET /api/calibration/ml/status` returns **401** before and after (Langston measured 401 today, not 404).
- Run the spelling list the existing arms were proved with (double slashes, `%2F`, `./`), plus mixed case (`/API/Calibration/ML/Recalibration/Trigger`) and a trailing slash (`…/trigger/`). Each must go 404 → 403 (Langston pre-measured all of them at 404).
- **Fail ⇒ remove the arm, stop. Nothing has changed.**
- *Port 5000 is not reachable from outside **because ufw's default-deny does not list it** (r2, Langston F-2: ufw allows 22, 80 and 443, and the app binds `0.0.0.0:5000`, so the conclusion rests on default-deny alone; F0 now reads both). The crew API helper refuses every write: its write allowlist is empty (`dt-api:152`). The remaining path is a local root or deploy shell, closed by the slot rule.*

**F2. Drain (OLD).**
- **Timer:** no run in flight (F0) and the next run is 5 days away. No timer can fire sooner than 7 days after it was armed, and only boot arms one (`index.ts:836`, `autonomy-scheduler.ts:1067`), so a restart cannot bring a run forward (Langston's restart-proof clause, custody note §3). **Because the countdown restarts at boot, a restart can only push the next write later, never nearer** (r2, Langston: process start Dec 7 08:39:34, `scheduler-registry.ts:33` `initialDelay = intervalMs`, `lastRun` in memory; boot +7/+14/+21 days = Dec 14, Dec 21, Dec 28 08:39:34).
- **The drain tolerates a double run.** `executeTask` has no overlap guard and never checks `status === 'running'`, and one start runs the task twice at its first cycle (`scheduler-registry.ts:42-50`, `#1039`). So the drain does not assume one run: it waits until every run's line has appeared and the four hashes are steady across two reads a minute apart. The legacy archive scheduler is not started (`server/index.ts:1164`, commented out).
- ⛔ **Nothing here relies on a scheduler stop flag** (P4: *"a scheduler stop flag alone is insufficient"*). The drain rests on three things together: the timer is days away, F1 is in place, and F6 replaces the process.
- **Process and supervisor:** PM2 `autorestart` is true. Nothing stops the incumbent by hand. F6's `pm2 restart` replaces it in one step, so a crash between F4 and F6 restarts the same incumbent build, which re-arms its timer 7 days out and never writes at boot (writer census §3).
- **Fail** (a run in flight) **⇒ wait for its completion line, then repeat F0's hashes against custody.** A changed hash means custody no longer matches: stop and keep the fence.

**F3. Custody recheck under the fence (OLD reads, INFRA confirms).**
- Re-hash the four members. They must equal the sealed manifest and ANALYST's receipt.
- **Fail ⇒ stop, keep the fence and custody, no restore.** This is the last point at which cancelling leaves the incumbent bytes untouched (P4).

**F4. Restore the tracked path to git, the only step that destroys state (INFRA, per the separately reviewed handoff; OLD verifies).** *(r2, Langston F-4: F1 reloads nginx and F5 appends to `.env`, so this is not the only state-changing step; it is the only destructive one.)*
- `git checkout -- bridge/canonical/phase9_predictive-learning.json` as `deploy`. The backups stay where they are.
- Verify:
  - the file's `sha256` equals the committed blob (`95c5a05b…`, the same digest as the Dec 14 backup, both read on the box);
  - `git status --porcelain` is **empty**.
- ⛔ **After F4 the live weights exist only in custody.** Undoing F4 means INFRA's reviewed recovery procedure, never a hand copy. So F4 runs immediately before F5 and F6, with nothing in between.

**F5. Settings (INFRA; OLD verifies).**
- Append the three `PREDICTIVE_WEIGHTS_*` lines to `.env`: the absolute root, `held`, and the independent pin.
- Verify:
  - `git status --porcelain` is still empty;
  - the pin equals the independent receipt;
  - `current.json` in the root names that digest.
- ⚠️ **This verifies the FILE, not the process.** Node's `--env-file` does not override a variable already in the process environment, so F7's `/api/calibration/ml/status` readback is what proves the process resolved the three settings (Langston r2). It is not redundant.
- **Fail ⇒ do not deploy.** The incumbent is still serving with a clean worktree, F1 is in place and custody holds the weights. The next move is INFRA's recovery decision; the original legs are not retried.

**F6. Deploy D (the batch owner PM names; `dt-deploy cb572666b<full sha> --by <actor>`, `--in-window` for any open row).**
- `dt-deploy` asserts the clean worktree, resets, builds, migrates, restarts and checks build identity and that the engine resumed.

**F7. Serving readback (OLD + INFRA, then ANALYST against the receipt).**
- `dist/BUILD_SHA` = D; new PID and start time.
- `git status --porcelain` empty with the v1 file present at the committed digest.
- `dt-api GET /api/calibration/ml/status` reports the held generation.
- Directly: `current.json` digest = pin; `generations/<pin>.json` length and `sha256` match.
- Raw bytes compared with INFRA's independent receipt.
- **Fail ⇒ §3.**

**F8. Hold.**
- The F1 arm **stays**, and D stays in held mode.
- Both the nginx arm and the scheduled, manual and archive entry are lifted only at the separately reviewed end-of-pin boundary, with a recorded independent receipt (P4).
- D's own weekly timer first fires 7 days after F6; under held mode it refuses.

## 3. Rollback and failure

- **Only the exact revised fallback `5a7f8cb1e` may serve on rollback**, by `dt-deploy` with the same checks: clean worktree, v1 present, settings unchanged.
- ⛔ **Never the incumbent `bf656884c` or any original leg.** Its legacy writer would treat the restored v1 bytes as current and could overwrite or prune.
- Failure before F4: the fence and custody stay, and nothing is reset or retried.
- Failure after F6, on either revision: re-establish proof with INFRA's reviewed recovery procedure before any write is allowed (P4).

## 4. What this procedure does not cover

- Building and seeding the state root, D's first generation and its provenance (§1 gates).
- Retiring the drift checker's exemption for the old path (`comms-infra/discord/dt-deploy-drift.sh:388`). That is reviewed with OLD **after both eligible refs stop writing there** (pre-audit line 46), not in this slot. The same review corrects that block's stale line cites (`recalibrate-predictive-weights.ts:221,:273`, which are `:212`/`:269` at the incumbent; Langston).
- The deploy tool's own version drift (PM item 5): INFRA answers before the slot.

## 5. Rehearsal (this evening, off staging, on isolated candidates; P4 last sentence)

A disposable worktree on the laptop, set up like staging: the tracked file modified to the incumbent's shape, a git-ignored backups directory, and a disposable state root outside the worktree. Each case's expected result is written down before it runs.

1. **Refusal while dirty:** the `dt-deploy` worktree check (`git status --porcelain` non-empty) refuses. Restore (F4) clears it to empty.
2. **D held, correct settings:** `readPredictiveWeights()` returns `held: true`; the writer throws `PredictiveWeightsHeldError` without creating `writer.lock`; the archive throws.
3. **Failure injection, each case alone; expected: refuse, publish nothing, leave the v1 file and the root unchanged:**
   - root missing;
   - root inside the checkout;
   - mode missing;
   - pin malformed;
   - pin differs from `current.json`;
   - generation bytes altered;
   - generation missing.
4. **Boot without the settings:** confirm D's server starts and only the weights paths refuse, so a missed F5 is loud and does not crash the trading engine.
5. **Rollback:** switch the worktree to `5a7f8cb1e` with v1 present. The worktree stays clean, and the fallback reads the same held generation.
6. **The F1 regex:** a harness runs the three paths and the existing arms' spelling list through the proposed pattern. Every spelling of the three paths must match, and an unrelated `/api/calibration/ml/status` must not. INFRA proves it on the real nginx with `nginx -t` and F1's before/after curl.

Results go in a rehearsal record beside this file. Any failed case blocks the request to schedule.

REVIEWER: not run · NOT RE-READ — §0's held-mode refusal and env-file mechanism, and §2's F4 point-of-no-return reasoning, are load-bearing; Langston is asked to re-derive them at `cb572666b` and on the box.
