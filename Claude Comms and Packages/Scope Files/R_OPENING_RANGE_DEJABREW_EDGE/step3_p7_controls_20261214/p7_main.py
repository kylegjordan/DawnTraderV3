#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE P7b - the staging main(): ONE arm of ONE group per process (P7_NOTES §11).

Design r1 at b9d747041 (P7_NOTES §11); Langston's wiring conditions 1585561471398584392 point 4 and his rulings on r1,
1585564755135832106 (i)-(iii). Exploratory (KD-216). No staging run until P7a's quotes are in (§11(f)): with today's
merged quote file every no-event leg is `outside_extraction` by construction.

    python3 -I p7_main.py --group "xStock perp" --instant end_of_minute --offset primary \
        --pricing <p6b_price.py> --out-dir <NEW folder> --topic-sha <sha> -- <p6b_price args, without --out-dir>

What it does, in order (exit codes in brackets):
  1. Parse. MEASURED is refused here, before anything is read or written [2] (ruling (iii): run over control mornings
     today it would read a FIRST_VIS key-set shortfall as an availability finding). The ASSUMED arms are xStock spot
     only, the -10 s sensitivity is xStock perp only, the out-dir must not exist, and p6b's --out-dir is ours [2].
  2. The pricing module is imported ONCE and installed as p7_builders' instance, so build_group's walk19a and this
     file's lookup are the same object. Its git blob must equal --expect-blob [4]. MemAvailable is printed.
  3. p6b_price.main(argv) runs in-process into <out-dir>/p6b. Every non-zero SystemExit is re-raised with its own code
     (3 is p6b's EXPECT gate). A zero is not the pass: it proceeds only if the module's MISMATCH list is empty AND the
     fresh p6b_trades.csv hashes --expect-trades-sha; main returning without exiting is refused [4].
  4. The frozen product-days of the group come from the rerun2 rows the module itself read (P7_NOTES §0: date <=
     2026-12-02, bar basis not unverified-legacy / gate-deployed-unrecorded). Population control: their longs must be
     exactly the module's need_bars for the group [4]. Every (snap, sym) must have a residual row (never a default;
     ruling (i) 3) and every xStock perp symbol an offset [4].
  5. Second bar pass over the module's own bar files, the kd179 parse and exchange check unchanged, kept for the
     group's frozen product-days and the 989. Identity control (ruling (ii)): the foreign-exchange census, the count
     of rows outside the 989 (P6b's `rows outside the 989 keys (not loaded)`), and the 989 duplicate / conflict counts
     equal the module's; the 989 key SETS are equal, then every 989 key's bars are equal (module side read with
     .get, never [] - bars is a defaultdict). A differing duplicate minute on a widened (non-989) key refuses: there
     it has no P6b comparator, and first-copy-kept would make content depend on input order [4].
  6. The residual-gate exclusions are named before the walk: (snap, sym, value, kind) for every product over
     RESID_GATE_BPS in the arm's residual kind (ownfit for the primary offset, class for xStock perp's -10 s).
  7. fill(key, instant, side) = the module's lookup at the arm's offset; its status is censused (`fill:<status>`)
     FIRST, then the gate ANDs in (`fill:resid_gate`, only ever a quote-covered leg), as make_row orders it.
  8. build_group + grade_group; the receipt (stdout and <out-dir>/p7_receipt.json) carries the module blob and the
     trades sha side by side, the claimed topic sha, the arms, the population, the bar control, the exclusions and
     the legs they suppressed, the fill census, MemAvailable at start beside maxRSS, calls = 1.
  9. Database use is stated from the import set: none of NET_MODULES may be imported by the end of the run [5]. Its
     reach is "no such module imported", not "no database access" (a dynamic import is outside it).
The 1.2 GB / 300 s kill guard is the run script's watcher, as in the P6b re-proof; nothing here enforces memory.
"""
import argparse
import csv
import hashlib
import importlib.util
import json
import os
import sys
from collections import Counter
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
EXPECT_BLOB = "c8c7af52551ec9197ab3719740240d853e871e63"      # refactored p6b_price (topic b133abbaa)
EXPECT_TRADES = "4260ea3fa6f7acff788dc49022e07f9146537c4bd0b39f6de3255ca42aa3afff"   # P6b receipt p6b_trades.csv
FROZEN_LAST = "2026-12-02"
EXCLUDED_BASIS = ("unverified-legacy", "gate-deployed-unrecorded")
GROUPS = ("xStock spot", "xStock perp", "crypto spot", "crypto perp")
INSTANT_ARMS = ("end_of_minute", "assumed_p50", "assumed_986")
OFFSET_ARMS = ("primary", "sens_m10")
NET_MODULES = ("socket", "ssl", "subprocess", "urllib.request", "http.client", "psycopg", "psycopg2", "asyncpg",
               "pg8000", "sqlite3")
PERP_SNAP = "xstock_perp_ticker_snap"
SPOT_GROUP, PERP_GROUP = "xStock spot", "xStock perp"
RULING_III = "MEASURED is deferred to a later round (Langston 1585564755135832106 (iii)); no receipt for this arm"


class Refused(Exception):
    """A refusal with its exit code: 2 = the arguments, 4 = a check, 5 = the import set."""
    def __init__(self, msg, code=4):
        super().__init__(msg)
        self.code = code


def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


C = _load("p7_controls")
B = C.B


def P(*a):
    print(*a, flush=True)


def git_blob(path):
    with open(path, "rb") as f:
        data = f.read()
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def mem_available_kb():
    try:
        with open("/proc/meminfo") as f:
            for line in f:
                if line.startswith("MemAvailable:"):
                    return int(line.split()[1])
    except OSError:
        return None
    return None


def max_rss_kb():
    try:
        import resource
    except ImportError:
        return None
    return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss


def parse(argv):
    if "--" in argv:
        i = argv.index("--")
        own, p6b = argv[:i], argv[i + 1:]
    else:
        own, p6b = argv, []
    ap = argparse.ArgumentParser(prog="p7_main.py")
    ap.add_argument("--group", required=True, choices=GROUPS)
    ap.add_argument("--instant", required=True, choices=INSTANT_ARMS + ("measured",))
    ap.add_argument("--offset", required=True, choices=OFFSET_ARMS)
    ap.add_argument("--pricing", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--topic-sha", required=True)
    ap.add_argument("--expect-blob", default=EXPECT_BLOB)
    ap.add_argument("--expect-trades-sha", default=EXPECT_TRADES)
    a = ap.parse_args(own)
    if a.instant == "measured":
        raise Refused(RULING_III, 2)
    if a.instant != "end_of_minute" and a.group != SPOT_GROUP:
        raise Refused("the ASSUMED availability arms are xStock spot only, not %r" % a.group, 2)
    if a.offset == "sens_m10" and a.group != PERP_GROUP:
        raise Refused("the -10 s sensitivity offset is xStock perp only, not %r" % a.group, 2)
    if any(x == "--out-dir" or x.startswith("--out-dir=") for x in p6b):
        raise Refused("p6b's --out-dir is set by this runner (a fresh <out-dir>/p6b), not passed through", 2)
    if not p6b:
        raise Refused("no p6b_price arguments after --", 2)
    if os.path.lexists(a.out_dir):
        raise Refused("--out-dir %s already exists: the run needs a fresh folder" % a.out_dir, 2)
    return a, p6b


def run_p6b(mod, p6b_argv, out):
    """Step 3. Returns the trades sha; re-raises any non-zero exit with its own code."""
    try:
        mod.main(p6b_argv + ["--out-dir", out])
    except SystemExit as e:
        code = e.code
    else:
        raise Refused("p6b_price.main returned without exiting: no exit code to read")
    if code != 0:
        P("p6b_price.main exited %r: re-raised, no receipt" % (code,))
        raise SystemExit(code if isinstance(code, int) else 1)
    if mod.MISMATCH:
        raise Refused("p6b exited 0 with EXPECT mismatches %r" % (mod.MISMATCH,))
    return sha256_file(os.path.join(out, "p6b_trades.csv"))


def frozen_rows(mod, group):
    """Step 4. P7_NOTES §0 on the rerun2 rows the module itself read."""
    return sorted((r for r in mod.rr.values()
                   if r["group"] == group and r["date"] <= FROZEN_LAST and r["basis"] not in EXCLUDED_BASIS),
                  key=lambda r: (r["date"], r["tbl"], r["sym"]))


def day_key(r):
    return r["tbl"], r["sym"], datetime.strptime(r["date"], "%Y-%m-%d").date()


def population_checks(mod, group, rows, offset_arm):
    longs = {day_key(r) for r in rows if r["status"] == "event" and r["side"] == "1"}
    need_g = {k for k in mod.need_bars if mod.GROUP[k[0]] == group}
    if longs != need_g:
        raise Refused("population: the group's frozen longs (%d) are not the module's need_bars for it (%d); "
                      "only-ours %d, only-module %d" % (len(longs), len(need_g), len(longs - need_g),
                                                         len(need_g - longs)))
    prods = sorted({(mod.SNAP[r["tbl"]], r["sym"]) for r in rows})
    missing = [k for k in prods if k not in mod.resid]
    if missing:
        raise Refused("no residual row for %d product(s) of the frozen set (refused, not gated): %s"
                      % (len(missing), missing))
    perp = [s for snap, s in prods if snap == PERP_SNAP and s not in mod.XPERP]
    if perp:
        raise Refused("no frozen offset for xStock perp product(s) %s" % perp)
    kind = "class" if offset_arm == "sens_m10" else "ownfit"
    return longs, prods, kind


def bar_pass(mod, wide):
    """Step 5. The kd179 loader as p6b runs it, over the module's own files, kept for the 989 and `wide`."""
    need = mod.need_bars
    bars, foreign, st = {}, Counter(), Counter()
    wide_conflicts = []
    for path in mod.a.bars:
        with open(path) as f:
            for r in csv.DictReader(f):
                if r["exchange"] != mod.EXCHANGE[r["tbl"]]:
                    foreign[(r["tbl"], r["exchange"], r["symbol"])] += 1
                    continue
                t = datetime.strptime(r["interval_begin"].replace("T", " ")[:19], "%Y-%m-%d %H:%M:%S")
                k = (r["tbl"], r["symbol"], t.date())
                in989 = k in need
                if not in989:
                    st["outside_989"] += 1
                    if k not in wide:
                        continue
                v = tuple(float(r[x]) for x in ("open", "high", "low", "close"))
                m = bars.setdefault(k, {})
                if t in m:
                    if in989:
                        st["dupes_989"] += 1
                        st["conflicts_989"] += m[t] != v
                    else:
                        st["dupes_wide"] += 1
                        if m[t] != v:
                            wide_conflicts.append((k, str(t)))
                    continue
                m[t] = v
    return bars, foreign, st, wide_conflicts


def bar_control(mod, bars, foreign, st, wide_conflicts):
    need = mod.need_bars
    fails = []
    if dict(foreign) != dict(mod.foreign_exchange):
        fails.append("foreign-exchange census differs from the module's")
    if st["outside_989"] != mod.skipped:
        fails.append("rows outside the 989: ours %d, module %d" % (st["outside_989"], mod.skipped))
    if (st["dupes_989"], st["conflicts_989"]) != (mod.dupes, mod.conflicts):
        fails.append("989 duplicates/conflicts: ours %d/%d, module %d/%d"
                     % (st["dupes_989"], st["conflicts_989"], mod.dupes, mod.conflicts))
    ours = {k for k in bars if k in need}
    theirs = {k for k in list(mod.bars) if k in need}
    if ours != theirs:
        fails.append("989 key sets differ: only-ours %d, only-module %d" % (len(ours - theirs), len(theirs - ours)))
    differ = sum(1 for k in need if bars.get(k) != mod.bars.get(k))
    if differ:
        fails.append("%d of the 989 keys carry different bars" % differ)
    if wide_conflicts:
        fails.append("%d differing duplicate minute(s) on widened keys, first %s"
                     % (len(wide_conflicts), wide_conflicts[0]))
    rec = {"outside_989": st["outside_989"], "module_skipped": mod.skipped, "dupes_989": st["dupes_989"],
           "conflicts_989": st["conflicts_989"], "dupes_wide": st["dupes_wide"], "keys_989": len(ours),
           "keys_kept": len(bars), "keys_989_differing": differ, "foreign_exchange_rows": sum(foreign.values())}
    if fails:
        raise Refused("bar-pass identity control: " + "; ".join(fails))
    return rec


def exclusions(mod, prods, kind):
    i = 0 if kind == "class" else 1
    return {k: mod.resid[k][i] for k in prods if mod.resid[k][i] > mod.RESID_GATE_BPS}


def make_fill(mod, offset_arm, census, excluded):
    def off_for(key):
        snap, sym = key
        if snap == PERP_SNAP:
            return mod.XPERP[sym] if offset_arm == "primary" else mod.XPERP_CLASS
        return mod.OFFSET[snap]

    def fill(key, instant_us, side):
        if side not in ("ask", "bid"):
            raise ValueError("side %r" % (side,))
        L, bid, ask = mod.lookup(key, instant_us, off_for(key))
        census["fill:" + L["status"]] += 1          # the feed measurement, before the gate (make_row :308-309)
        if L["status"] != "covered":
            return None
        if key in excluded:
            census["fill:resid_gate"] += 1          # only ever a quote-covered leg (make_row :323)
            return None
        return ask if side == "ask" else bid
    return fill


def instants_for(mod, name):
    if name == "end_of_minute":
        return C.end_of_minute
    return C.assumed_instants((mod.LAG_P50 if name == "assumed_p50" else mod.LAG_BOUND) / 1e6)


def run(argv):
    a, p6b_argv = parse(argv)
    P("p7_main utc_start", datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    mem0 = mem_available_kb()
    P("MemAvailable at start (kB):", mem0 if mem0 is not None else "unavailable (no /proc/meminfo)")
    blob = git_blob(a.pricing)
    P("pricing module %s blob %s (expected %s); topic sha (claimed, not verified here) %s"
      % (a.pricing, blob, a.expect_blob, a.topic_sha))
    if blob != a.expect_blob:
        raise Refused("pricing module blob %s is not the expected %s" % (blob, a.expect_blob))
    mod = B.load_pricing(a.pricing)
    B._P = mod                      # one instance: build_group's walk19a and this file's lookup
    if C.B.pricing() is not mod:
        raise Refused("p7_controls does not see the module main() runs in")
    os.makedirs(a.out_dir)
    out6 = os.path.join(a.out_dir, "p6b")
    trades_sha = run_p6b(mod, p6b_argv, out6)
    P("p6b exit 0, MISMATCH [], p6b_trades.csv sha256 %s (expected %s), module blob %s"
      % (trades_sha, a.expect_trades_sha, blob))
    if trades_sha != a.expect_trades_sha:
        raise Refused("p6b_trades.csv sha256 %s is not the expected %s" % (trades_sha, a.expect_trades_sha))
    rows = frozen_rows(mod, a.group)
    longs, prods, kind = population_checks(mod, a.group, rows, a.offset)
    wide = {day_key(r) for r in rows}
    bars, foreign, st, wc = bar_pass(mod, wide)
    bctl = bar_control(mod, bars, foreign, st, wc)
    P("bar-pass identity control PASS:", json.dumps(bctl, sort_keys=True))
    excluded = exclusions(mod, prods, kind)
    P("residual-gate exclusions (%s, > %.1f bps), named before the walk: %s"
      % (kind, mod.RESID_GATE_BPS, sorted((k[0], k[1], v) for k, v in excluded.items()) or "none"))
    days = [{"product": r["sym"], "date": r["date"], "bars": bars.get(day_key(r), {}),
             "o": mod.open_utc(day_key(r)[2]), "key": (mod.SNAP[r["tbl"]], r["sym"])} for r in rows]
    fcensus = Counter()
    fill = make_fill(mod, a.offset, fcensus, excluded)
    inst = instants_for(mod, a.instant)
    grp = C.build_group(days, fill, inst)
    res = C.grade_group(a.group, grp)
    found = sorted(m for m in NET_MODULES if m in sys.modules)
    if found:
        raise Refused("import set: %s imported during the run" % found, 5)
    rec = {"utc_end": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "pricing": {"path": a.pricing, "blob": blob, "expected_blob": a.expect_blob, "topic_sha_claimed": a.topic_sha},
           "p6b": {"exit": 0, "mismatch": [], "trades_sha256": trades_sha},
           "arm": {"group": a.group, "instant": a.instant, "instant_name": grp["arm"], "offset": a.offset,
                   "resid_kind": kind},
           "population": {"days": len(rows), "longs": len(longs), "products": len(prods),
                          "status": dict(Counter(r["status"] for r in rows))},
           "bar_control": bctl,
           "resid_exclusions": [[k[0], k[1], v, kind] for k, v in sorted(excluded.items())],
           "resid_suppressed_legs": fcensus.get("fill:resid_gate", 0),
           "fill_census": dict(fcensus), "calls": 1,
           "mem_available_kb_start": mem0, "max_rss_kb": max_rss_kb(),
           "import_set": {"checked": list(NET_MODULES), "found": found,
                          "reach": "no such module imported, not no database access"},
           "grade": res}
    with open(os.path.join(a.out_dir, "p7_receipt.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(rec, f, sort_keys=True, indent=1, default=str)
    P("fill census:", json.dumps(dict(fcensus), sort_keys=True))
    P("resid-gate suppressed legs:", rec["resid_suppressed_legs"])
    P("maxRSS (kB): %s | MemAvailable at start (kB): %s | calls: 1" % (rec["max_rss_kb"], mem0))
    P("import set: none of %s imported (reach: no such module imported, not no database access)" % list(NET_MODULES))
    P("wrote", os.path.join(a.out_dir, "p7_receipt.json"))
    P("P7 MAIN OK")
    return 0


def main(argv=None):
    try:
        return run(sys.argv[1:] if argv is None else argv)
    except Refused as e:
        P("REFUSED: %s" % e)
        return e.code


if __name__ == "__main__":
    sys.exit(main())
