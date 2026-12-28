"""Function-finder control (CC-A, 2026-12-24). path_check's enclosing_fn / fn_start decide which function a line is in;
a wrong answer sorts a same-function cut as "other-function" (listed, not checked) or routes an R6 signal check through
the wrong name. Two legs:
  (1) REAL POPULATION: every card names its own function ('PIN <sha> . function NAME @ file:line'). The finder must
      return NAME for the card's own site line. Run once against the checker under test and once against a prior
      checker blob, so the change is measured, not asserted. Cards whose function is '(anonymous)' (a callback) are
      reported apart: the finder sees named definitions only, by design, and returns the enclosing named function;
      FN_BOUNDARY_CONTROL.py checks that no cut leaves such a callback before its read.
  (2) SYNTHETIC: one case per finder rule, each with the answer known in advance.
Run from this folder:  python FN_FINDER_CONTROL.py <pin> <checker.py> [<prior commit sha>]
The prior checker is named by COMMIT, never by a file path: the control extracts path_check.py at that commit from
this repo (git show <sha>:<repo path>) into a temporary file and labels its leg <sha>:<repo path> (Langston
1585731537318715413: a scratchpad path is one no reader can open)."""
import sys, re, glob, importlib.util, subprocess, tempfile, os
from pathlib import Path


def load(path, pin):
    spec = importlib.util.spec_from_file_location('m' + str(abs(hash(path))), path)
    m = importlib.util.module_from_spec(spec)
    a = sys.argv; sys.argv = ['x']; spec.loader.exec_module(m); sys.argv = a
    m.PIN = Path(pin)
    return m


def real(m, label):
    ok, anon, bad = 0, [], []
    for p in sorted(glob.glob('PATH_CARDS_C0*_FILLED.md')):
        txt = Path(p).read_text(encoding='utf-8').replace('\r\n', '\n')
        for mm in re.finditer(r'^## (\S+) ([\w./-]+\.\w+:\d+)[^\n]*\n[^\n]*\nPIN \S+ · function (\S+) @ ', txt, re.M):
            card, site, name = mm.groups()
            f, src = m.source(site)
            got = m.enclosing_fn(src, int(site.rsplit(':', 1)[1]))
            if name == '(anonymous)':
                anon.append((card, got))
            elif got == name:
                ok += 1
            else:
                bad.append((card, site, name, got))
    print(f'{label}: named-function cards {ok + len(bad)} · finder returns the card\'s own function {ok} · another name {len(bad)} '
          f'· (anonymous) cards {len(anon)}, finder returns the enclosing named function')
    for b in bad: print('   WRONG', b)
    return len(bad)


pin, cur = sys.argv[1], sys.argv[2]
m = load(cur, pin)
wrong = real(m, cur)
if len(sys.argv) > 3:
    sha = sys.argv[3]
    top = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
    rel = Path(os.path.abspath('path_check.py')).relative_to(Path(top)).as_posix()
    full = subprocess.run(['git', 'rev-parse', '--verify', sha + '^{commit}'], capture_output=True, text=True, check=True).stdout.strip()
    blob = subprocess.run(['git', '-C', top, 'show', f'{full}:{rel}'], capture_output=True, check=True).stdout
    with tempfile.TemporaryDirectory() as td:
        fp = os.path.join(td, 'path_check_prior.py'); open(fp, 'wb').write(blob)
        real(load(fp, pin), f'{full[:9]}:{rel} (prior)')
S = {
    'call statement is not a definition': (['function outer(a) {', '  archiveSignalEval({', '    x: 1,', '  });', '  read();', '}'], 5, 'outer'),
    'call with trailing args and object is not a definition': (['function outer(a) {', '  advance(a.symbol, {', '    y: 2,', '  });', '  read();', '}'], 5, 'outer'),
    'interface signature is not a definition': (['interface I {', '  foo(a: number): void;', '}', 'function outer() {', '  read();', '}'], 5, 'outer'),
    'generic definition is a definition': (['export function build<T extends object>(', '  a: T,', '): T {', '  read();', '}'], 4, 'build'),
    'object-type return annotation is a definition': (['class C {', '  private async acq(', '    a: number,', '  ): Promise<{', '    x: number;', '  }> {', '    read();', '  }', '}'], 7, 'acq'),
    'nested definition closed before the line is skipped': (['function outer(a) {', '  function helper(b) {', '    return b;', '  }', '  read();', '}'], 5, 'outer'),
    'nested definition still open covers the line': (['function outer(a) {', '  function helper(b) {', '    read();', '  }', '}'], 3, 'helper'),
}
fails = 0
for name, (src, n, want) in S.items():
    got = m.enclosing_fn(src, n)
    fails += got != want
    print(f'  synthetic {"PASS" if got == want else "FAIL"}: {name} (want {want}, got {got})')
src = ['function callee(', '  a: number,', '): void {', '  if (a) {', '    throw new Error("x");', '  }', '}']
e = m._fn_body_end(src, 0)
print(f'  synthetic {"PASS" if e == 6 else "FAIL"}: multi-line parameter list - the body closes at line 7, past the list (got {None if e is None else e + 1})')
fails += e != 6
print(f'RESULT: wrong names on named-function cards {wrong} · synthetic failures {fails}')
