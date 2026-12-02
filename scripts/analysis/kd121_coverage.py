#!/usr/bin/env python3
"""KD-121 B-VTS-RESTART-REPLAY-PROOF — the B6 coverage read for one window (pre-audit A3, B3, B6).

Runs ON STAGING as root (it calls `dt-sql`, the governed read path, and reads the VTS close ledger):
    ssh root@188.245.193.8 "python3 - <start_ms> <end_ms> [match_ms]" < scripts/analysis/kd121_coverage.py

Population: every VTS close in [start_ms, end_ms] (`vts_open_trades.closed_at`), excluding shadows
(`context.shadow`) and twins (`mtTwin`, or `_twin` in the id). For each close it records:
  * archived   — an `exit_decision_archive` row with `trade_id` = the close id (the key join of A3);
  * json       — the JSON close-ledger record for that close (`logs/virtual_trades/<day>.json`), its
                 `resultType`, and whether all three score fields (hybridScore, regimeWeight,
                 predictiveConfidence) are present and non-null.
The ledger does NOT carry the trade id: a base close is written as `vts_<SYM>_<exitTime>`
(vts-service.ts:950, Directive 11.6D), and only a twin carries the base id (`mtPairId`). So the
ledger join is (symbol, exitTime nearest closed_at), counted as a match only within MATCH_MS and
only when it is the single candidate in that band — two or more candidates (concurrent same-symbol
closes) are narrowed by entryTime = opened_at within MATCH_MS; the delta distributions are reported.
A `never_filled` close keeps the trade id (it never reaches :950) and is matched by id.
A close the JSON records as `never_filled` writes no telemetry; it is reported in its own row and is
outside the B6 denominator. B6 level: PROCEED at >= 99.0% of FILLED closes that are archived AND carry
all three score fields; every close below that is listed by id.
Read-only. Prints a JSON report.
"""
import collections, csv, datetime as dt, io, json, subprocess, sys

LEDGER = "/home/deploy/dawntrader/logs/virtual_trades/{}.json"
SCORES = ("hybridScore", "regimeWeight", "predictiveConfidence")
MATCH_MS = 5000  # default; the optional 3rd argument overrides it (the 2,000 ms sensitivity read, Step-4 C-2)

start_ms, end_ms = int(sys.argv[1]), int(sys.argv[2])
if len(sys.argv) > 3:
    MATCH_MS = int(sys.argv[3])

SQL = f"""
select c.id, c.symbol, c.asset_class, (e.trade_id is not null) as archived,
       (extract(epoch from c.closed_at) * 1000)::bigint as ms,
       (extract(epoch from c.opened_at) * 1000)::bigint as oms
from vts_open_trades c
left join exit_decision_archive e on e.trade_id = c.id::text
where c.closed
  and c.closed_at >= to_timestamp({start_ms} / 1000.0)
  and c.closed_at <= to_timestamp({end_ms} / 1000.0)
  and coalesce((c.context->>'shadow')::boolean, false) = false
  and coalesce(c.context->>'mtTwin', '-') <> 'true'
  and strpos(c.id, '_twin') = 0
order by c.closed_at, c.id;
"""
out = subprocess.run(["dt-sql", "--csv"], input=SQL, capture_output=True, text=True)
if out.returncode != 0:
    sys.exit("dt-sql failed: " + out.stderr.strip())
rows = list(csv.DictReader(io.StringIO(out.stdout)))

# The ledger day of a close is its exit day; read one day either side so a close stamped near
# midnight is not reported absent because of a day-boundary mismatch.
d0 = dt.datetime.fromtimestamp(start_ms / 1000, dt.timezone.utc).date() - dt.timedelta(1)
d1 = dt.datetime.fromtimestamp(end_ms / 1000, dt.timezone.utc).date() + dt.timedelta(1)
by_id, by_sym, read_fail = {}, {}, []
day = d0
while day <= d1:
    try:
        for x in json.load(open(LEDGER.format(day.isoformat()))):
            by_id.setdefault(str(x.get("id")), []).append(x)
            if "_twin" in str(x.get("id")) or x.get("mtTwin") or x.get("resultType") == "never_filled":
                continue
            sym = x.get("symbol") or (x.get("signal") or {}).get("symbol")
            if sym and x.get("exitTime") is not None:
                by_sym.setdefault(sym, []).append(x)
    except FileNotFoundError:
        pass
    except Exception as ex:  # a failed read must be visible, never read as absence
        read_fail.append(f"{day}: {ex}")
    day += dt.timedelta(1)

cells = collections.Counter()
filled, ok, below, deltas, ambiguous = 0, 0, [], [], 0
narrowed, entry_deltas = 0, []
for r in rows:
    recs = [x for x in by_id.get(r["id"], []) if x.get("resultType") == "never_filled"]
    if not recs:
        cand = [x for x in by_sym.get(r["symbol"], []) if abs(x["exitTime"] - int(r["ms"])) <= MATCH_MS]
        if len(cand) > 1:
            ambiguous += 1
            cand = [x for x in cand if x.get("entryTime") is not None
                    and abs(x["entryTime"] - int(r["oms"])) <= MATCH_MS]
            if len(cand) == 1:
                narrowed += 1
                entry_deltas.append(cand[0]["entryTime"] - int(r["oms"]))
        if len(cand) == 1:
            recs = cand
            deltas.append(cand[0]["exitTime"] - int(r["ms"]))
    rt = ",".join(sorted({str(x.get("resultType")) for x in recs})) if recs else "ABSENT"
    archived = r["archived"] in ("t", "true", "True")
    cells[(r["asset_class"], "archived" if archived else "not-archived", rt)] += 1
    if rt == "never_filled":
        continue
    filled += 1
    scored = bool(recs) and all(recs[-1].get(k) is not None for k in SCORES)
    if archived and scored:
        ok += 1
    else:
        below.append({"id": r["id"], "class": r["asset_class"], "archived": archived,
                      "json": rt, "scores_present": scored})

print(json.dumps({
    "window": [start_ms, end_ms],
    "db_closes": len(rows),
    "ledger_ids": len(by_id),
    "match_ms": MATCH_MS,
    "ambiguous_matches": ambiguous,
    "ambiguous_narrowed_by_entryTime": narrowed,
    "delta_ms_entryTime_minus_opened_at": {"n": len(entry_deltas), "min": min(entry_deltas, default=None),
                                          "max": max(entry_deltas, default=None)},
    "delta_ms_exitTime_minus_closed_at": {"n": len(deltas), "min": min(deltas, default=None),
                                         "max": max(deltas, default=None)},
    "ledger_read_failures": read_fail,
    "cells": [{"class": k[0], "archive": k[1], "json": k[2], "count": v} for k, v in sorted(cells.items())],
    "filled": filled,
    "archived_and_scored": ok,
    "coverage_pct": round(100.0 * ok / filled, 3) if filled else None,
    "below": below,
}, indent=1))
