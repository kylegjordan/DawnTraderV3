#!/usr/bin/env python3
"""P10 installer-history mutants (B-TOKEN-WATCH-FOLLOWUP-MEMORY, Langston Step 4 §13 on 7f63a720f, 2026-12-02): the
history fence in deploy/install_storage.sh is carried by tests/test_install_history.py, and this file keeps that test's
discrimination measured in CI instead of by hand. Run from anywhere (CI runs it from the repo root):
    python3 token-watch/tests/mutate_install_history.py
It mutates a SCRATCH COPY of token-watch/ in a temp directory, never the checkout. Needs bash (the test does).
exit 0 = every mutant killed (its test exits non-zero WITH a FAIL line). NOT-APPLIED counts as a failure."""
import os, shutil, subprocess, sys, tempfile

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH = tempfile.mkdtemp(prefix="tw-mut-hist-", dir=os.path.expanduser("~"))
WORK = os.path.join(SCRATCH, "token-watch")
shutil.copytree(PKG, WORK, ignore=shutil.ignore_patterns("__pycache__"))
os.chdir(WORK)

NL = chr(10)
T = "tests/test_install_history.py"
I = "deploy/install_storage.sh"

MUTANTS = [
    # Langston's three (Step 4 on 7f63a720f): he killed each by hand; they are carried here.
    ("the seed overwrites an existing history", T,
     [(I, '  if [ ! -f "$HIST" ]; then' + NL + '    { cat "$DEST/INSTALLED" > "$HIST"',
          '  if true; then' + NL + '    { cat "$DEST/INSTALLED" > "$HIST"')]),
    ("the seed reads the staged record, not the live one", T,
     [(I, '{ cat "$DEST/INSTALLED" > "$HIST"', '{ cat "$stage/INSTALLED" > "$HIST"')]),
    ("the seed runs after the record replace", T,
     [(I, NL + "hist_check" + NL + "hist_seed" + NL, NL + "hist_check" + NL),
      (I, 'hist_append "$stage/INSTALLED"' + NL, "hist_seed" + NL + 'hist_append "$stage/INSTALLED"' + NL)]),
    # The fence's own checks, one at a time.
    ("the append truncates the history", T,
     [(I, '  cat "$1" >> "$HIST"', '  cat "$1" > "$HIST"')]),
    ("C-1 a live record of more than one line is accepted", T,
     [(I, "if not live.endswith(NL) or live.count(NL) != 1:", "if False:")]),
    ("a missing history is always a seed", T,
     [(I, '    if cur.get("history_kept") is True:', "    if False:")]),
    ("a history with no final newline is accepted", T,
     [(I, "if not data.endswith(NL):", "if False:")]),
    ("C-3 the head anchor is dropped", T,
     [(I, '    if n == 1 and obj.get("history_kept") is True:', "    if False:")]),
    ("C-2 the previous_sha chain is not checked", T,
     [(I, '    if prev is not None and obj.get("previous_sha") != prev:', "    if False:")]),
    ("the last line is not compared with the live record", T,
     [(I, "if lines[-1] + NL != live:", "if False:")]),
    ("C-2 (Step 4 on 7f63a720f) the append refusal drops the partial-write repair", T,
     [(I, " (if the last line of $HIST is incomplete, a short write, remove those partial bytes first)", "")]),
    # The two folds (Langston Step 4 on 5e6175980).
    ("fold 1 the header names only the seed exception", T,
     [(I, "TWO NAMED EXCEPTIONS", "ONE NAMED EXCEPTION")]),
    ("fold 1 a second refusal is added inside step 3", T,
     [(I, "systemctl daemon-reload" + NL, "systemctl daemon-reload || fail \"daemon-reload failed\"" + NL)]),
    ("fold 2 the no-final-newline refusal drops the repair", T,
     [(I, " Repair: remove the bytes after its last newline; then, ", " ")]),
    # Langston Step 4 on 5e5bc7e1e: the one-sequence repair, and his two optional tightenings.
    ("the verify refusal drops the unit-file restore", T,
     [(I, "Restore the files AND the unit files from $PREV, then fix", "Restore the files from $PREV, then fix")]),
    ("the verify refusal offers the repairs as alternatives again", T,
     [(I, "Restore the files AND the unit files from $PREV, then fix the unit and re-run this sha",
          "Fix the unit and re-run this sha, or restore the files AND the unit files from $PREV, then fix the unit and re-run")]),
    ("(a) a step-3 refusal written as || exit 1", T,
     [(I, "systemctl daemon-reload" + NL, "systemctl daemon-reload || exit 1" + NL)]),
    ("(b) a live-tree write between the seed and step 3", T,
     [(I, "for f in $ALL; do python3 -m py_compile",
          'install -o root -g root -m 0644 "$stage/config.py" "$DEST/config.py"' + NL + "for f in $ALL; do python3 -m py_compile")]),
]
files = sorted({f for _n, _t, edits in MUTANTS for f, _a, _b in edits})
orig = {f: open(f, encoding="utf-8").read() for f in files}
bad = 0
try:
    for name, test, edits in MUTANTS:
        texts = dict(orig)
        ok = True
        for f, a, b in edits:
            if texts[f].count(a) != 1:
                print("NOT-APPLIED %s (anchor count %d in %s)" % (name, texts[f].count(a), f))
                ok = False
                break
            texts[f] = texts[f].replace(a, b)
        if not ok:
            bad += 1
            continue
        for f in files:
            if texts[f] != orig[f]:
                open(f, "w", encoding="utf-8", newline="").write(texts[f])
        p = subprocess.run([sys.executable, test], capture_output=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE="1"), text=True, timeout=900)
        fails = [l.strip()[:110] for l in p.stdout.splitlines() if l.strip().startswith("FAIL")]
        killed = p.returncode != 0 and bool(fails)
        print(("KILLED  " if killed else "SURVIVED") + " %-60s rc=%d %d failed %s" % (name, p.returncode, len(fails), fails[:1]))
        bad += not killed
        for f in files:
            open(f, "w", encoding="utf-8", newline="").write(orig[f])
finally:
    for f, t in orig.items():
        open(f, "w", encoding="utf-8", newline="").write(t)
    os.chdir(os.path.expanduser("~"))
    shutil.rmtree(SCRATCH, ignore_errors=True)
sys.exit(1 if bad else 0)
