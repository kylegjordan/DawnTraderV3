"""Function-boundary control for the not-reached pass (CC-A, 2026-12-24). The function finder has no end-of-scope and
does not see anonymous or arrow functions, so a terminator inside a nested function or a callback could read as
leaving the card's function. For every not-reached cut path_check classes terminator or guard-arm (read and cell level,
same file), walk the enclosing openers above the cut: if one is a callback, a function expression or a nested named
definition whose block closes before the read, the cut leaves that inner function, not the card's, and the lexical
pass is wrong for it. Two synthetic positive controls are injected first; both must be caught, here or upstream
(the finder's end-of-scope rule now lists a cut inside a closed nested named function as other-function).
Run from this folder:  python FN_BOUNDARY_CONTROL.py <pin> [checker.py]"""
import sys, re, io, glob, contextlib, importlib.util
pin = sys.argv[1]; checker = sys.argv[2] if len(sys.argv) > 2 else 'path_check.py'
sys.argv = ['path_check.py', '--pin', pin, '--shape-scope', 'SHAPE_SCOPE.tsv'] + sorted(glob.glob('PATH_CARDS_C0*_FILLED.md'))
spec = importlib.util.spec_from_file_location('pc', checker); pc = importlib.util.module_from_spec(spec); spec.loader.exec_module(pc)
LOG = []; orig = pc.nr_mech
def wrap(cut, readloc, said, card_fn=None):
    r = orig(cut, readloc, said, card_fn); LOG.append((cut, readloc, r[0])); return r
pc.nr_mech = wrap
with contextlib.redirect_stdout(io.StringIO()):
    try: pc.main()
    except SystemExit: pass
CB = re.compile(r'=>\s*\{\s*$|\bfunction\b[^(]*\([^)]*\)\s*(?::[^{]*)?\{\s*$')
isdef = getattr(pc, 'is_fn_def', None) or (lambda src, j: bool(pc.FNDEF.match(src[j])) and src[j].rstrip().endswith('{'))
controls = {'synthetic/cb_callback.ts': ['function f(items, a) {', '  items.forEach((x) => {', '    if (a) return;', '    log(x);', '  });', '  read();', '}'],
            'synthetic/cb_nested.ts': ['function f(a) {', '  function helper(b) {', '    if (b) return 1;', '    return 2;', '  }', '  read();', '}']}
pc.source('server/services/fx5-scanner.ts:1')
for name, body in controls.items():
    pc._SRC['__index__'].append(name); pc._SRC[pc.PIN / name] = body
    LOG.append((f'{name}:3', f'{name}:6', orig(f'{name}:3', f'{name}:6', '', 'f')[0]))
hits = set(); n = 0
for cut, read, mk in LOG:
    if mk not in ('terminator', 'guard-arm') or read is None: continue
    f, src = pc.source(cut)
    if src is None or pc.norm(read).rsplit(':', 1)[0] != pc.norm(cut).rsplit(':', 1)[0]: continue
    n += 1
    k = int(cut.rsplit(':', 1)[1]) - 1; r = int(read.rsplit(':', 1)[1]) - 1
    lvl = pc._ind(src[k])
    for j in range(k - 1, -1, -1):
        s = src[j]
        if not s.strip() or pc._ind(s) >= lvl: continue
        lvl = pc._ind(s)  # an enclosing opener
        code = s.split('//')[0].rstrip()
        cb, fd = bool(CB.search(code)), isdef(src, j)
        if cb or fd:
            end = next((q for q in range(j + 1, len(src)) if src[q].strip() and pc._ind(src[q]) <= pc._ind(s)), len(src))
            if k < end <= r:
                hits.add((cut, read, mk, j + 1, s.strip()[:80]))
                break
            if fd:
                break  # the read is inside this definition too: same function
        if lvl == 0: break
real = sorted(h for h in hits if not h[0].startswith('synthetic/'))
print(f'{checker}: terminator/guard-arm cuts checked same-file {n} (2 of them synthetic controls) · cut inside an inner function that closes before the read: {len(real)} real')
for c in controls:
    mk = next(x[2] for x in LOG if x[0].startswith(c))
    # caught either here (a terminator/guard-arm cut inside an inner function) or upstream, where the function finder
    # already places cut and read in different functions and the checker lists the pair as other-function
    print(f'  control {c}: checker verdict {mk} · caught {mk == "other-function" or any(h[0].startswith(c) for h in hits)}')
for h in real[:60]: print('  ', h)
