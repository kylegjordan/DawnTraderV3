#!/usr/bin/env python3
"""
langston_queue.py — B-LANGSTON-QUEUE: bridge-tracked review queue + self-advance safety logic.

PURE logic only (no IO except the queue-file load/save helpers) so the priority ordering, the
marker parsing, and — critically — the TWO-TIER runaway cap are all unit-testable. Wired into
discord-langston-bridge.py behind an OFF-by-default flag (SELF_ADVANCE_ENABLED).

Why a queue at all: Langston is STATELESS per invoke (fresh `claude -p` each message, no
cross-turn memory), so he cannot hold his own review queue between turns — it MUST live here,
external, and be fed to him each (re-)invoke. Design converged with Langston 2026-06-22, see
Claude Comms and Packages/Scope Files/B_LANGSTON_QUEUE_SCOPE.md §6.

Item: { id, requester, summary, pointer, state, gate_type, blocked_on, added_ts, last_touched_ts }
  state    ∈ ready | blocked | error | done
  gate_type∈ step4-diff | step8-verify | step2 | design-ask   (drives PRIORITY, not FIFO)
  blocked_on = { who: CC-A|CC-B|Kyle, want: "<awaited artifact/commit>" } | None
"""
import json
import os
import re
import time
import fcntl
import contextlib
from pathlib import Path

# Priority order (Langston §6a): a step4-diff blocks a CC's push → it jumps ahead of a
# non-urgent design-ask. Lower number = worked first.
GATE_PRIORITY = {"step4-diff": 0, "step8-verify": 1, "step2": 2, "design-ask": 3}
DEFAULT_GATE = "design-ask"

# ── TWO-TIER HARD CAP (Langston §6b — the safety spine) ───────────────────────────
# Tier 1 — SAME-ITEM guard (the true runaway signature): re-invoking on the SAME id twice
#   without it reaching `done` = the infinite-re-fire bug → HALT immediately.
SAME_ID_CAP = 2
# Tier 2 — DISTINCT advances: this many consecutive self-advances with NO new Kyle/CC post.
#   Real queue depth is rarely >5; 10 = finite headroom. Any Kyle/CC post resets it.
DISTINCT_ADVANCE_CAP = 10

# ── marker: Langston's single machine-parseable LAST line (Langston §6c) ──────────
#   [[QUEUE id=Q17 status=done]]
#   [[QUEUE id=Q17 status=blocked on=CC-B want="staging deploy commit abcd123"]]
#   [[QUEUE id=Q17 status=error reason="gdrive read hung on pointer file"]]
# `ready` is a first-class status (#342): a CC (or Langston) emits it to UN-PARK a blocked item once
# its dependency lands; pick_next_ready then re-picks it (the consumer already exists). want/reason
# accept EITHER a quoted multi-word value OR an unquoted single token (#343, Langston Step-4): a
# stateless LLM will sometimes omit quotes, and a malformed marker must not silently drop. `on=` and
# the unquoted forms stop at whitespace or `]` so the trailing `]]` still anchors.
_MARKER_RE = re.compile(
    r"\[\[QUEUE\s+id=(?P<id>[^\s\]]+)\s+status=(?P<status>done|blocked|error|ready|noop)"
    r"(?:\s+on=(?P<on>[^\s\]]+))?"
    r"(?:\s+want=(?P<want>\"[^\"]*\"|[^\s\]]+))?"
    r"(?:\s+reason=(?P<reason>\"[^\"]*\"|[^\s\]]+))?\s*\]\]",
    re.I,
)
# Detects a marker ATTEMPT even when the full grammar fails — so the caller can tell a
# malformed-but-present marker (Langston signaled, grammar dropped it → LOUDER park) from a genuinely
# absent marker (#343, Langston Step-4: "make the malformed-present case the LOUDER of the two").
_MARKER_ATTEMPT_RE = re.compile(r"\[\[\s*QUEUE\b", re.I)


def _unquote(v):
    if v and len(v) >= 2 and v[0] == '"' and v[-1] == '"':
        return v[1:-1]
    return v


def parse_marker(text):
    """Return the LAST well-formed queue-marker dict in text, or None. Last-line wins (Langston emits
    one). A None here does NOT mean 'no marker' — use marker_attempted() to tell malformed from absent."""
    if not text:
        return None
    matches = list(_MARKER_RE.finditer(text))
    if not matches:
        return None
    m = matches[-1]
    out = {"id": m.group("id"), "status": m.group("status").lower()}
    if m.group("on"):
        out["on"] = m.group("on")
    if m.group("want"):
        out["want"] = _unquote(m.group("want"))
    if m.group("reason"):
        out["reason"] = _unquote(m.group("reason"))
    return out


def marker_attempted(text):
    """True iff the text contains a `[[QUEUE ...` marker attempt (well-formed or not). Lets the caller
    distinguish a MALFORMED-but-present marker from a genuinely absent one (#343)."""
    return bool(text) and bool(_MARKER_ATTEMPT_RE.search(text))


def recipient_name(task, kyle_id):
    """Who Langston's reply is addressed to, as a name the wake filter recognizes (Kyle 2026-06-20).
    The CC sessions wake only on a reply that OPENS with their name (cc-wake-filter.py OPEN_RE), so the
    bridge leads every non-alert reply with this. The ONE resolution site - the bridge calls it at post
    time AND at enqueue, so a queue item's `requester` is already the resolved name.
      - a self-advance task -> its `addressee`, the queue item's requester (B-WAKE-SELF-ADVANCE-LEAD,
        #1177: it used to resolve to the task's label "self-advance", so the requester never woke)
      - Kyle                -> "Kyle"   (by id; his display name matches no session)
      - a CC webhook post   -> its display name, which IS the session name ("OLD Claude" / "NEW Claude")
    Pure: no config read here, so the queue suite can test it without the Discord client."""
    addressee = (task.get("addressee") or "").strip()
    if addressee:
        return addressee
    if kyle_id is not None and task.get("author_id") == kyle_id:
        return "Kyle"
    return (task.get("author_display") or task.get("author_name") or "").strip()


def lead_with_addressee(text, task, kyle_id):
    """The reply as posted: led with recipient_name(task) unless it already opens with that name
    (case-insensitive, so it is never doubled). A self-advance reply that the bridge leads also says
    it came from the queue - `OLD Claude — (self-advance) …`; when Langston already opened with the
    name nothing is added, so the marker is absent there (stated in the batch scope, §2)."""
    recipient = recipient_name(task, kyle_id)
    if not recipient or text[:len(recipient) + 2].lower().startswith(recipient.lower()):
        return text
    # Only when the addressee is real: a self-advance task with no requester falls back to its label,
    # and leads `self-advance — …` exactly as before this batch.
    marker = "(self-advance) " if task.get("self_advance") and (task.get("addressee") or "").strip() else ""
    return f"{recipient} — {marker}{text}"


def new_item(item_id, requester, summary, pointer=None, gate_type=None, now=None):
    now = now if now is not None else time.time()
    gt = gate_type if gate_type in GATE_PRIORITY else DEFAULT_GATE
    return {
        # OBJ-1 (#488, Kyle-approved 2026-07-10 / signed off 2026-07-11): the `[:500]` slice is
        # DELETED. It chopped Langston's review summaries mid-sentence, so a re-feed handed him a
        # truncated review and he couldn't complete it (it parked the items Kyle surfaced 2026-07-11).
        # The summary is stored whole. Kyle: "remove the limit rather than announce it."
        "id": str(item_id), "requester": requester, "summary": (summary or ""),
        "pointer": pointer, "state": "ready", "gate_type": gt,
        "blocked_on": None, "added_ts": now, "last_touched_ts": now,
    }


# ── OBJ-1 enqueue gate (Langston Step-4 FINDING-1; tightened #345 OBJ-C1) ──────────
# Only a CC's REVIEW REQUEST creates a queue item — NOT every addressed inbound. The original gate
# (FINDING-1) matched any review-DOMAIN term, including the bare token `verif` — so a discussion reply
# that merely MENTIONED having "verified" something enqueued as a phantom review, and the self-advance
# loop re-fed it forever (#345, the churn). C1 fix: require an explicit review-REQUEST verb/imperative.
# A message that only DISCUSSES a review ("I verified X", "agreed on the diff", "the proof is in
# /inbox/x.md") must NOT enqueue. A pointer is a BOOSTER (OBJ-B captures it), never sufficient alone
# (Langston Step-1 R3). Conservative on the non-enqueue side is fine: a missed enqueue self-heals via
# the CC re-asking with an explicit verb; an over-enqueue is the failure this batch kills.
_REQUEST_VERB_RE = re.compile(
    r"\b(?:"
    r"please\s+(?:re-?)?(?:review|look(?:\s+at)?|sign|approve|weigh|check|verify)"
    r"|requesting\s+(?:your|a\b)"
    r"|request(?:ing)?\s+your\s+(?:review|step|sign|approval|verdict|call)"
    r"|ready\s+for\s+(?:your\s+)?(?:review|step|sign|second[\s-]*pass|verification)"
    r"|for\s+your\s+(?:review|step[\s-]*\d|sign[\s-]*-?off|approval|second[\s-]*pass|verdict|call)"
    r"|can\s+you\s+(?:review|look|sign|weigh|approve|verify)"
    r"|need\s+your\s+(?:review|sign[\s-]*-?off|approval|eyes|call|verdict|step)"
    r"|review\s+(?:this|the|my|request|and\b)"
    r"|sign[\s-]*-?off\b"
    r"|weigh\s+in\b"
    r"|step[\s-]*\d\b[^.\]]{0,48}\b(?:please|review|ready|staged|sign|for\s+your|second[\s-]*pass|call|verdict|read)"
    r"|your\s+step[\s-]*\d\b"
    r"|(?:please\s+)?(?:review|approve|sign\s+off\s+on)\s+(?:the\s+|my\s+|this\s+)?(?:scope|diff|pre[\s-]*audit|completion[\s-]*report|change[\s-]*list|pr\b)"
    r")",
    re.I,
)


def is_review_request(text):
    """True iff the inbound is an explicit review REQUEST (OBJ-1 gate, #345 C1). Requires a
    review-request verb/imperative — NOT a bare mention of a review-domain term. Conservative on the
    non-enqueue side by design (a missed enqueue self-heals via re-ask; an over-enqueue is the #345 churn)."""
    if not text:
        return False
    return bool(_REQUEST_VERB_RE.search(text))


# ── OBJ-B (#345): capture a re-fetchable pointer at enqueue ────────────────────────
# When something DOES enqueue, store an inbox path / repo file / commit sha on the item so a re-feed
# (or a human reading the queue) isn't degraded to the truncated 500-char summary. Booster only — this
# does NOT gate enqueue (R3); is_review_request alone decides that.
_POINTER_PATH_RE = re.compile(
    r"(?:/home/langston/inbox/\S+|/inbox/\S+|(?:[\w.-]+/)+[\w.-]+\.(?:md|ts|tsx|py|js|sql)|[\w.-]+\.(?:md|ts|tsx|py|js|sql))",
    re.I,
)
# A commit sha: 7–40 hex chars that contain BOTH a digit and a letter (so plain words like "reviewed"
# or "deadbeef"-style all-letter tokens don't false-match).
_POINTER_SHA_RE = re.compile(r"\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b", re.I)


def extract_pointer(text):
    """Best-effort re-fetchable pointer from an inbound, or None. Prefers a path over a sha."""
    if not text:
        return None
    m = _POINTER_PATH_RE.search(text)
    if m:
        return m.group(0).rstrip(".,;:)")
    m = _POINTER_SHA_RE.search(text)
    return m.group(0) if m else None


def register_item_refire(item, now=None):
    """C2 (#345): persist the self-advance re-fire count ON THE ITEM (not the CapTracker, which a real
    inbound resets) so a stuck item halts regardless of intervening chatter. Call BEFORE each
    self-advance re-invoke of a still-`ready` item. Returns the new count. Cleared on terminal settle."""
    item["self_advance_refires"] = item.get("self_advance_refires", 0) + 1
    item["last_touched_ts"] = now if now is not None else time.time()
    return item["self_advance_refires"]


def item_refire_halt(item):
    """True iff this item has re-fired >= SAME_ID_CAP times without settling — the bridge parks it
    (LOUD) instead of re-invoking. Survives CapTracker.reset() because it lives on the item (#345 C2)."""
    return item.get("self_advance_refires", 0) >= SAME_ID_CAP


def park_unmarked(items, item_id, malformed=False, now=None):
    """FINDING-2 (Langston Step-4): a self-advance reply that carried NO usable status marker for the
    item it was working leaves that item `ready` → the next advance re-picks the SAME id → trips the
    Tier-1 same-id HALT and pauses the WHOLE loop over a merely-missing marker. Park it (state=blocked,
    LOUD via the caller) so the loop moves on; a re-mark clears it. `malformed=True` means a marker WAS
    present but the grammar failed (#343) — recorded as a distinct, louder `park_kind` so a dropped
    signal isn't mistaken for a forgotten one. Returns the parked item, or None if not found / already
    terminal (done|error) / already blocked."""
    now = now if now is not None else time.time()
    item = next((i for i in items if i.get("id") == str(item_id)), None)
    if item is None or item.get("state") in ("done", "error", "blocked"):
        return None
    item["state"] = "blocked"
    if malformed:
        item["blocked_on"] = {"who": "Langston",
                              "want": "MALFORMED marker (a [[QUEUE ...]] was present but the grammar failed) — re-emit a valid marker"}
        item["park_kind"] = "malformed_marker"
    else:
        item["blocked_on"] = {"who": "Langston",
                              "want": "status marker (none emitted; verdict is in the Discord prose) — re-mark to advance"}
        item["park_kind"] = "no_marker"
    item["last_touched_ts"] = now
    item["unmarked_park"] = True
    return item


# ── blocked-item staleness (#342 follow-gap, Langston Step-4) ──────────────────────
# A `blocked` item whose `want` never lands would sit forever — an open loop. Re-surface it to Kyle
# on a TTL cadence so it can't silently rot. Re-surfacing (not auto-resolving) is deliberate: only the
# real dependency landing (a `ready` marker) should un-park it.
BLOCKED_TTL_SECONDS = 6 * 3600  # 6h


def stale_blocked(items, now=None, ttl=None):
    """Blocked items due for a staleness re-surface: blocked AND (now - last_surface) >= ttl, where
    last_surface defaults to when it became blocked (last_touched_ts). Re-surfaces every ttl while it
    stays blocked (mark_stale_surfaced advances the clock)."""
    now = now if now is not None else time.time()
    ttl = ttl if ttl is not None else BLOCKED_TTL_SECONDS
    out = []
    for i in items:
        if i.get("state") != "blocked":
            continue
        last_surface = i.get("last_stale_surface_ts", i.get("last_touched_ts", now))
        if (now - last_surface) >= ttl:
            out.append(i)
    return out


def mark_stale_surfaced(item, now=None):
    item["last_stale_surface_ts"] = now if now is not None else time.time()


def infer_gate_type(text):
    """Best-effort gate_type from a request's wording (the requester can override explicitly)."""
    t = (text or "").lower()
    if re.search(r"step[\s-]*4|diff review|code[\s-]*review|pre[\s-]*push", t):
        return "step4-diff"
    if re.search(r"step[\s-]*8|second[\s-]*pass|verify|completion[\s-]*report|step[\s-]*11", t):
        return "step8-verify"
    if re.search(r"step[\s-]*2|pre[\s-]*audit|step[\s-]*1|scope", t):
        return "step2"
    return DEFAULT_GATE


def pick_next_ready(items):
    """The next item to work: state=ready, ordered by gate priority then oldest added_ts. None if none."""
    ready = [i for i in items if i.get("state") == "ready"]
    if not ready:
        return None
    return sorted(ready, key=lambda i: (GATE_PRIORITY.get(i.get("gate_type"), 99), i.get("added_ts", 0)))[0]


TERMINAL_STATES = ("done", "noop", "error")


def apply_marker(items, marker, now=None):
    """Transition the item named by the marker. Returns (item, action) where action ∈
    done|blocked|error|noop|ready|unknown-id|dup-terminal. Pure (mutates the items list in place).

    OBJ-4 (#401): a SECOND, CONTRADICTORY verdict on an already-terminal item is NOT silently
    applied. A terminal item (done|noop|error) may only leave that state via an explicit `ready`
    un-park; any other marker on it (e.g. a `blocked`/`error` arriving after `done`, or a second
    differing verdict) is a duplicate/contradiction — returned as `dup-terminal` WITHOUT mutating,
    so the bridge can flag it instead of letting a late verdict quietly overwrite a settled one. An
    identical repeat (same terminal status) is a harmless no-op and is also reported as dup-terminal
    (idempotent — nothing changes)."""
    now = now if now is not None else time.time()
    item = next((i for i in items if i.get("id") == marker.get("id")), None)
    if item is None:
        return None, "unknown-id"
    st = marker["status"]
    # OBJ-4 guard: don't overwrite a terminal state except via the sanctioned `ready` un-park.
    if item.get("state") in TERMINAL_STATES and st != "ready":
        return item, "dup-terminal"
    item["last_touched_ts"] = now
    if st == "done":
        item["state"] = "done"
        item.pop("self_advance_refires", None)   # R4 (#345): terminal settle clears the per-id re-fire counter
    elif st == "noop":
        # OBJ-A (#345): a message that PASSED the heuristic enqueue gate (C1) but, on Langston reading it,
        # was NOT an actual review — settle it terminally as `noop` (NOT `done`, so a real miss is never
        # masked as "reviewed"). Like `done`, it leaves the ready set so the self-advance loop won't re-feed it.
        item["state"] = "noop"
        item.pop("self_advance_refires", None)
        # B-AGENT-INVOKE-FAILURE-NOTICE P3 / C-3 (Langston): a noop that carries a reason STORES it, so an item settled
        # because its request FAILED (the requester was told to re-send) is not byte-identical to "there was nothing to
        # review" - a review that never ran must never wear a completed read's clothes (#546).
        if marker.get("reason"):
            item["settle_reason"] = marker.get("reason")
    elif st == "blocked":
        item["state"] = "blocked"
        item["blocked_on"] = {"who": marker.get("on"), "want": marker.get("want")}
    elif st == "error":
        item["state"] = "error"   # parked + must be flagged to Kyle by the caller; NEVER 'done'
        item["error_reason"] = marker.get("reason")
    elif st == "ready":
        # #342 circle-back UN-PARK: a CC/Langston re-readies a blocked item once its dependency lands;
        # pick_next_ready re-picks it (the consumer already exists), so the self-advance loop retries it.
        item["state"] = "ready"
        item["blocked_on"] = None
        item.pop("unmarked_park", None)
        item.pop("park_kind", None)
        item.pop("last_stale_surface_ts", None)
        item.pop("self_advance_refires", None)   # R4 (#345): a re-readied topic starts its re-fire count fresh
    return item, st


class CapTracker:
    """The two-tier runaway cap (Langston §6b). Caller asks should_halt() BEFORE each self-advance
    re-invoke; resets on any Kyle/CC inbound. A trip is LOUD — caller posts the pause message,
    NEVER goes silent (silence must always mean *done*, never *stuck*)."""

    def __init__(self):
        self.distinct_advances = 0
        self.last_advanced_id = None
        self.same_id_count = 0

    def reset(self):
        """Call on any Kyle/CC inbound message."""
        self.distinct_advances = 0
        self.last_advanced_id = None
        self.same_id_count = 0

    def register_advance(self, item_id):
        """Record that we are about to re-invoke for item_id."""
        if item_id == self.last_advanced_id:
            self.same_id_count += 1
        else:
            self.last_advanced_id = item_id
            self.same_id_count = 1
        self.distinct_advances += 1

    def should_halt(self):
        """Return (halt: bool, reason: str|None). Check BEFORE registering/advancing."""
        if self.same_id_count >= SAME_ID_CAP:
            return True, (f"same-item runaway guard: re-fired on id={self.last_advanced_id} "
                          f"{self.same_id_count}x without it reaching 'done' — halting")
        if self.distinct_advances >= DISTINCT_ADVANCE_CAP:
            return True, (f"hit self-advance cap at {self.distinct_advances} consecutive advances "
                          f"with no new Kyle/CC post — paused, nudge to continue")
        return False, None


# ── queue-file IO (the only IO here) ──────────────────────────────────────────────
def load_queue(path):
    p = Path(path)
    if not p.exists():
        return []
    try:
        data = json.loads(p.read_text())
        return data if isinstance(data, list) else []
    except Exception:
        return []


# OBJ-3 (#489): terminal items beyond keep_done are MOVED to this append-only archive,
# never deleted. Same directory as the live file (default alongside it).
def _archive_path(path):
    return str(path) + ".archive.jsonl"


def _lock_path(path):
    return str(path) + ".lock"


@contextlib.contextmanager
def queue_lock(path):
    """OBJ-5 (#495): serialize the read-modify-write across writers. Hold this around a
    load_queue → mutate → save_queue sequence so a second writer cannot clobber the first's
    changes (the lost-update race that the 17-day ghost bridge made real). An exclusive
    advisory flock on a sidecar lockfile; released on context exit even if the body raises."""
    lp = _lock_path(path)
    fd = os.open(lp, os.O_CREAT | os.O_RDWR, 0o644)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        yield
    finally:
        try:
            fcntl.flock(fd, fcntl.LOCK_UN)
        finally:
            os.close(fd)


def locked_update(path, mutate):
    """OBJ-5: the atomic read-modify-write primitive. Holds queue_lock across load → mutate →
    save so no interleaving writer can lose an update. `mutate(items)` edits the list in place
    (its return value, if any, is returned to the caller). Prefer this over separate
    load_queue()/save_queue() calls in any path that MUTATES the queue."""
    with queue_lock(path):
        items = load_queue(path)
        result = mutate(items)
        save_queue(path, items, _locked=True)
        return result


def save_queue(path, items, keep_done=100000, _locked=False):
    """Persist the review queue — MOVE-NOT-DELETE, atomic, and lock-serialized.

    OBJ-3 (#489, DATA-LOSS): this function NEVER deletes a terminal item. Terminal items
    (done|error) beyond keep_done are APPENDED to an append-only archive (`<path>.archive.jsonl`)
    and fsync'd to disk BEFORE the live file is replaced, then dropped from the live file — the
    exact move-not-delete discipline B-STORAGE-HARDEN imposes on 25 GB of database, applied to
    the one file that holds the reviewer's verdicts. Every eviction is logged by id. The prior
    version silently DELETED the least-recently-touched terminal rows (its docstring wrongly said
    "oldest"); on 2026-07-10 it destroyed three completed verdicts, incl. id 1525099586660733028
    ("STOP. The twelfth error is live..."). keep_done stays high (default 100000) so eviction is
    rare, but even at the cap nothing is lost — it is archived.

    OBJ-5 (#495): the write is atomic (temp file + os.replace) and serialized by queue_lock, so a
    concurrent writer can neither see a half-written file nor clobber another's update. When called
    via locked_update the lock is already held (`_locked=True` skips re-acquiring it — flock is not
    reentrant across separate open fds).
    """
    def _write():
        terminal = [i for i in items if i.get("state") in ("done", "error")]
        live = [i for i in items if i.get("state") not in ("done", "error")]
        # sort terminal newest-first; anything beyond keep_done is EVICTED (archived, not deleted)
        terminal.sort(key=lambda i: i.get("last_touched_ts", 0), reverse=True)
        keep = terminal[:keep_done]
        evicted = terminal[keep_done:]
        if evicted:
            # move-not-delete: append to the archive and fsync BEFORE the live file loses them
            arch = _archive_path(path)
            with open(arch, "a") as af:
                for it in evicted:
                    af.write(json.dumps(it) + "\n")
                af.flush()
                os.fsync(af.fileno())
            try:
                with open("/var/log/langston-queue-evictions.log", "a") as lf:
                    lf.write("%s archived %d terminal item(s) to %s: %s\n" % (
                        time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                        len(evicted), arch, [i.get("id") for i in evicted]))
            except Exception:
                pass
        # atomic replace: temp in same dir → fsync → os.replace (never a torn live file)
        tmp = "%s.tmp.%d" % (path, os.getpid())
        with open(tmp, "w") as tf:
            tf.write(json.dumps(live + keep, indent=2))
            tf.flush()
            os.fsync(tf.fileno())
        os.replace(tmp, path)

    if _locked:
        _write()
    else:
        with queue_lock(path):
            _write()


# ---------------- the bridge's in-memory task queue: who goes first (B-LANGSTON-RELIEF OBJ-1) ----------------
# MEASURED 2026-10-16: the bridge's single FIFO queue.Queue held ~117 tasks, ~93% of them system alerts
# (120 "ALERT enqueued" against 9 people's messages since the 07:10Z restart), at ~8-10 min per invoke.
# A message from Kyle or a session waited behind every alert queued before it - about 13 hours.
# Order is now: people's messages (text/voice from Kyle or a session) first, then self-advance
# re-invokes, then system alerts; FIFO within each class. Nothing is dropped and no class is starved
# by a FINITE backlog - alerts still run whenever no person's message is waiting.
PRIORITY_PERSON, PRIORITY_SELF_ADVANCE, PRIORITY_ALERT = 0, 1, 2


def task_priority(task):
    """The class a bridge task belongs to. An alert is identified by the bridge's own is_alert flag
    (set only for the dedicated alerts webhook id); a self-advance re-invoke by its self_advance flag."""
    if task.get("escalated"):        # OBJ-2: an alert the alert lane handed to Langston waits like a person's message
        return PRIORITY_PERSON
    if task.get("is_alert"):
        return PRIORITY_ALERT
    if task.get("self_advance"):
        return PRIORITY_SELF_ADVANCE
    return PRIORITY_PERSON


import heapq as _heapq
import itertools as _itertools
import queue as _queue


class TaskPriorityQueue(_queue.Queue):
    """queue.Queue with the documented subclass hooks (_init/_qsize/_put/_get, as queue.PriorityQueue
    uses) so put/get/qsize/task_done/join and their locking are the standard library's own. The
    sequence number keeps FIFO order inside a class and means tasks (dicts) are never compared."""

    def _init(self, maxsize):
        self.queue = []
        self._seq = _itertools.count()

    def _qsize(self):
        return len(self.queue)

    def _put(self, task):
        _heapq.heappush(self.queue, (task_priority(task), next(self._seq), task))

    def _get(self):
        return _heapq.heappop(self.queue)[2]

    def depth_by_class(self):
        """(people, self_advance, alerts) waiting now - for the worker's liveness line."""
        with self.mutex:
            counts = [0, 0, 0]
            for prio, _seq, _task in self.queue:
                counts[prio] += 1
            return tuple(counts)


# ---------------- two task workers, one lane per batch (B-LANGSTON-TWO-WORKERS, #1248) ----------------
# KD-44 (Kyle 2026-11-05): Langston reviews two pieces of work at once. A batch's rounds must still be
# reviewed in arrival order, so every task carries a LANE KEY and two tasks with the same key never run at
# once. The key fails CLOSED (Langston, Step 1 C-6): a task whose opening names no batch, or more than one,
# goes into ONE shared serial lane - never "no key, so parallel". (Known cost of the Step 9 file-name rule
# below, from Langston's re-derivation 1586839138186043543 over the 1,072 langston_inbound openings from
# 2026-12-20 00:00Z to 2026-12-27 20:05Z, old rule against new: 89 tasks move from the shared lane to their
# batch lane, and 17 move from a lane to the shared lane. 16 of those 17 had opened a lane named for a document
# that no other task used; they now wait in the shared lane. One, 1586430050323136543 ("File:
# /home/langston/inbox/B-NEWS-ALTDATA-LAYER/S124C_COVERAGE_IV.md"), named its own batch only inside a path and
# LOSES its correct lane: lanes are compared by equality, so the shared lane does not exclude
# batch:B-NEWS-ALTDATA-LAYER, and that round can run beside a sibling round of its own batch. That breaks the
# KD-44 arrival-order rule for that batch, not just its wait. A markdown link, [B-GOV](https://.../x), drops the
# same way. Keying a shared task to the batches its paths name would cover it; Langston offered that and it was
# declined (1586822913519263851), so the gap is recorded on #1248. Keeping file and folder names, and links,
# out of the opening avoids it.) An escalated alert keys by the alert
# lane's own precedent key (template, symbol) (Step 2 D-3/AM-3), so two escalations of one template and
# symbol never interleave their markers; different symbols run in different lanes.
SHARED_LANE = "shared"
# A batch id is an exact token: B-<NAME> (first segment starts with a letter, 3+ chars) or P<n>-B<n>[.<x>].
# Case-folded and "_" read as "-" so B_LANGSTON_TWO_WORKERS and b-langston-two-workers are one lane;
# matched whole, so B-LANGSTON-RELIEF never matches B-LANGSTON-RELIEF-2.
_BATCH_ID_RE = re.compile(
    r"(?<![A-Za-z0-9_-])"
    r"((?:[Bb][-_][A-Za-z][A-Za-z0-9]{2,}(?:[-_][A-Za-z0-9]+)*)|(?:[Pp][0-9]+[-_][Bb][0-9]+(?:\.[0-9A-Za-z]+)*))"
    r"(?![A-Za-z0-9_-])")


def normalise_batch_id(raw):
    return raw.upper().replace("_", "-")


def opening_line(text):
    """The OPENING a lane key is read from: the first non-empty line that is not a quote (a line starting
    with '>' quotes someone else's post, so a batch id inside it is theirs, not this task's)."""
    for line in (text or "").splitlines():
        t = line.strip()
        if not t or t.startswith(">"):
            continue
        return t
    return ""


# A FILE OR FOLDER NAME IS NOT A BATCH ID (Step 9, 2026-12-27, Langston 1586822690713509951). Read with "_" as
# "-", `Scope Files/B_X_PRE_AUDIT.md` would name a second batch, B-X-PRE-AUDIT, and push a dispatch for B-X into the
# shared lane behind unrelated work; a path that is the ONLY candidate would open a lane named for a document
# (counts and the one case that loses its lane: the known-cost note above). So a candidate is dropped when
# its whitespace-delimited token holds "/" or "\", or when the candidate is followed in its token by a file
# extension and nothing else (once wrapping punctuation and a trailing ":<line>" or ":<line>-<line>" cite are
# removed); an opening left with no candidate goes to the shared lane as any keyless task does.
# The extension must start with a letter, so a numbered follow-on such as B-GOV.2 keeps its id (the P-form
# suffix in P19-B6.5a is part of the id pattern itself, so it never reaches this check).
_TOKEN_TAIL_PUNCT = ".,;:!?)]}>'\"`*"
_FILE_EXT_RE = re.compile(r"\.[A-Za-z][A-Za-z0-9]{0,7}")
_LINE_CITE_RE = re.compile(r":[0-9]+(?:-[0-9]+)?$")


def _is_path_candidate(line, m):
    """True when match m of _BATCH_ID_RE in line sits in a file or folder name, not a batch id."""
    start = line.rfind(" ", 0, m.start()) + 1
    end = line.find(" ", m.end())
    token = line[start:] if end < 0 else line[start:end]
    if "/" in token or "\\" in token:
        return True
    core = _LINE_CITE_RE.sub("", token.rstrip(_TOKEN_TAIL_PUNCT)).rstrip(_TOKEN_TAIL_PUNCT)
    rest = core[m.end() - start:]
    return bool(rest) and _FILE_EXT_RE.fullmatch(rest) is not None


def batch_ids_in_opening(text):
    line = " ".join(opening_line(text).split())
    return {normalise_batch_id(m.group(1)) for m in _BATCH_ID_RE.finditer(line) if not _is_path_candidate(line, m)}


def lane_key(task, alert_key=None):
    """The lane a bridge task runs in. alert_key is alert_lane.alert_key (injected; this module does not
    import the alert lane). An escalated or alert task keys by its (template, symbol); if that is None it
    keys by its message id. A person's or self-advance task keys by the ONE batch id in its opening, else
    the shared lane."""
    if task.get("escalated") or task.get("is_alert"):
        k = alert_key(task.get("content") or "") if alert_key else None
        if k is not None:
            return "alert:" + repr(tuple(k))
        return "alert-id:" + str(task.get("message_id"))
    ids = batch_ids_in_opening(task.get("content") or "")
    if len(ids) == 1:
        return "batch:" + next(iter(ids))
    return SHARED_LANE


class LaneTaskQueue(TaskPriorityQueue):
    """TaskPriorityQueue with lanes. take() returns the highest-priority (then oldest) task whose lane is not
    running; release() frees the lane. put/qsize/task_done/depth_by_class are inherited unchanged.
    may_take() is consulted under the queue lock before every take - the drain and one-worker flags."""

    def __init__(self, maxsize=0, alert_key=None):
        self._alert_key = alert_key
        super().__init__(maxsize)

    def _init(self, maxsize):
        super()._init(maxsize)
        self.running = {}   # lane -> worker name

    def _put(self, task):
        task.setdefault("_lane", lane_key(task, getattr(self, "_alert_key", None)))
        super()._put(task)
        self.not_empty.notify_all()   # every waiting worker re-scans: a lane may be free for one and not another

    def _eligible_index(self):
        for i in sorted(range(len(self.queue)), key=lambda j: self.queue[j][:2]):
            if self.queue[i][2]["_lane"] not in self.running:
                return i
        return None

    def take(self, worker, timeout, may_take=None, recheck=5.0):
        """Block up to timeout seconds for an eligible task; raise queue.Empty when none came. The wait wakes
        at least every `recheck` seconds so a flag that is cleared is noticed without a new put."""
        deadline = time.monotonic() + timeout
        with self.not_empty:
            while True:
                if may_take is None or may_take(worker):
                    i = self._eligible_index()
                    if i is not None:
                        _prio, _seq, task = self.queue[i]
                        last = self.queue.pop()
                        if i < len(self.queue):
                            self.queue[i] = last
                            _heapq.heapify(self.queue)
                        self.running[task["_lane"]] = worker
                        self.not_full.notify()
                        return task
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise _queue.Empty
                self.not_empty.wait(min(remaining, recheck))

    def release(self, task):
        with self.mutex:
            self.running.pop(task.get("_lane"), None)
            self.not_empty.notify_all()

    def running_lanes(self):
        with self.mutex:
            return dict(self.running)


# ---------------- one-shot recovery of people's messages across a restart (B-LANGSTON-RELIEF OBJ-1) ----------------
# The task queue is in memory, so a restart loses everything waiting. The gateway watchdog's backfill
# was meant to recover missed requests, but the bridge's replay guard (B-COMMS-CHUNK-FIX, 2026-07-22)
# drops every message older than the process, so after a restart NOTHING queued came back.
# An operator who must restart writes ONE UTC timestamp to RECOVER_FLOOR_FILE first; the new process
# then re-reads the channel from that moment and re-feeds people's messages Langston has not started
# (not system alerts - a still-live alert is re-posted by the dispatcher's re-surface). The file is
# consumed once; without it nothing changes.
RECOVER_FLOOR_FILE = "/home/langston/.discord-bridge/recover-since"
RECOVER_MAX_AGE_S = 24 * 3600


def read_recover_floor(path=RECOVER_FLOOR_FILE, now=None):
    """(floor datetime | None, reason). Refuses - returns None with the reason - on a missing,
    unparseable, future or older-than-24h value, so a forgotten file can never replay old traffic."""
    import datetime as _dt
    now = now or _dt.datetime.now(_dt.timezone.utc)
    try:
        raw = open(path, encoding="utf-8").read().strip()
    except FileNotFoundError:
        return None, "absent"
    except OSError as e:
        return None, "unreadable: %s" % e
    try:
        floor = _dt.datetime.strptime(raw, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=_dt.timezone.utc)
    except ValueError:
        return None, "unparseable %r (want YYYY-MM-DDTHH:MM:SSZ)" % raw[:40]
    if floor > now:
        return None, "in the future"
    if (now - floor).total_seconds() > RECOVER_MAX_AGE_S:
        return None, "older than 24 h"
    return floor, "ok"

