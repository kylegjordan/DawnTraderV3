#!/usr/bin/env python3
"""Mutants for p7a_one_object.py: each must make test_p7a_one_object.py exit nonzero. Judged by EXIT CODE.
Exit 0 = the unmutated control passes and every mutant is killed.

    python -I mutate_p7a_one_object.py
"""
import os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
COPIED = ("test_p7a_one_object.py", "p7a_archive_filter.py")
MUTANTS = [
    ("M1 completion check skipped (an existing completion falls through to a fetch)",
     "    if resume_completion(target, identity, windows) is not None:",
     "    if False and resume_completion(target, identity, windows) is not None:"),
    ("M2 reserve compare off by one (exactly-short passes)", "    if available < need:", "    if available < need - 1:"),
    ("M3 reserve omitted from the need", "    need = compressed + output_bound_bytes + reserve_bytes",
     "    need = compressed + output_bound_bytes"),
    ("M4 fetched length not checked", "        if got != compressed:", "        if False:"),
    ("M5 scratch outside the output mount and kept", '    with TemporaryDirectory(prefix=".p7a-fetch-", dir=output_dir) as scratch:',
     '    for scratch in [str(output_dir / ".p7a-fetch-kept")]:\n        Path(scratch).mkdir(exist_ok=True)'),
    ("M6 output bound not enforced", "    if written > output_bound_bytes:", "    if False:"),
    ("M7 parameter validation dropped", "        if type(value) is not int or value <= 0:", "        if False:"),
    ("M8 fetch byte cap passed wrong", "        fetch(spec, dest, compressed, deadline_s)",
     "        fetch(spec, dest, compressed + 1, deadline_s)"),
    # capped_fetch (Langston 1585598727895122033 condition (1)):
    ("M9 byte cap not enforced on the stream", "                    if got > max_bytes:", "                    if False:"),
    ("M10 read size not bounded by the remaining cap", "                        block = body.read(min(chunk, max_bytes + 1 - got))",
     "                        block = body.read(chunk)"),
    ("M11 deadline not checked", "                    if clock() - start >= deadline_s:", "                    if False:"),
    ("M12 stalled read not refused", "                    except TimeoutError as e:", "                    except ZeroDivisionError as e:"),
    ("M13 opener timeout may exceed the deadline", "        body = open_body(spec, timeout=min(read_timeout_s, deadline_s))",
     "        body = open_body(spec, timeout=read_timeout_s)"),
    ("M14 body left open", "            body.close()", "            pass"),
]


def run(tmp):
    p = subprocess.run([sys.executable, "-s", "-E", os.path.join(tmp, "test_p7a_one_object.py")],
                       capture_output=True, text=True, timeout=300, cwd=tmp)
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(os.path.join(HERE, "p7a_one_object.py"), encoding="utf-8").read()
    with tempfile.TemporaryDirectory(prefix="mut_p7a_one_") as tmp:
        for name in COPIED:
            shutil.copy(os.path.join(HERE, name), tmp)
        target = os.path.join(tmp, "p7a_one_object.py")
        with open(target, "w", encoding="utf-8", newline="\n") as f:
            f.write(src)
        rc, out = run(tmp)
        print("control (unmutated): exit %d" % rc)
        if rc != 0:
            print(out[-800:])
            return 1
        killed = 0
        for name, a, b in MUTANTS:
            if src.count(a) != 1:
                print("REFUSED: %s anchor found %d times" % (name, src.count(a)))
                return 1
            mutated = src.replace(a, b)
            with open(target, "w", encoding="utf-8", newline="\n") as f:
                f.write(mutated)
            with open(target, encoding="utf-8") as f:
                if f.read() == src:
                    print("REFUSED: %s did not apply" % name)
                    return 1
            rc, _ = run(tmp)
            verdict = "KILLED" if rc != 0 else "SURVIVED"
            killed += rc != 0
            print("%s: exit %d %s" % (name, rc, verdict))
        print("%d/%d killed" % (killed, len(MUTANTS)))
        return 0 if killed == len(MUTANTS) else 1


if __name__ == "__main__":
    sys.exit(main())
