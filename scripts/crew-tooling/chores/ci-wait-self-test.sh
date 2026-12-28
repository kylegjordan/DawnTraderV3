#!/usr/bin/env bash
# Self-test for ci-wait.sh against a fake gh: every row of its exit table, including the non-success-non-failure case.
set -u
H=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
export CHORE_LEDGER="$W/ledger.jsonl" CI_WAIT_POLL=0
cd "$H"
cat > "$W/gh" <<'G'
#!/usr/bin/env bash
case "$1 $2" in
  "run list") [ "$CASE" = norun ] && exit 0; [ "$CASE" = running ] && { echo "7 in_progress null"; exit 0; }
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
exit $F
