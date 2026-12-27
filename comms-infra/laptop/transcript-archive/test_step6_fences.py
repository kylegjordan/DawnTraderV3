#!/usr/bin/env python3
"""B-CONVERSATION-INDEX Step 6 fences (plan r7-r15). Hand-run by run_step6_gates.py (BLOCKER-6), never by CI.

THE runner= CONTRACT FENCE (C-13, C-17, BLOCKER-9, BLOCKER-11, C-26). Two contracts, attached to CALLEES, never to a
name:
  run      (int, str, dict | None), or raises - `nightly`, `precompact_run` (dt_archive_trigger.py), `night` (its suite)
  machine  a list, or raises                 - `fingerprints`, `run` (dt_archive_run.py), `run_` (its suite)
Leg 1, CLASSIFY (AST over the four files): every `runner` parameter, every `runner=` keyword and every other `runner`
  name is assigned a contract: a parameter by its function, a keyword by the function it is passed to (the suite's
  `call(fn, ...)` wrapper forwards, so it inherits `fn`'s), any other use by the function whose parameter it is. A
  `runner` anywhere else, or passed to a function with no contract - as a keyword, or as a bare-name positional
  argument (`sorted(runner)`, Step 4 Part 3b F-1) - FAILS. A positional that is not the bare name (`runner[0]`,
  `*runner`, `runner.pop()`) is not stamped; none of those hands a callee the runner to invoke. `nightly`'s own
  return, a 3-tuple whose third element is a problem string, is a different shape and is excluded by name (C-26
  rider).
Leg 2, CALL IN ISOLATION: each suite runs in its own process under a profiler that records the `runner` every contract
  function is entered with, and where it was called from. Afterwards each recorded callable is called ONCE with dummy
  arguments and its return checked against its contract; that covers arms whose test never lets the runner run
  (`ran == []`). Every `runner=` keyword site must have been seen at least once - an unseen one is unresolvable and
  FAILS. Parameter defaults are read off the function objects. The two REAL runners, `run_once` and `run_machine`,
  are not called here (they would archive or ssh); `run_once` is graded by its returns in the trigger suite (C-17),
  `run_machine` by the run suite.
Leg 3, CONTROLS: a planted `runner=` on an unassigned callee fails; a planted parameter fails; a run fake returning a
  2-tuple fails; a machine fake returning a tuple fails; a run fake with a problem string third fails.

THE CLOSURE FENCE (C-15, C-18, C-43). install_bin.py's frozen list must equal, by AST and never by a hand list:
  modules  the first-party import closure of dt_archive_trigger.py, function-level imports included (the capture
           imports live inside codex_capture, C-20, so a module-scope-only walk would miss the whole capture leg),
           compared as (repo folder, file) PAIRS against install_bin.FROZEN, never by basename: a same-named file
           in the other folder resolves first on the path and would be the one the fence read but not the one
           shipped (Part 3b F-3)
  data     the `<name>.py` files the closure opens by path (os.path.join(..., "x.py")) that are not modules
  capture  the conversation-index members of mutate_dt_archive_run.py's COPIED (its flat-bin import check copies
           exactly those, so a module missing there is a module the harness never proves importable)
  record   the file lines of an INSTALLED_FROM.txt written by a real install_bin.install into a temporary folder
THE RENDER-PATH FENCE (C-37): the first-party modules in sys.modules after a fresh `import ci_build, ci_codex_capture`
  must equal the static AST closure of those two. The runtime view is taken the instant the import returns, so it
  sees module-scope imports only (a dynamic one at module scope shows in it and not in the closure; a dead import the
  other way). Neither instrument sees a DYNAMIC import made later, inside a function that runs at render time (a
  plain function-level `import x` is in the static closure, C-20; Part 3b F-2),
  so the decidable half is a rule instead: DYNAMIC IMPORTS, every `importlib.import_module(...)` / `__import__(...)`
  call anywhere in the closure must name a literal standard-library module (`__import__("calendar")`), never a
  variable or a first-party name. A first-party module reached that way would be on no list and never installed.
  ci_codex_capture.RENDER_MODULES, the redactor digest's source list, must equal that same set (r2 L57).
Controls: a planted function-level import is found; a planted path-read script is found; a list one short fails.
`--runner-only` runs legs 1-3 alone: mutate_step6_fences.py works in a temporary copy with no git, where leg 4's
temporary install has no commit to read. The gates run the whole file.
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
                if isinstance(arg, ast.Name) and arg.id == "runner" and callee is not None:
                    arg._passed_to = callee
        if isinstance(node, ast.Name) and node.id == "runner" and id(node) not in keyword_values:
            owner = next((n for n, has in reversed(stack) if has), None)
            c = CONTRACT.get(owner) if owner else None
            passed = getattr(node, "_passed_to", None)
            if passed and CONTRACT.get(passed) != c:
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


def _first_party(name, dirs):
    for d in dirs:
        if os.path.exists(os.path.join(d, name + ".py")):
            return os.path.join(d, name + ".py")
    return None


def closure(roots, dirs):
    """{module: path} - every first-party module reachable from `roots` by any import statement ANYWHERE in a file
    (module scope or inside a function), absolute imports only (the laptop code uses no relative ones)."""
    seen, todo = {}, list(roots)
    while todo:
        m = todo.pop()
        p = _first_party(m, dirs)
        if m in seen or not p:
            continue
        seen[m] = p
        for n in ast.walk(ast.parse(open(p, encoding="utf-8").read())):
            if isinstance(n, ast.Import):
                todo += [a.name.split(".")[0] for a in n.names]
            elif isinstance(n, ast.ImportFrom) and n.module and not n.level:
                todo.append(n.module.split(".")[0])
    return seen


def folder_pairs(clos, folders):
    """{(repo folder, file)} for each closure path, `folders` mapping a real directory to its install_bin.REPO_*
    name; a path in no listed folder maps to (its directory, file) and so can never equal a FROZEN pair."""
    keyed = {os.path.normcase(os.path.abspath(d)): r for d, r in folders}
    out = set()
    for p in clos.values():
        d = os.path.normcase(os.path.dirname(os.path.abspath(p)))
        out.add((keyed.get(d, d), os.path.basename(p)))
    return out


def dynamic_imports(paths):
    """[(file, line, source)] for every importlib.import_module / __import__ call whose first argument is not a literal
    standard-library module name (Part 3b F-2)."""
    std = getattr(sys, "stdlib_module_names", None)
    bad = []
    for p in paths:
        for n in ast.walk(ast.parse(open(p, encoding="utf-8").read())):
            if isinstance(n, ast.Call) and _callee(n) in ("import_module", "__import__"):
                a = n.args[0] if n.args else None
                lit = isinstance(a, ast.Constant) and isinstance(a.value, str)
                if not (lit and std is not None and a.value.split(".")[0] in std):
                    bad.append((os.path.basename(p), n.lineno, ast.unparse(n)))
    return bad


def path_reads(paths):
    """{`x.py`} - string literals ending in .py passed to an os.path.join call in these files."""
    out = set()
    for p in paths:
        for n in ast.walk(ast.parse(open(p, encoding="utf-8").read())):
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == "join":
                out |= {a.value for a in n.args if isinstance(a, ast.Constant) and isinstance(a.value, str)
                        and a.value.endswith(".py") and os.sep not in a.value and "/" not in a.value}
    return out


def copied_capture(path):
    """the ci_* names in mutate_dt_archive_run.py's COPIED assignment, read by AST (the harness is not imported)."""
    for n in ast.walk(ast.parse(open(path, encoding="utf-8").read())):
        if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "COPIED" for t in n.targets):
            return {c.value for c in ast.walk(n.value) if isinstance(c, ast.Constant) and isinstance(c.value, str)
                    and c.value.startswith("ci_")}
    return None


def render_path(dirs):
    """{module: path} of first-party modules loaded by a fresh `import ci_build, ci_codex_capture`."""
    code = ("import json, os, sys\nsys.path[:0] = sys.argv[1:]\nimport ci_build, ci_codex_capture\n"
            "roots = [os.path.normcase(os.path.abspath(d)) for d in sys.argv[1:]]\n"
            "print(json.dumps({k: m.__file__ for k, m in sys.modules.items() if getattr(m, '__file__', None) and "
            "os.path.normcase(os.path.dirname(os.path.abspath(m.__file__))) in roots}))\n")
    p = subprocess.run([sys.executable, "-I", "-B", "-c", code] + list(dirs), capture_output=True, timeout=120)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode("utf-8", "replace")[-400:])
    return json.loads(p.stdout.decode("utf-8").strip().splitlines()[-1])


def main(runner_only=False):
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
    planted = classify("def precompact_run(runner=None):\n    return sorted(runner)\n", "planted.py")
    ok("a runner passed POSITIONALLY to a callee with no contract fails (Part 3b F-1)",
       any(s[2] == "use" and s[3] is None for s in planted), planted)
    t = tempfile.mkdtemp(prefix="step6-fence-ctl-")
    ok("a run fake returning a 2-tuple fails", check_callable("run", lambda *a: (0, "x"), t) is not None)
    ok("a run fake whose third element is a problem string fails", check_callable("run", lambda *a: (0, "x", "why"), t)
       is not None)
    ok("a machine fake returning a tuple fails", check_callable("machine", lambda *a: (1,), t) is not None)
    ok("positive control: a run fake returning (0, str, None) passes", check_callable("run", lambda *a: (0, "x", None), t)
       is None)
    ok("positive control: a raising fake passes (\"or raises\")", check_callable("run", lambda *a: 1 / 0, t) is None)
    if runner_only:
        print("\n(--runner-only: legs 4-6 not run)\n%d failed" % len(FAILS))
        return 1 if FAILS else 0

    print("4. the installer's frozen list is the closure (C-15, C-18, C-43)")
    import shutil
    sys.path.insert(0, HERE)
    import install_bin as ib
    dirs = (HERE, CI)
    clos = closure(["dt_archive_trigger"], dirs)
    mods = {os.path.basename(p) for p in clos.values()}
    frozen_mods = set(ib.TA_MODULES + ib.CI_MODULES)
    folders = ((HERE, ib.REPO_TA), (CI, ib.REPO_CI))
    pairs = folder_pairs(clos, folders)
    frozen_pairs = {(d, f) for d, f in ib.FROZEN if f in frozen_mods}
    ok("modules: the AST closure of dt_archive_trigger.py equals the frozen list as (folder, file) pairs (%d)"
       % len(pairs), pairs == frozen_pairs,
       ("closure only", sorted(pairs - frozen_pairs), "list only", sorted(frozen_pairs - pairs)))
    dyn = dynamic_imports(clos.values())
    ok("dynamic imports in the closure name only literal standard-library modules (F-2)", not dyn, dyn)
    data = path_reads(clos.values()) - mods
    ok("data: the scripts the closure opens by path equal the frozen data list (%s)" % ", ".join(sorted(data)),
       data == set(ib.TA_DATA), (sorted(data), ib.TA_DATA))
    cap = copied_capture(os.path.join(HERE, "mutate_dt_archive_run.py"))
    ok("capture: COPIED's conversation-index members equal the frozen list's (%d)" % len(cap or ()),
       cap == set(ib.CI_MODULES), (sorted(cap or ()), ib.CI_MODULES))
    task = open(os.path.join(HERE, ib.TA_TASK[0]), encoding="utf-8").read()
    ok("the task runs the INSTALLED trigger, which is on the list", "transcript-archive-bin\\dt_archive_trigger.py"
       in task and "dt_archive_trigger.py" in ib.TA_MODULES)
    head = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True).stdout.decode().strip()
    t = tempfile.mkdtemp(prefix="step6-closure-")
    try:
        ib.install(head, "fence", os.path.join(t, "bin"), os.path.join(t, "root"))
        rec = set(ib.read_record(os.path.join(t, "bin"))[1])
        ok("record: a real temporary install's INSTALLED_FROM.txt lists exactly closure + data + task (%d)" % len(rec),
           rec == mods | data | set(ib.TA_TASK), sorted(rec ^ (mods | data | set(ib.TA_TASK))))
    except ib.InstallRefused as e:
        ok("record: a real temporary install ran", False, e)
    finally:
        shutil.rmtree(t, ignore_errors=True)

    print("5. the render path is the static closure (C-37)")
    try:
        live = {k: os.path.basename(v) for k, v in render_path(dirs).items()}
    except RuntimeError as e:
        live = None
        ok("a fresh import of ci_build + ci_codex_capture ran", False, e)
    if live is not None:
        static = {k: os.path.basename(v) for k, v in closure(["ci_build", "ci_codex_capture"], dirs).items()}
        ok("sys.modules after a fresh import equals the AST closure (%d: %s)" % (len(static), ", ".join(sorted(static))),
           live == static, ("runtime only", sorted(set(live) - set(static)), "static only", sorted(set(static) - set(live))))
        rpairs = folder_pairs(closure(["ci_build", "ci_codex_capture"], dirs), folders)
        ok("the render path sits inside the installed list, folder and file", rpairs <= frozen_pairs,
           sorted(rpairs - frozen_pairs))
        sys.path.insert(0, CI)
        import ci_codex_capture as cc
        ok("the redactor digest's module list (ci_codex_capture.RENDER_MODULES) is exactly the render path (r2 L57)",
           sorted(cc.RENDER_MODULES) == sorted(static), ("list only", sorted(set(cc.RENDER_MODULES) - set(static)),
                                                         "render only", sorted(set(static) - set(cc.RENDER_MODULES))))

    print("6. controls: the closure instruments can see what they claim to")
    t = tempfile.mkdtemp(prefix="step6-closure-ctl-")
    try:
        ta, ci = os.path.join(t, "ta"), os.path.join(t, "ci")
        shutil.copytree(HERE, ta, ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copytree(CI, ci, ignore=shutil.ignore_patterns("__pycache__", "*.json*"))
        with open(os.path.join(ta, "dt_archive_run.py"), "a", encoding="utf-8") as fh:
            fh.write("\n\ndef _planted():\n    import dt_offset_census\n    return os.path.join(HERE, 'dt_dupes.py')\n")
        c2 = closure(["dt_archive_trigger"], (ta, ci))
        ok("a planted FUNCTION-LEVEL import is in the closure", "dt_offset_census" in c2, sorted(c2))
        ok("a planted path-read script is found", "dt_dupes.py" in path_reads(c2.values()))
        ok("so the frozen list would then fail the module check",
           {os.path.basename(p) for p in c2.values()} != frozen_mods)
        with open(os.path.join(ci, "ci_codex_capture.py"), "a", encoding="utf-8") as fh:
            fh.write("\n\ndef _planted_dyn(name):\n    import importlib\n    importlib.import_module('ci_config')\n"
                     "    return __import__(name), __import__('calendar')\n")
        d3 = dynamic_imports([os.path.join(ci, "ci_codex_capture.py")])
        ok("a first-party name and a variable through importlib / __import__ are refused; a literal stdlib one is not",
           sorted(l for _, _, l in d3) == ["__import__(name)", "importlib.import_module('ci_config')"], d3)
    finally:
        shutil.rmtree(t, ignore_errors=True)
    # F-3 on its OWN clean copy pair (Part 3b r2): on the planted tree above the pair set already differs, so the
    # control could not fail
    t = tempfile.mkdtemp(prefix="step6-closure-pair-")
    try:
        ta, ci = os.path.join(t, "ta"), os.path.join(t, "ci")
        shutil.copytree(HERE, ta, ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copytree(CI, ci, ignore=shutil.ignore_patterns("__pycache__", "*.json*"))
        ctl_folders = ((ta, ib.REPO_TA), (ci, ib.REPO_CI))
        c0 = closure(["dt_archive_trigger"], (ta, ci))
        ok("a clean copy pair gives exactly the frozen pairs (the pair control's baseline)",
           folder_pairs(c0, ctl_folders) == frozen_pairs, sorted(folder_pairs(c0, ctl_folders) ^ frozen_pairs))
        shutil.copy(os.path.join(ci, "ci_text.py"), os.path.join(ta, "ci_text.py"))
        c3 = closure(["dt_archive_trigger"], (ta, ci))
        ok("a same-named ci_text.py in the transcript-archive folder: every basename still matches, the PAIRS do not",
           {os.path.basename(p) for p in c3.values()} == frozen_mods and folder_pairs(c3, ctl_folders) != frozen_pairs,
           sorted(folder_pairs(c3, ctl_folders) ^ frozen_pairs))
    finally:
        shutil.rmtree(t, ignore_errors=True)
    ok("a capture list one short fails", copied_capture(os.path.join(HERE, "mutate_dt_archive_run.py"))
       != set(ib.CI_MODULES[:-1]))
    print("\n%d failed" % len(FAILS))
    return 1 if FAILS else 0


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--suite":
        suite_child(sys.argv[2])
        sys.exit(0)
    sys.exit(main(runner_only="--runner-only" in sys.argv[1:]))
