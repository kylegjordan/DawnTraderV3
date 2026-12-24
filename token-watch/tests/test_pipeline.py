"""
token-watch — tests for the sampling, death classification, tiering and shed
plumbing. Every block carries a positive control.

No network. Where a provider call is exercised it is exercised through the
budget gate, which refuses BEFORE any socket is opened — so this suite proves
the gate is in front of the network rather than beside it.
"""

import os
import shutil
import sys
import tempfile
from datetime import datetime, timedelta, timezone

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = tempfile.mkdtemp(prefix="token-watch-pipe-")
os.environ["TOKEN_WATCH_ROOT"] = ROOT
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import budget  # noqa: E402
import providers  # noqa: E402
import receiver  # noqa: E402
import store  # noqa: E402
import tier  # noqa: E402
from config import CONTROL_INCLUSION_P, LIQUIDITY_AUDIT_CARVE  # noqa: E402
from follow_up import classify_death  # noqa: E402

UTC = timezone.utc
FAILURES = []


def check(name, cond, detail=""):
    print(f"  {'PASS' if cond else 'FAIL'}  {name}" + ("" if cond else f" :: {detail}"))
    if not cond:
        FAILURES.append(name)


def section(t):
    print(f"\n=== {t} ===")


store.ensure_dirs()
# ⛔ ANCHORED TO THE CURRENT MONTH, NOT A FIXED DATE. The credit budget is
#    accounted PER CALENDAR MONTH, and block 4 injects spend at T0 then calls
#    `pool_liquidity()` with NO `now` -- so it queries the REAL clock. With a
#    hard-coded August T0 the two fell into different months the moment
#    September began, spend read as 0, and the gate correctly allowed a call
#    the test expected it to refuse. GREEN ALL AUGUST, RED AT MIDNIGHT.
# ★ Not a code regression -- a test pinned to a date, in a suite whose
#   subject is a MONTHLY budget. The bomb had a monthly timer on it.
_now = datetime.now(UTC)
T0 = _now.replace(day=min(_now.day, 28), hour=12, minute=0, second=0, microsecond=0)


# ─────────────────────────────────────────────────────────────────────────────
section("1. TRAIT DEFINITION — fixed before data, and it does not narrow")
# ─────────────────────────────────────────────────────────────────────────────
check("a social channel makes a carrier",
      receiver.is_trait_carrier({"telegram": True}, 0.5))
check("size above the platform default makes a carrier",
      receiver.is_trait_carrier({}, 2.0))
check("POSITIVE CONTROL: neither makes a NON-carrier",
      not receiver.is_trait_carrier({"telegram": False}, 0.5),
      "if this passed too, the predicate would be a constant")
check("a non-numeric size does not crash or silently qualify",
      not receiver.is_trait_carrier({}, "not-a-number"))


# ─────────────────────────────────────────────────────────────────────────────
section("2. CONTROL ARM — deterministic, auditable, and at the stated rate")
# ─────────────────────────────────────────────────────────────────────────────
check("membership is REPRODUCIBLE across calls",
      receiver.in_control_sample("MINT_X") == receiver.in_control_sample("MINT_X"),
      "an RNG would make the control arm unauditable after the fact")

mints = [f"MINT_{i}" for i in range(20000)]
selected = sum(1 for m in mints if receiver.in_control_sample(m))
rate = selected / len(mints)
check("realised rate is within 25% of the design probability",
      abs(rate - CONTROL_INCLUSION_P) < CONTROL_INCLUSION_P * 0.25,
      f"realised={rate:.5f} design={CONTROL_INCLUSION_P:.5f}")
check("POSITIVE CONTROL: selection is not everyone and not nobody",
      0 < selected < len(mints), f"selected={selected}")

# A carrier is followed for being a carrier, not by the sample draw.
followed, reason = receiver.follow_decision("MINT_Y", {"website": True}, 0.1)
check("carriers are followed with reason 'trait_carrier'",
      followed and reason == "trait_carrier", reason)
non = [m for m in mints[:300] if not receiver.in_control_sample(m)][0]
followed2, reason2 = receiver.follow_decision(non, {}, 0.1)
# The control draw NO LONGER happens at birth (Kyle, 2026-08-31): at birth only
# SIZE is knowable, so a non-carrier is DEFERRED, not assigned to an arm. The
# arm is decided once, at the first sweep, when the socials answer exists.
# EVERY LAUNCH IS FOLLOWED (Amendment 8, Kyle 2026-09-01). This asserted the
# opposite while the arm decided who was observed. The flag is now True for
# everything and the REASON carries the arm -- so what is worth asserting is
# that the two are still DISTINGUISHABLE, which is the next check.
check("a non-carrier IS followed at birth -- coverage is not conditional",
      followed2 is True, (followed2, reason2))
check("* and it is DEFERRED, not assigned - not-decided-yet and decided-not-to "
      "are different facts",
      reason2 == "deferred", reason2)


# ─────────────────────────────────────────────────────────────────────────────
section("3. DEATH CLASSIFICATION — and it REFUSES to guess")
# ─────────────────────────────────────────────────────────────────────────────
check("alive returns no class", classify_death({"alive": True}, None) is None)
check("zero liquidity classes as liquidity_pulled",
      classify_death({"alive": False, "liquidity_usd": 0}, None) == "liquidity_pulled")
check("zero volume with a pool classes as faded",
      classify_death({"alive": False, "volume_h24": 0, "liquidity_usd": 5.0}, None) == "faded")

check("★ no pairs + NEVER seen a pool = UNCLASSIFIED, not a guess",
      classify_death({"alive": False, "evidence": "no_pairs_returned"}, None) is None,
      "no-pairs is what a pulled pool AND an indexing gap both look like")
check("POSITIVE CONTROL: no pairs + a pool seen BEFORE = liquidity_pulled",
      classify_death({"alive": False, "evidence": "no_pairs_returned"}, {"pairs": 1})
      == "liquidity_pulled",
      "the prior sighting is what turns an ambiguity into evidence")


# ─────────────────────────────────────────────────────────────────────────────
section("4. THE BUDGET GATE SITS IN FRONT OF THE NETWORK, not beside it")
# ─────────────────────────────────────────────────────────────────────────────
budget.inject_spend("liquidity", LIQUIDITY_AUDIT_CARVE, T0)
raised = False
try:
    # The corrected read takes a POOL address, not a mint -- liquidity is a
    #    property of the pot. The gate must refuse before it ever looks.
    providers.pool_sol_reserves("PoolZ")   # would need a key and a socket
except providers.Shed:
    raised = True
except Exception as e:  # anything else means it got PAST the gate
    check("liquidity call refused BEFORE any network or key access", False, repr(e))
check("liquidity call refused BEFORE any network or key access", raised,
      "if the gate were beside the network this would have raised a key or socket error")


# ─────────────────────────────────────────────────────────────────────────────
section("5. TIERING — the only deleter, and births are unreachable from it")
# ─────────────────────────────────────────────────────────────────────────────
from config import BIRTHS_DIR, COLD_DIR  # noqa: E402
from provenance import RAW_DIR as BULKY_DIR  # noqa: E402

check("births path is REFUSED by the safety predicate",
      not tier._safe(os.path.join(BIRTHS_DIR, "2026-08-28.jsonl")))
check("observations path is REFUSED", not tier._safe(f"{ROOT}/observations/x.jsonl"))
check("tombstones path is REFUSED", not tier._safe(f"{ROOT}/dead/dead.jsonl"))
check("POSITIVE CONTROL: a payload path IS allowed",
      tier._safe(os.path.join(BULKY_DIR, "raw.jsonl")),
      "if everything were refused the predicate would be a constant")

# An aged payload moves to cold and the hot copy goes; a fresh one stays.
os.makedirs(BULKY_DIR, exist_ok=True)
old_p = os.path.join(BULKY_DIR, "old.jsonl")
new_p = os.path.join(BULKY_DIR, "new.jsonl")
for p in (old_p, new_p):
    with open(p, "w", encoding="utf-8") as fh:
        fh.write('{"raw":"payload"}\n')
old_ts = (T0 - timedelta(days=5)).timestamp()
os.utime(old_p, (old_ts, old_ts))

birth_file = os.path.join(BIRTHS_DIR, "2026-08-28.jsonl")
with open(birth_file, "w", encoding="utf-8") as fh:
    fh.write('{"mint":"KEEP_ME"}\n')
os.utime(birth_file, (old_ts, old_ts))  # older than any window — still untouchable

res = tier.tier_payloads(datetime.now(UTC))
check("aged payload moved to cold", res["moved"] == 1, res)
# ★ THE COLD NAME CARRIES ITS SOURCE PREFIX (2026-08-28). Both bulky stores
#   name files by date, so an unprefixed cold name lets the second store
#   silently overwrite the first — asserted directly in test_tiering block 4.
check("cold copy exists, under its source prefix",
      os.path.exists(os.path.join(COLD_DIR, "provenance-raw-old.jsonl.gz")),
      sorted(os.listdir(COLD_DIR)))
check("hot copy removed", not os.path.exists(old_p))
check("POSITIVE CONTROL: the FRESH payload was left alone", os.path.exists(new_p),
      "if it had gone too, the age test would be doing nothing")
check("★★ THE BIRTH FILE IS UNTOUCHED, though it is older than every window",
      os.path.exists(birth_file) and open(birth_file, encoding="utf-8").read().strip()
      == '{"mint":"KEEP_ME"}',
      "births are deleted by nothing, ever")


# ─────────────────────────────────────────────────────────────────────────────
section("6. THE FENCE — every module, checked mechanically")
# ─────────────────────────────────────────────────────────────────────────────
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
banned = ("drizzle", "server.services", "signal_orchestrator", "shared.schema", "@shared")
offending, scanned = [], 0
for fn in sorted(os.listdir(here)):
    if not fn.endswith(".py"):
        continue
    scanned += 1
    for line in open(os.path.join(here, fn), encoding="utf-8").read().splitlines():
        ls = line.strip()
        if ls.startswith(("import ", "from ")) and any(b in ls for b in banned):
            offending.append(f"{fn}: {ls}")
check("no module imports the trading application", not offending, offending)
check("POSITIVE CONTROL: the scan actually read every module",
      scanned >= 6, f"scanned={scanned}")

# ⛔ THIS CHECK USED TO MATCH THE SUBSTRING "urllib" ANYWHERE IN THE FILE TEXT.
#    A fresh reader pointed out that tests a SPELLING, not a capability: it
#    would have passed a module using http.client, socket, ssl, asyncio or a
#    subprocess running curl, and would have FAILED a module that merely
#    mentions urllib in a comment. Its silence was evidence about one word.
#    Now it looks for any socket-bearing stdlib entry point.
#
# ⚠️ AND THE CLAIM IS RESTATED HONESTLY: `receiver.py` binds a LISTENING
#    socket, so "exactly one module reaches the network" was false as worded.
#    The property that matters — and the one the budget gate depends on — is
#    that exactly one module makes OUTBOUND calls.
#
# ⛔⛔ #1269 (Langston 1577537657658015776): "OUTBOUND" WAS ONE BUCKET HOLDING TWO DIFFERENT THINGS.
#    The token list used to include "subprocess", "os.system" and "popen", so a module that runs
#    `systemctl show` on its own host counted as a second PROVIDER-calling module, and this check sat
#    red from 2026-11-15/16 (obs_fold.py, then birthcap.py) in a suite no CI job ran. A local command is
#    not egress -- but an unbounded one could be (`subprocess.run(["curl", ...])`). So the claim is now
#    split, and both halves are DERIVED from the files, never a name list:
#      exactly one collector module makes PROVIDER calls; every other outward call site is enumerated
#      and controlled.
#    Scope: the top-level package (the same `here` every scan above reads). ops/ is outside it by design
#    and is governed by test_ops_boundary.py; its jobs build their argv at run time.
PROVIDER = ("urllib", "http.client", "requests", "httpx", "socket.create_connection",
            "smtplib", "ftplib", "aiohttp")
outbound_modules, inbound_modules = [], []
for fn in sorted(os.listdir(here)):
    if not fn.endswith(".py"):
        continue
    body = open(os.path.join(here, fn), encoding="utf-8").read()
    code = "\n".join(l for l in body.splitlines()
                     if l.strip().startswith(("import ", "from ")) or "(" in l)
    if any(tok in code for tok in PROVIDER):
        outbound_modules.append(fn)
    if "http.server" in code or "socket.bind" in code:
        inbound_modules.append(fn)

check("★ exactly ONE collector module makes PROVIDER calls",
      outbound_modules == ["providers.py"], outbound_modules)

# ── B-BIRTHCAP-OFF-GUARD P3: the escalation's new vendor call (`providers.webhook_list`) goes through the same fence ──
# It is driven through providers with `_request` replaced, so no call leaves the process: the request it BUILDS is
# what is checked — one GET of the webhook-management base, to a host the pacer has classified. The planted host is
# the control: the same pacer still refuses a host in neither set, so admitting the list URL did not open the fence.
from config import HELIUS_WEBHOOKS_BASE, RATE_PER_MIN_BY_HOST, UNPACED_HOSTS  # noqa: E402
import urllib.parse  # noqa: E402

_seen, _saved = [], (providers._request, providers.helius_key)
providers._request = lambda req: (_seen.append((req.get_method(), req.full_url)), [])[1]
providers.helius_key = lambda: "test-key"
try:
    _listed = providers.webhook_list()
finally:
    providers._request, providers.helius_key = _saved
check("the webhook list is ONE GET of the webhook-management base, through the provider module",
      _seen == [("GET", HELIUS_WEBHOOKS_BASE)] and _listed == [], _seen)
_host = urllib.parse.urlsplit(HELIUS_WEBHOOKS_BASE).hostname
_admitted = True
try:
    providers._pace(HELIUS_WEBHOOKS_BASE)
except Exception as exc:  # noqa: BLE001
    _admitted = repr(exc)
check("the list URL's host is classified, and the pacer admits it",
      _admitted is True and (_host in UNPACED_HOSTS or _host in RATE_PER_MIN_BY_HOST), (_host, _admitted))
_refused = None
for _planted in ("https://webhooks.planted.example/v0/webhooks", "https://api-mainnet.helius-rpc.com.planted.example/v0"):
    try:
        providers._pace(_planted)
        _refused = _planted
    except RuntimeError:
        pass
check("CONTROL: the pacer still refuses a planted host (admitting the list URL did not open the fence)",
      _refused is None, _refused)

# ── THE OTHER HALF: every place the collector STARTS A PROCESS, enumerated by AST and held to a shape ──
# A site is accepted only as `subprocess.<run|Popen|call|check_call|check_output>([<literal>, ...])` whose
# literal program is in LOCAL_PROGRAMS, with no `shell=` other than a literal False. Everything that could
# hide the program or the shell is refused outright rather than reasoned about: an aliased import or a
# from-import of subprocess, a spawning function referenced but not directly called, os.system / popen /
# exec* / spawn* / fork, pty, asyncio, importlib, multiprocessing, __import__, **kwargs, and argv or
# executable passed as a keyword.
import ast  # noqa: E402

LOCAL_PROGRAMS = frozenset({"systemctl"})
# ★ THE ONE PINNED EXCEPTION (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10): the follow-up's measuring parent starts the
# follow-up as its child. Accepted ONLY from that file and ONLY as this exact literal argv -- the unit's old
# `ExecStart=` byte for byte -- so it opens no general "python may run" door: another file, another script,
# an extra argument or a computed element is still refused (controls below).
PINNED_ARGV = {"measured_run.py": ("/usr/bin/python3", "/opt/token-watch/follow_up.py")}
_SP_CALLS = frozenset({"run", "Popen", "call", "check_call", "check_output"})
_SP_SHELL = frozenset({"getoutput", "getstatusoutput"})          # these take a SHELL string
_SPAWN_MODULES = ("pty", "asyncio", "importlib", "multiprocessing")


def _os_spawn(attr):
    return attr in ("system", "popen", "fork", "forkpty") or attr.startswith(("exec", "spawn", "posix_spawn"))


def _local_command_sites(text, name):
    """THE DETECTOR, factored out so the controls drive the same code. Returns (sites, violations)."""
    tree = ast.parse(text)
    calls = {id(n.func): n for n in ast.walk(tree) if isinstance(n, ast.Call)}
    sites, bad = [], []
    for n in ast.walk(tree):
        at = "%s:%d" % (name, getattr(n, "lineno", 0))
        if isinstance(n, ast.Import):
            for a in n.names:
                if a.name in ("subprocess", "os") and a.asname:
                    bad.append("%s aliased import of %s" % (at, a.name))
                if a.name.split(".")[0] in _SPAWN_MODULES:
                    bad.append("%s imports %s" % (at, a.name))
        elif isinstance(n, ast.ImportFrom):
            mod = (n.module or "").split(".")[0]
            if mod == "subprocess" or mod in _SPAWN_MODULES:
                bad.append("%s from-import of %s" % (at, mod))
            elif mod == "os" and any(_os_spawn(a.name) for a in n.names):
                bad.append(at + " from-import of a spawning os function")
        elif isinstance(n, ast.Name) and n.id == "__import__":
            bad.append(at + " __import__")
        elif isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name):
            base, attr = n.value.id, n.attr
            if base == "os" and _os_spawn(attr):
                bad.append("%s os.%s" % (at, attr))
            elif base == "subprocess" and attr in _SP_SHELL:
                bad.append("%s subprocess.%s (a shell string)" % (at, attr))
            elif base == "subprocess" and attr in _SP_CALLS:
                c = calls.get(id(n))
                if c is None:
                    bad.append("%s subprocess.%s referenced, not called" % (at, attr))
                    continue
                sites.append(at)
                first = c.args[0] if c.args else None
                prog = None
                if (isinstance(first, (ast.List, ast.Tuple)) and first.elts
                        and isinstance(first.elts[0], ast.Constant) and isinstance(first.elts[0].value, str)):
                    prog = first.elts[0].value
                pinned = (name in PINNED_ARGV and isinstance(first, (ast.List, ast.Tuple))
                          and all(isinstance(e, ast.Constant) for e in first.elts)
                          and tuple(e.value for e in first.elts) == PINNED_ARGV[name] and len(c.args) == 1)
                if prog not in LOCAL_PROGRAMS and not pinned:
                    bad.append("%s program %r is not a literal in LOCAL_PROGRAMS" % (at, prog))
                for k in c.keywords:
                    if k.arg is None:
                        bad.append(at + " **kwargs (could carry shell=)")
                    elif k.arg == "shell" and not (isinstance(k.value, ast.Constant) and k.value.value is False):
                        bad.append(at + " shell= is not a literal False")
                    elif k.arg in ("args", "executable"):
                        bad.append("%s %s= passed as a keyword" % (at, k.arg))
    return sites, bad


_local_sites, _local_bad = [], []
for fn in sorted(os.listdir(here)):
    if fn.endswith(".py"):
        _s, _b = _local_command_sites(open(os.path.join(here, fn), encoding="utf-8").read(), fn)
        _local_sites += _s
        _local_bad += _b
print("  measured local-command sites in the collector: %s" % _local_sites)
check("★ every local-command site runs a literal LOCAL program, never a shell", _local_bad == [], _local_bad)
check("POSITIVE CONTROL: the walker enumerates obs_fold.py's real systemctl sites",
      any(s.startswith("obs_fold.py:") for s in _local_sites), str(_local_sites))

_NL = chr(10)
_plants = {
    "curl": "import subprocess" + _NL + "subprocess.run(['curl', 'https://x'])" + _NL,
    "shell=True": "import subprocess" + _NL + "subprocess.run(['systemctl', 'show'], shell=True)" + _NL,
    "computed program": ("import subprocess" + _NL + "prog = 'systemctl'" + _NL
                         + "subprocess.run([prog, 'show'])" + _NL),
    "bare argv variable (the old birthcap Popen shape)": ("import subprocess" + _NL + "def f(argv):" + _NL
                                                          + "    return subprocess.Popen(argv)" + _NL),
    "os.system": "import os" + _NL + "os.system('systemctl show')" + _NL,
    "aliased import": "import subprocess as sp" + _NL + "sp.run(['curl', 'x'])" + _NL,
    "from-import": "from subprocess import run" + _NL + "run(['curl', 'x'])" + _NL,
    "reference, not call": "import subprocess" + _NL + "go = subprocess.run" + _NL + "go(['curl', 'x'])" + _NL,
    "**kwargs": ("import subprocess" + _NL + "def f(**kw):" + _NL
                 + "    subprocess.run(['systemctl'], **kw)" + _NL),
}
for _label, _src in _plants.items():
    _r = _local_command_sites(_src, "planted.py")
    check("CONTROL: a planted %s site IS refused" % _label, bool(_r[1]), str(_r))
_ok = ("import subprocess" + _NL
       + "subprocess.run(['systemctl', 'show'], capture_output=True, shell=False)" + _NL)
check("CONTROL: a literal systemctl call is enumerated AND accepted",
      _local_command_sites(_ok, "ok.py") == (["ok.py:2"], []), str(_local_command_sites(_ok, "ok.py")))
_pin = "import subprocess" + _NL + "subprocess.Popen(['/usr/bin/python3', '/opt/token-watch/follow_up.py'])" + _NL
check("CONTROL: the pinned follow-up argv is accepted from measured_run.py",
      _local_command_sites(_pin, "measured_run.py") == (["measured_run.py:2"], []),
      str(_local_command_sites(_pin, "measured_run.py")))
check("POSITIVE CONTROL: the walker enumerates measured_run.py's real start site",
      any(s.startswith("measured_run.py:") for s in _local_sites), str(_local_sites))
_pin_bad = {
    "pinned argv from another file": ("other.py", _pin),
    "another script from measured_run.py": ("measured_run.py", _pin.replace("follow_up.py", "birthcap.py")),
    "an extra argument": ("measured_run.py", _pin.replace("follow_up.py'", "follow_up.py', '-c'")),
    "a computed element": ("measured_run.py", "import subprocess" + _NL + "s = '/opt/token-watch/follow_up.py'"
                           + _NL + "subprocess.Popen(['/usr/bin/python3', s])" + _NL),
    "a second positional argument": ("measured_run.py", _pin.replace("follow_up.py'])", "follow_up.py'], 0)")),
    "shell=True on the pinned argv": ("measured_run.py", _pin.replace("])", "], shell=True)")),
}
for _label, (_fn, _src) in _pin_bad.items():
    _r = _local_command_sites(_src, _fn)
    check("CONTROL: %s IS refused" % _label, bool(_r[1]), str(_r))

# ⛔⛔ AND THE SUBJECT ABOVE IS THE MODULE. THE DEFECT WAS A FUNCTION.
#    Langston, 2026-08-31 (BLOCKER-1): the pacer went into `_get`, and
#    `pool_liquidity` built its own Request and called `urlopen` directly --
#    a SECOND egress site INSIDE the one trusted module. The check above
#    passed green the whole time, because its subject is which module reaches
#    the network and the live question is HOW MANY PLACES IN IT DO.
#    "exactly one module" was true and "the pacer covers every call" was
#    false, simultaneously, and only the second one matters.
# ★ DERIVED, NEVER A NAME LIST. A list of approved call sites passes green
#   while the defect is live -- the same reason the module list did. The
#   count is computed from the file, so a new egress fails this by existing.
def _egress_sites(text, name):
    """THE DETECTOR, FACTORED OUT SO THE CONTROL CAN DRIVE THE SAME CODE.

    A control has to run the thing under test against a known positive. With
    the scan inline, the only control available was arithmetic on its output,
    which is why the previous one could not fail.
    """
    out = []
    for n, line in enumerate(text.splitlines(), 1):
        s = line.strip()
        if s.startswith("#"):
            continue
        if "urlopen(" in s or "http.client" in s or "requests.get(" in s:
            out.append("%s:%d" % (name, n))
    return out


_egress = []
for fn in sorted(os.listdir(here)):
    if fn.endswith(".py"):
        _egress += _egress_sites(
            open(os.path.join(here, fn), encoding="utf-8").read(), fn)

check("★ exactly ONE egress CALL SITE in the package",
      len(_egress) == 1, str(_egress))
check("...and it is in providers.py, where the pacer is",
      bool(_egress) and _egress[0].startswith("providers.py:"), str(_egress))

# POSITIVE CONTROL -- IT DRIVES THE DETECTOR, NOT A LIST.
# The previous version compared list lengths --
#     len(_egress + ["x"]) == len(_egress) + 1
# -- which is true for EVERY possible value and so could not fail. Langston
# caught it one ruling after I fixed the identical shape elsewhere, and it is
# my own stated rule: a verification that cannot fail is not a verification.
# This one hands the detector synthetic source and demands it find the site,
# so if the matcher breaks the count above reports 0 forever and THIS fails.
_synthetic = ("import urllib.request" + chr(10) + "def f(r):" + chr(10) +
              "    return urllib.request.urlopen(r)" + chr(10))
check("...and the detector actually FINDS a known egress site",
      _egress_sites(_synthetic, "synthetic.py") == ["synthetic.py:3"],
      str(_egress_sites(_synthetic, "synthetic.py")))

# ...and does NOT fire on a commented-out call, or every comment is a site
# and the fence above becomes noise rather than a bound.
_commented = "# urllib.request.urlopen(r)" + chr(10)
check("...and does NOT fire on a commented-out call",
      _egress_sites(_commented, "synthetic.py") == [],
      str(_egress_sites(_commented, "synthetic.py")))
check("the inbound listener is named, not hidden",
      inbound_modules == ["receiver.py"], inbound_modules)
check("POSITIVE CONTROL: the scan CAN detect a provider primitive",
      any(tok in open(os.path.join(here, "providers.py"), encoding="utf-8").read()
          for tok in PROVIDER),
      "if it detected nothing anywhere, the empty list above would prove nothing")
check("CONTROL: the provider tokens count urllib and do NOT count a local command",
      any(tok in "import urllib.request" for tok in PROVIDER)
      and not any(tok in "import subprocess" for tok in PROVIDER), str(PROVIDER))


section("DEAD TOKENS ARE STILL OBSERVED -- measuring the rule, not relaxing it")
# Kyle, 2026-09-01: "let us keep checking to see if any of these trade again."
# THE PROBLEM HE FOUND: the pre-registration says dead tokens are never
#   re-checked, and that was implemented by making them UNREACHABLE. So if a
#   "dead" token ever traded again we could not find out -- the accuracy of
#   the death definition was unanswerable from our own data, BY CONSTRUCTION.
# ⛔ THE SURVIVAL DEFINITION IS UNCHANGED and that is the point of this block:
#   a tombstone still means dead everywhere it is reported. What changes is
#   that we keep LOOKING and record separately if the corpse moves.
import store as _st  # noqa: E402
_dead_mint = "DEADCHECK1"
_when = datetime.now(UTC)
_st.record_death(_dead_mint, _when, "faded", "1h", {"volume_h24": 0})
check("POSITIVE CONTROL: the tombstone exists", _dead_mint in _st.dead_set())

# The due queue must still HAND US the dead token -- that is the whole change.
_st._append(_st.due_path(_when), {"mint": _dead_mint, "age": "6h",
                                  "due_at": (_when - timedelta(minutes=1)).isoformat()})
_served = [e["mint"] for e in _st.due_now(_when)]
check("★ a DEAD token is still served by the due queue",
      _dead_mint in _served, str(_served))

# NEGATIVE CONTROL -- it must not have been resurrected in the tombstone set.
check("...and it is STILL recorded dead, not un-killed",
      _dead_mint in _st.dead_set())

section("AN ABSENT VOLUME IS NOT A DEATH")
# ⛔ THE DEFECT (Langston, 2026-09-02): `(state.get("volume_h24") or 0) <= 0`
#    coerced a MISSING volume to zero, so an ABSENT reading was recorded as a
#    `faded` death -- a death classified from data we never had. The line two
#    above it handles the identical hazard correctly. Same function, opposite
#    treatment of the same absence.
from follow_up import classify_death as _cd  # noqa: E402
check("★ a MISSING volume is unclassified, not faded",
      _cd({"alive": False, "pairs": 1}, {"pairs": 1}) is None,
      str(_cd({"alive": False, "pairs": 1}, {"pairs": 1})))
# POSITIVE CONTROL -- a volume that is genuinely ZERO must still be faded, or
#   the fix above would have bought its correctness by never classifying.
check("POSITIVE CONTROL: a real zero volume IS still faded",
      _cd({"alive": False, "pairs": 1, "volume_h24": 0}, {"pairs": 1}) == "faded")
check("...and a pool that vanished is still liquidity_pulled",
      _cd({"alive": False, "pairs": 0, "evidence": "no_pairs_returned"},
          {"pairs": 1}) == "liquidity_pulled")

print("\n" + "=" * 60)
print(f"FAILED: {len(FAILURES)} -> {FAILURES}" if FAILURES else "ALL CHECKS PASSED")
shutil.rmtree(ROOT, ignore_errors=True)
sys.exit(1 if FAILURES else 0)
