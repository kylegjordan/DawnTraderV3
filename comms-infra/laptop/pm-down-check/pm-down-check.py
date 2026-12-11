r"""pm-down-check.py - page Kyle when PM Claude is down, independently of PM (T18, Langston r2 PROCEED 1580737679979712573).

PM's own hourly check cannot report PM's death. This runs from Windows Task Scheduler every 30 min while Kyle is
logged on (the ssh key lives in his user agent; the toast needs his desktop). It reads Helsinki in ONE ssh session,
reads the watcher liveness files on this laptop, decides, pages through the Discord bridge DIRECTLY (not cc-send:
cc-send falls through to the decommissioned Telegram path when comms-active.env is missing, #348), and appends one
run line to Helsinki's /var/log/pm-down-check.log. The Helsinki cron `pm-down-check-age` watches that line's stamp, so
a dead laptop pages from Helsinki and a dead PM pages from here.

Legs (which run depends on duty and the usage-stop flag):
  helsinki      reachable?                                    every run
  cc-bridge     discord-cc-bridge active                      every run
  inbox         inbox log age (computed ON THE SERVER)        not with a fresh stop flag
  langston      discord-langston-bridge active                crew mode CLAUDE, no fresh stop flag
  pm            CC-PM watcher liveness (heartbeat step 2b)    "PM Claude" in the on-duty list, no open order
                                                              naming the PM, crew-switch state file present,
                                                              no fresh stop flag
  builders      CC-A/B/C/INFRA liveness                        report-only lines, never a page
Duty is per session (Langston F2, 1580740643465203786): `crew-switch session "PM Codex" on` changes the on-duty list
and not the crew mode (crew-switch:288-305), so the PM leg asks whether "PM Claude" is on duty. An open order naming
the PM is a transition (PM leg skipped). A missing /var/lib/crew-switch/state.json makes load() print a plausible
Claude-shift answer (crew-switch:76-79), so the probe stats it and a missing file is DUTY-UNKNOWN.
Every run logs every leg's RAW reading, decided on or not (Langston condition 4); builder liveness stays in the log
and never in a posted body (F3: if address_list.py drifts, the wake filter falls back to name-anywhere).

C-1: the DEAD verdict (absent .alive, or stale + 0 running after the 40 s recheck) pages only on the SECOND
consecutive run. `.alive` is never deleted (cc-wake-filter.py:1109 is its only writer), so a closed PM shows as STALE,
and a compaction or re-arm gap can exceed 900 s on a working session.
STUCK (stale + 1 or more running): one post to PM without --notify per episode; still STUCK 6 h later pages Kyle.
Receipt: a post counts as sent only when stdout carries `sent id=` (the bridge exits 0 on a failed post). Otherwise a
Windows toast and a PAGE-UNSENT line. Fences: the sender is never a session display name, every post opens
`PM Claude —`, and no body may contain `@crew` or `ALL SESSIONS` (address_list.py CREW_ALL_RE wakes everyone).

--report-only: everything except outbound. Pages, posts, recoveries and toasts become WOULD-* lines. Its dedupe
state is a separate file, so the sending version starts clean. The Helsinki run line is still written ((b) needs it).

Seams for the self-test: --state-dir --wake-dir --now --fake-remote --fake-count --fake-send --recheck-wait --no-helsinki-log
Stdlib only. Exit 0 unless the script itself failed.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timezone

HELSINKI = "root@204.168.141.77"
BRIDGE = "/opt/discord-bridges/venv/bin/python3 /opt/discord-bridges/discord-cc-bridge.py send"
SENDER = "PM watchdog"                       # never a display name in ALIAS_NAME (address_list.py:68-70)
OPEN = "PM Claude — "                         # opening-list rule: wakes CC-PM only
FORBIDDEN = re.compile(r"@crew|ALL SESSIONS", re.I)
ALIVE_STALE_S = 900                           # heartbeat step 2b
INBOX_STALE_S = 3600                          # heartbeat step 1
REPEAT_S = 6 * 3600                           # one page per condition, repeated every 6 h
FLAG_MAX_S = 8 * 86400                        # a stop flag older than 8 days is ignored
RECHECK_DEFAULT_S = 40                         # C-1: must exceed the arm loop's 30 s reconnect sleep
BUILDERS = ("CC-A", "CC-B", "CC-C", "CC-INFRA")
NO_WINDOW = 0x08000000 if os.name == "nt" else 0
HOME = os.path.expanduser("~")

REMOTE_PROBE = r"""set +e
echo "utc $(date -u +%FT%TZ)"
echo "cc $(systemctl is-active discord-cc-bridge.service)"
echo "lg $(systemctl is-active discord-langston-bridge.service)"
echo "age $(( $(date +%s) - $(stat -c %Y /var/log/cc-discord-inbox.jsonl) ))"
crew-switch status 2>&1 | sed 's/^/cs /'
echo "csrc ${PIPESTATUS[0]}"
echo "csstate $(stat -c %Y /var/lib/crew-switch/state.json 2>&1 || echo MISSING)"
"""


def utc(ts):
    return datetime.fromtimestamp(ts, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def run(cmd, inp=None, timeout=60):
    # Bytes on the wire, never text mode: on Windows a text-mode stdin pipe turns every "\n" into "\r\n", and
    # bash on Helsinki then rejects "set +e\r" and every probe line (first live run, 2026-12-11T01:09Z: DUTY-UNKNOWN).
    try:
        data = inp.encode("utf-8") if inp is not None else None
        p = subprocess.run(cmd, input=data, capture_output=True, timeout=timeout, creationflags=NO_WINDOW)
        dec = lambda b: (b or b"").decode("utf-8", errors="replace").replace("\r\n", "\n")  # noqa: E731
        return p.returncode, dec(p.stdout), dec(p.stderr)
    except Exception as e:  # noqa: BLE001 - every failure is reported, never raised
        return 255, "", f"{type(e).__name__}: {e}"


def ssh(remote_cmd, inp=None, timeout=60):
    return run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=15", HELSINKI, remote_cmd], inp, timeout)


def read_remote(a):
    """{'reach': bool, 'utc', 'cc', 'lg', 'age', 'duty', 'err'}"""
    if a.fake_remote:
        with open(a.fake_remote, encoding="utf-8") as f:
            r = json.load(f)
        r.update(parse_duty(r.pop("cs", None), r.pop("csrc", 0), r.pop("csstate", "1")))
        return r
    rc, out, err = ssh("bash -s", REMOTE_PROBE)
    if rc != 0 or not out.startswith("utc "):
        return {"reach": False, "err": (err or out).strip()[-200:]}
    r, cs, csrc, css = {"reach": True}, [], None, "MISSING"
    for line in out.splitlines():
        k, _, v = line.partition(" ")
        if k == "cs":
            cs.append(v)
        elif k == "csstate":
            css = v.strip()
        elif k == "csrc":
            csrc = int(v) if v.strip().isdigit() else 255
        elif k == "age":
            r["age"] = int(v) if v.strip().lstrip("-").isdigit() else None
        elif k in ("utc", "cc", "lg"):
            r[k] = v.strip()
    r.update(parse_duty(cs, csrc, css))
    return r


def parse_duty(cs_lines, csrc, csstate):
    """Whole-line matches only, never a substring. Returns {'duty': CLAUDE|CODEX|DUTY-UNKNOWN,
    'pm_duty': on|off|transition|unknown, 'orders': n}."""
    bad = {"duty": "DUTY-UNKNOWN", "pm_duty": "unknown", "orders": 0}
    if cs_lines is None or csrc != 0 or not str(csstate).isdigit() or any("Traceback" in l for l in cs_lines):
        return bad
    mode = next((m.group(1) for l in cs_lines for m in [re.fullmatch(r"crew mode: (CLAUDE|CODEX)", l.strip())] if m), None)
    duty_line = next((l.strip()[len("on duty:"):] for l in cs_lines if l.strip().startswith("on duty:")), None)
    if mode is None or duty_line is None:
        return bad
    on = {n.strip() for n in duty_line.split(",") if n.strip()}
    orders, names_pm, in_order = 0, False, False
    for l in cs_lines:
        if l.startswith("open order "):
            orders, in_order = orders + 1, True
            names_pm = names_pm or bool(re.search(r"\bPM (Claude|Codex)\b", l))
        elif in_order and l.startswith("  "):
            names_pm = names_pm or bool(re.search(r"\bPM (Claude|Codex)\b", l))
        else:
            in_order = False
    pm = "transition" if names_pm else ("on" if "PM Claude" in on else "off")
    return {"duty": mode, "pm_duty": pm, "orders": orders}


def count_readers(a, alias, attempt):
    if a.fake_count:
        seq = dict(x.split("=", 1) for x in a.fake_count.split(";")).get(alias, "unknown").split(",")
        return seq[min(attempt, len(seq) - 1)]
    py = os.path.join(os.path.dirname(sys.executable), "python.exe" if os.name == "nt" else "python3")
    rc, out, _ = run([py, os.path.join(HOME, ".claude", "cc-wake-filter.py"), alias, "--count"], timeout=60)
    v = out.strip().splitlines()[-1] if out.strip() else ""
    return v if rc == 0 and v.isdigit() else "unknown"


def liveness(a, alias, now, recheck=True):
    """Heartbeat step 2b, verdicts: alive | absent | DEAD | STUCK(n) | CENSUS-FAILED. absent and DEAD both feed C-1."""
    p = os.path.join(a.wake_dir, alias + ".json.alive")
    if not os.path.exists(p):
        return "absent", None
    age = int(now - os.path.getmtime(p))
    if age <= ALIVE_STALE_S:
        return "alive", age
    n = count_readers(a, alias, 0)
    if n == "0" and recheck:                   # PM only: builders never page (L20), so they never pay the wait
        if a.recheck_wait:
            time.sleep(a.recheck_wait)
        n = count_readers(a, alias, 1)        # the loop sleeps 30 s between reconnects: 0 once is not dead
    if n == "unknown":
        return "CENSUS-FAILED", age
    if n == "0":
        return "DEAD", age
    return f"STUCK({n})", age


def flag_state(path, now):
    """absent | fresh | stale. Age from the flag's own UTC stamp (first token), else its mtime."""
    if not os.path.exists(path):
        return "absent"
    ts = os.path.getmtime(path)
    try:
        with open(path, encoding="utf-8") as f:
            tok = (f.read().split() or [""])[0]
        ts = datetime.strptime(tok, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc).timestamp()
    except (OSError, ValueError):
        pass
    return "fresh" if now - ts <= FLAG_MAX_S else "stale"


def decide(remote, duty, flag, pm, builders, prior, now, pm_duty="on"):
    """Pure. Returns (actions, state, legs). action = (kind, key, text, notify); kind page|post|recover."""
    st = {"conds": dict(prior.get("conds", {})), "dead_streak": prior.get("dead_streak", 0)}
    since_txt = remote.get("utc") or utc(now)
    active, legs = {}, {}

    if not remote.get("reach"):
        legs["helsinki"] = "UNREACHABLE"
        active["helsinki-unreachable"] = ("page", "Helsinki is unreachable from the laptop, so the Discord bridge "
                                          "and PM's watcher cannot be checked")
    else:
        legs["helsinki"] = "ok"
        legs["cc-bridge"] = remote.get("cc")
        if remote.get("cc") != "active":
            active["cc-bridge-down"] = ("page", f"the Discord bridge is {remote.get('cc')}: no session can post or be woken")
        if flag != "fresh":
            age = remote.get("age")
            legs["inbox"] = age
            if age is None or age > INBOX_STALE_S:
                active["inbox-stale"] = ("page", f"the Discord inbox log has not been written for {age} s: "
                                         "the bridge may be running but wedged")
            if duty == "CLAUDE":
                legs["langston"] = remote.get("lg")
                if remote.get("lg") != "active":
                    active["langston-bridge-down"] = ("page", f"Langston's bridge is {remote.get('lg')} outside a usage stop")

    if pm_duty == "on" and flag != "fresh":
        v, age = pm
        legs["pm"] = v if age is None else f"{v}/{age}s"
        if v in ("absent", "DEAD"):
            st["dead_streak"] += 1
            if st["dead_streak"] >= 2:              # C-1: two consecutive runs, whatever produced the verdict
                active["pm-dead"] = ("page", "PM Claude's watcher is dead (two checks 30 min apart): "
                                     "it cannot be woken and is not managing the crew")
        else:
            st["dead_streak"] = 0
        if v.startswith("STUCK"):
            first = st["conds"].get("pm-stuck", {}).get("since_ts", now)
            if now - first >= REPEAT_S:
                active["pm-stuck"] = ("page", "PM Claude's watcher has been stuck (running but not saving) for 6 h")
            else:
                active["pm-stuck"] = ("post", "your watcher is running but not saving its position (STUCK): "
                                      "stop the old one and re-arm")
    else:
        st["dead_streak"] = 0
    for alias, (v, age) in builders.items():
        legs[alias] = v if age is None else f"{v}/{age}s"

    if flag == "stale":                           # r2 point 4: an old flag is ignored AND named in the page
        active = {k: (kd, f"{t} (stop flag stale, ignored)" if kd == "page" else t) for k, (kd, t) in active.items()}
    actions = []
    for key, (kind, text) in active.items():
        c = st["conds"].get(key)
        if c is None:
            st["conds"][key] = {"since": since_txt, "since_ts": now, "last": now, "kind": kind}
            actions.append((kind, key, text, kind == "page"))
        elif kind == "page" and (c.get("kind") != "page" or now - c["last"] >= REPEAT_S):
            c.update(last=now, kind="page")            # a STUCK post that turns into a page, or the 6 h repeat
            actions.append(("page", key, f"{text} (since {c['since']})", True))
    leg_of = {"helsinki-unreachable": "helsinki", "cc-bridge-down": "cc-bridge", "inbox-stale": "inbox",
              "langston-bridge-down": "langston", "pm-dead": "pm", "pm-stuck": "pm"}
    for key in [k for k in st["conds"] if k not in active and leg_of.get(k) in legs]:   # only a leg that ran recovers
        c = st["conds"].pop(key)
        actions.append(("recover", key, f"recovered: {key} (was down since {c['since']})", False))
    return actions, st, legs


def body(kind, text):
    tail = " Kyle: open the PM Claude chat." if kind == "page" else ""
    b = f"{OPEN}{SENDER}: {text}.{tail}"
    if FORBIDDEN.search(b):
        raise ValueError("fence: body would wake every session")
    return b


def send_cmd(notify):
    """The remote command line; the body arrives on stdin so no quoting of the text is ever needed."""
    return f'{BRIDGE} --sender "{SENDER}"{" --notify" if notify else ""} --message "$(cat)"'


def send(a, text, notify):
    """True only with `sent id=` on stdout. Returns (ok, note) where note carries stderr for the run line."""
    if a.fake_send is not None:
        out, err = (a.fake_send, "") if a.fake_send != "FAIL" else ("", "send FAILED: fake")
    else:
        _, out, err = ssh(send_cmd(notify), text)
    ok = "sent id=" in out
    return ok, (out.strip() if ok else ("stderr=" + (err or "none").strip().replace("\n", " ")[-160:]))


def toast(text):
    ps = ("[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]>$null;"
          "$t=[Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent("
          "[Windows.UI.Notifications.ToastTemplateType]::ToastText02);"
          "$x=$t.GetElementsByTagName('text');$x[0].AppendChild($t.CreateTextNode('DawnTrader PM watchdog'))>$null;"
          "$x[1].AppendChild($t.CreateTextNode($env:PMDC_MSG))>$null;"
          "[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier("
          "'{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe')"
          ".Show([Windows.UI.Notifications.ToastNotification]::new($t))")
    os.environ["PMDC_MSG"] = text
    rc, _, err = run(["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", ps], timeout=60)
    return rc == 0, err.strip()[-160:]


def parser():
    ap = argparse.ArgumentParser()
    ap.add_argument("--report-only", action="store_true")
    ap.add_argument("--state-dir", default=os.path.join(HOME, ".claude", "pm-down-check"))
    ap.add_argument("--wake-dir", default=os.path.join(HOME, ".claude", "cc-wake-state"))
    ap.add_argument("--now", type=float)
    ap.add_argument("--fake-remote")
    ap.add_argument("--fake-count")
    ap.add_argument("--fake-send")
    ap.add_argument("--recheck-wait", type=float, default=RECHECK_DEFAULT_S)
    ap.add_argument("--no-helsinki-log", action="store_true")
    ap.add_argument("--tag", help="label the run line, e.g. control for a seeded positive control")
    return ap


def main(argv=None):
    a = parser().parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")       # the body carries an em dash; a cp1252 pipe would mangle it
    now = a.now if a.now is not None else time.time()
    os.makedirs(a.state_dir, exist_ok=True)
    sfile = os.path.join(a.state_dir, "state-report-only.json" if a.report_only else "state.json")
    try:
        with open(sfile, encoding="utf-8") as f:
            prior = json.load(f)
    except (OSError, ValueError):
        prior = {}

    remote = read_remote(a)
    reach = remote.get("reach")
    duty = remote.get("duty", "DUTY-UNKNOWN") if reach else "DUTY-UNKNOWN"
    pm_duty = remote.get("pm_duty", "unknown") if reach else "unknown"
    flag = flag_state(os.path.join(a.wake_dir, "PM-STOPPED.flag"), now)
    pm = liveness(a, "CC-PM", now)                     # read every run; decided on only when PM is on duty
    builders = {b: liveness(a, b, now, recheck=False) for b in BUILDERS} if duty == "CLAUDE" else {}
    actions, st, legs = decide(remote, duty, flag, pm, builders, prior, now, pm_duty)

    out = []
    for kind, key, text, notify in actions:
        b = body(kind, text)
        if a.report_only:
            out.append(f"WOULD-{'PAGE' if kind == 'page' else 'POST' if kind == 'post' else 'RECOVER'} {key} {b}")
            if not remote.get("reach"):
                out.append(f"WOULD-TOAST {key}")
            continue
        ok, note = send(a, b, notify) if remote.get("reach") else (False, "helsinki unreachable")
        if ok:
            out.append(f"{kind.upper()}-SENT {key} {note}")
        else:
            out.append(f"PAGE-UNSENT {key} {note}")
            tok, terr = toast(b) if a.fake_send is None else (True, "")
            out.append(f"TOAST {'shown' if tok else 'FAILED ' + terr} {key}")

    mode = "report-only" if a.report_only else "send"
    raw = (f"raw[cc={remote.get('cc')} lg={remote.get('lg')} age={remote.get('age')} pm_duty={pm_duty} "
           f"orders={remote.get('orders')} pm={pm[0]}/{pm[1]}s] ") if reach else "raw[unreachable] "
    line = (f"mode={mode}{' tag=' + a.tag if a.tag else ''} duty={duty} flag={flag} dead_streak={st['dead_streak']} " + raw
            + " ".join(f"{k}={v}" for k, v in legs.items())
            + (f" err={remote['err']!r}" if remote.get("err") else "")
            + (" | " + " | ".join(out) if out else ""))
    with open(os.path.join(a.state_dir, "run.log"), "a", encoding="utf-8") as f:
        f.write(f"{utc(now)} {line}\n")
    with open(sfile, "w", encoding="utf-8") as f:
        json.dump(st, f)
    if remote.get("reach") and not a.no_helsinki_log and not a.fake_remote:
        rc, _, err = ssh('read -r L; echo "$(date -u +%FT%TZ) $L" >> /var/log/pm-down-check.log', line + "\n")
        if rc != 0:
            with open(os.path.join(a.state_dir, "run.log"), "a", encoding="utf-8") as f:
                f.write(f"{utc(now)} HELSINKI-LOG-FAILED rc={rc} {err.strip()[-160:]}\n")
    print(line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
