#!/usr/bin/env python3
"""KD-121 B-VTS-RESTART-REPLAY-PROOF: build the committed replay fixtures (server/tests/fixtures/kd121/).

    python3 scripts/analysis/kd121_build_fixtures.py <capture_dir> [out_dir]

<capture_dir> holds the staging captures of 2026-12-02 (restart 719): snap1.raw..snap3.raw (the
/api/pairs/ranked?limit=1000 reads, unfiltered), sum3.json (the /api/telemetry/summary read beside
snap3), ev_crypto.json (kd121_replay_extract.py over [boot, snap3], crypto opens) and ev_preboot.json
(the same extractor over a pre-boot window, for M2). The raw captures are not committed; the committed
snapshots carry every field on the assertion surface.

Build identity (Step-4 C-1): restart 719 RAN dffd30c0e, and that is the stamp. The code was READ at
26ebb3596 (code_read_ref); BUILD_DELTA records what differs between the two and why it is outside
the assertion surface. The harness EXECUTES the code at the graded ref, and telemetry-aggregator.ts
and vts-runner.ts there are the same blobs as at 26ebb3596, so code_read_ref is also the execution
ref; the only build gap the proof bridges is the P10 friction hunk (Step-4 r2, Langston).

Same-millisecond ties (Step-4 r2 rider F-1): the builder counts them from the event list itself and
records the premise they rest on in the header (`tie_premise`). Ids are vts_<SYM>_<exitTime>, so a
same-symbol same-ms pair of closes shares one id; every id-keyed mutation asserts it hit exactly one
event.

`expected` (sampleCount, successRate, totalSamples, pairCount) comes from a Python reimplementation
of telemetry-aggregator.ts:253-255 with the 24 h strict-less-than prune (:219), driven only by the
event list. It shares an author with the reading of those lines; Langston re-derived it independently
at Step 4.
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
assert hdr["ref"] == "26ebb3596", hdr["ref"]
RAN_REF, CODE_READ_REF = "0c090c5cf", hdr["ref"]
BUILD_DELTA = {
    "ran": RAN_REF, "code_read": CODE_READ_REF,
    "server/services/telemetry-aggregator.ts": "68,408 B at 0c090c5cf (blob 283e8c0d, same as dffd30c0e) vs 68,818 B at 26ebb3596; the only hunk is the "
        "B-SYMBOL-CLASS-IDENTITY P10 friction source inside getRankedPairs (frictionScore/frictionLabel/frictionColor, "
        "outside the assertion surface); recordPairTelemetry is byte-identical",
    "server/services/vts-runner.ts": "close-site recordPairTelemetry call at :4437 (0c090c5cf, blob 3b8b18c6, same as dffd30c0e) / :4435 (26ebb3596)",
}
BUILD_DELTA["execution_ref"] = ("the harness runs the code at the graded ref; telemetry-aggregator.ts (68,818 B, blob "
    "54722f40) and vts-runner.ts (400,412 B, blob 871b58dc) there are byte-identical to 26ebb3596, so code_read_ref is "
    "also the execution ref; the only build gap the proof bridges is the P10 friction hunk above")
# Same-ms ties, counted from the event list (F-1). Ties between DIFFERENT symbols touch different map
# keys and cannot change any asserted field; same-symbol ties are ordered only by the close ledger's
# append order, which therefore stands in for the live call order.
cross = sum(1 for a, b in zip(ev, ev[1:]) if a["t"] == b["t"] and a["kind"] != b["kind"])
same_sym = [{"symbol": a["symbol"], "t": a["t"], "kind": a["kind"]}
            for a, b in zip(ev, ev[1:]) if a["t"] == b["t"] and a["symbol"] == b["symbol"] and a["kind"] == b["kind"]]
for k, v in (("cross_source_same_ms_ties", cross), ("same_symbol_same_ms_ties", same_sym)):
    assert hdr.get(k, v) == v, ("extractor and builder disagree", k, hdr.get(k), v)
ids = [e["id"] for e in ev]
dup_ids = sorted({i for i in ids if ids.count(i) > 1})
assert len(dup_ids) == len(same_sym), (dup_ids, same_sym)
hdr = {**hdr, "ref": RAN_REF, "code_read_ref": CODE_READ_REF, "build_delta": BUILD_DELTA,
       "cross_source_same_ms_ties": cross, "same_symbol_same_ms_ties": same_sym,
       "distinct_ids": len(set(ids)), "duplicate_ids": dup_ids,
       "tie_premise": ("%d same-symbol same-ms close pairs (%s) are replayed in the close ledger's append order, standing in for the live call order. The base test's exactness at all three snapshots is what verifies this premise; it is not assumed." % (len(same_sym), ", ".join("%s @%d" % (x["symbol"], x["t"]) for x in same_sym)))}
PRE = json.load(open(os.path.join(SP, "ev_preboot.json")))["events"]
SNAPS = json.load(open(os.path.join(SP, "snaps.json")))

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

CLOCK = {"captured_at_clock": "laptop (date -u, the ranked read's start)",
         "offset_ms_bounds": [550, 1220], "offset_ms_midpoint": 880,
         "method": "5 ssh round trips 2026-12-03 ~02:21Z: staging `date` lies between the laptop's before/after reads, so staging-minus-laptop is within [r-b, r-a]; staging NTPSynchronized=yes, laptop time service not running",
         "why_immaterial": "no VTS telemetry event of either class lies within [captured_at - 1.5 s, ranked-read end + 1.5 s] at any of the three snapshots (nearest 11.5 s, an xStock open that writes no telemetry), so any server-clock captured_at inside the bound replays the same event set"}
for name, cap in SNAPS:
    d = load_snap(name + ".raw"); T = ms(cap)
    m = replay(ev, T)
    exp = {s: {"sampleCount": v[-1]["sc"], "successRate": v[-1]["sr"], "latestKind": v[-1]["kind"]}
           for s, v in m.items() if T - v[-1]["lu"] < WIN}
    pairs = [{k: p[k] for k in ("rank", "symbol", "score", "regime", "regimeScore", "source", "lastUpdated") if k in p}
             for p in d["pairs"]]
    snap = {"stamp": {"batch": hdr["batch"], "ref": hdr["ref"], "code_read_ref": CODE_READ_REF, "restart": hdr["restart"], "captured_at": cap,
                      "clock": CLOCK,
                      "route": "/api/pairs/ranked?limit=1000 (unfiltered, no pool=benchmark)",
                      "outside_assertion_surface": ["signalType", "strategy", "pattern", "frictionScore", "frictionLabel",
                                                    "frictionColor", "isBenchmark", "poolType"]},
            "pairs": pairs,
            "globalRegimeByClass": {k: {"pairCount": v["pairCount"]} for k, v in (d.get("globalRegimeByClass") or {}).items()},
            "expected": {"source": "Python reimplementation of telemetry-aggregator.ts:253-255, 24 h prune :219 (code read at 26ebb3596, ran 0c090c5cf)",
                         "totalSamples": sum(len(v) for v in m.values()), "pairCount": len(m), "perSymbol": exp}}
    if name == "snap3":
        sp = os.path.join(SP, "sum3.json")
        assert os.path.exists(sp), "sum3.json (the /api/telemetry/summary read beside snap3) is required"
        su = json.load(open(sp, encoding="utf-8"))
        # captured_at is on the LAPTOP clock; the summary's own timestamp is on the STAGING clock, which ran
        # CLOCK["offset_ms_bounds"] ahead. Compare on one clock: the summary must precede snap3 by the upper bound.
        assert ms(su["timestamp"]) <= T + CLOCK["offset_ms_bounds"][1], "summary must be read at or before snap3 (staging clock)"
        snap["summary"] = {"route": "/api/telemetry/summary", "timestamp": su["timestamp"], "version": su.get("version"),
                           "totalSamples": su["totalSamples"], "pairCount": su["pairCount"],
                           "note": "the live process's own unwindowed counts: the anchor for totalSamples and pairCount"}
    json.dump(snap, open(os.path.join(OUT, "snapshots", name + ".json"), "w", encoding="utf-8", newline="\n"), indent=1)
    print(name, "pairs", len(pairs), "replayed symbols", len(m), "totalSamples", snap["expected"]["totalSamples"])

# Mutation picks, at snap3.
T3 = ms(SNAPS[2][1]); m3 = replay(ev, T3)
snap3 = load_snap("snap3.raw"); ranked3 = {p["symbol"] for p in snap3["pairs"]}
M1_SYM = sorted(s for s, v in m3.items() if v[-1]["cls"] == "crypto_spot" and s in ranked3 and all(x["cls"] == "crypto_spot" for x in v))[0]
pre_c = [e for e in PRE if e["kind"] == "close" and e["data"]["assetClass"] == "crypto_spot" and e["symbol"] not in ranked3 and e["symbol"] not in m3]
assert pre_c, "no pre-boot crypto close of a symbol absent from the live set"
m2 = pre_c[-1]
assert m2["t"] < hdr["boot_ms"]
print("M1", M1_SYM, "M2", m2["symbol"], m2["id"])
cands = []
for i, e in enumerate(ev):
    # The window holds 4 crypto closes, all losing; the success formula is class-independent
    # (:253-255; close site vts-runner.ts:4437 at dffd30c0e), so M3 takes a winning close of either class.
    if e["t"] > T3 or e["kind"] != "close" or not e["data"]["success"]: continue
    mut = copy.deepcopy(ev); mut[i]["data"]["success"] = False
    a, b = m3[e["symbol"]][-1]["sr"], replay(mut, T3)[e["symbol"]][-1]["sr"]
    if a != b: cands.append((e["id"], e["symbol"], a, b))
cands = [c for c in cands if c[0] not in dup_ids]
assert cands, "no M3 candidate changes successRate"
m3pick = cands[0]
print("M3 candidates", len(cands), "pick", m3pick)

# M4 (Step-4 C-2): one mid-ranked pair's hybridScore +0.01 on its latest write <= snap3. Weight 0.3
# (SCANNER_PARAMS.TELEMETRY.SCORE_WEIGHTS.HYBRID_SCORE) => composite +0.003, which must clear the gap to
# the rank above (so 'order' breaks) and move the 4-dp score (so 'score:<sym>' breaks). Pre-registered pick.
r3 = snap3["pairs"]
def _m4ok(i):
    p = r3[i]; g = r3[i - 1]["score"] - p["score"]
    le = [e for e in ev if e["t"] <= T3 and e["symbol"] == p["symbol"]]
    return 10 <= i <= len(r3) - 10 and 0 < g < 0.003 and le and isinstance(le[-1]["data"].get("hybridScore"), (int, float)) and le[-1]["id"] not in dup_ids
m4c = [i for i in range(1, len(r3)) if _m4ok(i)]
assert m4c, "no M4 candidate"
k = m4c[len(m4c) // 2]; M4_SYM = r3[k]["symbol"]
print("M4 candidates", len(m4c))
gap = r3[k - 1]["score"] - r3[k]["score"]
assert 10 <= k <= len(r3) - 10, "M4 must be mid-ranked"
assert 0 < gap < 0.003, ("M4 gap to the rank above must be in (0, 0.003)", gap)
m4ev = [e for e in ev if e["t"] <= T3 and e["symbol"] == M4_SYM][-1]
assert isinstance(m4ev["data"].get("hybridScore"), (int, float)), "M4 latest write must carry hybridScore"
assert m4ev["id"] not in dup_ids, "M4 id must be unique"
print("M4", M4_SYM, "rank", r3[k]["rank"], "score", r3[k]["score"], "above", r3[k - 1]["symbol"], r3[k - 1]["score"], "event", m4ev["id"], m4ev["kind"])
out = {"header": {**hdr, "builder": "scripts/analysis/kd121_build_fixtures.py from scripts/analysis/kd121_replay_extract.py output",
                  "caller_vts_on_every_event": all(e["data"].get("caller") == "vts" for e in ev)},
       "events": ev,
       "mutations": {
           "M1": {"symbol": M1_SYM, "field": "assetClass", "to": "xstock_spot",
                  "events_relabelled": sum(1 for e in ev if e["symbol"] == M1_SYM),
                  "expect_at_snap3": {"crypto_spot": snap3["globalRegimeByClass"]["crypto_spot"]["pairCount"] - 1,
                                      "xstock_spot": snap3["globalRegimeByClass"]["xstock_spot"]["pairCount"] + 1},
                  "expect_bad": ["pairCount.crypto_spot", "pairCount.xstock_spot"]},
           "M2": {"event": m2, "note": "a crypto close from BEFORE boot (restart 720); the live map lost it",
                  "expect_bad": ["pairCount", "pairCount.crypto_spot", "set", "totalSamples"]},
           "M3": {"population": "winning closes <= snap3: %d, of which crypto %d" % (sum(1 for e in ev if e["t"] <= T3 and e["kind"] == "close" and e["data"]["success"]), sum(1 for e in ev if e["t"] <= T3 and e["kind"] == "close" and e["data"]["success"] and e["data"]["assetClass"] == "crypto_spot")),
                  "id": m3pick[0], "symbol": m3pick[1], "successRate_true": m3pick[2], "successRate_if_open_formula": m3pick[3],
                  "expect_bad": ["successRate:" + m3pick[1]]},
           "M4": {"symbol": M4_SYM, "id": m4ev["id"], "field": "hybridScore", "delta": 0.01, "rank_at_snap3": r3[k]["rank"],
                  "gap_to_rank_above": round(gap, 6), "expect_bad": ["order", "score:" + M4_SYM]}}}
assert out["header"]["caller_vts_on_every_event"]
json.dump(out, open(os.path.join(OUT, "events.json"), "w", encoding="utf-8", newline="\n"), indent=1)
print("events", len(ev), "M1", out["mutations"]["M1"]["expect_at_snap3"])
