# B-TOKEN-WATCH — KD-146 follow-up backlog: fix options (r1)

**Owner:** Infra Claude (CC-INFRA) · **Reviewer:** Langston · **Asked by:** PM Claude, for Kyle (KD-146)
**Status:** options paper. No code, no install, no money. Anything that spends money is Kyle's decision.
**Code read at:** `origin/migration/aws-supabase` (`token-watch/follow_up.py`, `promote.py`, `providers.py`, `config.py`, `systemd/token-watch-followup.timer`).
**Data read on:** staging `/var/lib/token-watch/`, 2026-12-02 ~17:00–17:50Z. Figures move every hour.

⛔ **EVERY FIGURE BELOW IS MINE, MEASURED ONCE, AND `NOT RE-READ`.** PM's ask is that a fresh reader or Langston re-derives them before any fix is designed. §6 holds the exact scripts and commands. **Langston: please re-derive at least §1 (lateness), §2 (supply vs demand) and §3 (socials share) before ruling on §4.**

---

## 0. Kyle's test, and why this paper exists

Kyle (KD-146): *"we need to be certain that what we're collecting is everything we want to collect, not necessarily in quantity, but in the quality and type of data that we decided when we first built it."*

**The plain finding:** since about Dec 1 the follow-up job cannot keep up. A reading labelled "1 hour after birth" is now typically taken **about 15 hours** after birth. Every row still carries its true timestamps (`created_at`, `observed_at`), so nothing is corrupted or lost. **But the rows are no longer the reading the study was designed to take**, and the backlog grows by about 100k checkpoints a day.

---

## 1. How late the readings are (observed rows only)

Lateness = `observed_at − created_at − label offset`. One file per day, `observations/<day>.jsonl`. On Dec 2, 100% of observed rows carry `created_at`.

| label | Dec 1 n | Dec 1 p50 late | Dec 2 n (partial) | Dec 2 p50 late | Dec 2 p90 late | Dec 2 share > 2h late |
|---|---|---|---|---|---|---|
| 1h | 22,593 | 4.5h | 27,697 | 13.7h | 16.4h | 69.6% |
| 6h | 26,124 | 3.7h | 26,112 | 12.7h | — | 69.2% |
| 24h | 19,585 | 4.2h | 2,939 | 24.9h | 27.5h | 100% |
| 3d | 21,887 | 4.0h | 2,703 | 23.4h | — | — |
| 7d | 5,296 | 3.5h | 1,646 | 19.4h | — | — |
| 30d | 20,380 | 4.2h | 3,146 | 23.4h | — | — |
| 90d | 21,543 | 3.9h | 2,517 | 24.9h | — | — |

**Two things to read off it:**
- **Even Dec 1 was 3.5–4.5h late at the median.** The lateness did not start on Dec 2; it compounded.
- **The 24h-and-longer counts collapsed on Dec 2** (24h: 19,585 → 2,939). The run order serves 1h/6h first, then 24h/3d, then 7d/30d/90d (`follow_up.py` tier loop, `:656-690`), so the lower tiers are starved.

Hourly snapshot (single moment, **not decision-grade**): the 16Z hour had 1h p50 0.8h and 6h p50 0.3h; the 17Z hour was back to 1h p50 11.4h. The 24h p50 went 25.0h (13Z) → 27.6h (16Z), still rising.

## 2. Supply against demand

**Deferred count** — the journal's `follow-up bounded at 2400s: N deferred` line, one per run (`follow_up.py:717`):

| time (Z) | deferred |
|---|---|
| 12-01 20:36 | 80,445 |
| 12-01 23:06 | 110,007 |
| 12-02 02:05 | 131,222 |
| 12-02 04:08 | 140,117 |
| 12-02 06:01 | 144,841 |
| 12-02 07:54 | 151,110 |
| 12-02 10:32 | 155,980 |
| 12-02 12:23 | 163,840 |
| 12-02 14:15 | 169,855 |
| 12-02 15:48 | 179,967 |
| 12-02 17:25 | 182,473 |

About **+102k in ~21h.** State at run_at 16:45:50Z (`state/follow_up_deferral.json`): due 191,167; calls 8,634; reserve_handled 1,769; deferred by label 1h 4,558 · 6h 3,425 · 24h 35,738 · 3d 41,306 · 7d 13,217 · 30d 47,304 · 90d 36,925. Pages live: `deferral_rising`, `deferral_age` (1h/6h/24h/3d).

**Demand.** Births per day (lines in the births files): Nov 27 31,997 · Nov 28 34,836 · Nov 29 33,236 · Nov 30 29,637 · Dec 1 29,686 → **mean ≈ 31.9k/day.** Every birth carries seven checkpoints (`config.py` `GRID`: 1h, 6h, 24h, 3d, 7d, 30d, 90d). Control: the Dec 4 `7d` due count is 31,997, exactly the Nov 27 birth count. Scheduled demand read from the due buckets (fully determined labels only): Dec 4 128,925 (30d 47,465 · 7d 31,997 · 90d 19,777 · 3d 29,686); Dec 5 117,631; Dec 10 66,727. Adding the three short labels at ~30k each gives **≈ 217k checkpoints a day.**

**Supply.** About 8.6–9k follow-up calls per run × about 12.7 runs a day ≈ **110–115k a day.** Runs start about every 1h53m (Dec 2 starts: 03:28, 05:21, 07:14, 09:52, 11:43, 13:35, 15:08, 16:45), not hourly.

**Deficit ≈ 100k a day**, which matches the measured growth of the deferred count.

## 3. Why the runs are ~2 hours apart, not hourly — the socials sweep

- The timer is `OnCalendar=hourly`, `RandomizedDelaySec=300` (`token-watch-followup.timer`). While a run still holds the service, that hour's start does not happen.
- A run is: the bounded follow-up pass (stops at `RUN_BUDGET_S = 2400`, `follow_up.py:133`), **then** the socials sweep `promote.run(now)` (`follow_up.py:776`), then the summary. The socials sweep is **outside** the 2400 s bound.
- The socials sweep makes **its own** DexScreener call per token (`promote.py:344`, `providers.token_state(mint)`), on the same host pace as the follow-ups.
- Its per-run cap is `MAX_CHECKS_PER_RUN = 20,700 × 7 / 24 × 2 = 12,075` (`promote.py:95`; `EXPECTED_LAUNCHES_PER_DAY = 20_700`, `config.py:100`). **Measured per run: 12,075, so it runs to its cap every time.**
- At the ~4 calls/s pace that is ~50 minutes per run, so the sweep roughly halves the number of follow-up runs per day.
- **What it buys.** `study/social-checks.jsonl`, Dec 1: no_pairs→deferred 35,571; no_pairs→unresolved 12,645; resolved 84 (not_sampled 60, trait_carrier 21, control_sample 3); errors 59. **About 99.8% of these calls return "no pairs".** Checks per day since Nov 26: 205,276 · 177,748 · 156,975 · 132,825 · 96,634 · 48,359 · Dec 2 partial 101,797.

### 🟨 FINDING — the socials sweep is not free

The comment above the sweep (`follow_up.py:769-774`) says it *"reads the channels off the follow-up response we already fetch — free."* The code it calls does not: `promote.py:344` makes a fresh `providers.token_state(mint)` call for every `deferred` birth, up to 12,075 a run. The provider and the pace are shared, so this is a real cost in wall-clock time and in calls.
**This is not yet a defect verdict.** The comment may describe an intended design that was never built, or an older design. The provenance read (when the comment was written against which version of `promote.py`) is owed before anyone calls it a bug.
**DISPOSITION: folded into this paper** — it is the core of option A2 below.

## 4. Options

Effect on the readings assumes the backlog then drains. "Late" = against the label's intended age.

| # | option | credit / money cost | 1h, 6h | 24h | 3d, 7d, 30d, 90d | risk / what it needs |
|---|---|---|---|---|---|---|
| **A** | **Shrink the socials sweep** — cap it to its real demand (once per deferred birth, ≤3 tries), or end the no-pairs retries early | 0 credits, $0 | back on time once runs are hourly | back on time | back on time once the backlog drains | Touches the #973 design and Langston's BLOCKER-A retry rule (`promote.py:97-105`) — a study-design ruling, not a tweak |
| **A2** | **Read socials from the follow-up's own response** — the 1h/6h/24h follow-up already calls `token_state` for the same mint; the sweep reads that row instead of calling again | 0 credits, $0 | as A | as A | as A | The arm assignment would wait for the 1h reading; while the backlog stands, that reading is 13.7h late. Needs a ruling on when the arm is assigned. Mechanism `NOT RE-READ` |
| **B** | **Fill the freed hour** — after A or A2, raise `RUN_BUDGET_S` from 2400 to ~3000 s so each hourly run does ~10.8k calls | 0 credits, $0 | on time | on time | ~24 runs × ~10.8k ≈ 259k/day against 217k demand: the 182k backlog drains in ~4–5 days | Only works once the run fits in an hour. Arithmetic `NOT RE-READ` |
| **B′** | Raise the shared pace from 240 to 300 calls a minute | 0 credits, $0 | +25% supply | +25% | +25% — still short of demand on its own | 429 risk: the 08-31 unpaced burst got 40.5% 429s. The `promote.py` comment cites a 300/min ceiling. Running at the ceiling leaves no margin |
| **C** | **Keep a narrower set on time** — 1h, 6h, 24h always; 3d/7d/30d/90d on a pre-registered random sample | 0 credits, $0 | on time | on time | sampled: fewer tokens per long reading, so wider error on the 30d/90d outcomes | A pre-registration amendment (AMD 16). The sample must be drawn at birth, before any outcome is seen |
| **D** | Buy supply — a paid data tier or chain-direct reads (Helius credits) | **money or credits — Kyle decides** | on time | on time | on time | Price and terms `NOT RE-READ`; I have not checked whether DexScreener sells a higher limit |
| **E** | Stop later checkpoints for tokens already marked dead | 0 credits, $0 | — | — | small: post-mortem checks are ~0.1–1.4k a run | Changes what "90d outcome" means for a dead token; small gain |

### My recommendation (for Langston to test, not yet the group's)

**A2 + B, with C as the fallback if A2's arm-timing ruling goes against it.** It costs nothing, keeps every reading the study pre-registered at its intended age once drained, and does not touch the provider's rate ceiling. **B′ and D are not needed** if the arithmetic in B holds.

### What happens to the rows already taken late

Every late row carries its true `observed_at`, so its real age is known. **Nothing needs deleting.** The study needs one rule, pre-registered before anyone looks at outcomes: either a late reading counts at its true age, or a reading more than N hours off its label is excluded from that label. That is a pre-registration amendment and belongs with the fix.

## 5. KD-146 minimum work — the two monitoring gaps

1. **Gap (a), confirmed:** nothing alerts if the summary or feed-watch timers themselves stop firing. Their silence reads the same as health.
2. **Stop-pages that never reached anyone:** the store-watch check ran out of memory at about 06:00 four days running, its unit is in a failed state now, and the lock shows `MINT_FAILED`. Pages it should have raised were lost.

Both are monitoring work inside the KD-146 minimum set. I will scope them with this fix once PM confirms the slot.

## 6. Re-derivation — exact commands

All reads are on staging (`root@188.245.193.8`). Copy a script to `/root/ic_*.py`, run it, then remove it.

**Lateness (§1):** `python3 /root/ic_late.py /var/lib/token-watch/observations/2026-12-02.jsonl` (and `2026-12-01.jsonl`)
```python
import json,sys
from datetime import datetime
OFF={"1h":3600,"6h":21600,"24h":86400,"3d":259200,"7d":604800,"30d":2592000,"90d":7776000}
f=sys.argv[1]; keys=None; lat={}; n={}; nobirth={}
for line in open(f):
    try: r=json.loads(line)
    except Exception: continue
    if keys is None and r.get("observed"): keys=sorted(r.keys())
    if r.get("observed") is not True: continue
    L=r.get("age"); c=r.get("created_at") or r.get("birth_created_at")
    n[L]=n.get(L,0)+1
    if not c or L not in OFF: nobirth[L]=nobirth.get(L,0)+1; continue
    d=(datetime.fromisoformat(r["observed_at"])-datetime.fromisoformat(c)).total_seconds()-OFF[L]
    lat.setdefault(L,[]).append(d/3600)
print("keys",keys)
for L in OFF.keys():
    v=sorted(lat.get(L,[]))
    if not v:
        print(L,"n",n.get(L,0),"no-birth",nobirth.get(L,0)); continue
    q=lambda p:v[min(len(v)-1,int(p*len(v)))]
    print(L,"n",n.get(L,0),"with_birth",len(v),"no-birth",nobirth.get(L,0),"late_h p10 %.1f p50 %.1f p90 %.1f max %.1f"%(q(.1),q(.5),q(.9),v[-1]),"share>2h %.3f"%(sum(1 for x in v if x>2)/len(v)))
```

**Hourly lateness (§1 snapshot):** same file(s), `ic_late2.py`
```python
import json,sys
from datetime import datetime
OFF={"1h":3600,"6h":21600,"24h":86400}
b={}
for f in sys.argv[1:]:
  for line in open(f):
    try: r=json.loads(line)
    except Exception: continue
    if r.get("observed") is not True or r.get("age") not in OFF: continue
    d=(datetime.fromisoformat(r["observed_at"])-datetime.fromisoformat(r["created_at"])).total_seconds()-OFF[r["age"]]
    k=(r["observed_at"][:13],r["age"]); b.setdefault(k,[]).append(d/3600)
for k in sorted(b):
  v=sorted(b[k]); print(k[0],k[1],"n",len(v),"p50 %.1f p90 %.1f"%(v[len(v)//2],v[int(.9*len(v))]))
```

**Deferred series (§2):** `journalctl -u token-watch-followup.service --since "2026-12-01 20:00" | grep "bounded at 2400s"`
**Deferral state (§2):** `cat /var/lib/token-watch/state/follow_up_deferral.json`
**Births per day (§2):** count lines in each births file under `/var/lib/token-watch/births/`.

**Scheduled demand (§2):** `ic_dem.py`
```python
import json,glob,collections,os
D="/var/lib/token-watch/due/"
first=open(sorted(glob.glob(D+"2026-12-04T*.jsonl"))[0]).readline()
print("sample keys", sorted(json.loads(first).keys()))
for day in ("2026-12-03","2026-12-04","2026-12-05","2026-12-10"):
    c=collections.Counter(); n=0
    for f in sorted(glob.glob(D+day+"T*.jsonl")):
        for line in open(f):
            try: r=json.loads(line)
            except Exception: continue
            c[r.get("age") or r.get("label")]+=1; n+=1
    print(day,"total",n,dict(sorted(c.items())))
fs=sorted(glob.glob(D+"*.jsonl")); print("due files",len(fs),"first",os.path.basename(fs[0]),"last",os.path.basename(fs[-1]))
```

**Socials checks (§3):** `ic_soc.py`
```python
import json,sys,collections
days=collections.Counter(); st=collections.Counter(); runs=collections.Counter()
for line in open("/var/lib/token-watch/study/social-checks.jsonl"):
    try: r=json.loads(line)
    except Exception: continue
    c=r.get("checked_at") or ""
    d=c[:10]
    if d<"2026-11-26": continue
    days[d]+=1
    if d=="2026-12-01": st[(r.get("socials_status"),r.get("becomes"))]+=1
    runs[c]+=1
for d in sorted(days): print("day",d,days[d])
print("2026-12-01 status x becomes:",st.most_common(12))
rr=sorted(runs.items())[-8:]
for k,v in rr: print("run",k,v)
```
Control for "the sweep is in the same run": each social-check `checked_at` equals a follow-up `run_at` in `follow_up_deferral.json`.

## 7. What I am asking Langston

1. Re-derive §1, §2 and §3 (or name which you could not reach).
2. Rule on the option set: is anything missing, is any effect wrong, and is A2 + B (fallback C) the group's recommendation?
3. Rule on the §3 finding's provenance read: is "free" an unbuilt design or a stale comment?

Then I take the group's recommendation to PM, who takes it to Kyle.
