"""Reconcile the census trial's per-cell not-reached population (nr_mech_trial.py, 1,439) with path_check.py's
(1,648 at pc66). Same cards, same split on ' · '; each not-reached clause path_check counts is put in exactly one
bucket by the first trial rule that would have dropped it. Run from the rerun folder: python RECONCILE_1439_1648.py"""
import re, glob
from pathlib import Path
from collections import Counter
import importlib.util
spec = importlib.util.spec_from_file_location('pc', 'path_check.py'); pc = importlib.util.module_from_spec(spec); spec.loader.exec_module(pc)
OLD_RL = re.compile(r'\s*-\s+[AB]\d+\s+([\w./-]+\.\w+:\d+)\s')
NEW_RL = re.compile(r'\s*-\s+[AB]\d+\s+(?:[^`:]*?\s)?([\w./-]+\.\w+:\d+)\s')
OLD_KEY = re.compile(r'([\w/]+(?: \([^)]*\))?):\s*(.*)')
NEW_KEY = re.compile(r'((?:F\d+|PS)(?:,F\d+)*(?:/F\d+)*(?: \([^)]*\))?):\s*(.*)')
b = Counter()
for p in sorted(glob.glob('PATH_CARDS_C0*_FILLED.md')):
    for l in Path(p).read_text(encoding='utf-8').splitlines():
        m = pc.RD.match(l)
        if not m: continue
        pcm = re.search(r'\[per-cell: (.*)\]', m.group(2))
        if not pcm: continue
        old_rl, new_rl = OLD_RL.match(l), NEW_RL.match(l)
        for cl in pcm.group(1).split(' · '):
            if cl.startswith('converge at '): continue
            nk = NEW_KEY.match(cl)
            body = re.sub(r'^fill state \([a-z]\):\s*', '', nk.group(2)) if nk else cl
            if not body.startswith('not reached'): continue
            if not nk and not cl.startswith('not reached'): continue
            # path_check counts this clause (a located not-reached; unlocated ones are FAILs, none at pc64)
            if not old_rl:
                b['trial skipped the row: read loc follows a label (B-row field name), old row regex missed it'] += 1
            elif not nk:
                b['trial dropped: keyless clause after a converge marker'] += 1
            elif not OLD_KEY.match(cl):
                b['trial dropped: multi-fork key (F1,F2 ...)'] += 1
            else:
                b['in both'] += 1
tot = sum(b.values())
for k, v in b.most_common(): print(f'{v:5d}  {k}')
print(f'{tot:5d}  path_check per-cell not-reached total')
