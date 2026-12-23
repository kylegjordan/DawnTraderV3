#!/usr/bin/python3 -I
"""KD-250 #686 P1 custody admin tool. Run as root on staging by INFRA only.

  seal      --observation ID --inventory FILE   copy each listed source into a private sealed set, restore it from the
                                                sealed set only into a second private set, write and seal the manifest,
                                                print the manifest SHA-256
  fixture   --observation ID --kind match|mismatch
                                                the same, from disposable synthetic sources; `mismatch` changes one byte
                                                of one restored copy (same length) before sealing
  install   --from DIR                          copy entry point, comparator and this tool into /usr/local/lib/kd250
                                                (root-owned, 0755), print their sha256 for comparison with the git blobs
  provision --pubkey FILE --from-addr IP --cutoff UTC
                                                temporary non-admin account + one restricted key + independent revoke timer;
                                                refuses unless sshd's effective config for that user and address is the
                                                reviewed one
  arm       --observation ID --manifest-sha256 HEX --cutoff UTC
                                                point the forced entry point at one observation
  revoke                                        end every session of the account, remove key, arming file, account, timer
  status                                        read-only report of all of the above
  teardown                                      after revoke: remove /usr/local/lib/kd250, /etc/kd250 and the claims, keep
                                                the sealed sets (OLD's P4), print the removal proof

One-use scaffolding with a cutoff (Langston 1585175761868820632 item 5): not enrolled in the dt-install drift pins and
not a reviewer route; its discharge is the teardown removal proof, not an install pin.

A refused graded verify is recovered with a NEW observation id and a fresh seal, never by unlinking a claim; if a
claim is ever unlinked, that is posted with the reason (Langston 1585189862477275249). The revoke timer is transient
and does not survive a reboot: after any staging restart inside the window, read `status` and run `revoke` by hand.

Nothing here reads, prints or transfers member CONTENTS; output is identities, lengths, digests and paths.
The inventory is OLD's reviewed before-list of the canonical weights file and its retained generations, one
absolute path per line. Sources are only read.
"""

import argparse
import calendar
import hashlib
import json
import os
import pwd
import re
import shutil
import stat
import subprocess
import sys
import time

ACCOUNT = "kd250v"
HOME = "/var/lib/kd250v"
ROOT = "/var/lib/kd250"
CLAIMS = ROOT + "/claims"
ETC = "/etc/kd250"
ARMING = ETC + "/armed.json"
LIB = "/usr/local/lib/kd250"
ENTRY = LIB + "/kd250_entry.py"
COMPARATOR = LIB + "/verify-686-p1-restore.py"
UNIT = "kd250-revoke"
EXPECTED_SSHD = {"pubkeyauthentication": "yes", "passwordauthentication": "no", "kbdinteractiveauthentication": "no",
                 "forcecommand": "none", "authorizedkeyscommand": "none", "authorizedprincipalsfile": "none",
                 "authorizedprincipalscommand": "none", "trustedusercakeys": "none", "permituserenvironment": "no",
                 "strictmodes": "yes", "authorizedkeysfile": ".ssh/authorized_keys .ssh/authorized_keys2"}
ABSENT_SSHD = ("allowusers", "denyusers", "allowgroups", "denygroups")   # must not be set at all
OBS = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,63}")
UTC = re.compile(r"(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z")
BLOCK = 64 * 1024


def die(msg, code=2):
    print("REFUSED: " + msg)
    sys.exit(code)


def run(*argv, check=True):
    p = subprocess.run(list(argv), capture_output=True, text=True)
    if check and p.returncode:
        die("%s exited %d: %s" % (argv[0], p.returncode, p.stderr.strip()[:200]))
    return p


def account_gid():
    try:
        return pwd.getpwnam(ACCOUNT).pw_gid
    except KeyError:
        die("account %s does not exist: provision first" % ACCOUNT)


def digest_of(path):
    h, n = hashlib.sha256(), 0
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(BLOCK), b""):
            h.update(chunk)
            n += len(chunk)
    return n, h.hexdigest()


def stable_source(path):
    st = os.lstat(path)
    if not stat.S_ISREG(st.st_mode) or st.st_nlink != 1:
        die("source is not a single-link regular file: %s" % path)
    return st


def copy_exact(src, dst):
    with open(src, "rb") as a, open(dst, "xb") as b:
        shutil.copyfileobj(a, b, BLOCK)
        b.flush()
        os.fsync(b.fileno())


def lock_tree(directory, gid, members):
    for name in members:
        p = os.path.join(directory, name)
        os.chown(p, 0, gid)
        os.chmod(p, 0o640)
    os.chown(directory, 0, gid)
    os.chmod(directory, 0o750)
    run("chattr", "+i", *[os.path.join(directory, n) for n in members])
    run("chattr", "+i", directory)


def build(observation, sources, mutate=False):
    if not OBS.fullmatch(observation):
        die("observation id must match %s" % OBS.pattern)
    gid = account_gid()
    sealed, restored = "%s/%s.sealed" % (ROOT, observation), "%s/%s.restored" % (ROOT, observation)
    manifest = "%s/%s.manifest.json" % (ROOT, observation)
    for p in (sealed, restored, manifest):
        if os.path.lexists(p):
            die("%s exists: an observation is sealed once" % p)
    ids = [os.path.basename(s) for s in sources]
    if len(set(ids)) != len(ids) or not all(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,127}", i) for i in ids):
        die("member ids (basenames) must be unique and match the comparator's id rule")
    os.makedirs(ROOT, mode=0o755, exist_ok=True)
    os.mkdir(sealed, 0o700)
    os.mkdir(restored, 0o700)
    members, seen = [], []
    for src, mid in zip(sources, ids):
        before = stable_source(src)
        n0, d0 = digest_of(src)
        copy_exact(src, os.path.join(sealed, mid))
        n1, d1 = digest_of(src)
        after = stable_source(src)
        if (n0, d0) != (n1, d1) or (before.st_ino, before.st_mtime_ns) != (after.st_ino, after.st_mtime_ns):
            die("source changed during the copy (writer not excluded): %s" % src)
        if digest_of(os.path.join(sealed, mid)) != (n0, d0):
            die("sealed copy differs from its source: %s" % mid)
        members.append({"id": mid, "bytes": n0, "sha256": d0, "source": src,
                        "acquired_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
        seen.append((src, before.st_ino, before.st_mtime_ns, n0, d0))
    # before/after across the WHOLE copy, not only around each member (Langston, OLD's hold): every source re-read
    # after the last member sealed must still be the bytes and the file it was
    for src, ino, mtime, n0, d0 in seen:
        st = stable_source(src)
        if digest_of(src) != (n0, d0) or (st.st_ino, st.st_mtime_ns) != (ino, mtime):
            die("source changed while the set was being copied (writer not excluded): %s" % src)
    for m in members:                       # the restore reads the SEALED set only, never a source
        copy_exact(os.path.join(sealed, m["id"]), os.path.join(restored, m["id"]))
    if mutate:                              # fixture only: same length, one byte different, first member
        p = os.path.join(restored, members[0]["id"])
        with open(p, "r+b") as f:
            b = f.read(1)
            f.seek(0)
            f.write(bytes([(b[0] ^ 0x01) if b else 0x01]))
    doc = {"observation_id": observation, "kd": "KD-250", "issue": "#686 P1",
           "sealed_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "members": members}
    body = (json.dumps(doc, indent=1, sort_keys=True) + "\n").encode()
    with open(manifest, "xb") as f:
        f.write(body)
    ids_only = [m["id"] for m in members]
    lock_tree(sealed, gid, ids_only)
    lock_tree(restored, gid, ids_only)
    os.chown(manifest, 0, gid)
    os.chmod(manifest, 0o640)
    run("chattr", "+i", manifest)
    print(json.dumps({"observation": observation, "members": len(members), "manifest": manifest,
                      "manifest_sha256": hashlib.sha256(body).hexdigest(), "sealed": sealed, "restored": restored}))


def cmd_seal(a):
    with open(a.inventory, encoding="utf-8") as f:
        sources = [l.strip() for l in f if l.strip() and not l.startswith("#")]
    if not sources or not all(os.path.isabs(s) for s in sources):
        die("inventory must list absolute source paths, one per line")
    if a.observation.startswith("fixture-"):
        die("'fixture-' ids are reserved for fixtures (teardown --remove-fixtures deletes them)")
    build(a.observation, sources)


def cmd_fixture(a):
    if not a.observation.startswith("fixture-"):
        die("fixture observation ids start with 'fixture-' (teardown lists and removes them by that prefix)")
    src = "%s/fixture-src-%s" % (ROOT, a.observation)
    os.makedirs(src, mode=0o700)
    for i, size in enumerate((854, 70000)):          # one small, one past the comparator's 64 KiB block
        with open("%s/fixture_member_%d.json" % (src, i), "wb") as f:
            f.write(os.urandom(size))
    build(a.observation, sorted("%s/%s" % (src, n) for n in os.listdir(src)), mutate=(a.kind == "mismatch"))
    shutil.rmtree(src)


def utc_arg(s):
    m = UTC.fullmatch(s)
    if not m:
        die("cutoff must be YYYY-MM-DDTHH:MM:SSZ")
    if m.group(6) != "00":
        die("cutoff must be on a whole minute (sshd expiry-time has minute resolution)")
    if calendar.timegm(time.strptime(s, "%Y-%m-%dT%H:%M:%SZ")) <= time.time():
        die("cutoff is not in the future")
    return m


def effective_sshd(addr):
    text = run("sshd", "-T", "-C", "user=%s,host=kd250-check,addr=%s" % (ACCOUNT, addr)).stdout
    got = {}
    for line in text.splitlines():
        k, _, v = line.partition(" ")
        if k in EXPECTED_SSHD:
            got[k] = v.strip()
    bad = {k: got.get(k) for k, v in EXPECTED_SSHD.items() if got.get(k) != v}
    for line in text.splitlines():
        k, _, v = line.partition(" ")
        if k in ABSENT_SSHD:
            bad[k] = v.strip()
    if bad:
        die("sshd effective config for %s from %s differs from the reviewed one: %s" % (ACCOUNT, addr, bad))
    return got


def cmd_install(a):
    names = {"kd250_entry.py": ENTRY, "verify-686-p1-restore.py": COMPARATOR, "kd250_admin.py": LIB + "/kd250_admin.py"}
    os.makedirs(LIB, mode=0o755, exist_ok=True)
    os.chown(LIB, 0, 0)
    os.chmod(LIB, 0o755)
    out = {}
    for name, dest in names.items():
        src = os.path.join(a.src, name)
        tmp = dest + ".tmp"
        shutil.copyfile(src, tmp)
        os.chown(tmp, 0, 0)
        os.chmod(tmp, 0o755)
        os.replace(tmp, dest)
        out[dest] = digest_of(dest)[1]
    print(json.dumps(out, indent=1, sort_keys=True))


def cmd_teardown(_a):
    try:
        pwd.getpwnam(ACCOUNT)
        die("account %s still exists: revoke first" % ACCOUNT)
    except KeyError:
        pass
    for p in (LIB, ETC, CLAIMS, HOME):
        if os.path.isdir(p):
            shutil.rmtree(p)
    names = sorted(os.listdir(ROOT)) if os.path.isdir(ROOT) else []
    fixtures = [n for n in names if n.startswith("fixture-")]
    if _a.remove_fixtures:
        for n in fixtures:                  # sealed fixtures are chattr +i: lift it, then remove
            p = os.path.join(ROOT, n)
            run("chattr", "-R", "-i", p) if os.path.isdir(p) else run("chattr", "-i", p)
            shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
        names = sorted(os.listdir(ROOT))
        fixtures = [n for n in names if n.startswith("fixture-")]
    left = [p for p in (LIB, ETC, CLAIMS, HOME, ARMING, ENTRY, COMPARATOR) if os.path.lexists(p)]
    print(json.dumps({"removed": [LIB, ETC, CLAIMS, HOME], "still_present": left, "fixture_sets_left": fixtures,
                      "sealed_sets_kept": [n for n in names if not n.startswith("fixture-")]}, sort_keys=True))
    sys.exit(1 if left else 0)


def cmd_provision(a):
    m = utc_arg(a.cutoff)
    if not re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", a.from_addr):
        die("--from-addr must be one IPv4 address (the reader's observed source)")
    if not os.path.exists(ENTRY) or not os.path.exists(COMPARATOR):
        die("install first")
    key = open(a.pubkey, encoding="ascii").read().strip()
    if "\n" in key or not re.fullmatch(r"ssh-ed25519 [A-Za-z0-9+/=]+( [\x21-\x7e]{1,64})?", key):
        die("exactly one ssh-ed25519 public key line expected")
    try:
        pwd.getpwnam(ACCOUNT)
        die("account %s already exists: revoke first" % ACCOUNT)
    except KeyError:
        pass
    # a real shell: sshd runs command= through it; nologin would make every login fail closed for the wrong reason
    run("useradd", "--system", "--user-group", "--no-create-home", "--home-dir", HOME, "--shell", "/bin/sh", ACCOUNT)
    try:
        provision_rest(a, m, key)
    except BaseException:
        # any failure after useradd (die raises SystemExit) must not leave a live key with no revoke timer
        print("PROVISION FAILED after the account was created: revoking first")
        out, ok = revoke_state()
        print(json.dumps(out, sort_keys=True))
        raise


def provision_rest(a, m, key):
    # key is the value validated in cmd_provision; never re-read the file (a swap between reads would bypass the check)
    run("passwd", "--lock", ACCOUNT)
    gid = account_gid()
    for d in (HOME, HOME + "/.ssh"):
        os.makedirs(d, mode=0o755, exist_ok=True)
        os.chown(d, 0, 0)
        os.chmod(d, 0o755)
    os.makedirs(CLAIMS, mode=0o1770, exist_ok=True)
    os.chown(CLAIMS, 0, gid)
    # 1770: the account (group) may create its claim. Sticky bars removal by NON-owners only; the account OWNS its
    # claim and could remove it with a shell. What prevents that is the forced command: the key never gets a shell.
    os.chmod(CLAIMS, 0o1770)
    expiry = "%s%s%s%s%sZ" % m.group(1, 2, 3, 4, 5)
    # restrict FIRST: agent and TCP forwarding are on globally (sshd -T 05:56Z), so it is load-bearing
    line = 'restrict,from="%s",expiry-time="%s",command="%s" %s\n' % (a.from_addr, expiry, ENTRY, key)
    ak = HOME + "/.ssh/authorized_keys"
    with open(ak, "w", encoding="ascii") as f:
        f.write(line)
    os.chown(ak, 0, 0)
    os.chmod(ak, 0o644)
    if os.path.lexists(HOME + "/.ssh/authorized_keys2"):
        die("authorized_keys2 exists for the account")
    sshd = effective_sshd(a.from_addr)
    cal = "%s-%s-%s %s:%s:%s UTC" % m.group(1, 2, 3, 4, 5, 6)
    # finite start timeout (an infinite one hangs silently); remain-after-exit keeps ExecMainStatus readable
    run("systemd-run", "--unit", UNIT, "--on-calendar", cal, "--timer-property=AccuracySec=1s",
        "--property=TimeoutStartSec=60", "--remain-after-exit",
        "/usr/bin/python3", "-I", LIB + "/kd250_admin.py", "revoke")
    fp = run("ssh-keygen", "-lf", ak).stdout.strip()
    print(json.dumps({"account": ACCOUNT, "uid": pwd.getpwnam(ACCOUNT).pw_uid, "gid": gid, "key_fingerprint": fp,
                      "expiry_time": expiry, "from": a.from_addr, "revoke_timer": UNIT + ".timer", "revoke_at": cal,
                      "sshd_effective": sshd}))


def cmd_arm(a):
    utc_arg(a.cutoff)
    if not OBS.fullmatch(a.observation) or not re.fullmatch(r"[0-9a-f]{64}", a.manifest_sha256):
        die("bad observation or digest")
    doc = {"observation": a.observation, "manifest": "%s/%s.manifest.json" % (ROOT, a.observation),
           "manifest_sha256": a.manifest_sha256, "sealed": "%s/%s.sealed" % (ROOT, a.observation),
           "restored": "%s/%s.restored" % (ROOT, a.observation), "cutoff_utc": a.cutoff, "claim_dir": CLAIMS,
           "comparator": COMPARATOR}
    for k in ("manifest", "sealed", "restored"):
        if not os.path.exists(doc[k]):
            die("%s missing: seal first" % doc[k])
    if digest_of(doc["manifest"])[1] != a.manifest_sha256:
        die("manifest digest does not match --manifest-sha256: nothing armed, no claim spent")
    os.makedirs(ETC, mode=0o755, exist_ok=True)
    tmp = ARMING + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(doc, f, sort_keys=True)
    os.chown(tmp, 0, 0)
    os.chmod(tmp, 0o644)
    os.replace(tmp, ARMING)
    print(json.dumps({"armed": a.observation, "cutoff_utc": a.cutoff}))


def revoke_state():
    """Every removal step runs whatever an earlier one did; nothing here can abort. The state check is always read."""
    out, errors = {"sessions_left": []}, []
    try:
        try:
            uid = pwd.getpwnam(ACCOUNT).pw_uid
        except KeyError:
            uid = None
        if uid is not None:
            run("pkill", "-KILL", "-u", ACCOUNT, check=False)
            time.sleep(1)
            out["sessions_left"] = run("pgrep", "-u", ACCOUNT, check=False).stdout.split()
            try:
                os.remove(HOME + "/.ssh/authorized_keys")
            except FileNotFoundError:
                pass
            except OSError as e:
                errors.append("authorized_keys: %s" % e)
            p = run("userdel", "--force", ACCOUNT, check=False)
            if p.returncode:
                errors.append("userdel exited %d: %s" % (p.returncode, p.stderr.strip()[:200]))
        try:
            os.remove(ARMING)
        except FileNotFoundError:
            pass
        except OSError as e:
            errors.append("arming: %s" % e)
        run("systemctl", "stop", UNIT + ".timer", check=False)
    except Exception as e:                  # noqa: BLE001 - the proof below must still print
        errors.append("%s: %s" % (type(e).__name__, e))
    finally:
        try:
            pwd.getpwnam(ACCOUNT)
            out["account"] = "STILL PRESENT"
        except KeyError:
            out["account"] = "absent"
        out["authorized_keys"] = "present" if os.path.lexists(HOME + "/.ssh/authorized_keys") else "absent"
        out["arming"] = "present" if os.path.lexists(ARMING) else "absent"
        out["errors"] = errors
    ok = out["account"] == "absent" and out["authorized_keys"] == "absent" and not out["sessions_left"]
    return out, ok


def cmd_revoke(_a):
    out, ok = revoke_state()
    print(json.dumps(out, sort_keys=True))
    sys.exit(0 if ok else 1)


def cmd_status(_a):
    try:
        e = pwd.getpwnam(ACCOUNT)
        acct = {"uid": e.pw_uid, "gid": e.pw_gid, "groups": run("id", "-Gn", ACCOUNT).stdout.split()}
    except KeyError:
        acct = "absent"
    ak = HOME + "/.ssh/authorized_keys"
    print(json.dumps({"account": acct,
                      "authorized_keys": run("ssh-keygen", "-lf", ak, check=False).stdout.strip() or "absent",
                      "armed": json.load(open(ARMING)) if os.path.exists(ARMING) else "absent",
                      "timer": run("systemctl", "is-active", UNIT + ".timer", check=False).stdout.strip(),
                      "revoke_service": run("systemctl", "show", UNIT + ".service", "-p", "ExecMainStatus", "-p",
                                            "Result", "-p", "ActiveState", check=False).stdout.split(),
                      "claims": sorted(os.listdir(CLAIMS)) if os.path.isdir(CLAIMS) else [],
                      "sets": sorted(os.listdir(ROOT)) if os.path.isdir(ROOT) else []}, sort_keys=True, indent=1))


def main():
    if os.geteuid() != 0:
        die("run as root")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="cmd", required=True)
    x = s.add_parser("seal"); x.add_argument("--observation", required=True); x.add_argument("--inventory", required=True)
    x = s.add_parser("fixture"); x.add_argument("--observation", required=True)
    x.add_argument("--kind", choices=("match", "mismatch"), required=True)
    x = s.add_parser("install"); x.add_argument("--from", dest="src", required=True)
    x = s.add_parser("provision"); x.add_argument("--pubkey", required=True); x.add_argument("--cutoff", required=True)
    x.add_argument("--from-addr", required=True)
    x = s.add_parser("arm"); x.add_argument("--observation", required=True)
    x.add_argument("--manifest-sha256", required=True); x.add_argument("--cutoff", required=True)
    s.add_parser("revoke"); s.add_parser("status")
    x = s.add_parser("teardown"); x.add_argument("--remove-fixtures", action="store_true")
    a = p.parse_args()
    {"seal": cmd_seal, "fixture": cmd_fixture, "install": cmd_install, "provision": cmd_provision, "arm": cmd_arm,
     "revoke": cmd_revoke, "status": cmd_status, "teardown": cmd_teardown}[a.cmd](a)


if __name__ == "__main__":
    main()
