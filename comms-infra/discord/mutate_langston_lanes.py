#!/usr/bin/env python3
"""B-LANGSTON-TWO-WORKERS (#1248): mutation runner for the lane rules. Each mutation breaks one rule in
langston_queue.py; the lane suite must FAIL (non-zero exit) for every one. Judged by exit code, never by
grepping output (a crashing mutant prints no FAIL line). Restores the file on exit.
Run from comms-infra/discord/: python3 mutate_langston_lanes.py  (exit 0 = every mutation caught)"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC_PATH = os.path.join(HERE, "langston_queue.py")
SUITE = os.path.join(HERE, "test_langston_lanes.py")

MUTATIONS = {
    "no id gets its own lane per task": (
        "    return SHARED_LANE\n\n\nclass LaneTaskQueue",
        "    return \"solo:\" + str(task.get(\"message_id\"))\n\n\nclass LaneTaskQueue"),
    "two ids: first id wins": ("    if len(ids) == 1:\n", "    if len(ids) >= 1:\n"),
    "escalation keyed by template alone": ("return \"alert:\" + repr(tuple(k))", "return \"alert:\" + repr(k[0])"),
    "a quoted line counts as the opening": ("if not t or t.startswith(\">\"):", "if not t:"),
    "a taken task does not hold its lane": ("        self.running[task[\"_lane\"]] = worker\n", "        pass\n"),
    # the two prefix guards are redundant by design (a greedy tail AND a right-hand lookahead), so this
    # mutation removes BOTH; removing one alone is expected to survive.
    "ids matched as prefixes (non-greedy tail AND no lookahead)": [
        ("(?:[-_][A-Za-z0-9]+)*)|", "(?:[-_][A-Za-z0-9]+)*?)|"),
        ("    r\"(?![A-Za-z0-9_-])\")", "    r\"\")")],
    "no right-hand boundary": ("    r\"(?![A-Za-z0-9_-])\")", "    r\"\")"),
    "release does not free the lane": ("            self.running.pop(task.get(\"_lane\"), None)\n", "            pass\n"),
    "flags ignored": ("                if may_take is None or may_take(worker):\n", "                if True:\n"),
    # Step 9 (2026-12-27): the file-name rule, Langston C-2 and C-3 (1586839138186043543).
    "a slash in the token is not a path": ('    if "/" in token or "\\\\" in token:\n', '    if "\\\\" in token:\n'),
    "a backslash in the token is not a path": ('    if "/" in token or "\\\\" in token:\n', '    if "/" in token:\n'),
    "no extension check": ("    return bool(rest) and _FILE_EXT_RE.fullmatch(rest) is not None\n",
                           "    return False\n"),
    "a digit-first extension counts": ('_FILE_EXT_RE = re.compile(r"\\.[A-Za-z][A-Za-z0-9]{0,7}")',
                                       '_FILE_EXT_RE = re.compile(r"\\.[A-Za-z0-9]{1,8}")'),
    "path candidates kept (findall, no filter)": (
        "    return {normalise_batch_id(m.group(1)) for m in _BATCH_ID_RE.finditer(line) "
        "if not _is_path_candidate(line, m)}",
        "    return {normalise_batch_id(g) for g in _BATCH_ID_RE.findall(line)}"),
    "no trailing punctuation strip": (
        '    core = _LINE_CITE_RE.sub("", token.rstrip(_TOKEN_TAIL_PUNCT)).rstrip(_TOKEN_TAIL_PUNCT)',
        '    core = token'),
    "no line-cite strip": (
        '    core = _LINE_CITE_RE.sub("", token.rstrip(_TOKEN_TAIL_PUNCT)).rstrip(_TOKEN_TAIL_PUNCT)',
        '    core = token.rstrip(_TOKEN_TAIL_PUNCT)'),
    "a line cite's range part not stripped": ('_LINE_CITE_RE = re.compile(r":[0-9]+(?:-[0-9]+)?$")',
                                              '_LINE_CITE_RE = re.compile(r":[0-9]+$")'),
    "opening not whitespace-normalised": ('    line = " ".join(opening_line(text).split())\n',
                                          '    line = opening_line(text)\n'),
}


def main():
    src = open(SRC_PATH, encoding="utf-8").read()
    survived = []
    try:
        for name, pairs in MUTATIONS.items():
            pairs = pairs if isinstance(pairs, list) else [pairs]
            mutated = src
            if any(src.count(a) != 1 for a, _b in pairs):
                print(f"NOT APPLIED (an anchor is not unique): {name}")
                survived.append(name)
                continue
            for a, b in pairs:
                mutated = mutated.replace(a, b)
            open(SRC_PATH, "w", encoding="utf-8").write(mutated)
            r = subprocess.run([sys.executable, SUITE], capture_output=True, text=True, timeout=120)
            print(("CAUGHT   " if r.returncode != 0 else "SURVIVED ") + name)
            if r.returncode == 0:
                survived.append(name)
    finally:
        open(SRC_PATH, "w", encoding="utf-8").write(src)
    print(f"\n{len(MUTATIONS) - len(survived)}/{len(MUTATIONS)} caught")
    sys.exit(0 if not survived else 1)


if __name__ == "__main__":
    main()
