#!/usr/bin/env python3
"""KD-121 B-VTS-RESTART-REPLAY-PROOF: build the committed replay fixtures (server/tests/fixtures/kd121/).

    python3 scripts/analysis/kd121_build_fixtures.py <capture_dir> [out_dir]

<capture_dir> holds the staging captures of 2026-12-02 (restart 719): snap1.raw..snap3.raw (the
/api/pairs/ranked?limit=1000 reads, unfiltered), ev_crypto.json (kd121_replay_extract.py over
[boot, snap3], crypto opens) and ev_preboot.json (the same extractor over a pre-boot window, for M2).
The raw captures are not committed; the committed snapshots carry every field on the assertion surface.

`expected` (sampleCount, successRate, totalSamples, pairCount) comes from an independent Python
reimplementation of telemetry-aggregator.ts:253-255 at 26ebb3596 with the 24 h strict-less-than
prune (:219), driven only by the event list.
"""
import json, datetime as dt, os, copy, sys
SP = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "server", "tests", "fixtures", "kd121")
WIN = 24 * 3600 * 1000
def ms(s): return int(dt.datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp() * 1000)
def load_snap(f):
    t = open(os.path.join(SP, f), encoding="utf-8").read(); i = t.index("{")
    return json.JSONDecoder(strict=False).raw_decode(t[i:])[0]
src = json.load(open(os.path.join(SP, "ev_crypto.json")))
hdr, ev = src["header"], src["events"]
pre = [e for e in json.load(open(os.path.join(SP, "ev_preboot.json")))["events"] if e["symbol"] == "UAI/USD"]
m2 = pre[-1]
assert m2["t"] < hdr["boot_ms"]
SNAPS = [("snap1", "2026-12-02T17:04:33.299Z"), ("snap2", "2026-12-02T17:12:57.677Z"), ("snap3", "2026-12-02T17:43:54.795Z")]

def replay(events, T):
    m = {}
    for e in events:
        if e["t"] > T: break
        now = e["t"]; ex = m.get(e["symbol"], [])
        rec = [x for x in ex if now - x["lu"] < WIN]
        s = e["data"].get("success")
        sr = ((sum(1 for x in rec if x["sr"] > 0.5) + (1 if s else 0)) / (len(rec) + 1)) if s is not None \
             else (rec[-1]["sr"] if rec else 0.5)
        rec.append({"lu": now, "sr": sr, "sc": len(rec) + 1, "cls": e["data"]["assetClass"], "kind": e["kind"]})
        m[e["symbol"]] = rec
    return m

for name, cap in SNAPS:
    d = load_snap(name + ".raw"); T = ms(cap)
    m = replay(ev, T)
    exp = {s: {"sampleCount": v[-1]["sc"], "successRate": v[-1]["sr"], "latestKind": v[-1]["kind"]}
           for s, v in m.items() if T - v[-1]["lu"] < WIN}
    pairs = [{k: p[k] for k in ("rank", "symbol", "score", "regime", "regimeScore", "source", "lastUpdated") if k in p}
             for p in d["pairs"]]
    snap = {"stamp": {"batch": hdr["batch"], "ref": hdr["ref"], "restart": hdr["restart"], "captured_at": cap,
                      "route": "/api/pairs/ranked?limit=1000 (unfiltered, no pool=benchmark)",
                      "outside_assertion_surface": ["signalType", "strategy", "pattern", "frictionScore", "frictionLabel",
                                                    "frictionColor", "isBenchmark", "poolType"]},
            "pairs": pairs,
            "globalRegimeByClass": {k: {"pairCount": v["pairCount"]} for k, v in (d.get("globalRegimeByClass") or {}).items()},
            "expected": {"source": "independent Python reimplementation of telemetry-aggregator.ts:253-255 (26ebb3596), 24 h prune :219",
                         "totalSamples": sum(len(v) for v in m.values()), "pairCount": len(m), "perSymbol": exp}}
    json.dump(snap, open(os.path.join(OUT, "snapshots", name + ".json"), "w", encoding="utf-8", newline="\n"), indent=1)
    print(name, "pairs", len(pairs), "replayed symbols", len(m), "totalSamples", snap["expected"]["totalSamples"])

# Mutation picks, at snap3.
T3 = ms(SNAPS[2][1]); m3 = replay(ev, T3)
snap3 = load_snap("snap3.raw"); ranked3 = {p["symbol"] for p in snap3["pairs"]}
assert "POPCAT/USD" in m3 and m3["POPCAT/USD"][-1]["cls"] == "crypto_spot"
assert "UAI/USD" not in ranked3, "M2 symbol must be absent from the live set"
cands = []
for i, e in enumerate(ev):
    # The window holds 4 crypto closes, all losing; the success formula is class-independent
    # (:253-255; close site vts-runner.ts:4442), so M3 takes a winning close of either class.
    if e["t"] > T3 or e["kind"] != "close" or not e["data"]["success"]: continue
    mut = copy.deepcopy(ev); mut[i]["data"]["success"] = False
    a, b = m3[e["symbol"]][-1]["sr"], replay(mut, T3)[e["symbol"]][-1]["sr"]
    if a != b: cands.append((e["id"], e["symbol"], a, b))
assert cands, "no M3 candidate changes successRate"
m3pick = cands[0]
print("M3 candidates", len(cands), "pick", m3pick)
out = {"header": {**hdr, "builder": "scripts/analysis/kd121_build_fixtures.py from scripts/analysis/kd121_replay_extract.py output",
                  "caller_vts_on_every_event": all(e["data"].get("caller") == "vts" for e in ev)},
       "events": ev,
       "mutations": {
           "M1": {"symbol": "POPCAT/USD", "field": "assetClass", "to": "xstock_spot",
                  "expect_at_snap3": {"crypto_spot": snap3["globalRegimeByClass"]["crypto_spot"]["pairCount"] - 1,
                                      "xstock_spot": snap3["globalRegimeByClass"]["xstock_spot"]["pairCount"] + 1}},
           "M2": {"event": m2, "note": "a crypto close from BEFORE boot (restart 719); the live map lost it"},
           "M3": {"population": "winning closes <= snap3: %d, of which crypto 0 (4 crypto closes, all losing)" % sum(1 for e in ev if e["t"] <= T3 and e["kind"] == "close" and e["data"]["success"]),
                  "id": m3pick[0], "symbol": m3pick[1], "successRate_true": m3pick[2], "successRate_if_open_formula": m3pick[3]}}}
assert out["header"]["caller_vts_on_every_event"]
json.dump(out, open(os.path.join(OUT, "events.json"), "w", encoding="utf-8", newline="\n"), indent=1)
print("events", len(ev), "M1", out["mutations"]["M1"]["expect_at_snap3"])
