#!/usr/bin/env python3
"""ci_static_check — B-CONVERSATION-INDEX (pre-audit A62, C-2 bounded by C-15): the two class-6 real-root literals may
appear in exactly ONE site in the index package — the `REVIEWER_ROOTS` assignment in `ci_class6.py`.

    python -I ci_static_check.py [<package dir>]

POPULATION: every file under the index package directory (this file's own directory by default), any extension —
never the repository, where seven legitimate tools (the disk gauge, Langston's memory writer and index guard,
Coltrane's memory tool) carry the same literals and would make a repo-wide fence red on day one.
EXPECTED OUTPUT, stated before it runs (`#744` rider):
    class-6 root literals: 1 site (class-6 module), 0 elsewhere in the index package
Exit 0 on that line. Exit 1 when a literal appears anywhere else (each named file:line). Exit 2 when the allowed site
itself is missing or holds no literal — the positive control: an instrument that finds nothing at the site it must
find cannot be trusted to find nothing elsewhere.
Written in Python, not shell: Git Bash rewrites an argument that starts with `/` into a Windows path, so a shell
`git grep` for these literals returns a false zero (measured 2026-12-23).
"""
import ast
import os
import sys

# Matched as fragments without the leading slash, so the check is not itself a site, and a variant spelling
# (`home/langston/.claude/projects`, a Windows-separated copy) is caught too.
FRAGMENTS = ("langston/.claude/projects", "coltrane/.codex/sessions")
SITE_FILE = "ci_class6.py"
SITE_NAME = "REVIEWER_ROOTS"


def _site_lines(path):
    tree = ast.parse(open(path, encoding="utf-8").read())
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == SITE_NAME for t in node.targets):
            return set(range(node.lineno, node.end_lineno + 1))
    return set()


def check(pkg):
    site_path = os.path.join(pkg, SITE_FILE)
    site = _site_lines(site_path) if os.path.exists(site_path) else set()
    at_site, elsewhere = 0, []
    me = os.path.abspath(__file__)
    for dp, dn, fn in os.walk(pkg):
        dn[:] = [d for d in dn if d not in ("__pycache__", ".git")]
        for n in sorted(fn):
            p = os.path.join(dp, n)
            if os.path.abspath(p) == me:
                continue
            try:
                text = open(p, encoding="utf-8", errors="replace").read()
            except OSError:
                continue
            for i, line in enumerate(text.split("\n"), 1):
                norm = line.replace("\\\\", "/").replace("\\", "/")
                if any(f in norm for f in FRAGMENTS):
                    if os.path.abspath(p) == os.path.abspath(site_path) and i in site:
                        at_site += 1
                    else:
                        elsewhere.append("%s:%d" % (os.path.relpath(p, pkg).replace(os.sep, "/"), i))
    return at_site, elsewhere


def main(argv):
    pkg = argv[1] if len(argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    at_site, elsewhere = check(pkg)
    if not at_site:
        print("class-6 root literals: REFUSED - the allowed site (%s %s) holds no literal" % (SITE_FILE, SITE_NAME))
        return 2
    print("class-6 root literals: 1 site (class-6 module), %d elsewhere in the index package" % len(elsewhere))
    for e in elsewhere:
        print("  " + e)
    return 1 if elsewhere else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
