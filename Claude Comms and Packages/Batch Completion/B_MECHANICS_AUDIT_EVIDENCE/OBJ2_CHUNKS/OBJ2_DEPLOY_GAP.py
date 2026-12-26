"""OBJ-2 deploy-gap pre-mark (Langston ruling 1586415509199523880, item 2).

For every class-A row, compares the pin (8c8b46bf6) with the deployed sha read from staging
(bf656884c, stamped by the caller) and marks the row's LIVE-KEY leg:
  READABLE    - site file identical at both shas AND the key's seed is present at the deployed sha
  STAMPED     - site file changed in the gap, key seeded at the deployed sha: the live read is a
                Dec-7 runtime against a Dec-26 tree; usable, stamped with the read time
  UNREADABLE  - zero live rows AND (site file ADDED in the gap, or the key unseeded at the
                deployed sha but seeded at the pin): a live-key zero is not a measurement
                (#661 leg 3); out of the A-vs-B denominator for any disagreement resting on it
  ZERO-UNSEEDED - zero live rows, unseeded at the deployed sha AND at the pin: an ordinary
                state (by design, or a runtime writer); scored, hand-check the intent
                (seeded_at_pin column added after Langston 1586424724697649218 correction 1, A083)
  UNPARSED    - module not resolvable from the call text: hand-check only where a disagreement
                rests on the live-key leg
  A live row is presence evidence on its own: any row with live_rows > 0 is READABLE/STAMPED.
Ancestry is the instrument, not dates. Seeds are used only as the schema-presence control.

usage: python OBJ2_DEPLOY_GAP.py <pin-checkout> <deployed-sha> <read-time-utc>
writes OBJ2_DEPLOY_GAP.tsv next to this file.
"""
import csv, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PIN_DIR, DEPLOYED, READ_AT = sys.argv[1], sys.argv[2], sys.argv[3]
PIN = '8c8b46bf6'


def git(*a):
    r = subprocess.run(['git', '-C', PIN_DIR] + list(a), capture_output=True, text=True, encoding='utf-8')
    return r.returncode, r.stdout, r.stderr


rc, _, err = git('merge-base', '--is-ancestor', DEPLOYED, PIN)
assert rc == 0, 'deployed sha is not an ancestor of the pin: ' + err
status = {}
rc, out, err = git('diff', '--name-status', DEPLOYED, PIN, '--', 'server/')
assert rc == 0, err
for ln in out.splitlines():
    p = ln.split('\t')
    status[p[-1]] = 'added' if p[0].startswith('A') else 'changed'

live = {}
with open(os.path.join(HERE, 'OBJ2_LIVE_KEYS.csv'), encoding='utf-8') as f:
    for r in csv.DictReader(f):
        live.setdefault((r['module_name'], r['constant_name']), 0)
        live[(r['module_name'], r['constant_name'])] += 1
live_mod = {m for (m, _) in live}

CALL = re.compile(r"\(\s*(?:'([a-z0-9_.]+)'|([A-Z][A-Z0-9_]+)|`([a-z0-9_.]+)\$\{[^}]*\}`)\s*,\s*(?:'([A-Za-z0-9_]+)'|([A-Z][A-Z0-9_]+)|([^,)]+))?")
SQL = re.compile(r"module_name\s*=\s*'([a-z0-9_.]+)'")


def resolve_ident(src, name):
    pat = r"(?:const|let)\s+" + name + r"\s*(?::\s*\w+)?\s*=\s*'([A-Za-z0-9_.]+)'"
    m = re.search(pat, src)
    if m:
        return m.group(1)
    rc, out, err = git('grep', '-h', '-E', 'export const ' + name + r'\s*(:\s*\w+)?\s*=', PIN, '--', 'server/')
    assert rc in (0, 1), err
    m = re.search(pat, out)            # an imported constant: resolve it from its export at the pin
    return m.group(1) if m else ''


def parse(src, text, accessor):
    s = SQL.search(text)
    if s:
        return s.group(1), 'DYNAMIC'
    seg = text[text.find(accessor):] if accessor in text else text
    m = CALL.search(seg)
    if not m:
        return '', ''
    mod = m.group(1) or (resolve_ident(src, m.group(2)) if m.group(2) else '') or ((m.group(3) + '*') if m.group(3) else '')
    const = m.group(4) or (resolve_ident(src, m.group(5)) if m.group(5) else '') or 'DYNAMIC'
    return mod, const
seed_cache = {}


def seeded(token, ref=None):
    ref = ref or DEPLOYED
    if (token, ref) not in seed_cache:
        rc, out, err = git('grep', '-l', '-F', token, ref, '--', 'drizzle/')
        assert rc in (0, 1), err
        seed_cache[(token, ref)] = bool(out.strip())
    return seed_cache[(token, ref)]


# positive and negative controls, run before the population
assert seeded('b67_1_btc_dominance_weight'), 'control: a long-seeded key must read as seeded'
assert seeded('settings_max_age_ms', PIN) and not seeded('settings_max_age_ms'), 'control: a key seeded inside the gap must read seeded at the pin only'
rc, _, _ = git('merge-base', '--is-ancestor', 'e940b9585', DEPLOYED)
assert rc == 1, 'control: retry-storm commit must be outside the deployed sha'

rows = []
for q in sorted(os.listdir(os.path.join(HERE, 'inputs'))):
    with open(os.path.join(HERE, 'inputs', q), encoding='utf-8') as f:
        for r in csv.DictReader(f, delimiter='\t'):
            path = os.path.join(PIN_DIR, r['file'])
            src = open(path, encoding='utf-8').read()
            lines = src.split('\n')
            text = ' '.join(x.strip() for x in lines[int(r['line']) - 1:int(r['line']) + 3])
            mod, const = parse(src, text, r['accessor'])
            fstat = status.get(r['file'], 'same')
            if not mod:
                nlive, seed, seedp = '?', 'unknown', 'unknown'
            else:
                if mod.endswith('*'):
                    pre = mod[:-1]
                    nlive = str(sum(v for (mm, _), v in live.items() if mm.startswith(pre)))
                    tok = "'" + pre
                elif const == 'DYNAMIC':
                    nlive = str(sum(v for (mm, _), v in live.items() if mm == mod))
                    tok = "'" + mod + "'"
                else:
                    nlive = str(live.get((mod, const), 0))
                    tok = const
                seed = 'y' if seeded(tok) else 'n'
                seedp = 'y' if seeded(tok, PIN) else 'n'
            if not mod:
                leg = 'UNPARSED'          # hand-check only if a disagreement rests on the live-key leg
            elif nlive != '0':
                leg = 'READABLE' if fstat == 'same' else 'STAMPED'   # a live row is presence evidence itself
            elif fstat == 'added' or (seed == 'n' and seedp == 'y'):
                leg = 'UNREADABLE'        # reading code or seed arrives inside the gap: a zero is no measurement (#661 leg 3)
            elif seed == 'n':
                leg = 'ZERO-UNSEEDED'     # unseeded at deployed AND pin: an ordinary state by design or a runtime writer; hand-check (Langston 1586424724697649218, A083)
            else:
                leg = 'READABLE' if fstat == 'same' else 'STAMPED'
            rows.append([q[:3], r['id'], r['file'], fstat, mod, const, nlive, seed, seedp, leg])

with open(os.path.join(HERE, 'OBJ2_DEPLOY_GAP.tsv'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('# pin %s; deployed %s read from staging dt-deploy record at %s; ancestry checked\n' % (PIN, DEPLOYED, READ_AT))
    f.write('chunk\tid\tfile\tfile_at_deployed\tmodule\tconstant\tlive_rows\tseeded_at_deployed\tseeded_at_pin\tlive_key_leg\n')
    for r in rows:
        f.write('\t'.join(r) + '\n')
from collections import Counter
print(len(rows), Counter(r[9] for r in rows), Counter(r[3] for r in rows))
print('unparsed:', [r[1] for r in rows if not r[4]])
