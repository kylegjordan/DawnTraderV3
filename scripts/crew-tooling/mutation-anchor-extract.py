#!/usr/bin/env python3
"""Extract the find-anchors of every Python mutation harness named in the manifest.

B-MUTATION-ANCHOR-CHECK (row 5h1, KD-214). Called by mutation-anchor-check.mjs; never run
alone in CI. It READS each harness with `ast` and never imports or runs it, so a harness
whose anchors have drifted is reported here instead of failing half-way through its own run.

Output (stdout, JSON): {"harnesses": [{"id", "entries", "arms": [...]}, ...]}
  arm = {"line", "find" | null, "targets": [repo-relative path, ...] | null, "reason"}
  find/targets null  => the anchor could not be worked out from the source text alone
                        (built at run time, a regex, a helper we do not evaluate); `reason`
                        says why. The checker treats it as UNCHECKED, which must be pinned.

What it evaluates: string/number literals, + * % on them, chr(n), sep.join([...]), os.path.join of
known strings, tuples, lists, dicts,
module-level names (including tuple-unpacking assignments), subscripts of known tuples, and
calls to module-level helper functions, which become a CallMarker carrying the bound
arguments (defaults included). Everything else is Unknown, and an Unknown is never guessed.

Two harness shapes are read:
  table form      a module-level list named by the manifest's `container` (MUTANTS, MUTS ...),
                  whose entries carry (name, target, find, replace)
  call-site form  the manifest's `calls` maps a helper name to its target, e.g.
                  {"mutant": "<path>"}; every call to that helper is one arm, and its first
                  positional argument (or `find=`) is the anchor
"""
from __future__ import annotations

import ast
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")


class S(str):
    """A string that remembers the source line it came from."""
    line = 0


def s_at(value: str, line: int) -> S:
    out = S(value)
    out.line = line
    return out


class Unknown:
    def __init__(self, src: str):
        self.src = src

    def __repr__(self):
        return "Unknown(%s)" % self.src


class CallMarker:
    def __init__(self, name: str, args: list, line: int):
        self.name, self.args, self.line = name, args, line


class Evaluator:
    def __init__(self, tree: ast.Module):
        self.funcs = {n.name: n for n in tree.body if isinstance(n, ast.FunctionDef)}
        self.env: dict = {}
        self.run_body(tree.body)

    # -- assignments ------------------------------------------------------------------
    def assign(self, target, value_node, value=None):
        if value is None:
            value = self.ev(value_node)
        if isinstance(target, ast.Name):
            # an Unknown keeps the NAME it was assigned to, so a manifest `targets` map can key a
            # run-time path (BRIDGE = os.path.join(HERE, ...)) by that name
            self.env[target.id] = Unknown(target.id) if isinstance(value, Unknown) else value
        elif isinstance(target, (ast.Tuple, ast.List)):
            names = target.elts
            if isinstance(value, (tuple, list)) and len(value) == len(names):
                for t, v in zip(names, value):
                    self.assign(t, None, v)
            else:
                for t in names:
                    if isinstance(t, ast.Name):
                        self.env[t.id] = Unknown(t.id)

    def run_body(self, body):
        for st in body:
            if isinstance(st, ast.Assign):
                for t in st.targets:
                    self.assign(t, st.value)
            elif isinstance(st, ast.AnnAssign) and st.value is not None:
                self.assign(st.target, st.value)

    # -- expressions ------------------------------------------------------------------
    def ev(self, n):
        if isinstance(n, ast.Constant):
            if isinstance(n.value, str):
                return s_at(n.value, n.lineno)
            return n.value
        if isinstance(n, ast.Name):
            if n.id in self.env:
                return self.env[n.id]
            return Unknown(n.id)
        if isinstance(n, ast.Tuple):
            return tuple(self.ev(e) for e in n.elts)
        if isinstance(n, ast.List):
            return [self.ev(e) for e in n.elts]
        if isinstance(n, ast.Dict):
            out = {}
            for k, v in zip(n.keys, n.values):
                if k is None:
                    return Unknown(ast.unparse(n))
                kv = self.ev(k)
                if isinstance(kv, Unknown):
                    return Unknown(ast.unparse(n))
                out[kv] = self.ev(v)
            return out
        if isinstance(n, ast.BinOp):
            a, b = self.ev(n.left), self.ev(n.right)
            if isinstance(a, Unknown) or isinstance(b, Unknown):
                return Unknown(ast.unparse(n))
            try:
                if isinstance(n.op, ast.Add):
                    r = a + b
                elif isinstance(n.op, ast.Mult):
                    r = a * b
                elif isinstance(n.op, ast.Mod) and isinstance(a, str):
                    r = a % b
                else:
                    return Unknown(ast.unparse(n))
            except Exception:
                return Unknown(ast.unparse(n))
            if isinstance(r, str):
                return s_at(r, getattr(a, "line", 0) or n.lineno)
            return r
        if isinstance(n, ast.Subscript):
            v, k = self.ev(n.value), n.slice
            if isinstance(v, (tuple, list, dict, str)) and not isinstance(v, Unknown):
                try:
                    if isinstance(k, ast.Slice):
                        lo = self.ev(k.lower) if k.lower else None
                        hi = self.ev(k.upper) if k.upper else None
                        if any(isinstance(x, Unknown) for x in (lo, hi)) or k.step:
                            return Unknown(ast.unparse(n))
                        return v[lo:hi]
                    kv = self.ev(k)
                    if isinstance(kv, Unknown):
                        return Unknown(ast.unparse(n))
                    return v[kv]
                except Exception:
                    return Unknown(ast.unparse(n))
            return Unknown(ast.unparse(n))
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name):
                if n.func.id == "chr" and len(n.args) == 1 and not n.keywords:
                    c = self.ev(n.args[0])
                    if isinstance(c, int):
                        return s_at(chr(c), n.lineno)
                if n.func.id in self.funcs:
                    return self.bind(self.funcs[n.func.id], n)
            if (isinstance(n.func, ast.Attribute) and n.func.attr == "join" and len(n.args) == 1
                    and not n.keywords and ast.unparse(n.func) != "os.path.join"):
                sep, parts = self.ev(n.func.value), self.ev(n.args[0])
                if isinstance(sep, str) and isinstance(parts, (list, tuple)) and all(isinstance(x, str) for x in parts):
                    return s_at(sep.join(parts), getattr(parts[0], "line", 0) or n.lineno if parts else n.lineno)
            if ast.unparse(n.func) == "os.path.join" and not n.keywords:
                parts = [self.ev(a) for a in n.args]
                if parts and all(isinstance(x, str) for x in parts):
                    return s_at("/".join(parts), n.lineno)
            return Unknown(ast.unparse(n))
        return Unknown(ast.unparse(n))

    def bind(self, fn: ast.FunctionDef, call: ast.Call):
        params = [a.arg for a in fn.args.args]
        defaults = fn.args.defaults
        bound = {}
        for p, d in zip(params[len(params) - len(defaults):], defaults):
            bound[p] = self.ev(d)
        for p, a in zip(params, call.args):
            bound[p] = Unknown(ast.unparse(a)) if isinstance(a, ast.Starred) else self.ev(a)
        for kw in call.keywords:
            if kw.arg is None:
                return Unknown(ast.unparse(call))
            bound[kw.arg] = self.ev(kw.value)
        args = [bound.get(p, Unknown("<missing %s>" % p)) for p in params]
        return CallMarker(fn.name, args, call.lineno)


def find_container(tree, name, line):
    """Return (assign node, enclosing body) for `name = ...`, at `line` if given."""
    hits = []
    for parent in ast.walk(tree):
        for field in ("body", "orelse", "finalbody"):
            body = getattr(parent, field, None)
            if not isinstance(body, list):
                continue
            for st in body:
                if isinstance(st, ast.Assign) and any(
                        isinstance(t, ast.Name) and t.id == name for t in st.targets):
                    hits.append((st, body))
    if line is not None:
        hits = [h for h in hits if h[0].lineno == line]
    if not hits:
        raise LookupError("container %s%s not found" % (name, "" if line is None else " at line %d" % line))
    hits.sort(key=lambda h: h[0].lineno)
    return hits[0]


def container_entries(ev: Evaluator, node):
    """List of (entry value, line). A list comprehension over a literal sequence counts one
    Unknown entry per item; `a + b` concatenates the parts."""
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        return container_entries(ev, node.left) + container_entries(ev, node.right)
    if isinstance(node, ast.ListComp) and len(node.generators) == 1:
        it = ev.ev(node.generators[0].iter)
        if isinstance(it, (tuple, list)):
            src = ast.unparse(node.elt)
            return [(Unknown("computed at run time by %s" % src), getattr(x, "line", node.lineno) or node.lineno)
                    for x in it]
        return [(Unknown("list comprehension over %s" % ast.unparse(node.generators[0].iter)), node.lineno)]
    if isinstance(node, ast.Dict):   # one entry per key; a form with "each" walks a list value
        return [(ev.ev(v), v.lineno) for v in node.values]
    if isinstance(node, (ast.List, ast.Tuple)):
        return [(ev.ev(e), e.lineno) for e in node.elts]
    v = ev.ev(node)
    if isinstance(v, (list, tuple)):
        return [(x, node.lineno) for x in v]
    return [(Unknown("container is %s" % ast.unparse(node)[:80]), node.lineno)]


def pick(seq, i):
    if i is None:
        return None
    if isinstance(seq, (tuple, list)) and -len(seq) <= i < len(seq):
        return seq[i]
    raise IndexError


def edits_of(entry, form):
    """Apply one declared form to an entry. Returns [(find, target_value)] or raises."""
    x = entry
    if form.get("each") and isinstance(x, list):
        rest = dict(form, each=False)
        out = []
        for item in x:
            out.extend(edits_of(item, rest))
        return out
    if form.get("at") is not None:
        x = pick(x, form["at"])
    if form.get("call"):
        if not (isinstance(x, CallMarker) and x.name == form["call"]):
            raise ValueError("not a %s(...) call" % form["call"])
        return [(pick(x.args, form["find"]), pick(x.args, form.get("target")))]
    if form.get("nest") is not None:
        inner = pick(x, form["nest"])
        if not isinstance(inner, (list, tuple)) or not inner or not all(isinstance(t, (tuple, list)) for t in inner):
            raise ValueError("no nested list of edits")
        return [(pick(t, form["find"]), pick(t, form.get("target"))) for t in inner]
    if not isinstance(x, (tuple, list)):
        raise ValueError("not a tuple")
    if "width" in form and len(x) != form["width"]:
        raise ValueError("width %d, form wants %d" % (len(x), form["width"]))
    return [(pick(x, form["find"]), pick(x, form.get("target")))]


def resolve_targets(spec, tv):
    """Turn a target value into repo-relative paths, or return a reason string."""
    if tv is None:
        if spec.get("target"):
            return [spec["target"]]
        return "the form names no target and the manifest gives no fixed target"
    if isinstance(tv, (tuple, list)):
        out = []
        for t in tv:
            r = resolve_targets(spec, t)
            if isinstance(r, str):
                return r
            out.extend(r)
        return out
    tmap = spec.get("targets", {})
    if isinstance(tv, Unknown):
        if tv.src in tmap:
            return [tmap[tv.src]]
        return "target is computed at run time: %s" % tv.src
    if isinstance(tv, str):
        if str(tv) in tmap:
            return [tmap[str(tv)]]
        return [os.path.normpath(os.path.join(spec.get("base", ""), str(tv))).replace(os.sep, "/")]
    return "target is not a string: %r" % (tv,)


def extract_calls(tree, ev, spec):
    """The call-site form: a harness with no table, whose mutations are calls like
    mutant(anchor, ...) scattered through the file. `calls` maps each mutation function's name
    to the repo file it reads; the anchor is the call's argument number `find` (default 0)."""
    calls = [n for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
             and n.func.id in spec["calls"]]
    calls.sort(key=lambda n: n.lineno)
    arms = []
    for c in calls:
        i = spec.get("find", 0)
        if i >= len(c.args) or isinstance(c.args[i], ast.Starred):
            arms.append({"line": c.lineno, "find": None, "targets": None,
                         "reason": "%s(...) call has no anchor argument %d" % (c.func.id, i)})
            continue
        fv = ev.ev(c.args[i])
        if not isinstance(fv, str):
            arms.append({"line": c.lineno, "find": None, "targets": None,
                         "reason": "anchor is computed at run time: %s" % ast.unparse(c.args[i])[:120]})
            continue
        arms.append({"line": c.lineno, "find": str(fv), "targets": [spec["calls"][c.func.id]], "reason": None})
    return {"id": spec["id"], "entries": len(calls), "arms": arms}


def extract(root, spec):
    path = os.path.join(root, spec["harness"])
    tree = ast.parse(open(path, encoding="utf-8").read(), filename=spec["harness"])
    ev = Evaluator(tree)
    if spec.get("calls"):
        return extract_calls(tree, ev, spec)
    node, body = find_container(tree, spec["container"], spec.get("container_line"))
    if body is not tree.body:   # a container inside a function: replay its preceding assignments
        ev.run_body(body[:body.index(node)])
    entries = container_entries(ev, node.value)
    arms = []
    for entry, eline in entries:
        if isinstance(entry, Unknown):
            arms.append({"line": eline, "find": None, "targets": None, "reason": entry.src})
            continue
        found = None
        for form in spec["forms"]:
            try:
                found = edits_of(entry, form)
                break
            except (ValueError, IndexError):
                continue
        if found is None:
            arms.append({"line": eline, "find": None, "targets": None,
                         "reason": "entry matches no declared form"})
            continue
        for fv, tv in found:
            line = getattr(fv, "line", 0) or eline
            if isinstance(fv, Unknown):
                arms.append({"line": line, "find": None, "targets": None,
                             "reason": "anchor is computed at run time: %s" % fv.src})
                continue
            if not isinstance(fv, str):
                arms.append({"line": line, "find": None, "targets": None,
                             "reason": "anchor is not a string: %r" % (fv,)})
                continue
            tr = resolve_targets(spec, tv)
            if isinstance(tr, str):
                arms.append({"line": line, "find": str(fv), "targets": None, "reason": tr})
                continue
            arms.append({"line": line, "find": str(fv), "targets": tr, "reason": None})
    return {"id": spec["id"], "entries": len(entries), "arms": arms}


def main():
    if len(sys.argv) != 3:
        print("usage: mutation-anchor-extract.py <repo-root> <manifest.json>", file=sys.stderr)
        return 2
    root, manifest = sys.argv[1], sys.argv[2]
    specs = json.load(open(manifest, encoding="utf-8"))["harnesses"]
    out = []
    for spec in specs:
        if spec.get("lang") != "py":
            continue
        try:
            out.append(extract(root, spec))
        except Exception as exc:   # an unreadable harness is a result, not a crash
            out.append({"id": spec["id"], "entries": None, "arms": [],
                        "error": "%s: %s" % (type(exc).__name__, exc)})
    json.dump({"harnesses": out}, sys.stdout, ensure_ascii=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())
