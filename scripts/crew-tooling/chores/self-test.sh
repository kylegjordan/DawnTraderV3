#!/usr/bin/env bash
# B-WORKFLOW-TRIM OBJ-1 proof: stage.sh + commit-push.sh against a throwaway repo and bare origin.
# usage: bash scripts/crew-tooling/chores/self-test.sh   -> PASS/FAIL per case, exit 0 only if all pass.
set -u
H=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); export CHORE_LEDGER="$W/ledger.jsonl"; E="$W/err"
git init -q --bare "$W/origin.git"; git clone -q "$W/origin.git" "$W/a" 2>"$E"
cd "$W/a"; git config user.email t@t; git config user.name t; git checkout -q -b main
echo x > f1; echo y > f2; git add f1 f2; git commit -q -m init; git push -q -u origin main
F=0; t() { if [ "$2" = "$3" ]; then echo "PASS $1"; else echo "FAIL $1 (exit $2, want $3)"; F=1; fi; }
echo m > "$W/msg"
echo x2 > f1; bash "$H/stage.sh" f1 >/dev/null; bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null
t "a clean run pushes" $? 0
[ "$(git ls-remote origin main | cut -f1)" = "$(git rev-parse HEAD)" ] && [ "$(git log -1 --name-only --format= HEAD)" = f1 ] && echo "PASS a pushed exactly f1" || { echo "FAIL a content"; F=1; }
echo y2 > f2; git add f2; echo x3 > f1; bash "$H/stage.sh" f1 >/dev/null 2>"$E"; t "b foreign staged path refused" $? 68
git reset -q --hard
bash "$H/stage.sh" f1 >/dev/null 2>"$E"; t "b2 nothing to commit refused" $? 70
echo x3 > f1; bash "$H/stage.sh" f1 >/dev/null; echo z > f2; git add f2; bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null 2>"$E"; t "c index changed after read refused" $? 73
git reset -q f2; git checkout -q -- f2
bash "$H/stage.sh" f1 >/dev/null; echo x4 > f1; bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null 2>"$E"; t "c2 file edited after read refused" $? 74
git reset -q --hard
echo READ > f1; bash "$H/stage.sh" f1 >/dev/null; RB=$(git rev-parse :f1); echo SNEAKED > f1
bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ "$(git rev-parse HEAD:f1)" != "$(git hash-object f1)" ] && [ $RC = 74 ] && echo "PASS e worktree changed after read: nothing unread committed" || { echo "FAIL e"; F=1; }
git checkout -q -- f1; bash "$H/stage.sh" f1 >/dev/null; bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null
[ "$(git rev-parse HEAD:f1)" = "$RB" ] && echo "PASS e2 committed blob equals the blob that was read" || { echo "FAIL e2"; F=1; }
echo READ2 > f1; bash "$H/stage.sh" f1 >/dev/null
CHORE_SELFTEST=1 CHORE_TEST_BETWEEN='echo RACE > f1; git add f1' bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ $RC = 78 ] && [ "$(git rev-list --count origin/main..HEAD)" = 1 ] && echo "PASS f change between gate and commit: refused before push" || { echo "FAIL f ($RC)"; F=1; }
git reset -q --hard origin/main
git clone -q -b main "$W/origin.git" "$W/b" 2>"$E"; (cd "$W/b"; git config user.email t@t; git config user.name t; echo q > f3; git add f3; git commit -q -m b; git push -q)
echo x5 > f1; bash "$H/stage.sh" f1 >/dev/null 2>"$E"; t "d behind origin refused" $? 67
git reset -q --hard; git pull -q --rebase origin main 2>"$E"
mkdir -p .claude; printf '%s' '{"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"grep -q \"$GUARD_WORD\" && { echo refused-by-test >&2; exit 2; } || exit 0"}]}]}}' > .claude/settings.local.json
echo x6 > f1; bash "$H/stage.sh" f1 >/dev/null 2>"$E"; H0=$(git rev-parse HEAD)
GUARD_WORD="git commit" bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ $RC = 79 ] && [ "$(git rev-parse HEAD)" = "$H0" ] && grep -q refused-by-test "$E" && echo "PASS g a guard refusing the inner commit stops it: nothing committed" || { echo "FAIL g ($RC)"; F=1; }
GUARD_WORD="git push" bash "$H/commit-push.sh" "$W/msg" f1 >/dev/null 2>"$E"; RC=$?
[ $RC = 79 ] && [ "$(git rev-list --count origin/main..HEAD)" = 1 ] && echo "PASS h a guard refusing the inner push stops it: committed locally, not pushed" || { echo "FAIL h ($RC)"; F=1; }
git reset -q --hard origin/main
# j: a guard past its registered limit refuses AND its grandchild is stopped. The grandchild writes a marker 4 s in; the limit is 1 s.
echo 'setTimeout(()=>require("fs").writeFileSync(process.argv[2],"x"),4000)' > "$W/grand.js"
echo 'require("child_process").spawnSync("node",[process.argv[2],process.argv[3]])' > "$W/parent.js"
M() { command -v cygpath >/dev/null && cygpath -m "$1" || echo "$1"; }
command -v cygpath >/dev/null && WIN=1 || WIN=0
J() { printf '{"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"node %s %s %s","timeout":%s}]}]}}' "$(M "$W/parent.js")" "$(M "$W/grand.js")" "$(M "$W")/$1" "$2" > .claude/settings.local.json; node "$H/run-guards.mjs" "$(M "$W/a")" "git push" 2>"$E"; }
J mark1 1; RC=$?; sleep 6
gone() { [ ! -e "$W/$1" ] || { [ $WIN = 0 ] && echo "SKIP $2 survivor check (the tree kill is Windows-only)"; }; }
[ $RC = 2 ] && grep -q ETIMEDOUT "$E" && gone mark1 j && echo "PASS j a guard past its limit refuses and leaves no process behind" || { echo "FAIL j ($RC, marker $(ls "$W" | grep -c mark1))"; F=1; }
J mark2 20; RC=$?
[ $RC = 0 ] && [ -e "$W/mark2" ] && echo "PASS j2 control: with a longer registered limit the same guard finishes" || { echo "FAIL j2 ($RC)"; F=1; }
rm -rf .claude
# k: the tsc push gate's own layer, with a stand-in comparator and a copy of the gate whose only change is a 1 s limit.
echo 'let a=1' > k.ts; git add k.ts; git commit -q -m k; mkdir -p "$W/p/scripts"; C="$W/p/scripts/check-tsc-baseline.mjs"
G="$H/../../../.claude/hooks/guard-push-tsc-baseline.mjs"; sed 's/COMPARATOR_MS = 360 \* 1000/COMPARATOR_MS = 1000/' "$G" > "$W/gate.mjs"
grep -q 'COMPARATOR_MS = 1000' "$W/gate.mjs" || { echo "FAIL k the limit line was not found in the gate"; F=1; }
K() { printf '{"tool_name":"Bash","tool_input":{"command":"git push"}}' | CLAUDE_PROJECT_DIR="$(M "$W/p")" node "$(M "$1")" >/dev/null 2>"$E"; }
# through a shell, as the real check runs npx: a plain node child would die with its parent on Windows and prove nothing.
printf 'import{execSync}from"node:child_process";execSync("node %s %s")' "$(M "$W/grand.js")" "$(M "$W/mark3")" > "$C"
K "$W/gate.mjs"; RC=$?; sleep 6
[ $RC = 2 ] && grep -q 'timed out after' "$E" && gone mark3 k && echo "PASS k a type check past the gate's limit refuses and leaves no process behind" || { echo "FAIL k ($RC, marker $(ls "$W" | grep -c mark3))"; F=1; }
echo 'process.exit(0)' > "$C"; K "$G"; t "k2 a passing type check allows the push" $? 0
echo 'process.exit(1)' > "$C"; K "$G"; t "k3 a failing type check refuses" $? 2
rm "$C"; K "$G"; t "k4 a missing type check refuses" $? 2
git reset -q --hard origin/main
# post.sh argument refusals (Langston r3 C-2/C-3); each refuses before any network step; a hang fails at the 10 s timeout.
timeout 10 bash "$H/post.sh" --sender >/dev/null 2>&1; t "i1 post.sh dangling --sender refused, no hang" $? 64
timeout 10 bash "$H/post.sh" --sender "PM Claude" --notifyy f1 >/dev/null 2>&1; t "i2 post.sh unknown option refused" $? 64
timeout 10 bash "$H/post.sh" --sender "PM Claude" f1 f2 >/dev/null 2>&1; t "i3 post.sh second file refused" $? 64
L=$(wc -l < "$CHORE_LEDGER"); [ "$L" -ge 8 ] && echo "PASS ledger has $L lines" || { echo "FAIL ledger $L lines"; F=1; }
rm -rf "$W"; exit $F
