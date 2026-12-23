#!/usr/bin/python3
# Record real systemd bytes for the P10 busy/deadman test (Langston 1585364183124410420 (d)).
# Creates transient units in the token-watch-p10-replay- namespace that run only /usr/bin/true or sleep,
# records list-units/is-active stdout exactly as cmd_run reads them, then removes every unit it made.
# Produced p10_systemd_recorded.json: run as root on staging 2026-12-23 19:15:40-19:16:05Z, outside the
# follow-up/summary minutes, with no replay unit loaded before or after (listings empty both sides).
# The self-test (section 16) reads that file; re-recording replaces it whole, never edits it by hand.
import json, subprocess, time, datetime
P = "token-watch-p10-replay-"
DM, ARM, SLICE = P + "deadman", P + "a-0123abcd.service", "system-tw10replay.slice"
def run(*c): return subprocess.run(c, capture_output=True, text=True)
def snap(label):
    lu = run("/usr/bin/systemctl", "list-units", "--all", "--plain", "--no-legend", "--full", P + "*", SLICE)
    st = {u: run("/usr/bin/systemctl", "is-active", u).stdout for u in (DM + ".timer", DM + ".service", ARM)}
    rec[label] = {"at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "list_units": lu.stdout, "is_active": st}
def clean():
    for u in (DM + ".timer", DM + ".service", ARM):
        run("/usr/bin/systemctl", "stop", u); run("/usr/bin/systemctl", "reset-failed", u)
rec = {"systemd": run("/usr/bin/systemctl", "--version").stdout.splitlines()[0]}
clean(); snap("0_nothing")
r = run("/usr/bin/systemd-run", "--unit=" + DM, "--on-active=600", "--timer-property=AccuracySec=1s", "--collect", "/usr/bin/true")
rec["arm_deadman_rc"] = r.returncode; time.sleep(1); snap("1_deadman_armed")
r = run("/usr/bin/systemd-run", "--unit=" + ARM, "--property=User=nobody", "--collect", "/usr/bin/sleep", "120")
rec["arm_unit_rc"] = r.returncode; time.sleep(1); snap("2_deadman_armed_arm_active")
run("/usr/bin/systemctl", "stop", ARM); time.sleep(1); snap("3_deadman_armed_arm_stopped")
clean()
r = run("/usr/bin/systemd-run", "--unit=" + DM, "--on-active=1", "--timer-property=AccuracySec=1s", "--collect", "/usr/bin/sleep", "15")
time.sleep(4); snap("4_deadman_fired_service_running")
time.sleep(15); snap("5_deadman_fired_service_done")
clean(); time.sleep(1); snap("6_clean")
print(json.dumps(rec, indent=1, sort_keys=True))
