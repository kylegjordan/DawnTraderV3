#!/usr/bin/env bash
# ═════════════════════════════════════════════════════════════════════════════
# dt-deploy — THE sanctioned staging deploy path (B-DEPLOY-LOCK, #649, #140)
# ═════════════════════════════════════════════════════════════════════════════
# Scope: B_DEPLOY_LOCK_SCOPE.md rev 4 (Langston Step-1 APPROVED)
# Pre-audit: B_DEPLOY_LOCK_PRE_AUDIT.md (Step-2 APPROVED)
#
# Usage:  dt-deploy <full-40-char-sha> --by <session> [--in-window <batch,...>] [--pre-restart '<npm script>']
#                   [--allow-unmatched <migration.sql> ... --reason '<text>']
#
# MIGRATION CHECK (B-ROLLBACK-EPOCH-FORWARD P6, #1045): a deploy to an OLDER sha leaves every migration the live
# database has applied in place, with code that does not expect it. Before the tree is touched, the TARGET sha's
# drizzle/migrations/MANIFEST.txt is compared with the live _migrations table (read through dt-sql as dt_reader).
# An applied migration missing from the target manifest - and not on the checked-in orphan list - REFUSES (exit 7),
# naming each one and its rollback file. --allow-unmatched <name> (repeatable, no wildcard) with ONE --reason lets
# a named migration through and is recorded in the deploy record; a migration that moved a calibration epoch (named
# in calibration_epoch_boundaries.migration_file) can NEVER be overridden - its rollback file must run. A read that
# produced no answer REFUSES with exit 8 and per-cause text; only dt-sql BUSY (5) is retried. A dt-sql LOCK therefore
# blocks EVERY deploy until someone runs 'dt-sql --unlock --by <actor>' after finding why it locked - fail-closed,
# deliberately.
#
# --in-window (B-DEPLOY-WINDOW-GUARD, #1249): other batches run pre-registered OBSERVATION WINDOWS on staging, and a
# deploy restarts the app inside them. The register 1-system-manual/DEPLOY_WINDOWS.jsonl is read AT THE BRANCH HEAD
# (never the worktree, which still holds the PREVIOUSLY deployed sha here - Langston C-1), parsed by the installed
# dt-obs-windows, and a deploy that would land in an OPEN window that must be named (every undeclared window, and a
# declared one with a name that resolves to nothing) is REFUSED (exit 5) unless --in-window names every such window. A missing or unusable register REFUSES (exit 4) - fail-closed; a register fix is a branch commit and
# needs no deploy. Before the tree is touched, a deploy that lands in ANY window (open or stale, named or not) appends
# a NOTICE line (fail-closed, exit 6) which a Helsinki watcher turns into a wake for every owner, and raises one
# alert per window (best-effort: a failed mint is written into the notice and the record as notice-only).
#
# DECLARED WINDOWS (B-DEPLOY-WINDOW-DEPENDENCIES, #1249): a window that declares `restarts` and `code` is DECIDED by
# dt-obs-windows instead of needing a name. This script hands it the changed set's three possible starting points -
# the build the app says it is serving (liveness buildSha), the last deploy record's sha= and the worktree HEAD - and
# the target. A declared window whose protection is in force and is touched REFUSES (exit 9); naming does not pass it.
# Only --r8 '<reason>' --r8-ref <PM Discord message id> does (R8: a live break, money or data at risk, or security,
# by way of PM), and both are written into the notice, the in-window alert and the record. A parser that refuses the
# CALL (exit 2: an older or newer dt-obs-windows than this script) REFUSES here as exit 1. Every window's decision
# (undeclared | named | clear | refused:... | r8 | stale) is printed, noticed and recorded.
#
# --by (#656, Kyle-directed hotfix): every session reaches this box as the SAME
# unix identity (root -> su deploy), so the observed identity cannot attribute
# a deploy to a session. The flag is REQUIRED — refuse-not-guess, the
# CREW_SESSION precedent — and is recorded as deployed_by_claimed (a CLAIM,
# per #447: never dressed as proven; the observed identity stays alongside it
# as deployed_via).
#
# Chain (OBJ-1): lock → fetch → sha-on-branch check → DIRTY-WORKTREE FAIL-LOUD
#   → reset to the NAMED sha → conditional npm ci (lockfile diff, BEFORE build)
#   → build (writes dist/BUILD_SHA) → db:migrate → optional --pre-restart
#   → pm2 restart → POST-CONDITIONS asserted at the objects → record written
#   ONLY after assertions pass.
#   B-DEPLOY-WINDOW-GUARD inserts two steps: the REGISTER CHECK right after the sha-on-branch check, and the
#   NOTICE + in-window ALERT right after the dirty-worktree check, immediately before the reset (Langston C-13:
#   a dirty-tree refusal must never wake anyone for a deploy that was never going to start).
#   B-ROLLBACK-EPOCH-FORWARD P6 inserts the MIGRATION CHECK right after the dirty-worktree check, before the NOTICE
#   and the reset (pre-audit P6: the insertion point is load-bearing - see the block).
#
# The lock (OBJ-2/3/4): /home/deploy/dawntrader-deploy.lock — OUTSIDE the repo
# so no reset can touch the lock protecting it. mkdir is the atomic primitive.
# A second invocation is REFUSED (never queued) naming holder+sha+since. A
# stale lock is broken ONLY via the #540 tier-3 protocol, stated in the
# refusal text — never automatically.
#
# What this deliberately does NOT do:
#   - push anything (staging is TERMINAL — §7.1; this script contains no push
#     and never will)
#   - pm2 save (#652 — homed to P19-B12, NOT absorbed here; renumbered from a colliding #650)
#   - break its own stale lock
# ═════════════════════════════════════════════════════════════════════════════
set -euo pipefail

# ── CONSTANTS (B-DEPLOY-WINDOW-GUARD P12 (iii): scripts/test-dt-deploy-windows.py swaps ONLY this block, on the INSTALLED bytes) ──
APP_DIR="/home/deploy/dawntrader"
LOCK_DIR="/home/deploy/dawntrader-deploy.lock"
RECORD="/home/deploy/dawntrader-deploy.record"
BRANCH="origin/migration/aws-supabase"
REGISTER_PATH="1-system-manual/DEPLOY_WINDOWS.jsonl"
# NOT named dt-deploy-*: server/db-pool-alerts.ts:378 reads any process carrying that substring as a live deploy.
OBS_WINDOWS="/usr/local/bin/dt-obs-windows"
NOTICE="/home/deploy/dawntrader-deploy.notice"
# C-21: the in-window alert mint gives up after this; -k kills a child that ignores SIGTERM (Langston, gate A).
MINT_TIMEOUT_S="60"
# B-ROLLBACK-EPOCH-FORWARD P6: the migration check's read path, orphan list (read at the BRANCH HEAD, so a backward
# target that predates the file still has one) and the pause between dt-sql BUSY retries.
DT_SQL="/usr/local/bin/dt-sql"
ORPHAN_LIST_PATH="scripts/dt-deploy-allowed-orphans.txt"
DT_SQL_BUSY_WAIT_S="5"
# B-DEPLOY-WINDOW-DEPENDENCIES: moved INTO this block so the sandbox can point the pre-reset read at a file:// fixture.
LIVENESS_URL="http://localhost:5000/api/health/liveness"
# ── END CONSTANTS ──

SHA="${1:-}"
PRE_RESTART=""
BY=""
IN_WINDOW_ARG=""
ALLOW_UNMATCHED=()
REASON=""
REASON_SET=""
R8_REASON=""
R8_SET=""
R8_REF=""
USAGE="Usage: dt-deploy <full-40-char-sha> --by <cc-a|cc-b|cc-c|cc-infra|codex-a|codex-b|codex-c|codex-infra|kyle|langston|coltrane> [--in-window <batch,...>] [--pre-restart '<npm script>'] [--allow-unmatched <migration.sql> ... --reason '<text>'] [--r8 '<reason>' --r8-ref <PM Discord message id>]"
shift $(( $# > 0 ? 1 : 0 ))
while [ $# -gt 0 ]; do
  case "$1" in
    # Step-4 (#656 review): a value matching -* is a swallowed FLAG, not a value
    # (an unset $SESSION in the documented full form collapses to exactly that —
    # the deploy would proceed with --pre-restart silently skipped); a repeat is
    # two claims with one silently discarded (refuse-not-guess, both arms).
    --by)          [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --by needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --by value looks like a flag (${#2} chars, not echoed; an unset variable in a scripted call collapses to this). $USAGE" >&2; exit 1 ;; esac
                   [ -z "$BY" ] || { echo "dt-deploy: REFUSED — duplicate --by (${#BY} then ${#2} chars, neither echoed): two claims, refusing to pick one." >&2; exit 1; }
                   BY="$2"; shift 2 ;;
    --pre-restart) [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --pre-restart needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --pre-restart value looks like a flag (${#2} chars, not echoed). $USAGE" >&2; exit 1 ;; esac
                   [ -z "$PRE_RESTART" ] || { echo "dt-deploy: REFUSED — duplicate --pre-restart." >&2; exit 1; }
                   PRE_RESTART="$2"; shift 2 ;;
    --in-window)   [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --in-window needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --in-window value looks like a flag (${#2} chars, not echoed). $USAGE" >&2; exit 1 ;; esac
                   [ -z "$IN_WINDOW_ARG" ] || { echo "dt-deploy: REFUSED — duplicate --in-window." >&2; exit 1; }
                   IN_WINDOW_ARG="$2"; shift 2 ;;
    # B-ROLLBACK-EPOCH-FORWARD P6: repeatable, one exact migration file name each, never a pattern. No value is echoed.
    --allow-unmatched)
                   [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --allow-unmatched needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --allow-unmatched value looks like a flag (${#2} chars, not echoed). $USAGE" >&2; exit 1 ;; esac
                   [[ "$2" =~ ^[0-9A-Za-z._-]+\.sql$ ]] || { echo "dt-deploy: REFUSED — --allow-unmatched takes ONE exact migration file name ending .sql (letters, digits, '.', '_', '-'; no wildcard); got ${#2} chars, not echoed." >&2; exit 1; }
                   for _A in "${ALLOW_UNMATCHED[@]}"; do [ "$_A" != "$2" ] || { echo "dt-deploy: REFUSED — the same --allow-unmatched name is given twice." >&2; exit 1; }; done
                   ALLOW_UNMATCHED+=("$2"); shift 2 ;;
    --reason)      [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --reason needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --reason value looks like a flag (${#2} chars, not echoed). $USAGE" >&2; exit 1 ;; esac
                   [ -z "$REASON_SET" ] || { echo "dt-deploy: REFUSED — duplicate --reason." >&2; exit 1; }
                   REASON="$2"; REASON_SET=1; shift 2 ;;
    # B-DEPLOY-ACTOR-ALLOWLIST P2: the '=' form of a KNOWN flag fell to the
    # catch-all below, which echoed the WHOLE RAW TOKEN — the fourth echo site,
    # found at Step 2 and absent from the original three. Named here so the
    # message stays useful without carrying a user value: ${1%%=*} is the flag
    # name only, everything from the first '=' stripped.
    # B-DEPLOY-WINDOW-DEPENDENCIES: R8 passes a declared hold. Neither value is echoed (#987); both are checked below.
    --r8)          [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --r8 needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --r8 value looks like a flag (${#2} chars, not echoed). $USAGE" >&2; exit 1 ;; esac
                   [ -z "$R8_SET" ] || { echo "dt-deploy: REFUSED — duplicate --r8." >&2; exit 1; }
                   R8_REASON="$2"; R8_SET=1; shift 2 ;;
    --r8-ref)      [ $# -ge 2 ] || { echo "dt-deploy: REFUSED — --r8-ref needs a value. $USAGE" >&2; exit 1; }
                   case "$2" in -*) echo "dt-deploy: REFUSED — --r8-ref value looks like a flag (${#2} chars, not echoed). $USAGE" >&2; exit 1 ;; esac
                   [ -z "$R8_REF" ] || { echo "dt-deploy: REFUSED — duplicate --r8-ref." >&2; exit 1; }
                   R8_REF="$2"; shift 2 ;;
    --by=*|--pre-restart=*|--in-window=*|--allow-unmatched=*|--reason=*|--r8=*|--r8-ref=*)
                   echo "dt-deploy: REFUSED — ${1%%=*} takes a SPACE-separated value, not '='. $USAGE" >&2; exit 1 ;;
    *)             echo "dt-deploy: REFUSED — unrecognised argument (${#1} chars, not echoed). $USAGE" >&2; exit 1 ;;
  esac
done

fail() { echo "dt-deploy: REFUSED — $*" >&2; exit 1; }
# Step-8 (Langston): a no-op migrate is structurally unverifiable from outside —
# so the tool TIMESTAMPS its own chain, making every run its own transcript.
say() { echo "[$(date -u +%FT%T.%3NZ)] dt-deploy: $*"; }

# ── argument: a NAMED full sha, nothing else (OBJ-1; #621's lesson) ──────────
[ -n "$SHA" ] || fail "no sha given. $USAGE"
echo "$SHA" | grep -qE '^[0-9a-f]{40}$' || fail "'$SHA' is not a full 40-char sha. Deploys name their exact commit — no branches, no short forms, no HEAD."

# ── --by is REQUIRED (#656) and now CANONICAL (B-DEPLOY-ACTOR-ALLOWLIST) ─────
# Refuse-not-guess: an unattributed deploy defeats the record's bypass check.
#
# WHAT CHANGED AND WHY IT IS AN EXTENSION, NOT A BUG FIX. The original check was
# CHARSET-ONLY and its comment said why: keep the record's key=value line
# parseable. It did that correctly and never claimed to check identity. Since
# then #987 built ONE canonical actor table for the alert side, so the deploy
# side can stop being free text without minting a second list.
#
# THE SET IS DERIVED, NOT HAND-LISTED. ALERT_ACTORS tags every entry
# roster|machine|human. The DEPLOY set is the NON-MACHINE entries — 4 roster +
# 2 human = the six below — because governance-checker, its heartbeat and the
# soak verifier ACK ALERTS and have never deployed anything. Hand-listing six
# would be right today and silently wrong the first time a machine actor is
# added; server/tests/unit/dt-deploy-actor-parity.test.ts asserts the derivation.
#
# PARSEABILITY IS PRESERVED, AND IT MOVED FROM A REGEX TO A PROPERTY OF THE
# TABLE (that test asserts it): every canonical value is [A-Za-z0-9_-]+, so no
# space, no newline and no '=' can reach the record line. The three matter for
# three different reasons — '=' because the reader splits on it, space because
# of the note four lines below, and NEWLINE because $BY is interpolated into a
# heredoc at the record write: a newline would append a whole extra
# field=value LINE that the reader's '^sha=' grep would then match. That is
# record FORGERY, not a mangled name, and it is why the gate is not optional.
# The old {2,24} length bound was a PROXY for this and is not part of it.
#
# The observed deployed_via line DOES carry spaces — the record is read by
# splitting each line at its '=' , never sourced (Step-4 #656: stated, not
# implied; the one by-name reader uses `cut -d= -f2`).
#
# NORMALISE IS TOTAL: canonical value, or refuse. There is deliberately NO
# pass-through arm for input that "already looks canonical" — that arm is the
# only way a raw string could reach the record (Langston, Step-1). An unknown
# key, '@', '*' and a newline-bearing key all yield the empty string under
# ${A[$k]:-} — verified on this box, bash 5.2.21, not assumed from the manual.
declare -A DEPLOY_ACTORS=(
  # the deploy-set canonical values, mapping to themselves (ELEVEN since B-CODEX-FAILOVER: 4 roster + 4 codex + 3 human;
  # do not trust this count - server/tests/unit/dt-deploy-actor-parity.test.ts derives the set and is the check)
  [cc-a]=cc-a  [cc-b]=cc-b  [cc-c]=cc-c  [cc-infra]=cc-infra
  [kyle]=kyle  [langston]=langston
  # B-CODEX-FAILOVER (#1192): the Codex failover crew + Coltrane, under their OWN names
  [codex-a]=codex-a  [codex-b]=codex-b  [codex-c]=codex-c  [codex-infra]=codex-infra  [coltrane]=coltrane
  # the aliases - every target is inside the canonical set; none collides with a canonical value; none points at a
  # machine actor (the parity test asserts all three). The original seven:
  [cc-a-old-claude]=cc-a
  [cc-analyst]=cc-c
  [cc-c-analyst]=cc-c
  [infra-claude]=cc-infra
  ["langston (reviewer)"]=langston
  [langston-reviewer]=langston
  [kyle-direct]=kyle
  # B-CODEX-FAILOVER: each Codex name in either word order
  ["old codex"]=codex-a
  ["codex old"]=codex-a
  [old-codex]=codex-a
  [codex-old]=codex-a
  ["new codex"]=codex-b
  ["codex new"]=codex-b
  [new-codex]=codex-b
  [codex-new]=codex-b
  ["analyst codex"]=codex-c
  ["codex analyst"]=codex-c
  [analyst-codex]=codex-c
  [codex-analyst]=codex-c
  ["infra codex"]=codex-infra
  ["codex infra"]=codex-infra
  [infra-codex]=codex-infra
)
DEPLOY_ACTOR_LIST="cc-a | cc-b | cc-c | cc-infra | codex-a | codex-b | codex-c | codex-infra | kyle | langston | coltrane"

[ -n "$BY" ] || fail "no --by given. Every deploy names its session — the observed unix identity is the same for all of them, so without the claim the record cannot attribute this deploy. $USAGE"
# trim + lowercase, then EXACT lookup. Never a prefix, never a regex (#987 L3).
BY_KEY=$(printf '%s' "$BY" | tr '[:upper:]' '[:lower:]' | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')
BY_CANON="${DEPLOY_ACTORS[$BY_KEY]:-}"
# The refusal NEVER echoes the rejected value (#987): the caller typed it, and an
# echoed value is itself a path to a record surface. Length + the set is enough.
# Step-4 CONDITION 3 (Langston): this principle now holds for EVERY refusal in
# this script, not just --by. It previously read as a general statement 78 lines
# below a live counterexample at :59, which echoed a raw --pre-restart value —
# fix-follows-pointer: the fix reached the four sites Step 2 named and missed the
# fifth, two lines away in the same `case`. :59 is de-echoed and the parity test
# now asserts all five, so the prose and the code agree.
[ -n "$BY_CANON" ] || fail "--by refused (${#BY} chars, not echoed). Accepted: $DEPLOY_ACTOR_LIST."
# The CANONICAL value is what gets recorded — at the lock holder and at the
# record — never the raw input. NOTE: 'kyle-direct', which this script itself
# advertised until now, therefore lands in the record as 'kyle'.
BY="$BY_CANON"

# ── B-ROLLBACK-EPOCH-FORWARD P6: an override needs its reason, and a reason needs an override ────────────────────
# The reason is written into the record and a journal line, both read by splitting at '=' and at line ends, so it
# may hold neither; it must be printable text, 10-300 characters. Never echoed.
if [ ${#ALLOW_UNMATCHED[@]} -gt 0 ] && [ -z "$REASON_SET" ]; then fail "--allow-unmatched needs --reason '<text>': an override with no stated reason is not recorded. $USAGE"; fi
if [ -n "$REASON_SET" ] && [ ${#ALLOW_UNMATCHED[@]} -eq 0 ]; then fail "--reason is given without --allow-unmatched: there is nothing for it to explain. $USAGE"; fi
if [ -n "$REASON_SET" ]; then
  { [ ${#REASON} -ge 10 ] && [ ${#REASON} -le 300 ]; } || fail "--reason must be 10 to 300 characters (got ${#REASON}, not echoed)."
  case "$REASON" in *=*|*$'\n'*|*$'\r'*) fail "--reason may not contain '=' or a line break (${#REASON} chars, not echoed): the record and the journal are read by splitting on them." ;; esac
  ( LC_ALL=C; [[ "$REASON" =~ ^[[:print:]]+$ ]] ) || fail "--reason must be printable text (${#REASON} chars, not echoed)."
fi
# ── B-DEPLOY-WINDOW-DEPENDENCIES: R8 is a reason AND PM's message id, both or neither (scope OBJ-7) ──────────────
# The reason takes --reason's rules for the same cause: the record and the notice are read by splitting at '=', at
# spaces (the notice carries it percent-encoded) and at line ends.
if [ -n "$R8_SET" ] && [ -z "$R8_REF" ]; then fail "--r8 needs --r8-ref <PM's Discord message id>: R8 goes by way of PM, and the record names where. $USAGE"; fi
if [ -n "$R8_REF" ] && [ -z "$R8_SET" ]; then fail "--r8-ref is given without --r8 '<reason>': an R8 with no stated reason is not recorded. $USAGE"; fi
if [ -n "$R8_SET" ]; then
  [[ "$R8_REF" =~ ^[0-9]{17,20}$ ]] || fail "--r8-ref must be a Discord message id, 17 to 20 digits (got ${#R8_REF} chars, not echoed)."
  { [ ${#R8_REASON} -ge 10 ] && [ ${#R8_REASON} -le 300 ]; } || fail "--r8 must be 10 to 300 characters (got ${#R8_REASON}, not echoed)."
  case "$R8_REASON" in *=*|*$'\n'*|*$'\r'*) fail "--r8 may not contain '=' or a line break (${#R8_REASON} chars, not echoed): the record and the notice are read by splitting on them." ;; esac
  ( LC_ALL=C; [[ "$R8_REASON" =~ ^[[:print:]]+$ ]] ) || fail "--r8 must be printable text (${#R8_REASON} chars, not echoed)."
fi

# ── THE LOCK (OBJ-2/3/4) — atomic mkdir; refuse, never queue ─────────────────
if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  HOLDER=$(cat "$LOCK_DIR/holder" 2>/dev/null || echo "unknown")
  HSHA=$(cat "$LOCK_DIR/sha" 2>/dev/null || echo "unknown")
  SINCE=$(cat "$LOCK_DIR/since" 2>/dev/null || echo "unknown")
  HPID=$(cat "$LOCK_DIR/pid" 2>/dev/null || echo "unknown")
  cat >&2 <<REFUSAL
dt-deploy: REFUSED — a deploy is already in progress.
  holder : $HOLDER (pid $HPID)
  sha    : $HSHA
  since  : $SINCE
A second deploy would silently replace theirs mid-verification (#647 class:
the loser is not told they lost). This refusal IS the system working.

If you believe this lock is STALE, do NOT delete it on that belief. The #540
tier-3 protocol is the ONLY sanctioned break, ALL THREE conditions:
  1. reported-blocking (someone is actually refused — you, now), AND
  2. no live deploy process: 'ps -p $HPID' empty across SEVERAL samples, AND
  3. lock mtime frozen >= 60s across a re-check:
     'stat -c %Y $LOCK_DIR' twice, 60s apart, identical.
Only then: rm -rf $LOCK_DIR — and say so in Discord #general in the same breath.
REFUSAL
  exit 2
fi
# C-7: INT/TERM/HUP too — an ssh disconnect mid-deploy must not strand the
# lock and force the manual tier-3 path this tool exists to make rare.
trap 'rm -rf "$LOCK_DIR"' EXIT INT TERM HUP
# holder = the SESSION CLAIM plus the observed unix identity (#656 revised
# #447's wording, not its principle: the claim is labelled a claim, the
# observed identity rides alongside — nothing claimed is dressed as proven).
echo "$BY ($(whoami)@$(hostname) via ${SUDO_USER:-direct})" > "$LOCK_DIR/holder"
echo "$SHA"        > "$LOCK_DIR/sha"
date -u +%FT%TZ    > "$LOCK_DIR/since"
echo "$$"          > "$LOCK_DIR/pid"

cd "$APP_DIR"

# ── fetch, then prove the sha is REAL and ON THE REVIEW BRANCH ───────────────
say "fetch"; git fetch origin
git cat-file -e "$SHA^{commit}" 2>/dev/null || fail "sha $SHA does not exist at origin"
git merge-base --is-ancestor "$SHA" "$BRANCH" || fail "sha $SHA is not on $BRANCH — staging deploys only reviewed refs (§7.1)"

# ── B-DEPLOY-WINDOW-DEPENDENCIES: WHAT MAY BE SERVING NOW - the changed set's three starting points (A-6, J-C) ──
# None of the three is always the running build. HEAD is wrong after a failed deploy (the reset below is never undone);
# the record is wrong after a failure at or after the restart, or a pm2 autorestart after a finished build; the
# liveness stamp is the process's own word but the route reads the database (server/routes/health.ts:30-54 - left
# alone on purpose, Langston C-15), so a database outage hides it. The parser diffs each to the target and takes the
# UNION; any one unreadable is passed as 'unknown', which makes the changed set UNKNOWN and matches every declared name.
# Read here, before anything moves, so all three describe the state the deploy starts from.
FROM_HEAD=$(git rev-parse HEAD)
FROM_RECORD=$( { [ -r "$RECORD" ] && sed -n 's/^sha=//p' "$RECORD" | head -n 1; } || true)
[[ "$FROM_RECORD" =~ ^[0-9a-f]{40}$ ]] || FROM_RECORD=unknown
FROM_LIVE=$(curl -sf --max-time 5 "$LIVENESS_URL" 2>/dev/null | grep -o '"buildSha": *"[0-9a-f]*"' | cut -d'"' -f4 || true)
[[ "$FROM_LIVE" =~ ^[0-9a-f]{40}$ ]] || FROM_LIVE=unknown
echo "dt-deploy: serving now: live=$FROM_LIVE record=$FROM_RECORD head=$FROM_HEAD"

# ── B-DEPLOY-WINDOW-GUARD: THE REGISTER, READ AT THE BRANCH HEAD (Langston C-1/C-2) ─────────────────────────
# The worktree is at HEAD here - the previously deployed sha after a good deploy, the failed target after a bad one
# (A-6) - so its copy of the register can be days stale either way - the
# #449 shape. git show reads the head the fetch above just moved. Every refusal and the record name WHICH register
# was read, so a refusal or a pass can be re-derived (register_sha / register_blob / in_window).
REGISTER_SHA=$(git rev-parse "$BRANCH")
REGISTER_BLOB=$(git rev-parse --verify --quiet "$BRANCH:$REGISTER_PATH" || echo absent)
win_refuse() {  # $1 exit code, $2 text
  echo "dt-deploy: REFUSED — $2" >&2
  echo "  register_sha=$REGISTER_SHA register_blob=$REGISTER_BLOB in_window=${IN_WINDOW:-unread}" >&2
  # O-3 read-site (Langston C-1..C-3, 2026-12-02): a refusal nobody quoted was visible nowhere but the deployer's
  # terminal. One journal line per refusal, tagged dt-deploy; read as root with journalctl -t dt-deploy, entries
  # with _UID = the deploy account's uid. Best effort ONLY: a missing or failing logger must never change the exit
  # code or the two stderr lines above (fenced by scripts/test-dt-deploy-windows.py).
  logger -t dt-deploy -p user.warning -- "REFUSED exit=$1 register_sha=$REGISTER_SHA register_blob=$REGISTER_BLOB in_window=${IN_WINDOW:-unread} reason=$2" >/dev/null 2>&1 || true
  exit "$1"
}
[ -x "$OBS_WINDOWS" ] || win_refuse 4 "$OBS_WINDOWS is not installed, so the observation-window register cannot be read. Fail-closed: install it (B-DEPLOY-WINDOW-GUARD P9)."
[ "$REGISTER_BLOB" != absent ] || win_refuse 4 "the observation-window register $REGISTER_PATH does not exist at $BRANCH. Fail-closed: restore it by a commit to the branch (no deploy needed)."
REGISTER_TEXT=$(git show "$BRANCH:$REGISTER_PATH") || win_refuse 4 "the register exists at $BRANCH but could not be read."
WIN_ARGS=(check --repo "$APP_DIR" --to "$SHA" --from "$FROM_LIVE" --from "$FROM_RECORD" --from "$FROM_HEAD")
[ -z "$IN_WINDOW_ARG" ] || WIN_ARGS+=(--in-window "$IN_WINDOW_ARG")
[ -z "$R8_REF" ] || WIN_ARGS+=(--r8 "$R8_REF")
set +e
WIN_OUT=$(printf '%s\n' "$REGISTER_TEXT" | "$OBS_WINDOWS" "${WIN_ARGS[@]}")
WIN_RC=$?
set -e
# B-DEPLOY-WINDOW-DEPENDENCIES: what the parser saw and decided, per window, on EVERY path - a refusal is exactly when
# the deployer needs the MATCHED and UNRESOLVED lines (scope OBJ-5, OBJ-6).
printf '%s\n' "$WIN_OUT" | grep -E '^(FROM|MATCHED|UNRESOLVED|DECISION) ' | sed 's/^/dt-deploy: window: /' || true
case "$WIN_RC" in
  0) ;;
  4) win_refuse 4 "the observation-window register is unusable (the reason is printed above). Fail-closed: fix it by a commit to the branch (no deploy needed)." ;;
  # OBJ-8 / C-10: the rule as it now is, in the parser's words, asserted verbatim by scripts/test-dt-deploy-windows.py.
  5) win_refuse 5 "this deploy would land inside an open observation window that must be named (named above). Legacy windows: before protection starts, name every open window and go. Name them: --in-window <batch,...>." ;;
  # A-11 / Langston note: a declared hold is its own cause with its own exit, so the deployer gets the right text.
  9) # C-15: name the likely cause when the running build could not be read - and the path past it.
     [ "$FROM_LIVE" != unknown ] || echo "dt-deploy: the running build's identity could not be read from the liveness route, which needs the database: a database outage is the likely cause. The changed set is then UNKNOWN and matches every declared name. If the app is down, that is a live break: R8 by way of PM." >&2
     win_refuse 9 "a declared observation window's protection is in force and holds this deploy (named above). Declared windows: once protection has started, follow the declared hold; only R8 passes. R8: --r8 '<reason>' --r8-ref <PM's Discord message id>, by way of PM." ;;
  # C-13: the parser refused the CALL, not the register - an older or newer parser than this script. Never 4, which
  # would send the deployer to fix a register that is fine.
  2) win_refuse 1 "$OBS_WINDOWS refused the call itself (exit 2, its reason above): the installed parser and this dt-deploy are out of step. Install both from the same reviewed sha (#1004). Nothing was touched." ;;
  # Step 8 FINDING-1 (Langston): a BAD NAME is a different cause from an UNNAMED window; "would land inside an open
  # window" when none is open sends a deployer under pressure after the wrong thing. Same exit 5, its own text.
  7) win_refuse 5 "--in-window names something that is not an open window, or names one twice (printed above). Check the batch id against the register; nothing was touched." ;;
  *) win_refuse 4 "$OBS_WINDOWS exited $WIN_RC - treated as an unusable register." ;;
esac
# || true: under pipefail a no-match grep would trip set -e here, before the explicit refusal below can speak.
IN_WINDOW=$(printf '%s\n' "$WIN_OUT" | grep -E '^IN_WINDOW ' | cut -d' ' -f2 || true)
[ -n "$IN_WINDOW" ] || win_refuse 4 "$OBS_WINDOWS printed no IN_WINDOW line - treated as an unusable register."
printf '%s\n' "$WIN_OUT" | grep -E '^(WINDOW|HOLD) ' | sed 's/^/dt-deploy: register: /' || true
DECISIONS=$(printf '%s\n' "$WIN_OUT" | sed -n 's/^DECISION \([^ ]*\) \([^ ]*\)$/\1:\2/p' | paste -sd, - || true)
DECISIONS=${DECISIONS:-none}
# OBJ-6 (iii): a declared window that passes without naming says so by name; its owner still gets the notice below.
printf '%s\n' "$WIN_OUT" | sed -n 's/^DECISION \([^ ]*\) clear$/dt-deploy: CLEAR \1/p' || true
# R8 that passes nothing is refused like an override with nothing to override: it would put a false R8 in the record.
if [ -n "$R8_SET" ] && ! printf '%s\n' "$WIN_OUT" | grep -qE '^DECISION [^ ]+ r8$'; then
  win_refuse 1 "--r8 was given but no declared window's protection holds this deploy, so there is nothing for R8 to pass. Drop it. Nothing was touched."
fi
# C-19 (Langston, Step 4): the state is the 4th FIELD. A bare ' stale ' matched free text ("until the stale price fix
# lands") and labelled an OPEN window stale.
printf '%s\n' "$WIN_OUT" | grep -E '^WINDOW [^ ]+ [^ ]+ stale ' | sed 's/^WINDOW /dt-deploy: STALE WINDOW /' || true
# Holds (Langston C-4): store the fact, derive liveness here - is each pending batch's landing sha inside $SHA?
while read -r _ HID _ HBATCH HSHA; do
  [ -n "$HSHA" ] || continue
  # C-20 (Langston, Step 4): the parser checks only the SHAPE of landing_sha. A sha git cannot resolve is a
  # third answer - one wrong hex character must not read as "not live" for ever. Holds never refuse.
  if ! git rev-parse --verify --quiet "$HSHA^{commit}" >/dev/null; then
    echo "dt-deploy: hold $HID: $HBATCH liveness CANNOT BE DETERMINED - $HSHA is not an object at origin (check the hold's landing_sha)"
  elif git merge-base --is-ancestor "$HSHA" "$SHA"; then echo "dt-deploy: hold $HID: $HBATCH becomes LIVE with this deploy"
  else echo "dt-deploy: hold $HID: $HBATCH stays NOT live (its landing sha is not in $SHA)"; fi
done < <(printf '%s\n' "$WIN_OUT" | grep -E '^HOLD ' || true)

# ── OBJ-7: NEVER reset through a dirty worktree — fail loud, discard nothing ─
DIRTY=$(git status --porcelain)
if [ -n "$DIRTY" ]; then
  echo "dt-deploy: REFUSED — the worktree is DIRTY and reset --hard would DESTROY this:" >&2
  echo "$DIRTY" >&2
  echo "Disposition is a human call: commit it, stash it, or name it disposable — then rerun." >&2
  exit 3
fi

# ── B-ROLLBACK-EPOCH-FORWARD P6 (#1045): THE MIGRATION CHECK — the TARGET's manifest against the LIVE database ───
# ⛔ THE INSERTION POINT IS LOAD-BEARING. Do not move this block below the NOTICE or the reset:
#   - the fetch above is done, so "$SHA:drizzle/migrations/MANIFEST.txt" resolves at the commit being deployed (the
#     worktree still holds the PREVIOUSLY deployed sha, whose manifest is the code being LEFT, not the code arriving);
#   - it refuses BEFORE the in-window NOTICE tells owners a deploy is starting and BEFORE the reset moves the tree,
#     so a refused deploy wakes nobody and touches nothing (the C-13 rule the dirty-tree check already follows).
# Exit 7 = a FINDING: an applied migration the target does not carry. Exit 8 = the INSTRUMENT: the read produced no
# answer. They are kept apart so a refusal names the real next action (Langston BLOCKER-1).
# ⚠ UNTIL FENCE-A IS APPLIED THERE IS NO OVERRIDE AT ALL (true on staging 2026-12-13: calibration_epoch_boundaries does
#   not exist). With no epoch ledger, --allow-unmatched always refuses, so every unmatched migration goes through its
#   rollback file first, and the orphan-list epoch check below cannot run (Langston, P6 Step 4 judgement call 3).
mig_refuse() {  # $1 exit code, $2 text
  echo "dt-deploy: REFUSED — $2" >&2
  logger -t dt-deploy -p user.warning -- "REFUSED exit=$1 migration_check sha=$SHA reason=$2" >/dev/null 2>&1 || true
  exit "$1"
}
# The manifest grammar db-migrate reads (scripts/db-migrate.ts): one name per line, trimmed, blanks and '#' skipped.
manifest_names() { tr -d '\r' | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' | grep -vE '^(#|$)' || true; }
TARGET_MANIFEST=$(git show "$SHA:drizzle/migrations/MANIFEST.txt") \
  || mig_refuse 8 "drizzle/migrations/MANIFEST.txt cannot be read at the target $SHA, so its migrations cannot be compared with the database. Nothing was touched."
TARGET_NAMES=$(printf '%s\n' "$TARGET_MANIFEST" | manifest_names)
[ -n "$TARGET_NAMES" ] || mig_refuse 8 "the manifest at the target $SHA names no migration. Nothing was touched."
ORPHAN_TEXT=$(git show "$BRANCH:$ORPHAN_LIST_PATH") \
  || mig_refuse 8 "the orphan list $ORPHAN_LIST_PATH cannot be read at $BRANCH. Fail-closed: restore it by a commit to the branch (no deploy needed)."
ORPHAN_NAMES=$(printf '%s\n' "$ORPHAN_TEXT" | manifest_names)

DTSQL_ERR="$LOCK_DIR/dtsql.err"
dtsql_read() {  # $1 = SQL with no backslash; prints the rows; any failure is exit 8 with the cause dt-sql gave
  [ -x "$DT_SQL" ] || mig_refuse 8 "$DT_SQL is not installed, so the database's applied migrations cannot be read. Nothing was touched."
  local attempt=1 out rc
  while :; do
    set +e
    out=$(printf '%s\n' "$1" | "$DT_SQL" 2>"$DTSQL_ERR")
    rc=$?
    set -e
    [ "$rc" -ne 0 ] || { printf '%s\n' "$out"; return 0; }
    # BUSY ONLY is retried: dt-sql runs one call at a time and never queues, and about one deploy in forty meets a
    # read in flight (Langston, the dt-sql log). Every other exit is single-attempt - 3 and 4 above all.
    if [ "$rc" -eq 5 ] && [ "$attempt" -lt 3 ]; then attempt=$((attempt + 1)); sleep "$DT_SQL_BUSY_WAIT_S"; continue; fi
    break
  done
  sed 's/^/    dt-sql: /' "$DTSQL_ERR" >&2 || true
  case "$rc" in
    5) mig_refuse 8 "the database read was BUSY on all 3 attempts (another dt-sql call was running each time). Rerun in a few seconds. Nothing was touched." ;;
    4) mig_refuse 8 "dt-sql is LOCKED, so the applied migrations cannot be read - and EVERY deploy refuses until it is unlocked. Run 'dt-sql --status' to see which arm locked it, find out why, then 'dt-sql --unlock --by <actor>'. Nothing was touched." ;;
    3) mig_refuse 8 "the database refused the connection (dt-sql exit 3: the address may be banned). Do NOT retry - find out why first. Nothing was touched." ;;
    6) mig_refuse 8 "the database transport check failed (dt-sql exit 6: the TLS check; dt-sql has raised a critical alert). Nothing was touched." ;;
    1) mig_refuse 8 "the migration-check query failed inside the database (dt-sql exit 1; its error is above). Nothing was touched." ;;
    2) mig_refuse 8 "dt-sql refused the call before any login (exit 2: usage, its own rules, or sudo; its reason is above). Nothing was touched." ;;
    *) mig_refuse 8 "dt-sql exited $rc, which this check does not know. Nothing was touched." ;;
  esac
}
MIG_NAME_RE='[0-9A-Za-z._-]+\.sql'
# One read: does the epoch ledger exist, and every applied migration. The answer must have the GOOD SHAPE - one L
# line and at least one M line, nothing else - or it is not an answer (a guard on an external contract tests for the
# good shape, never for absence: B-DEPLOY-DRIFT-LINE).
# dtsql_read runs in a command substitution, so its refusal ends only that subshell: '|| exit' carries its code out.
APPLIED_OUT=$(dtsql_read "select 'L ' || coalesce(to_regclass('public.calibration_epoch_boundaries')::text, '-') union all select 'M ' || name from _migrations") || exit $?
APPLIED_OUT=$(tr -d '\r' <<< "$APPLIED_OUT")
grep -qvE "^(L [A-Za-z0-9_.-]+|M $MIG_NAME_RE)\$" <<< "$APPLIED_OUT" \
  && mig_refuse 8 "the applied-migrations read returned a line of an unexpected shape, so it is not trusted. Nothing was touched."
[ "$(printf '%s\n' "$APPLIED_OUT" | grep -cE '^L ' || true)" = 1 ] \
  || mig_refuse 8 "the applied-migrations read did not report the epoch ledger exactly once, so it is not trusted. Nothing was touched."
APPLIED_NAMES=$(printf '%s\n' "$APPLIED_OUT" | sed -n 's/^M //p')
[ -n "$APPLIED_NAMES" ] || mig_refuse 8 "the database reports no applied migration at all, which cannot be true of this database. Nothing was touched."
LEDGER=$(printf '%s\n' "$APPLIED_OUT" | sed -n 's/^L //p')

# The epoch ledger is read on EVERY deploy where it exists, not only on an override (Langston F-1): an orphan-list name
# is unioned into the allowed side below and so never reaches the override path, which made the list a second door
# around the rule that an epoch-moving migration is never let through without its rollback. One extra read per deploy.
EPOCH_OUT=""
if [ "$LEDGER" != "-" ]; then
  EPOCH_OUT=$(dtsql_read "select 'C' union all select distinct 'E ' || migration_file from calibration_epoch_boundaries where migration_file is not null") || exit $?
  EPOCH_OUT=$(tr -d '\r' <<< "$EPOCH_OUT")
  grep -qvE "^(C|E $MIG_NAME_RE)\$" <<< "$EPOCH_OUT" \
    && mig_refuse 8 "the epoch-ledger read returned a line of an unexpected shape, so it is not trusted. Nothing was touched."
  [ "$(printf '%s\n' "$EPOCH_OUT" | grep -cxF C || true)" = 1 ] \
    || mig_refuse 8 "the epoch-ledger read did not return its marker line exactly once, so it is not trusted. Nothing was touched."
  while read -r O; do
    [ -n "$O" ] || continue
    if grep -qxF -- "E $O" <<< "$EPOCH_OUT"; then
      mig_refuse 7 "orphan-list name $O moved a calibration epoch (it is in the epoch ledger), so it may not be treated as matched. Remove it from $ORPHAN_LIST_PATH by a reviewed commit and run its rollback file. Nothing was touched."
    fi
  done <<< "$ORPHAN_NAMES"
fi

UNMATCHED=$(LC_ALL=C comm -23 <(printf '%s\n' "$APPLIED_NAMES" | LC_ALL=C sort -u) \
                              <(printf '%s\n%s\n' "$TARGET_NAMES" "$ORPHAN_NAMES" | grep -v '^$' | LC_ALL=C sort -u))
MIG_CHECK=pass
ALLOWED_LIST=none
ALLOWED_REASON=none
if [ -n "$UNMATCHED" ]; then
  while read -r U; do
    MIG_BASE=${U%.sql}; RB="none at the branch head"
    for C in "$MIG_BASE-rollback.sql" "$MIG_BASE.rollback.sql"; do
      if git rev-parse --verify --quiet "$BRANCH:drizzle/migrations/$C" >/dev/null; then RB="$C"; break; fi
    done
    echo "dt-deploy: unmatched migration: $U — rollback file: $RB" >&2
    logger -t dt-deploy -p user.warning -- "UNMATCHED migration_check sha=$SHA name=$U rollback=$RB" >/dev/null 2>&1 || true
  done <<< "$UNMATCHED"
  [ ${#ALLOW_UNMATCHED[@]} -gt 0 ] || mig_refuse 7 "the database has applied migration(s) that the target $SHA does not carry (listed above). Deploying it would leave their effects in place under code that does not expect them. Run each one's rollback file first, or name each with --allow-unmatched <name> plus --reason '<text>'. A migration that moved a calibration epoch cannot be overridden. Nothing was touched."
  for A in "${ALLOW_UNMATCHED[@]}"; do
    grep -qxF -- "$A" <<< "$UNMATCHED" \
      || mig_refuse 7 "an --allow-unmatched name (${#A} chars, not echoed) is not one of the unmatched migrations listed above. Name exactly those. Nothing was touched."
  done
  while read -r U; do
    _COVERED=""
    for A in "${ALLOW_UNMATCHED[@]}"; do [ "$A" != "$U" ] || _COVERED=1; done
    [ -n "$_COVERED" ] || mig_refuse 7 "unmatched migration $U is not named by --allow-unmatched. Every unmatched migration must be named, one flag each. Nothing was touched."
  done <<< "$UNMATCHED"
  # No override for an epoch-moving migration: the set is what the epoch ledger says moved an epoch. Without the
  # ledger that set cannot be known, so the override is refused rather than guessed.
  [ "$LEDGER" != "-" ] || mig_refuse 7 "the calibration epoch ledger does not exist in the database, so it cannot be shown that the overridden migration(s) never moved an epoch. Run their rollback files instead of overriding. Nothing was touched."
  # EPOCH_OUT was read and shape-checked above, on every deploy where the ledger exists.
  [ -n "$EPOCH_OUT" ] || mig_refuse 8 "the epoch ledger exists but was not read before the override, so the override cannot be checked. Nothing was touched."
  for A in "${ALLOW_UNMATCHED[@]}"; do
    if grep -qxF -- "E $A" <<< "$EPOCH_OUT"; then
      mig_refuse 7 "unmatched migration $A moved a calibration epoch (it is in the epoch ledger), so it cannot be overridden. Run its rollback file, then deploy. Nothing was touched."
    fi
  done
  MIG_CHECK=overridden
  ALLOWED_LIST=$(IFS=,; echo "${ALLOW_UNMATCHED[*]}")
  ALLOWED_REASON="$REASON"
  logger -t dt-deploy -p user.notice -- "OVERRIDE migration_check sha=$SHA by=$BY allowed_unmatched=$ALLOWED_LIST reason=$ALLOWED_REASON" >/dev/null 2>&1 || true
  echo "dt-deploy: migration check: OVERRIDDEN for $ALLOWED_LIST (by $BY, reason recorded)"
else
  [ ${#ALLOW_UNMATCHED[@]} -eq 0 ] || mig_refuse 7 "--allow-unmatched was given but no migration is unmatched, so there is nothing to override. Drop the flag. Nothing was touched."
  echo "dt-deploy: migration check: pass (every applied migration is in the target manifest or the orphan list)"
fi

# ── B-DEPLOY-WINDOW-GUARD: TELL THE OWNERS BEFORE THE TREE MOVES (Langston BLOCKER-1, C-12, C-13) ─────────────
# HERE, after the dirty-tree check and before the reset: an abort anywhere below has already disturbed the window,
# and the record (written last) would never say so. The NOTICE line is the delivery leg - the Helsinki watcher reads
# it - so it is FAIL-CLOSED. The ALERT is the durable record and is BEST-EFFORT: its failure modes (a full disk, a
# tree npm cannot run) coincide with needing to deploy, and refusing there would push the deployer onto the hand
# reset that tells nobody (C-12). A failed mint is written into the notice line and the record as notice-only, and
# the daily install-drift check raises an alert for every such line.
WINDOW_NOTICE=none
# OBJ-7: an R8 deploy names PM and carries the reason and PM's message id into the alert and the notice. Every notice
# reader splits the line on spaces (dt-deploy-notice.py fields(), dt-install-drift), so the notice's copy of the reason
# is percent-encoded (% then space). No reader decodes it today; the alert body and the record carry it verbatim.
# The decision itself can carry a colon (refused:restart+dependency), so take everything after the FIRST one (Langston
# Step 4, fold 2) - awk -F: with $2 would cut it to a bare "refused".
decision_of() { printf '%s\n' "$DECISIONS" | tr ',' '\n' | awk -v b="$1" 'index($0, b ":") == 1 { print substr($0, length(b) + 2); exit }'; }
R8_TEXT=""
R8_NOTICE=""
if [ -n "$R8_SET" ]; then
  R8_TEXT=" R8: it passed a declared hold by way of PM (PM message $R8_REF; reason: $R8_REASON). PM Claude: this is an R8 deploy."
  R8_ENC=${R8_REASON//%/%25}; R8_ENC=${R8_ENC// /%20}
  R8_NOTICE=" r8_ref=$R8_REF r8_reason=$R8_ENC"
fi
if [ "$IN_WINDOW" != none ]; then
  ATTEMPT_AT=$(date -u +%FT%TZ)
  ATTEMPT_KEY=$(date -u -d "$ATTEMPT_AT" +%Y%m%dT%H%M%SZ)
  # C-18 (Langston, Step 4): secure the fail-closed leg FIRST. Minting before it left an orphan alert for a deploy
  # that then refused. A grouped no-op append, because a bare exec redirection is fatal under set -e and never
  # reaches the ||.
  { : >> "$NOTICE"; } || win_refuse 6 "cannot write the in-window notice $NOTICE, so no owner would be told. Nothing was touched and no alert was raised. The fix is that file (disk or permission), never a hand reset."
  WINDOW_NOTICE=alerted
  # The unquoted split is safe ONLY because obs-windows' BATCH regex and OWNERS fix the characters (no space, no
  # glob). Loosen either and this hands word-splitting a glob (Langston, Step 4).
  for W in ${IN_WINDOW//,/ }; do
    WB=${W%%/*}; WREST=${W#*/}; WO=${WREST%%/*}; WS=${WREST#*/}
    # C-21: a wedged mint must not hold the lock for ever (a live pid blocks the #540 break). Timeout = failure.
    if ! (cd "$APP_DIR" && timeout -k 10 "$MINT_TIMEOUT_S" npm run -s system-alerts -- add --triggers-at "$ATTEMPT_AT" --category governance \
          --severity warning --dedupe-key "deploy-in-window:$WB:$SHA:$ATTEMPT_KEY" \
          --title "Deploy $SHA is STARTING inside the $WB observation window ($WS, $(decision_of "$WB"))" \
          --body "Owner $WO: a staging deploy of $SHA by $BY started at $ATTEMPT_AT inside your $WB window ($WS; decision: $(decision_of "$WB")). The app restarts.$R8_TEXT Whether it completed is in /home/deploy/dawntrader-deploy.record (or its absence); the Helsinki deploy-notice watcher posts the outcome and resolves this alert with that evidence. Resolve, never ack. (B-DEPLOY-WINDOW-GUARD, #1249)" \
          --metadata "{\"batch\":\"$WB\",\"owner\":\"$WO\",\"sha\":\"$SHA\",\"attempt_at\":\"$ATTEMPT_AT\",\"window_state\":\"$WS\",\"decision\":\"$(decision_of "$WB")\",\"r8_ref\":\"$R8_REF\"}" \
          >/dev/null); then
      WINDOW_NOTICE=notice-only
      echo "dt-deploy: IN-WINDOW ALERT NOT RAISED for $WB (owner $WO). The notice still goes out; the daily check will raise it." >&2
    fi
  done
  # attempt_key is a FIELD so the watcher joins on it, never on a reformatted time or a line offset (Langston).
  printf 'attempt_at=%s attempt_key=%s sha=%s by=%s in_window=%s window_notice=%s register_sha=%s decisions=%s%s\n' \
    "$ATTEMPT_AT" "$ATTEMPT_KEY" "$SHA" "$BY" "$IN_WINDOW" "$WINDOW_NOTICE" "$REGISTER_SHA" "$DECISIONS" "$R8_NOTICE" >> "$NOTICE" \
    || win_refuse 6 "could not append the in-window notice to $NOTICE although it was writable a moment ago. No deploy step ran, but the alert(s) above may exist: resolve them citing this refusal. The fix is that file (disk or permission), never a hand reset."
  echo "dt-deploy: in-window notice written for $IN_WINDOW (alert: $WINDOW_NOTICE)"
fi

# ── conditional npm ci — F5: BEFORE build, on lockfile diff ──────────────────
# C-18 (Langston): FROM_HEAD was read before the register check and nothing since moves HEAD (the dirty-tree check,
# the migration check and the notice only read), so this is the same value the old in-place read gave. Fenced by
# scripts/test-dt-deploy-windows.py (the lockfile line names the pre-reset HEAD).
DEPLOYED_SHA="$FROM_HEAD"
git reset --hard "$SHA"
if ! git diff --quiet "$DEPLOYED_SHA" "$SHA" -- package-lock.json 2>/dev/null; then
  echo "dt-deploy: package-lock.json differs ($DEPLOYED_SHA -> $SHA) — npm ci"
  npm ci
else
  echo "dt-deploy: lockfile unchanged — npm ci skipped"
fi

# ── build (stamps the identity the post-condition asserts) ───────────────────
say "build begin"; npm run build
say "build end"
# C-4: the stamp is written BY the build script (identity is a property of the
# artifact, not of the deployer) — here we only ASSERT it matches the sha we
# reset to. A mismatch means the build did not build this worktree. Fail loud.
STAMPED=$(cat dist/BUILD_SHA 2>/dev/null || true)
[ "$STAMPED" = "$SHA" ] || fail "dist/BUILD_SHA is '$STAMPED', expected $SHA — the build did not stamp this worktree's sha"

# ── F1: the SYSTEM_MANUAL:12734 invariant — migrate BETWEEN build and restart ─
say "db:migrate begin"; MIG_T0=$(date +%s%3N); MIG_AT=$(date -u +%FT%TZ)
npm run db:migrate
MIG_MS=$(( $(date +%s%3N) - MIG_T0 )); say "db:migrate end (${MIG_MS}ms)"

# ── optional batch-specific step (F1) ────────────────────────────────────────
if [ -n "$PRE_RESTART" ]; then
  echo "dt-deploy: --pre-restart: npm run $PRE_RESTART"
  npm run "$PRE_RESTART"
fi

# ── restart + THE CONTIGUOUS CHECK-FAILURE WINDOW clock (pre-audit §3) ───────
WINDOW_START=$(date +%s)
say "pm2 restart"; pm2 restart dawntrader

# ── POST-CONDITIONS (CC-A's rule): asserted AT THE OBJECTS, record only after ─
# 1. live HEAD == requested sha — read from the clone, not this script's belief
LIVE_HEAD=$(git -C "$APP_DIR" rev-parse HEAD)
[ "$LIVE_HEAD" = "$SHA" ] || fail "post-condition FAILED: live HEAD $LIVE_HEAD != requested $SHA. NOTHING RECORDED."

# 2+3+4. process online, BUILD-IDENTITY response (never a bare 200 — a stale
#        process serves 200 perfectly well), and ENGINE RESUMED (a deploy that
#        leaves the engine down is not a finished deploy — Step-2).
DEADLINE=$(( $(date +%s) + 240 ))
ENGINE_OK=""
while [ "$(date +%s)" -lt "$DEADLINE" ]; do
  J=$(curl -sf --max-time 5 "$LIVENESS_URL" 2>/dev/null || true)
  # BLOCKER-1 (Langston Step-4, verified by execution): under pipefail, a
  # no-match grep exits 1 and a failing substitution trips set -e — and the
  # app is ALWAYS still booting on the first poll, so without || true this
  # loop died on iteration one, on every real deploy, ever.
  # patterns tolerate an optional space after the colon (Langston: a serializer
  # that ever emits `"engineExpected": true` would otherwise fail-closed a
  # HEALTHY deploy for 240s — right direction, expensive discovery).
  BS=$(echo "$J" | grep -o '"buildSha": *"[0-9a-f]*"' | cut -d'"' -f4 || true)
  EXPECTED=$(echo "$J" | grep -o '"engineExpected": *[a-z]*' | cut -d: -f2 | tr -d ' ' || true)
  RUNNING=$(echo "$J" | grep -o '"engineRunning": *[a-z]*' | cut -d: -f2 | tr -d ' ' || true)
  if [ "$BS" = "$SHA" ]; then
    # BLOCKER-3: FAIL-CLOSED — EXPECTED must be a literal true/false. An absent
    # or renamed field must fail the assertion, never satisfy it.
    if [ "$EXPECTED" = "false" ]; then ENGINE_OK=1; break; fi
    if [ "$EXPECTED" = "true" ] && [ "$RUNNING" = "true" ]; then ENGINE_OK=1; break; fi
  fi
  sleep 5
done
WINDOW_END=$(date +%s)
WINDOW=$(( WINDOW_END - WINDOW_START ))
[ -n "$ENGINE_OK" ] || fail "post-condition FAILED, check-failure window ${WINDOW}s at abort: buildSha=$BS (want $SHA) engineExpected=$EXPECTED engineRunning=$RUNNING. The deploy is NOT finished. NOTHING RECORDED."

# ── the record — written ONLY now, after every assertion passed (OBJ-6) ──────
# C-5: filter by process NAME — jlist carries pm2-logrotate too, and grep|head
# measured whichever serialised first (correct today by ordering luck only).
RESTART_TIME=$(pm2 jlist 2>/dev/null | python3 -c "import json,sys;a=json.load(sys.stdin);print([p['pm2_env']['restart_time'] for p in a if p['name']=='dawntrader'][0])" 2>/dev/null || true)
cat > "$RECORD" <<EOF
sha=$SHA
restart_time=${RESTART_TIME:-unknown}
deployed_at=$(date -u +%FT%TZ)
deployed_by_claimed=$BY
deployed_via=$(whoami)@$(hostname) via ${SUDO_USER:-direct}
check_failure_window_s=$WINDOW
migrate_ran_at=$MIG_AT
migrate_ms=$MIG_MS
register_sha=$REGISTER_SHA
register_blob=$REGISTER_BLOB
in_window=$IN_WINDOW
window_notice=$WINDOW_NOTICE
migration_check=$MIG_CHECK
allowed_unmatched=$ALLOWED_LIST
allowed_unmatched_reason=$ALLOWED_REASON
decisions=$DECISIONS
window_names=${IN_WINDOW_ARG:-none}
from_live=$FROM_LIVE
from_record=$FROM_RECORD
from_head=$FROM_HEAD
r8=${R8_REASON:-none}
r8_ref=${R8_REF:-none}
EOF
echo "dt-deploy: OK — $SHA live, engine resumed, identity asserted."
# Langston (Step-4b): this script BOUNDS the window, it does not measure the
# bands — the 240s poll deadline is BELOW the watchdog's 300s never-fires
# bound, so a success here is STRUCTURALLY incapable of reaching the 300-600s
# intermittent band (a slower deploy fails out above, window printed there).
# The old ">= 300s" warning was unreachable on every success path and is gone.
echo "dt-deploy: contiguous check-failure window: ${WINDOW}s — BOUNDED by the 240s poll deadline, structurally below the watchdog's 300s never-fires bound"
cat "$RECORD"
