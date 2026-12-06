"""Check every quote in cites.json is a verbatim substring of path:line at the ref, and every sha is a commit.
usage: python -I B_PRUNE_REASON_AUDIT_verify_cites.py <cites.json> <repo> <ref>"""
import sys, json, subprocess
sys.stdout.reconfigure(encoding="utf-8")
S, repo, ref = sys.argv[1], sys.argv[2], sys.argv[3]
cites = json.load(open(S, encoding="utf-8"))
def git(*a):
    p = subprocess.run(["git", "-C", repo, *a], capture_output=True)
    return p.returncode, p.stdout.decode("utf-8", "replace"), p.stderr.decode("utf-8", "replace")
cache = {}
bad = 0; n = 0
for key, e in cites.items():
    for c in e.get("cite", []):
        if "sha" in c:
            rc, out, err = git("cat-file", "-t", c["sha"])
            ok = rc == 0 and out.strip() == "commit"
            rc2, subj, _ = git("log", "-1", "--format=%s|%ad", "--date=short", c["sha"])
            for q in c.get("q", []):
                n += 1
                if q not in subj: ok = False; print("MISS", key, c["sha"], repr(q), "subject:", subj.strip())
            print(("OK  " if ok else "BAD ") + key, c["sha"], out.strip(), subj.strip()[:110])
            bad += (not ok)
            continue
        p = c["p"]
        if p not in cache:
            rc, out, err = git("show", f"{ref}:{p}")
            if rc != 0:
                print("READ-FAIL", p, err.strip()); cache[p] = None
            else:
                cache[p] = out.split("\n")
        lines = cache[p]
        if lines is None:
            bad += 1; continue
        ln = lines[c["l"] - 1].rstrip("\r") if c["l"] <= len(lines) else ""
        for q in c["q"]:
            n += 1
            if q in ln:
                print("OK  ", key, f"{p}:{c['l']}", repr(q[:70]))
            else:
                bad += 1
                hits = [i + 1 for i, x in enumerate(lines) if q in x]
                print("MISS", key, f"{p}:{c['l']}", repr(q[:70]), "found at", hits[:5])
# control: a fake quote and a fake sha must fail
rc, out, _ = git("cat-file", "-t", "deadbeef1")
print("CONTROL fake sha resolves?", rc == 0)
lines = cache.get("CLAUDE.md") or []
print("CONTROL fake quote on CLAUDE.md:118?", "PLACEMENT RULE (#565)" in (lines[117] if len(lines) > 117 else ""))
print("quotes checked", n, "bad", bad)
