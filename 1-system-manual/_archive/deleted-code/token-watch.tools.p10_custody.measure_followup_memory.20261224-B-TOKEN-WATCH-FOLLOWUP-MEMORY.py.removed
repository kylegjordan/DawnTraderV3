"""
token-watch — replay the follow-up pass over the 48 buckets it died on, and measure its memory.
(B-TOKEN-WATCH-FOLLOWUP-MEMORY P1, the measurement; #1132.)

SUBCOMMANDS, each run as `tokenwatch`:

  index    --pristine <scratch tree> --out <bodies.sqlite>
           Builds mint -> captured DexScreener body (+ its byte count) from the capture's provenance/follow-up.
           ⛔ WHY SQLITE: the replay must not hold 361,853 bodies in its own heap — that would be measured as the
              follow-up's memory. One indexed lookup per call; a 2 MiB cache.
           ⛔ It REFUSES a duplicate mint (the capture calls each mint once and --resume skips captured ones, so a
              duplicate means an anomaly, and keeping either copy silently would be a choice nobody made), an empty
              index, and an --out under the production store.

  prepare  --pristine <scratch tree> --run-root <run dir> --now <ISO> [--with-bodies]
           A fresh run dir per run (run_hour writes). The copy holds TODAY's journals, so now's month's journal is
           cut to the rows with ts <= now (ts parsed, not compared as text) and later months are removed: on
           2026-10-02 the October journal held two days. The September tail is left as it is (cursor 253M of
           260M is only consistent with no fold since 09-30, which is the premise; a 10-02 pass would drain it).
           ⛔ The DISK FLOOR is held here as in make_followup_scratch.sh: it refuses unless free space on / stays
              >= 10 GiB after the copy, re-checks after, and copies under nice 19 / ionice idle. provenance/follow-up
              is NOT copied unless --with-bodies (the index serves the bodies).
           Writes <run dir>/PREPARE.json; `run` carries it into its result, so the tree a run used is on record.

  run      --arm {all_shed,live,x4,xn,sept} --run-root <run dir> --bodies <bodies.sqlite> --now <ISO> --out <result.json>
           [--trace <dir>] [--sample <file> [--sample-interval 5]] [--min-served-share 0.95]
           Meant for `systemd-run -p MemoryMax=512M -p IPAddressDeny=any -p CPUQuota=40% --uid=tokenwatch`
           (tools/run_followup_arm.sh records the unit's own Result, which is how a KILL is recorded).
           ⛔ THREE CONTROLS BEFORE ANYTHING IS MEASURED, each voiding the run with its own exit code:
              (1) MemoryMax (exit 8): the cgroup's memory.max must be exactly 536,870,912. A run under
                  MemoryMax=infinity returns a clean memory.peak and reads as "it fits".
              (2) IPAddressDeny (exit 6): a UDP send to a LITERAL IP must fail with EPERM/EACCES and no probe may
                  connect over TCP (under the deny TCP times out, so the UDP refusal is the proof; Step 7) (a DNS failure is
                  not proof: under IPAddressDeny DNS fails too, and so it does with no resolver), and the named
                  host must fail as well. The probe target is a flag so a test can point it at a live socket.
              (3) the clock (exit 10): all seven modules that read `datetime` are frozen at --now, or the run is
                  void. ⛔ `providers.token_state` calls `budget.allowed("follow_up")` with NO now (the wall clock)
                  while `run_hour` folds with the injected one; without the freeze arm (a)'s ledger is discarded as
                  the wrong month by the gate's own read and arm (a) silently becomes arm (b). `receiver` is in the
                  import closure (promote) and is NOT frozen: its three clock reads are webhook-path only,
                  unreachable from run_hour (Langston, Step 4 r1).
           The run: cursor last_bucket = the first bucket − 1h, so `_buckets_to_read` returns the 48 buckets.
           Ledger: all_shed = now's month with spent over the cap (cap + 1, independent of > vs >=); live/x4 = a
           fresh ledger for now's month. The journal offset starts at 0 because the copied ledger is a later month
           (`_load` discards it) — and 0 IS faithful: no fold has run since 09-30, so a real 10-02 pass met a
           blank October ledger at offset 0.
           The egress `providers._request` is replaced:
              DexScreener -> the captured body, re-PARSED from text every call. Arm x4 builds a 4x TEXT before
                parsing: the body plus `_pad` = three copies of the body itself, inert (token_state reads top-level
                `pairs` only), so bytes AND objects are ~4x;
              a mint with no captured body -> a no-pairs body, counted apart;
              Helius -> getAccountInfo answered with one of the 40 REAL curve-account replies in
                tests/fixtures/pumpfun_curves.json (chosen by a hash of the pool address), so the one-call curve
                path runs as it does for ~97% of live tokens; anything else (getTokenAccountsByOwner) -> [].
                Every Helius call is counted apart and labelled SYNTHETIC — never an observed fan-out.
           `token_state` is counted AT THE FOLLOW-UP LOOP'S CALL SITE (a proxy swapped into follow_up.providers;
           promote keeps the real module, r1e), and the loop's own served / no-body split is counted inside it.
           VOID (exit 7) if all_shed's control fails: egress == 0 AND call-site == due − requeued AND shed rows
           written this run == the same. VOID (exit 9) if live/x4 serve under --min-served-share of the loop's
           calls from captured bodies (an empty or thin index would otherwise publish a figure off no-pairs bodies).
           Recorded: memory.max, memory.peak (INCLUDES PAGE CACHE — stated), memory.events (max, oom, oom_kill),
           ru_maxrss, stats, the fan-out, the frozen modules, the bytes p99/max of the bodies THIS run served, and
           the PREPARE.json it ran on.
           --trace: tracemalloc snapshots (top 10, to disk) after the fold, after each dead_set, around promote.run,
           around summary.build, and around `summary._identity_for` (A2's 321 MB site was the whole-file
           `identity_map`, replaced in P2b-2 F-d1; summary binds the new lookup at import as `_identity_for`, so that
           name is the one wrapped). A wrap target that does not exist RAISES rather than skipping.

           --sample (P2a, Langston's ruling on the traced reruns, Discord 1571210672413343797): a side file of
           JSON lines, each os.write() on an O_APPEND fd so a SIGKILL loses nothing already written - the deciding
           reading must survive the kill (his R3 C-2). A thread samples every --sample-interval seconds (default 5,
           his A-1); MARKERS are written at stage boundaries (his A-4: inside summary.build at _fold,
           tombstone_path (the local dead-set build that follows it), _oldest_survivors, _latest_observations,
           _identity_for) and every 1,000 loop entries. tombstone_path also fires inside _fold (summary.py:153), so
           the dead-set read's marker is the tombstone_path one that FOLLOWS after-summary._fold. Every line carries memory.current, memory.peak (exact
           high-water: its delta between markers brackets the peak to a stage, A-2), memory.stat anon / file /
           file_dirty / file_writeback / shmem / slab_reclaimable / slab_unreclaimable / kernel_stack / pagetables /
           pgscan / pgsteal, memory.events max / oom / oom_kill, and (P2b-2, Langston gate A condition 1)
           memory.pressure some / full `total` (µs) on EVERY line - recorded and reported, never graded. P2b-0 adds
           markers inside _oldest_survivors (_correction_index, and since P2b-2 _oldest_in_file per day file around
           store.creator_stake_index) and an `open:<dir>/<file>` mark (with file_bytes) for every births /
           observations / dead / creator-stake file that store or promote opens FOR READING (P2b-2: an append is not
           marked - P2b-1 wrote 501,923 append marks per arm). Markers add sys.getallocatedblocks(), len(prev) (the
           `last_seen` dict the loop grows - recorded at load and at its save, never held past it: P2b-2 F-e releases
           it after the save) and len(store._DEAD_CACHE["set"]) (A-3). No tracemalloc:
           its tables scale with the traced objects and inflate the charge being measured. Combinable with --trace,
           but a P2a run uses --sample alone.
           ⛔ THE MARKERS ARE A NESTED TREE, NOT A PARTITION (Langston, P2a review F-4): build > _oldest_survivors
           > _enrich > _latest_observations and _identity_for. A delta
           between two markers brackets a span; spans nest, so they are never summed.
           ⛔ An existing --sample file is REFUSED (exit 2), never appended to and never truncated: a re-run after a
           kill must not merge two populations into one file, and the killed run's file is the evidence. The driver
           moves an old one aside. Read the file ordered by `seq` (write order) and plotted on `t` (taken before the
           write lock, so the two can invert by one cgroup read); `end` carries thread_alive and any thread error, so
           samples that stop early are told apart from a kill.

  lookup-baseline --run-root <run dir> --bodies <bodies.sqlite> --out <result.json>
           The harness's own read-path footprint: fetches every distinct mint of the 48 buckets from the index,
           exactly as `run` would, and nothing else. Its ru_maxrss sits beside the arms (Langston (d)).

Exit: 0 done · 2 refused · 6 egress control · 7 all_shed control · 8 MemoryMax control · 9 served-share floor
      · 10 clock-freeze control · 16 no work (due - requeued <= 0: every count control would pass by 0 == 0) · 17 partial population (buckets read != 48) · 11 arm sept NOT RUN (under 30 one-pair templates, the basis) · 12 fresh-parse
      control (parses != served) · 13 arm sept control (wiring, alive below the reference, Helius range)
      · 14 derive-n: N VOID · 15 run_hour reported an error (a deterministic replay must have none).
Arms xn (`--n`, the derived N: ceil(N) − 1 pad copies) and sept (`--shape`, §6 AMENDMENTS 1-2: classes under 30 real
templates are synthesised from class 1, labelled in the result's `sept.source`) are specified in the pre-audit §6.
"""

from __future__ import annotations

import argparse
import errno
import hashlib
import math
import json
import os
import re
import shutil
import socket
import sqlite3
import subprocess
import sys
from datetime import datetime, timedelta, timezone

PRODUCTION_ROOT = "/var/lib/token-watch"
FIRST_BUCKET = "2026-09-30T14"
BUCKETS = 48
EXPECT_MEMORY_MAX = 512 * 1024 * 1024
FLOOR_BYTES = 10 * 2**30
UTC = timezone.utc
CLOCK_MODULES = ("budget", "provenance", "store", "follow_up", "promote", "summary", "providers")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CURVES = os.path.join(HERE, "tests", "fixtures", "pumpfun_curves.json")
# two literals in different /8s (Langston r7: a narrow IPAddressAllow over one range cannot pass both), then the venue
DEFAULT_EGRESS_PROBES = ("1.1.1.1:443", "9.9.9.9:443", "api.dexscreener.com:443")


MIN_CLASS = 30                                                  # §6 C-3: a size/template class needs >= 30 bodies
_CLASS_SQL = {"0": "pairs = 0", "1": "pairs = 1", "2": "pairs = 2", "3+": "pairs >= 3"}
_CLASS_K = {"0": 0, "1": 1, "2": 2, "3+": 4}                   # §6 C-3: the 3+ class counts as k = 4 (09-26 mean 3.7484)


def _hash_int(s: str) -> int:
    return int(hashlib.sha256(s.encode()).hexdigest(), 16)


def _load_shape(path: str) -> dict:
    """{"day": ..., "share": {"0","1","2","3+"}, "alive_share": ...} — the reference day's shape, written down first."""
    if not path:
        raise SystemExit("REFUSED: arm sept and derive-n need --shape (the reference day's shape, written down first)")
    s = json.load(open(path, encoding="utf-8"))
    if set(s.get("share", {})) != {"0", "1", "2", "3+"} or not 0 < s.get("alive_share", 0) < 1:
        raise SystemExit("REFUSED: --shape must carry share{0,1,2,3+} and alive_share")
    if abs(sum(s["share"].values()) - 1) > 1e-3:
        raise SystemExit("REFUSED: --shape shares sum to %.6f, not 1" % sum(s["share"].values()))
    return s


def _venue_text(obj) -> str:
    """THE ONE ENCODER for every body this harness serves: the venue's own — compact, UTF-8 unescaped (Langston,
    Step 4, 2026-11-07, measured against the live DexScreener API: a compact re-dump of a 30-pair body is byte-exact
    at 41,432 B; `json.dumps(sort_keys=True)` of the same object is 44,206 B, +6.70%, and `ensure_ascii` escaping
    adds more on a multibyte name). The capture stores bodies in that inflated form (`provenance.py:201`), so
    `cmd_index` re-encodes every body through here, and the synthesised, no-pairs and padded bodies use it too —
    one encoding across all classes and arms, or the per-class sizes are not comparable. Key order does not change
    the length, so it is left as parsed.
    ⚠️ BYTE-EXACT ONLY ON THE MEASURED 30-PAIR ASCII BODY. It is not a property of the encoder: number formatting was
    lost at capture (`_request` parses before the store), and a re-dump can move a number's length (`0.000001` ->
    `1e-06`, -3 B; `1e-7` -> `1e-07`, +1 B; Langston, measured). The NON-ASCII leg (`ensure_ascii=False`) is the
    largest term on an emoji-dense name (-18.3% on his synthetic) and is never assumed: `encoding-check` reads how the
    VENUE'S serializer writes non-ASCII at fetch time, from one discriminating reply's raw wire bytes — not the
    captured corpus's wire bytes, which are unrecoverable. If the venue escapes, this encoder UNDERSTATES, the unsafe
    direction; a `moot` index leaves the venue's escaping unmeasured."""
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=False)


def _non_ascii(text: str) -> int:
    return sum(ord(ch) > 127 for ch in text)


ENCODING_OK = ("moot", "confirmed")


def _encoding_refusal(db) -> str | None:
    """None when the index's encoding verdict permits sizes to be used; otherwise the reason (derive-n, arm sept)."""
    try:
        row = db.execute("SELECT verdict, detail FROM encoding_check").fetchone()
    except sqlite3.OperationalError:
        return "the index has no encoding_check table (built before the encoding gate): rebuild it"
    if row is None or row[0] not in ENCODING_OK:
        return "encoding verdict is %r, not one of %s: run encoding-check first (%s)" % (
            row and row[0], ENCODING_OK, row and row[1])
    return None


def _fetch_raw(mint: str) -> bytes:
    """ONE fresh DexScreener reply, as RAW WIRE BYTES, read before any parse (`providers._request` parses on read,
    so it cannot answer this). Paced by the package's own pacer; a follow-up call costs no credits."""
    sys.path.insert(0, HERE)
    import urllib.request
    import providers  # noqa: E402
    url = "%s/latest/dex/tokens/%s" % (providers.DEXSCREENER_BASE, mint)
    providers._pace(url)
    req = urllib.request.Request(url, headers={"User-Agent": providers.USER_AGENT})
    with urllib.request.urlopen(req, timeout=providers.TIMEOUT) as resp:
        return resp.read()


NO_PAIRS_TEXT = _venue_text({"schemaVersion": "1.0.0", "pairs": None})


def _synthesise(text: str, k: int) -> str:
    """§6 AMENDMENT 2: a class-k body built from a class-1 template — its one pair duplicated k times, each copy with
    a distinct pairAddress — returned as TEXT in the venue encoding. The dict built here is SHALLOW (the k pairs share
    txns/volume/baseToken objects); the cure is that it is returned as text and parsed fresh by the caller, so the
    served graph holds k independent pairs (fenced by C-6, parses == served — not by SY). A template that does not
    hold exactly one pair with a pairAddress RAISES: a fidelity harness does not stand in an empty or "None~0" pair
    (Langston, Step 4, 2026-11-07); inside run_hour the raise lands in its `errors`, which voids the arm (exit 15)."""
    tmpl = json.loads(text)
    pairs = tmpl.get("pairs") or []
    if len(pairs) != 1 or not isinstance(pairs[0], dict) or not pairs[0].get("pairAddress"):
        raise ValueError("_synthesise: template must hold exactly one pair with a pairAddress, holds %d" % len(pairs))
    pair = pairs[0]
    tmpl["pairs"] = [dict(pair, pairAddress="%s~%d" % (pair["pairAddress"], i)) for i in range(k)]
    return _venue_text(tmpl)


def _class_of(mint: str, share: dict) -> str:
    u = (_hash_int("class:" + mint) % 10**9) / 10**9
    acc = 0.0
    for k in ("0", "1", "2", "3+"):
        acc += share[k]
        if u < acc:
            return k
    return "3+"


def _refuse_production(path: str) -> None:
    if not path:
        print("REFUSED: empty path", file=sys.stderr)
        sys.exit(2)
    real, prod = os.path.realpath(path), os.path.realpath(PRODUCTION_ROOT)
    if real == prod or real.startswith(prod + os.sep):
        print("REFUSED: %r is (inside) the production store" % path, file=sys.stderr)
        sys.exit(2)


def _parse_ts(s: str) -> datetime:
    d = datetime.fromisoformat(s.replace("Z", "+00:00"))
    if d.tzinfo is None:
        raise ValueError("timestamp without a timezone: %r" % s)
    return d.astimezone(UTC)


def _stats(sizes: list[int]) -> dict:
    if not sizes:
        return {"n": 0}
    s = sorted(sizes)
    return {"n": len(s), "p99": s[min(len(s) - 1, -(-99 * len(s) // 100) - 1)], "max": s[-1],
            "mean": round(sum(s) / len(s), 1)}


def _maxrss_kib():
    try:
        import resource                              # Linux only; the run is meant for the staging box
        return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    except ImportError:
        return None


def _cgroup_dir(override: str | None) -> str | None:
    if override:
        return override
    try:
        with open("/proc/self/cgroup") as fh:
            rel = fh.read().strip().split("::", 1)[1]
        return os.path.join("/sys/fs/cgroup", rel.lstrip("/"))
    except Exception:                                # noqa: BLE001 — no cgroup v2 here; the control then voids
        return None


def _read(path: str):
    try:
        with open(path) as fh:
            return fh.read().strip()
    except OSError:
        return None


def _cgroup(cg: str | None) -> dict:
    out = {"dir": cg, "memory_max": None, "memory_peak_incl_page_cache": None, "memory_events": None}
    if not cg:
        return out
    out["memory_max"] = _read(os.path.join(cg, "memory.max"))
    peak = _read(os.path.join(cg, "memory.peak"))
    out["memory_peak_incl_page_cache"] = int(peak) if peak and peak.isdigit() else peak
    ev = _read(os.path.join(cg, "memory.events"))
    if ev:
        out["memory_events"] = {k: int(v) for k, v in (line.split() for line in ev.splitlines())
                                if k in ("max", "oom", "oom_kill")}
    return out


def _free(path="/") -> int:
    return shutil.disk_usage(path).free


def _du(path: str) -> int:
    total = 0
    for base, _d, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(base, f))
            except OSError:
                pass
    return total


# ── index ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def cmd_index(a) -> int:
    _refuse_production(a.pristine)
    _refuse_production(a.out)
    folder = os.path.join(a.pristine, "provenance", "follow-up")
    if os.path.exists(a.out):
        print("REFUSED: %s exists" % a.out, file=sys.stderr)
        return 2
    tmp = a.out + ".building"
    if os.path.exists(tmp):
        os.remove(tmp)
    db = sqlite3.connect(tmp)
    db.execute("CREATE TABLE bodies (mint TEXT PRIMARY KEY, body TEXT NOT NULL, bytes INTEGER NOT NULL, "
               "pairs INTEGER NOT NULL)")
    db.execute("CREATE INDEX bodies_by_pairs ON bodies (pairs)")   # arm sept's template lookups (m3)
    db.execute("CREATE TABLE encoding_check (verdict TEXT NOT NULL, detail TEXT NOT NULL)")
    n, dups, divergent, stored_total, venue_total = 0, [], 0, 0, 0
    # best = (non-ASCII chars, mint), FIRST max in file order: it only decides moot vs pending and names a candidate.
    # The walk re-ranks every body by (-chars, mint), so the pending row's mint need not be the walk's attempts[0].
    bad_digest, best = [], (0, None)
    for name in sorted(os.listdir(folder)):
        if not name.endswith(".jsonl"):
            continue
        with open(os.path.join(folder, name), encoding="utf-8") as fh:
            for line in fh:
                rec = json.loads(line)
                if rec.get("source") != "dexscreener_token_state":
                    continue
                # ⛔ THE LAST PLACE THE DIGEST CAN BE CHECKED (Langston, Step 4 rider): the stored text is not kept
                #    past this loop, and `sha256` (provenance.py:207) is the corpus's only integrity field.
                if hashlib.sha256(rec["body"].encode("utf-8")).hexdigest() != rec.get("sha256"):
                    bad_digest.append(rec.get("mint"))
                    continue
                parsed = json.loads(rec["body"])
                npairs = len(parsed.get("pairs") or [])
                # ⛔ BYTES, MEASURED HERE (Langston, Step 4 r2): the record's own `bytes` is `len(body)` on a str
                #    (provenance.py:206) — characters — while the pad arms measure `len(text.encode("utf-8"))`.
                #    One instrument both sides: the UTF-8 byte length, and count where the record's field disagrees.
                stored = len(rec["body"].encode("utf-8"))
                divergent += stored != rec.get("bytes")
                # ⛔ AND THE ENCODING IS THE VENUE'S, NOT THE STORE'S (Langston, Step 4, 2026-11-07): the stored text
                #    is `json.dumps(sort_keys=True)` (provenance.py:201), ~6.7% larger than what the venue serves.
                #    Re-encode here so every arm and every class serves one encoding; report both totals.
                vtext = _venue_text(parsed)
                nbytes = len(vtext.encode("utf-8"))
                stored_total += stored
                venue_total += nbytes
                na = _non_ascii(vtext)
                if na > best[0]:
                    best = (na, rec["mint"])
                cur = db.execute("INSERT OR IGNORE INTO bodies VALUES (?, ?, ?, ?)",
                                 (rec["mint"], vtext, nbytes, npairs))
                if cur.rowcount == 1:
                    n += 1
                else:
                    dups.append(rec["mint"])
    # the encoding verdict: "moot" when no indexed body holds a non-ASCII character (ensure_ascii cannot matter);
    # otherwise "pending" naming the most non-ASCII mint, until encoding-check settles it on the raw wire bytes
    if best[1] is None:
        verdict = ("moot", json.dumps({"reason": "no indexed body holds a non-ASCII character"}))
    else:
        verdict = ("pending", json.dumps({"mint": best[1], "non_ascii_chars": best[0]}))
    db.execute("INSERT INTO encoding_check VALUES (?, ?)", verdict)
    db.commit()
    db.close()
    if bad_digest or dups or n == 0:
        os.remove(tmp)
        why = ("%d body/bodies whose sha256 does not match the record, e.g. %s" % (len(bad_digest), bad_digest[:3])
               if bad_digest else "%d duplicate mint(s), e.g. %s" % (len(dups), dups[:3]) if dups
               else "no body indexed")
        print("REFUSED: %s" % why, file=sys.stderr)
        return 2
    os.replace(tmp, a.out)
    print(json.dumps({"indexed": n, "out": a.out, "encoding_verdict": verdict[0],
                      "encoding_detail": json.loads(verdict[1]),
                      "bytes_field_vs_utf8_divergent": divergent,
                      "bytes_field_vs_utf8_divergent_note": "FORWARD FENCE: zero by construction while the producer "
                      "stores json.dumps(ensure_ascii=True) (provenance.py:201, the dict branch); it can only fire on "
                      "a future raw-text writer, so a zero here says nothing about the char/byte question",
                      "stored_encoding_bytes_total": stored_total, "venue_encoding_bytes_total": venue_total}))
    return 0


# ── encoding-check ─────────────────────────────────────────────────────────────────────────────────────────────────
_ESCAPE = re.compile(rb"(\\+)u([0-9a-fA-F]{4})")


def _non_ascii_escapes(raw: bytes) -> int:
    """`\\uXXXX` escapes above 0x7F that are REAL escapes: the `u` must follow an ODD run of backslashes. An even run
    is escaped backslashes followed by a literal `u` — e.g. a token NAME holding the seven characters `\\u00e9`,
    which serialises as `\\\\u00e9` and must not read as the venue escaping (Langston, Step 4, 2026-11-07)."""
    return sum(len(run) % 2 == 1 and int(h, 16) > 127 for run, h in _ESCAPE.findall(raw))


def _judge(mint: str, raw: bytes) -> dict:
    parsed = json.loads(raw.decode("utf-8"))
    venue = _venue_text(parsed).encode("utf-8")
    high = sum(b > 127 for b in raw)
    escaped = _non_ascii_escapes(raw)
    out = {"mint": mint, "raw_bytes": len(raw), "venue_text_bytes": len(venue),
           "delta_bytes": len(venue) - len(raw), "raw_high_bytes": high, "raw_non_ascii_escapes": escaped,
           "fresh_non_ascii_chars": _non_ascii(_venue_text(parsed))}
    if out["fresh_non_ascii_chars"] == 0:
        out["verdict"] = "unsettled"
    elif escaped == 0 and high > 0:
        out["verdict"] = "confirmed"
    else:
        out["verdict"] = "venue-escapes"
    return out


def cmd_encoding_check(a) -> int:
    """How the venue's serializer writes non-ASCII, read off the RAW WIRE BYTES of fresh replies (Langston, Step 4,
    2026-11-07). ⚠️ THE OBJECT IS THE VENUE AT FETCH TIME, FROM ONE DISCRIMINATING REPLY — not the captured corpus's
    wire bytes, which are unrecoverable by construction (`_request` parses before the store). And a `moot` verdict
    (no indexed body holds a non-ASCII character) discharges the question for this corpus while leaving the venue's
    escaping UNMEASURED: no one may cite a `moot` run as evidence the venue serves raw UTF-8.
    Subjects: `--mint` if given, else the indexed non-ASCII mints in descending order of non-ASCII characters
    (recomputed from `bodies.body`, which holds the venue text), at most `--max-tries` fetches, until one reply
    DISCRIMINATES — a dead or relisted mint whose fresh reply carries no non-ASCII character is skipped, not final.
    Exit 0 confirmed / moot; 2 REFUSED (no such index, an index built before the encoding gate, an empty verdict
    table, or `--mint` on a moot index — nothing fetched, nothing written); 3 UNSETTLED (no tried reply
    discriminated); 4 the venue ESCAPES (this encoder understates; nothing may use the sizes). The verdict and every
    attempt are written into the index, where derive-n and arm sept read it."""
    db = None
    try:                                                # mode=rw: a mistyped path must not CREATE an empty index
        db = sqlite3.connect("file:%s?mode=rw" % a.bodies, uri=True)
        row = db.execute("SELECT verdict, detail FROM encoding_check").fetchone()
    except sqlite3.DatabaseError as exc:                # missing, non-SQLite, pre-gate, or otherwise unreadable
        if db is not None:
            db.close()
        print("REFUSED: cannot read the index's encoding_check (%s): rebuild it with `index`" % exc, file=sys.stderr)
        return 2
    if row is None:
        db.close()
        print("REFUSED: the index's encoding_check table is empty: rebuild it with `index`", file=sys.stderr)
        return 2
    if row[0] == "moot":                              # nothing in the corpus can be affected; never overwritten here
        if a.mint:
            db.close()
            print("REFUSED: the index is moot (no non-ASCII body); --mint would only measure the venue, and an "
                  "unsettled probe must not block a corpus it cannot affect", file=sys.stderr)
            return 2
        db.close()
        print(json.dumps({"verdict": "moot", "detail": json.loads(row[1]),
                          "note": "the venue's escaping is UNMEASURED by a moot run"}))
        return 0
    if a.mint:
        subjects = [a.mint]
    else:
        ranked = [(_non_ascii(body), mint) for mint, body in db.execute("SELECT mint, body FROM bodies")]
        subjects = [mint for n, mint in sorted((r for r in ranked if r[0] > 0), key=lambda r: (-r[0], r[1]))]
    attempts, final = [], None
    for mint in subjects[:a.max_tries]:
        out = _judge(mint, _fetch_raw(mint))
        attempts.append(out)
        if out["verdict"] != "unsettled":
            final = out
            break
    verdict = final["verdict"] if final else "unsettled"
    record = {"verdict": verdict, "decided_by": final, "attempts": attempts, "candidates": len(subjects),
              "max_tries": a.max_tries, "object": "the venue's serializer at fetch time, from one discriminating reply"}
    db.execute("DELETE FROM encoding_check")
    db.execute("INSERT INTO encoding_check VALUES (?, ?)", (verdict, json.dumps(record, sort_keys=True)))
    db.commit()
    db.close()
    print(json.dumps(record, sort_keys=True))
    return {"confirmed": 0, "unsettled": 3, "venue-escapes": 4}[verdict]


# ── prepare ────────────────────────────────────────────────────────────────────────────────────────────────────────
def _be_gentle() -> None:
    try:
        os.nice(19)
        subprocess.run(["ionice", "-c3", "-p", str(os.getpid())], check=False, capture_output=True)
    except Exception:                                # noqa: BLE001 — off Linux (tests); the copy still runs
        pass


def cmd_prepare(a) -> int:
    _refuse_production(a.pristine)
    _refuse_production(a.run_root)
    now = _parse_ts(a.now)
    if os.path.exists(a.run_root):
        print("REFUSED: %s exists; remove it deliberately first" % a.run_root, file=sys.stderr)
        return 2
    ignore = None if a.with_bodies else shutil.ignore_patterns("follow-up")
    need = _du(a.pristine) - (0 if a.with_bodies else _du(os.path.join(a.pristine, "provenance", "follow-up")))
    free_before = _free()
    if free_before - need < FLOOR_BYTES:
        print("REFUSED: free %d - copy %d is under the 10 GiB floor" % (free_before, need), file=sys.stderr)
        return 2
    _be_gentle()
    shutil.copytree(a.pristine, a.run_root, symlinks=True, ignore=ignore)
    free_after = _free()
    state = os.path.join(a.run_root, "state")
    month = now.strftime("%Y-%m")
    report = {"run_root": a.run_root, "pristine": a.pristine, "now": now.isoformat(), "with_bodies": a.with_bodies,
              "copied_bytes_estimate": need, "free_before": free_before, "free_after": free_after, "journals": {}}
    for name in sorted(os.listdir(state)):
        if not (name.startswith("spend-journal-") and name.endswith(".jsonl")):
            continue
        m = name[len("spend-journal-"):-len(".jsonl")]
        path = os.path.join(state, name)
        if m > month:
            report["journals"][name] = {"removed": os.path.getsize(path)}
            os.remove(path)
        elif m == month:
            kept = cut = 0
            tmp = path + ".cut"
            with open(path, encoding="utf-8") as src, open(tmp, "w", encoding="utf-8") as dst:
                for line in src:
                    if _parse_ts(json.loads(line)["ts"]) <= now:
                        dst.write(line)
                        kept += 1
                    else:
                        cut += 1
            os.replace(tmp, path)
            report["journals"][name] = {"rows_kept": kept, "rows_cut": cut, "bytes_after": os.path.getsize(path)}
    with open(os.path.join(a.run_root, "PREPARE.json"), "w") as fh:
        json.dump(report, fh, indent=2, sort_keys=True)
    print(json.dumps(report, sort_keys=True))
    if free_after < FLOOR_BYTES:
        print("WARNING: free space after the copy is under the 10 GiB floor; remove the run dir", file=sys.stderr)
        return 2
    return 0


# ── run ────────────────────────────────────────────────────────────────────────────────────────────────────────────
class Counts:
    def __init__(self):
        self.egress = 0           # every call into the replaced _request
        self.served = 0           # DexScreener, a captured body (loop + promote)
        self.no_body = 0          # DexScreener, no captured body: a no-pairs body (loop + promote)
        self.synthetic = 0        # Helius, A7's synthetic leg — never an observed fan-out
        self.call_site = 0        # token_state calls made by the follow-up loop itself
        self.loop_served = 0      # ... of which served from a captured body
        self.loop_no_body = 0     # ... of which had no captured body
        self.in_loop = False
        self.served_bytes: list[int] = []
        self.parses = 0           # body texts parsed into a fresh object graph (C-6: == served lookups)
        self.loop_alive = 0       # loop token_state results with alive True
        self.loop_class0 = 0      # arm sept: loop lookups assigned class 0
        self.loop_shaped = 0      # arm sept: loop lookups shaped
        self.loop_synthetic = 0   # Helius calls made inside the follow-up loop
        self.synthetic_shape = 0  # arm sept: bodies synthesised from a class-1 template (§6 AMENDMENT 2)


def _freeze_clock(now: datetime, modules) -> list[str]:
    class Frozen(datetime):
        @classmethod
        def now(cls, tz=None):
            return now if tz is None or tz is UTC else now.astimezone(tz)

        @classmethod
        def utcnow(cls):
            return now.replace(tzinfo=None)
    frozen = []
    for m in modules:
        if getattr(m, "datetime", None) is datetime:
            m.datetime = Frozen
            frozen.append(m.__name__)
    return frozen


def _egress_control(probes: list[str]) -> tuple[bool, str]:
    """True when IPAddressDeny is PROVEN in force: a UDP send to a literal IP is refused EPERM/EACCES, and no probe
    connects over TCP.

    ⛔ THE PROOF IS THE UDP SEND, NOT THE TCP CONNECT (Step 7, 2026-11-14, measured on staging, kernel 6.8.0-90,
       systemd 255): under IPAddressDeny=any the cgroup egress filter drops the TCP SYN and `connect` TIMES OUT
       (errno None), so the first version — which demanded EPERM from a TCP connect — could never pass there and
       voided the first real run (exit 6). The same unit's UDP `sendto` to 1.1.1.1 fails EPERM at once; with no deny
       the same probes connect and send. A timeout alone is not proof (a black hole times out too); EPERM from the
       send is, so a TCP timeout is accepted ONLY beside it.
    ⛔ AT LEAST ONE LITERAL PROBE IS REQUIRED: a hostname alone proves nothing, since DNS fails under the deny and
       with no resolver alike."""
    notes, proven = [], False
    for p in probes:
        # ⛔ IPv4 or a hostname only (Langston r7): an IPv6 literal would split on its last colon and fail the literal
        #    test, silently becoming a non-proof leg. Refused rather than mis-parsed.
        if p.startswith("[") or p.count(":") != 1:
            return False, "probe %r is not host:port (an IPv6 probe is not supported): refused, not a proof leg" % p
        host, port = p.rsplit(":", 1)
        literal = all(ch.isdigit() or ch == "." for ch in host)
        if literal:
            u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            try:
                u.sendto(b"\0", (host, int(port)))
                return False, "a UDP send to %s SUCCEEDED; IPAddressDeny is not in force" % p
            except OSError as exc:
                if exc.errno not in (errno.EPERM, errno.EACCES):
                    return False, "UDP send to %s failed with %s, not EPERM/EACCES: not proof of a deny" % (
                        p, errno.errorcode.get(exc.errno, exc.errno))
                proven = True
                notes.append("%s UDP send refused (%s)" % (p, errno.errorcode.get(exc.errno)))
            finally:
                u.close()
        try:
            socket.create_connection((host, int(port)), timeout=5).close()
            return False, "a connection to %s SUCCEEDED; IPAddressDeny is not in force" % p
        except socket.gaierror:
            # no packet was ever addressed: the name did not resolve (Langston r7 — "refused" would read as measured)
            notes.append("%s TCP not attempted (DNS failure)" % p)
        except OSError as exc:
            notes.append("%s TCP refused (%s)" % (p, errno.errorcode.get(exc.errno, type(exc).__name__)))
    if not proven:
        return False, "no literal-IP probe was refused EPERM/EACCES: a failed lookup or a timeout is not proof of a deny"
    return True, "; ".join(notes)


# shmem (Langston, F-6 ruling): `file` INCLUDES shmem and shmem is NOT reclaimable - without it a file-dominant result
# cannot tell reclaimable page cache from unreclaimable shared memory
_STAT_KEYS = ("anon", "file", "file_dirty", "file_writeback", "shmem", "slab_reclaimable", "slab_unreclaimable",
              "kernel_stack", "pagetables", "pgscan", "pgsteal")


class Sampler:
    """P2a: the kill-surviving side file (see the module doc, --sample). One JSON object per line, written with
    os.write on an O_APPEND fd, looping until every byte is out: the kernel holds each line the moment the call returns,
    so a SIGKILL after it loses nothing. A line the kill interrupts is the only possible partial, and it is the last."""

    def __init__(self, path: str, cg: str | None, interval: float):
        import threading
        self.cg, self.interval, self.seq = cg, interval, 0
        # O_EXCL: an existing file is refused, never appended to (C-3) - cmd_run refuses first with a clear message
        self.fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_APPEND, 0o644)
        self.thread_error = None
        self.closed = False
        self.lock = threading.Lock()
        self.stop = threading.Event()
        self.probes = {}                                # name -> zero-arg callable, read at every MARKER
        self.thread = threading.Thread(target=self._loop, name="p2a-sampler", daemon=True)

    def read(self) -> dict:
        out = {"memory_current": None, "memory_peak": None, "stat": {}, "events": {}}
        if not self.cg:
            return out
        for key, name in (("memory_current", "memory.current"), ("memory_peak", "memory.peak")):
            v = _read(os.path.join(self.cg, name))
            out[key] = int(v) if v and v.isdigit() else v
        st = _read(os.path.join(self.cg, "memory.stat")) or ""
        for line in st.splitlines():
            k, _, v = line.partition(" ")
            if k in _STAT_KEYS and v.isdigit():
                out["stat"][k] = int(v)
        ev = _read(os.path.join(self.cg, "memory.events")) or ""
        for line in ev.splitlines():
            k, _, v = line.partition(" ")
            if k in ("max", "oom", "oom_kill") and v.isdigit():
                out["events"][k] = int(v)
        # P2b-2 (Langston gate A condition 1): PSI on EVERY line, because the arm that fails never reaches an
        # "end". `some avg10=.. avg60=.. avg300=.. total=N` -> {"some": N, "full": N}, totals in microseconds.
        # Recorded and reported, NOT graded: no bound exists until a run that otherwise passes R3 measures one.
        psi = _read(os.path.join(self.cg, "memory.pressure")) or ""
        out["pressure"] = {}
        for line in psi.splitlines():
            kind, _, rest = line.partition(" ")
            for field in rest.split():
                k, _, v = field.partition("=")
                if k == "total" and kind in ("some", "full") and v.isdigit():
                    out["pressure"][kind] = int(v)
        return out

    def write(self, kind: str, _final: bool = False, **extra) -> None:
        import time
        epoch = round(time.time(), 3)
        counters_started = time.monotonic_ns()
        counters = self.read()
        counters_completed = time.monotonic_ns()
        rec = {"t": epoch, "monotonic_ns": counters_started, "counters_complete_ns": counters_completed,
               "kind": kind, **counters, **extra}
        with self.lock:
            if self.closed:                             # FOLD-2: after close() the fd number may belong to another file
                return
            if _final:                                  # the `end` line: written AND the file closed in one lock hold,
                self.closed = True                      # so no sampler write can land after it (Langston FINDING-2)
            self.seq += 1
            rec["seq"] = self.seq
            data = (json.dumps(rec, sort_keys=True, default=str) + "\n").encode("utf-8")
            while data:                                 # a short write is retried, never left as a partial line
                data = data[os.write(self.fd, data):]
            if _final:
                os.close(self.fd)

    def mark(self, stage: str, **extra) -> None:
        # ru_maxrss on EVERY mark (Langston, P2b-2 result ruling, §13 disposition 1): the kernel keeps this high-water
        # whatever the sampler thread was doing, so a mark localises a GIL-blind transient to the stage it fell in -
        # the sampler cannot run while a C-level allocation holds the GIL (P2b-2: gaps up to 1.31 s at 0.5 s nominal)
        probes = {"allocated_blocks": sys.getallocatedblocks(), "ru_maxrss_kib": _maxrss_kib()}
        for name, fn in self.probes.items():
            try:
                probes[name] = fn()
            except Exception as exc:                    # a probe that cannot answer says so; it never stops the run
                probes[name] = "unreadable: %s" % type(exc).__name__
        self.write("mark", stage=stage, **probes, **extra)

    def _loop(self) -> None:
        try:
            while not self.stop.wait(self.interval):
                self.write("sample")
        except Exception as exc:                        # a dead sampler must be visible on `end`, not silent (C-2)
            self.thread_error = "%s: %s" % (type(exc).__name__, exc)

    def start(self) -> None:
        self.write("start", interval_s=self.interval)
        self.thread.start()

    def close(self) -> None:
        alive = self.thread.is_alive()                  # before the stop: was it still sampling when the run ended?
        self.stop.set()
        if self.thread.ident is not None:               # a thread that never started is reported, not joined
            self.thread.join(timeout=max(5.0, 2 * self.interval))
        # FOLD-2 (Langston): a join that timed out must not read as healthy - `joined` says whether the thread stopped
        joined = self.thread.ident is None or not self.thread.is_alive()
        # one lock hold writes `end`, sets `closed` and closes the fd: nothing can follow `end`, and no write can land
        # on a reused fd number (Langston FINDING-2: writing `end` before taking the lock let a surviving thread append)
        self.write("end", _final=True, thread_alive=alive, thread_error=self.thread_error, joined=joined)


def cmd_run(a) -> int:
    _refuse_production(a.run_root)
    if os.path.realpath(os.environ.get("TOKEN_WATCH_ROOT", "")) != os.path.realpath(a.run_root):
        print("REFUSED: TOKEN_WATCH_ROOT must equal --run-root (config reads it at import)", file=sys.stderr)
        return 2
    now = _parse_ts(a.now)
    prepared = json.load(open(os.path.join(a.run_root, "PREPARE.json")))

    def void(code: int, why: str, extra: dict | None = None) -> int:
        rec = {"arm": a.arm, "void": why, "exit": code, "prepare": prepared, **(extra or {})}
        with open(a.out, "w") as fh:
            json.dump(rec, fh, indent=2, sort_keys=True, default=str)
        print(json.dumps(rec, sort_keys=True, default=str))
        return code

    # (1) MemoryMax
    cg = _cgroup_dir(a.cgroup_dir)
    cgroup_before = _cgroup(cg)
    if not a.skip_memory_check and cgroup_before["memory_max"] != str(EXPECT_MEMORY_MAX):
        return void(8, "MemoryMax control: memory.max is %r, not %d" % (cgroup_before["memory_max"], EXPECT_MEMORY_MAX),
                    {"cgroup": cgroup_before})
    # (2) IPAddressDeny
    if a.skip_egress_check:
        egress_note = "SKIPPED (test)"
    else:
        ok, egress_note = _egress_control(a.egress_probe or list(DEFAULT_EGRESS_PROBES))
        if not ok:
            return void(6, "egress control: " + egress_note)

    tracer = None
    if a.trace:
        import tracemalloc
        tracemalloc.start(10)
        os.makedirs(a.trace, exist_ok=True)
        tracer = {"n": 0}

        def snap(stage):
            tracer["n"] += 1
            s = tracemalloc.take_snapshot()
            cur, peak = tracemalloc.get_traced_memory()
            with open(os.path.join(a.trace, "%02d-%s.txt" % (tracer["n"], stage)), "w") as fh:
                fh.write("traced current %d peak %d\n" % (cur, peak))
                for st in s.statistics("lineno")[:10]:
                    fh.write("%s\n" % st)

    sampler = None
    if a.sample:
        if a.sample_interval < 0.01:
            return void(2, "--sample-interval must be at least 0.01 s (got %r): zero or less spins" % a.sample_interval)
        if os.path.lexists(a.sample):
            return void(2, "--sample file %s already exists: it is a previous run's evidence, never appended to - "
                           "move it aside" % a.sample)
        sampler = Sampler(a.sample, cg, a.sample_interval)
        sampler.start()

    sys.path.insert(0, HERE)
    import budget, follow_up, promote, provenance, providers, store, summary  # noqa: E401,E402
    from config import MONTHLY_CREDIT_CAP  # noqa: E402
    mods = {"budget": budget, "provenance": provenance, "store": store, "follow_up": follow_up,
            "promote": promote, "summary": summary, "providers": providers}
    # (3) the clock
    frozen = [] if a.no_clock_freeze else _freeze_clock(now, [mods[n] for n in CLOCK_MODULES])
    if not a.no_clock_freeze and sorted(frozen) != sorted(CLOCK_MODULES):
        return void(10, "clock control: froze %s, expected %s" % (frozen, list(CLOCK_MODULES)))

    first = datetime.strptime(FIRST_BUCKET, "%Y-%m-%dT%H").replace(tzinfo=UTC)
    cur = store.load_state("follow_up_cursor", {})
    cur["last_bucket"] = (first - timedelta(hours=1)).strftime("%Y-%m-%dT%H")
    store.save_state("follow_up_cursor", cur)
    ledger = budget._blank(budget._month_key(now))
    # ⛔ THE LIVE ARMS MEASURE THE ENVELOPE WITH THE LIQUIDITY LEG RUNNING, which is what this tool was built to bound
    #    (B-TOKEN-WATCH-FOLLOWUP-MEMORY P1-P2). AMENDMENT 18 (B-TOKEN-WATCH-BIRTH-CAP) suspends that leg in production
    #    (carve 0), so a live arm on the shipped carve would shed every read and measure a smaller process than the
    #    one the cap must hold. The harness therefore restores the 2026-08 carve in its own process only.
    if a.arm != "all_shed":
        budget.LIQUIDITY_AUDIT_CARVE = max(budget.LIQUIDITY_AUDIT_CARVE, 190_000)
    if a.arm == "all_shed":
        ledger["spent"]["birth"] = MONTHLY_CREDIT_CAP + 1
    store.save_state(budget.STATE, ledger)

    c = Counts()
    db = sqlite3.connect("file:%s?mode=ro" % a.bodies, uri=True)
    db.execute("PRAGMA cache_size = -2048")            # 2 MiB: the harness's own cache, small and constant
    curves = json.load(open(CURVES, encoding="utf-8"))
    shape = templates = source = None
    if a.arm == "sept":
        try:
            shape = _load_shape(a.shape)
        except SystemExit as exc:                       # a refusal leaves a void record, never a bare exit (m1)
            return void(2, str(exc))
        refusal = _encoding_refusal(db)                 # per-class served bytes need a settled encoding
        if refusal:
            return void(2, "REFUSED: " + refusal)
        templates = {k: db.execute("SELECT count(*) FROM bodies WHERE " + _CLASS_SQL[k]).fetchone()[0]
                     for k in ("1", "2", "3+")}
        # §6 AMENDMENT 2: class 1 is the BASIS and is never synthesised; a thinner class 2 / 3+ is built from it
        if templates["1"] < MIN_CLASS:
            return void(11, "arm sept NOT RUN: %d captured bodies with exactly 1 pair, under %d (the basis)" % (
                templates["1"], MIN_CLASS), {"templates": templates})
        source = {"1": "real (%d templates)" % templates["1"]}
        for k in ("2", "3+"):
            source[k] = ("real (%d templates)" % templates[k] if templates[k] >= MIN_CLASS else
                         "synthetic-shape from class 1 (%d real templates in the class)" % templates[k])
    # the guard BEFORE the arithmetic (Langston, Step 4): a missing --n must leave a refusal record, not a traceback
    if a.arm == "xn" and (a.n is None or a.n < 1):
        return void(2, "arm xn needs --n >= 1 (the derived N, written down before the run)")
    # ceil, not round: a bound's rounding goes conservative (N = 2.5 pads 2 copies -> 3x text, never 2x)
    pad_copies = 3 if a.arm == "x4" else (max(0, math.ceil(a.n) - 1) if a.arm == "xn" else 0)

    def fake_request(req):
        c.egress += 1
        url = req.full_url
        if "helius" in url:
            c.synthetic += 1
            c.loop_synthetic += c.in_loop                  # the loop's own Helius calls (the nit: promote's are apart)
            payload = json.loads(req.data.decode())
            if payload.get("method") == "getAccountInfo":
                pick = int(hashlib.sha1(str(payload["params"][0]).encode()).hexdigest(), 16) % len(curves)
                return json.loads(json.dumps(curves[pick]["account_info"]))
            return {"jsonrpc": "2.0", "id": "token-watch", "result": {"value": []}}
        mint = url.rsplit("/", 1)[-1]
        if a.arm == "sept":
            # ARM (d), pre-registered (§6 AMENDMENT 1, C-4..C-6): a pair-count class by a hash of the mint on the
            # reference day's cumulative shares; class 0 -> the no-pairs body; class k -> a REAL captured body of
            # that class (template chosen by the same hash), parsed FRESH, every pair's baseToken.address set to
            # this mint. pair_address / name / symbol stay the template's (stated in §6).
            k = _class_of(mint, shape["share"])
            c.loop_class0 += c.in_loop and k == "0"
            c.loop_shaped += c.in_loop
            if k == "0":
                c.served += 1
                c.loop_served += c.in_loop
                c.parses += 1
                c.served_bytes.append(len(NO_PAIRS_TEXT.encode("utf-8")))   # served_bytes.n == served here (m2)
                return json.loads(NO_PAIRS_TEXT)
            synth = templates[k] < MIN_CLASS              # only class 2 / 3+ can be thin here (class 1 is checked)
            cls = "1" if synth else k
            off = _hash_int(mint) % templates[cls]
            text, nbytes = db.execute("SELECT body, bytes FROM bodies WHERE " + _CLASS_SQL[cls] +
                                      " ORDER BY pairs, rowid LIMIT 1 OFFSET ?", (off,)).fetchone()
            if synth:                                      # §6 AMENDMENT 2: the class-1 pair duplicated k times
                text = _synthesise(text, _CLASS_K[k])      # built as TEXT, so the parse below is k real pairs
                nbytes = len(text.encode("utf-8"))         # and the bytes are the body SERVED, not the template's
                c.synthetic_shape += 1
            body = json.loads(text)
            c.parses += 1
            for p in body.get("pairs") or []:
                if isinstance(p.get("baseToken"), dict):
                    p["baseToken"]["address"] = mint
            c.served += 1
            c.loop_served += c.in_loop
            c.served_bytes.append(nbytes)
            return body
        row = db.execute("SELECT body, bytes FROM bodies WHERE mint = ?", (mint,)).fetchone()
        if row is None:
            c.no_body += 1
            c.loop_no_body += c.in_loop
            return json.loads(NO_PAIRS_TEXT)
        c.served += 1
        c.loop_served += c.in_loop
        text, nbytes = row
        if pad_copies:                                  # the venue encoding throughout: no separator spaces
            inner = text.strip()
            copies = ",".join([inner] * pad_copies)
            text = '{"_pad":[%s],%s' % (copies, inner[1:]) if inner != "{}" else '{"_pad":[%s]}' % copies
            nbytes = len(text.encode("utf-8"))
        c.served_bytes.append(nbytes)
        c.parses += 1
        return json.loads(text)                         # a FRESH object graph per call (C-6)

    providers._request = fake_request
    providers.helius_key = lambda: "synthetic"

    class CallSite:
        def __getattr__(self, name):
            return getattr(providers, name)

        def token_state(self, mint):
            c.call_site += 1
            c.in_loop = True
            try:
                state = providers.token_state(mint)
                c.loop_alive += bool(state.get("alive"))
                return state
            finally:
                c.in_loop = False

        def pool_sol_reserves(self, pair_address):
            # the loop's alive-branch Helius call runs AFTER token_state returns, so it is marked here, at its own
            # call site, or loop_synthetic would count zero by construction
            c.in_loop = True
            try:
                return providers.pool_sol_reserves(pair_address)
            finally:
                c.in_loop = False
    follow_up.providers = CallSite()

    if sampler:
        held = {}                                       # the `last_seen` dict run_hour loads and grows (A-3, F-4)
        real_load_state = follow_up.load_state

        def load_state_seen(name, *args, **kw):
            if name == "unclassified":
                # P2b-2 C-4: the first wrapped statement after `del prev` when this run has unclassified deaths
                # (else the next mark is before-promote.run)
                sampler.mark("after-release:prev")
            v = real_load_state(name, *args, **kw)
            if name == "last_seen":
                held["prev"] = v
            return v
        follow_up.load_state = load_state_seen
        real_save_state = follow_up.save_state

        def save_state_seen(name, value, *args, **kw):
            # C-1 (Langston): the prune rebinds prev to a NEW dict and the save writes it.
            # ⛔ P2b-2 F-e: production now RELEASES prev right after this save, so the harness must not hold it
            #    either - holding it here would pin exactly what production frees, through promote and
            #    summary.build. At the save it records the pruned dict's length and id, then drops the reference.
            if name == "last_seen":
                held.pop("prev", None)
                held["len"], held["id"] = len(value), id(value)
            r = real_save_state(name, value, *args, **kw)
            if name == "last_seen":
                sampler.mark("after-save:last_seen")
            return r
        follow_up.save_state = save_state_seen
        sampler.probes["len_prev"] = lambda: (len(held["prev"]) if "prev" in held else held.get("len"))
        # which dict that is: the prune always builds a NEW dict, so the id changes at the prune whatever the count;
        # after the save it is the id RECORDED at the save (the dict itself is no longer held)
        sampler.probes["prev_id"] = lambda: (id(held["prev"]) if "prev" in held else held.get("id"))
        sampler.probes["len_dead_cache"] = lambda: (len(store._DEAD_CACHE["set"])
                                                    if store._DEAD_CACHE.get("set") is not None else None)
        real_entries = follow_up._entries_across
        # P10: the follow-up re-streams its buckets once per PASS (the reserve selection, then each tier, then the
        # re-file when the run bound stops it), so "loop"/"loop-end" fire once per pass and carry its number. The
        # observation sweep ends at the LAST loop-end before the prune.
        passes = [0]

        def entries_marked(*args, **kw):
            passes[0] += 1
            n = passes[0]
            count = 0
            for entry in real_entries(*args, **kw):
                if count % 1000 == 0:
                    sampler.mark("loop", entries=count, pass_n=n)
                count += 1
                yield entry
            sampler.mark("loop-end", entries=count, pass_n=n)
        follow_up._entries_across = entries_marked

        def mwrap(mod, name, before=True, after=True):
            fn = getattr(mod, name)                    # a missing target RAISES, as the tracer's wrap does

            def w(*args, **kw):
                if before:
                    sampler.mark("before-%s.%s" % (mod.__name__, name))
                try:
                    return fn(*args, **kw)
                finally:
                    if after:
                        sampler.mark("after-%s.%s" % (mod.__name__, name))
            setattr(mod, name, w)
        mwrap(budget, "fold_pending")
        mwrap(follow_up, "dead_set")
        mwrap(promote, "run")
        mwrap(summary, "build")
        mwrap(summary, "_fold")
        # P2b F-a: build takes store's dead set (no second copy); the marker is that call, bound by name in summary
        mwrap(summary, "dead_set")
        mwrap(summary, "_oldest_survivors")
        # ⭐ P2b-0 (Langston, P2a ruling (3) + P2b R2): INSIDE _oldest_survivors. summary binds _correction_index and
        #    _oldest_in_file by name, so those are wrapped in summary; the lazy census read inside _oldest_in_file calls
        #    creator_stake_index through store's globals, so that is wrapped in store. (Until P2b-2 the census was
        #    wrapped as summary.store_census and the raw read as store.read_census_uncorrected; neither name is on this
        #    path any more, so neither is wrapped - mwrap RAISES on a missing target.)
        #    Every mark carries allocated_blocks beside anon: a before/after pair whose blocks fall back is a TRANSIENT
        #    freed inside the call; blocks that stay up are RETAINED by something still referenced (R2).
        mwrap(summary, "_correction_index")
        # P2b-2 F-d2: the census is read lazily inside the per-file selection, so the bracket is that selection
        # (a regular function); a wrap around the generator call itself would bracket nothing
        mwrap(summary, "_oldest_in_file")
        mwrap(store, "creator_stake_index")
        mwrap(summary, "_latest_observations")
        mwrap(summary, "_identity_for")
        # ⭐ P2b-0: INSIDE the reads themselves - every births day file, observation day file or creator-stake file
        #    store opens is marked with its size, so the growth inside _latest_observations (both P2a kills) and inside
        #    each census call is located per file. store resolves `open` through its globals, so a module-level `open`
        #    in store shadows the builtin for store's own calls only.
        import builtins
        real_open = builtins.open

        def marked_open(file, *args, **kw):
            path = str(file)
            mode = args[0] if args else kw.get("mode", "r")
            # dead/ added (Langston, P2b-1 run condition): the tombstone read is where the DeadSet build transient lives
            # ⛔ READ opens only (P2b-2): an append opens the day file once per observation - 501,923 marks per arm
            #    in P2b-1, sample files of 285 / 295 MB in the cgroup's own page cache
            if any(c in mode for c in "awx+"):
                return real_open(file, *args, **kw)
            if "/observations/" in path or "/births/" in path or "/dead/" in path or "creator-stake" in path:
                try:
                    size = os.path.getsize(path)
                except OSError:
                    size = None
                sampler.mark("open:%s/%s" % (os.path.basename(os.path.dirname(path)), os.path.basename(path)),
                             file_bytes=size)
            return real_open(file, *args, **kw)
        store.open = marked_open
        # P2b-2 F-f: promote reads its births files itself; marking those reads locates its streamed read
        promote.open = marked_open

    if tracer:
        def wrap(mod, name, before=True, after=True):
            fn = getattr(mod, name)                    # a missing target RAISES: a silent skip misses A2's site

            def w(*args, **kw):
                if before:
                    snap("before-%s.%s" % (mod.__name__, name))
                try:
                    return fn(*args, **kw)
                finally:
                    if after:
                        snap("after-%s.%s" % (mod.__name__, name))
            setattr(mod, name, w)
        wrap(budget, "fold_pending", before=False)
        wrap(follow_up, "dead_set", before=False)
        wrap(promote, "run")
        wrap(summary, "build")
        wrap(summary, "_identity_for")

    obs_day = store.observation_path(now)
    rows_before = sum(1 for _ in open(obs_day, encoding="utf-8")) if os.path.exists(obs_day) else 0

    stats = follow_up.run_hour(now)

    shed_rows = 0
    if os.path.exists(obs_day):              # a skipped or empty hour writes no rows, so the day file may not exist
        with open(obs_day, encoding="utf-8") as fh:
            for i, line in enumerate(fh):
                if i >= rows_before and '"shed":' in line:
                    shed_rows += 1
    expected = stats["due"] - stats["requeued_not_yet_due"]
    loop_lookups = c.loop_served + c.loop_no_body
    result = {
        "arm": a.arm, "now": now.isoformat(), "egress_control": egress_note, "frozen_modules": frozen,
        "cgroup": _cgroup(cg), "ru_maxrss_kib": _maxrss_kib(),
        "memory_check": "SKIPPED (test)" if a.skip_memory_check else "memory.max == %d" % EXPECT_MEMORY_MAX,
        "stats": {k: v for k, v in stats.items() if k != "summary"},
        "fanout": {"call_site_token_state": c.call_site, "egress": c.egress, "served_bodies": c.served,
                   "no_body_mints": c.no_body, "loop_served": c.loop_served, "loop_no_body": c.loop_no_body,
                   "synthetic_helius_calls": c.synthetic, "synthetic_label": "SYNTHETIC - not an observed fan-out"},
        "served_body_bytes": _stats(c.served_bytes),
        "shed_observation_rows": shed_rows, "due_minus_requeued": expected, "prepare": prepared,
        "parses": c.parses, "loop_alive": c.loop_alive, "pad_copies": pad_copies, "n": a.n,
        "loop_synthetic_helius_calls": c.loop_synthetic,
        "bodies_file_bytes": os.path.getsize(a.bodies),   # page cache is in memory.peak; the term differs by arm (m3)
        "sample_file": a.sample,
    }
    if sampler:
        sampler.close()
    if a.arm == "sept":
        # built BEFORE the void chain (Langston r2 tidy): a sept run voided at 15 or 12 still publishes its
        # templates and sources, which are exactly what that void needs to be read
        n = c.loop_shaped
        class0 = c.loop_class0 / n if n else 0.0
        alive = c.loop_alive / n if n else 0.0
        result["sept"] = {"shape": shape, "templates": templates, "source": source, "loop_lookups": n,
                          "synthetic_shape_bodies": c.synthetic_shape,
                          "class0_share": round(class0, 6), "alive_share": round(alive, 6),
                          "class0_test": "WIRING control (C-4), not fidelity to the reference day",
                          "alive_direction": "below the reference alive share voids; above stands (C-5)"}
    code = 0
    if stats.get("skipped") or expected <= 0:
        # Step 9 r8: every control below compares counts against `expected`, so with no work they all pass by 0 == 0.
        # Measured 2026-11-14: the OS updater restarted a traced all_shed unit mid-run; the new process found the
        # killed one's periodic.lock in the run dir, run_hour SKIPPED (buckets_read 0, due 0), and the all_shed
        # control reported "exit 0, satisfied". A skipped hour or an empty one is never a measurement.
        result["void"] = "no work: run_hour skipped=%s, due - requeued = %d; every count control would pass by 0 == 0" % (
            bool(stats.get("skipped")), expected)
        code = 16
    elif stats.get("buckets_read") != BUCKETS:
        # Langston r9 (c): cmd_run resets the cursor to FIRST_BUCKET - 1h, so the intended span is exactly BUCKETS.
        # A --now short of the last bucket reads fewer, every control then passes against its own smaller `expected`,
        # and a measurement over a fraction of the population would read as the whole one.
        result["void"] = "partial population: read %s of the %d buckets (buckets_skipped_too_old %s)" % (
            stats.get("buckets_read"), BUCKETS, stats.get("buckets_skipped_too_old"))
        code = 17
    elif stats.get("errors"):
        # §6 AMENDMENT 2: a deterministic replay with a run_hour error is a harness defect by construction
        # (follow_up.py swallows exceptions into this count, where no other control can see them)
        result["void"] = "run_hour reported %d error(s); a replay must have none" % stats["errors"]
        code = 15
    elif a.arm != "all_shed" and c.parses != c.served:
        result["void"] = "fresh-parse control (C-6): %d parses for %d served lookups" % (c.parses, c.served)
        code = 12
    elif a.arm == "all_shed" and not (c.egress == 0 and c.call_site == expected and shed_rows == expected):
        result["void"] = "arm all_shed control failed: egress=%d call_site=%d shed_rows=%d expected=%d" % (
            c.egress, c.call_site, shed_rows, expected)
        code = 7
    elif a.arm == "sept":
        if abs(class0 - shape["share"]["0"]) > a.wiring_tolerance:
            result["void"] = "wiring: class-0 share %.4f vs %.4f, outside +/-%.3f" % (class0, shape["share"]["0"],
                                                                                      a.wiring_tolerance)
            code = 13
        elif alive < shape["alive_share"]:
            result["void"] = "alive share %.4f is BELOW the reference %.4f: the fan-out driver is understated" % (
                alive, shape["alive_share"])
            code = 13
        elif not (0 < c.loop_synthetic <= 2 * c.loop_alive):
            result["void"] = "the loop's synthetic Helius calls %d not in (0, 2 x %d alive]" % (c.loop_synthetic,
                                                                                          c.loop_alive)
            code = 13
    elif a.arm != "all_shed":
        share = (c.loop_served / loop_lookups) if loop_lookups else 0.0
        result["loop_served_share"] = round(share, 6)
        if share < a.min_served_share:
            result["void"] = "served-share floor: %.4f of the loop's %d lookups served from captured bodies, under %.2f" % (
                share, loop_lookups, a.min_served_share)
            code = 9
    result["exit"] = code
    with open(a.out, "w") as fh:
        json.dump(result, fh, indent=2, sort_keys=True, default=str)
    print(json.dumps(result, sort_keys=True, default=str))
    return code


# ── derive-n ───────────────────────────────────────────────────────────────────────────────────────────────────────
def cmd_derive_n(a) -> int:
    """§6 AMENDMENT 1 item 1 and C-3: N = E_sept / E_capture, from the reference day's shares and size per class."""
    try:
        shape = _load_shape(a.shape)
    except SystemExit as exc:                           # an invalid --shape exits 2 with a reason, as documented
        print(json.dumps({"void": str(exc)}), file=sys.stderr)
        return 2
    db = sqlite3.connect("file:%s?mode=ro" % a.bodies, uri=True)
    refusal = _encoding_refusal(db)                     # sizes are not used until the encoding is settled
    if refusal:
        print(json.dumps({"void": "REFUSED: " + refusal}), file=sys.stderr)
        return 2
    counts, size, notes = {}, {}, []
    for k in ("0", "1", "2", "3+"):
        n, mean = db.execute("SELECT count(*), avg(bytes) FROM bodies WHERE " + _CLASS_SQL[k]).fetchone()
        counts[k], size[k] = n, mean
    total, e_capture = db.execute("SELECT count(*), avg(bytes) FROM bodies").fetchone()
    out = {"shape": shape, "counts": counts, "size_measured": size, "E_capture": e_capture, "bodies": total}
    # ⛔ BOTH ALWAYS-MEASURED CLASSES ARE CHECKED BEFORE ANY ARITHMETIC, each with its own reason (Langston, Step 4):
    #    size(1) is the substitution BASIS (a thin mean would propagate into size(2) and size(3+)); size(0) has no
    #    valid formula at all (k = 0 would price a no-pairs body at 0 bytes). Neither is ever substituted.
    voids = []
    if counts["1"] < MIN_CLASS:
        voids.append("%d bodies with exactly 1 pair, under %d (the substitution basis)" % (counts["1"], MIN_CLASS))
    if counts["0"] < MIN_CLASS:
        voids.append("%d no-pairs bodies, under %d (no formula can stand in for it)" % (counts["0"], MIN_CLASS))
    if voids:
        out["void"] = "N VOID (C-3): " + "; ".join(voids) + "; x4 stands alone"
        print(json.dumps(out, indent=2, sort_keys=True))
        return 14
    used = {}
    for k in ("0", "1", "2", "3+"):
        if k in ("0", "1") or counts[k] >= MIN_CLASS:
            used[k] = size[k]
        else:
            used[k] = _CLASS_K[k] * size["1"]
            notes.append("size(%s) = %d x size(1): only %d bodies in the class" % (k, _CLASS_K[k], counts[k]))
    e_sept = sum(shape["share"][k] * used[k] for k in used)
    # which class N actually rests on: each class's share of E_sept (Langston, Step 4 tidy 2)
    contribution = {k: round(shape["share"][k] * used[k] / e_sept, 6) for k in used}
    out.update({"size_used": used, "substitutions": notes, "E_sept": e_sept, "N": e_sept / e_capture,
                "contribution_to_E_sept": contribution,
                "label": "x N bounds the TRANSIENT per-body parse/serialise peak only; never headroom (C-2)"})
    print(json.dumps(out, indent=2, sort_keys=True))
    return 0


# ── lookup-baseline ────────────────────────────────────────────────────────────────────────────────────────────────
def cmd_lookup_baseline(a) -> int:
    _refuse_production(a.run_root)
    first = datetime.strptime(FIRST_BUCKET, "%Y-%m-%dT%H").replace(tzinfo=UTC)
    seen, found = set(), 0
    db = sqlite3.connect("file:%s?mode=ro" % a.bodies, uri=True)
    db.execute("PRAGMA cache_size = -2048")
    for i in range(BUCKETS):
        path = os.path.join(a.run_root, "due", (first + timedelta(hours=i)).strftime("%Y-%m-%dT%H") + ".jsonl")
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                m = json.loads(line).get("mint")
                if m and m not in seen:
                    seen.add(m)
                    row = db.execute("SELECT body FROM bodies WHERE mint = ?", (m,)).fetchone()
                    found += row is not None
    result = {"lookups": len(seen), "found": found, "ru_maxrss_kib": _maxrss_kib(),
              "cgroup": _cgroup(_cgroup_dir(a.cgroup_dir)), "sqlite_cache_bound_bytes": 2048 * 1024,
              "note": "the set of seen mints is held, as run_hour holds its own; the bodies are not"}
    with open(a.out, "w") as fh:
        json.dump(result, fh, indent=2, sort_keys=True)
    print(json.dumps(result, sort_keys=True))
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("index")
    i.add_argument("--pristine", required=True)
    i.add_argument("--out", required=True)
    p = sub.add_parser("prepare")
    p.add_argument("--pristine", required=True)
    p.add_argument("--run-root", required=True)
    p.add_argument("--now", required=True)
    p.add_argument("--with-bodies", action="store_true", help="also copy provenance/follow-up (the index serves them)")
    r = sub.add_parser("run")
    r.add_argument("--arm", required=True, choices=("all_shed", "live", "x4", "xn", "sept"))
    r.add_argument("--n", type=float, help="arm xn: the DERIVED N, written down before the run (derive-n)")
    r.add_argument("--shape", help="arm sept: the reference day's shape JSON")
    r.add_argument("--wiring-tolerance", type=float, default=0.01, help="arm sept: class-0 share tolerance (C-4)")
    r.add_argument("--run-root", required=True)
    r.add_argument("--bodies", required=True)
    r.add_argument("--now", required=True)
    r.add_argument("--out", required=True)
    r.add_argument("--trace")
    r.add_argument("--sample", help="P2a: the kill-surviving JSON-lines side file (see the module doc)")
    r.add_argument("--sample-interval", type=float, default=5.0)
    r.add_argument("--min-served-share", type=float, default=0.95)
    r.add_argument("--egress-probe", action="append", help="host:port; repeatable (tests point it at a live socket)")
    r.add_argument("--cgroup-dir", help="TEST ONLY: read memory.* from here instead of this process's cgroup")
    r.add_argument("--skip-egress-check", action="store_true", help="TEST ONLY")
    r.add_argument("--skip-memory-check", action="store_true", help="TEST ONLY")
    r.add_argument("--no-clock-freeze", action="store_true",
                   help="TEST CONTROL ONLY: proves arm all_shed goes void without the freeze")
    e = sub.add_parser("encoding-check", help="read how the venue's serializer writes non-ASCII at fetch time, from "
                       "the raw wire bytes of one discriminating fresh reply (walks the non-ASCII mints)")
    e.add_argument("--bodies", required=True)
    e.add_argument("--mint", help="judge this mint only (a dead or relisted best-candidate can be stepped past)")
    e.add_argument("--max-tries", type=int, default=5, help="fetches at most, walking the non-ASCII mints")
    d = sub.add_parser("derive-n")
    d.add_argument("--bodies", required=True)
    d.add_argument("--shape", required=True)
    b = sub.add_parser("lookup-baseline")
    b.add_argument("--run-root", required=True)
    b.add_argument("--bodies", required=True)
    b.add_argument("--out", required=True)
    b.add_argument("--cgroup-dir")
    a = ap.parse_args(argv)
    return {"index": cmd_index, "prepare": cmd_prepare, "run": cmd_run, "encoding-check": cmd_encoding_check,
            "derive-n": cmd_derive_n, "lookup-baseline": cmd_lookup_baseline}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
