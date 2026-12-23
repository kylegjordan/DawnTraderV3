import io, sys
s = io.open("gen.py", encoding="utf-8").read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f"{n} != {count}: {old[:90]}")
    s = s.replace(old, new)

# N10
rep('f"not on an absent-input path: the return at {SO}:3793 precedes it", "nothing"',
    'f"unreachable from the site: {SO}:3793", "nothing"')
# N12#1
rep('f"not on an absent-input path: {SO}:1540 is the not-allowed branch after a successful cap read; a failed read goes to the catch at {SO}:1542", f"counter ({SO}:1539)"',
    'f"diverted at {SO}:1528 (the cap read throws here when the input is absent; control goes to the catch at {SO}:1542) → takes the return at {SO}:1549 instead", f"counter ({SO}:1539)"')
rep('''    put(n, f"not on an absent-input path: the return at {SO}:1549 precedes {SO}:{ln}", "nothing")

put(123''', '''    put(n, f"diverted at {SO}:1549 (returns null when the cap read fails) → takes that return instead", "nothing")

put(123''')
# N12#2
rep('''    put(n, f"not on an absent-input path: the return at {SO}:1549 precedes {SO}:{ln}", "nothing")

# ---------------- N13''', '''    put(n, f"unreachable from the site: {SO}:1549", "nothing")

# ---------------- N13''')
# N13
rep('f"not on an absent-input path: the return at {SQE}:665 precedes it", "nothing"', 'f"unreachable from the site: {SQE}:665", "nothing"')
# N14
for a in ['f"not on an absent-input path: requires a valid stamp equal to xstock_spot ({SQE}:430)", "nothing"',
          'f"not on an absent-input path: inside the xstock_spot branch ({SQE}:430), stamp present", "nothing"']:
    rep(a, 'f"unreachable from the site: {SQE}:418", "nothing"')
rep('f"not on an absent-input path: the return at {SQE}:418 precedes it", "nothing"', 'f"unreachable from the site: {SQE}:418", "nothing"', 2)
# N15
rep('f"not on an absent-input path: needs hasActivePosition true ({RTB}:2801)", "nothing"',
    'f"diverted at {RTB}:2801 (a falsy read skips this branch; a throwing read has already left at {RTB}:2800) → takes a later exit ({RTB}:3115 on the normal course) or, on a throw, the rejection", "nothing"')
rep('f"not on an absent-input path: depends on the admission context read at {RTB}:2870", "nothing"',
    'f"P: a falsy read passes {RTB}:2801 and this exit is then decided by the admission context read at {RTB}:2870; a throwing read leaves at {RTB}:2800 first", "nothing"')
rep('f"not on an absent-input path: depends on the cooldown query at {RTB}:2902", "nothing"',
    'f"P: a falsy read passes {RTB}:2801 and this exit is then decided by the cooldown query at {RTB}:2902; a throwing read leaves at {RTB}:2800 first", "nothing"')
rep('f"not on an absent-input path: rethrows the upsert error ({RTB}:3054), not the pair read", "nothing"',
    'f"P: a falsy read passes {RTB}:2801 and this exit is then decided by the upsert at {RTB}:3048; a throwing read leaves at {RTB}:2800 first", "nothing"')
rep('f"not on an absent-input path: the return at {RTB}:3115 precedes it", "nothing"', 'f"unreachable from the site: {RTB}:3115", "nothing"')
# N16
rep('f"not on an absent-input path: the return at {AEE}:8255 precedes {AEE}:{ln}", "nothing"', 'f"unreachable from the site: {AEE}:8255", "nothing"')
# N18
rep('''    put(n, f"not on an absent-input path: the return at {AEE}:5991 precedes {AEE}:{ln}", "nothing")''',
'''    if ln <= 6108:
        put(n, f"unreachable from the site: {AEE}:5999 (the exit is in the sibling else branch of {AEE}:5975)", "nothing")
    else:
        put(n, f"diverted at {AEE}:5991 (returns when the maker fee read threw) → takes that return instead", "nothing")''')
# N19
rep('f"not on an absent-input path: a position with no price has already continued at {AEE}:4120 or {AEE}:4175 before {AEE}:{ln}", "nothing"',
    'f"unreachable from the site: {AEE}:4120", "nothing"')
rep('f"not a separate absent-input exit: the skip is per position at {AEE}:4120; the cycle then ends normally ({AEE}:4782)"',
    'f"R: the position was skipped at {AEE}:4120; the loop finishes and the function ends here normally ({AEE}:4782)"')
# N20
rep('f"not on an absent-input path: the return at {AEE}:6051 precedes {AEE}:{ln}", "nothing"', 'f"unreachable from the site: {AEE}:6051", "nothing"')
# N21
rep('f"not on an absent-input path: tests OHLC history length ({SC}:911), not depth", "nothing"',
    'f"S: the weight-0 pair was already stored at {SC}:896; this exit is then decided by the history-length test at {SC}:911, not by depth", "nothing"')
rep('f"not on an absent-input path: tests price validity ({SC}:922), not depth", "nothing"',
    'f"S: the weight-0 pair was already stored at {SC}:896; this exit is then decided by the price test at {SC}:922, not by depth", "nothing"')
io.open("gen.py", "w", encoding="utf-8").write(s)
