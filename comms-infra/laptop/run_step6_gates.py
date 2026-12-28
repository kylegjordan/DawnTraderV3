#!/usr/bin/env python3
"""The B-CONVERSATION-INDEX Step 6 gate run (plan r8 BLOCKER-6, r9 C-21, C-24). Hand-run on the laptop; nothing here is
in CI (ci.yml is under the 5h2 hold), so this receipt IS the evidence a Step-4 dispatch rests on.

    python -I comms-infra/laptop/run_step6_gates.py [--jobs N]

WHAT IT RUNS - derived, never a hand list, except STEP6_EXTRA, the suites the name rule below cannot see:
  for every module in the first-party import closure of dt_archive_trigger.py (test_step6_fences.closure, the same
  closure C-15 fences) and every data file that closure reads by path (dt_secret_hashes.py), its `test_<name>.py` and
  `mutate_<name>.py` where they exist beside it; plus
  test_install_bin.py, mutate_install_bin.py (Step 4 Part 3a), test_step6_fences.py (runner=/arity, closure, import-set
  and render-path fences) and mutate_step6_fences.py. Each runs as `python -I <file>` in its own folder; its exit code is the verdict, never a
  grep of its output. Langston Part 4b: test_/mutate_dt_index_recall.py (dt_index, dt_recall) and mutate_ci_gate.py
  (the planted-secret gate; its mutants edit ci_gate, ci_build, ci_index, ci_redact and dt_transcript) join STEP6_EXTRA.
WHAT IT LISTS, verdict-neutral: `UNGATED <file>` for a graded production file with no test_ or mutate_ gate named for
  it or declared in COVERS, and `UNRUN <suite>` for a test_*.py / mutate_*.py in either folder that this run left out.
  Both are by NAME: an UNGATED module may still be imported by a gate; an UNRUN suite may test nothing graded, or
  may still be RUN by a gate (Langston 4b F-4: mutate_ci_gate runs test_ci_publish unmutated as a control, and
  judges its P1-P4 mutants by it, so that suite's result on current bytes decides a gate's exit code).
WHAT IT RECORDS (C-21): the commit sha as CONTEXT ONLY, and for every graded file the sha256 of the bytes the run loaded
  - closure modules from `module.__file__` in a fresh import, everything else from the opened path - hashed BEFORE the
  gates and again AFTER them. The receipt binds on that per-file set: a reviewer re-derives each line with
  `dt-review show <sha> <path> > f`, drops one leading line only if it starts `OFF-BRANCH:` (a `DEGRADED:` header is
  re-run, never accepted - C-24 rider), then `sha256sum f`. A mismatch on any file voids the receipt.
REFUSES (exit 2, no receipt) when anything under comms-infra/laptop differs from HEAD or is untracked: a receipt over
  bytes no commit holds can never be re-derived. Also checks, itself, that every loaded hash equals the blob at HEAD.
  The status check runs again at the END. LIMIT (Langston Part 4b): with core.autocrlf=true and no .gitattributes rule
  for conversation-index/, git status reads a line-ending-only rewrite there as clean, at the start and at the end.
  The blob comparison and the before/after sha256 catch it, but only for graded files.
Writes a section to Claude Comms and Packages/Change Lists/B_CONVERSATION_INDEX_STEP6_RECEIPTS.md and prints the same
lines. Exit 0 only when every gate exited 0, every file hashed the same before and after, and every hash equals HEAD.
"""
import concurrent.futures
import hashlib
import json
import os
import platform
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(HERE, "transcript-archive")
CI = os.path.join(HERE, "conversation-index")
STEP6_EXTRA = (os.path.join(TA, "test_install_bin.py"), os.path.join(TA, "mutate_install_bin.py"),
               os.path.join(TA, "test_step6_fences.py"), os.path.join(TA, "mutate_step6_fences.py"),
               # Langston Part 4b FINDING-1: dt_index is in the closure, but its suites carry a two-module name
               os.path.join(TA, "test_dt_index_recall.py"), os.path.join(TA, "mutate_dt_index_recall.py"),
               os.path.join(CI, "mutate_ci_gate.py"))   # Langston 4b F-1: the planted-secret gate's mutants
# A graded module counts as gated by a test_/mutate_ named after it, or by a STEP6_EXTRA gate declared here.
COVERS = {"install_bin": ("test_install_bin.py", "mutate_install_bin.py"),
          "dt_index": ("test_dt_index_recall.py", "mutate_dt_index_recall.py"),
          "dt_recall": ("test_dt_index_recall.py", "mutate_dt_index_recall.py"),
          "ci_gate": ("mutate_ci_gate.py",), "ci_build": ("mutate_ci_gate.py",),
          "ci_index": ("mutate_ci_gate.py",), "ci_redact": ("mutate_ci_gate.py",)}
EXTRA_GRADED = (os.path.join(TA, "install_bin.py"),       # graded by test_install_bin.py, outside the trigger's closure
                os.path.join(TA, "dt_recall.py"),         # Langston 4b F-2: run and mutated by the dt_index_recall pair
                os.path.join(CI, "ci_gate.py"),           # Langston 4b F-1: the subject of mutate_ci_gate.py
                os.path.join(CI, "measure_render_c4.py"))  # Langston 4b note: hash-only, no gate; binds its bytes
RECEIPTS = os.path.join("Claude Comms and Packages", "Change Lists", "B_CONVERSATION_INDEX_STEP6_RECEIPTS.md")
RECEIPTS_HEAD = """# B-CONVERSATION-INDEX Step 6 — gate receipts

Written by `comms-infra/laptop/run_step6_gates.py` (plan r8 BLOCKER-6, r9 C-21, C-24). One section per run, newest
last. **A receipt binds on its per-file sha256 set, not on the commit sha** (context only). To re-derive a line:
`dt-review show <sha> <path> > f`, drop one leading line only if it starts `OFF-BRANCH:` (a `DEGRADED:` header is
re-run, never accepted), then `sha256sum f`. A mismatch on any file voids that receipt.
"""


def git(*args):
    p = subprocess.run(["git", "-C", HERE] + list(args), capture_output=True)
    return p.returncode, p.stdout, p.stderr.decode("utf-8", "replace").strip()


def sha_file(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def closure_and_data():
    sys.path.insert(0, TA)
    import test_step6_fences as fences   # the closure and path-read instruments C-15 already fences
    clos = fences.closure(["dt_archive_trigger"], (TA, CI))
    data = {os.path.join(TA, n) for n in fences.path_reads(clos.values()) - {os.path.basename(p) for p in clos.values()}}
    return clos, data


def loaded_modules(names):
    """{name: path} from `module.__file__` after a fresh import of every closure module, in a child process."""
    code = ("import json, sys\nsys.path[:0] = [sys.argv[1], sys.argv[2]]\nnames = json.loads(sys.argv[3])\n"
            "import importlib\nout = {}\nfor n in names:\n    out[n] = importlib.import_module(n).__file__\n"
            "print(json.dumps(out))\n")
    p = subprocess.run([sys.executable, "-I", "-B", "-c", code, TA, CI, json.dumps(sorted(names))], capture_output=True,
                       timeout=120)
    if p.returncode != 0:
        raise SystemExit("REFUSED: the closure modules did not import: %s" % p.stderr.decode("utf-8", "replace")[-400:])
    return json.loads(p.stdout.decode("utf-8").strip().splitlines()[-1])


def gates_for(clos, data=()):
    """test_/mutate_ beside every graded first-party file: the closure modules AND the data files they read by path."""
    out = []
    graded = dict(clos)
    graded.update({os.path.splitext(os.path.basename(p))[0]: p for p in data})
    for m, path in sorted(graded.items()):
        d = os.path.dirname(path)
        for kind in ("test", "mutate"):
            g = os.path.join(d, "%s_%s.py" % (kind, m))
            if os.path.exists(g):
                out.append(g)
    return out + [g for g in STEP6_EXTRA if g not in out]


def unrun(gates):
    """Every test_*.py / mutate_*.py in transcript-archive/ and conversation-index/ that is not among the gates."""
    have = {os.path.abspath(g) for g in gates}
    return sorted(os.path.join(d, n) for d in (TA, CI) for n in os.listdir(d)
                  if n.endswith(".py") and n.startswith(("test_", "mutate_")) and os.path.join(d, n) not in have)


def ungated(prod, gates):
    """[(path, missing kinds)] for each graded production file with no test_ or no mutate_ gate in this run.
    BY NAME ONLY: a module another gate imports and exercises (ci_build under test_ci_class6) is still listed."""
    names = {os.path.basename(g) for g in gates}
    out = []
    for path in sorted(prod):
        m = os.path.splitext(os.path.basename(path))[0]
        cover = COVERS.get(m, ())
        miss = [k for k in ("test", "mutate")
                if "%s_%s.py" % (k, m) not in names and not any(c.startswith(k + "_") and c in names for c in cover)]
        if miss:
            out.append((path, miss))
    return out


def run_gate(path):
    t0 = time.time()
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    try:
        p = subprocess.run([sys.executable, "-I", path], cwd=os.path.dirname(path), capture_output=True, timeout=3600,
                           env=env)
        code, out = p.returncode, p.stdout.decode("utf-8", "replace")
    except subprocess.TimeoutExpired:
        code, out = "timeout", ""
    last = [l.strip() for l in out.splitlines() if l.strip()][-1:] or ["(no output)"]
    return path, code, time.time() - t0, last[0][:160]


def rel(path):
    top = git("rev-parse", "--show-toplevel")[1].decode().strip()
    return os.path.relpath(os.path.abspath(path), top).replace(os.sep, "/")


def main(argv):
    jobs = int(argv[argv.index("--jobs") + 1]) if "--jobs" in argv else 4
    code, out, err = git("status", "--porcelain", "--", HERE)
    if code != 0 or out.strip():
        print("REFUSED: comms-infra/laptop differs from HEAD or holds untracked files; commit first:\n%s"
              % (out.decode("utf-8", "replace") or err))
        return 2
    head = git("rev-parse", "HEAD")[1].decode().strip()
    clos, data = closure_and_data()
    mods = loaded_modules(list(clos))
    gates = gates_for(clos, data)
    graded = sorted({os.path.abspath(p) for p in list(mods.values()) + list(data) + list(EXTRA_GRADED) + gates
                     + [os.path.abspath(__file__)]})
    before = {p: sha_file(p) for p in graded}
    started = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    print("GATE RUN at %s on %s (context only), %d gates, %d graded files, %d at a time" % (
        started, head, len(gates), len(graded), jobs))
    with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as ex:
        results = sorted(ex.map(run_gate, gates), key=lambda r: rel(r[0]))
    after = {p: sha_file(p) for p in graded}
    lines, bad = [], []
    code, out, err = git("status", "--porcelain", "--", HERE)   # Langston 4b note: the clean check holds at the END too
    if code != 0 or out.strip():
        bad.append("comms-infra/laptop not clean at the end of the run: %s"
                   % (out.decode("utf-8", "replace").strip() or err).replace("\n", ", "))
    for path, c, secs, last in results:
        lines.append("GATE  exit %-7s %6.1fs  %s  | %s" % (c, secs, rel(path), last))
        if c != 0:
            bad.append("gate %s exit %s" % (rel(path), c))
    for p in graded:
        r = rel(p)
        bc, blob, berr = git("show", "%s:%s" % (head, r))
        at_head = hashlib.sha256(blob).hexdigest() if bc == 0 else "unreadable (%s)" % berr
        flag = "ok"
        if before[p] != after[p]:
            flag = "CHANGED DURING THE RUN"
        elif at_head != before[p]:
            flag = "DIFFERS FROM THE BLOB AT HEAD"
        if flag != "ok":
            bad.append("%s %s" % (r, flag))
        lines.append("FILE  %s  %s%s" % (before[p], r, "" if flag == "ok" else "  <- " + flag))
    prod = set(mods.values()) | set(data) | set(EXTRA_GRADED) | {os.path.abspath(__file__)}
    for path, miss in ungated(prod, gates):   # Langston 4b FINDING-1: the blind spot lands on the receipt
        lines.append("UNGATED  %s  (no %s gate named for it or listed in COVERS; another gate may still import it)"
                     % (rel(path), " or ".join(miss)))
    for path in unrun(gates):   # Langston 4b note 4: the other direction, a suite on disk that this run left out
        lines.append("UNRUN    %s" % rel(path))
    verdict = "PASS" if not bad else "FAIL: " + "; ".join(bad)
    for l in lines:
        print(l)
    print("VERDICT %s" % verdict)
    top = git("rev-parse", "--show-toplevel")[1].decode().strip()
    rpath = os.path.join(top, RECEIPTS)
    section = ["", "## Run %s — %s" % (started, "PASS" if not bad else "FAIL"), "",
               "- commit (context only): `%s`" % head,
               "- platform: %s, Python %s; %d gates, %d at a time; finished %s" % (
                   sys.platform, platform.python_version(), len(gates), jobs,
                   time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())),
               "- verdict: %s" % verdict, "", "```"] + lines + ["```"]
    new = not os.path.exists(rpath)
    with open(rpath, "a", encoding="utf-8", newline="\n") as fh:
        if new:
            fh.write(RECEIPTS_HEAD)
        fh.write("\n".join(section) + "\n")
    print("receipt section appended to %s" % RECEIPTS)
    return 0 if not bad else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
