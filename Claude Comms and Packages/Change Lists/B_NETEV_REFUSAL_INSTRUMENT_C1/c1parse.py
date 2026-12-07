"""Summarise EXPLAIN JSON output: per run, total shared hit+read, partitions probed, index probes, rows, time.

argv: one or more csv output files from dt-sql --csv (each holds two EXPLAIN results).
"""
import csv
import json
import sys

def walk(node, acc):
    rel = node.get('Relation Name')
    if rel is not None:
        loops = node.get('Actual Loops', 0)
        acc['scans'] += 1
        if loops > 0:
            acc['parts'].add(rel)
            acc['probes'] += loops
    if 'Subplans Removed' in node:
        acc['removed'] += node['Subplans Removed']
    for child in node.get('Plans', []):
        walk(child, acc)

for path in sys.argv[1:]:
    cells = []
    with open(path, encoding='utf-8') as f:
        for row in csv.reader(f):
            if row and row[0].strip().startswith('['):
                cells.append(row[0])
    for i, cell in enumerate(cells):
        plan = json.loads(cell)[0]
        top = plan['Plan']
        acc = {'scans': 0, 'parts': set(), 'probes': 0, 'removed': 0}
        walk(top, acc)
        hit = top.get('Shared Hit Blocks', 0)
        read = top.get('Shared Read Blocks', 0)
        print(f"{path.split('/')[-1]} run{i + 1}: rows={top.get('Actual Rows')} hit={hit} read={read} hit+read={hit + read} "
              f"partitions_probed={len(acc['parts'])} partition_scans_in_plan={acc['scans']} index_probes={acc['probes']} "
              f"subplans_removed={acc['removed']} exec_ms={plan.get('Execution Time')}")
