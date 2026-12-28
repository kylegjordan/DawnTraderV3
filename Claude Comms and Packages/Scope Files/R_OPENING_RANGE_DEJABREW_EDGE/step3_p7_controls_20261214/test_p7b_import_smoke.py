#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE P7b import smoke test (19c-AMD-6). Exit 0 = every case passed. Offline, no data.

    python -I test_p7b_import_smoke.py [--pricing <path to p6b_price.py>]

19c-AMD-6 requires proof that P7b can reuse the P6b pricing helpers (walk19a and the leg lookup) BY IMPORT, without
running the P6b command line. Cases, each judged by a child process's exit code and output:
  1 importing p6b_price exits 0, prints nothing, and writes nothing in the working folder
  2 the import exposes walk19a, lookup, make_row and main; walk19a is callable on a synthetic morning and returns the
    registered fields (event, side, entry at the next bar's open, rule A gross, rule B stop/target outcome)
  3 running the script with no arguments still refuses (exit 2, argparse names the required --rerun2): the command
    line is unchanged, only the import is safe
  4 positive control, the shape AMD-6 exists to catch: a copy of the script with the __main__ guard removed (so the run
    happens at import, as in the receipt blob) exits 2 on import. A test that could not see this would pass vacuously.
"""
import argparse, os, subprocess, sys, tempfile, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
FAILS = []


def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok:
        FAILS.append(what)


def child(code, cwd):
    p = subprocess.run([sys.executable, '-I', '-c', code], capture_output=True, text=True, cwd=cwd, timeout=120)
    return p.returncode, p.stdout, p.stderr


IMPORT = textwrap.dedent('''
    import importlib.util, sys
    spec = importlib.util.spec_from_file_location("p6b_price", sys.argv[1] if len(sys.argv) > 1 else %r)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
''')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pricing', default=os.path.join(os.path.dirname(HERE), 'step3_p6b_pricing_20261214',
                                                      'p6b_price.py'))
    pricing = os.path.abspath(ap.parse_args().pricing)
    src = open(pricing, encoding='utf-8').read()
    with tempfile.TemporaryDirectory(prefix='p7b_smoke_') as tmp:
        rc, out, err = child(IMPORT % pricing + 'print("IMPORTED", flush=True)\n', tmp)
        check(rc == 0 and out.strip() == 'IMPORTED' and not err.strip(),
              '1 import exits 0 and prints nothing of its own (rc=%d, out=%r, err=%r)' % (rc, out[-120:], err[-160:]))
        check(os.listdir(tmp) == [], '1b import wrote nothing in the working folder (%r)' % os.listdir(tmp))
        probe = IMPORT % pricing + textwrap.dedent('''
            from datetime import datetime, timedelta
            for nm in ("walk19a", "lookup", "make_row", "main"):
                assert callable(getattr(mod, nm)), nm
            o = datetime(2026, 12, 1, 14, 30)
            m = {}
            for i in range(90):
                t = o + timedelta(minutes=i)
                m[t] = (100.0, 101.0, 99.0, 100.0)          # flat range 99..101
            ev = o + timedelta(minutes=20)
            m[ev] = (100.0, 102.5, 100.0, 102.0)            # close above the range high: long event
            for i in range(21, 90):
                t = o + timedelta(minutes=i)
                m[t] = (102.2, 102.4, 102.1, 102.3)
            m[o + timedelta(minutes=30)] = (102.3, 106.0, 102.2, 105.5)   # rule B target (entry + risk) hit
            r = mod.walk19a(m, o)
            assert r["status"] == "event" and r["side"] == 1, r
            assert r["entry_t"] == o + timedelta(minutes=21) and r["entry"] == 102.2, r
            assert r["a_exit_t"] == o + timedelta(minutes=30), r          # rule A: close of the 10th bar after entry
            assert abs(r["a_gross"] - (105.5 - 102.2) / 102.2) < 1e-12, r
            assert r["b_exit_t"] == o + timedelta(minutes=30) and abs(r["b_gross"] - (105.4 - 102.2) / 102.2) < 1e-12, r
            assert r["stop"] == 99.0 and abs(r["target"] - 105.4) < 1e-9 and r["b_status"] == "target", r
            gap = dict(m); del gap[o + timedelta(minutes=3)]
            assert mod.walk19a(gap, o) == {"status": "data_gap"}
            print("WALK_OK")
        ''')
        rc, out, err = child(probe, tmp)
        check(rc == 0 and 'WALK_OK' in out, '2 helpers exposed and walk19a correct on a synthetic morning (rc=%d, %s)'
              % (rc, (err or out).strip()[-200:]))
        p = subprocess.run([sys.executable, '-I', pricing], capture_output=True, text=True, cwd=tmp, timeout=120)
        check(p.returncode == 2 and '--rerun2' in p.stderr, '3 the command line still refuses without arguments '
              '(rc=%d)' % p.returncode)
        guard = "\n\nif __name__ == '__main__':\n    main()\n"
        check(src.endswith(guard), '4a the script ends with the __main__ guard')
        unguarded = os.path.join(tmp, 'p6b_unguarded.py')
        with open(unguarded, 'w', encoding='utf-8', newline='\n') as f:
            f.write(src[:-len(guard)] + '\n\nmain()\n')
        rc, out, err = child(IMPORT % unguarded, tmp)
        check(rc == 2 and '--rerun2' in err, '4 positive control: a copy that runs at import exits 2 on import (rc=%d)'
              % rc)
    print('test_p7b_import_smoke: %s (%d failure(s))' % ('PASS' if not FAILS else 'FAIL', len(FAILS)))
    return 1 if FAILS else 0


if __name__ == '__main__':
    sys.exit(main())
