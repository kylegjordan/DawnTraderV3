#!/usr/bin/env python3
"""KD-262 alert hold self-test. Runs the real relay.py and run-fire-due.sh against a fixture alert file,
a fixture config and a local sink standing in for Discord. Nothing reaches the real webhook or alert file.
Usage: python3 -I selftest.py <dir holding relay.py, run-fire-due.sh, kd262-alert-hold.json>. Exit 0 = all pass."""
import http.server, json, os, shutil, subprocess, sys, tempfile, threading, time, urllib.request, urllib.error

LIB = os.path.abspath(sys.argv[1])
FAILS = []
def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond: FAILS.append(name)

SINK = []
class Sink(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        SINK.append(self.rfile.read(int(self.headers.get("Content-Length") or 0)))
        self.send_response(204); self.end_headers()
sink = http.server.HTTPServer(("127.0.0.1", 0), Sink)
threading.Thread(target=sink.serve_forever, daemon=True).start()

tmp = tempfile.mkdtemp(prefix="kd262-selftest-")
ROWS = {
    "11111111-1111-1111-1111-111111111111": {"dedupe_key": "no-trigger-vts-AAPLx-t1"},
    "22222222-2222-2222-2222-222222222222": {"dedupe_key": "price-skip-paper-xstock_spot|TSLAx/USD"},
    "33333333-3333-3333-3333-333333333333": {"dedupe_key": "price-skip-paper-crypto|BTC/USD"},
    "44444444-4444-4444-4444-444444444444": {"dedupe_key": "xstock-equity-feed-stall"},
    "55555555-5555-5555-5555-555555555555": {"dedupe_key": "vts-unpriced-close-t9", "metadata": {"assetClass": "xstock_spot"}},
    "66666666-6666-6666-6666-666666666666": {"dedupe_key": "vts-unpriced-close-t8", "metadata": {"assetClass": "crypto_spot"}},
    "77777777-7777-7777-7777-777777777777": {"dedupe_key": "kill-switch-tripped"},
    "88888888-8888-8888-8888-888888888888": {"dedupe_key": "xstock-equity-feed-stall-config"},
}
alerts = os.path.join(tmp, "alerts.jsonl")
with open(alerts, "w") as f:
    for i, (aid, r) in enumerate(ROWS.items()):
        f.write(json.dumps({"id": aid, "state": "scheduled", **r}) + "\n")
    f.write(json.dumps({"id": "77777777-7777-7777-7777-777777777777", "state": "active"}) + "\n")  # merge keeps the key
hook = os.path.join(tmp, "hook.env")
open(hook, "w").write(f"ALERTS_WEBHOOK_URL=http://127.0.0.1:{sink.server_address[1]}/sink\n")
decisions = os.path.join(tmp, "decisions.jsonl")
TRIPF = os.path.join(tmp, "tripped")

def env(now, config=os.path.join(LIB, "kd262-alert-hold.json")):
    e = dict(os.environ, KD262_CONFIG=config, KD262_ALERTS_FILE=alerts, KD262_WEBHOOK_FILE=hook,
             KD262_DECISIONS=decisions, KD262_NOW=now, KD262_LIB=LIB, KD262_TRIP=TRIPF)
    e.pop("ALERTS_DISCORD_WEBHOOK_URL", None)
    return e

def body(aid, resurface=False):
    title = ("⏰ RE-SURFACE #1 — STILL UNRESOLVED: " if resurface else "") + "t"
    return json.dumps({"content": f"🚨 **SYSTEM ALERT — WARNING**\n**{title}**\nb\n_Category:_ breakage  ·  _Alert ID:_ `{aid}`"}).encode()

def post(port, data, path=None):
    port, token = port
    req = urllib.request.Request(f"http://127.0.0.1:{port}" + (path if path is not None else f"/kd262/{token}"), data=data, method="POST", headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status
    except urllib.error.HTTPError as e: return e.code
    except Exception as e: return "error:" + type(e).__name__

def serve(now, config=None, **extra):
    pf = os.path.join(tmp, f"port-{time.time_ns()}")
    e = env(now, config) if config else env(now)
    e.update(extra)
    p = subprocess.Popen([sys.executable, "-I", os.path.join(LIB, "relay.py"), "--serve", pf], env=e)
    for _ in range(100):
        if os.path.exists(pf) and open(pf).read().strip(): break
        time.sleep(0.05)
    port, token = open(pf).read().split()
    return p, (int(port), token)

def active(now, config=None):
    return subprocess.run([sys.executable, "-I", os.path.join(LIB, "relay.py"), "--active-now"], env=env(now, config) if config else env(now),
                          capture_output=True, text=True).stdout.strip()

# 1. window activity from the shipped config
check("active-now before Christmas on is empty (17:30Z is still the regular session)", active("2026-12-24T17:59:59Z") == "")
check("active-now at Christmas on (18:00Z) names both Christmas windows", active("2026-12-24T18:00:00Z") == "christmas-feed,christmas-vts")
check("feed window still on at Mon 01:44:59Z", active("2026-12-28T01:44:59Z") == "christmas-feed,christmas-vts")
check("feed window ends at Mon 01:45Z (reopen 01:15Z + 30), VTS window still on", active("2026-12-28T01:45:00Z") == "christmas-vts")
check("between holidays nothing is active", active("2026-12-29T12:00:00Z") == "")
check("New Year: only the VTS window at Dec 31 21:00Z", active("2026-12-31T21:00:00Z") == "newyear-vts")
check("New Year: the feed window joins at Jan 1 01:00Z", active("2027-01-01T01:00:00Z") == "newyear-feed,newyear-vts")
check("New Year: a minute before, the feed window is still off", active("2027-01-01T00:59:59Z") == "newyear-vts")
check("after the last off nothing is active", active("2027-01-04T15:30:00Z") == "")
bad = os.path.join(tmp, "bad.json"); open(bad, "w").write('{"windows":[{"name":"x","on":"2027-01-01T00:00:00Z","off":"2027-02-01T00:00:00Z","families":[{"kind":"prefix","value":"a"}]}]}')
check("a window past the hard expiry makes the config unusable (no hold)", active("2027-01-02T00:00:00Z", bad) == "")
open(bad, "w").write("{not json")
check("an unreadable config means no hold", active("2026-12-25T12:00:00Z", bad) == "")

# 2. relay decisions inside the Christmas windows (Dec 26 12:00Z: both on)
p, port = serve("2026-12-26T12:00:00Z")
try:
    n0 = len(SINK)
    check("a post without the tick token -> 404", post(port, body("33333333-3333-3333-3333-333333333333"), "/kd262") == 404)
    check("a post with a wrong token -> 404", post(port, body("33333333-3333-3333-3333-333333333333"), "/kd262/" + "0" * 32) == 404)
    check("nothing un-tokened reached the sink", len(SINK) == n0)
    check("held: VTS no-decision row -> 503", post(port, body("11111111-1111-1111-1111-111111111111")) == 503)
    check("held: xStock paper price-skip -> 503", post(port, body("22222222-2222-2222-2222-222222222222")) == 503)
    check("held: feed stall -> 503", post(port, body("44444444-4444-4444-4444-444444444444")) == 503)
    check("held: xStock VTS unpriced close -> 503", post(port, body("55555555-5555-5555-5555-555555555555")) == 503)
    check("held: a RE-SURFACE of a held row -> 503", post(port, body("11111111-1111-1111-1111-111111111111", True)) == 503)
    check("nothing held reached the sink", len(SINK) == n0)
    raw = body("33333333-3333-3333-3333-333333333333")
    check("forwarded: CRYPTO price-skip (the control) -> 204", post(port, raw) == 204)
    check("forwarded body is byte-identical", SINK[-1] == raw)
    check("forwarded: crypto VTS unpriced close -> 204", post(port, body("66666666-6666-6666-6666-666666666666")) == 204)
    check("forwarded: kill switch -> 204", post(port, body("77777777-7777-7777-7777-777777777777")) == 204)
    check("forwarded: a key that only STARTS like the exact feed-stall key -> 204", post(port, body("88888888-8888-8888-8888-888888888888")) == 204)
    check("forwarded: no alert id in the text -> 204", post(port, json.dumps({"content": "no id here"}).encode()) == 204)
    check("forwarded: unknown id -> 204", post(port, body("99999999-9999-9999-9999-999999999999")) == 204)
    with open(alerts, "a") as f:
        f.write(json.dumps({"id": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "dedupe_key": "no-trigger-vts-NEW-t2"}) + "\n")
    check("held: a row written after the relay started (re-read on miss)", post(port, body("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")) == 503)
finally:
    p.kill(); p.wait()
recs = [json.loads(l) for l in open(decisions)]
check("every decision was recorded (6 held + 6 forwarded/unidentified; the 404s are not)", len(recs) == 12 and sum(r["decision"] == "held" for r in recs) == 6)
check("the re-surface was recorded as one", any(r.get("resurface") and r["decision"] == "held" for r in recs))
check("the webhook URL never appears in the decisions log", "sink" not in open(decisions).read())

# 3. after the feed window ends, the feed families deliver while the VTS family is still held
p, port = serve("2026-12-28T02:00:00Z")  # after the 01:45Z feed off
try:
    check("Mon 02:00Z: feed stall delivers", post(port, body("44444444-4444-4444-4444-444444444444")) == 204)
    check("Mon 02:00Z: xStock price-skip delivers", post(port, body("22222222-2222-2222-2222-222222222222")) == 204)
    check("Mon 02:00Z: VTS row still held", post(port, body("11111111-1111-1111-1111-111111111111")) == 503)
finally:
    p.kill(); p.wait()

# 3b. TRIP: a tick past the threshold forwards everything from then on and turns the hold off
p, port = serve("2026-12-26T12:00:00Z", KD262_TRIP_AFTER_S="1")
try:
    check("before the threshold a held row is held", post(port, body("11111111-1111-1111-1111-111111111111")) == 503)
    time.sleep(1.3)
    check("after the threshold the same row is forwarded", post(port, body("11111111-1111-1111-1111-111111111111")) == 204)
    check("the trip file was written", os.path.exists(TRIPF))
finally:
    p.kill(); p.wait()
check("the trip was recorded", json.loads(open(decisions).read().splitlines()[-1]).get("tripped") is True)
check("with the trip file present no window is active", active("2026-12-26T12:00:00Z") == "")
os.remove(TRIPF)
check("the trip file removed, the window is active again", active("2026-12-26T12:00:00Z") == "christmas-feed,christmas-vts")

# 3b2. a decisions-log fault must not turn a real delivery into a reported failure
p, port = serve("2026-12-26T12:00:00Z", KD262_DECISIONS=tmp)  # a directory: every log write fails
try:
    n0 = len(SINK)
    check("log unwritable: a forwarded alert still returns Discord's 204", post(port, body("33333333-3333-3333-3333-333333333333")) == 204 and len(SINK) == n0 + 1)
    check("log unwritable: a held alert still answers 503", post(port, body("11111111-1111-1111-1111-111111111111")) == 503)
finally:
    p.kill(); p.wait()

# 3c. the orphan reaper: the relay ends itself after REAP_S even if nobody kills it
p, port = serve("2026-12-26T12:00:00Z", KD262_REAP_S="1")
time.sleep(1.8)
check("the relay ended itself after REAP_S", p.poll() is not None)
if p.poll() is None: p.kill(); p.wait()

# 4. the wrapper: a fake dispatcher posts one held and one control row to whatever URL it is given
fake = os.path.join(tmp, "fake_dispatcher.py")
out = os.path.join(tmp, "fake.out")
open(fake, "w").write(f'''import os, urllib.request, urllib.error, json
u = os.environ.get("ALERTS_DISCORD_WEBHOOK_URL")
res = []
for aid in ("11111111-1111-1111-1111-111111111111", "33333333-3333-3333-3333-333333333333"):
    if not u: res.append("direct"); continue
    req = urllib.request.Request(u, data=json.dumps({{"content": "_Alert ID:_ `" + aid + "`"}}).encode(), method="POST", headers={{"Content-Type": "application/json"}})
    try:
        with urllib.request.urlopen(req, timeout=10) as r: res.append(str(r.status))
    except urllib.error.HTTPError as e: res.append(str(e.code))
open({out!r}, "w").write(",".join(res))
''')
def wrap(now, config=None, **extra):
    e = env(now, config) if config else env(now)
    e.update(extra)
    e["KD262_ORIG"] = f"{sys.executable} -I {fake}"
    if os.path.exists(out): os.remove(out)  # a stale result must never pass a later case
    r = subprocess.run(["bash", os.path.join(LIB, "run-fire-due.sh")], env=e, capture_output=True, text=True)
    return r.returncode, r.stdout, (open(out).read() if os.path.exists(out) else "no-dispatcher-run")
rc, so, res = wrap("2026-12-26T12:00:00Z")
check("wrapper in window: held row 503, control 204", rc == 0 and res == "503,204" and "hold window(s) active" in so)
check("wrapper: a normal tick leaves no trip file", not os.path.exists(TRIPF))
slow = os.path.join(tmp, "slow_dispatcher.sh")
open(slow, "w").write("sleep 2\n")  # posts nothing, so only the wrapper can write the trip
e2 = env("2026-12-26T12:00:00Z"); e2["KD262_ORIG"] = f"bash {slow}"; e2["KD262_TRIP_AFTER_S"] = "1"
r2 = subprocess.run(["bash", os.path.join(LIB, "run-fire-due.sh")], env=e2, capture_output=True, text=True)
check("wrapper: a tick longer than the threshold writes the trip file", os.path.exists(TRIPF) and "TRIPPED" in r2.stdout)
rc, so, res = wrap("2026-12-26T12:00:00Z")
check("wrapper: once tripped, the dispatcher runs unchanged in the window", res == "direct,direct")
os.remove(TRIPF)
rc, so, res = wrap("2026-12-29T12:00:00Z")
check("wrapper outside windows: dispatcher runs unchanged (no relay URL)", rc == 0 and res == "direct,direct" and "runs unchanged" in so)
open(bad, "w").write("{not json")
rc, so, res = wrap("2026-12-26T12:00:00Z", bad)
check("wrapper with a broken config: runs unchanged", res == "direct,direct")
open(hook, "w").write("NOTHING=here\n")
rc, so, res = wrap("2026-12-26T12:00:00Z")
check("wrapper when the relay cannot start (no webhook line): runs unchanged", res == "direct,direct" and "relay did not start" in so)

shutil.rmtree(tmp)
print(f"{'ALL PASS' if not FAILS else str(len(FAILS)) + ' FAILED'}")
sys.exit(1 if FAILS else 0)
