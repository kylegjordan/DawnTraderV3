"""Reconcile the census trial's per-cell not-reached population (nr_mech_trial.py) with path_check.py's, as a SET
JOIN on clause identity (card file, line number, clause index), not by count (Langston 1585721034718585087).
TRIAL side: nr_mech_trial.py's selection, copied verbatim (its row regex, its key regex, its 'not reached' test).
CHECKER side: path_check.py's per-cell selection (labelled-row regex, F/PS keys, converge-keyless clauses).
Each checker clause the trial does not hold is bucketed by the first trial rule that dropped it.
Run from the rerun folder: python RECONCILE_1439_1648.py   (1,439 / 1,648 were the census-time and pc66 totals;
the cards have been hand-fixed since, so the printed totals are for the cards as they stand.)"""
import re, glob
from pathlib import Path
from collections import Counter
import importlib.util
spec = importlib.util.spec_from_file_location('pc', 'path_check.py'); pc = importlib.util.module_from_spec(spec); spec.loader.exec_module(pc)
OLD_RL = re.compile(r'\s*-\s+[AB]\d+\s+([\w./-]+\.\w+:\d+)\s')                       # nr_mech_trial.py, verbatim
OLD_KEY = re.compile(r'([\w/]+(?: \([^)]*\))?):\s*(.*)')                               # nr_mech_trial.py, verbatim
NEW_RL = re.compile(r'\s*-\s+[AB]\d+\s+(?:[^`:]*?\s)?([\w./-]+\.\w+:\d+)\s')           # path_check.py readloc
NEW_KEY = re.compile(r'((?:F\d+|PS)(?:,F\d+)*(?:/F\d+)*(?: \([^)]*\))?):\s*(.*)')       # path_check.py per-cell key
trial, checker, why = set(), set(), {}
for p in sorted(glob.glob('PATH_CARDS_C0*_FILLED.md')):
    for ln, l in enumerate(Path(p).read_text(encoding='utf-8').splitlines(), 1):
        m = pc.RD.match(l)
        if not m: continue
        pcm = re.search(r'\[per-cell: (.*)\]', m.group(2))
        if not pcm: continue
        cls = pcm.group(1).split(' · ')
        if OLD_RL.match(l):                                                              # TRIAL selection
            for i, cl in enumerate(cls):
                km = OLD_KEY.match(cl)
                if not km: continue
                body = re.sub(r'^fill state \([a-z]\):\s*', '', km.group(2))
                if body.startswith('not reached'): trial.add((p, ln, i))
        for i, cl in enumerate(cls):                                                     # CHECKER selection
            if cl.startswith('converge at '): continue
            nk = NEW_KEY.match(cl)
            body = re.sub(r'^fill state \([a-z]\):\s*', '', nk.group(2)) if nk else cl
            if not body.startswith('not reached'): continue
            if not nk and not cl.startswith('not reached'): continue
            checker.add((p, ln, i))
            why[(p, ln, i)] = ('row: read loc follows a label (B rows), trial row regex misses it' if not OLD_RL.match(l)
                               else 'keyless clause after a converge marker' if not nk
                               else 'multi-fork key (F1,F2 ...)' if not OLD_KEY.match(cl)
                               else 'PS (pre-site) key, which the trial key regex reads but path_check dropped before PS was a key' if cl.startswith('PS')
                               else 'other')
print(f'trial clauses {len(trial)} · checker clauses {len(checker)} · in both {len(trial & checker)} · '
      f'trial not in checker {len(trial - checker)} · checker not in trial {len(checker - trial)}')
for k, v in Counter(why[x] for x in checker - trial).most_common(): print(f'{v:5d}  checker only: {k}')
for x in sorted(trial - checker)[:20]: print('  TRIAL ONLY', x)
