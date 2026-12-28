# B-CHECKER-REPACK-KILL — the release-morning checker pause (Dec 25), written the night before

**Owner:** Infra Claude (CC-INFRA). **Ordered by:** PM `1585645104713179277` (12-24 13:08Z): *"if your 08:30Z read on
Dec 25 shows 45 packs or more, plan to pause the checker's timer from 08:55Z until OLD posts the release is finished,
then turn it back on and confirm one normal run … Have the exact pause, restore and proof steps written down tonight,
including whether the heartbeat alert fires during the pause."* No hand-run cleanup. Nothing of this batch is installed.
This is not a fix: it only keeps a possible cleanup attempt out of the release hour.

## 1. Facts this rests on (read 12-24, staging; re-read at 08:30Z)

| fact | value | source |
|---|---|---|
| checker timer | `OnBootSec=5min`, `OnUnitActiveSec=30min`, `Persistent=true`, enabled | `systemctl cat governance-checker.timer` (box) |
| heartbeat timer | every 15 min (`OnUnitActiveSec=15min`), enabled; its service reads `/var/lib/governance-checker/state.json` | `systemctl cat governance-checker-heartbeat.{timer,service}` |
| when the alarm fires | `now − lastTick > TICK_MINUTES × HEARTBEAT_MISS_LIMIT` = 30 × 2 = **60 min, strictly** | `heartbeat-check.mjs:54-60`, `config.mjs:235-236` |
| when `lastTick` is stamped | at the **start** of the poller's tick (`tick(nowMs = Date.now())`, `poller.mjs:1041`; written at `:1076`, `:1156`, `:1271`) — measured: unit start 12:40:07Z, stored `lastTick` for the next run 13:10:10.667Z, i.e. about 3 s after its unit start | `state.json` read 13:1xZ |
| the alarm's name and behaviour | `governance-checker-silent`, warning, **opens itself and resolves itself** when ticks resume (`heartbeat-check.mjs:99-108`) | code at `origin/migration/aws-supabase` |
| what triggers a cleanup | git's automatic maintenance after the tick's fetch, when packs exceed `gc.autoPackLimit` (default 50; the clone sets none) or loose objects exceed `gc.auto` (default 6700; 642 at 13:06Z) | `git config`, `count-objects -v` |
| pack count | 1 at 23:39:46Z Dec 23 → 20 at 13:06Z Dec 24 (≈1.46 an hour) | `ls objects/pack/*.pack` |

**NOT RE-READ** by a fresh reader: the 60-min strictness and the self-resolve, both read once from the code above.

## 2. Will the alarm fire during the pause? — yes, unless the release finishes early

The last tick before an 08:55Z pause starts at about **08:40-08:42Z** (ticks drift a second or two per run; read the
real time from `list-timers` at 08:30Z). Its `lastTick` is then about 08:40-08:42Z, so the poller reads silent from
about **09:40-09:42Z**, and the first heartbeat run after that (they run every 15 min; today at about :13/:28/:43/:58)
**opens one `governance-checker-silent` warning at about 09:43Z.** If OLD posts the release finished before about
09:40Z, it does not fire at all.

**Recommendation: let it fire, and tell OLD in advance (option B).** It changes nothing else, it resolves itself at the
first heartbeat after the restored tick, and it proves the dead-man watch still works (a free positive control). F7
reads the alert file by hand: the row it will see is exactly one, title *"governance-checker appears SILENT — no tick
within the dead-man window"*, dedupe key `governance-checker-silent`, warning. **Never ack it** (an ack would silence
the class); it resolves itself.
**Option A (PM's call, not my default):** also stop `governance-checker-heartbeat.timer` for the same window, so no row
appears. It removes the dead-man watch for the window, and forgetting its restore leaves the watch off with nothing to
say so; that is why it is not the default.

## 3. Steps (all as root on staging, 188.245.193.8; each output pasted into the receipt)

**08:30Z — read and report (whatever the count):**
```
ls /opt/governance-checker/DawnTraderV3/.git/objects/pack/*.pack | wc -l
sudo -u deploy git -C /opt/governance-checker/DawnTraderV3 count-objects -v | grep -E '^(count|packs|garbage):'
systemctl list-timers governance-checker.timer governance-checker-heartbeat.timer --no-pager
pgrep -a -u deploy git || echo 'no git process'
df -B1 --output=avail / | tail -1
```
Send PM the pack count, the loose count, the next two tick times and free space. **PM posts go or no-go.**
- If packs are **50 or more** at 08:30Z, the ~08:40Z tick may itself start a cleanup: say so in the same post, and
  PM decides whether the pause moves earlier than 08:55Z. I do not move it on my own.
- If a `git` process is already running (a cleanup in flight), say so and **do not kill it** (a killed cleanup is what
  leaves the 550 MB files); PM decides.

**08:55Z — pause (only on PM's go):**
```
systemctl is-active governance-checker.service      # expect: inactive (if 'activating', wait for it to finish, max 2 min)
systemctl stop governance-checker.timer
systemctl list-timers governance-checker.timer --all --no-pager   # expect: NEXT shows n/a
systemctl is-enabled governance-checker.timer       # expect: enabled (stop is for this boot only; nothing is disabled)
python3 -I -c 'import json,datetime as d;t=json.load(open("/var/lib/governance-checker/state.json"))["lastTick"];print(d.datetime.fromtimestamp(t/1000,d.timezone.utc).isoformat())'
```
Post: *"checker timer paused at <time>; last tick <lastTick>; the silent alarm will open at about <lastTick + 61 min>
if the release is still running then."* `stop` is not `disable`: a reboot during the window brings the timer back.

**When OLD posts the release is finished — restore:**
```
systemctl start governance-checker.timer
systemctl list-timers governance-checker.timer --no-pager
```
`OnUnitActiveSec` counts from the last run, which is more than 30 min ago by then, so the timer should start a run at
once. If `systemctl is-active governance-checker.service` has not shown `activating` or a new journal `Starting` line
within 60 s, run it once by hand: `systemctl start governance-checker.service` (the same unit the timer starts, so the
run is a normal tick).

**Proof of one normal run (all four, pasted):**
1. `journalctl -u governance-checker.service --since '<restore time>' --no-pager -o short-iso` shows `Starting`,
   `poller running at deployed HEAD`, `[gov-checker] tick:`, `Deactivated successfully`, `Finished`, and no
   `Found left-over process` line.
2. `state.json`'s `lastTick` is later than the restore time.
3. `systemctl list-timers governance-checker.timer` shows NEXT about 30 min after that run.
4. If the silent alarm opened: after the next heartbeat run, its row is resolved (read the alert file whole, by id)
   and `/var/lib/governance-checker/heartbeat-state.json` shows `"governance-checker-silent": null`.
Post the receipt to PM and OLD.

## 4. What this does not do
It does not prevent a cleanup attempt after the restore. If packs exceed the limit then, the restored tick behaves as
it does today; the fix is the batch, after the release settles.
