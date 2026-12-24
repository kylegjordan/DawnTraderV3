"""OBJ-5 R1 re-pass, parts C and D: build the blank per-item forms (Langston 1585465971458576556).

Usage: python -I r1_repass_items.py <OBJ5_CHECKLIST dir> [--write]

Re-derives the item set from the tables AS RE-PASSED (parts A and B written):
  C. per-item answers (R1_PERITEM_P*_FILLED.md) whose LANDS names any landing lettered R or S;
  D. FORM-E1 items: the callee reads `no` or `partly` in the re-passed callee table, and the item's
     current answer is in throw form (T, or "-> R3").
Each blank carries the call site and the RE-PASSED callee answer, and nothing from the old answers:
no handler-row line (it was a pre-test answer), no old LANDS. Grouped under the handler heading so
the reader knows where to look. Split into parts of at most PART items; a part never splits a handler.
Prints the counts; with --write, writes REPASS_C_PART<n>.md and REPASS_C_KEYS.tsv beside this script.
"""
import csv
import re
import sys
from pathlib import Path

LET = re.compile(r'(?<![\w/.\-])([PSRT]):\s')
TAG = re.compile(r'\s*\[re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A\]')
PART = 110


def letters(text):
    return LET.findall(text)


def sections(path, keys):
    out, cur = {}, None
    for line in path.read_text(encoding='utf-8').split('\n'):
        if line.startswith('## '):
            cur = line[3:].strip()
            out[cur] = {}
        elif cur is not None and ':' in line and line.split(':', 1)[0] in keys:
            out[cur][line.split(':', 1)[0]] = line.split(':', 1)[1].strip()
    return out


def main():
    rr = Path(sys.argv[1]) / 'ruled' / 'rerun'
    callees = sections(rr / 'R1_CALLEES_FILLED.md', {'REACHES THE CALL', 'items'})
    hands = sections(rr / 'R1_HANDLERS_FILLED.md', {'LANDS', 'items'})
    per = {}
    for f in sorted(rr.glob('R1_PERITEM_P*_FILLED.md')):
        key = None
        for line in f.read_text(encoding='utf-8').split('\n'):
            m = re.match(r'^### (C0\d) (.+) · item (\d+)$', line)
            if m:
                key = (m.group(1), m.group(2), int(m.group(3)))
            elif key and line.startswith('LANDS:'):
                per[key] = line
                key = None
    items = list(csv.DictReader(open(rr / 'R1_ITEMS.tsv', encoding='utf-8'), delimiter='\t'))
    assert len(items) == 723 and len(callees) == 116 and len(hands) == 66, (len(items), len(callees), len(hands))

    def ckind(c):
        return callees[c]['REACHES THE CALL'].split(':', 1)[0].strip().lower()

    why = {}
    for it in items:
        key = (it['chunk'], it['anchor'], int(it['item']))
        if key in per and set(letters(per[key].split(' · SINK:', 1)[0])) & {'R', 'S'}:
            why.setdefault(key, []).append('C')
        if ckind(it['callee']) in ('no', 'partly'):
            ans = per[key] if key in per else 'LANDS: ' + hands[it['handler']].get('LANDS', '')
            if letters(ans.split(' · SINK:', 1)[0])[:1] == ['T'] or re.match(r'^LANDS:\s*(T\b|→\s*R3|->\s*R3)', ans):
                why.setdefault(key, []).append('D')
    sel = [it for it in items if (it['chunk'], it['anchor'], int(it['item'])) in why]
    nC = sum('C' in v for v in why.values())
    nD = sum('D' in v for v in why.values())
    nb = sum(set(v) == {'C', 'D'} for v in why.values())
    print(f'C {nC} · D {nD} · both {nb} · items to re-read {len(sel)}')

    byh = {}
    for it in sel:
        byh.setdefault(it['handler'], []).append(it)
    parts, cur = [], []
    for h in sorted(byh):
        if cur and sum(len(byh[x]) for x in cur) + len(byh[h]) > PART:
            parts.append(cur)
            cur = []
        cur.append(h)
    if cur:
        parts.append(cur)
    print('parts:', [sum(len(byh[h]) for h in p) for p in parts])

    if '--write' in sys.argv:
        with open(rr / 'REPASS_C_KEYS.tsv', 'w', encoding='utf-8', newline='\n') as k:
            k.write('part\tchunk\tanchor\titem\twhy\n')
            for n, p in enumerate(parts, 1):
                out = [f'# R1 re-pass C/D · part {n} of {len(parts)} · {sum(len(byh[h]) for h in p)} items '
                       f'(Langston 1585465971458576556)\n']
                for h in p:
                    out.append(f'## {h}')
                    for it in byh[h]:
                        key = (it['chunk'], it['anchor'], int(it['item']))
                        ans = TAG.sub('', callees[it['callee']]['REACHES THE CALL'])
                        out.append(f"### {it['chunk']} {it['anchor']} · item {it['item']}")
                        out.append(f"call: {it['call']} · callee {it['callee']}: {ans}")
                        out.append('LANDS: ___ · SINK: ___ · R6: ___')
                        k.write(f"{n}\t{it['chunk']}\t{it['anchor']}\t{it['item']}\t{'+'.join(why[key])}\n")
                    out.append('')
                (rr / f'REPASS_C_PART{n}.md').write_text('\n'.join(out), encoding='utf-8', newline='\n')
        print('written')


if __name__ == '__main__':
    main()
