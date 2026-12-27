#!/usr/bin/env python3
"""Mutation runner for install_bin.py (B-CONVERSATION-INDEX Step 4 Part 3a; Langston 1586553619644289067 asked that the
hand-run mutants land as a harness anyone can re-run). CONTROL FIRST.

test_install_bin.py reads blobs from the checkout that holds install_bin.py, so a copied tree (no git) cannot run it.
Nothing is written into the checkout either: each mutant is loaded IN MEMORY as the module `install_bin`, with its real
__file__ (so HERE, the checkout and the frozen blobs are the real ones), and then test_install_bin.py runs in that
process and imports the planted module. A mutant is CAUGHT only when the test exits non-zero; judged by exit code,
never by grepping for FAIL. The unmutated source through the same loader must exit 0 first.
"""
import concurrent.futures
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, "install_bin.py")
TEST = os.path.join(HERE, "test_install_bin.py")
LOADER = ("import sys, types\n"
          "src, real, test = sys.argv[1:4]\n"
          "m = types.ModuleType('install_bin'); m.__file__ = real\n"
          "sys.modules['install_bin'] = m\n"
          "exec(compile(open(src, encoding='utf-8').read(), real, 'exec'), m.__dict__)\n"
          "sys.argv = [test]\n"
          "exec(compile(open(test, encoding='utf-8').read(), test, 'exec'),\n"
          "     {'__name__': '__main__', '__file__': test})\n")


def replace(a, b):
    def f(s):
        assert s.count(a) == 1, "anchor not unique: %r (%d)" % (a[:60], s.count(a))
        return s.replace(a, b)
    return f


MUTATIONS = [
    ("the swap runs without taking the run lock", replace(
        "        took = take_lock(root)\n", "        took = True\n")),
    ("the run lock is never dropped after the swap", replace(
        "        drop_lock(root)\n", "        pass\n")),
    ("the installed copy's lock name is not checked", replace(
        "        if have != LOCK_NAME:\n", "        if False:\n")),
    ("the blob's lock name is not checked", replace(
        '    if lock_name_of(data["dt_runlock.py"]) != LOCK_NAME:\n', "    if False:\n")),
    ("verify names no copy beside a missing record", replace(
        "        out += [", "        out += [][:0] and [")),
    ("an unreadable record sha is not separated from the files", replace(
        "        full_sha(top, sha)\n", "        pass\n")),
    ("an unreadable record sha still compares every file to its blob", replace(
        "        if not reachable:\n            continue\n", "        if False:\n            continue\n")),
    ("BLOCKER-1: the import probe is skipped before the swap", replace(
        "        why = import_problem(new, python)\n", "        why = None\n")),
    ("the probe accepts a first-party module loaded from outside the folder", replace(
        "if n in sys.modules and where(n) != want", "if n in sys.modules and False")),
    ("the probe's verdict is read by whitespace split", replace(
        '.splitlines() if l.startswith(head)]', '.split() if l.startswith(head)]')),
    ("the seed's disposition is read as the whole of stdout", replace(
        '    disposition = marked_verdict(seeded.stdout, SEED_MARK, nonce)\n',
        '    disposition = seeded.stdout.decode("utf-8", "replace").strip()\n')),
    ("a half-way swap is not named", replace(
        "        if prev and os.path.exists(prev) and not os.path.exists(dest):\n", "        if False:\n")),
    ("a rename OSError escapes as a traceback", replace(
        "    except OSError as e:\n        what =", "    except ZeroDivisionError as e:\n        what =")),
    ("the installer does not read its own result back", replace(
        "    problems = verify(dest, top)            # rider (i)", "    problems = []            # rider (i)")),
    ("read_record's length guard is dropped", replace(
        "    if len(head) < 3 or head[:2]", "    if not head or head[:2]")),
    ("read_record's hex check is dropped", replace(
        'and all(c in "0123456789abcdef" for c in head[2])):\n        return None, {}',
        "and True):\n        return None, {}")),
    ("two frozen files with one basename are not refused", replace(
        "    if len(set(names)) != len(names):", "    if False:")),
    ("the probe judges only the four probe modules, not every frozen one", replace(
        '    names = ",".join(sorted(f[:-3] for _, f in FROZEN if f.endswith(".py")))\n',
        '    names = ",".join(PROBE_MODULES)\n')),
    ("the probe verdict does not start its own line", replace(
        r"""print('\\n" + PROBE_MARK""", r"""print('" + PROBE_MARK""")),
    ("the seed disposition does not start its own line", replace(
        r"""m = '\\n" + SEED_MARK""", r"""m = '" + SEED_MARK""")),
    ("two nonce lines: the last is taken instead of refusing", replace(
        "return lines[0][len(head):].strip() if len(lines) == 1 else None",
        "return lines[-1][len(head):].strip() if lines else None")),
    ("a git that cannot start escapes as a traceback", replace(
        '    except OSError as e:\n        raise InstallRefused("git could not be run',
        '    except ZeroDivisionError as e:\n        raise InstallRefused("git could not be run')),
]


def run(src_text, workdir, n):
    path = os.path.join(workdir, "install_bin_%02d.py" % n)
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(src_text)
    p = subprocess.run([sys.executable, "-I", "-B", "-c", LOADER, path, TARGET, TEST], capture_output=True, timeout=900)
    return p.returncode, p.stdout.decode("utf-8", "replace")


def main():
    src = open(TARGET, encoding="utf-8").read()
    work = tempfile.mkdtemp(prefix="install-bin-mut-")
    try:
        code, out = run(src, work, 0)
        if code != 0 or "\n0 failed" not in out:
            print("CONTROL FAILED (exit %d) - test_install_bin is red on the unmutated source:\n%s"
                  % (code, out[-1500:]))
            return 2
        print("control  clean (exit 0)")
        texts = [(label, mutate(src)) for label, mutate in MUTATIONS]
        if any(t == src for _, t in texts):
            print("a mutant did not change the source")
            return 2
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            codes = list(pool.map(lambda it: run(it[1][1], work, it[0] + 1)[0], enumerate(texts)))
        caught = 0
        for (label, _), c in zip(texts, codes):
            caught += c != 0
            print(("caught   " if c != 0 else "MISSED   ") + label)
        print("\n%d/%d caught - platform %s" % (caught, len(MUTATIONS), sys.platform))
        return 0 if caught == len(MUTATIONS) else 1
    finally:
        import shutil
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
