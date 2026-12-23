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

# r2 (Langston F-3): copied from the $dt_bad_audit arm's form: case-insensitive, slash runs, start-anchored, no "$".
FENCE = [
    r"^/+api/+calibration/+ml/+recalibration/+trigger",
    r"^/+api/+schedulers/+run",
    r"^/+api/+vts/+regime-archive/+trigger",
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

CONTROLS = [
    "/api/health", "/api/calibration/ml/status", "/api/calibration/ml/trigger", "/api/calibration/latest",
    "/api/calibration/weights", "/api/calibration/generate", "/api/schedulers/status",
    "/api/schedulers/transparency-logs", "/api/vts/regime-archive", "/api/vts/regime-archive/latest",
    "/api/vts/regime-archive/summary", "/api/vts/regime-archive/manifest", "/api/vts/regime-archive/scheduler-status",
    "/api/vts/regime-archive/export", "/api/vts/regime-archive/verify", "/api/vts/regime-archive/compress",
    "/api/vts/regime-archive/drift",
]
for c in CONTROLS:
    if fenced(c):
        fails.append(("OVERBLOCK", "control", c, nginx_uri(c)))

# Positive control for the harness itself: a pattern with a deliberate hole must produce a MISS.
broken = re.compile(r"^/api/schedulers/run$")
hole = [r for r in variants("/api/schedulers/run") if express_routes(r, ["/api"], "/schedulers/run") and not broken.match(nginx_uri(r))]
print(f"spellings generated {checked}; reach a fenced handler in Express {reach}; controls {len(CONTROLS)}")
print(f"harness control: a case-sensitive, no-trailing-slash pattern misses {len(hole)} reachable spellings (must be > 0)")
for f in fails:
    print(" | ".join(f))
print(f"FAILED {len(fails)}")
sys.exit(1 if fails or not hole else 0)
