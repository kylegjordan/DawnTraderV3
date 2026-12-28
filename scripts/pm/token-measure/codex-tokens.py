"""Matched-week gross Codex request tokens per completed chore, with a repair sensitivity.

Usage: python codex-tokens.py <inclusive UTC ISO> <exclusive UTC ISO>
       python codex-tokens.py --self-test
"""

import argparse
from collections import Counter, defaultdict
from datetime import datetime
import json
import ntpath
from pathlib import Path
import re
import sqlite3


THREADS = {
    'OLD': '01a1358d-8dc8-7042-91fe-0c3a9bf06897',
    'NEW': '01a13594-5c86-7423-b3fd-ee18464d18b9',
    'ANALYST': '01a13689-b026-77a2-8e25-4859a7d14df6',
    'INFRA': '01a13690-e88c-7a60-9292-3262a5f9923e',
}
SAVE, CI, COMMS = 'git save/sync', 'CI', 'comms (Discord, wake watcher)'
CHAINS = {SAVE, CI, COMMS}
WRAPPER = re.compile(r'chores/(?:stage|commit-push|ci-wait|post|rearm-watcher)\.sh')
CI_WRAPPER = re.compile(
    r"""(?:bash(?:\.exe)?[ \t]+)?(?P<path_quote>["']?)[\w./\\:-]*chores/ci-wait\.sh(?P=path_quote)"""
    r"""[ \t]+(?P<sha_quote>["']?)(?P<sha>[0-9a-f]{40})(?P=sha_quote)(?:[ \t]+\d+)?"""
    r"""(?:[ \t]+\|\|[ \t]+true)?"""
)
CI_WRAPPER_ERROR = re.compile(r'\bCHORE-FAIL ci-wait stage=[a-z-]+:')
PUSH = re.compile(r'git push|chores/commit-push\.sh')
POST = re.compile(r'cc-send|discord-cc-bridge\.py"? send|chores/post\.sh')
CLASSIFIER = Path(__file__).with_name('clsdef.py')
classifier = {}
exec(CLASSIFIER.read_text(encoding='utf-8').split('tot=collections.Counter()', 1)[0], classifier)
ci_green_refs = classifier['ci_green_refs']


def open_db(path):
    return sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)


def windows_path(path):
    return ntpath.normcase(path.removeprefix('\\\\?\\'))


def read_rollout(path, start, end):
    usage, settings = {}, {}
    with path.open(encoding='utf-8') as rollout:
        for line in rollout:
            if '"type":"token_usage_record"' not in line and '"type":"turn_context"' not in line:
                continue
            record = json.loads(line)
            timestamp = datetime.fromisoformat(record['timestamp'])
            if not start <= timestamp < end:
                continue
            payload = record['payload']
            if record['type'] == 'turn_context':
                settings[payload['turn_id']] = (payload.get('model'), payload.get('effort'))
            elif record['type'] == 'token_usage_record':
                sample = (payload['turn_id'], payload['usage']['total_tokens'],
                          payload['usage']['cached_input_tokens'])
                if usage.setdefault(payload['response_id'], sample) != sample:
                    raise ValueError(f'Conflicting usage for response {payload["response_id"]}')
    totals = defaultdict(Counter)
    for turn_id, gross, cached in usage.values():
        totals[turn_id].update(requests=1, gross=gross, cached=cached)
    return totals, settings


def scan_commands(rows):
    attempts, direct, failures, upper = defaultdict(Counter), set(), set(), set()
    ci_due = False
    repair_open = set()
    ci_repairs = set()
    for turn, command, failed, output in rows:
        ci_failure = CI_WRAPPER_ERROR.search(output)
        green_refs = ci_green_refs(output)
        chain = CI if ci_failure or green_refs else classifier['cat']('Bash', {'command': command})
        if repair_open:
            upper.add(turn)
        if chain not in CHAINS:
            continue
        direct.add(turn)
        sent = chain == COMMS and POST.search(command) and not failed
        pushed = chain == SAVE and PUSH.search(command) and not failed
        # A combined shell result does not identify which invocation failed.
        ci_wait = CI_WRAPPER.fullmatch(command.strip())
        if ci_failure or (failed and WRAPPER.search(command)):
            repair_open.add(chain)
            failures.add(turn)
            if chain == CI:
                ci_repairs.add(ci_wait['sha'] if ci_wait else None)
        elif sent or pushed:
            repair_open.discard(chain)
        elif chain == CI and ci_wait and ci_wait['sha'] in green_refs:
            ci_repairs.discard(ci_wait['sha'])
            if not ci_repairs:
                repair_open.discard(CI)
        if pushed:
            attempts[turn][SAVE] += 1
            ci_due = True
        if chain == CI and ci_due:
            attempts[turn][CI] += 1
            ci_due = False
        if sent:
            attempts[turn][COMMS] += 1
    return attempts, direct, failures, upper - direct, repair_open


def report(owner, rows, totals, settings):
    attempts, direct, failures, possible_repairs, open_repairs = scan_commands(rows)
    summary = defaultdict(Counter)
    for turn in direct | possible_repairs:
        model, effort = settings.get(turn, (None, None))
        group = summary[model or 'missing', effort or 'missing']
        group.update(attempts[turn])
        group.update(direct_turns=int(turn in direct),
                     missing_usage=int(turn not in totals), failure_turns=int(turn in failures))
        if turn in totals:
            group.update(**{f'upper_{key}': value for key, value in totals[turn].items()})
            if turn in direct:
                group.update(totals[turn])
    if not summary:
        print(f'{owner} | no chore turns recorded')
    for (model, effort), group in sorted(summary.items()):
        completed = sum(group[chain] for chain in CHAINS)
        gross_rate = f'{group["gross"] / completed:.2f}' if completed else 'n/a'
        repair_rate = f'{group["upper_gross"] / completed:.2f}' if completed else 'n/a'
        print(f'{owner} | {model} | {effort} | {completed} ({group[SAVE]}/{group[CI]}/{group[COMMS]}) | '
              f'{group["direct_turns"]} | '
              f'{group["requests"]} | {group["gross"]} | {group["cached"]} | {gross_rate} | '
              f'{repair_rate} | {group["failure_turns"]} | {group["missing_usage"]}')
    if open_repairs:
        print(f'{owner} | incomplete repairs at boundary: {", ".join(sorted(open_repairs))}')


def self_test():
    from tempfile import TemporaryDirectory

    stamp = '2026-12-17T15:00:00Z'
    start, end = map(datetime.fromisoformat, ('2026-12-17T00:00:00Z', '2026-12-18T00:00:00Z'))
    records = []
    for turn, count in (('manual', 4), ('wrapper', 1), ('repair', 2)):
        for i in range(count):
            records.append(dict(timestamp=stamp, type='token_usage_record', payload=dict(
                turn_id=turn, response_id=f'{turn}-{i}', usage=dict(total_tokens=100, cached_input_tokens=80))))
    with TemporaryDirectory() as folder:
        path = Path(folder) / 'fixture.jsonl'
        path.write_text('\n'.join(json.dumps(record, separators=(',', ':'))
                                  for record in [*records, records[0]]), encoding='utf-8')
        totals, _ = read_rollout(path, start, end)
    assert totals['manual']['gross'] == 400 and totals['manual']['requests'] == 4
    assert totals['wrapper']['gross'] == 100 and totals['wrapper']['requests'] == 1
    assert windows_path('\\\\?\\C:\\DawnTraderV3-old') == windows_path('C:/DawnTraderV3-old')
    rows = [('wrapper', 'bash chores/commit-push.sh', True, ''), ('repair', 'rg stage', False, ''),
            ('wrapper', 'bash chores/commit-push.sh', False, '')]
    attempts, direct, _, repairs, pending = scan_commands(rows)
    assert sum(attempt[SAVE] for attempt in attempts.values()) == 1 and not pending
    assert sum(totals[turn]['gross'] for turn in direct | repairs) == 300
    wait = f'bash chores/ci-wait.sh {"a" * 40}'
    other_wait = f'bash chores/ci-wait.sh {"b" * 40}'
    jobs = '\n'.join(sorted(classifier['CI_SUCCESS_ROW_SETS'][0]))  # four jobs, before the B-CI-SPLIT-SLOW-TESTS cut-over
    rows = [('failed', wait, True, 'CHORE-FAIL ci-wait stage=timeout: still running'),
            ('unrelated', 'gh run list --repo example/unrelated', False, ''),
            ('other_ref', other_wait, False, f'{jobs}\nCI GREEN 4/4 {"b" * 40}'),
            ('masked', wait + ' || true', False, 'CI wait: CHORE-FAIL ci-wait stage=superseded: cancelled with no jobs'),
            ('quiet', wait, False, 'Test Suite\tsuccess'),
            ('stale', wait + " 2>&1 || printf 'CI GREEN'", False, f'CI GREEN 4/4 {"a" * 40}'),
            ('repair', 'rg timeout', False, ''),
            ('clear', wait, False, f'{jobs}\nCI GREEN 4/4 {"a" * 40}'),
            ('after', 'rg baseline', False, '')]
    _, _, failures, repairs, pending = scan_commands(rows)
    assert failures == {'failed', 'masked'} and repairs == {'repair'} and not pending
    variable_wait = 'bash chores/ci-wait.sh "$sha" || true'
    rows = [('save', 'git push', False, ''),
            ('masked_variable', variable_wait, False, 'CHORE-FAIL ci-wait stage=superseded: cancelled with no jobs'),
            ('repair', 'rg timeout', False, ''),
            ('literal_success', wait, False, f'{jobs}\nCI GREEN 4/4 {"a" * 40}'),
            ('audit', 'rg ledger', False, '')]
    attempts, _, failures, repairs, pending = scan_commands(rows)
    assert attempts['masked_variable'][CI] == 1
    assert failures == {'masked_variable'} and repairs == {'repair', 'audit'} and pending == {CI}
    assert CI_WRAPPER.fullmatch(f'{variable_wait}; printf %s {"a" * 40}') is None
    assert CI_WRAPPER.fullmatch(f'bash "chores/ci-wait.sh" \'{"a" * 40}\'')['sha'] == 'a' * 40
    for primary_wait in ('bash chores/ci-wait.sh "$sha"', wait, 'bash "$ci_wait" "$sha"'):
        rows = [('save', 'git push', False, ''),
                ('fallback', f'{primary_wait} || {other_wait}', False,
                 f'CHORE-FAIL ci-wait stage=superseded: cancelled with no jobs\n{jobs}\nCI GREEN 4/4 {"b" * 40}'),
                ('repair', 'rg timeout', False, ''),
                ('literal_success', other_wait, False, f'{jobs}\nCI GREEN 4/4 {"b" * 40}'),
                ('audit', 'rg ledger', False, '')]
        attempts, _, failures, repairs, pending = scan_commands(rows)
        assert attempts['fallback'][CI] == 1
        assert failures == {'fallback'} and repairs == {'repair', 'audit'} and pending == {CI}
    _, _, failures, repairs, pending = scan_commands([
        ('failed', 'bash "$ci_wait" "$sha"', False, 'CHORE-FAIL ci-wait stage=timeout: still running'),
        ('audit', 'rg ledger', False, '')])
    assert failures == {'failed'} and repairs == {'audit'} and pending == {CI}
    expanded_wait = 'bash "$ci_wait" "$sha" || true'
    genuine_green = f'{jobs}\nCI GREEN 4/4 {"a" * 40}'
    attempts, direct, failures, _, _ = scan_commands([
        ('save', 'git push', False, ''),
        ('success', expanded_wait, False, genuine_green),
    ])
    assert attempts['success'][CI] == 1 and 'success' in direct and not failures
    _, direct, _, _, _ = scan_commands([
        ('save', 'git push', False, ''),
        ('false_green', expanded_wait, False, genuine_green.replace('Docker Build\tsuccess', 'Docker Build\tskipped')),
    ])
    assert 'false_green' not in direct
    six = '\n'.join(sorted(classifier['CI_SUCCESS_ROW_SETS'][1]))  # six jobs, after the cut-over
    six_green = f'{six}\nCI GREEN 6/6 {"a" * 40}'
    attempts, direct, failures, _, _ = scan_commands([('save', 'git push', False, ''),
                                                      ('success6', expanded_wait, False, six_green)])
    assert attempts['success6'][CI] == 1 and 'success6' in direct and not failures
    _, direct, _, _, _ = scan_commands([('save', 'git push', False, ''),
                                        ('false_green6', expanded_wait, False,
                                         six_green.replace('Mutation tests (birth cap)\tsuccess', 'Mutation tests (birth cap)\tskipped'))])
    assert 'false_green6' not in direct
    seven = '\n'.join(sorted(classifier['CI_SUCCESS_ROW_SETS'][2]))  # seven jobs, after P-10
    seven_green = f'{seven}\nCI GREEN 7/7 {"a" * 40}'
    attempts, direct, failures, _, _ = scan_commands([('save', 'git push', False, ''),
                                                      ('success7', expanded_wait, False, seven_green)])
    assert attempts['success7'][CI] == 1 and 'success7' in direct and not failures
    _, direct, _, _, _ = scan_commands([('save', 'git push', False, ''),
                                        ('false_green7', expanded_wait, False,
                                         seven_green.replace('Mutation tests (Token Watch P10)\tsuccess', 'Mutation tests (Token Watch P10)\tskipped'))])
    assert 'false_green7' not in direct
    _, _, failures, repairs, pending = scan_commands([
        ('failed', wait, True, 'CHORE-FAIL ci-wait stage=timeout: still running'),
        ('expanded_success', expanded_wait, False, genuine_green),
        ('audit', 'rg ledger', False, ''),
    ])
    assert failures == {'failed'} and repairs == {'audit'} and pending == {CI}
    print('PASS: one turn with 4 requests costs 400, one with 1 costs 100, adding the repair costs 300 total; repeated response counted once')
    print('PASS: unrelated, wrong-SHA, masked, quiet and stale-green waits keep the repair open; exact-SHA four-job evidence closes it')
    print('PASS: a masked shell-variable wait counts the attempt and keeps unresolved repair usage for ledger audit')
    print('PASS: mixed CI-wait results retain unresolved repair usage across a green retry of the fallback SHA')
    print('PASS: a complete expanded-path success counts as a CI attempt while repair closure still requires a direct wait')
    print('PASS: the six-job set after the B-CI-SPLIT-SLOW-TESTS cut-over counts the same way; a skipped sixth-set job does not')
    print('PASS: the seven-job set after its P-10 job counts the same way; a skipped seventh-set job does not')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('window', nargs='*')
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if len(args.window) != 2 or not all(bound.endswith('Z') for bound in args.window):
        parser.error('specify two UTC timestamps ending in Z')
    start, end = map(datetime.fromisoformat, args.window)
    if start >= end:
        parser.error('the window must end after it starts')
    root = Path.home() / '.codex'
    bounds = [int(bound.timestamp() * 1000) for bound in (start, end)]
    with open_db(root / 'state_5.sqlite') as state, open_db(root / 'thread_history_1.sqlite') as history:
        print('LIMIT: nearly every turn holds a chore, so tokens per chore is the whole session divided by its chores and the repair column '
              'cannot differ from the main one. Context only; the savings measure is commands per completed attempt in chains.py.')
        print('owner | model | effort | completed chores (save/CI/comms) | chore-bearing turns | requests | gross tokens | cached input | '
              'gross per chore | gross per chore with possible cross-turn repairs | failed-wrapper turns | missing usage turns')
        for owner, thread in THREADS.items():
            path, cwd = state.execute('SELECT rollout_path,cwd FROM threads WHERE id=?', (thread,)).fetchone()
            cwd = windows_path(cwd)
            totals, settings = read_rollout(Path(path), start, end)
            items = history.execute(
                "SELECT turn_id,item_json FROM thread_items WHERE thread_id=? AND item_type='commandExecution' "
                "AND created_at_ms>=? AND created_at_ms<? ORDER BY created_at_ms,rollout_ordinal",
                (thread, *bounds))
            rows = ((turn, item['command'], item.get('exitCode') not in (0, None) or
                     item.get('status') in ('failed', 'declined'), item.get('aggregatedOutput') or '')
                    for turn, encoded in items if windows_path((item := json.loads(encoded)).get('cwd') or '') == cwd)
            report(owner, rows, totals, settings)


if __name__ == '__main__':
    main()
