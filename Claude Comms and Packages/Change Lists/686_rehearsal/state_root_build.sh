#!/bin/bash
# #686 release gate 3: build D's predictive-weights state root on staging, outside the checkout,
# from the KD-250 custody-sealed 854 B member, and read it back from the object.
#   state_root_build.sh check     read-only: every precondition; changes nothing
#   state_root_build.sh build     check, then create the root, then readback
#   state_root_build.sh readback  read-only: the root as built, plus a held-mode load
#   state_root_build.sh pin-receipt  read-only, never opens the root: the gate-3 pin receipt, H from the
#                                    custody manifest and sealed member (Langston 1585378383200657418)
# Run as root on staging. Owner INFRA. Procedure: P19_B_FEEVIABILITY_686_FIRST_TRANSITION_OLD_PROCEDURE.md
# section 1 gate 3 and F5; the r21 descriptor text is copied from there verbatim.
# Nothing reads the root until F5 appends the three PREDICTIVE_WEIGHTS_* lines to .env.
set -euo pipefail
export LC_ALL=C

ROOT=/var/lib/dawntrader/predictive-weights
# Rehearsal only: SR_TEST_ROOT runs every command against a throwaway root, which must sit beside the real one.
if [ -n "${SR_TEST_ROOT:-}" ]; then
  case "$SR_TEST_ROOT" in /var/lib/dawntrader/ic-sr-test*) ROOT=$SR_TEST_ROOT;; *) echo "SR_TEST_ROOT must start /var/lib/dawntrader/ic-sr-test" >&2; exit 64;; esac
fi
H=cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264
BYTES=854
CUR='{"sha256":"cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264","bytes":854,"version":3}'
SEALED=/var/lib/kd250/kd250-686-p1-20261223.sealed
SRC=$SEALED/phase9_predictive-learning.json
MANIFEST=/var/lib/kd250/kd250-686-p1-20261223.manifest.json
MANIFEST_SHA=d37a4534720028409caa2f01510ce0e645a6b928ef6f5c587f72278bd5afcb83
PM2_CWD_EXPECTED=/home/deploy/dawntrader
HERE=$(cd "$(dirname "$0")" && pwd)
LOADDIR=/home/deploy/ic686sr
MODULE_SHA=f23226ac3fbccacef18b1715fd4a82a240e800aaf0206e60bc23adfb1c218669   # cb572666b:server/core/archival/predictive-weights-state.ts blob

say()  { printf '%s %s\n' "$(date -u +%H:%M:%SZ)" "$*"; }
die()  { say "REFUSED: $*"; exit 2; }
sha()  { sha256sum "$1" | cut -d' ' -f1; }

# The directory's +i freezes which files are in the set; the member's own +i freezes its bytes. The
# content guarantee is still the digest and cmp below; these two say only what the flags say.
sealed_attrs() {
  lsattr -d "$SEALED" | cut -c1-22 | grep -q i || die "sealed directory is not +i"
  lsattr "$SRC" | cut -c1-22 | grep -q i || die "sealed member is not +i"
}

# The manifest is parsed, never substring-searched: the pin must be the sha256 FIELD of the one member whose
# id is the incumbent file, with bytes 854 (Langston 1585387394968846430; the same instrument as F5 (b)).
manifest_member() {
  local got; got=$(/usr/bin/python3 -c '
import json, sys
try:
    rows = [m for m in json.load(open(sys.argv[1]))["members"] if m.get("id") == sys.argv[2]]
except Exception as exc:
    print("unparsable: %s" % type(exc).__name__)
    sys.exit(0)
print("%d %s %s" % (len(rows), rows[0].get("sha256") if rows else "-", rows[0].get("bytes") if rows else "-"))
' "$MANIFEST" "$(basename "$SRC")") || die "custody manifest read failed"
  [ "$got" = "1 $H $BYTES" ] || die "custody manifest member $(basename "$SRC") reads '$got', not '1 $H $BYTES'"
}

pm2_cwd() {
  su - deploy -c '/usr/bin/pm2 jlist' | /usr/bin/python3 -c '
import json,sys
apps=[a for a in json.load(sys.stdin) if a.get("name")=="dawntrader"]
print(apps[0]["pm2_env"]["pm_cwd"] if len(apps)==1 else "")'
}

cmd_check() {
  [ "$(id -u)" = 0 ] || die "run as root"
  [ "$(sha "$MANIFEST")" = "$MANIFEST_SHA" ] || die "custody manifest digest is not $MANIFEST_SHA"
  manifest_member
  sealed_attrs
  [ "$(sha "$SRC")" = "$H" ] || die "sealed member digest is not $H"
  [ "$(stat -c %s "$SRC")" = "$BYTES" ] || die "sealed member is not $BYTES bytes"
  [ ! -e "$ROOT" ] && [ ! -L "$ROOT" ] || die "$ROOT already exists: never overwrite, read it back instead"
  local parent; parent=$(dirname "$ROOT")
  [ "$(stat -c %U:%G "$parent")" = deploy:deploy ] || die "$parent is not deploy:deploy"
  [ "$(realpath -s "$parent")" = "$(realpath "$parent")" ] && [ "$(realpath "$parent")" = "$parent" ] \
    || die "$parent has a symlinked component"
  local cwd; cwd=$(pm2_cwd)
  [ "$cwd" = "$PM2_CWD_EXPECTED" ] || die "pm2 pm_cwd is '$cwd', not $PM2_CWD_EXPECTED"
  case "$ROOT/" in "$cwd"/*) die "$ROOT is inside the PM2 cwd";; esac
  [ "$(findmnt -n -o FSTYPE -T "$parent")" = ext4 ] || die "$parent is not on a persistent ext4 filesystem"
  say "check PASS: manifest $MANIFEST_SHA names $H; sealed directory and member +i; member $BYTES B; $ROOT absent; parent deploy:deploy, no symlink, ext4, outside $cwd"
}

cmd_build() {
  cmd_check
  umask 077
  install -d -o deploy -g deploy -m 0700 "$ROOT" "$ROOT/generations"
  install -o deploy -g deploy -m 0600 "$SRC" "$ROOT/generations/$H.json"
  printf '%s' "$CUR" > "$ROOT/.current.json.tmp"
  chown deploy:deploy "$ROOT/.current.json.tmp"; chmod 0600 "$ROOT/.current.json.tmp"
  sync -f "$ROOT/.current.json.tmp"
  mv -T "$ROOT/.current.json.tmp" "$ROOT/current.json"
  sync -f "$ROOT"
  say "build done"
  cmd_readback
}

cmd_readback() {
  [ "$(id -u)" = 0 ] || die "run as root"
  local f fail=0
  for f in "$ROOT:drwx------" "$ROOT/generations:drwx------" "$ROOT/generations/$H.json:-rw-------" "$ROOT/current.json:-rw-------"; do
    local p=${f%%:*} want=${f#*:}
    local got; got="$(stat -c '%A %U:%G' "$p")"
    say "stat $p = $got"
    [ "$got" = "$want deploy:deploy" ] || { say "FAIL owner/mode of $p (want $want deploy:deploy)"; fail=1; }
  done
  [ "$(realpath -s "$ROOT")" = "$ROOT" ] && [ "$(realpath "$ROOT")" = "$ROOT" ] || { say "FAIL realpath"; fail=1; }
  say "realpath -s=$(realpath -s "$ROOT") realpath=$(realpath "$ROOT")"
  local cwd; cwd=$(pm2_cwd); say "pm2 pm_cwd=$cwd"
  case "$ROOT/" in "$cwd"/*) say "FAIL inside pm2 cwd"; fail=1;; esac
  [ "$(ls -A "$ROOT" | tr '\n' ' ')" = "current.json generations " ] || { say "FAIL root holds: $(ls -A "$ROOT" | tr '\n' ' ')"; fail=1; }
  [ "$(ls -A "$ROOT/generations")" = "$H.json" ] || { say "FAIL generations holds: $(ls -A "$ROOT/generations" | tr '\n' ' ')"; fail=1; }
  say "generation sha256=$(sha "$ROOT/generations/$H.json") bytes=$(stat -c %s "$ROOT/generations/$H.json")"
  [ "$(sha "$ROOT/generations/$H.json")" = "$H" ] && [ "$(stat -c %s "$ROOT/generations/$H.json")" = "$BYTES" ] || { say "FAIL generation"; fail=1; }
  cmp -s "$ROOT/generations/$H.json" "$SRC" || { say "FAIL generation differs from the sealed member"; fail=1; }
  printf '%s' "$CUR" | cmp -s - "$ROOT/current.json" || { say "FAIL current.json is not byte-exact to the r21 text"; fail=1; }
  say "current.json=$(cat "$ROOT/current.json")"
  # Held-mode load as deploy, read-only, with D's module at cb572666b and the committed regime stub.
  rm -rf "$LOADDIR"; install -d -o deploy -g deploy -m 0700 "$LOADDIR"
  [ "$(sha "$HERE/predictive-weights-state.cb572666b.ts")" = "$MODULE_SHA" ] || die "module copy is not the cb572666b blob"
  sed "s#'../../config/canonical-regime-strategy-map'#'./regime-list-stub'#" "$HERE/predictive-weights-state.cb572666b.ts" > "$LOADDIR/state.ts"
  [ "$(grep -c "'./regime-list-stub'" "$LOADDIR/state.ts")" = 1 ] || die "stub import not substituted"
  install -m 0644 "$HERE/regime-list-stub.ts" "$HERE/state_root_load.mts" "$LOADDIR/"
  chown deploy:deploy "$LOADDIR"/*
  # From the cwd D runs in, so case A measures the outside-cwd check there; ./state.ts resolves against
  # the importing module's URL, not the cwd (Langston strengthening 1, 1585369563938160661).
  su - deploy -c "cd $PM2_CWD_EXPECTED && PREDICTIVE_WEIGHTS_ROOT=$ROOT $PM2_CWD_EXPECTED/node_modules/.bin/tsx $LOADDIR/state_root_load.mts $H" \
    > "$LOADDIR.out" 2>&1 || true
  cat "$LOADDIR.out"
  grep -qx 'LOAD-VERDICT PASS' "$LOADDIR.out" || { say "FAIL held-mode load"; fail=1; }
  [ "$fail" = 0 ] || { say "readback FAIL; kept $LOADDIR and $LOADDIR.out"; exit 1; }
  rm -rf "$LOADDIR" "$LOADDIR.out"
  say "readback PASS"
}

# Read-only and never opens $ROOT, so it runs with the root present. The pin F5 writes to .env is compared
# against THIS record, not against current.json (procedure section 1 line 59; F5).
cmd_pin_receipt() {
  [ "$(id -u)" = 0 ] || die "run as root"
  local msha; msha=$(sha "$MANIFEST")
  [ "$msha" = "$MANIFEST_SHA" ] || die "custody manifest digest is $msha, not $MANIFEST_SHA"
  manifest_member
  sealed_attrs
  local ssha sbytes ver; ssha=$(sha "$SRC"); sbytes=$(stat -c %s "$SRC")
  [ "$ssha" = "$H" ] || die "sealed member digest is $ssha, not $H"
  [ "$sbytes" = "$BYTES" ] || die "sealed member is $sbytes bytes, not $BYTES"
  ver=$(/usr/bin/python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["_metadata"]["version"])' "$SRC") \
    || die "sealed member _metadata.version is unreadable"
  [ "$ver" = 3 ] || die "sealed member _metadata.version is $ver, not 3"
  say "PIN-RECEIPT utc=$(date -u +%Y-%m-%dT%H:%M:%SZ) manifest_sha256=$msha manifest_member=$(basename "$SRC") manifest_member_sha256=$H manifest_bytes=$BYTES member_sha256=$ssha member_bytes=$sbytes version=$ver pin=$H"
}

case "${1:-}" in
  check) cmd_check;; build) cmd_build;; readback) cmd_readback;; pin-receipt) cmd_pin_receipt;;
  *) echo "usage: $0 check|build|readback|pin-receipt" >&2; exit 64;;
esac
