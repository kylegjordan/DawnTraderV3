"""Side-by-side: reader A and B upward-walk evidence vs the compiler walk, per row.
Usage: python obj4_blindfmt.py <walk.json> <chunks dir> [maxdepth] > out.md
Reader text is printed verbatim from the reader files (written before the walk ran)."""
import sys, json, re, os

walk = json.load(open(sys.argv[1], encoding="utf-8"))
cdir = sys.argv[2]
MAXD = int(sys.argv[3]) if len(sys.argv) > 3 else 6

def reader_rows(name):
    rows = {}
    for f in os.listdir(cdir):
        if f.endswith(f"_{name}.md") and f.startswith("OBJ4_L"):
            for line in open(os.path.join(cdir, f), encoding="utf-8"):
                m = re.match(r"^\| (L\d\d) \|", line)
                if m and m.group(1) not in rows:
                    cells = [c.strip() for c in line.strip().strip("|").split(" | ")]
                    rows[m.group(1)] = (f, cells)
    return rows

A, B = reader_rows("READER_A"), reader_rows("READER_B")

def flat(node, depth, out):
    if node is None or depth > MAXD: return
    pad = "  " * depth
    head = f"{pad}- {node.get('fn')} @ {node.get('at')}"
    if node.get("stop"): head += f"  [{node['stop'][:70]}]"
    if node.get("text_only_member_uses"): head += f"  text_only={node['text_only_member_uses']}"
    tests = [c for c in node.get("callers", []) if (c.get("stop") or "").startswith("TEST FILE")]
    if tests: head += f"  (+{len(tests)} test-file refs, not walked)"
    out.append(head)
    for c in node.get("callers", []):
        if c in tests: continue
        line = f"{pad}  <- {c['ref']}" + (f" try@{c['try_at']}" if c.get("try_at") else "")
        if c.get("stop"): line += f"  [{c['stop'][:60]}]"
        out.append(line)
        if c.get("up"): flat(c["up"], depth + 1, out)

print(f"# OBJ-4 re-walk, blind side-by-side (head {walk['head']}, program {walk['program_files']}, excluded {walk['excluded_files']})\n")
print(f"stop tally: {json.dumps(walk['stop_tally'])}\n")
for r in walk["results"]:
    i = r["id"]
    print(f"## {i} {r['site']}")
    for tag, src in (("A", A), ("B", B)):
        if i in src:
            f, c = src[i]
            print(f"- reader {tag} ({f}): class `{c[4] if len(c) > 4 else '?'}` | evidence: {c[5] if len(c) > 5 else '?'}")
    if r.get("error") or r.get("top_level"):
        print(f"- walk: {r.get('error') or 'TOP LEVEL'}\n"); continue
    print(f"- walk own_try: {r.get('own_try')}")
    out = []; flat(r["walk"], 0, out)
    print("```"); print("\n".join(out[:120]));
    if len(out) > 120: print(f"... {len(out) - 120} more lines in the JSON")
    print("```\n")
