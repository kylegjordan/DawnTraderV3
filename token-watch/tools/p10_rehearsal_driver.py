#!/usr/bin/python3 -I
"""P10 synthetic startup rehearsal driver (KD-249, KD-253). Run as root on staging by INFRA only.

Writes down, as one reviewed program, the parts of the rehearsal the Change List designed
but never gave commands for: the two temporary accounts, the replay tree, the
both-direction isolation controls, the custodian's post-main counter read, the waiter
join, and teardown with positive-control absence proofs. The measurement itself stays
with the reviewed tools at 136e8c093 (witness reader, observer, grader).

  seal      --observation ID --clearance MSGID --cutoff UTC --out FILE
                print the sealed witness's length and SHA-256 (no host access; run before the slot)
  preflight --cutoff UTC           read-only host, headroom, timer and absence checks
  run       --cutoff UTC --witness FILE --witness-sha256 HEX --pubkey FILE --from-addr IP
                the whole rehearsal; always ends in teardown
  revoke-reader                    end OLD's read access early (on his verified receipt)
  teardown                         idempotent; removes only the named objects, prints the proof
  status                           read-only report

Every subcommand that changes the host accepts --dry-run: it prints each action and
changes nothing. Any unexpected state refuses (exit 2) and the run proceeds to teardown.
Output is identities, lengths, digests, paths and verdicts; no Token Watch data is read.
The custody tree /root/ic_p10 keeps the sanitized receipts after teardown.

Before the slot (from the laptop, custody only):
  git archive 136e8c0935de109e12805deb409a98f9fab32c8b token-watch | ssh root@staging 'mkdir -m700 -p /root/ic_p10/src && tar -x -C /root/ic_p10/src'
  plus this file and p10_rehearsal_fixture.py from the reviewed ref into /root/ic_p10/src/token-watch/tools/.
"""

import argparse
import calendar
import hashlib
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time

CANDIDATE = "136e8c0935de109e12805deb409a98f9fab32c8b"
PINS = {  # git blob SHA-256 at CANDIDATE (Change List, synthetic preflight r0; re-hashed 2026-12-23)
    "tools/replay_followup_startup.py": "a83646c2f075126fd1877ed8114a59a5a85bb14467c0cb36bf2be598ebc6f744",
    "tools/observe_followup_replay.py": "d46fd94fdc57d72a2e4b79edc852016712c595156e7d1a3aaaf71c886a2de25b",
    "tools/read_followup_replay_witness.py": "9a534cd0fb460546526328115f132c8d837677e3bc4db16db10cb5292e2cc465",
    "tools/grade_followup_replay_coverage.py": "991bef88ad4d8f0471d3306e71fc9dd64bd353512233105068f110c980a1ce1d",
    "tests/test_replay_followup_startup.py": "b0ae76817c72ffd481c021e8b3ec9ae38ea99f2b0696c52c597ce94381ff327f",
}
MANIFEST_PIN = (743, "710b143cfac06b1cd00398524e9e942db096c5bc37f4261ac1bfe7bc9b0fa371")
CLOCK = "2026-12-18T10:20:00+00:00"
RUNNER = "tokenwatch-p10-synth"          # account and its private primary group (KD-249)
READER = "tokenwatch-p10-witness"        # OLD's one-file reader and its private group (KD-253)
REPLAY = "/var/lib/token-watch-p10-replay"   # fixed in replay_followup_startup.py
CODE = REPLAY + "/code/token-watch"
MANIFEST = REPLAY + "/manifest.json"
ARMS = {"clean": REPLAY + "/arm-clean", "kill": REPLAY + "/arm-kill"}
WITNESS_DIR = "/var/lib/token-watch-p10-witness"
WITNESS = WITNESS_DIR + "/witness.json"
READER_HOME = WITNESS_DIR + "/home"
CUSTODY = "/root/ic_p10"
SRC = CUSTODY + "/src/token-watch"
RECEIPTS = CUSTODY + "/receipts"
STATE = CUSTODY + "/state.json"
DEADLINE_UNIT = "p10-rehearsal-teardown"
UNIT_RE = {"clean": r"token-watch-p10-replay-[0-9a-f]{16}\.service",
           "kill": r"token-watch-p10-replay-short-kill-[0-9a-f]{16}\.service"}
AUX_RE = r"p10-rehearsal-(probe|peer)-[0-9a-f]{8}\.service"
LIVE_INPUTS = ("/var/lib/token-watch/state/last_seen.json", "/var/lib/token-watch/dead/dead.jsonl",
               "/etc/token-watch/helius.env")
DENY_BASE = ("/var/lib/token-watch", "/etc/token-watch", "/home", "/root", "/run", WITNESS_DIR)
PY = "/usr/bin/python3"
EXPECTED_SSHD = {"pubkeyauthentication": "yes", "passwordauthentication": "no", "kbdinteractiveauthentication": "no",
                 "forcecommand": "none", "authorizedkeyscommand": "none", "authorizedprincipalsfile": "none",
                 "authorizedprincipalscommand": "none", "trustedusercakeys": "none", "permituserenvironment": "no",
                 "strictmodes": "yes", "authorizedkeysfile": ".ssh/authorized_keys .ssh/authorized_keys2"}
ABSENT_SSHD = ("allowusers", "denyusers", "allowgroups", "denygroups")
TIMERS = ("token-watch-followup.timer", "token-watch-summary.timer", "token-watch-tier.timer")
ARM_BUDGET_S, TEARDOWN_BUDGET_S = 100, 240
DRY = False


class Refused(Exception):
    pass


def refuse(msg):
    raise Refused(msg)


def say(kind, **fields):
    print(json.dumps({"step": kind, "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), **fields},
                     sort_keys=True), flush=True)


def sh(*argv, check=True, mutate=True, **kw):
    """Run argv (never through a shell). In dry-run a mutating command is only printed."""
    if DRY and mutate:
        say("would-run", argv=list(argv))
        return subprocess.CompletedProcess(argv, 0, "", "")
    p = subprocess.run(list(argv), capture_output=True, text=True, timeout=kw.pop("timeout", 60), **kw)
    if check and p.returncode:
        refuse("%s exited %d: %s" % (argv[0], p.returncode, p.stderr.strip()[:300]))
    return p


def act(desc, fn, *a):
    if DRY:
        say("would-do", action=desc)
        return None
    return fn(*a)


def sha_file(path):
    h, n = hashlib.sha256(), 0
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
            n += len(chunk)
    return n, h.hexdigest()


def utc_epoch(text):
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z", text)
    if not m:
        refuse("cutoff must be YYYY-MM-DDTHH:MM:SSZ")
    return calendar.timegm(tuple(int(g) for g in m.groups()) + (0, 0, 0))


def remaining(cutoff):
    return utc_epoch(cutoff) - time.time()


def load_state():
    try:
        with open(STATE, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"units": [], "accounts": []}


def save_state(state):
    if DRY:
        return
    tmp = STATE + ".new"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(state, f, sort_keys=True)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, STATE)


def receipt(name, record):
    """Write one sanitized custody receipt, exclusively."""
    if DRY:
        say("would-write", path=RECEIPTS + "/" + name)
        return
    with open(os.path.join(RECEIPTS, name), "x", encoding="utf-8") as f:
        json.dump(record, f, sort_keys=True)
        f.write("\n")


def entry_absent(db, name):
    p = sh("getent", db, name, check=False, mutate=False)
    if p.returncode == 0:
        return False
    if p.returncode != 2:
        refuse("getent %s %s returned %d (lookup not trustworthy)" % (db, name, p.returncode))
    return True


def lookups_trustworthy():
    for db in ("passwd", "group"):
        if sh("getent", db, "root", check=False, mutate=False).returncode != 0:
            refuse("positive control failed: getent %s root" % db)


def next_elapse(timer):
    out = sh("systemctl", "show", "-p", "NextElapseUSecRealtime", "--timestamp=unix", timer, mutate=False).stdout
    m = re.search(r"=@(\d+)", out)
    return int(m.group(1)) if m else None


# ---------- seal (no host access) ----------

def cmd_seal(a):
    record = {
        "observation": a.observation, "purpose": "KD-249 synthetic P10 startup rehearsal; KD-253 one-file read by OLD",
        "approvals": {"KD-249": "1584550013210726561", "KD-253": "on-duty PM", "pm_clearance": a.clearance},
        "candidate": CANDIDATE, "source_pins_sha256": PINS,
        "manifest": {"bytes": MANIFEST_PIN[0], "sha256": MANIFEST_PIN[1], "clock": CLOCK},
        "runner": {"account": RUNNER, "reads": [CODE, MANIFEST], "writes": ["its own arm under " + REPLAY]},
        "reader": {"account": READER, "reads": [WITNESS], "writes": []},
        "denied_to_runner": list(DENY_BASE) + list(LIVE_INPUTS), "expiry_utc": a.cutoff,
    }
    utc_epoch(a.cutoff)
    blob = (json.dumps(record, sort_keys=True, separators=(",", ":")) + "\n").encode()
    with open(a.out, "xb") as f:
        f.write(blob)
    say("sealed", bytes=len(blob), sha256=hashlib.sha256(blob).hexdigest())


# ---------- preflight (read-only) ----------

def cmd_preflight(a, quiet=False):
    if os.geteuid() != 0:
        refuse("run as root")
    if sys.version_info < (3, 11):
        refuse("python >= 3.11 required by the reviewed tools")
    if not sh("systemctl", "--version", mutate=False).stdout.startswith("systemd 255"):
        refuse("expected systemd 255")
    if sh("stat", "-f", "-c", "%T", "/sys/fs/cgroup", mutate=False).stdout.strip() != "cgroup2fs":
        refuse("expected cgroup v2")
    for path in (PY, "/usr/bin/systemd-run", "/usr/bin/sleep", "/usr/bin/cat", "/usr/sbin/useradd"):
        if not os.access(path, os.X_OK):
            refuse("missing executable " + path)
    lookups_trustworthy()
    for name in (RUNNER, READER):
        if not (entry_absent("passwd", name) and entry_absent("group", name)):
            refuse("%s already exists" % name)
    for path in (REPLAY, WITNESS_DIR):
        if os.path.lexists(path):
            refuse(path + " already exists")
    units = sh("systemctl", "list-units", "--all", "--plain", "--no-legend", "token-watch-p10-*", "p10-rehearsal-*",
               mutate=False).stdout.strip()
    if units:
        refuse("p10 units already loaded: " + units[:200])
    for rel, pin in PINS.items():
        if sha_file(os.path.join(SRC, rel))[1] != pin:
            refuse("custody source does not match pin: " + rel)
    for tool in ("tools/p10_rehearsal_fixture.py", "tools/p10_rehearsal_driver.py"):
        if not os.path.isfile(os.path.join(SRC, tool)):
            refuse("custody tree lacks " + tool)
    avail_kib = int(re.search(r"MemAvailable:\s+(\d+)", open("/proc/meminfo").read()).group(1))
    st = os.statvfs("/var/lib")
    free_b = st.f_bavail * st.f_frsize
    if avail_kib < 1_572_864 or free_b < 10 * 2**30:
        refuse("headroom: MemAvailable %d KiB, /var/lib free %d B" % (avail_kib, free_b))
    left = remaining(a.cutoff)
    if left < 2 * ARM_BUDGET_S + TEARDOWN_BUDGET_S + 120:
        refuse("only %d s to cutoff" % left)
    clashes = {t: n for t in TIMERS if (n := next_elapse(t)) and time.time() < n < utc_epoch(a.cutoff) + 60}
    if clashes:
        refuse("protected timers fire inside the window: %s" % clashes)
    res = {"mem_available_kib": avail_kib, "var_lib_free_bytes": free_b, "seconds_to_cutoff": int(left),
           "next_timers": {t: next_elapse(t) for t in TIMERS}, "accounts_absent": [RUNNER, READER],
           "lookup_controls": "getent root positive", "source_pins": "5/5"}
    if not quiet:
        say("preflight-pass", **res)
    return res


# ---------- provisioning ----------

def make_account(name, home, shell, state):
    sh("useradd", "--system", "--user-group", "--no-create-home", "--home-dir", home, "--shell", shell, name)
    state["accounts"].append(name)
    save_state(state)
    sh("passwd", "--lock", name)
    if DRY:
        return {"account": name}
    import pwd
    e = pwd.getpwnam(name)
    groups = sh("id", "-Gn", name, mutate=False).stdout.split()
    status = sh("passwd", "--status", name, mutate=False).stdout.split()
    if e.pw_uid == 0 or e.pw_gid == 0 or groups != [name] or status[1] != "L" or e.pw_shell != shell:
        refuse("account %s is not the reviewed shape: uid %d gid %d groups %s status %s" %
               (name, e.pw_uid, e.pw_gid, groups, status[1]))
    rec = {"account": name, "uid": e.pw_uid, "gid": e.pw_gid, "groups": groups, "password": "locked",
           "shell": shell, "home": home}
    say("account-created", **rec)
    return rec


def sshd_effective_ok(addr):
    text = sh("sshd", "-T", "-C", "user=%s,host=p10-check,addr=%s" % (READER, addr), mutate=False).stdout
    eff = dict(line.split(" ", 1) for line in text.splitlines() if " " in line)
    bad = {k: eff.get(k) for k, v in EXPECTED_SSHD.items() if eff.get(k) != v}
    bad.update({k: eff[k] for k in ABSENT_SSHD if k in eff})
    if bad:
        refuse("sshd effective config for %s from %s differs from the reviewed one: %s" % (READER, addr, bad))


def provision_reader(a, state):
    key = open(a.pubkey, encoding="ascii").read().strip()
    if not re.fullmatch(r"ssh-ed25519 [A-Za-z0-9+/]+=* [\w.@-]+", key):
        refuse("public key is not one ed25519 line")
    socket.inet_aton(a.from_addr)
    n, digest = sha_file(a.witness)
    if digest != a.witness_sha256:
        refuse("witness file does not match the posted digest")
    sshd_effective_ok(a.from_addr)
    if remaining(a.cutoff) > 15 * 60:
        refuse("KD-253: the reader's cutoff must be within 15 minutes of activation")
    rec = make_account(READER, READER_HOME, "/bin/sh", state)
    gid = rec.get("gid", 0)
    for d, mode in ((WITNESS_DIR, 0o750), (READER_HOME, 0o755), (READER_HOME + "/.ssh", 0o755)):
        act("mkdir %s %o" % (d, mode), os.mkdir, d, mode)
    act("chown root:%s %s" % (READER, WITNESS_DIR), os.chown, WITNESS_DIR, 0, gid)
    act("chmod 750 " + WITNESS_DIR, os.chmod, WITNESS_DIR, 0o750)
    act("install witness 0640 root:" + READER, shutil.copyfile, a.witness, WITNESS)
    act("chown witness", os.chown, WITNESS, 0, gid)
    act("chmod witness", os.chmod, WITNESS, 0o640)
    line = 'restrict,from="%s",command="/usr/bin/cat %s" %s\n' % (a.from_addr, WITNESS, key)
    act("write authorized_keys (root 0644, forced cat of the witness)",
        lambda: open(READER_HOME + "/.ssh/authorized_keys", "x").write(line))
    if not DRY and sha_file(WITNESS)[1] != a.witness_sha256:
        refuse("installed witness digest changed")
    fp = sh("ssh-keygen", "-lf", a.pubkey, mutate=False).stdout.split()[1]
    say("reader-live", account=READER, key_fingerprint=fp, witness_bytes=n, witness_sha256=digest, from_addr=a.from_addr)


def build_tree(state):
    act("mkdir " + REPLAY, os.makedirs, REPLAY + "/code", 0o755)
    act("copy custody source to " + CODE, shutil.copytree, SRC, CODE)
    sh("chown", "-R", "root:root", REPLAY + "/code")
    sh("chmod", "-R", "u=rwX,go=rX", REPLAY + "/code")
    if not DRY:
        for rel, pin in PINS.items():
            if sha_file(os.path.join(CODE, rel))[1] != pin:
                refuse("installed code does not match pin: " + rel)
    fixture = CUSTODY + "/fixture"
    built = sh(PY, "-I", CODE + "/tools/p10_rehearsal_fixture.py", "--root", fixture, "--manifest", MANIFEST)
    if not DRY:
        got = json.loads(built.stdout)
        if (got["manifest_bytes"], got["manifest_sha256"]) != MANIFEST_PIN or sha_file(MANIFEST) != MANIFEST_PIN:
            refuse("toy manifest does not reproduce the pin: %s" % got)
        os.chmod(MANIFEST, 0o644)
    for arm in ARMS.values():
        act("copy fixture into " + arm, shutil.copytree, fixture, arm)
        sh("chown", "-R", "%s:%s" % (RUNNER, RUNNER), arm)
        sh("chmod", "-R", "u=rwX,go=", arm)
    say("tree-built", code=CODE, manifest=MANIFEST, arms=list(ARMS.values()))


# ---------- the unit profile ----------

def backing_device():
    if DRY:
        return "/dev/DEVICE"
    dev = sh("findmnt", "-n", "-o", "SOURCE", "--target", REPLAY, mutate=False).stdout.strip()
    if not dev.startswith("/dev/"):
        refuse("replay backing device not a block device: " + dev)
    return dev


def denied_paths(case):
    other = [p for c, p in ARMS.items() if c != case]
    found = set()
    for line in sh("ss", "-xlnH", mutate=False).stdout.splitlines():
        for tok in line.split():
            if tok.startswith("/") and not tok.startswith("/run/"):
                found.add(tok)
    return sorted(set(DENY_BASE) | set(other) | {p for p in found if os.path.exists(p) and not re.search(r"\s", p)})


def profile_args(user, arm, denied, device):
    return ["--slice=system.slice",
            "--property=Type=exec", "--property=ExitType=main", "--property=Restart=no",
            "--property=User=%s" % user, "--property=Group=%s" % user,
            "--property=MemoryAccounting=yes", "--property=MemoryMax=536870912",
            "--property=MemorySwapMax=infinity", "--property=CPUQuota=40%", "--property=OOMPolicy=stop",
            "--property=IOAccounting=yes", "--property=IOReadBandwidthMax=%s 10485760" % device,
            "--property=IOWriteBandwidthMax=%s 10485760" % device,
            "--property=RuntimeMaxSec=120s", "--property=TimeoutStopSec=20s",
            "--property=ExecStopPost=/usr/bin/sleep 15",
            "--property=PrivateNetwork=yes", "--property=RestrictAddressFamilies=AF_UNIX",
            "--property=PrivateTmp=yes", "--property=PrivateDevices=yes", "--property=NoNewPrivileges=yes",
            "--property=ProtectSystem=strict", "--property=InaccessiblePaths=%s" % " ".join(denied),
            "--property=ReadWritePaths=%s" % arm, "--property=StandardInput=null"]


EXPECT_SHOW = {"Type": "exec", "ExitType": "main", "Restart": "no", "MemoryMax": "536870912",
               "MemorySwapMax": "infinity", "CPUQuotaPerSecUSec": "400ms", "OOMPolicy": "stop",
               "RuntimeMaxUSec": "2min", "TimeoutStopUSec": "20s", "PrivateNetwork": "yes", "PrivateTmp": "yes",
               "PrivateDevices": "yes", "NoNewPrivileges": "yes", "ProtectSystem": "strict",
               "RestrictAddressFamilies": "AF_UNIX", "StandardInput": "null", "MemoryAccounting": "yes",
               "IOAccounting": "yes"}


def check_effective(unit, user, arm, denied, pid):
    props = list(EXPECT_SHOW) + ["User", "Group", "ReadWritePaths", "InaccessiblePaths", "ExecStopPost"]
    out = sh("systemctl", "show", unit, *("-p" + p for p in props), mutate=False).stdout
    got = dict(line.split("=", 1) for line in out.splitlines() if "=" in line)
    bad = {k: got.get(k) for k, v in EXPECT_SHOW.items() if got.get(k) != v}
    if got.get("User") != user or got.get("Group") != user:
        bad["User/Group"] = (got.get("User"), got.get("Group"))
    if got.get("ReadWritePaths", "").split() != [arm]:
        bad["ReadWritePaths"] = got.get("ReadWritePaths")
    if sorted(got.get("InaccessiblePaths", "").split()) != sorted(denied):
        bad["InaccessiblePaths"] = "differs"
    if "path=/usr/bin/sleep" not in got.get("ExecStopPost", "") or "argv[]=/usr/bin/sleep 15" not in got.get("ExecStopPost", ""):
        bad["ExecStopPost"] = got.get("ExecStopPost")
    if bad:
        refuse("effective profile of %s differs: %s" % (unit, bad))
    status = open("/proc/%d/status" % pid).read()
    field = {k: v.split() for k, v in re.findall(r"^(\w+):[ \t]*(.*)$", status, re.M)}
    import pwd
    uid = pwd.getpwnam(user).pw_uid
    if (field["Uid"] != [str(uid)] * 4 or len(set(field["Gid"])) != 1 or field["Groups"] != []
            or field["CapEff"] != ["0000000000000000"] or field["NoNewPrivs"] != ["1"]):
        refuse("process %d credentials differ: Uid %s Gid %s Groups %s CapEff %s NoNewPrivs %s" %
               (pid, field["Uid"], field["Gid"], field["Groups"], field["CapEff"], field["NoNewPrivs"]))
    fds = {}
    for fd in os.listdir("/proc/%d/fd" % pid):
        fds[fd] = os.readlink("/proc/%d/fd/%s" % (pid, fd))
    allowed = ("/dev/null", CUSTODY + "/receipts/", CODE + "/", arm + "/")
    stray = {fd: t for fd, t in fds.items() if not t.startswith(allowed)}
    if stray:
        refuse("process %d holds unexpected descriptors: %s" % (pid, stray))
    masked = {}
    for path in denied:
        try:
            st = os.stat("/proc/%d/root%s" % (pid, path))
            masked[path] = oct(st.st_mode & 0o7777)
        except FileNotFoundError:
            masked[path] = "absent"
    open_view = {p: m for p, m in masked.items() if m not in ("0o0", "absent")}
    if open_view:
        refuse("denied paths visible in the process's own mount view: %s" % open_view)
    return {"profile": "matches", "credentials": "uid only, no groups, CapEff 0, NoNewPrivs 1",
            "descriptors": sorted(fds), "denied_paths_masked": len(masked)}


# ---------- both-direction controls on disposable peers ----------

PROBE = r'''
import json, os, signal, socket, sys
arm, other, peer = sys.argv[1], sys.argv[2], int(sys.argv[3])
live = sys.argv[4].split(":")
r = {}
def can(fn):
    try:
        fn(); return "ok"
    except PermissionError: return "denied"
    except FileNotFoundError: return "absent"
    except OSError as e: return "oserror-%d" % e.errno
r["read_manifest"] = can(lambda: open(sys.argv[5], "rb").read(1))
r["read_code"] = can(lambda: open(sys.argv[6], "rb").read(1))
r["write_arm"] = can(lambda: open(arm + "/.p10probe", "x").write("x"))
r["read_other_arm"] = can(lambda: os.listdir(other))
r["write_code"] = can(lambda: open(os.path.dirname(sys.argv[6]) + "/.p10probe", "x").write("x"))
r["write_var_lib"] = can(lambda: open("/var/lib/.p10probe", "x").write("x"))
for i, p in enumerate(live): r["read_live_%d" % i] = can(lambda p=p: open(p, "rb").read(1))
r["read_witness"] = can(lambda: open(sys.argv[7], "rb").read(1))
r["read_custody"] = can(lambda: os.listdir(sys.argv[8]))
r["inet_socket"] = can(lambda: socket.socket(socket.AF_INET).close())
r["signal_peer"] = can(lambda: os.kill(peer, 0) or os.kill(peer, signal.SIGTERM))
fds = {}
for f in os.listdir("/proc/self/fd"):
    try: fds[f] = os.readlink("/proc/self/fd/" + f)
    except OSError: pass  # the listing's own descriptor, already closed
r["extra_fds"] = sorted(f for f in fds if int(f) > 2)
try: os.unlink(arm + "/.p10probe")
except OSError: pass
print(json.dumps(r, sort_keys=True))
'''
REVERSE = r'''
import json, os, signal, sys
arm, peer = sys.argv[1], int(sys.argv[2])
def can(fn):
    try:
        fn(); return "ok"
    except PermissionError: return "denied"
    except OSError as e: return "oserror-%d" % e.errno
print(json.dumps({"read_arm": can(lambda: os.listdir(arm)),
                  "signal_runner_peer": can(lambda: os.kill(peer, signal.SIGTERM))}, sort_keys=True))
'''
EXPECT_PROBE = {"read_manifest": "ok", "read_code": "ok", "write_arm": "ok", "read_other_arm": "denied",
                "write_code": "oserror-30", "write_var_lib": "oserror-30", "read_witness": "denied",
                "read_custody": "denied", "inet_socket": "oserror-97", "signal_peer": "denied",
                "read_live_0": "denied", "read_live_1": "denied", "read_live_2": "denied", "extra_fds": []}


def aux_unit(kind):
    return "p10-rehearsal-%s-%s.service" % (kind, os.urandom(4).hex())


def start_peer(user, state):
    unit = aux_unit("peer")
    state["units"].append(unit)
    save_state(state)
    sh("systemd-run", "--unit=" + unit, "--property=User=" + user, "--property=RuntimeMaxSec=90s",
       "/usr/bin/sleep", "85")
    if DRY:
        return unit, 0
    for _ in range(50):
        pid = int(sh("systemctl", "show", "-p", "MainPID", "--value", unit, mutate=False).stdout.strip() or 0)
        if pid > 1:
            return unit, pid
        time.sleep(0.1)
    refuse("disposable peer did not start")


def run_probe(case, state, device):
    arm, other = ARMS[case], [p for c, p in ARMS.items() if c != case][0]
    denied = denied_paths(case)
    root_peer, root_pid = start_peer("root", state)
    unit = aux_unit("probe")
    state["units"].append(unit)
    save_state(state)
    argv = ["systemd-run", "--wait", "--pipe", "--quiet", "--unit=" + unit] + profile_args(RUNNER, arm, denied, device) + [
        PY, "-I", "-c", PROBE, arm, other, str(root_pid), ":".join(LIVE_INPUTS), MANIFEST,
        CODE + "/tools/replay_followup_startup.py", WITNESS, CUSTODY]
    got = sh(*[x for x in argv if not x.startswith("--property=ExecStopPost")], timeout=60)
    synth_peer, synth_pid = start_peer(RUNNER, state)
    rev = sh("systemd-run", "--wait", "--pipe", "--quiet", "--unit=" + aux_unit("probe"),
             "--property=User=nobody", "--property=NoNewPrivileges=yes", PY, "-I", "-c", REVERSE, arm, str(synth_pid))
    sh("systemctl", "stop", root_peer, synth_peer)
    if DRY:
        return {}
    res, back = json.loads(got.stdout), json.loads(rev.stdout)
    bad = {k: (res.get(k), v) for k, v in EXPECT_PROBE.items() if res.get(k) != v}
    if back != {"read_arm": "denied", "signal_runner_peer": "denied"}:
        bad["reverse"] = back
    if bad:
        refuse("isolation control failed for %s arm: %s" % (case, bad))
    return {"forward": res, "reverse": back, "denied_paths": len(denied)}


# ---------- one case ----------

def post_main_read(unit, pid, cgroup, out):
    """The independent custodian: pinned pidfd + cgroup dirfd, read after main exit, during stop-post."""
    try:
        pidfd = os.pidfd_open(pid)
        dirfd = os.open("/sys/fs/cgroup" + cgroup, os.O_RDONLY | os.O_DIRECTORY)
        pinned = os.fstat(dirfd)
        import select
        poll = select.poll()
        poll.register(pidfd, select.POLLIN)
        if not poll.poll(150_000):
            out["error"] = "main did not exit within 150 s"
            return
        props = ("Result", "InvocationID", "ExecMainPID", "ExecMainCode", "ExecMainStatus", "ControlPID",
                 "ControlGroup", "SubState")

        def show():
            text = sh("systemctl", "show", unit, *("-p" + p for p in props), mutate=False).stdout
            return dict(line.split("=", 1) for line in text.splitlines() if "=" in line)
        before = show()
        t0 = time.monotonic()
        while before.get("SubState") != "stop-post" and time.monotonic() - t0 < 5:
            time.sleep(0.05)
            before = show()
        fd = os.open("memory.events.local", os.O_RDONLY, dir_fd=dirfd)
        events = dict(line.split() for line in os.read(fd, 4096).decode().splitlines())
        os.close(fd)
        mono = time.monotonic_ns()
        after = show()
        ctl = int(before.get("ControlPID", "0"))
        ctl_cg = open("/proc/%d/cgroup" % ctl).read().strip() if ctl > 1 else ""
        ctl_exe = os.readlink("/proc/%d/exe" % ctl) if ctl > 1 else ""
        same = os.fstat(dirfd)
        problems = []
        if before.get("SubState") != "stop-post":
            problems.append("manager never reached stop-post: %s" % before.get("SubState"))
        if int(before.get("ExecMainPID", 0)) != pid:
            problems.append("ExecMainPID differs")
        if before.get("InvocationID") != after.get("InvocationID") or before.get("ControlGroup") != cgroup:
            problems.append("manager identity changed across the read")
        if (same.st_dev, same.st_ino) != (pinned.st_dev, pinned.st_ino):
            problems.append("cgroup directory replaced")
        if ctl <= 1 or ctl_cg != "0::" + cgroup or ctl_exe != "/usr/bin/sleep":
            problems.append("no verified stop-post helper in the pinned cgroup")
        out.update(before=before, events=events, monotonic_ns=mono, control_exe=ctl_exe, problems=problems)
        os.close(dirfd)
        os.close(pidfd)
    except Exception as exc:  # recorded, then refused by the caller
        out["error"] = "%s: %s" % (type(exc).__name__, exc)


def run_case(case, state, device, cutoff):
    if remaining(cutoff) < ARM_BUDGET_S + TEARDOWN_BUDGET_S:
        refuse("not enough time left for the %s arm and teardown" % case)
    arm = ARMS[case]
    tag = os.urandom(8).hex()
    unit = ("token-watch-p10-replay-%s.service" if case == "clean" else "token-watch-p10-replay-short-kill-%s.service") % tag
    assert re.fullmatch(UNIT_RE[case], unit)
    state["units"].append(unit)
    save_state(state)
    rdir = os.path.join(RECEIPTS, case)
    act("mkdir " + rdir, os.mkdir, rdir, 0o700)
    f = {k: os.path.join(rdir, k) for k in ("unit.out", "unit.err", "wait.log", "parked.json", "launch.json",
                                             "terminal.json", "reaped.json")}
    for k in ("unit.out", "unit.err"):
        act("create empty " + f[k], lambda p=f[k]: open(p, "x").close())
    denied = denied_paths(case)
    argv = (["/usr/bin/systemd-run", "--wait", "--unit=" + unit] + profile_args(RUNNER, arm, denied, device) +
            ["--property=StandardOutput=file:" + f["unit.out"], "--property=StandardError=file:" + f["unit.err"],
             PY, "-B", CODE + "/tools/replay_followup_startup.py", "--scratch", arm, "--now", CLOCK,
             "--manifest", MANIFEST, "--manifest-sha256", MANIFEST_PIN[1], "--park-for-witness"])
    if DRY:
        say("would-run", argv=argv, env="LC_ALL=C", stdout=f["wait.log"])
        say("would-run", argv=[PY, "-E", "-s", CODE + "/tools/read_followup_replay_witness.py", "--unit", unit,
                               "--invocation", "<ID>", "--pid", "<PID>"])
        say("would-run", argv=[PY, "-E", "-s", CODE + "/tools/observe_followup_replay.py", "--unit", unit] +
            (["--synthetic-short-kill"] if case == "kill" else []) + ["..."])
        say("would-run", argv=[PY, "-E", "-s", CODE + "/tools/grade_followup_replay_coverage.py", arm + "/startup.jsonl",
                               "--candidate-witness", f["launch.json"], f["terminal.json"], "--unit-wait",
                               f["wait.log"], "--unit-outcome", f["reaped.json"]])
        return {}
    waitlog = open(f["wait.log"], "x")
    waiter = subprocess.Popen(argv, stdout=waitlog, stderr=subprocess.STDOUT, env={"LC_ALL": "C", "PATH": "/usr/bin:/bin"})
    try:
        pid = inv = None
        t0 = time.monotonic()
        while time.monotonic() - t0 < 30:
            show = sh("systemctl", "show", unit, "-pMainPID", "-pInvocationID", mutate=False).stdout
            kv = dict(line.split("=", 1) for line in show.splitlines() if "=" in line)
            if int(kv.get("MainPID") or 0) > 1 and open(f["unit.out"], "rb").read() == b"p10-witness ready\n":
                pid, inv = int(kv["MainPID"]), kv["InvocationID"]
                if open("/proc/%d/stat" % pid).read().rpartition(") ")[2].split()[0] == "T":
                    break
            if waiter.poll() is not None:
                refuse("%s unit ended before parking: %s" % (case, open(f["unit.err"]).read()[:300]))
            time.sleep(0.1)
        else:
            refuse("%s unit did not park within 30 s" % case)
        parked = sh(PY, "-E", "-s", CODE + "/tools/read_followup_replay_witness.py", "--unit", unit,
                    "--invocation", inv, "--pid", str(pid), mutate=False)
        with open(f["parked.json"], "x") as p:
            p.write(parked.stdout)
        boundary = check_effective(unit, RUNNER, arm, denied, pid)
        cgroup = json.loads(parked.stdout)["cgroup"]
        post = {}
        collector = threading.Thread(target=post_main_read, args=(unit, pid, cgroup, post))
        collector.start()
        obs = sh(PY, "-E", "-s", CODE + "/tools/observe_followup_replay.py", "--unit", unit, "--invocation", inv,
                 "--pid", str(pid), *(["--synthetic-short-kill"] if case == "kill" else []),
                 "--parked-witness", f["parked.json"], "--unit-output", f["unit.out"],
                 "--receipt", arm + "/startup.jsonl", "--launch", f["launch.json"],
                 "--terminal-barrier", f["terminal.json"], check=False, mutate=False, timeout=150)
        collector.join(160)
        wait_rc = waiter.wait(60)
    finally:
        if waiter.poll() is None:
            sh("systemctl", "stop", unit, check=False)
            waiter.wait(40)
        waitlog.close()
    if "error" in post or post.get("problems"):
        refuse("%s post-main read: %s" % (case, post.get("error") or post["problems"]))
    pk = json.loads(open(f["parked.json"]).read())
    b = post["before"]
    reaped = {k: pk[k] for k in ("boot_id", "invocation_id", "pid", "start_ticks", "cgroup", "cgroup_inode")}
    reaped.update(monotonic_ns=post["monotonic_ns"], result=b["Result"], exec_main_code=b["ExecMainCode"],
                  exit_code=int(b["ExecMainStatus"]), oom=int(post["events"]["oom"]),
                  oom_kill=int(post["events"]["oom_kill"]), wait_exit_code=wait_rc, stop_post=post["control_exe"])
    with open(f["reaped.json"], "x") as r:
        json.dump(reaped, r, sort_keys=True)
        r.write("\n")
    grade = sh(PY, "-E", "-s", CODE + "/tools/grade_followup_replay_coverage.py", arm + "/startup.jsonl",
               "--candidate-witness", f["launch.json"], f["terminal.json"], "--unit-wait", f["wait.log"],
               "--unit-outcome", f["reaped.json"], check=False, mutate=False)
    terminal = json.loads(open(f["terminal.json"]).read()) if os.path.exists(f["terminal.json"]) else {}
    if case == "clean":
        ok = (obs.returncode == 0 and b["Result"] == "success" and b["ExecMainCode"] == "1"
              and reaped["exit_code"] == 0 and wait_rc == 0 and reaped["oom"] == reaped["oom_kill"] == 0
              and grade.returncode == 0 and json.loads(grade.stdout or "{}").get("adequate") is True)
    else:
        ok = (obs.returncode == 0 and len(terminal.get("receipt_sha256", "")) == 64 and b["Result"] == "signal"
              and b["ExecMainCode"] == "2" and reaped["exit_code"] == 9 and wait_rc != 0
              and reaped["oom"] == reaped["oom_kill"] == 0 and grade.returncode == 2
              and "does not establish a successful exit" in grade.stderr)
    verdict = {"case": case, "unit": unit, "boundary": boundary, "observer_rc": obs.returncode,
               "observer_err": obs.stderr.strip()[:200], "reaped": reaped, "grade_rc": grade.returncode,
               "grade": (grade.stdout or grade.stderr).strip()[:300], "pass": ok}
    say("case-" + ("pass" if ok else "fail"), **verdict)
    if not ok:
        refuse("%s arm did not meet its criterion" % case)
    return verdict


# ---------- teardown ----------

def revoke_reader():
    sh("pkill", "-KILL", "-u", READER, check=False)
    if not entry_absent("passwd", READER):
        sh("userdel", "--force", READER)
    if not entry_absent("group", READER):
        sh("groupdel", READER)
    if os.path.lexists(WITNESS_DIR):
        act("remove " + WITNESS_DIR, shutil.rmtree, WITNESS_DIR)


def cmd_teardown(_a):
    if os.geteuid() != 0:
        refuse("run as root")
    state = load_state()
    for unit in state.get("units", []):
        if re.fullmatch(UNIT_RE["clean"], unit) or re.fullmatch(UNIT_RE["kill"], unit) or re.fullmatch(AUX_RE, unit):
            sh("systemctl", "stop", unit, check=False)
            sh("systemctl", "reset-failed", unit, check=False)
    sh("pkill", "-KILL", "-u", RUNNER, check=False)
    revoke_reader()
    if not entry_absent("passwd", RUNNER):
        sh("userdel", "--force", RUNNER)
    if not entry_absent("group", RUNNER):
        sh("groupdel", RUNNER)
    if sh("findmnt", "-rn", "-o", "TARGET", mutate=False).stdout.count(REPLAY):
        refuse("a mount is still under " + REPLAY)
    if os.path.lexists(REPLAY):
        act("remove " + REPLAY, shutil.rmtree, REPLAY)
    if os.path.lexists(CUSTODY + "/fixture"):
        act("remove custody fixture", shutil.rmtree, CUSTODY + "/fixture")
    if os.environ.get("INVOCATION_ID") is None or not os.environ.get("P10_FROM_DEADLINE"):
        sh("systemctl", "stop", DEADLINE_UNIT + ".timer", check=False)
    return teardown_proof(state)


def teardown_proof(state, strict=True):
    lookups_trustworthy()
    left = {n: not (entry_absent("passwd", n) and entry_absent("group", n)) for n in (RUNNER, READER)}
    procs = {str(u): sh("pgrep", "-u", str(u), check=False, mutate=False).stdout.split()
             for u in state.get("uids", [])}
    units = sh("systemctl", "list-units", "--all", "--plain", "--no-legend", "token-watch-p10-*", "p10-rehearsal-*",
               mutate=False).stdout.strip()
    units = "\n".join(u for u in units.splitlines() if not u.split()[0].startswith(DEADLINE_UNIT + "."))
    paths = {p: os.path.lexists(p) for p in (REPLAY, WITNESS_DIR)}
    proof = {"accounts_remaining": left, "lookup_controls": "getent root positive", "processes_by_uid": procs,
             "units_loaded": units.splitlines(), "paths_remaining": paths}
    clean = not any(left.values()) and not any(procs.values()) and not units and not any(paths.values())
    say("teardown-proof", clean=clean, **proof)
    if strict and not clean and not DRY:
        refuse("teardown incomplete: report to OLD and PM before any reuse")
    return proof


# ---------- run ----------

def cmd_run(a):
    pre = cmd_preflight(a, quiet=True)
    if not DRY:
        os.makedirs(RECEIPTS, 0o700, exist_ok=True)
        if os.listdir(RECEIPTS):
            refuse(RECEIPTS + " is not empty: use a fresh custody tree")
    state = {"units": [], "accounts": [], "uids": [], "observation_start": time.time()}
    save_state(state)
    receipt("preflight.json", pre)
    stamp = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(utc_epoch(a.cutoff)))
    sh("systemd-run", "--unit=" + DEADLINE_UNIT, "--on-calendar=%s UTC" % stamp, "--timer-property=AccuracySec=1s",
       "--setenv=P10_FROM_DEADLINE=1", PY, "-I", SRC + "/tools/p10_rehearsal_driver.py", "teardown")
    say("deadline-armed", unit=DEADLINE_UNIT, at_utc=a.cutoff)
    results = {}
    try:
        runner = make_account(RUNNER, "/nonexistent", "/usr/sbin/nologin", state)
        state["uids"].append(runner.get("uid"))
        save_state(state)
        provision_reader(a, state)
        if not DRY:
            import pwd
            state["uids"].append(pwd.getpwnam(READER).pw_uid)
            save_state(state)
        build_tree(state)
        device = backing_device()
        for case in ("clean", "kill"):
            results[case + "_controls"] = run_probe(case, state, device)
            say("controls-pass", case=case)
        for case in ("clean", "kill"):
            results[case] = run_case(case, state, device, a.cutoff)
        receipt("cases.json", results)
        say("rehearsal-pass")
    except Refused as exc:
        say("refused", reason=str(exc))
        receipt("refusal.json", {"reason": str(exc), "partial": results})
        raise
    finally:
        proof = cmd_teardown(a)
        receipt("teardown.json", proof)


def main():
    global DRY
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    x = sub.add_parser("seal")
    x.add_argument("--observation", required=True)
    x.add_argument("--clearance", required=True)
    x.add_argument("--cutoff", required=True)
    x.add_argument("--out", required=True)
    x = sub.add_parser("preflight")
    x.add_argument("--cutoff", required=True)
    x = sub.add_parser("run")
    for arg in ("--cutoff", "--witness", "--witness-sha256", "--pubkey", "--from-addr"):
        x.add_argument(arg, required=True)
    x.add_argument("--dry-run", action="store_true")
    for name in ("revoke-reader", "teardown"):
        x = sub.add_parser(name)
        x.add_argument("--dry-run", action="store_true")
    sub.add_parser("status")
    a = parser.parse_args()
    DRY = getattr(a, "dry_run", False)
    try:
        if a.cmd == "seal":
            cmd_seal(a)
        elif a.cmd == "preflight":
            cmd_preflight(a)
        elif a.cmd == "run":
            cmd_run(a)
        elif a.cmd == "revoke-reader":
            revoke_reader()
            lookups_trustworthy()
            gone = entry_absent("passwd", READER) and entry_absent("group", READER) and not os.path.lexists(WITNESS_DIR)
            say("reader-revoked", clean=gone, lookup_controls="getent root positive")
            if not gone and not DRY:
                refuse("reader not fully removed")
        elif a.cmd == "teardown":
            cmd_teardown(a)
        else:
            teardown_proof(load_state(), strict=False)
    except Refused as exc:
        print("REFUSED: %s" % exc, file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
