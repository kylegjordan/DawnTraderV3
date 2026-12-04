#!/usr/bin/env python3
"""Mutation run for helsinki-tmp-retention. One line replaced per mutant (by number, must-contain confirmed),
the patch confirmed landed, then the test runs against it. Judged by EXIT CODE only: 0 = SURVIVED."""
import os, subprocess, sys

D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, "helsinki-tmp-retention")
TEST = os.path.join(D, "tests", "test_helsinki_tmp_retention.py")
MUT = os.path.join(D, "mutant-retention")

MUTANTS = [
    (77, 'getattr(os, "O_NOATIME", 0)', 'DIR_FLAGS = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_CLOEXEC'),
    (107, 'EXCLUDE_PREFIXES', '    if False:'),
    (110, 'st.st_uid == cuid', '    if False:'),
    (112, 'FIXTURE_PREFIXES', '    if False:'),
    (127, 'age >= ATIME_TERM_AFTER_S', '    if age < ATIME_TERM_AFTER_S:'),
    (133, 'st.st_mtime >= m_cut', '    if False:'),
    (135, 'st.st_atime >= a_cut', '    if False:'),
    (150, 'follow_symlinks=False', '            st = e.stat(follow_symlinks=True)'),
    (156, 'if r:', '        if False:'),
    (159, 'st.st_dev != dev', '            if False:'),
    (183, 'st.st_dev != dev', '    if False:'),
    (191, 'st.st_ino) != (st.st_dev', '        if False:'),
    (199, 'cls == "coltrane"', '    a_cut = now - COLTRANE_AGE_S if form == "mtime_and_atime" else None'),
    (227, 'if not pids:', '    if False:'),
    (237, '"cwd")', '            pass'),
    (246, '"fd")', '                pass'),
    (268, 'follow_symlinks=False', '            st = os.stat(n, dir_fd=fd, follow_symlinks=True)'),
    (272, 'st.st_dev != dev', '            if False:'),
    (381, 'age is None', '    if False:'),
    (385, 'if why:', '    if False:'),
    (387, 'census and name in census', '    if False:'),
    (391, 'if holders:', '    if False:'),
    (397, 'st2.st_ino', '    if False:'),
    (400, 'if why:', '    if False:'),
    (404, 'if dry:', '    if False:'),
    (424, 'RETRY_AFTER_S', '            due = sorted(skipped)'),
    (437, 'append_line(start)', '            pass'),
    (440, 'census=None if mode', '            rec = _attempt(tmp_fd, tmp_real, dev, name, form, now, dry, census=before if mode != "retry" else {})'),
    (448, 'mode != "retry"', '            if a in ("held", "changed") and rec.get("class") != "excluded":'),
    (460, '.pop(n, None)', '                    pass'),
    (483, 't > utc()', '    if False:'),
    (513, 'return 4', '        return 0'),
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
