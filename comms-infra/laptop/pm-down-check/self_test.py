r"""Self-test for pm-down-check.py (laptop) and pm-down-check-age (Helsinki). Every branch named in T18 r2 plus
Langston's C-1/C-2 additions. Runs each script as a subprocess through its test seams; sends and toasts are faked.
Usage: python self_test.py [--laptop <path>] [--helsinki <path>]   (self-test.sh passes mutated copies here)
Prints one PASS/FAIL line per case and exits 1 on any FAIL.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--laptop", default=os.path.join(HERE, "pm-down-check.py"))
ap.add_argument("--helsinki", default=os.path.join(HERE, "..", "..", "helsinki", "pm-down-check-age"))
A = ap.parse_args()
T0 = 1_800_000_000.0
FAILS = []
CS_OK = ["crew mode: CLAUDE", "on duty: OLD Claude, PM Claude", "Langston bridge: active/enabled"]


def check(name, cond, detail=""):
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{detail}]"))
    if not cond:
        FAILS.append(name)


class Lap:
    """One laptop fixture: a state dir, a wake dir, a remote JSON."""
    def __init__(self, **remote):
        self.d = tempfile.mkdtemp(prefix="pmdc-")
        self.wake = os.path.join(self.d, "wake")
        self.state = os.path.join(self.d, "state")
        os.makedirs(self.wake)
        self.remote(**remote)
        for al in ("CC-PM", "CC-A", "CC-B", "CC-C", "CC-INFRA"):
            self.alive(al, 60)

    def remote(self, reach=True, cc="active", lg="active", age=30, cs=None, csrc=0, csstate="1765400000"):
        r = {"reach": reach, "utc": "2027-01-15T08:00:00Z", "cc": cc, "lg": lg, "age": age,
             "cs": CS_OK if cs is None else cs, "csrc": csrc, "csstate": csstate}
        if not reach:
            r = {"reach": False, "err": "ssh: connect timed out"}
        with open(os.path.join(self.d, "remote.json"), "w", encoding="utf-8") as f:
            json.dump(r, f)

    def alive(self, alias, age, now=T0):
        p = os.path.join(self.wake, alias + ".json.alive")
        if age is None:
            if os.path.exists(p):
                os.remove(p)
            return
        open(p, "w").close()
        os.utime(p, (now - age, now - age))

    def fresh(self, now):
        for al in ("CC-PM", "CC-A", "CC-B", "CC-C", "CC-INFRA"):
            self.alive(al, 60, now)

    def flag(self, age_s, now=T0):
        from datetime import datetime, timezone
        stamp = datetime.fromtimestamp(now - age_s, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        with open(os.path.join(self.wake, "PM-STOPPED.flag"), "w", encoding="utf-8") as f:
            f.write(f"{stamp} 85%\n")

    def run(self, now=T0, count="CC-PM=1;CC-A=1;CC-B=1;CC-C=1;CC-INFRA=1", send="sent id=42", ro=False, wait="0"):
        cmd = [sys.executable, A.laptop, "--state-dir", self.state, "--wake-dir", self.wake, "--now", str(now),
               "--fake-remote", os.path.join(self.d, "remote.json"), "--fake-count", count, "--recheck-wait", wait]
        if send is not None:
            cmd += ["--fake-send", send]
        if ro:
            cmd.append("--report-only")
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        return (p.stdout or "").strip() + (" STDERR:" + (p.stderr or "").strip() if p.returncode else "")


# ---- laptop: the wire (first live run 2026-12-11T01:09Z sent CRLF to bash and read DUTY-UNKNOWN) ----------
import importlib.util
_sp = importlib.util.spec_from_file_location("pmdc_wire", A.laptop); _m = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(_m)
_rc, _out, _err = _m.run([sys.executable, "-c", "import sys; d=sys.stdin.buffer.read(); print(len(d), d.count(b'\\r'))"],
                         "set +e\necho utc\n")
check("W1 probe reaches the remote byte-exact: LF only, no CR", _rc == 0 and _out.strip() == "16 0", f"rc={_rc} out={_out!r} err={_err[-200:]!r}")
_rc, _out, _err = _m.run([sys.executable, "-c", "import sys; sys.stdout.buffer.write(b'utc x\\r\\ncs crew mode: CLAUDE\\r\\n')"])
check("W2 remote CRLF output reads back as LF lines", _out == "utc x\ncs crew mode: CLAUDE\n", repr(_out))
# Langston GO r2 point 3: every case fakes the send, so the bridge command line itself is fenced here.
_B = "/opt/discord-bridges/venv/bin/python3 /opt/discord-bridges/discord-cc-bridge.py send"
check("W3 post command: sender PM watchdog, no --notify, body from stdin",
      _m.send_cmd(False) == _B + ' --sender "PM watchdog" --message "$(cat)"', _m.send_cmd(False))
check("W3b page command: --notify once, before --message", _m.send_cmd(True) == _B + ' --sender "PM watchdog" --notify --message "$(cat)"', _m.send_cmd(True))
# Langston GO point 4: the recount length is the point against the arm loop's 30 s reconnect, so fence the default.
check("W4 recount default is at least 30 s and is what the parser uses",
      _m.RECHECK_DEFAULT_S >= 30 and _m.parser().parse_args([]).recheck_wait == _m.RECHECK_DEFAULT_S,
      f"{_m.RECHECK_DEFAULT_S} {_m.parser().parse_args([]).recheck_wait}")

# ---- laptop: duty -------------------------------------------------------------------------------------------
f = Lap(); o = f.run()
check("L1 all fine: no action, PM alive", "pm=alive" in o and "|" not in o, o)
def legs(o):
    return o.split("] ", 1)[1] if "] " in o else o
f = Lap(lg="inactive", cs=["crew mode: CODEX", "on duty: OLD Codex, PM Codex"]); f.alive("CC-PM", None); f.run()
o = f.run(now=T0 + 1800)
check("L2 CODEX: PM leg and Langston leg skipped", "duty=CODEX" in o and "pm_duty=off" in o
      and " pm=" not in legs(o) and "langston" not in legs(o) and "|" not in o, o)
f = Lap(cs=["crew mode: CLAUDE", "on duty: OLD Claude, PM Codex"]); f.alive("CC-PM", None); f.run()
o = f.run(now=T0 + 1800)
check("L2b crew mode CLAUDE but PM Codex on duty: PM leg skipped (F2)", "pm_duty=off" in o and "pm-dead" not in o, o)
f = Lap(cs=CS_OK + ["open order 7 (claude to codex) started 2027-01-15T07:50:00Z",
                    "  outgoing not yet handed over: PM Claude", "  incoming confirmed: none"])
f.alive("CC-PM", None); f.run(); o = f.run(now=T0 + 1800)
check("L2c open order naming the PM: transition, PM leg skipped", "pm_duty=transition" in o and "pm-dead" not in o, o)
f = Lap(csstate="MISSING"); f.alive("CC-PM", None); f.run(); o = f.run(now=T0 + 1800)
check("L2d crew-switch state file missing: DUTY-UNKNOWN", "duty=DUTY-UNKNOWN" in o and "pm-dead" not in o, o)
for nm, kw in (("traceback", dict(cs=["Traceback (most recent call last):", "crew mode: CLAUDE"])),
               ("non-zero", dict(csrc=1)), ("no duty line", dict(cs=["on duty: PM Claude"]))):
    f = Lap(**kw); f.alive("CC-PM", None); f.run(); o = f.run(now=T0 + 1800)
    check(f"L3 DUTY-UNKNOWN ({nm}): no PM leg, never DEAD", "duty=DUTY-UNKNOWN" in o and "pm-dead" not in o, o)
f = Lap(cs=["crew mode: CLAUDE-ish", "on duty: PM Claude"]); o = f.run()
check("L3b duty matched on the whole line, not a substring", "duty=DUTY-UNKNOWN" in o, o)

# ---- laptop: stop flag -------------------------------------------------------------------------------------
f = Lap(lg="inactive", age=99999); f.flag(3600); f.alive("CC-PM", None); f.run(); o = f.run(now=T0 + 1800)
check("L4 flag fresh: PM, Langston, inbox legs skipped", "flag=fresh" in o and "|" not in o, o)
check("L4a raw readings still logged with the legs skipped (condition 4)", "raw[cc=active lg=inactive age=99999" in o
      and "pm=absent/Nones" in o, o)
f = Lap(cc="failed"); f.flag(3600); o = f.run()
check("L4b flag fresh: Discord bridge still checked", "PAGE-SENT cc-bridge-down" in o, o)
f = Lap(); f.flag(9 * 86400); f.alive("CC-PM", None); f.run(); o = f.run(now=T0 + 1800)
check("L4c flag stale (9 days): ignored, PM leg runs", "flag=stale" in o and "PAGE-SENT pm-dead" in o, o)
f = Lap(); f.flag(9 * 86400); f.alive("CC-PM", None); f.run(ro=True); o = f.run(now=T0 + 1800, ro=True)
check("L4d stale flag is named in the page text", "WOULD-PAGE pm-dead" in o and "stop flag stale" in o, o)

# ---- laptop: CC-PM liveness and C-1 --------------------------------------------------------------------------
f = Lap(); f.alive("CC-PM", None); o1 = f.run(); o2 = f.run(now=T0 + 1800)
check("L5 absent once: no page", "pm-dead" not in o1 and "dead_streak=1" in o1, o1)
check("L5b absent twice: pages", "PAGE-SENT pm-dead" in o2, o2)
f = Lap(); f.alive("CC-PM", 2000); o1 = f.run(count="CC-PM=0,0"); f.alive("CC-PM", 3800, T0 + 1800)
o2 = f.run(now=T0 + 1800, count="CC-PM=0,0")
check("L6 stale + 0 after recheck, first run: DEAD but no page (C-1)", "pm=DEAD" in o1 and "|" not in o1, o1)
check("L6b stale + 0, second run: pages", "PAGE-SENT pm-dead" in o2, o2)
f = Lap(); f.alive("CC-PM", 2000); o = f.run(count="CC-PM=0,1")
check("L7 0 then 1 on recheck: STUCK, not DEAD", "pm=STUCK(1)" in o and "pm-dead" not in o, o)
f = Lap(); f.alive("CC-PM", 2000); o1 = f.run(count="CC-PM=1")
f.alive("CC-PM", 2000 + 3 * 3600, T0 + 3 * 3600); o2 = f.run(now=T0 + 3 * 3600, count="CC-PM=1")
f.alive("CC-PM", 2000 + 6 * 3600, T0 + 6 * 3600); o3 = f.run(now=T0 + 6 * 3600, count="CC-PM=1")
check("L8 STUCK: one post to PM, no page", "POST-SENT pm-stuck" in o1, o1)
check("L8b STUCK 3 h later: nothing new", "|" not in o2, o2)
check("L8c STUCK 6 h later: pages Kyle", "PAGE-SENT pm-stuck" in o3, o3)
f = Lap(); f.alive("CC-PM", 2000); f.run(count="CC-PM=unknown"); o = f.run(now=T0 + 1800, count="CC-PM=unknown")
check("L9 census failed: never DEAD, streak reset", "CENSUS-FAILED" in o and "dead_streak=0" in o and "|" not in o, o)
f = Lap(); f.alive("CC-A", None); f.alive("CC-B", 5000); o = f.run(count="CC-PM=1;CC-B=0,0")
check("L10 builders: report-only lines, never a page", "CC-A=absent" in o and "CC-B=DEAD" in o and "|" not in o, o)
import time as _t
f = Lap()
for _al in ("CC-A", "CC-B", "CC-C", "CC-INFRA"):
    f.alive(_al, 5000)
_s = _t.monotonic(); o = f.run(count="CC-PM=1;CC-A=0,1;CC-B=0,1;CC-C=0,1;CC-INFRA=0,1", wait="3"); _el = _t.monotonic() - _s
check("L11 stale builders never pay the recount (Langston GO point 1)", _el < 2.5 and o.count("=DEAD") == 4, f"{_el:.1f}s {o}")

# ---- laptop: bridge, inbox, receipt, dedupe, recovery, unreachable, report-only -------------------------------
f = Lap(cc="inactive"); o = f.run()
check("L11 Discord bridge down: pages", "PAGE-SENT cc-bridge-down" in o, o)
f = Lap(age=7200); o = f.run()
check("L12 wedged inbox (7200 s): pages", "PAGE-SENT inbox-stale" in o, o)
f = Lap(lg="inactive"); o = f.run()
check("L13 Langston bridge down outside a stop: pages", "PAGE-SENT langston-bridge-down" in o, o)
f = Lap(cc="inactive"); o = f.run(send="send FAILED")
check("L14 no 'sent id=': PAGE-UNSENT + toast", "PAGE-UNSENT cc-bridge-down" in o and "TOAST shown cc-bridge-down" in o, o)
f = Lap(cc="inactive"); f.run(); f.fresh(T0 + 1800); o2 = f.run(now=T0 + 1800)
f.fresh(T0 + 6 * 3600); o3 = f.run(now=T0 + 6 * 3600)
check("L15 dedupe: same condition 30 min later, nothing", "|" not in o2, o2)
check("L15b repeat at 6 h", "PAGE-SENT cc-bridge-down" in o3, o3)
g = Lap(cc="inactive"); g.run(ro=True); g.fresh(T0 + 6 * 3600); og = g.run(now=T0 + 6 * 3600, ro=True)
check("L15c the repeat names when it started", "(since 2027-01-15T08:00:00Z)" in og, og)
f.remote(); f.fresh(T0 + 7 * 3600); o4 = f.run(now=T0 + 7 * 3600)
check("L16 recovered line once", "RECOVER-SENT cc-bridge-down" in o4, o4)
f = Lap(cc="inactive"); f.run(); f.remote(reach=False); o = f.run(now=T0 + 1800)
check("L17 unreachable: toast, and no false recovery of an unchecked leg",
      "helsinki-unreachable" in o and "TOAST shown" in o and "cc-bridge-down" not in o, o)
f = Lap(reach=False); o = f.run(ro=True)
check("L17b unreachable report-only: WOULD-TOAST, nothing shown", "WOULD-TOAST helsinki-unreachable" in o and "TOAST shown" not in o, o)
f = Lap(cc="inactive"); o = f.run(send="FAIL", ro=True)
check("L18 report-only: WOULD-PAGE, no send attempted", "WOULD-PAGE cc-bridge-down PM Claude — PM watchdog:" in o
      and "SENT" not in o and "UNSENT" not in o, o)
check("L18b report-only keeps its own state file", os.path.exists(os.path.join(f.state, "state-report-only.json"))
      and not os.path.exists(os.path.join(f.state, "state.json")))
f = Lap(cc="inactive"); o = f.run(send="FAIL", ro=True)
check("L19 every body opens 'PM Claude —' and names no other session",
      all(w not in o.split("WOULD-PAGE", 1)[1] for w in ("OLD Claude", "NEW Claude", "ANALYST", "Infra Claude")), o)


# ---- Helsinki age watch --------------------------------------------------------------------------------------
class Hel:
    def __init__(self):
        self.d = tempfile.mkdtemp(prefix="pmdca-")
        self.log = os.path.join(self.d, "pm-down-check.log")
        self.sd = os.path.join(self.d, "state")
        self.own = os.path.join(self.d, "own.log")

    def write(self, age_s, now=T0, extra=""):
        from datetime import datetime, timezone
        s = datetime.fromtimestamp(now - age_s, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        with open(self.log, "a", encoding="utf-8") as f:
            f.write(f"{s} mode=report-only duty=CLAUDE{extra}\n")

    def flag(self, age_s, now=T0):
        from datetime import datetime, timezone
        os.makedirs(self.sd, exist_ok=True)
        s = datetime.fromtimestamp(now - age_s, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        with open(os.path.join(self.sd, "stopped"), "w") as f:
            f.write(f"{s} 85%\n")

    def run(self, now=T0, send="sent id=7", ro=False):
        cmd = [sys.executable, A.helsinki, "--log", self.log, "--state-dir", self.sd, "--own-log", self.own,
               "--now", str(now), "--fake-send", send] + (["--report-only"] if ro else [])
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
        if p.returncode:
            return "STDERR:" + p.stderr.strip()
        with open(self.own, encoding="utf-8") as f:
            return f.read().strip().splitlines()[-1]


h = Hel(); o1 = h.run(); o2 = h.run(now=T0 + 91 * 60)
check("H1 log absent at install: no page", "no-record" in o1 and "PAGE" not in o1, o1)
check("H1b still absent 91 min after first seen: pages", "PAGE-SENT" in o2 and "STALE/no-record" in o2, o2)
h = Hel(); open(h.log, "w").close(); h.run(); o = h.run(now=T0 + 91 * 60)
check("H2 empty log (rotation): counted from first seen, pages at 91 min", "PAGE-SENT" in o, o)
h = Hel(); h.write(600); o = h.run()
check("H3 fresh log: nothing", "fresh" in o and "PAGE" not in o, o)
h = Hel(); h.write(600); h.write(0, extra=" trailing")
with open(h.log, "a") as fh:
    fh.write("garbage line with no stamp\n")
o = h.run()
check("H3b reads the last STAMPED line, not mtime", "fresh age=0s" in o, o)
h = Hel(); h.write(95 * 60); o1 = h.run(); o2 = h.run(now=T0 + 900); o3 = h.run(now=T0 + 6 * 3600)
check("H4 over 90 min: pages", "PAGE-SENT" in o1, o1)
check("H4b 15 min later: no repeat", "PAGE" not in o2 and "(paged)" in o2, o2)
check("H4c repeat at 6 h", "PAGE-SENT" in o3, o3)
h.write(0, now=T0 + 7 * 3600); o4 = h.run(now=T0 + 7 * 3600)
check("H5 recovered line", "RECOVER-SENT" in o4, o4)
h = Hel(); h.write(95 * 60); h.flag(3600); o = h.run()
check("H6 stop flag fresh: suppressed", "SUPPRESSED" in o and "PAGE" not in o, o)
h = Hel(); h.write(95 * 60); h.flag(9 * 86400); o = h.run()
check("H7 stop flag 9 days old: ignored", "PAGE-SENT" in o and "flag=stale" in o, o)
h = Hel(); h.write(95 * 60); h.flag(9 * 86400); o = h.run(ro=True)
check("H7b stale flag is named in the page text", "WOULD-PAGE" in o and "stop flag stale" in o, o)
h = Hel(); h.write(95 * 60); o1 = h.run(send="FAIL"); o2 = h.run(now=T0 + 900)
check("H8 unsent: PAGE-UNSENT, retried next run", "PAGE-UNSENT" in o1 and "PAGE-SENT" in o2, o1 + " / " + o2)
h = Hel(); h.write(95 * 60); o = h.run(send="FAIL", ro=True)
check("H9 report-only: WOULD-PAGE, no send", "WOULD-PAGE PM Claude — PM watchdog:" in o and "UNSENT" not in o, o)

f = Lap(); f.alive("CC-PM", None); f.alive("CC-A", None); f.alive("CC-B", 5000); f.run(count="CC-PM=1;CC-B=0,0", ro=True)
o = f.run(now=T0 + 1800, count="CC-PM=1;CC-B=0,0", ro=True)
body = o.split("WOULD-PAGE", 1)[1] if "WOULD-PAGE" in o else ""
check("L20 builders DEAD + PM page: the body names no builder (F3)", "pm-dead" in body
      and not any(w in body for w in ("OLD", "NEW", "ANALYST", "Infra", "CC-A", "CC-B", "CC-C")), o)
f = Lap(); f.alive("CC-PM", None); o = f.run(ro=True)
f2 = subprocess.run([sys.executable, A.laptop, "--state-dir", f.state, "--wake-dir", f.wake, "--now", str(T0 + 1800),
                     "--fake-remote", os.path.join(f.d, "remote.json"), "--fake-count", "CC-PM=1", "--recheck-wait",
                     "0", "--report-only", "--tag", "control"], capture_output=True, text=True, encoding="utf-8").stdout
check("L21 seeded positive control: tagged run produces a WOULD-PAGE", "tag=control" in f2 and "WOULD-PAGE pm-dead" in f2, f2)
import importlib.machinery
_hl = importlib.machinery.SourceFileLoader("pmdca", A.helsinki); _hs = importlib.util.spec_from_loader("pmdca", _hl)
_h = importlib.util.module_from_spec(_hs); _hl.exec_module(_h)
_HB = ["/opt/discord-bridges/venv/bin/python3", "/opt/discord-bridges/discord-cc-bridge.py", "send"]
check("H9 Helsinki page command: argv, --notify, text as one argument",
      _h.send_cmd("page", 'a "b" $(c)') == _HB + ["--sender", "PM watchdog", "--notify", "--message", 'a "b" $(c)'], _h.send_cmd("page", "x"))
check("H9b Helsinki non-page command: no --notify", _h.send_cmd("post", "x") == _HB + ["--sender", "PM watchdog", "--message", "x"], _h.send_cmd("post", "x"))

print(f"{'ALL PASS' if not FAILS else str(len(FAILS)) + ' FAIL'}")
sys.exit(1 if FAILS else 0)
