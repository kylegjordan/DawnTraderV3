# #686 rehearsal case 6: the proposed F1 fence pattern against every spelling that can reach the three handlers.
# Two sides, each modelled from its source and named:
#  - EXPRESS (cb572666b, express ^4.21.2, path-to-regexp 0.1.12): matches the RAW pathname, case-insensitive,
#    one optional trailing slash, mounts strip their prefix plus one trailing slash. No percent-decoding.
#  - NGINX $uri: percent-decoded, slash runs merged (merge_slashes default on; no override in the site file),
#    "." and ".." segments resolved. The map tests $uri.
# Pass condition: every raw spelling Express routes to a fenced handler has a $uri the fence matches,
# and no route Express serves elsewhere is matched (controls).
import itertools, re, sys
from urllib.parse import unquote

# r3 (Langston C-3): the faithful copy of $dt_bad_audit keeps its boundary token (/|$): start-anchored, case-insensitive,
# slash runs, and the path must end or continue with "/", so ".../trigger/" is fenced and a future sibling such as
# "/api/schedulers/run-history" is not.
FENCE = [
    r"^/+api/+calibration/+ml/+recalibration/+trigger(/|$)",
    r"^/+api/+schedulers/+run(/|$)",
    r"^/+api/+vts/+regime-archive/+trigger(/|$)",
]
fence = [re.compile(p, re.I) for p in FENCE]

# Express mount chains at cb572666b: index.ts:485 app.use('/api'); routes.ts:21226 apiRouter.use('/calibration');
# routes.ts:21231 apiRouter.use('') for regime-archive; routes.ts:15578 apiRouter.post('/schedulers/run').
TARGETS = {
    "recal":   (["/api", "/calibration"], "/ml/recalibration/trigger"),
    "sched":   (["/api"], "/schedulers/run"),
    "archive": (["/api"], "/vts/regime-archive/trigger"),
}

def express_routes(raw, mounts, route):
    path = raw
    for m in mounts:
        mm = re.match(r"^" + re.escape(m) + r"/?(?=/|$)", path, re.I)
        if not mm:
            return False
        path = path[len(mm.group(0)):]
        if not path.startswith("/"):
            path = "/" + path
    return re.match(r"^" + re.escape(route) + r"/?$", path, re.I) is not None

def nginx_uri(raw):
    s = unquote(raw)
    s = re.sub(r"/{2,}", "/", s)
    out = []
    for seg in s.split("/")[1:]:
        if seg == ".":
            continue
        if seg == "..":
            if out: out.pop()
            continue
        out.append(seg)
    u = "/" + "/".join(out)
    if (s.endswith("/") or s.endswith("/.") or s.endswith("/..")) and not u.endswith("/"):
        u += "/"
    return u

def fenced(raw):
    u = nginx_uri(raw)
    return any(f.match(u) for f in fence)

def variants(full):
    segs = full.strip("/").split("/")
    out = set()
    seps = ["/", "//", "///", "/./", "/x/../"]
    for case in ("lower", "upper", "title"):
        cs = [s.upper() if case == "upper" else s.title() if case == "title" else s for s in segs]
        for i in range(len(cs) + 1):
            for sep in seps:
                parts = ["/" + cs[0]] if i != 0 else [sep + cs[0]] if sep != "/x/../" else ["/" + cs[0]]
                for k in range(1, len(cs)):
                    parts.append((sep if k == i else "/") + cs[k])
                p = "".join(parts)
                for tail in ("", "/", "//", "/."):
                    out.add(p + tail)
        # percent-encoded spellings: one letter, and the slashes
        base = "/" + "/".join(cs)
        for j, ch in enumerate(base):
            if ch.isalpha():
                out.add(base[:j] + "%%%02X" % ord(ch) + base[j + 1:])
        out.add(base.replace("/", "%2F", 2).replace("%2F", "/", 1))
    return out

fails, checked, reach = [], 0, 0
for name, (mounts, route) in TARGETS.items():
    full = "".join(mounts) + route
    for raw in sorted(variants(full)):
        checked += 1
        if express_routes(raw, mounts, route):
            reach += 1
            if not fenced(raw):
                fails.append(("MISS", name, raw, nginx_uri(raw)))

# r3 (Langston C-3): the controls are ENUMERATED from the code at cb572666b, not counted. Rule: every other route in the
# three neighbourhoods, plus /api/health.
CONTROLS = [
    # server/routes/calibration.ts, mounted at /api/calibration (routes.ts:21226): 8 routes less the fenced :182
    "/api/calibration/report",            # :70
    "/api/calibration/latest",            # :83
    "/api/calibration/generate",          # :99
    "/api/calibration/weights",           # :114
    "/api/calibration/raw",               # :130
    "/api/calibration/ml/trigger",        # :154
    "/api/calibration/ml/status",         # :225
    # server/routes/regime-archive.ts, mounted at '' under /api (routes.ts:21231): 10 routes less the fenced :222
    "/api/vts/regime-archive",            # :77
    "/api/vts/regime-archive/latest",     # :104
    "/api/vts/regime-archive/summary",    # :131
    "/api/vts/regime-archive/manifest",   # :148
    "/api/vts/regime-archive/scheduler-status",  # :175
    "/api/vts/regime-archive/export",     # :192
    "/api/vts/regime-archive/verify",     # :241
    "/api/vts/regime-archive/compress",   # :260
    "/api/vts/regime-archive/drift",      # :279
    # server/routes.ts /schedulers/*: 3 routes less the fenced :15578
    "/api/schedulers/status",             # :15554
    "/api/schedulers/transparency-logs",  # :15606
    # plus health (index.ts:491)
    "/api/health",
]
assert len(CONTROLS) == 19, len(CONTROLS)
# Future siblings that share a fenced prefix with no "/" after it. None exists at cb572666b; the boundary token must
# leave each unfenced so a later route is never silently blocked.
FUTURE = ["/api/schedulers/run-history", "/api/schedulers/runs", "/api/calibration/ml/recalibration/trigger-log",
          "/api/calibration/ml/recalibration/trigger-dry-run", "/api/schedulers/running",
          "/api/vts/regime-archive/triggers",
          # dot-suffix neighbours (Langston 1585213211815313411): $uri keeps the dot, so (/|$) must not match
          "/api/schedulers/run.", "/api/calibration/ml/recalibration/trigger.",
          # the third arm's dot-suffix neighbour, for symmetry (Langston 1585230091347165286; not a kill change)
          "/api/vts/regime-archive/trigger."]
# The sole proof carrier for the run./trigger. dot-suffix rows (procedure section 2, F1 caveat): fenced by count so an
# entry deleted from it turns this run red (Langston 2026-12-23 11:42Z).
assert len(FUTURE) == 9, len(FUTURE)
for c in FUTURE:
    if fenced(c):
        fails.append(("OVERBLOCK", "future-sibling", c, nginx_uri(c)))
# The trailing-slash and deeper spellings the boundary must still take.
for raw in ["/api/schedulers/run/", "/API/Schedulers/Run/", "/api/calibration/ml/recalibration/trigger/",
            "/api/vts/regime-archive/trigger/"]:
    if not fenced(raw):
        fails.append(("MISS", "boundary", raw, nginx_uri(raw)))
for c in CONTROLS:
    if fenced(c):
        fails.append(("OVERBLOCK", "control", c, nginx_uri(c)))

# Positive control for the harness itself: a pattern with a deliberate hole must produce a MISS.
broken = re.compile(r"^/api/schedulers/run$")
hole = [r for r in variants("/api/schedulers/run") if express_routes(r, ["/api"], "/schedulers/run") and not broken.match(nginx_uri(r))]
print(f"spellings generated {checked}; reach a fenced handler in Express {reach}; controls {len(CONTROLS)}; future siblings {len(FUTURE)}")
print(f"harness control: a case-sensitive, no-trailing-slash pattern misses {len(hole)} reachable spellings (must be > 0)")
for f in fails:
    print(" | ".join(f))

# r3 follow-up (Langston 1585206818173616200): each arm must be shown FAILING on a named mutant, so a passing run
# cannot be a fixture whose key stopped matching. A mutant is KILLED when the same checks above report at least
# one failure of the expected kind for that arm's own spellings.
ARM_TARGET = ["recal", "sched", "archive"]
ARM_FUTURE = {"recal": ["/api/calibration/ml/recalibration/trigger-log", "/api/calibration/ml/recalibration/trigger-dry-run"],
              "sched": ["/api/schedulers/run-history", "/api/schedulers/runs", "/api/schedulers/running"],
              "archive": ["/api/vts/regime-archive/triggers"]}
ARM_FUTURE["sched"].append("/api/schedulers/run."); ARM_FUTURE["recal"].append("/api/calibration/ml/recalibration/trigger."); ARM_FUTURE["archive"].append("/api/vts/regime-archive/trigger.")
def check(patterns):
    comp = [re.compile(p, f) for p, f in patterns]
    fz = lambda raw: any(c.match(nginx_uri(raw)) for c in comp)
    miss = {t: 0 for t in TARGETS}; over = {t: 0 for t in TARGETS}
    for name, (mounts, route) in TARGETS.items():
        for raw in variants("".join(mounts) + route):
            if express_routes(raw, mounts, route) and not fz(raw): miss[name] += 1
    for name, fut in ARM_FUTURE.items():
        over[name] += sum(1 for c in fut if fz(c))
    ctl = sum(1 for c in CONTROLS if fz(c))
    return miss, over, ctl
base = [(p, re.I) for p in FENCE]
m0 = check(base)
assert all(v == 0 for v in m0[0].values()) and all(v == 0 for v in m0[1].values()) and m0[2] == 0, m0
killed, survived = 0, []
for i, t in enumerate(ARM_TARGET):
    p = FENCE[i]
    mutants = [
        ("arm removed", [x for j, x in enumerate(base) if j != i], "miss"),
        ("boundary (/|$) removed", [(p.replace("(/|$)", ""), re.I) if j == i else x for j, x in enumerate(base)], "over"),
        ("boundary narrowed to $", [(p.replace("(/|$)", "$"), re.I) if j == i else x for j, x in enumerate(base)], "miss"),
        ("case-insensitive flag removed", [(p, 0) if j == i else x for j, x in enumerate(base)], "miss"),
        ("start anchor ^ removed, boundary removed", [(p[1:].replace("(/|$)", ""), re.I) if j == i else x for j, x in enumerate(base)], "over"),
        ("slash runs /+ narrowed to /", [(p.replace("/+", "/"), re.I) if j == i else x for j, x in enumerate(base)], "miss"),
    ]
    for label, pats, kind in mutants:
        miss, over, ctl = check(pats)
        n = miss[t] if kind == "miss" else over[t]
        if n > 0:
            killed += 1; print(f"MUTANT KILLED  arm {t}: {label} -> {kind} {n}")
        else:
            survived.append((t, label)); print(f"MUTANT SURVIVED arm {t}: {label} -> {kind} 0")
print(f"mutants killed {killed}, survived {len(survived)}")
print(f"FAILED {len(fails)}")
sys.exit(1 if fails or not hole else 0)
