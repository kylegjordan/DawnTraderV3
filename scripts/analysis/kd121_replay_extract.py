#!/usr/bin/env python3
"""KD-121 B-VTS-RESTART-REPLAY-PROOF — extract the durable VTS telemetry events for one process window.

Runs ON STAGING as root (it calls `dt-sql`, the governed read path, and reads the VTS close ledger):
    ssh root@188.245.193.8 "python3 - <boot_ms> <end_ms> <restart> <ref> [crypto|all]" < scripts/analysis/kd121_replay_extract.py > events.json

What it rebuilds — the two `recordPairTelemetry` call sites in server/services/vts-runner.ts at 26ebb3596:
  * OPEN  (:6164) — one write per VTS open; fields from the trade record. `success` is the open's own
    formula `(profit ?? 0) > 0` with `profit: undefined` (:2809), i.e. always false. volZ/trendZ are not
    persisted anywhere and are omitted (they feed pairZScoreHistory only, never the ranking).
  * CLOSE (:4435) — one write per filled VTS close; `success = netPnl > 0`, and the ledger's `netProfit`
    IS `netPnl` (vts-service.ts:792). The ledger carries no regimeScore, so a close event has none.
Every event carries caller 'vts' (the M70 guard drops anything else, telemetry-aggregator.ts:206).

Exclusions (counted in the header): twins (`_twin` in id or mtTwin — telemetry-excluded siblings),
`never_filled` closes (no close write happens), and events outside [boot_ms, end_ms].
The open population is selected by the 5th argument (`sys.argv[5]`): `crypto` (default) or `all`.
Why crypto is the default (pre-audit A12): an xStock VTS open writes NO telemetry — `registerOpenVtsTrade`
(vts-runner.ts:5150, called from asset_classes/xstock_spot/eval-cycle.ts:1388; introduced 914a25e05, B79.0m.b) records the open
without reaching the :6164 write. Including xStock opens would replay writes the live map never received.
"""
import csv, io, json, subprocess, sys, datetime as dt

LEDGER = "/home/deploy/dawntrader/logs/virtual_trades/{}.json"

boot_ms, end_ms, restart, ref = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
open_pop = sys.argv[5] if len(sys.argv) > 5 else "crypto"
assert open_pop in ("crypto", "all"), open_pop

def iso(ms):
    return dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")

def num(v):
    if v is None or v == "":
        return None
    return float(v)

SQL = f"""
select id, symbol, asset_class,
       (extract(epoch from opened_at) * 1000)::bigint as ms,
       regime, signal_type, strategy, pool,
       context->>'hybridScore' as h, context->>'regimeWeight' as rw,
       context->>'predictiveConfidence' as pc, context->>'regimeScore' as rs,
       context->>'finalScore' as fs, context->>'patternType' as pt,
       coalesce(context->>'mtTwin', '') as mt
from vts_open_trades
where id like 'vts%'
  and opened_at >= to_timestamp({boot_ms} / 1000.0)
  and opened_at <= to_timestamp({end_ms} / 1000.0)
order by opened_at, id;
"""
out = subprocess.run(["dt-sql", "--csv"], input=SQL, capture_output=True, text=True)
if out.returncode != 0:
    sys.exit("dt-sql failed: " + out.stderr.strip())
rows = list(csv.DictReader(io.StringIO(out.stdout)))

events, excl = [], {"open_twin": 0, "open_other_class": 0, "close_never_filled": 0, "close_twin": 0,
                     "close_outside_window": 0, "close_no_symbol": 0}
opens_by_class = {}
for r in rows:
    if "twin" in r["id"] or r["mt"] == "true":
        excl["open_twin"] += 1
        continue
    if open_pop == "crypto" and r["asset_class"] != "crypto_spot":
        excl["open_other_class"] += 1
        continue
    opens_by_class[r["asset_class"]] = opens_by_class.get(r["asset_class"], 0) + 1
    sig = r["signal_type"] or None
    d = {
        "assetClass": r["asset_class"],
        "finalScore": num(r["fs"]) if r["fs"] else 0,
        "hybridScore": num(r["h"]),
        "regimeWeight": num(r["rw"]),
        "regimeScore": num(r["rs"]),
        "predictiveConfidence": num(r["pc"]),
        "success": False,
        "pool": r["pool"] or None,
        "source": "simulation",
        "pairRegime": r["regime"] or None,
        "signalType": sig,
        "strategy": r["strategy"] or None,
        "pattern": (r["pt"] or None) if sig != "QUANT" else None,
        "caller": "vts",
    }
    events.append({"t": int(r["ms"]), "kind": "open", "id": r["id"], "symbol": r["symbol"],
                   "data": {k: v for k, v in d.items() if v is not None}})

day0 = dt.datetime.fromtimestamp(boot_ms / 1000, dt.timezone.utc).date()
day1 = dt.datetime.fromtimestamp(end_ms / 1000, dt.timezone.utc).date()
days = [day0 + dt.timedelta(n) for n in range((day1 - day0).days + 1)]
closes = 0
for day in days:
    for x in json.load(open(LEDGER.format(day.isoformat()))):
        if x.get("resultType") == "never_filled":
            excl["close_never_filled"] += 1
            continue
        if "_twin" in str(x.get("id")) or x.get("mtTwin"):
            excl["close_twin"] += 1
            continue
        t = x.get("exitTime")
        if t is None or not (boot_ms <= t <= end_ms):
            excl["close_outside_window"] += 1
            continue
        sym = (x.get("signal") or {}).get("symbol")
        if not sym:
            excl["close_no_symbol"] += 1
            continue
        sig = x.get("signalType")
        pt = (x.get("signal") or {}).get("patternType")
        d = {
            "assetClass": x.get("assetClass"),
            "finalScore": x.get("finalScore") if x.get("finalScore") is not None else 0,
            "hybridScore": x.get("hybridScore"),
            "regimeWeight": x.get("regimeWeight"),
            "predictiveConfidence": x.get("predictiveConfidence"),
            "success": x["netProfit"] > 0,
            "pool": x.get("pool"),
            "source": "simulation",
            "pairRegime": x.get("regime"),
            "signalType": sig,
            "strategy": x.get("strategy"),
            "pattern": pt if sig != "QUANT" else None,
            "caller": "vts",
        }
        events.append({"t": t, "kind": "close", "id": x["id"], "symbol": sym,
                       "data": {k: v for k, v in d.items() if v is not None}})
        closes += 1

# Stable sort by time: opens were appended first (DB order), closes in ledger file order, so a
# same-millisecond tie keeps the order its own source wrote it in. Two tie kinds are counted:
# cross-source (an open and a close in the same ms) and same-symbol within one source (two writes
# to ONE pair in the same ms, whose relative order is the source's append order and nothing else).
# Ties between DIFFERENT symbols in one source are not counted: they touch different map keys.
events.sort(key=lambda e: e["t"])
cross = sum(1 for a, b in zip(events, events[1:]) if a["t"] == b["t"] and a["kind"] != b["kind"])
same_sym = [{"symbol": a["symbol"], "t": a["t"], "kind": a["kind"]}
            for a, b in zip(events, events[1:]) if a["t"] == b["t"] and a["symbol"] == b["symbol"] and a["kind"] == b["kind"]]
for e in events:
    e["iso"] = iso(e["t"])

print(json.dumps({
    "header": {
        "batch": "B-VTS-RESTART-REPLAY-PROOF (KD-121)",
        "ref": ref, "restart": restart, "boot_ms": boot_ms, "boot_iso": iso(boot_ms),
        "window": [iso(boot_ms), iso(end_ms)], "open_population": open_pop,
        "counts": {"events": len(events), "opens": len(events) - closes, "closes": closes,
                   "opens_by_class": opens_by_class},
        "exclusions": excl, "cross_source_same_ms_ties": cross, "same_symbol_same_ms_ties": same_sym,
        "distinct_ids": len({e["id"] for e in events}),
        "not_reconstructable": ["open volZ/trendZ (never persisted)", "close regimeScore (absent from the ledger)"],
    },
    "events": events,
}, indent=1))
