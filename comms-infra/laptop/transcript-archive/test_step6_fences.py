#!/usr/bin/env python3
"""B-CONVERSATION-INDEX Step 6 fences (plan r7-r15). Hand-run by run_step6_gates.py (BLOCKER-6), never by CI.

THE runner= CONTRACT FENCE (C-13, C-17, BLOCKER-9, BLOCKER-11, C-26). Two contracts, attached to CALLEES, never to a
name:
  run      (int, str, dict | None), or raises - `nightly`, `precompact_run` (dt_archive_trigger.py), `night` (its suite)
  machine  a list, or raises                 - `fingerprints`, `run` (dt_archive_run.py), `run_` (its suite)
Leg 1, CLASSIFY (AST over the four files): every `runner` parameter, every `runner=` keyword and every other `runner`
  name is assigned a contract: a parameter by its function, a keyword by the function it is passed to (the suite's
  `call(fn, ...)` wrapper forwards, so it inherits `fn`'s), any other use by the function whose parameter it is. A
  `runner` anywhere else, or passed to a function with no contract, FAILS. `nightly`'s own return, a 3-tuple whose
  third element is a problem string, is a different shape and is excluded by name (C-26 rider).
Leg 2, CALL IN ISOLATION: each suite runs in its own process under a profiler that records the `runner` every contract
  function is entered with, and where it was called from. Afterwards each recorded callable is called ONCE with dummy
  arguments and its return checked against its contract; that covers arms whose test never lets the runner run
  (`ran == []`). Every `runner=` keyword site must have been seen at least once - an unseen one is unresolvable and
  FAILS. Parameter defaults are read off the function objects. The two REAL runners, `run_once` and `run_machine`,
  are not called here (they would archive or ssh); `run_once` is graded by its returns in the trigger suite (C-17),
  `run_machine` by the run suite.
Leg 3, CONTROLS: a planted `runner=` on an unassigned callee fails; a planted parameter fails; a run fake returning a
  2-tuple fails; a machine fake returning a tuple fails; a run fake with a problem string third fails.
Exit 0 only when every leg holds.
"""
import ast
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
CI = os.path.join(HERE, os.pardir, "conversation-index")
FILES = ("dt_archive_trigger.py", "test_dt_archive_trigger.py", "dt_archive_run.py", "test_dt_archive_run.py")
SUITES = ("test_dt_archive_trigger.py", "test_dt_archive_run.py")
CONTRACT = {"nightly": "run", "precompact_run": "run", "night": "run",
            "fingerprints": "machine", "run": "machine", "run_": "machine"}
WRAPPERS = ("call",)                  # forwards **kw to its first positional argument
PASS_THROUGH = ("call", "run_")      # frames that forward a runner unchanged: the call site is the frame above them
REAL = {("dt_archive_trigger", "run_once"), ("dt_archive_run", "run_machine")}
FAILS = []


def ok(label, cond, detail=""):
    print(("ok   " if cond else "FAIL ") + label + ("" if cond else "   %s" % (detail,)))
    if not cond:
        FAILS.append(label)


def _callee(node):
    f = node.func
    return f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else None


def classify(src, fname):
    """[(fname, line, kind, contract_or_None, where)] for every `runner` in `src`."""
    tree = ast.parse(src)
    sites, keyword_values = [], set()

    def visit(node, stack):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)):
            a = node.args
            params = [p.arg for p in a.posonlyargs + a.args + a.kwonlyargs]
            name = getattr(node, "name", "<lambda>")
            if "runner" in params:
                sites.append((fname, node.lineno, "parameter", CONTRACT.get(name), name))
            stack = stack + [(name, "runner" in params)]
        if isinstance(node, ast.Call):
            for kw in node.keywords:
                if kw.arg == "runner":
                    callee = _callee(node)
                    if callee in WRAPPERS and node.args:
                        inner = node.args[0]
                        callee = inner.id if isinstance(inner, ast.Name) else \
                            inner.attr if isinstance(inner, ast.Attribute) else None
                    sites.append((fname, node.lineno, "keyword", CONTRACT.get(callee), "%s (%d-%d)" % (
                        callee, node.lineno, node.end_lineno)))
                    if isinstance(kw.value, ast.Name) and kw.value.id == "runner":
                        keyword_values.add(id(kw.value))
            callee = _callee(node)
            for arg in node.args:
                if isinstance(arg, ast.Name) and arg.id == "runner" and callee in CONTRACT:
                    arg._passed_to = callee
        if isinstance(node, ast.Name) and node.id == "runner" and id(node) not in keyword_values:
            owner = next((n for n, has in reversed(stack) if has), None)
            c = CONTRACT.get(owner) if owner else None
            passed = getattr(node, "_passed_to", None)
            if passed and CONTRACT[passed] != c:
                c = None
            sites.append((fname, node.lineno, "use", c, "in %s%s" % (owner, (", passed to " + passed) if passed else "")))
        for child in ast.iter_child_nodes(node):
            visit(child, stack)

    visit(tree, [])
    return sites


def shape_ok(contract, value):
    if contract == "run":
        return (isinstance(value, tuple) and len(value) == 3 and isinstance(value[0], int)
                and not isinstance(value[0], bool) and isinstance(value[1], str)
                and (value[2] is None or isinstance(value[2], dict)))
    return isinstance(value, list)


def check_callable(contract, fn, tmp):
    """None if `fn` honours `contract` when called once with dummy arguments, else why not."""
    args = ("p", tmp, "s") if contract == "run" else (None, [], b"print('[]')")   # machine: host None = local, no ssh
    try:
        value = fn(*args)
    except Exception:  # noqa: BLE001 - "or raises" is part of both contracts
        return None
    return None if shape_ok(contract, value) else "returned %r" % (value,)


def suite_child(suite):
    """Run one suite under the profiler; print one JSON line of what it saw and what the isolation calls returned."""
    import contextlib
    import inspect
    import io
    sys.path[:0] = [HERE, CI]
    seen, keep = [], []
    path = os.path.join(HERE, suite)

    def prof(frame, event, arg):
        if event != "call":
            return
        code = frame.f_code
        if code.co_name not in CONTRACT or os.path.basename(code.co_filename) not in FILES:
            return
        if "runner" not in code.co_varnames[:code.co_argcount + code.co_kwonlyargcount]:
            return
        r = frame.f_locals.get("runner")
        back = frame.f_back
        while back is not None and back.f_code.co_name in PASS_THROUGH:
            back = back.f_back
        keep.append(r)
        seen.append((CONTRACT[code.co_name], id(r), os.path.basename(back.f_code.co_filename) if back else "",
                     back.f_lineno if back else 0))

    out = io.StringIO()
    g = {"__name__": "__main__", "__file__": path, "__builtins__": __builtins__}   # kept: the suite ends in sys.exit
    compiled = compile(open(path, encoding="utf-8").read(), path, "exec")
    sys.setprofile(prof)
    try:
        with contextlib.redirect_stdout(out):
            try:
                exec(compiled, g)
            except SystemExit as e:
                code = e.code
            else:
                code = 0
    finally:
        sys.setprofile(None)
    suite_failed = code not in (0, None)
    by_id = {id(r): r for r in keep}
    results, tmp = [], tempfile.mkdtemp(prefix="step6-fence-")
    for contract, rid in sorted({(c, i) for c, i, _, _ in seen}):
        fn = by_id[rid]
        mod, name = getattr(fn, "__module__", ""), getattr(fn, "__name__", "")
        if (mod, name) in REAL:
            results.append([contract, "%s.%s" % (mod, name), "real: graded elsewhere"])
            continue
        results.append([contract, getattr(fn, "__qualname__", repr(fn)), check_callable(contract, fn, tmp)])
    defaults = []
    for name, contract in CONTRACT.items():
        fn = g.get(name)
        if fn is None or not hasattr(fn, "__code__") or os.path.basename(fn.__code__.co_filename) != suite:
            continue
        p = inspect.signature(fn).parameters.get("runner")
        if p is not None and p.default is not inspect.Parameter.empty:
            d = p.default
            real = (getattr(d, "__module__", ""), getattr(d, "__name__", "")) in REAL
            defaults.append([name, contract, getattr(d, "__qualname__", repr(d)),
                             "real: graded elsewhere" if real else check_callable(contract, d, tmp)])
    print(json.dumps({"suite_failed": suite_failed, "seen": [[c, f, l] for c, _, f, l in seen],
                      "results": results, "defaults": defaults}))


def main():
    print("1. classify every runner site (BLOCKER-11, C-26)")
    sites = []
    for f in FILES:
        sites += classify(open(os.path.join(HERE, f), encoding="utf-8").read(), f)
    unassigned = [s for s in sites if s[3] is None]
    ok("every runner site is assigned a contract (%d sites)" % len(sites), sites and not unassigned, unassigned)
    by_kind = {}
    for s in sites:
        by_kind.setdefault((s[0], s[2], s[3]), []).append(s[1])
    for (f, kind, c), lines in sorted(by_kind.items(), key=lambda kv: (kv[0][0], kv[0][1], str(kv[0][2]))):
        print("     %-28s %-9s %-7s %d: %s" % (f, kind, c, len(lines), ",".join(str(x) for x in lines)))
    prod = [s for s in sites if not s[0].startswith("test_")]
    ok("the two production files hold exactly the C-26 sites: 2 defaults + 2 calls (trigger), 2 defaults + 1 call + "
       "1 pass (run)", sorted((s[0], s[2], s[3]) for s in prod) == sorted(
           [("dt_archive_trigger.py", "parameter", "run")] * 2 + [("dt_archive_trigger.py", "use", "run")] * 2
           + [("dt_archive_run.py", "parameter", "machine")] * 2 + [("dt_archive_run.py", "use", "machine")] * 2),
       prod)
    nightly_excluded = all(not (s[2] == "keyword" and "nightly" in s[4] and s[3] != "run") for s in sites)
    ok("nightly is graded as a callee only; its own return is not a runner contract (C-26 rider)", nightly_excluded)

    print("2. every recorded runner, called once in isolation (C-13, C-17)")
    for suite in SUITES:
        p = subprocess.run([sys.executable, "-I", os.path.abspath(__file__), "--suite", suite],
                           capture_output=True, timeout=900)
        last = p.stdout.decode("utf-8", "replace").strip().splitlines()[-1:] or [""]
        try:
            d = json.loads(last[0])
        except ValueError:
            ok("%s: the profiled child reported" % suite, False, p.stderr.decode("utf-8", "replace")[-600:])
            continue
        ok("%s: the suite itself passed under the profiler" % suite, not d["suite_failed"])
        bad = [r for r in d["results"] + [[x[1], x[2], x[3]] for x in d["defaults"]]
               if r[2] not in (None, "real: graded elsewhere")]
        ok("%s: %d recorded runners + %d defaults honour their contract" % (suite, len(d["results"]), len(d["defaults"])),
           d["results"] and not bad, bad)
        real = sorted({r[1] for r in d["results"] + [[x[1], x[2], x[3]] for x in d["defaults"]]
                       if r[2] == "real: graded elsewhere"})
        print("     %s: real runners recorded, not called here: %s" % (suite, ", ".join(real) or "none"))
        kw_sites = [s for s in sites if s[0] == suite and s[2] == "keyword"]
        unseen = []
        for f, line, _, _, where in kw_sites:
            lo, hi = (int(x) for x in where.rsplit("(", 1)[1].rstrip(")").split("-"))
            if not any(sf == f and lo <= sl <= hi for _, sf, sl in d["seen"]):
                unseen.append((f, line, where))
        ok("%s: every runner= keyword site was seen at runtime (%d sites)" % (suite, len(kw_sites)),
           kw_sites and not unseen, unseen)

    print("3. controls: the fence is not green by construction (BLOCKER-11 tests)")
    planted = classify("def f(runner=None):\n    pass\ng(runner=f)\n", "planted.py")
    ok("a planted runner parameter on an unassigned function fails", any(s[2] == "parameter" and s[3] is None
                                                                         for s in planted), planted)
    ok("a planted runner= on an unassigned callee fails", any(s[2] == "keyword" and s[3] is None for s in planted), planted)
    planted = classify("def nightly(runner=None):\n    fingerprints(1, 2, runner)\n", "planted.py")
    ok("a run-contract runner passed to a machine-contract callee fails", any(s[2] == "use" and s[3] is None
                                                                              for s in planted), planted)
    t = tempfile.mkdtemp(prefix="step6-fence-ctl-")
    ok("a run fake returning a 2-tuple fails", check_callable("run", lambda *a: (0, "x"), t) is not None)
    ok("a run fake whose third element is a problem string fails", check_callable("run", lambda *a: (0, "x", "why"), t)
       is not None)
    ok("a machine fake returning a tuple fails", check_callable("machine", lambda *a: (1,), t) is not None)
    ok("positive control: a run fake returning (0, str, None) passes", check_callable("run", lambda *a: (0, "x", None), t)
       is None)
    ok("positive control: a raising fake passes (\"or raises\")", check_callable("run", lambda *a: 1 / 0, t) is None)
    print("\n%d failed" % len(FAILS))
    return 1 if FAILS else 0


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--suite":
        suite_child(sys.argv[2])
        sys.exit(0)
    sys.exit(main())
