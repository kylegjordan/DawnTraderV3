#!/usr/bin/env python3
"""ci_remote — B-CONVERSATION-INDEX: the ONE place the index reaches another machine (SSH / scp).

Every remote read the index could ever make goes through `invoke`, so a test can replace it with a stub that raises
on ANY call (pre-audit A62, C-3: unconditional, no host-string predicate). Nothing in the build calls this while
class 6 is OFF; the class-6 collector is the only caller.
"""
import hashlib
import subprocess
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src


def invoke(argv, stdin_bytes=None, timeout=600):
    """Run one ssh/scp argv; return (exit code, stdout bytes, stderr bytes). stderr goes to the caller, never printed here."""
    p = subprocess.run(argv, input=stdin_bytes, capture_output=True, timeout=timeout)
    return p.returncode, p.stdout, p.stderr


def invoke_to_file(argv, path, timeout=7200):
    """Run one ssh argv and stream its stdout into `path` (a pull of several GB must not sit in memory)."""
    with open(path, "wb") as fh:
        p = subprocess.run(argv, stdout=fh, stderr=subprocess.PIPE, timeout=timeout)
    return p.returncode, p.stderr
