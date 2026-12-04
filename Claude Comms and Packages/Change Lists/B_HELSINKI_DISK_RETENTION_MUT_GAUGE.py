#!/usr/bin/env python3
"""Mutation run for helsinki-disk-gauge. Each mutant replaces ONE line (by number), the patch is confirmed applied,
then the test runs against the mutant. Judged by EXIT CODE only: 0 = SURVIVED, anything else = killed."""
import os, subprocess, sys

D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, "helsinki-disk-gauge")
TEST = os.path.join(D, "test_helsinki_disk_gauge.py")
MUT = os.path.join(D, "mutant-gauge")

# (line, substring that must be on that line, replacement line)
MUTANTS = [
    (80, 'getattr(os, "O_NOATIME", 0)', 'DIR_FLAGS = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_CLOEXEC'),
    (131, 'acc["partial"] = True', '                acc["partial"] = False'),
    (134, 'follow_symlinks=False', '                st = e.stat(follow_symlinks=True)'),
    (138, 'st.st_blocks * 512', '            acc["alloc"] += st.st_size'),
    (203, 'follow_symlinks=False', '                    st = e.stat(follow_symlinks=True)'),
    (207, 'owner_name(st.st_uid)', '                acc = out["other"]'),
    (298, 'rc == 1 and', '    return rc == 1'),
    (319, '_not_found(rc, err, alert_id)', '    if False:'),
    (321, 'return False', '    return True, "RESOLVE FAILED %s rc=%d %s" % (alert_id, rc, err.strip()[:120])'),
    (333, 'bavail < threshold', '    if bavail <= threshold - HYST_B:'),
    (342, 'return failure, True', '            return failure, False'),
    (344, 'save_state(st)', '        pass'),
    (346, 'threshold + HYST_B', '    if bavail > threshold:'),
    (351, 'st[field] = None', '            pass'),
    (353, 'return note, not ok', '        return note, False'),
    (368, 'left_h >= HEARTBEAT_REARM_BELOW_H', '        if True:'),
    (376, 'return "; ".join(notes), True', '            pass'),
    (387, 'triggers_at=fire', '        triggers_at=None)'),
    (407, 'return 4', '        return 0'),
    (430, 'disk["bavail"] < lv[1]', '                if False:'),
    (431, 'level_alert(st, lv, disk, None)', '                    note, _ = level_alert(st, lv, disk, "x")'),
    (433, 'return 3', '        return 0'),
    (441, 'HYST_B', '            active = active or disk["bavail"] < lv[1]'),
    (447, 'if failed:', '    if False:'),
    (449, 'else:', '    if True:'),
    (450, 'heartbeat(st, evidence, status)', '        notes["heartbeat"], failed = heartbeat(st, evidence, status)[0], False'),
    (459, 'return 3', '        return 0'),
    (460, 'return 1 if active else 0', '    return 0'),
]

src = open(SRC).read().split(chr(10))
survived = []
for ln, must, repl in MUTANTS:
    line = src[ln - 1]
    if must not in line:
        print("NOT APPLIED line %d: expected %r, found %r" % (ln, must, line))
        survived.append((ln, "NOT APPLIED"))
        continue
    m = list(src)
    m[ln - 1] = repl
    open(MUT, "w").write(chr(10).join(m))
    if open(MUT).read().split(chr(10))[ln - 1] != repl:
        print("PATCH DID NOT LAND line %d" % ln)
        survived.append((ln, "NOT LANDED"))
        continue
    env = dict(os.environ, GAUGE_PATH=MUT)
    p = subprocess.run([sys.executable, "-I", TEST], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                       timeout=600)
    verdict = "SURVIVED" if p.returncode == 0 else "killed (exit %d)" % p.returncode
    print("line %3d %-18s %s" % (ln, verdict, repl.strip()[:70]))
    if p.returncode == 0:
        survived.append((ln, repl.strip()))
os.remove(MUT)
# control: the unmutated source must pass, or every kill above is meaningless
env = dict(os.environ, GAUGE_PATH=SRC)
c = subprocess.run([sys.executable, "-I", TEST], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print("CONTROL unmutated exit %d" % c.returncode)
print("SURVIVORS %d of %d: %s" % (len(survived), len(MUTANTS), survived))
