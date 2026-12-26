"""Offline #1268 fixture. Uses synthetic SQLite state and a file as fake transport."""

import hashlib
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import time


def open_store(db):
    connection = sqlite3.connect(f"{db.as_uri()}?mode=rw", uri=True)
    connection.execute("PRAGMA synchronous=FULL")
    return connection


def snapshot(db):
    identity = db.stat()
    digest = hashlib.sha256(db.read_bytes()).hexdigest()
    return f"{identity.st_dev}:{identity.st_ino}:{digest}"


def record_snapshot(root, db):
    draft = root / "witness.next"
    with draft.open("w", encoding="ascii") as output:
        output.write(snapshot(db))
        output.flush()
        os.fsync(output.fileno())
    draft.replace(root / "witness")


def wait_for(predicate):
    until = time.monotonic() + 10
    while not predicate():
        if time.monotonic() >= until:
            raise TimeoutError("fixture barrier timed out")
        time.sleep(0.01)


def make_claim(root, slot, scenario):
    db = root / "claim.sqlite"
    closed = root / "closed"
    guard = root / "guard"
    expired = root / "expired"
    if scenario == "race":
        (root / f"ready-{os.getpid()}").touch()
        wait_for((root / "go").exists)
    # A previous process can abandon the guard. The fixture never steals it.
    until = time.monotonic() + 0.6
    while True:
        try:
            with guard.open("x"):
                pass
            break
        except FileExistsError:
            if time.monotonic() >= until:
                return "uncertain-guard"
            time.sleep(0.01)
    try:
        if closed.exists():
            return "approval-closed"
        witness = root / "witness"
        if not db.is_file() or not witness.is_file() or snapshot(db) != witness.read_text():
            closed.touch()
            return "continuity-refused"
        if expired.exists():
            return "expired"
        with open_store(db) as connection:
            changed = connection.execute(
                "INSERT INTO claim(slot) VALUES (?) ON CONFLICT(slot) DO NOTHING", (slot,)
            ).rowcount
            connection.commit()
        connection.close()
        if not changed:
            return "spent"
        if scenario == "lost-ack":
            return "unknown-commit"
        if scenario == "awaiting-confirmation":
            (root / "awaiting-confirmation").touch()
            wait_for((root / "return-confirmation").exists)
        record_snapshot(root, db)
        if scenario == "exit-before-handoff":
            os._exit(17)
        if scenario == "confirmed":
            (root / "confirmed").touch()
            wait_for((root / "release-handoff").exists)
        if expired.exists():
            return "expired-after-commit"
        with (root / "transport").open("a", encoding="ascii") as transport:
            transport.write(f"{slot}\n")
        return "transport-timeout" if scenario == "transport-timeout" else "handoff"
    finally:
        guard.unlink()


def exercise(root):
    slot = "slot-a"
    def prepare(name):
        case = root / name
        case.mkdir()
        (case / "transport").touch()
        db = case / "claim.sqlite"
        with sqlite3.connect(db) as connection:
            connection.executescript(
                "PRAGMA journal_mode=DELETE;"
                "PRAGMA synchronous=FULL;"
                "CREATE TABLE identity(value TEXT);"
                "INSERT INTO identity VALUES ('synthetic-store');"
                "CREATE TABLE claim(slot TEXT PRIMARY KEY);"
            )
        connection.close()
        record_snapshot(case, db)
        return case

    def start(case, scenario="ordinary", key=slot):
        return subprocess.Popen(
            [sys.executable, __file__, str(case), key, scenario],
            stdout=subprocess.PIPE,
            text=True,
        )

    def result(child, expected, code=0):
        with child:
            stdout, _ = child.communicate(timeout=15)
            assert (child.returncode, stdout.strip()) == (code, expected), stdout

    def sends(case, expected):
        actual = (case / "transport").read_text().splitlines()
        assert actual == expected, (case.name, actual, expected)
        print(f"{case.name}: {len(actual)} fake handoffs")

    case = prepare("lost-ack")
    result(start(case, "lost-ack"), "unknown-commit")
    result(start(case), "continuity-refused")
    sends(case, [])

    case = prepare("pre-send-process-exit")
    result(start(case, "exit-before-handoff"), "", 17)
    result(start(case), "uncertain-guard")
    sends(case, [])

    case = prepare("post-handoff-timeout")
    result(start(case, "transport-timeout"), "transport-timeout")
    result(start(case), "spent")
    sends(case, [slot])

    case = prepare("two-process-same-slot")
    first = start(case, "race")
    second = start(case, "race")
    assert first.pid != second.pid
    wait_for(lambda: len(list(case.glob("ready-*"))) == 2)
    (case / "go").touch()
    outcomes = sorted(child.communicate(timeout=15)[0].strip() for child in (first, second))
    assert outcomes == ["handoff", "spent"] and first.returncode == second.returncode == 0
    sends(case, [slot])
    result(start(case, key="slot-b"), "handoff")
    sends(case, [slot, "slot-b"])

    for barrier, release in (
        ("awaiting-confirmation", "return-confirmation"),
        ("confirmed", "release-handoff"),
    ):
        case = prepare(f"expiry-{barrier}")
        child = start(case, barrier)
        wait_for((case / barrier).exists)
        (case / "expired").touch()
        (case / release).touch()
        result(child, "expired-after-commit")
        result(start(case), "expired")
        with open_store(case / "claim.sqlite") as connection:
            assert connection.execute("SELECT slot FROM claim").fetchall() == [(slot,)]
        connection.close()
        sends(case, [])

    case = prepare("valid-previous-snapshot")
    db = case / "claim.sqlite"
    before = db.read_bytes()
    result(start(case), "handoff")
    result(start(case), "spent")
    after = db.read_bytes()
    identity = db.stat().st_ino
    with db.open("r+b") as output:
        output.write(before)
        output.truncate()
    assert db.stat().st_ino == identity
    with open_store(db) as connection:
        assert connection.execute("PRAGMA integrity_check").fetchone() == ("ok",)
        assert connection.execute("SELECT value FROM identity").fetchone() == ("synthetic-store",)
        assert connection.execute("SELECT COUNT(*) FROM claim").fetchone() == (0,)
    connection.close()
    result(start(case), "continuity-refused")
    db.write_bytes(after)
    result(start(case, key="slot-b"), "approval-closed")
    sends(case, [slot])

    case = prepare("missing-store")
    (case / "claim.sqlite").unlink()
    result(start(case), "continuity-refused")
    assert not (case / "claim.sqlite").exists()
    sends(case, [])


if __name__ == "__main__":
    if len(sys.argv) > 1:
        print(make_claim(Path(sys.argv[1]), sys.argv[2], sys.argv[3]), flush=True)
    else:
        with tempfile.TemporaryDirectory(prefix="old-vc-fixture-") as directory:
            exercise(Path(directory))
