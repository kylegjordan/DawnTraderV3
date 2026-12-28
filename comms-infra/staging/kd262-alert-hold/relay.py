#!/usr/bin/env python3
"""KD-262 holiday alert hold: the per-tick local relay (Kyle 2026-12-23, PM 1585296880034914425).

WHY: on a US market holiday the xStock feed stops on a weekday, so a few alarm families fire
for days and re-surface louder, with nothing to act on (1-system-manual/pm/HOLIDAY_NOTE_2026-12.md).
Kyle asked for a temporary hold on DISCORD DELIVERY of those families only, with fixed on and
off times, the alarms still recorded, and no restart.

HOW: every alarm reaches Discord through ONE place, the 15-minute dispatcher's fire-due, whose
pushToDiscord() reads ALERTS_DISCORD_WEBHOOK_URL before the secrets file (scripts/system-alerts.ts).
The wrapper (run-fire-due.sh) starts this relay on 127.0.0.1 for the length of one tick and points
that variable at it. For each post the relay reads the alert id the dispatcher prints, looks the row
up in the alert file, and:
  - held family, inside its window  -> answers 503; nothing is posted. The dispatcher records the
    delivery as FAILED, so the row is never marked delivered and its re-surface clock does not
    advance (processResurface). The row itself is untouched in the alert file.
  - anything else                   -> forwards the body unchanged to the real webhook and returns
    Discord's answer (a 429 passes through, so the dispatcher's own retry still works).
  - id missing or not found          -> forwards. Every doubt resolves to DELIVER.
Every decision is appended to the decisions log. The webhook URL is read here, from the root-owned
secrets file, and is never written to a log, an argument or the environment.

r2 (Langston clear 1585329529793290323, riders 1 and 2):
  - Only POST /kd262/<token> is served; the token is random per tick and is written only to the
    0700 port file the wrapper reads. Anything else gets 404 and is neither forwarded nor logged.
  - The relay ends itself after REAP_S (default 900 s) even if the wrapper never kills it: the unit
    runs KillMode=process, so systemd would not reap an orphan.
  - TRIP: a tick that runs past TRIP_AFTER_S (default 300 s) means held re-surfaces may be slowing the
    dispatcher, which would queue real alarms behind them. From that moment the relay forwards
    everything and writes the TRIP file; while the TRIP file exists --active-now reports no window,
    so the hold stays OFF for the rest of the holiday. Removing the file is a reviewed act.
"""
import datetime
import http.server
import json
import os
import re
import secrets
import signal
import sys
import time
import urllib.error
import urllib.request

CONFIG = os.environ.get("KD262_CONFIG", "/etc/dawntrader/kd262-alert-hold.json")
ALERTS = os.environ.get("KD262_ALERTS_FILE", "/var/log/dawntrader/system-alerts.jsonl")
WEBHOOK_FILE = os.environ.get("KD262_WEBHOOK_FILE", "/etc/langston/discord-alerts-webhook.env")
DECISIONS = os.environ.get("KD262_DECISIONS", "/var/log/dawntrader/kd262-alert-hold-decisions.jsonl")
TRIP = os.environ.get("KD262_TRIP", "/var/log/dawntrader/kd262-alert-hold.tripped")
TRIP_AFTER_S = float(os.environ.get("KD262_TRIP_AFTER_S", "300"))
REAP_S = int(os.environ.get("KD262_REAP_S", "900"))
# Hard expiry, independent of the config: past this instant no window is ever active, so the
# hold ends itself even if the config is edited or the removal step is missed.
HARD_EXPIRY = "2027-01-05T00:00:00Z"
ID_RE = re.compile(r"_Alert ID:_ `([0-9a-fA-F-]{36})`")
KINDS = ("prefix", "exact", "prefix_meta")


def parse_ts(s):
    if not isinstance(s, str) or not s.endswith("Z"):
        raise ValueError(f"timestamp must be UTC ISO ending in Z: {s!r}")
    return datetime.datetime.fromisoformat(s[:-1] + "+00:00")


def now_utc():
    override = os.environ.get("KD262_NOW")  # self-test only; the unit never sets it
    return parse_ts(override) if override else datetime.datetime.now(datetime.timezone.utc)


def load_windows():
    """Return the validated windows, or raise. Any defect raises, and the caller fails open."""
    with open(CONFIG, encoding="utf-8") as f:
        cfg = json.load(f)
    expiry = parse_ts(HARD_EXPIRY)
    out = []
    for w in cfg["windows"]:
        on, off = parse_ts(w["on"]), parse_ts(w["off"])
        if not on < off <= expiry:
            raise ValueError(f"window {w.get('name')!r}: need on < off <= {HARD_EXPIRY}")
        fams = w["families"]
        if not fams:
            raise ValueError(f"window {w.get('name')!r}: no families")
        for fam in fams:
            if fam.get("kind") not in KINDS or not fam.get("value"):
                raise ValueError(f"window {w.get('name')!r}: bad family {fam!r}")
            if fam["kind"] == "prefix_meta" and not (fam.get("meta_key") and fam.get("meta_value")):
                raise ValueError(f"window {w.get('name')!r}: prefix_meta needs meta_key and meta_value")
        out.append({"name": str(w["name"]), "on": on, "off": off, "families": fams})
    return out


def active_windows(windows, at):
    # No separate expiry test here: load_windows() refuses any window whose off is past HARD_EXPIRY,
    # so past that instant no window can be active (a second check measured unreachable by mutation).
    return [w for w in windows if w["on"] <= at < w["off"]]


def family_matches(fam, row):
    key = row.get("dedupe_key") or ""
    if fam["kind"] == "exact":
        return key == fam["value"]
    if not key.startswith(fam["value"]):
        return False
    if fam["kind"] == "prefix":
        return True
    meta = row.get("metadata") or {}
    return meta.get(fam["meta_key"]) == fam["meta_value"]


def load_rows():
    rows = {}
    with open(ALERTS, encoding="utf-8") as f:
        for line in f:
            try:
                d = json.loads(line)
            except ValueError:
                continue
            if isinstance(d, dict) and d.get("id"):
                merged = rows.get(d["id"], {})
                merged.update(d)
                rows[d["id"]] = merged
    return rows


def webhook_url():
    with open(WEBHOOK_FILE, encoding="utf-8") as f:
        for line in f:
            if "ALERTS_WEBHOOK_URL=" in line:
                return line.split("=", 1)[1].strip()
    raise RuntimeError("no ALERTS_WEBHOOK_URL line in the secrets file")


def record(entry):
    """Never raises (Langston r1.1 item 1): a log fault after a real delivery must not turn that
    delivery into a reported failure, or the dispatcher would re-post the alert every tick."""
    try:
        entry["ts"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
        with open(DECISIONS, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, sort_keys=True) + "\n")
    except Exception as e:
        print(f"[kd262-relay] decisions log write failed: {type(e).__name__}", file=sys.stderr)


class State:
    windows = []
    rows = {}
    token = ""
    started = 0.0


def trip(reason):
    """Turn the hold off for the rest of the holiday. A file-system fault (OSError) does not raise:
    a trip that cannot be written still forwards this post, and the wrapper also writes the file
    when it sees a long tick. (The only other reachable raise is a malformed KD262_NOW, which is
    a self-test override, and it fails closed.)"""
    try:
        if not os.path.exists(TRIP):
            with open(TRIP, "w", encoding="utf-8") as f:
                f.write(json.dumps({"tripped_at": now_utc().strftime("%Y-%m-%dT%H:%M:%SZ"), "reason": reason}) + "\n")
    except OSError as e:
        print(f"[kd262-relay] could not write the trip file: {e!r}", file=sys.stderr)


def decide(content, at):
    """Return (decision, alert_id, dedupe_key, window_name). Decisions: held | forwarded | unidentified."""
    m = ID_RE.search(content or "")
    if not m:
        return "unidentified", None, None, None
    aid = m.group(1)
    row = State.rows.get(aid)
    if row is None:  # created after this relay started; read the file once more
        State.rows = load_rows()
        row = State.rows.get(aid)
    if row is None:
        return "unidentified", aid, None, None
    for w in active_windows(State.windows, at):
        if any(family_matches(fam, row) for fam in w["families"]):
            return "held", aid, row.get("dedupe_key"), w["name"]
    return "forwarded", aid, row.get("dedupe_key"), None


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):  # no access log: the decisions log is the record
        pass

    def _reply(self, status, body, ctype="application/json"):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        if not State.token or self.path != "/kd262/" + State.token:
            return self._reply(404, b'{"kd262":"not-found"}')
        try:
            content = json.loads(raw.decode("utf-8")).get("content", "")
        except (ValueError, AttributeError):
            content = ""
        try:
            decision, aid, key, wname = decide(content, now_utc())
        except Exception as e:  # any fault in the decision path delivers
            decision, aid, key, wname = "unidentified", None, None, None
            print(f"[kd262-relay] decision fault, forwarding: {e!r}", file=sys.stderr)
        resurface = "RE-SURFACE #" in (content or "")[:200]
        tripped = False
        if decision == "held" and time.monotonic() - State.started > TRIP_AFTER_S:
            trip(f"tick ran past {TRIP_AFTER_S:g} s")
            decision, tripped = "forwarded", True
        if decision == "held":
            record({"decision": "held", "alert_id": aid, "dedupe_key": key, "window": wname, "resurface": resurface})
            return self._reply(503, b'{"kd262":"held"}')
        try:
            req = urllib.request.Request(webhook_url(), data=raw, method="POST", headers={
                "Content-Type": "application/json", "User-Agent": "DawnTrader-kd262-relay/1"})
            with urllib.request.urlopen(req, timeout=15) as r:
                status, body, ctype = r.status, r.read(), r.headers.get("Content-Type", "application/json")
        except urllib.error.HTTPError as e:
            status, body, ctype = e.code, e.read(), e.headers.get("Content-Type", "application/json")
        except Exception as e:
            print(f"[kd262-relay] upstream error: {type(e).__name__}", file=sys.stderr)
            status, body, ctype = 502, b'{"kd262":"upstream-error"}', "application/json"
        record({"decision": decision, "alert_id": aid, "dedupe_key": key, "upstream_status": status, "resurface": resurface, "tripped": tripped})
        self._reply(status, body, ctype)


def main(argv):
    if argv[1:] == ["--active-now"]:
        # Prints the active window names, comma-separated, or nothing. Any config fault prints
        # nothing (stderr says why), and the wrapper then runs the dispatcher unchanged.
        if os.path.exists(TRIP):
            print(f"[kd262-relay] trip file present ({TRIP}): no hold", file=sys.stderr)
            return 0
        try:
            names = [w["name"] for w in active_windows(load_windows(), now_utc())]
        except Exception as e:
            print(f"[kd262-relay] config unusable, no hold: {e!r}", file=sys.stderr)
            return 0
        print(",".join(names))
        return 0
    if len(argv) == 3 and argv[1] == "--serve":
        signal.alarm(REAP_S)  # default SIGALRM action ends the process: the orphan reaper
        State.started = time.monotonic()
        State.token = secrets.token_hex(16)
        State.windows = load_windows()
        State.rows = load_rows()
        webhook_url()  # refuse to start without a forward target
        srv = http.server.HTTPServer(("127.0.0.1", 0), Handler)
        tmp = argv[2] + ".part"
        with open(tmp, "w", encoding="utf-8") as f:
            f.write(f"{srv.server_address[1]} {State.token}")
        os.replace(tmp, argv[2])
        srv.serve_forever()
        return 0
    print("usage: relay.py --active-now | --serve <port-file>", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
