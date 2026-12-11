#!/usr/bin/env bash
# self-test.sh - run self_test.py on both legs of the PM-down check, then prove the suite DISCRIMINATES: each
# mutation below breaks one decision the r2 review named, and the suite must FAIL on the mutated copy.
# A mutation that still passes means the case meant to catch it is not testing anything. Exit 1 on any miss.
set -u
D=$(cd "$(dirname "$0")" && pwd)
LAP="$D/pm-down-check.py"; HEL="$D/../../helsinki/pm-down-check-age"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
python "$D/self_test.py" --laptop "$LAP" --helsinki "$HEL" > "$T/base.txt" 2>&1
tail -1 "$T/base.txt"
grep -q '^ALL PASS$' "$T/base.txt" || { grep '^FAIL' "$T/base.txt"; echo "BASELINE FAILED"; exit 1; }

miss=0
mutate() {  # <leg laptop|helsinki> <name> <python expression old> <new>
  local leg=$1 name=$2 old=$3 new=$4 src dst
  if [ "$leg" = laptop ]; then src=$LAP; dst="$T/lap.py"; else src=$HEL; dst="$T/hel.py"; fi
  python - "$src" "$dst" "$old" "$new" <<'PY' || { echo "MUTATION $name: pattern not found once"; miss=1; return; }
import sys
s = open(sys.argv[1], encoding="utf-8").read()
if s.count(sys.argv[3]) != 1:
    sys.exit(1)
open(sys.argv[2], "w", encoding="utf-8").write(s.replace(sys.argv[3], sys.argv[4]))
PY
  local args=(--laptop "$LAP" --helsinki "$HEL")
  [ "$leg" = laptop ] && args=(--laptop "$dst" --helsinki "$HEL") || args=(--laptop "$LAP" --helsinki "$dst")
  if python "$D/self_test.py" "${args[@]}" > "$T/m.txt" 2>&1; then
    echo "MUTATION $name: SURVIVED (suite did not catch it)"; miss=1
  else
    echo "MUTATION $name: caught by $(grep '^FAIL' "$T/m.txt" | head -1 | cut -c6-60)"
  fi
}
mutate laptop   L-M1-C1-one-run-dead   'st["dead_streak"] >= 2'                 'st["dead_streak"] >= 1'
mutate laptop   L-M2-no-receipt        'ok = "sent id=" in out'                 'ok = True'
mutate laptop   L-M3-duty-substring    're.fullmatch(r"crew mode: (CLAUDE|CODEX)", l.strip())' 're.search(r"crew mode: (CLAUDE|CODEX)", l.strip())'
mutate laptop   L-M4-flag-unbounded    'FLAG_MAX_S = 8 * 86400'                 'FLAG_MAX_S = 80 * 86400'
mutate laptop   L-M5-recover-unchecked ' and leg_of.get(k) in legs'             ''
mutate laptop   L-M6-no-dedupe         'now - c["last"] >= REPEAT_S'            'True'
mutate laptop   L-M7-report-only-sends 'if a.report_only:
            out.append'                                                         'if False:
            out.append'
mutate laptop   L-M8-duty-from-mode    'pm = "transition" if names_pm else ("on" if "PM Claude" in on else "off")' 'pm = "transition" if names_pm else ("on" if mode == "CLAUDE" else "off")'
mutate laptop   L-M9-ignore-order      'pm = "transition" if names_pm else' 'pm = "transition" if False else'
mutate laptop   L-M10-state-unchecked  'or not str(csstate).isdigit() ' ''
mutate laptop   L-M11-stale-unnamed    'if flag == "stale":   '                'if False:   '
mutate laptop   L-M12-text-mode-wire   'data = inp.encode("utf-8") if'        'data = inp.replace(chr(10), chr(13) + chr(10)).encode("utf-8") if'
mutate laptop   L-M13-builder-recount  'recheck=False) for b in BUILDERS'      'recheck=True) for b in BUILDERS'
mutate laptop   L-M14-notify-always    '{" --notify" if notify else ""}'       '{" --notify"}'
mutate laptop   L-M15-recheck-zero     'RECHECK_DEFAULT_S = 40 '                'RECHECK_DEFAULT_S = 0 '
mutate laptop   L-M16-parser-unwired   'default=RECHECK_DEFAULT_S)'             'default=0)'
mutate helsinki H-M7-notify-always     '(["--notify"] if kind == "page" else [])' '["--notify"]'
mutate helsinki H-M6-stale-unnamed     "if flag == 'stale' else ''"             "if False else ''"
mutate helsinki H-M1-stale-window      'STALE_S = 90 * 60'                      'STALE_S = 900 * 60'
mutate helsinki H-M2-first-stamp       'for line in reversed(tail.splitlines()):' 'for line in tail.splitlines():'
mutate helsinki H-M3-flag-unbounded    'FLAG_MAX_S = 8 * 86400'                 'FLAG_MAX_S = 80 * 86400'
mutate helsinki H-M4-absent-resets     'st.setdefault("absent_since", now)'     'st["absent_since"] = now'
mutate helsinki H-M5-no-dedupe         'if now - ep["last"] >= REPEAT_S:'       'if True:'
[ $miss = 0 ] && echo "SELF-TEST PASS: baseline green, every mutation caught" || { echo "SELF-TEST FAIL"; exit 1; }
