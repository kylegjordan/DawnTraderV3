import sys, collections, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import census
census.RR = sys.argv[1]; census.RT = sys.argv[2]
out = census.layer2(sys.argv[1])
by = collections.Counter((o[0], o[1], o[3].replace('server/services/active-execution-engine.ts', 'aee'), o[4].replace('server/services/active-execution-engine.ts', 'aee')[:40], tuple(os.path.basename(t[0]) + ':' + str(t[1]) for t in o[5])) for o in out)
print('layer2 flags', len(out))
for k, v in sorted(by.items()): print(f'{v:4d}', ' | '.join(map(str, k)))
