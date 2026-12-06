"""B-PRUNE-REASON-AUDIT (row 1a, #1114): recount the audit table verdicts from the committed table itself.
usage: git show <ref>:"Claude Comms and Packages/Change Lists/B_PRUNE_REASON_AUDIT_TABLE.md" | python -I -X utf8 "Claude Comms and Packages/Change Lists/B_PRUNE_REASON_AUDIT_recount.py"
Splits cells on unescaped pipes; asserts every row has the header width."""
import sys, re, collections
t = sys.stdin.read().replace("\r\n", "\n").split("\n")
a = t.index("## The table"); b = next(i for i, l in enumerate(t) if l.startswith("## Footnotes"))
rows = [l for l in t[a:b] if re.match(r"^\| \d+ \| ", l)]
hdr = [c.strip() for c in re.split(r"(?<!\\)\|", t[a + 1])]
vi, ni = hdr.index("verdict"), hdr.index("neither")
A, N = collections.Counter(), collections.Counter()
for l in rows:
    c = [x.strip().strip("*` ") for x in re.split(r"(?<!\\)\|", l)]
    assert len(c) == len(hdr), (len(c), l[:60])
    A[c[vi]] += 1
    if c[ni] == "Y": N[c[vi]] += 1
print("rows", len(rows), dict(A), "neither", sum(N.values()), dict(N))
