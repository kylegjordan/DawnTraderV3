#!/usr/bin/env python3
"""B-TOKEN-ECONOMY OBJ-2: measure the compaction loop from Claude Code session transcripts.

Usage: python compaction-loop.py START END ALIAS=path.jsonl [ALIAS=path.jsonl ...]
Reads the last 96 MB of each transcript and REFUSES a session whose slice starts after START.
Population: main-thread assistant rows (deduplicated by message id) with nonzero usage, START <= ts < END.
Subagent transcripts are separate files and are NOT counted.
Prints per session: (1) compactions and pre/post tokens, (2) context on the first request after each
compaction, (3) what is re-attached between the boundary and that request (JSON bytes, not tokens),
(4) weighted spend with API list-price ratios input 1 / cache write 1.25 / cache read 0.1 / output 5.
The weights are a HYPOTHESIS about how the plan meter counts; they are not read from the plan.
"""
import json, sys, collections
W = dict(inp=1.0, cw=1.25, cr=0.1, out=5.0)
start, end = sys.argv[1], sys.argv[2]
G = collections.Counter()
for arg in sys.argv[3:]:
    alias, path = arg.split("=", 1)
    fh = open(path, "rb"); fh.seek(0, 2); n = fh.tell(); off = max(0, n - 96 * 1024 * 1024); fh.seek(off)
    lines = fh.read().decode("utf-8", "replace").split("\n")
    if off > 0: lines = lines[1:]  # drop the partial first line only when the read starts mid-file (Langston OBJ-2 r2)
    first_ts = None; comps = []; firsts = []; parts = collections.Counter(); seen = set()
    tot = first_cost = sum_lo = sum_hi = 0.0; calls = 0; cur = None
    for l in lines:
        if not l.startswith("{"): continue
        try: d = json.loads(l)
        except Exception: continue
        ts = d.get("timestamp", "")
        if ts and first_ts is None: first_ts = ts
        if not (start <= ts < end): continue
        t = d.get("type")
        if t == "system" and d.get("subtype") == "compact_boundary":
            m = d.get("compactMetadata") or {}; pre = m.get("preTokens") or 0
            comps.append((ts[11:19], pre, m.get("postTokens")))
            sum_lo += pre * W["cr"]; sum_hi += pre * W["inp"]; cur = collections.Counter(); continue
        if t == "assistant":
            msg = d.get("message") or {}; mid = msg.get("id")
            if mid in seen: continue
            seen.add(mid); u = msg.get("usage") or {}
            ctx = u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)
            c = (u.get("input_tokens", 0) * W["inp"] + u.get("cache_creation_input_tokens", 0) * W["cw"]
                 + u.get("cache_read_input_tokens", 0) * W["cr"] + u.get("output_tokens", 0) * W["out"])
            if not ctx: continue
            calls += 1; tot += c
            if cur is not None:
                firsts.append(ctx); first_cost += c; parts.update(cur); cur = None
            continue
        if cur is not None:
            if t == "user" and d.get("isCompactSummary"): k = "compact summary"
            elif t == "attachment": k = "attach:" + str((d.get("attachment") or {}).get("type"))
            else: k = str(t)
            cur[k] += len(json.dumps(d.get("message") or d.get("attachment") or ""))
    if first_ts is None or first_ts > start:
        print(f"{alias}: REFUSED slice starts {first_ts}, after {start}"); continue
    firsts.sort(); nc = len(comps)
    print(f"== {alias} (slice from {first_ts}) calls {calls} compactions {nc}")
    if comps: print(f"   preTokens {min(c[1] for c in comps)}-{max(c[1] for c in comps)}; postTokens {min(c[2] or 0 for c in comps)}-{max(c[2] or 0 for c in comps)}")
    if firsts: print(f"   first request after compaction: median {firsts[len(firsts)//2]} min {firsts[0]} max {firsts[-1]} (n {len(firsts)})")
    for k, v in parts.most_common(10): print(f"   re-attached {k:34s} mean JSON bytes/cycle {int(v / max(1, len(firsts))):>8}")
    print(f"   weighted spend {tot/1e6:.2f}M; first-after-compaction {first_cost/1e6:.2f}M; summarization (not in transcript) lo {sum_lo/1e6:.2f}M hi {sum_hi/1e6:.2f}M")
    G.update(dict(tot=tot, first=first_cost, lo=sum_lo, hi=sum_hi))
if G["tot"]:
    lo = (G["first"] + G["lo"]) / (G["tot"] + G["lo"]); hi = (G["first"] + G["hi"]) / (G["tot"] + G["hi"])
    print(f"== ALL weighted {G['tot']/1e6:.2f}M; compaction share (rebuild + summarization) lo {lo:.1%} hi {hi:.1%}")
