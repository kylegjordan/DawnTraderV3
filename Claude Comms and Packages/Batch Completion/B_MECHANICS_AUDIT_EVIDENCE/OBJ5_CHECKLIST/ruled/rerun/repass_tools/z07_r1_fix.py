# The 6 live R1 cells Langston named (1585522800947626026 item 3): the other-error arm's R6 omits the connection-class log aee:5754.
# REPASS_C_PART3_FILLED.md carries the same text but is the raw re-pass record (copied by writeC.py) and is left as provenance.
import sys, os
os.chdir(sys.argv[1]); A = 'server/services/active-execution-engine.ts'
f = 'R1_PERITEM_P3_FILLED.md'; t = open(f, encoding='utf-8').read()
old = f'other-error arm: log ({A}:4723, {A}:2443, {A}:5757)'
new = f'other-error arm: log ({A}:4723, {A}:2443, {A}:5754 or {A}:5757) [aee:5754 added: the outage-booking catch warns and breaks on a connection-class error, aee:5752-5757; Langston 1585522800947626026]'
n = t.count(old); assert n == 6, n
open(f, 'w', encoding='utf-8', newline='\n').write(t.replace(old, new)); print('fixed', n)
