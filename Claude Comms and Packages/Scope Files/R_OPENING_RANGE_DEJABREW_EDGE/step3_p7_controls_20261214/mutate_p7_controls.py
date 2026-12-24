#!/usr/bin/env python3
"""Mutants for p7_controls.py: each must make test_p7_controls.py FAIL, judged by exit code AND the expected failure
line. Exit 0 = every mutant killed and the unmutated control passes. Anchors are single lines (eol unspecified).

    python -I mutate_p7_controls.py"""
import os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, 'p7_controls.py')
TEST = os.path.join(HERE, 'test_p7_controls.py')
# (name, find, replace, expected failure text)
MUTANTS = [
    ("M1 control offsets pooled across products",
     '            for mm in sorted(offs.get(d["product"], ())):',
     '            for mm in sorted(set().union(*offs.values()) if offs else ()):',
     "1 offsets: a product whose rule never fired"),
    ("M2 controls on every morning, rule mornings included",
     '    for arm, mornings, offs, shift in (("ctl", nobreak, offsets, timedelta(0)),',
     '    for arm, mornings, offs, shift in (("ctl", days, offsets, timedelta(0)),',
     "2 controls: a control sits on a rule morning"),
    ("M3 entry priced one minute late",
     '    e = fill(key, dt_us(entry_t) if entry_instant is None else entry_instant, "ask")',
     '    e = fill(key, dt_us(entry_t) + MIN_US if entry_instant is None else entry_instant, "ask")',
     "3 instants: rule not priced"),
    ("M4 A exit priced at the bar label, not its close",
     '    x = fill(key, dt_us(a_exit_t) + MIN_US, "bid")',
     '    x = fill(key, dt_us(a_exit_t), "bid")',
     "3 instants: rule not priced"),
    ("M5 D3 open plant priced at the honest instant",
     '            r2_open = price_a(fill, k, w["entry_t"], w["a_exit_t"], entry_instant=dt_us(w["signal_t"]))',
     '            r2_open = price_a(fill, k, w["entry_t"], w["a_exit_t"], entry_instant=dt_us(w["entry_t"]))',
     "3 instants: the D3 open plant"),
    ("M6 D3 difference sign flipped",
     '            a["d3_r2"].append((ds, None if r2 is None or r2_open is None else r2_open - r2))',
     '            a["d3_r2"].append((ds, None if r2 is None or r2_open is None else r2 - r2_open))',
     "3 instants: D3 rung-2 paired difference"),
    ("M7 uncovered enters as 0", "        return None", "        return 0.0", "4 uncovered"),
    ("M8 placebo offset measured from o",
     '            mm = offset_min(pw["entry_t"], o + PLACEBO_SHIFT)',
     '            mm = offset_min(pw["entry_t"], o)',
     "5 placebo: a late break"),
    ("M9 placebo comparator walked from o",
     '                                       ("plc_ctl", plc_nobreak, plc_offsets, PLACEBO_SHIFT)):',
     '                                       ("plc_ctl", plc_nobreak, plc_offsets, timedelta(0))):',
     "5 placebo: a placebo control was not entered at o+60+21"),
    ("M10 placebo comparator on the honest no-break mornings",
     '                                       ("plc_ctl", plc_nobreak, plc_offsets, PLACEBO_SHIFT)):',
     '                                       ("plc_ctl", nobreak, plc_offsets, PLACEBO_SHIFT)):',
     "5 placebo: a placebo comparator control on a placebo event morning"),
    ("M11 planted product renamed", 'PLANT_PRODUCT = "PF_QQQXUSD"', 'PLANT_PRODUCT = "PF_SPYXUSD"',
     "6 plant: the default plant is not on PF_QQQXUSD alone"),
    ("M12 other products not held to 0", "                                if abs(ga[key] - gb[key]) > R.TOL]",
     "                                if False]", "6 plant: positive control, another product that moved passed"),
    ("M13 group plant predicted as the product constant",
     '        pred = R.predicted_group_shift(sum(ptab["cnts"]), sum(gtb["cnts"]))', "        pred = R.PLANT",
     "6 plant: ["),
    ("M14 primary gate reads rung 2 only",
     '    d3["readout_stops"] = d3["primary"] and not (d3["rung1"]["verdict"] == d3["rung2"]["verdict"] == "PASS")',
     '    d3["readout_stops"] = d3["primary"] and not (d3["rung2"]["verdict"] == "PASS")',
     "7 e2e: a rung-1 failure alone did not stop"),
    ("M15 primary group renamed", 'PRIMARY_GROUP = "xStock perp"', 'PRIMARY_GROUP = "xStock spot"',
     "7 e2e: a zero-gain plant did not stop"),
    ("M16 a failed plant does not stop the read-out",
     '    res["readout_stops"] = d3["readout_stops"] or res["plant"]["verdict"] != "PASS"',
     '    res["readout_stops"] = d3["readout_stops"]', "7 e2e: a failed plant did not stop"),
    ("M17 timing graded on the incremental, not the weighted control",
     '    res["timing"] = dict(t4, verdict=R.classify_timing(t4.get("control_weighted", {"status": t4["status"]})))',
     '    res["timing"] = dict(t4, verdict=R.classify_timing(t4.get("incremental", {"status": t4["status"]})))',
     "7 e2e: a flat control is not a timing PASS"),
    ("M18 placebo comparator built from the rule's controls",
     '    p4 = R.grade_4a(R.cell_tables(a["plc"], cal), R.cell_tables(a["plc_ctl"], cal), dl)',
     '    p4 = R.grade_4a(R.cell_tables(a["plc"], cal), R.cell_tables(a["ctl"], cal), dl)',
     "7 e2e: the placebo comparator is not built"),
]



def run(path):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    p = subprocess.run([sys.executable, '-I', '-B', TEST, path], capture_output=True, text=True, timeout=600, env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(TARGET, encoding='utf-8').read()
    rc, out = run(TARGET)
    print('control (unmutated): exit %d' % rc)
    if rc != 0:
        print(out[-600:])
        return 1
    killed = 0
    with tempfile.TemporaryDirectory(prefix='mut_p7c_') as tmp:
        for name, a, b, expect in MUTANTS:
            n = src.count(a)
            if n != 1:
                print('REFUSED: %s anchor found %d times' % (name, n))
                return 1
            sub = os.path.join(tmp, 'm%02d' % len(os.listdir(tmp)))   # a fresh folder per mutant (no stale bytecode)
            os.mkdir(sub)
            for sib in ('p7_resample.py', 'p7_builders.py'):   # p7_controls loads its siblings from its own folder
                shutil.copy(os.path.join(HERE, sib), os.path.join(sub, sib))
            path = os.path.join(sub, 'p7_controls.py')
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(src.replace(a, b))
            assert open(path, encoding='utf-8').read() != src
            rc, out = run(path)
            ok = rc != 0 and expect in out
            killed += ok
            print('%s %s: exit %d%s' % ('KILLED ' if ok else 'SURVIVED', name, rc, '' if ok else ' | ' + out[-400:]))
    print('mutate_p7_controls: %d/%d killed' % (killed, len(MUTANTS)))
    return 0 if killed == len(MUTANTS) else 1


if __name__ == '__main__':
    sys.exit(main())
