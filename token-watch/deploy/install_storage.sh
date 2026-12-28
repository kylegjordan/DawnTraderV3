#!/bin/sh
# token-watch — install B-TOKEN-WATCH-STORAGE from a REVIEWED commit. (P9)  Run as root on staging:
#     sh install_storage.sh <full-40-char-sha>
#
# ⛔ FROM GIT BLOBS, NEVER A WORKING TREE. Every file is read with `git cat-file blob <sha>:<path>` out of the
#    app's clone (fetched first), so what lands is exactly what was reviewed. The worktree is never consulted.
# ⛔ THE SHA MUST BE ON origin/migration/aws-supabase. A commit that was never pushed was never reviewed.
# ⛔ EVERYTHING IS CHECKED BEFORE ANYTHING IS INSTALLED, AND `INSTALLED` IS WRITTEN LAST (Langston, Step 4): a check
#    that fails leaves the live tree untouched and no record claiming success.
#    TWO NAMED EXCEPTIONS (P10 Step 4, Langston 2026-12-02):
#    (1) when INSTALLED.history is absent, hist_seed writes it AHEAD of the cap, PINNED, box-edit, py_compile and
#        import checks. It is a copy of the live INSTALLED -- the state the next run accepts -- so a later refusal
#        leaves the history consistent and nothing the live tree runs changed.
#    (2) `systemd-analyze verify` runs AFTER the files and units are in place (step 3), because it reads the installed
#        unit. A refusal there leaves the new files live and NOT recorded: INSTALLED still names the previous sha, and
#        its message names ONE repair, a sequence, not a choice: restore the files AND the unit files from that sha
#        (both box-edit guards compare the live tree with it, so a bare re-run refuses), then fix the unit and re-run.
#    No other CHECK runs between the first write and the record (tests/test_install_history.py fences this list, and
#    fences that nothing between the seed and step 3 writes the live tree). An I/O failure of step 3 itself (swap_in,
#    daemon-reload) stops the script under set -eu and leaves the same unrecorded state as (2), with the same repair.
# ⛔ THE COLLECTOR FILES THE OPS JOBS LOAD ARE PINNED TOO (Step 4 condition 2, r3): the whole IMPORT CLOSURE, not
#    the direct imports — config.py (the root, the cap and the warn line), tier.py (the one-hour guard), liveness.py
#    (the size check), and store.py and provenance.py, which tier.py and liveness.py load on every run.
#    tests/test_ops_boundary.py computes the closure from the code and FAILS if PINNED below drifts from it.
# ⛔ THE BOX-EDIT GUARD COMPARES EACH LIVE FILE WITH THE *PREVIOUS* REVIEWED INSTALL (amendment 1, P9(1), Langston r2).
#    It used to compare with the NEW blob, which made any install that CHANGES a pinned file refuse itself. Now: the
#    sha in /opt/token-watch/INSTALLED is the last reviewed install, and every live file that existed then must equal
#    its blob AT THAT SHA, ignoring carriage returns — any other difference means it was edited on the box, and the
#    install stops before touching anything. No INSTALLED record, or an unreadable sha, refuses too.
# ★ CORE (amendment 1, P9(4)): collector files an install changes that are NOT in the ops import closure (PINNED must
#   equal that closure exactly — tests/test_ops_boundary.py). follow_up.py is the first. TOOLS: the one-time
#   operator tools this batch runs as tokenwatch. Both get the same CR, compile, guard and record treatment, and the
#   four lists are asserted disjoint.
# ⛔ NOT dt-deploy, AND THIS SCRIPT RESTARTS NOTHING. token-watch is not part of the app. The long-running receiver
#    keeps the code it loaded until it is restarted BY HAND -- and whether that is owed is decided per install from
#    its import closure (receiver.py imports budget, provenance, config, store). ⚠️ At the B-TOKEN-WATCH-FOLLOWUP-MEMORY
#    P12 install it IS owed: store.py and budget.py changed (Langston, P12 Step 4). The older wording here ("byte-
#    identical, imports differ only in CR bytes", A6) was true of the storage batch's install and false of this one.
# Writes /opt/token-watch/INSTALLED: the sha, each file's sha256, the actor and a UTC time. ⚠️ The actor is TWO
#    fields, never one (Langston, Step-4 part 3 C-2, after #1004 — never name a field we cannot prove):
#    `actor_declared` is the constant below, a CLAIM; `actor_transport` is what the box observed (SUDO_USER, else
#    logname, else "unknown"). Every session reaches this box as root, so neither proves which session ran it.
# Appends the same record to /opt/token-watch/INSTALLED.history (append-only, one line per install; Langston, P10):
#    INSTALLED alone kept only the latest install, so an earlier install's time could not be re-derived.
set -eu
SHA=${1:-}
ACTOR_DECLARED=cc-infra
ACTOR_TRANSPORT=${SUDO_USER:-$(logname 2>/dev/null || echo unknown)}
REPO=/home/deploy/dawntrader
DEST=/opt/token-watch
UNITS=/etc/systemd/system
fail() { echo "FAIL $*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || fail "run as root"
echo "$SHA" | grep -Eq '^[0-9a-f]{40}$' || fail "give the full 40-character sha"

g() { runuser -u deploy -- git -C "$REPO" "$@"; }
# ⛔ AN UNCHANGED FILE IS LEFT ALONE; A CHANGED ONE IS SWAPPED IN WHOLE (B-BIRTHCAP-OFF-GUARD P8, Langston's ruling on
#    the B-TOKEN-WATCH-FOLLOWUP-MEMORY rider, Discord 1579327972467282022). A bare `install` over a live file rewrote
#    every file on every run, so a one-minute timer could import a half-written module. swap_in SKIPS only when the
#    live file is byte-identical to the staged one AND already 0644 root:root (C-1: mode and owner are part of the
#    match). It compares with the LIVE file, never the previous blob (C-2): the box-edit guard ignores carriage returns,
#    so a skip keyed on the previous blob would leave CRs live and record a hash of the staged bytes, not of the box.
#    Otherwise it installs to <target>.new BESIDE the target and renames it over the target, so a reader opens the old
#    file or the new one, never a partial one. The stage is under /root and the targets under /opt and /etc, so it
#    never renames from the stage (a rename across filesystems is a copy). A *.new a killed run left is removed before
#    each install, and refused at the start of the next run (C-3). tests/test_birthcap.py §12c drives this function.
swap_in() {   # $1 = the staged file, $2 = the live target
  if [ -f "$2" ] && cmp -s "$1" "$2" && [ "$(stat -c '%a %u %g' "$2")" = "644 0 0" ]; then return 0; fi
  rm -f "$2.new"
  install -o root -g root -m 0644 "$1" "$2.new"
  mv -f "$2.new" "$2"
}
g fetch -q origin migration/aws-supabase
g merge-base --is-ancestor "$SHA" origin/migration/aws-supabase || fail "$SHA is not on origin/migration/aws-supabase"

OPS="ops/alert_mint.py ops/birthcap_mint.py ops/cold_offbox.py ops/feed_watch.py ops/followup_cursor_guard.py ops/store_watch.py ops/unit_failed.py"
PINNED="config.py liveness.py provenance.py store.py tier.py"
# P12 (B-TOKEN-WATCH-FOLLOWUP-MEMORY): the plan row named summary.py + budget.py; promote.py (P2b-2 F-f, streamed
# read) and obs_fold.py (P7, new; summary imports it) are imported by follow_up/summary too, so all five are installed
# together - a follow-up importing a NEW store/summary beside an OLD promote is a mixed tree.
# B-TOKEN-WATCH-BIRTH-CAP: birthcap.py (new) and providers.py (its vendor calls go through the one egress). providers.py
# was last placed by hand on 2026-09-02 and equals its blob at 953ce3af5, so the box-edit guard passes it.
# B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 (KD-271): measured_run.py is the follow-up unit's ExecStart (it runs follow_up.py
# as its child) and measure_stoppost.py its privileged ExecStopPost. Neither imports a token-watch module.
CORE="follow_up.py summary.py budget.py promote.py obs_fold.py providers.py birthcap.py measured_run.py measure_stoppost.py"
# B-TOKEN-WATCH-FOLLOWUP-MEMORY added four of these six tools (its docstrings tell the operator to run them from
# /opt/token-watch/tools)
# (Langston, P11 Step 4 C-1: a documented tool the installer never placed cannot be run as documented)
# P10 memory leg (2026-12-28): trim_last_seen.py is the one-time offline trim, run between follow-up runs.
TOOLS="tools/backfill_consumed_from.py tools/due_census.py tools/census_cold_versions.py tools/drain_closed_journals.py
tools/backlog_census.py tools/move_followup_cursor.py tools/derive_obs_window.py
tools/p10_r3_grade.py tools/trim_last_seen.py tools/export_birthcap_review.py"
UNIT_FILES="token-watch-cold-offbox.service token-watch-cold-offbox.timer token-watch-store-watch.service
token-watch-store-watch.timer token-watch-failed@.service token-watch-tier.service token-watch-receiver.service
token-watch-followup.service token-watch-summary.service token-watch-feed-watch.service token-watch-feed-watch.timer
token-watch-followup.timer token-watch-summary.timer token-watch-tier.timer token-watch-birthcap.service
token-watch-birthcap.timer"
ALL="$OPS $PINNED $CORE $TOOLS"
# the four lists are disjoint: a file in two would be installed, guarded and recorded twice
DUP=$(printf '%s\n' $ALL | sort | uniq -d)
[ -z "$DUP" ] || fail "a file is in two of OPS/PINNED/CORE/TOOLS: $DUP"
CR=$(printf '\r')

stage=$(mktemp -d /root/tw-install.XXXXXX)
trap 'rm -rf "$stage"' EXIT
mkdir -p "$stage/ops" "$stage/tools" "$stage/units" "$stage/prev"

# ── 1. stage every file from its blob ───────────────────────────────────────
for f in $ALL; do g cat-file blob "$SHA:token-watch/$f" > "$stage/$f"; done
for u in $UNIT_FILES; do g cat-file blob "$SHA:token-watch/systemd/$u" > "$stage/units/$u"; done

# ── 2. check everything before touching the live tree ───────────────────────
# P8 C-3: a *.new under the live tree is a swap that never finished -- a run killed between swap_in's install and its
#    rename. The rename is swap_in's last step, so its target still holds what it held before.
STALE=$(find "$DEST" -maxdepth 2 -name '*.new' && find "$UNITS" -maxdepth 1 -name 'token-watch-*.new') \
  || fail "cannot search $DEST and $UNITS for an unfinished swap"
[ -z "$STALE" ] || fail "an unfinished swap is on the box ($(echo $STALE)): a run was killed mid-install. Each target still holds what it held before, so remove the .new files and re-run; the box-edit guard then names any file that run did replace"
for f in $ALL; do grep -q "$CR" "$stage/$f" && fail "the blob for $f carries a carriage return"; done
for u in $UNIT_FILES; do grep -q "$CR" "$stage/units/$u" && fail "the blob for $u carries a carriage return"; done
[ -f "$DEST/INSTALLED" ] || fail "$DEST/INSTALLED is missing: no previous reviewed install to compare the box with"
PREV=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["sha"])' "$DEST/INSTALLED") \
  || fail "cannot read the previous sha from $DEST/INSTALLED"
echo "$PREV" | grep -Eq '^[0-9a-f]{40}$' || fail "the previous sha in $DEST/INSTALLED is not a full sha: $PREV"
g merge-base --is-ancestor "$PREV" origin/migration/aws-supabase || fail "previous sha $PREV is not on the branch"
# ⛔ EVERY INSTALL KEEPS ITS RECORD (Langston, B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, 2026-12-01). INSTALLED is replaced on
#    every run, so the previous install's time and actor were destroyed: when r3 landed, the only proof of WHEN r2 had
#    landed was gone, and a claim resting on it could only be ruled on reported fact. INSTALLED.history is append-only,
#    one line per install, each line byte-identical to the INSTALLED that run wrote. The first run after this change
#    seeds it with the record it is about to replace (the earlier records were never kept and cannot be recovered).
#    Before anything is touched the whole history is checked against the live INSTALLED (hist_check, C-1/C-2 below);
#    any mismatch means one was written without the other, or either was edited on the box, and the install refuses.
HIST="$DEST/INSTALLED.history"
hist_check() {
  # C-1 and C-2 (Langston, P10 review of 0aadbc9ba, 2026-12-01). The live record must be exactly one line ending in a
  # newline, or the seed below writes two records on one line and every later install refuses. The whole history is
  # checked, not its tail: every line is one record with a full sha, and each line's previous_sha is the sha on the
  # line before it, so a removed, reordered or edited interior line refuses even when the last line still matches.
  # C-3 (Langston, Step 4 at 1d9740cac): the chain alone does not anchor its head, so a history cut from the FRONT
  # would pass. Line 1 can only be the seed, and the seed is the record from before this history, which never carries
  # "history_kept":true; a first line that carries it means the oldest records were removed. There is no trim verb:
  # cutting the history is refused until one is written. The tail check below anchors the other end. A missing
  # history file is a seed only when the live record predates it; a record carrying "history_kept":true says its
  # install wrote the file, so its absence means it was removed on the box. Python prints the reason on stderr.
  python3 - "$DEST/INSTALLED" "$HIST" <<'PY' || fail "the install history check refused (reason above): nothing was installed"
import json, os, re, sys
rec_path, hist_path = sys.argv[1], sys.argv[2]
FULL = re.compile(r"[0-9a-f]{40}")
NL = bytes([10])
def parse(raw, where):
    try:
        obj = json.loads(raw)
    except ValueError as exc:
        sys.exit("%s is not one JSON record: %s" % (where, exc))
    if not isinstance(obj, dict) or not FULL.fullmatch(str(obj.get("sha", ""))):
        sys.exit("%s has no full sha" % where)
    return obj
live = open(rec_path, "rb").read()
if not live.endswith(NL) or live.count(NL) != 1:
    sys.exit("%s is not exactly one line ending in a newline (%d newlines, last byte %r): seeding the history from it "
             "would break the history" % (rec_path, live.count(NL), live[-1:]))
cur = parse(live, rec_path)
if not os.path.exists(hist_path):
    if cur.get("history_kept") is True:
        sys.exit("%s is missing, but the live record says the install that wrote it also wrote the history: it was "
                 "removed on the box" % hist_path)
    sys.exit(0)
data = open(hist_path, "rb").read()
if not data.endswith(NL):
    sys.exit("%s does not end in a newline -- a short write. Repair: remove the bytes after its last newline; then, "
             "if its last line differs from the live %s, add that line from the live record. If no complete line is "
             "left (only a short seed leaves that, while the live record predates the history), remove the file and "
             "the next run seeds it" % (hist_path, rec_path))
lines = data[:-1].split(NL)
prev = None
for n, line in enumerate(lines, 1):
    obj = parse(line, "%s line %d" % (hist_path, n))
    if n == 1 and obj.get("history_kept") is True:
        sys.exit("%s line 1 carries history_kept, so it is not the seed: the oldest records were removed or reordered"
                 % hist_path)
    if prev is not None and obj.get("previous_sha") != prev:
        sys.exit("%s line %d names previous_sha %s but line %d is sha %s: a record is missing, reordered or edited"
                 % (hist_path, n, obj.get("previous_sha"), n - 1, prev))
    prev = obj["sha"]
if lines[-1] + NL != live:
    sys.exit("%s does not end with the live %s record: an install wrote one without the other, or either was edited "
             "on the box -- stop and look" % (hist_path, rec_path))
PY
}
# The seed runs BEFORE anything is installed (Langston, P10 Step 4 note 1, 2026-12-02), from the live record at that
# moment, so every later failure leaves a history whose last line still equals the live INSTALLED. Seeding after the
# replace was the one unrecoverable branch: the line it needed was a staged copy the EXIT trap deletes.
hist_seed() {
  if [ ! -f "$HIST" ]; then
    { cat "$DEST/INSTALLED" > "$HIST" && chmod 0644 "$HIST"; } \
      || fail "$HIST could not be seeded from $DEST/INSTALLED: nothing was installed (a partial $HIST left behind is not the seed -- the live record predates the history, so remove it and re-run)"
  fi
}
hist_append() {   # $1 = the record this run wrote, appended right after the replace
  cat "$1" >> "$HIST" \
    || fail "INSTALLED names $SHA but $HIST was not appended: the next run refuses until that line is added from $DEST/INSTALLED (if the last line of $HIST is incomplete, a short write, remove those partial bytes first)"
}
hist_check
hist_seed
# ⛔ A RESOURCE CAP MAY NOT BE INSTALLED AHEAD OF THE CODE IT WAS MEASURED ON (Langston, B-TOKEN-WATCH-FOLLOWUP-MEMORY
#    P3 Step 4 C-4): a unit whose MemoryMax= line is NEW or CHANGED against the previous install must run a script
#    this install also places, or the cap lands on whatever old file is on the box (the 2026-09-02 summary.py,
#    measured nowhere). An unchanged cap on a script this installer never places (the receiver's) is not touched.
# Langston's P12 rider, folded early: EVERY ExecStart* line (a oneshot may carry several), EVERY /opt/token-watch
# script on them (an argument must not shadow the executable), and an INDENTED MemoryMax= (systemd honours it).
# B-TOKEN-WATCH-BIRTH-CAP (Langston §13 (ii), 2026-11-16): TasksMax= is a measured, load-bearing cap too (the birthcap
# mint aborted at 32, rc 134), so the same rule covers it: a NEW or CHANGED TasksMax= needs its script in this install.
# B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 (Langston F-5, KD-271 install review): TimeoutStartSec= too. A run-length bound
# derived from a measured population of runs is the same class of load-bearing cap as the two above.
for u in $UNIT_FILES; do
  for key in MemoryMax TasksMax TimeoutStartSec; do
  new_cap=$(grep -E "^[[:space:]]*$key=" "$stage/units/$u" | tr -d ' \t' || true)
  [ -n "$new_cap" ] || continue
  old_cap=""                                          # a unit new at this sha had no cap before
  if g cat-file -e "$PREV:token-watch/systemd/$u"; then
    old_cap=$(g cat-file blob "$PREV:token-watch/systemd/$u" | grep -E "^[[:space:]]*$key=" | tr -d ' \t' || true)
  fi
  [ "$new_cap" = "$old_cap" ] && continue
  scripts=$(grep -E '^[[:space:]]*ExecStart[A-Za-z]*=' "$stage/units/$u" | grep -oE '/opt/token-watch/[^ ]+\.py' | sed 's#^/opt/token-watch/##' || true)
  [ -n "$scripts" ] || fail "$u gains or changes $key= but no ExecStart line names an /opt/token-watch script"
  for script in $scripts; do
    printf '%s\n' $ALL | grep -qx "$script" || fail "$u gains or changes $key= (\"$new_cap\") but $script is not installed by this run (not in OPS/PINNED/CORE/TOOLS): a cap may not land ahead of the code it was measured on"
  done
  done
done
for f in $PINNED; do [ -f "$DEST/$f" ] || fail "$DEST/$f is missing: this is not the install it expects"; done
for f in $ALL; do
  [ -f "$DEST/$f" ] || continue                       # new in this install (e.g. ops/feed_watch.py): nothing to guard
  prev="$stage/prev/$(echo "$f" | tr / _)"
  g cat-file blob "$PREV:token-watch/$f" > "$prev" 2>"$stage/prev.err" \
    || fail "$DEST/$f is live but has no blob at the previous install $PREV ($(cat "$stage/prev.err")) — stop and look"
  tr -d '\r' < "$DEST/$f" | cmp -s - "$prev" \
    || fail "$DEST/$f differs from its blob at the previous install $PREV by more than carriage returns — it was edited on the box, OR an earlier install copied files and then failed before writing INSTALLED (its 'NOT recorded' FAIL line says so) — stop and look"
done
# ⛔ THE SAME BOX-EDIT GUARD FOR THE UNIT FILES (Langston, P12 Step 4 CHANGES-4): units used to be installed over
#    whatever was on the box and hashed only afterwards. P12 is the first install to bring timers under the
#    installer (hand-placed until now), so every live unit file must equal its blob at the previous install, ignoring
#    carriage returns -- and a live unit with NO blob at that sha was never reviewed, which refuses too.
for u in $UNIT_FILES; do
  [ -f "$UNITS/$u" ] || continue                      # new on this box: nothing to guard
  prevu="$stage/prev/unit_$u"
  g cat-file blob "$PREV:token-watch/systemd/$u" > "$prevu" 2>"$stage/prev.err" \
    || fail "$UNITS/$u is live but has no blob at the previous install $PREV ($(cat "$stage/prev.err")) — stop and look"
  tr -d '\r' < "$UNITS/$u" | cmp -s - "$prevu" \
    || fail "$UNITS/$u differs from its blob at the previous install $PREV by more than carriage returns — it was edited on the box — stop and look"
done
# ALL, not OPS+CORE+TOOLS (Langston C-1): the guard rewrite makes a CHANGED pinned file installable, so a syntax
# error in store.py must stop here, not install clean and surface as every timer failing at import.
for f in $ALL; do python3 -m py_compile "$stage/$f" || fail "$f does not compile"; done
# ⛔ py_compile RUNS NO MODULE-LEVEL ASSERT (Langston, LIQ-SHED-HOTFIX C-3), and config.py's whole defence is import-time
#    asserts on the credit split. A bad split would install clean and darken births at the next unit start. Import it,
#    and the modules that check it at import, against the staged tree, under a throwaway root.
# B-BIRTHCAP-OFF-GUARD (Langston's #1269 rider 2): ops/birthcap_mint.py too — the birth cap unit's ExecStartPost runs it
#    as root after every tick, so a mint that cannot import fails every tick's unit and carries no page. ops/ goes first
#    on the path for its sibling alert_mint. This check runs from the tree root, so the root is on the path whatever the
#    mint does — it covers the module-level asserts, NOT the way the unit runs the mint (the second check below does).
( cd "$stage" && TOKEN_WATCH_ROOT="$stage/importcheck" python3 -c "import sys; sys.path.insert(0, 'ops'); import config, budget, liveness, birthcap, birthcap_mint" ) \
  || fail "the staged tree does not import (a module-level assert in config/budget/liveness/birthcap, or ops/birthcap_mint, failed)"
# ...and once more standing where the unit stands (Langston, gate C 1579374071857291368). systemd runs the mint as a SCRIPT,
#    so sys.path[0] is ops/ alone and the tree root (config, store) comes only from the mint's own sys.path.insert; the
#    unit's WorkingDirectory adds nothing. python3 -c run from ops/ puts exactly ops/ first, so it fails if that line goes.
( cd "$stage/ops" && env -u PYTHONPATH TOKEN_WATCH_ROOT="$stage/importcheck" python3 -c "import birthcap_mint" ) \
  || fail "ops/birthcap_mint.py does not import the way its unit runs it (from ops/, tree root not on the path)"
# B-TOKEN-WATCH-FOLLOWUP-MEMORY P10: ops/followup_cursor_guard.py, the follow-up unit's second ExecStopPost, is run the
#    same way (a script from ops/, alert_mint a sibling), so it is checked the same way.
( cd -- "$stage/ops" && env -u PYTHONPATH TOKEN_WATCH_ROOT="$stage/importcheck" python3 -c "import followup_cursor_guard" ) \
  || fail "ops/followup_cursor_guard.py does not import the way its unit runs it (from ops/, tree root not on the path)"
# ── 3. install ──────────────────────────────────────────────────────────────
install -d -o root -g root -m 0755 "$DEST/ops" "$DEST/tools"
for f in $ALL; do swap_in "$stage/$f" "$DEST/$f"; done
for u in $UNIT_FILES; do swap_in "$stage/units/$u" "$UNITS/$u"; done
systemctl daemon-reload
for u in token-watch-cold-offbox.service token-watch-store-watch.service token-watch-feed-watch.service token-watch-followup.service token-watch-summary.service token-watch-birthcap.service; do   # a template cannot be verified bare
  systemd-analyze verify "$UNITS/$u" || fail "systemd-analyze rejects $u — files are in place but NOT recorded: INSTALLED still names $PREV, so the next run's guards will report every changed file and unit file as edited on the box. Restore the files AND the unit files from $PREV, then fix the unit and re-run this sha"
done
# ── 4. the record, last ─────────────────────────────────────────────────────
record="{\"sha\":\"$SHA\",\"previous_sha\":\"$PREV\",\"history_kept\":true,\"actor_declared\":\"$ACTOR_DECLARED\",\"actor_transport\":\"$ACTOR_TRANSPORT\",\"installed_at\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",\"files\":{"
sep=""
for f in $ALL; do record="$record$sep\"$f\":\"$(sha256sum "$DEST/$f" | cut -d' ' -f1)\""; sep=","; done
for u in $UNIT_FILES; do record="$record$sep\"systemd/$u\":\"$(sha256sum "$UNITS/$u" | cut -d' ' -f1)\""; done
echo "$record}}" > "$stage/INSTALLED"
swap_in "$stage/INSTALLED" "$DEST/INSTALLED"
hist_append "$stage/INSTALLED"
echo "INSTALLED $SHA (declared $ACTOR_DECLARED, via $ACTOR_TRANSPORT). Timers are NOT enabled by this script: enable them after the first runs by hand"
echo "(pre-audit P10):  systemctl enable --now token-watch-cold-offbox.timer token-watch-store-watch.timer"
echo "Feed watch (amendment 1): drill the mint step (A7) and resolve the drill row FIRST, then:"
echo "  systemctl enable --now token-watch-feed-watch.timer"
cat "$DEST/INSTALLED"
