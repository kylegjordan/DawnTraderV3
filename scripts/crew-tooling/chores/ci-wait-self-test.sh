#!/usr/bin/env bash
# Self-test for ci-wait.sh against a fake gh: every row of its exit table, including the non-success-non-failure case.
set -u
H=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
export CHORE_LEDGER="$W/ledger.jsonl" CI_WAIT_POLL=0
cd "$H"
cat > "$W/gh" <<'G'
#!/usr/bin/env bash
case "$1 $2" in
  "run list") if [ -n "${CI_REPLACEMENT:-}" ] && [ -f "$CI_REPLACEMENT" ]; then
      mv -f "$CI_REPLACEMENT" "$CI_RUNNING" || exit 1
    fi
    [ "$CASE" = norun ] && exit 0; [ "$CASE" = running ] && { echo "7 in_progress null"; exit 0; }
    case "$CASE" in superseded) echo "7 completed cancelled";; nojobs) echo "7 completed startup_failure";; *) echo "7 completed success";; esac;;
  "run view") case "$CASE" in superseded|nojobs) exit 0;; esac; N="TypeScript Check (baseline gate)"; C=success
    case "$CASE" in red) C=failure;; cancel) C=cancelled;; skip) C=skipped;; esac
    printf '%s\tsuccess\nTest Suite\t%s\nBuild\tsuccess\n' "$N" "$C"
    [ "$CASE" = extra ] && printf 'Lint\tsuccess\n'
    [ "$CASE" = missing ] || printf 'Docker Build\tsuccess\n'
    [ "$CASE" = old ] || printf 'Mutation tests (dt-sql)\tsuccess\nMutation tests (birth cap)\tsuccess\n'
    case "$CASE" in old|six) ;; *) printf 'Mutation tests (Token Watch P10)\tsuccess\n';; esac;;
esac
G
chmod +x "$W/gh"; export GH="$W/gh"; S=0123456789abcdef0123456789abcdef01234567; F=0
for c in green:0 red:1 running:2 norun:3 cancel:4 skip:4 extra:5 missing:5 old:5 six:5 superseded:6 nojobs:7; do
  CASE=${c%:*}; export CASE; bash ci-wait.sh $S 0 >/dev/null 2>&1; RC=$?
  [ "$RC" = "${c#*:}" ] && echo "PASS $CASE -> $RC" || { echo "FAIL $CASE -> $RC (want ${c#*:})"; F=1; }
done
# the summary line carries the count from REQ (B-CI-SPLIT-SLOW-TESTS): seven jobs since P-10, so 7/7
CASE=green; export CASE; OUT=$(bash ci-wait.sh $S 0 2>/dev/null | tail -1)
[ "$OUT" = "CI GREEN 7/7 $S" ] && echo "PASS summary -> $OUT" || { echo "FAIL summary -> $OUT"; F=1; }
HEAD_AT_WAIT=$(git rev-parse HEAD)
[ "$HEAD_AT_WAIT" != "$S" ] && tail -n 1 "$CHORE_LEDGER" | grep -q "\"head\":\"$HEAD_AT_WAIT\".*\"ci_target\":\"$S\"" &&
  echo 'PASS CI ledger records the waited-on commit separately from HEAD' || { echo 'FAIL CI ledger target'; F=1; }

tail -n 1 "$CHORE_LEDGER" | grep -q '"blob_attested":false' &&
  echo 'PASS ordinary path run does not certify its version' || { echo 'FAIL ordinary path fingerprint'; F=1; }

export REAL_GIT=$(command -v git)
cd "$W"
git init -q || exit 1
git -c user.name='CI fixture' -c user.email=ci-fixture@example.invalid commit --quiet --allow-empty -m fixture || exit 1
waiter=scripts/crew-tooling/chores/ci-wait.sh
launcher=scripts/crew-tooling/chores/run-pinned.sh
mkdir -p "$(dirname "$waiter")" "$W/bin"
cp "$H/_ledger.sh" "$H/run-pinned.sh" "$(dirname "$waiter")/"
{ echo 'echo "APPROVED CI SCRIPT EXECUTED"'; cat "$H/ci-wait.sh"; } > "$waiter"
LAUNCH_BLOB=$(git hash-object -w --no-filters "$waiter") || exit 1
INVOCATION=11111111111111111111111111111111
for outcome in running green; do
  CASE="$outcome" CHORE_LEDGER="$W" bash "$launcher" "$waiter" "$LAUNCH_BLOB" --receipt-id "$INVOCATION" "$S" 0 > "$W/no-receipt" 2>&1
  rc=$?
  [ "$rc" = 81 ] && grep -q "stage=receipt-write:.*invocation $INVOCATION" "$W/no-receipt" &&
    ! grep -q '^CI GREEN ' "$W/no-receipt" &&
    echo "PASS $outcome cannot claim a result without its ledger receipt" || { echo "FAIL $outcome receipt write"; F=1; }
done
printf 'exit 98\n' > "$W/mid-replacement"
CI_REPLACEMENT="$W/mid-replacement" CI_RUNNING="$waiter" bash "$launcher" "$waiter" "$LAUNCH_BLOB" --receipt-id "$INVOCATION" "$S" > "$W/ci-output" &&
  grep -qx 'exit 98' "$waiter" && grep -qx 'APPROVED CI SCRIPT EXECUTED' "$W/ci-output" &&
  tail -n 1 "$CHORE_LEDGER" | grep -q "\"script\":\"ci-wait\",\"blob\":\"$LAUNCH_BLOB\".*\"blob_attested\":true,\"invocation\":\"$INVOCATION\"" &&
  echo 'PASS pinned CI still certifies the executed version when the path changes during the wait' || { echo 'FAIL CI mid-run fingerprint'; F=1; }

cat > "$W/bin/git" <<'G'
#!/usr/bin/env bash
if [[ "$1" == cat-file && -f "$START_REPLACEMENT" ]]; then
  mv -f "$START_REPLACEMENT" "$START_WAITER" || exit 1
fi
exec "$REAL_GIT" "$@"
G
chmod +x "$W/bin/git"
printf 'exit 99\n' > "$W/start-replacement"
PATH="$W/bin:$PATH" START_REPLACEMENT="$W/start-replacement" START_WAITER="$waiter" \
  bash "$launcher" "$waiter" "$LAUNCH_BLOB" "$S" > "$W/ci-output" &&
  grep -qx 'exit 99' "$waiter" && grep -qx 'APPROVED CI SCRIPT EXECUTED' "$W/ci-output" &&
  tail -n 1 "$CHORE_LEDGER" | grep -q "\"script\":\"ci-wait\",\"blob\":\"$LAUNCH_BLOB\".*\"blob_attested\":true" &&
  echo 'PASS pinned CI ignores a replacement before the approved script is loaded' || { echo 'FAIL CI startup fingerprint'; F=1; }
exit $F
