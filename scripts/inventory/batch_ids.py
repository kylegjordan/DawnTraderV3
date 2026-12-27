"""B-BATCH-ID-ALIAS-GRAMMAR P-8: the ONE batch-id grammar and alias table the inventory scripts use.

Python cannot import the checker's config.mjs, so ID_ALTERNATIVES below is a copy of BATCH_ID_PATTERNS, line for line,
and scripts/inventory/batch_ids.test.mjs FAILS when the two read the shared fixture list
(scripts/governance-checker/batch-id-fixtures.json) differently. Edit both together.
The aliases are NOT copied: they are read from scripts/governance-checker/batch-id-aliases.json, the single source,
resolved from this file's location; a missing or malformed file exits non-zero, naming the file."""
import json, re, sys
from pathlib import Path

ALIAS_FILE = Path(__file__).resolve().parents[2] / "scripts" / "governance-checker" / "batch-id-aliases.json"

_G = r"(?<![A-Za-z0-9_-])"  # the checker's left boundary, on every line
ID_ALTERNATIVES = [
    _G + r"P\d{1,3}-B\d+(?:\.\d+)?[a-z]?\b",
    _G + r"P\d{1,3}-B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*\b",
    _G + r"P\d{1,3}-REORG-B\d+(?:\.\d+)*[a-z]?\b",
    _G + r"reorg-B\d+(?:\.\d+)*[a-z]?\b",
    _G + r"B-NEW-\d+[a-z]?(?:\.\d+)?\b",
    _G + r"B\d{2,}\.\d+[a-z]?(?:-[A-Z])?\b",
    _G + r"B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\d[a-z]|[A-Z0-9]+))*(?:\.\d+)?\b",
    _G + r"T-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b",
    _G + r"R-[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b",
    _G + r"F-G-\d+[a-z]?\b",
    _G + r"F-G(?![A-Za-z0-9_])(?!-[A-Za-z0-9])",
]
_ALT = "|".join(f"(?:{a})" for a in ID_ALTERNATIVES)
# A backtick-quoted batch id, as the plan and issue text write them; findall returns the id.
NAME = re.compile(r"`(" + _ALT + r")`")
# The same grammar unquoted, for scripts that read ids from running text; findall returns the ids.
ANY = re.compile(r"(" + _ALT + r")")


def is_batch_id(s):
    return bool(re.fullmatch(_ALT, s))


def load_aliases(path=ALIAS_FILE):
    """alias -> canonical, with the checker's refusals (config.mjs parseAliasFile). Exits 2 on any failure."""
    def die(msg):
        print(f"batch_ids: REFUSED - the batch-id alias file {path}: {msg}", file=sys.stderr)
        sys.exit(2)
    try:
        text = Path(path).read_text(encoding="utf-8")
    except OSError as e:
        die(f"unreadable ({e})")
    if not text.strip():
        die("empty")
    try:
        rows = json.loads(text).get("aliases")
    except (ValueError, AttributeError) as e:
        die(f"unparseable ({e})")
    if not isinstance(rows, list) or not rows:
        die('no "aliases" rows')
    whole = re.compile(rf"^(?:{_ALT})$")
    out = {}
    for i, r in enumerate(rows):
        for k in ("alias", "canonical", "ruling"):
            if not isinstance(r, dict) or not isinstance(r.get(k), str) or not r[k].strip():
                die(f'row {i} missing "{k}"')
        a, c = r["alias"], r["canonical"]
        for n in (a, c):
            if not whole.match(n):
                die(f"row {i}: {n} is not one whole batch id")
        if a == c:
            die(f"row {i}: alias {a} equals its canonical")
        if a in out:
            die(f"row {i}: duplicate alias {a}")
        out[a] = c
    for a, c in out.items():
        if c in out:
            die(f"{a} -> {c}, which is itself an alias (no chains)")
    return out


def canonical(name, aliases):
    return aliases.get(name, name)


if __name__ == "__main__":
    # Test hook for batch_ids.test.mjs: read subjects as JSON on stdin, print what NAME reads from each, backtick-quoted.
    if sys.argv[1:] == ["--read"]:
        subjects = json.load(sys.stdin)
        print(json.dumps([NAME.findall(f"`{s}`") for s in subjects]))
    elif sys.argv[1:] == ["--read-text"]:
        subjects = json.load(sys.stdin)
        print(json.dumps([[ANY.findall(f"x {s} y"), is_batch_id(s)] for s in subjects]))
    elif sys.argv[1:2] == ["--aliases"] and len(sys.argv) <= 3:
        print(json.dumps(load_aliases(*sys.argv[2:3]), sort_keys=True))
    else:
        print("usage: batch_ids.py --read|--read-text < subjects.json | --aliases [path]", file=sys.stderr)
        sys.exit(64)
