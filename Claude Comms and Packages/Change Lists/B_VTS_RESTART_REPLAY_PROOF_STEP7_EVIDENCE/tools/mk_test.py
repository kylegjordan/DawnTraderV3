import sys
src=open(r'C:\DawnTraderV3-analyst\server\tests\unit\kd121-telemetry-replay.test.ts',encoding='utf-8').read()
FIXDIR=sys.argv[1].replace(chr(92),'/')
def rep(a,b,count=1):
    global src
    n=src.count(a); assert n==count,(a,n); src=src.replace(a,b)
rep("const FIX = join(__dirname, '../fixtures/kd121');", "const FIX = %r;" % FIXDIR)
rep("toBe('dffd30c0e')","toBe('0c090c5cf')",2)
rep("toBe(719)","toBe(720)",2)
open(r'C:\DawnTraderV3-analyst\server\tests\unit\kd121-step7-r720.tmp.test.ts','w',encoding='utf-8',newline='\n').write(src)
print('written')
