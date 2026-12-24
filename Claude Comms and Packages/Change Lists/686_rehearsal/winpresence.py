"""For each window open at the slot, is its batch's code in the serving build? Read two ways:
(1) every code commit naming the batch at the start of its subject, is it an ancestor of the serving build;
(2) a tree read: for the newest such commit, each server/ or scripts/ file it adds or changes, does the serving
build's blob equal that commit's blob (or, for a file the commit created, is the file in the serving tree)."""
import json, subprocess, sys

SERVE, HEAD = sys.argv[1], sys.argv[2]
NAMES = sys.argv[3].split(',')
DOC = ('1-system-manual/', 'Claude Comms and Packages/', '.claude/', 'docs/', 'bridge/')


def git(*a, ok=(0,)):
    p = subprocess.run(['git', *a], capture_output=True, text=True, encoding='utf-8')
    if p.returncode not in ok:
        raise SystemExit(f'git {a}: rc {p.returncode}: {p.stderr.strip()}')
    return p


reg = {}
for l in git('show', f'{HEAD}:1-system-manual/DEPLOY_WINDOWS.jsonl').stdout.splitlines():
    if l.strip():
        r = json.loads(l)
        if r.get('batch') in NAMES and r.get('disturbs'):
            reg[r['batch']] = r['disturbs']

for b in NAMES:
    log = git('log', HEAD, '--format=%H %s', '--no-merges').stdout.splitlines()
    mine = [l.split(' ', 1)[0] for l in log if l.split(' ', 1)[1].startswith(b + ' ') or l.split(' ', 1)[1].startswith(b + ':')]
    code = []
    for h in mine:
        files = git('show', '--name-status', '--format=', h).stdout.splitlines()
        cf = [f.split('\t') for f in files if f and not f.split('\t')[-1].startswith(DOC) and not f.split('\t')[-1].endswith('.md')]
        if cf:
            code.append((h, cf))
    anc = sum(1 for h, _ in code if git('merge-base', '--is-ancestor', h, SERVE, ok=(0, 1)).returncode == 0)
    tree = ''
    if code:
        h, cf = code[0]
        bits = []
        for st, *paths in cf[:4]:
            p = paths[-1]
            if st.startswith('D'):
                continue
            want = git('rev-parse', f'{h}:{p}').stdout.strip()
            got = git('rev-parse', '--verify', '-q', f'{SERVE}:{p}', ok=(0, 1)).stdout.strip()
            bits.append(f'{p.rsplit("/", 1)[-1]}({st[0]}):{"same" if got == want else ("absent" if not got else "differs")}')
        tree = ' '.join(bits)
    d = reg.get(b, '<no disturbs>')
    split = 'after it' in d.lower() or 'before this batch' in d.lower()
    print(f'{b}\tcode commits {len(code)}, in serving build {anc}\tsplit={split}\tnewest {code[0][0][:9] if code else "-"} {tree}')
