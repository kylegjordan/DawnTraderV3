#!/usr/bin/env python3
"""Mutation run for helsinki-tmp-retention. One line replaced per mutant (by number, must-contain confirmed),
the patch confirmed landed, then the test runs against it. Judged by EXIT CODE only: 0 = SURVIVED."""
import os, subprocess, sys

D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, "helsinki-tmp-retention")
TEST = os.path.join(D, "tests", "test_helsinki_tmp_retention.py")
MUT = os.path.join(D, "mutant-retention")

MUTANTS = [
    (80, 'getattr(os, "O_NOATIME", 0)', 'DIR_FLAGS = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_CLOEXEC'),
    (116, 'EXCLUDE_PREFIXES', '    if False:'),
    (119, 'st.st_uid == cuid', '    if False:'),
    (121, 'FIXTURE_PREFIXES', '    if False:'),
    (136, 'age >= ATIME_TERM_AFTER_S', '    if age < ATIME_TERM_AFTER_S:'),
    (142, 'st.st_mtime >= m_cut', '    if False:'),
    (144, 'st.st_atime >= a_cut', '    if False:'),
    (159, 'follow_symlinks=False', '            st = e.stat(follow_symlinks=True)'),
    (165, 'if r:', '        if False:'),
    (168, 'st.st_dev != dev', '            if False:'),
    (192, 'st.st_dev != dev', '    if False:'),
    (200, 'st.st_ino) != (st.st_dev', '        if False:'),
    (208, 'cls == "coltrane"', '    a_cut = now - COLTRANE_AGE_S if form == "mtime_and_atime" else None'),
    (236, 'if not pids:', '    if False:'),
    (246, '"cwd")', '            pass'),
    (255, '"fd")', '                pass'),
    (277, 'follow_symlinks=False', '            st = os.stat(n, dir_fd=fd, follow_symlinks=True)'),
    (281, 'st.st_dev != dev', '            if False:'),
    (286, 'fst.st_ino) != (st.st_dev', '                if False:'),
    (361, 'age is None', '    if False:'),
    (365, 'if why:', '    if False:'),
    (367, 'census and name in census', '    if False:'),
    (371, 'if holders:', '    if False:'),
    (377, 'st2.st_ino', '    if False:'),
    (380, 'if why:', '    if False:'),
    (382, 'if dry:', '    if False:'),
    (402, 'RETRY_AFTER_S', '            due = sorted(skipped)'),
    (415, 'append_line(start)', '            pass'),
    (418, 'census=None if mode', '            rec = _attempt(tmp_fd, tmp_real, dev, name, form, now, dry, census=before if mode != "retry" else {})'),
    (424, 'mode != "retry"', '            if a in ("held", "changed") and rec.get("class") != "excluded":'),
    (436, '.pop(n, None)', '                    pass'),
    (459, 't > utc()', '    if False:'),
    (489, 'return 4', '        return 0'),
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
    env = dict(os.environ, RETENTION_PATH=MUT)
    try:
        p = subprocess.run([sys.executable, "-I", TEST], env=env, stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, timeout=600)
        rc = p.returncode
    except subprocess.TimeoutExpired:
        rc = -999
    verdict = "SURVIVED" if rc == 0 else "killed (exit %d)" % rc
    print("line %3d %-18s %s" % (ln, verdict, repl.strip()[:80]))
    if rc == 0:
        survived.append((ln, repl.strip()))
os.remove(MUT)
env = dict(os.environ, RETENTION_PATH=SRC)
c = subprocess.run([sys.executable, "-I", TEST], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print("CONTROL unmutated exit %d" % c.returncode)
print("SURVIVORS %d of %d: %s" % (len(survived), len(MUTANTS), survived))
