#!/usr/bin/env python3
"""ATR prediction (B-XSTOCK-BAR-AVAILABILITY #707, falsifier 5) — the pre-deploy re-pricing, amendments 4-6.

Usage (from the clone root; runs on staging, reads through dt-sql only):
  ssh root@188.245.193.8 'python3 - <end-day YYYY-MM-DD> [k-file]' < scripts/analysis/atr-prediction-reprice.py

  <end-day>  the last full US session before the epoch (amendment 6 item 6); the population is the 21 UTC days
             ending with it, i.e. opened_at in [end-20 00:00Z, end+1 00:00Z).
  [k-file]   optional CSV `symbol,k` from NEW's read (the binding k_n). Without it the script prices the
             population and the item-2 cut from median(ratio) only, and skips the per-name bootstrap.

Population (amendment 4): closed_trades, mode paper, asset_class xstock_spot, strategy_name strong_bull_trend.
stop % = (entry_price - stop_loss) / entry_price, entry_price = the fill (amendment 5 item 1: the arm reaches
stop % through the fill price). S_n = median stop % of name n over the window, both arms pooled (amendment 6
item 1). Ratio population = leave-one-out within-name ratio stop%_e / median(stop% of the other entries of n),
names with >= 2 entries. Cut (amendment 6 item 2): k >= median(ratio) / 0.8. Bootstrap (amendment 5 item 2):
20,000 draws, median of n=12, P(PASS) with the band [0.8, 1.25] in the world the fix works (ratio) and the
world it did nothing (ratio / k).
Ends in a COUNT line naming the host; a dt-sql failure refuses (no output is not an empty population).
"""
import csv, io, random, socket, statistics, subprocess, sys, time
from datetime import date, timedelta

t0 = time.monotonic()
end = date.fromisoformat(sys.argv[1]); start = end - timedelta(days=20)
q = ("select symbol, entry_price, stop_loss, coalesce(entry_fee_mode_guess, '') from (select symbol, entry_price::float8, "
     "stop_loss::float8, chosen_entry_mode as entry_fee_mode_guess from closed_trades where mode='paper' and "
     "asset_class='xstock_spot' and strategy_name='strong_bull_trend' and opened_at >= timestamptz '%s 00:00:00+00' "
     "and opened_at < timestamptz '%s 00:00:00+00' and entry_price > 0 and stop_loss > 0 and stop_loss < entry_price) x"
     % (start, end + timedelta(days=1)))
r = subprocess.run(["dt-sql", "--csv", "-c", q], capture_output=True, text=True)
if r.returncode != 0:
    sys.exit("REFUSED: dt-sql rc=%d: %s" % (r.returncode, r.stderr.strip()[:300]))
rows = list(csv.reader(io.StringIO(r.stdout)))[1:]
t_sql = time.monotonic() - t0
by = {}
for sym, e, s, arm in rows:
    by.setdefault(sym, []).append(((float(e) - float(s)) / float(e), arm))
S = {n: statistics.median(p for p, _ in v) for n, v in by.items()}
ratios, arms = [], {}
for n, v in by.items():
    if len(v) < 2: continue
    for i, (p, arm) in enumerate(v):
        rest = statistics.median(q for j, (q, _) in enumerate(v) if j != i)
        ratios.append(p / rest); arms.setdefault(arm, []).append(p / rest)
if not ratios:
    sys.exit("REFUSED: no leave-one-out ratio (population %d rows); nothing to price" % len(rows))
med = statistics.median(ratios); cut = med / 0.8
srt = sorted(ratios); p10, p90 = srt[int(0.1 * (len(srt) - 1))], srt[int(0.9 * (len(srt) - 1))]
print("WINDOW opened_at [%s, %s) — %d entries, %d names, %d names with >=2 entries" % (start, end + timedelta(days=1), len(rows), len(by), sum(1 for v in by.values() if len(v) >= 2)))
print("RATIO leave-one-out n=%d median %.3f p10 %.3f p90 %.3f" % (len(ratios), med, p10, p90))
for arm, v in sorted(arms.items()):
    print("  arm %-10s n=%d median %.3f" % (arm or "(none)", len(v), statistics.median(v)))
print("CUT k >= median(ratio)/0.8 = %.3f (amendment 6 item 2)" % cut)
print("S_n per name (median stop %%, n entries):")
for n in sorted(S):
    print("  %-8s %.4f%% n=%d" % (n, 100 * S[n], len(by[n])))
t_boot = 0.0
if len(sys.argv) > 2:
    ks = {row[0]: float(row[1]) for row in csv.reader(open(sys.argv[2])) if row and row[0] != "symbol"}
    rnd = random.Random(20261228); tb = time.monotonic()
    print("BOOTSTRAP 20,000 draws, median of n=12, band [0.8, 1.25]; graded = k >= cut:")
    for n in sorted(ks):
        k = ks[n]
        if k < cut: print("  %-8s k %.3f below cut — reported, not graded" % (n, k)); continue
        pw = pn = 0
        for _ in range(20000):
            d = [rnd.choice(ratios) for _ in range(12)]
            m = statistics.median(d); pw += 0.8 <= m <= 1.25; pn += 0.8 <= m / k <= 1.25
        sep = (pw - pn) / 20000
        print("  %-8s k %.3f P(PASS|works) %.3f P(PASS|nothing) %.3f separation %.3f%s" % (n, k, pw / 20000, pn / 20000, sep, "" if sep >= 0.30 else " < 0.30: reported, not graded"))
    t_boot = time.monotonic() - tb
print("RUNTIME sql %.1f s, bootstrap %.1f s, total %.1f s" % (t_sql, t_boot, time.monotonic() - t0))
print("COUNT %d entries on host %s" % (len(rows), socket.gethostname()))
