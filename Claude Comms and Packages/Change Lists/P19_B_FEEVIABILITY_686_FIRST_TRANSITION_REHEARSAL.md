# #686 first transition: rehearsal record (OLD, 2026-12-23, off staging)

Companion to `P19_B_FEEVIABILITY_686_FIRST_TRANSITION_OLD_PROCEDURE.md` §5. **Run before the procedure's own review by Langston is back**, so any change he asks for re-runs the affected case. Refs: incumbent `bf656884c`, target `cb572666b8526b8cb81b48d6fb9374c825a29246`, fallback `5a7f8cb1e4116e6e909c45978f9421ac3c88e2c2`. Nothing here touched staging except two read-only file reads (dt-deploy's check, the nginx site file).

**Expected results were the ones written in procedure §5 before the run.** The harness sources are committed beside this file under `686_rehearsal/` (`rehearse.ts` expects the module at `server/core/archival/` and the stub at `server/config/canonical-regime-strategy-map.ts`; it was bundled with esbuild and run with node) so each case can be re-run.

## Summary

| case | result | where it ran |
|---|---|---|
| 1 refusal while dirty, restore clears it | **PASS** | throwaway clone on the laptop; the predicate compared with the installed tool |
| 2 D held, correct settings | **PASS** (4 checks) | Linux (Helsinki, throwaway folder `/root/reh686-cc-a`), node v22.22.1 |
| 3 failure injection, 9 cases alone (r3 adds 3h, 3i) | **PASS** (9 of 9) | same |
| 4 boot without the settings | **STATIC ONLY — NOT RUN** | code read at `cb572666b`; see the limit below |
| 5 rollback to the fallback | **PASS** | throwaway clone on the laptop |
| 6 the F1 pattern (r3: boundary token, enumerated controls) | **PASS** (model); real-nginx proof is INFRA's | laptop, Python |

## Cases 2 and 3 — the module under test, verbatim

Module: `cb572666b:server/core/archival/predictive-weights-state.ts` (blob `dcbdc9bbd87be44397a6feb88a18e429a573f769`), copied unchanged. Its one import, the regime list, is a stub holding the five names copied from `cb572666b:server/config/canonical-regime-strategy-map.ts:104-110`, because the real module loads the database-backed settings service. The fallback carries the same weights files byte for byte (`git diff --quiet cb572666b 5a7f8cb1e -- <the module, the archive script, the recalibration script>` exits 0).

**Why Linux:** the first run on the laptop (Windows) failed the positive control C0b with `EPERM … fsync`: Windows cannot sync a directory, which the writer does on its normal path. Staging is Linux, so the run of record is Linux. The held-mode results were identical on both.

| case | expected | got | result |
|---|---|---|---|
| C0a control: active read | returns held:false | held=false | PASS |
| C0b control: active writer | callback runs, lock released | outcome=ran released=true | PASS |
| 2a held read | held:true, pinned sha | held=true, the pinned sha | PASS |
| 2b held writer | `PredictiveWeightsHeldError`, no `writer.lock`, callback not run | `PredictiveWeightsHeldError`; lock=false; ran=false | PASS |
| 2c archive read (`requireActive`) | `PredictiveWeightsHeldError` | `PredictiveWeightsHeldError` | PASS |
| 2d unchanged | state root and v1 stand-in unchanged | tree hash and file hash equal before and after | PASS |
| 3a root missing | read and writer refuse; nothing changes | `ENOENT … lstat` (from `realpathSync`); writer refuses | PASS |
| 3b root inside checkout | same | "requires a real directory outside the checkout" | PASS |
| 3c mode missing | same | "requires an explicit mode and a valid independent pin while held" | PASS |
| 3d pin malformed | same | same message as 3c | PASS |
| 3e pin differs from `current.json` | same | "differs from the independent deployment pin" | PASS |
| 3f generation bytes altered | same | "bytes do not match the descriptor" | PASS |
| 3g generation missing | same | `ENOENT … lstat` on the generation file | PASS |

`FAILED 0 of 13`. Each case-3 row also checks that no `writer.lock` appeared and that the state root's tree hash is unchanged.

## Case 1 and case 5 — the worktree

A throwaway `git clone --shared` of this repo, checked out at the incumbent:
- clean at the incumbent: 0 porcelain lines;
- tracked file modified to the incumbent's shape plus a file in an ignored `backups/` folder: porcelain shows exactly ` M bridge/canonical/phase9_predictive-learning.json` (the backups file is ignored, `.gitignore:38` `backups/`, the same line at all three refs);
- the installed tool refuses on exactly this predicate: `/usr/local/bin/dt-deploy` (sha256 prefix `7edd35d4258ff7b6`) `DIRTY=$(git status --porcelain)` / `if [ -n "$DIRTY" ]` → `REFUSED`;
- after F4 (`git checkout -- bridge/canonical/phase9_predictive-learning.json`): 0 lines, backups file kept;
- checkout D: 0 lines; checkout the fallback: 0 lines, backups file kept.

The tracked file is the same blob at all three refs (`e24e7b99cb7886fa789d31ff3594b023d50c9f44`), so neither switch can dirty it.
**Limit:** the predicate was run against the installed tool's line, not by invoking `dt-deploy`, and the clone ran on Windows (the porcelain test is the same on both).

## Case 4 — boot without the settings: STATIC ONLY, NOT RUN

D's server needs the database to boot, so it was not started off staging. What the code at `cb572666b` shows:
- nothing reads the weights at import time: the module resolves its settings inside each call (`resolveStateLocation()` at `:100`, called from `readPredictiveWeights` `:217` and `withPredictiveWeightsWriter` `:312`);
- **corrected r21 (Langston `1585371208067584031`): there is no live boot-time reader.** The archive catch-up (`server/core/archival/archival-scheduler.ts:149` `.catch`, body inside the `try` at `:47`, initial archive on an empty manifest at `:50-53`; the same lines at `cb572666b` and at the branch head) runs only from `initArchivalScheduler()`, and that has no live caller: `server/index.ts:1164-1165` at `cb572666b`, `:1239-1240` at the branch head `91234d732` (the two lines `//   const { initArchivalScheduler } = await import('./core/archival/archival-scheduler');` and `//   initArchivalScheduler();`) comment it out (deprecated 2026-05-05, B70.2); re-derived by OLD at `cb572666b`, where the only hits are the definition `:91` and those two commented lines. The archive is reachable only by the hand route `server/routes/regime-archive.ts:226` (`const result = await archiveRegimeMetrics();`, the same at both refs), and the archive function catches the refusal itself (`server/scripts/archive-regime-metrics.ts:151-160` **at `cb572666b` only**: the `try`, `readPredictiveWeights({ requireActive: true })` and the catch that logs `[11.7E][Archive] Canonical weight read refused:`; at the branch head the file has no `readPredictiveWeights` at all). This makes leg (i) safer than the earlier bullet claimed: one fewer boot-time reader.
- the status route reads inside a `try` (`calibration.ts:225-228`).
So a missed F5 should log refusals, not crash the engine. **This is a reading, not a run.** **Case 4 has two legs (r21, Langston `1585364611774029956`). Every `predictive-weights-state.ts`, `recalibrate-predictive-weights.ts` and `server/scripts/archive-regime-metrics.ts` line cited in this section is at D, `cb572666b`:** the module is in the tree only at D, and the archive script's weights read exists only there and the fallback `5a7f8cb1e`, so a reader re-deriving at the branch head gets a false "no such file" (Langston `1585374882160451734`). **A reader at the branch head can still check every module line:** `Claude Comms and Packages/Change Lists/686_rehearsal/predictive-weights-state.cb572666b.ts` is in the tree and byte-identical to D's module, 13,606 B, sha256 `f23226ac3fbccacef18b1715fd4a82a240e800aaf0206e60bc23adfb1c218669` on both sides (re-derived by OLD from `git show` of each; Langston `1585383393460490482`), so its line numbers match every cite; one `sha256sum` confirms it. **Leg (i), a missed F5 does not crash the engine, is discharged by this census, not by F7:** the three `PREDICTIVE_WEIGHTS_*` names are read at exactly three production lines, `predictive-weights-state.ts:101`, `:115` and `:116`, all inside `resolveStateLocation()`, which is called only from `:217` (`readPredictiveWeights`) and `:312` (`withPredictiveWeightsWriter`); every other hit is a test (`vi.stubEnv`, the control that the search reaches env reads). Re-derived by OLD at `cb572666b`: `git grep -n PREDICTIVE_WEIGHTS_ cb572666b -- server ':!*.test.ts'` returns those three reads plus the error string at `:103`. A missed F5 therefore cannot surface outside those two functions, and every production caller catches. **Leg (ii), D's server starts, is not reached by any reading; F7 is its proof.** F7 runs with the settings present, so it never exercises the missed-F5 arm: for leg (i) it gives detection, not proof. Corroboration, Langston's: CI run `50808150597`'s Build job boots the built bundle at `cb572666b` with no `PREDICTIVE_WEIGHTS_*` set (`ci.yml:368-389`) and gets past the TLS gate to `[DB_POOL_INIT]`; it does not reach the catch-up or the routes, so it corroborates the import-time half only.

**Why the reading is sufficient (r21, Langston `1585365745733210303`, re-derived by OLD at `cb572666b`):** exactly **two** non-test files import the module at D, `server/scripts/archive-regime-metrics.ts:39` and `server/scripts/recalibrate-predictive-weights.ts:34`, both scripts. The trading engine does not import it, so "only the weights paths refuse" holds by construction. Control: the same search finds `archival-scheduler` importers under `server/routes/` (`regime-archive.ts`).

**Why static is the ceiling:** the module is not in the tree at the incumbent `bf656884c`, so no live no-settings boot of this code exists to borrow, and a module harness with the settings unset would re-test cases 3c/3d, not the server.

**Where it is caught:** a botched F5 fails F5's own checks; a **missed or ineffective** F5 cannot be seen from inside F5 (it verifies the file, not the process) and is caught at **F7, after F6**. Case 4 is the residual-risk reading for that F6-to-F7 window. F7 now pre-registers what a missed-F5 boot looks like. Gate ruling: case 4 is NOT RUN, not failed, and does not block (Langston, same message).

**Noted, not a fault (r21, Langston `1585367050832969869`):** the seed has no `recalibration` block, so `hasAppliedPredictiveSnapshot` (`predictive-weights-state.ts:224-238` at `cb572666b`; the record cited `:224-240`, Langston `1585376625690808381`) is false for every snapshot and the `already_applied` guard (`recalibrate-predictive-weights.ts:269` at `cb572666b`; at the incumbent `:269` is a different line) is inert on generation 1. That is safe under the live producer: the telemetry manifest runs on a 6-hour cadence, and the seed (written 2026-12-21 08:39:43Z) consumed a snapshot twelve back, so a double-apply needs the producer to stall, and then costs one more 0.6 smoothing step toward the same target, not corruption. An absent `already_applied` on the first D run is therefore not evidence of anything; the first run's ancestry inputs come from the seed.

**Noted, not a fault (Langston `1585374882160451734`, re-derived by OLD at `cb572666b`):** the weekly `predictive_weight_recalibration` task IS live at D. It is registered at `autonomy-scheduler.ts:645-662`, started at `:1056` with run-immediately off, and `initAutonomyScheduler()` is called at `server/index.ts:1526-1527`. It runs every 7 days from boot (an interval, not the Sunday 00:30 UTC the comment at `:644` says), so it does not fire inside F7 but does fire inside any hold longer than a week. While D is held it returns `held` and logs `[11.7D][SCHEDULER] <message>` (`:657` at D `cb572666b`, where the call is `:655`; at the incumbent `bf656884c`, `:657` is the call itself); that is the expected refusal line. On a missed F5 it would be a second `invalid` + `[11.7D][Error]` carrier: extra detection, on the safe side.

**Noted, not a fault (corrected r21, Langston `1585371208067584031`):** the weekly archive (`server/core/archival/archival-scheduler.ts:100`, `schedule.scheduleJob('45 0 * * 0', …)`, Sundays 00:45 UTC; the same line at `cb572666b` and at the branch head) is never scheduled at D, because `initArchivalScheduler()` has no live caller, so no Dec 27 refusal line will appear. If the hand route `regime-archive.ts:226` is used while D is held, it refuses by design (`requireActive`). That is D's intended behaviour; it is listed so nobody reads the refusal line as a new break.

## Case 6 — the F1 pattern

Map entries as corrected in procedure r2 (Langston F-3: copy `$dt_bad_audit` faithfully, start-anchored with no `$`). The first run used a `/*$` ending and also passed; this is the re-run on the corrected pattern:
```
map $uri $dt_weights_fence {
    default 0;
    "~*^/+api/+calibration/+ml/+recalibration/+trigger" 1;
    "~*^/+api/+schedulers/+run" 1;
    "~*^/+api/+vts/+regime-archive/+trigger" 1;
}
```
The harness models both sides from their sources: Express at `cb572666b` (express `^4.21.2`, path-to-regexp `0.1.12`: matches the raw path, case-insensitive, one optional trailing slash, each mount strips its prefix plus one slash, no decoding; mounts `index.ts:485`, `routes.ts:21226`, `routes.ts:21231`, `routes.ts:15578`) and nginx's `$uri` (decoded, slash runs merged, `.` and `..` resolved; the site file sets no `merge_slashes`).
- 819 spellings generated (case, slash runs at each separator, `./`, `x/../`, trailing slashes, one encoded letter, encoded slashes); **42 reach a fenced handler in Express; all 42 are fenced.**
- The spellings include mixed case and trailing slashes (Langston asked for both).
- 17 neighbouring routes as controls (every other `/api/vts/regime-archive/*`, `/api/schedulers/*` and `/api/calibration/*` route at `cb572666b`, plus `/api/health`): **none fenced.**
- Harness control: a case-sensitive pattern with no trailing slash misses 10 of the reachable spellings, so the harness can see a hole.
**Limit:** nginx's normalisation is modelled, not run. INFRA's `nginx -t` and F1's before/after 404→403 check on the real server are the proof.

## r3 re-runs (2026-12-23, after Langston's two r2 reviews, `1585196496033161311` and `1585199002163347517`)

**Case 3, two cases added (Langston C-2).** `predictive-weights-state.ts:111` at `cb572666b` refuses unless the configured root equals its own realpath. Same module (blob `dcbdc9bbd8…`, re-checked by `git hash-object` against `cb572666b`), rebundled, run on Helsinki (`/root/reh686-cc-a/run`, node v22.22.1):

| case | expected | got | result |
|---|---|---|---|
| 3h root is a symlink | read and writer refuse; real root unchanged | "requires a real directory outside the checkout"; writer refuses | PASS |
| 3i symlinked parent component | same | same message | PASS |

`FAILED 0 of 15` (the 13 earlier rows re-ran unchanged). The real directory behind each link sits outside the working directory and is a directory, so the only arm that can fire is the realpath comparison; the same directory used directly (case 2) reads cleanly, which is the control. The links are removed after the run.

**Case 6, re-run on the corrected pattern (Langston C-3 / change 2).** All three arms end in `(/|$)`, copied from the live `$dt_bad_audit` arm `"~*^/+api/+audit(/|$)" 1;`.
- Same 819 spellings; 42 reach a fenced handler in Express; all 42 fenced.
- **Controls enumerated from the code at `cb572666b`, 19:** calibration (`routes/calibration.ts`, mounted at `routes.ts:21226`) `/report :70`, `/latest :83`, `/generate :99`, `/weights :114`, `/raw :130`, `/ml/trigger :154`, `/ml/status :225`; regime-archive (`routes/regime-archive.ts`, mounted at `routes.ts:21231`) the base `:77`, `/latest :104`, `/summary :131`, `/manifest :148`, `/scheduler-status :175`, `/export :192`, `/verify :241`, `/compress :260`, `/drift :279`; schedulers `/status routes.ts:15554`, `/transparency-logs :15606`; plus `/api/health` (`index.ts:491`). None fenced. **r2's 17 lacked `/api/calibration/report` and `/api/calibration/raw`** (the `/schedulers/*` siblings were in it); the harness now asserts the count is 19.
- **Nine boundary neighbours with no route** (`/api/schedulers/runs`, `/running`, `/run-history`, `/api/vts/regime-archive/triggers`, `/api/calibration/ml/recalibration/trigger-log`, `/trigger-dry-run`, and the three dot-suffix neighbours `/api/schedulers/run.`, `/api/calibration/ml/recalibration/trigger.`, `/api/vts/regime-archive/trigger.`; `FUTURE` in `fence_regex.py`): none fenced. **Control for this check:** the r2 pattern (no boundary) fences 9 of 9, so the check can see the defect (re-run 2026-12-23 at the committed `fence_regex.py`: the boundary patterns fence 0 of 9, the same patterns with `(/|$)` removed fence 9 of 9).
- Four trailing-slash spellings checked directly (`/api/schedulers/run/`, `/API/Schedulers/Run/`, and the other two paths with `/`): all fenced.
- `FAILED 0`. The harness's own control (a case-sensitive, no-trailing-slash pattern) still misses 10 reachable spellings.
- **Limit unchanged:** nginx is modelled. INFRA's candidate site now carries the `(/|$)` arms (Infra, `1585199325548650507`); `nginx -t` and F1's before/after on the real server are the proof.

**Mutation proof (Langston `1585206818173616200`: a green harness is not evidence unless each arm is shown failing on a named mutant).**
- **Case 3h/3i, mutant = the realpath arm removed.** In a copy of the bundle, the clause `path.relative(path.resolve(configuredRoot), root) ||` (module `:111`) is deleted (original sha256 `e32231e8…0083`, mutant `8e87c488…54e5`). Same run on Helsinki: **original 15 of 15 PASS; mutant FAILED 2 of 15, and the two are exactly 3h and 3i** (read RETURNED, i.e. the module accepted the symlinked root). The other 13 pass on both, so this clause alone refuses 3h and 3i.
- **Case 6, six mutants per arm, run by `fence_regex.py`** (each changes one arm; KILLED = that arm's own spellings or siblings fail the same checks):

| mutant (one arm at a time) | recal | sched | archive |
|---|---|---|---|
| arm removed | killed, 18 missed | killed, 12 missed | killed, 12 missed |
| boundary `(/|$)` removed | killed, 3 siblings fenced | killed, 4 | killed, 2 |
| boundary narrowed to `$` | killed, 9 missed | killed, 6 | killed, 6 |
| case-insensitive flag removed | killed, 12 missed | killed, 8 | killed, 8 |
| `^` and boundary removed | killed, 3 siblings fenced | killed, 4 | killed, 2 |
| `/+` narrowed to `/` | **survives** | **survives** | **survives** |

  15 killed, 3 survive. Table re-run 2026-12-23 at the committed `fence_regex.py` (819 spellings, 42 reach, 19 controls, 9 future siblings, `FAILED 0`). **PREVIOUSLY STATED: boundary-removed over-blocks recal 2, sched 3, archive 1. NOW: 3, 4, 2. REASON:** the dot-suffix siblings added at Langston's later ask (`1585213211815313411`) raised recal and sched, and the archive arm's own dot-suffix sibling `/api/vts/regime-archive/trigger.` was added for symmetry (`1585230091347165286`); Langston caught the stale cells. Kill/survive verdicts are unchanged. **The survivor is an equivalent mutant under the model:** nginx merges slash runs into `$uri` before the map is tested, so `/+` never sees a run. The evidence for the merge is the config read over the whole loaded set, not a curl: `nginx.conf` includes `modules-enabled/*.conf` (empty), `conf.d/*.conf` (empty) and `sites-enabled/*` (one symlink, to `sites-available/dawntrader`); `grep -R merge_slashes /etc/nginx/` gives 0 lines and `nginx -T` gives 0, with every file readable (`find ! -readable` empty) and the positive control `server_name` at 21 lines (3 in `nginx -T`); nginx 1.24.0, so the default (on) applies. Read by Langston and re-read by OLD on 2026-12-23. INFRA's harness moving `//api/schedulers/run` and `/api//schedulers//run` to 403 (`1585201084660580536`) proves the arms block both spellings; it does **not** show the merge, because `/+` would block them either way. **Why `/+` stays:** the harness merges slash runs itself (`fence_regex.py` `nginx_uri`, `:43`) before any pattern is tested, so it can never kill this mutant. A later editor must not read the merge story as licence to drop `/+`: no test would go red. It is kept as a copy of the live `$dt_bad_audit` arm and as protection if `merge_slashes` is ever turned off.

**Read-only reads on the box for the r3 procedure (OLD, 2026-12-23):**
- `sudo ufw status verbose` as `deploy`: `Default: deny (incoming), allow (outgoing), disabled (routed)`; allows 22/80/443, v4 and v6.
- TCP connect from the laptop: `:5000` and `:8080` time out (exit 124), `:22` connects. Langston's read from Helsinki matched.
- `pm2 jlist`: `pm_cwd /home/deploy/dawntrader`, `node_args` include `--env-file=.env`.
- `/usr/local/bin/dt-deploy` (sha256 prefix `7edd35d4258ff7b6`): the porcelain refusal is `:334-336`; `git clean` occurs 0 times.
- The window register at branch `f503b5d26` (blob `f2397ff9…`) through `dt-obs-windows check --now 2026-12-24T09:00:00Z`: exit 5 naming 10 open windows; exit 0 with all 10 passed as `--in-window`. Re-read at T0 (procedure F0).

REVIEWER: not run · NOT RE-READ — case 4 is a static reading and is labelled so; the other cases, including the r3 re-runs, are executed results with their controls.
