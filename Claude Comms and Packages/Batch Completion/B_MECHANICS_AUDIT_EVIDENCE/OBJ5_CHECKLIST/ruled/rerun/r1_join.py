"""OBJ-5 R1 re-run, step 1: the mechanical join (method approved by Langston 1585439822535729264, conditions R1-a/b).

Usage: python -I r1_join.py <OBJ5_CHECKLIST dir> <out dir> [R1|R2]   (class, default R1; R2 added 2026-12-24 for the
R2 re-run, Langston 1585459897389293690: the same method, the same keys, the class's own items and count)

Every R1 item in the nine chunk inputs gets exactly two keys, derived from the script-printed item text and the
section's PIN line, never from a reader's judgement:
  callee key   file of the call + the awaited expression up to its argument list (`await X.y(` -> X.y;
               `await import('m')` -> import('m')); a `throw` item gets the key `throw <path:line>`.
  handler key  `catch <path:line>` from the item's own `try ..., catch ...` text;
               `finally of try <path:line>, then boundary <function @ path:line>` for `no catch (finally only)`;
               or `boundary <function @ path:line>` from the section's PIN line for `none to function boundary`.
  (an `await <name>` of a value, not a call, keys as `awaited value <name>`)
Refuses unless all 723 items (ruled.json's R1 count) carry exactly one key of each kind. Writes
R1_ITEMS.tsv (one row per item), R1_CALLEES.md and R1_HANDLERS.md (one row per distinct key, blanks for the
reader), and prints the counts AFTER the join.
"""
import json
import re
import sys
from pathlib import Path

HEAD = re.compile(r'^\*\*(R1|R2|R3|R4a|R4b|R5)\b')
PIN = re.compile(r'^PIN \S+ · function (.+) @ (\S+:\d+)$')
ITEM = re.compile(r'^  - (\S+:\d+) `(.*)` (→ (?:try \S+, (?:catch \S+|no catch \(finally only\))|none to function boundary)) · LANDS: ___ · SINK: ___ · R6: ___$')


def callee(path, text):
    f = path.rsplit(':', 1)[0]
    m = re.match(r'(?:return\s+)?await\s+import\((\S+?)\)', text)
    if m:
        return f'{f} import({m.group(1)})'
    m = re.match(r'(?:\S+\s*=\s*)?(?:return\s+)?await\s+([\w$.\[\]?!]+?)\s*(?:<[^(]*>)?\(', text)
    if m:
        return f'{f} {m.group(1)}'
    m = re.match(r'(?:\S+\s*=\s*)?(?:return\s+)?await\s+([\w$.]+)\s*;?$', text)
    if m:
        return f'{f} awaited value {m.group(1)}'
    if text.startswith('throw'):
        return f'throw {path}'
    return None


def main():
    root, out = Path(sys.argv[1]), Path(sys.argv[2])
    C = sys.argv[3] if len(sys.argv) > 3 else 'R1'
    assert C in ('R1', 'R2'), C
    ruled = json.loads((root / 'ruled' / 'ruled.json').read_text(encoding='utf-8'))['rows']
    expect = sum(len(r.get(C) or []) for r in ruled)
    rows, bad = [], []
    for ch in [f'C0{i}' for i in range(1, 10)]:
        anc = fn = cls = None
        n = 0
        for line in (root / 'ruled' / 'chunks' / f'{ch}_INPUT.md').read_text(encoding='utf-8').split('\n'):
            if line.startswith('## '):
                anc, fn, cls = line[3:].strip(), None, None
                continue
            pm = PIN.match(line)
            if pm and anc:
                fn = f'{pm.group(1)} @ {pm.group(2)}'
            m = HEAD.match(line)
            if m:
                cls, n = m.group(1), 0
                continue
            if line.startswith('**'):
                cls = None
                continue
            if cls != C or not line.startswith('  - ') or line.startswith('  - enumerated:'):
                continue
            n += 1
            im = ITEM.match(line)
            if not im:
                bad.append((ch, anc, n, 'item text', line[:160]))
                continue
            path, text, tail = im.groups()
            ck = callee(path, text)
            hm = re.match(r'→ try (\S+:\d+), catch (\S+:\d+)$', tail)
            if hm:
                hk = f'catch {hm.group(2)}'
            elif re.match(r'→ try (\S+:\d+), no catch \(finally only\)$', tail) and fn:
                hk = f'finally of try {tail.split()[2].rstrip(",")}, then boundary {fn}'
            elif tail == '→ none to function boundary' and fn:
                hk = f'boundary {fn}'
            else:
                hk = None
            if ck is None or hk is None:
                bad.append((ch, anc, n, 'callee' if ck is None else 'handler', line[:160]))
                continue
            rows.append((ch, anc, n, path, ck, hk))
    for b in bad:
        print('UNJOINED', *b)
    assert not bad, f'{len(bad)} {C} items unjoined'
    assert len(rows) == expect, f'{len(rows)} {C} items joined, ruled.json declares {expect}'
    callees = sorted({r[4] for r in rows})
    handlers = sorted({r[5] for r in rows})
    out.mkdir(parents=True, exist_ok=True)
    (out / f'{C}_ITEMS.tsv').write_text(
        'chunk\tanchor\titem\tcall\tcallee\thandler\n' + ''.join('\t'.join(map(str, r)) + '\n' for r in rows),
        encoding='utf-8', newline='\n')
    by = lambda k, i: sum(1 for r in rows if r[i] == k)
    (out / f'{C}_CALLEES.md').write_text(
        f'# {C} callee table · {len(callees)} callees over {len(rows)} items\n\n'
        + ''.join(f'## {c}\nitems: {by(c, 4)}\nREACHES THE CALL: ___\n\n' for c in callees), encoding='utf-8', newline='\n')
    (out / f'{C}_HANDLERS.md').write_text(
        f'# {C} handler table · {len(handlers)} landing places over {len(rows)} items\n\n'
        + ''.join(f'## {h}\nitems: {by(h, 5)}\nLANDS: ___\nSINK: ___\nR6: ___\nEXCEPTION: ___\n\n' for h in handlers),
        encoding='utf-8', newline='\n')
    nb = sum(1 for h in handlers if not h.startswith('catch'))
    print(f'{C} items joined {len(rows)} of {expect} · unjoined 0 · callees {len(callees)} · '
          f'handlers {len(handlers)} (catch {len(handlers) - nb}, boundary or finally-then-boundary {nb})')


if __name__ == '__main__':
    main()
