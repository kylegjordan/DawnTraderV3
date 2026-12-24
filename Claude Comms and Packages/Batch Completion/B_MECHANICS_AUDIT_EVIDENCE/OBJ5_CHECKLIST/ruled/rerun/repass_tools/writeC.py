import sys,re,glob
new_f,rr=sys.argv[1],sys.argv[2]
FIX=re.compile(r'(?<![\w/.\-])P: (?=[^|·]*?signal-orchestrator\.ts:3781)')
NOTE=' [CC-A: the so:3781 landing is S, not the reader\'s P (Langston draw 3, re-affirmed 1585465971458576556)]'
TAG=' [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]'
new={}; key=None
for line in open(new_f,encoding='utf-8').read().split('\n'):
    m=re.match(r'^### (C0\d) (.+) · item (\d+)$',line)
    if m: key=(m.group(1),m.group(2),int(m.group(3)))
    elif key and line.startswith('LANDS:'):
        # A call that provably runs before the first push can only return [] (the early-exit value): P, kept (re-pass C part 4).
        fixed,n=(line,0) if 'the same as the early exit' in line and 'S' not in re.findall(r'(?<![\w/.\-])([PSRT]):\s', line[6:]) else FIX.subn('S: ',line)
        if n: fixed=fixed.replace(' · SINK:',NOTE+' · SINK:',1)
        new[key]=(fixed+TAG,n); key=None
done=0; fixes=0
for f in sorted(glob.glob(rr+'/R1_PERITEM_P*_FILLED.md')):
    t=open(f,encoding='utf-8',newline='').read(); nl='\r\n' if '\r\n' in t else '\n'
    lines=t.split(nl); key=None; ch=False
    for i,line in enumerate(lines):
        m=re.match(r'^### (C0\d) (.+) · item (\d+)$',line)
        if m: key=(m.group(1),m.group(2),int(m.group(3)))
        elif key and line.startswith('LANDS:'):
            if key in new: lines[i]=new[key][0]; fixes+=new[key][1]; done+=1; ch=True
            key=None
    if ch: open(f,'w',encoding='utf-8',newline='').write(nl.join(lines))
print('keys not in P1..4 (for writeC_new.py):',len(new)-done)
print('written',done,'so:3781 landings set to S',fixes)
