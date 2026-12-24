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
     '    return dt_us(entry_t), dt_us(a_exit_t) + MIN_US',
     '    return dt_us(entry_t) + MIN_US, dt_us(a_exit_t) + MIN_US',
     "3 instants: rule not priced"),
    ("M4 A exit priced at the bar label, not its close",
     '    return dt_us(entry_t), dt_us(a_exit_t) + MIN_US',
     '    return dt_us(entry_t), dt_us(a_exit_t)',
     "3 instants: rung-2 return"),   # the D3 plant's own exit call also requests label+60 s, so the hand value is the fence
    ("M5 D3 open plant priced at the honest instant",
     '    return dt_us(signal_t), honest[1]  # D3 plant: label(signal bar), the honest A exit',
     '    return honest',
     "3 instants: the D3 open plant"),
    ("M6 D3 difference sign flipped",
     '                a["d3_r2"].append((ds, None if r2 is None or r2_open is None else r2_open - r2))',
     '                a["d3_r2"].append((ds, None if r2 is None or r2_open is None else r2 - r2_open))',
     "3 instants: D3 rung-2 paired difference"),
    ("M7 uncovered enters as 0", "        return None  # uncovered: never 0", "        return 0.0", "4 uncovered"),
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
    # Langston 1585525707352838185 clause 3: the availability arms
    ("M19 measured exit tied to the label, not the resolved entry",
     "        return e, e + A_HOLD_US  # exit tied to the resolved entry",
     "        return e, dt_us(a_exit_t) + MIN_US", "8 measured: rule not priced at the first visible_by"),
    ("M20 measured falls back to the label on a missing arrival",
     "            return None  # no measured arrival: uncovered, never a label fallback",
     "            e = dt_us(entry_t)", "8 measured: a missing visible_by was not uncovered"),
    ("M21 assumed lag dropped", "        e = dt_us(entry_t) + lag_us", "        e = dt_us(entry_t)",
     "8 assumed: rule not priced at label + 904.5 s"),
    ("M22 primary group grades an availability arm",
     '    if group == PRIMARY_GROUP and (not a["gate_arm"] or gate_off):', "    if False:",
     "8 primary: the primary group graded an availability arm"),
    ("M23 riders dropped from the receipt", '           "riders": dict(RIDERS)}', '           "riders": {}}',
     "8 riders: a graded group does not carry riders"),
    ("M24 D3 rung 2 claimed defined for a rule with no signal plant",
     '    a["d3_r2_defined"] = plant is not None', '    a["d3_r2_defined"] = True',
     "8 capability: bare: D3 rung 2"),
    ("M25 controls priced at end of minute under an availability arm",
     '                               price_a(fill, d["key"], leg(d["key"], c["entry_t"], c["a_exit_t"]))))',
     '                               price_a(fill, d["key"], end_of_minute(d["key"], c["entry_t"], c["a_exit_t"]))))',
     "8 measured: a control was not priced at its own first visible_by"),
    # Langston 1585529130634448978: D3 defined under the availability arms, four conditions
    ("M26 order guard dropped (a plant after the honest entry is graded)",
     '                if pi is not None and pi[0] > hi[0]:', '                if False:',
     "8 order: a plant after the honest entry was graded"),
    ("M27 measured plant falls back to the label on a missing signal-bar arrival",
     '            return None  # (iv) no measured arrival for the signal bar: uncovered, never a label fallback',
     '            s = dt_us(signal_t)', "8 measured D3: a missing signal-bar arrival fell back to the label"),
    ("M28 measured plant exits on its own clock, not the honest A exit",
     '        return s, honest[1]  # measured plant exits at the honest A exit', '        return s, s + A_HOLD_US',
     "8 measured D3: paired value"),
    ("M29 assumed plant lag dropped",
     '        return dt_us(signal_t) + lag_us, honest[1]  # assumed plant: the signal bar\'s label + the same lag',
     '        return dt_us(signal_t), honest[1]', "8 assumed D3: plant not at the signal bar's label + 904.5 s"),
    ("M30 D3 defined by identity again", '    a["d3_r2_defined"] = plant is not None',
     '    a["d3_r2_defined"] = instants is end_of_minute', "8 measured: D3 rung 2 under an availability arm"),
    ("M31 availability D3 not marked diagnostic",
     '    d3["diagnostic"] = not (a["gate_arm"] and d3["primary"])  # (iii) only the primary end-of-minute D3 gates',
     '    d3["diagnostic"] = False', "8 measured: D3 rung 2 under an availability arm"),
    ("M32 gate arm read off the plant capability",
     '    a["gate_arm"] = getattr(instants, "gate", False) is True', '    a["gate_arm"] = plant is not None',
     "8 primary: the primary group graded an availability arm"),
    # Langston 1585533225370132542: the gate measured; diagnostic per group; D3 coverage decomposed
    ("M33 gate mismatch not censused", '            census["gate:instant_mismatch"] += 1  # a self-declared gate arm off the 19a-matched column',
     '            pass', "8 gate: a self-declared gate arm graded the primary group"),
    ("M34 the primary refusal ignores the gate mismatch count",
     '    if group == PRIMARY_GROUP and (not a["gate_arm"] or gate_off):',
     '    if group == PRIMARY_GROUP and not a["gate_arm"]:', "8 gate: a self-declared gate arm graded the primary group"),
    ("M35 gate check skipped for every arm", '    if getattr(instants, "gate", False) is not True:', '    if True:',
     "8 gate: a self-declared gate arm graded the primary group"),
    ("M36 diagnostic keyed on the arm only",
     '    d3["diagnostic"] = not (a["gate_arm"] and d3["primary"])  # (iii) only the primary end-of-minute D3 gates',
     '    d3["diagnostic"] = not a["gate_arm"]', "8 diagnostic: a non-primary end-of-minute D3 is not marked diagnostic"),
    ("M37 missing signal arrival not censused",
     '                    census["d3_r2:plant_no_arrival"] += 1  # (iv) under MEASURED this is an availability count',
     '                    pass', "8 coverage: a missing signal-bar arrival is not censused"),
    ("M38 unquoted plant not censused", '                    census["d3_r2:plant_unpriced"] += 1  # an instant with no quote at it',
     '                    pass', "8 coverage: an unquoted plant instant is not censused"),
    ("M39 honest uncovered not censused", '                    census["d3_r2:honest_uncovered"] += 1', '                    pass',
     "8 coverage: measured census"),
    # Langston 1585540358241001473: the D3 plant is fenced under the gate too
    ("M40 gate plant mismatch not censused",
     '            census["gate:plant_mismatch"] += 1  # a gate arm\'s D3 plant off label(signal bar)', '            pass',
     "8 gate plant: a backward-shifted plant graded the primary group"),
    ("M41 the refusal ignores the plant mismatch",
     '    gate_off = a["census"].get("gate:instant_mismatch", 0) + a["census"].get("gate:plant_mismatch", 0)',
     '    gate_off = a["census"].get("gate:instant_mismatch", 0)',
     "8 gate plant: a backward-shifted plant graded the primary group"),
    ("M42 the raw plant used, not the gate-checked one",
     '                pi = None if hi is None else plant_at(k, w["signal_t"], hi)',
     '                pi = None if hi is None else plant(k, w["signal_t"], hi)',
     "8 gate plant: a backward-shifted plant graded the primary group"),
    # Langston 1585546017468583978: each gate count carries its population
    ("M43 legs checked not counted",
     '        census["gate:legs_checked"] += 1  # the mismatch count\'s population: a zero carries its own denominator',
     '        pass',
     "8 gate population: legs_checked"),
    ("M44 plants checked not counted",
     '        census["gate:plants_checked"] += 1  # likewise for the plant fence (Langston 1585546017468583978)',
     '        pass',
     "8 gate population: plants_checked"),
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
