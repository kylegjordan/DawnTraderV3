"""Print the lines of a function (from a start line) that sit OUTSIDE every try block, plus the catch bodies,
so what can escape the function is visible. Usage: outside.py <file> <startline>  (start = the declaration)"""
import re, sys
src = open(sys.argv[1], encoding='utf-8').read().split('\n'); st = int(sys.argv[2]) - 1
def clean(l):
    l = re.sub(r'//.*$', '', l)
    return re.sub(r"'(?:\\.|[^'])*'|\"(?:\\.|[^\"])*\"|`(?:\\.|[^`])*`", '""', l)
depth = 0; started = False; trystack = []; mode = []   # mode stack of 'try'/'catch'/'other' blocks
paren = 0; body = None
for j in range(st, len(src)):
    c0 = clean(src[j])
    for ch in c0:
        if ch == '(': paren += 1
        elif ch == ')': paren -= 1
    if paren == 0 and re.search(r'(=>|\))\s*(?::[^{]*)?\{\s*$', c0):
        body = j; break
for j in range(st, body):
    print(f'{j+1:>6}  {src[j].rstrip()[:150]}')
for j in range(body, len(src)):
    c = clean(src[j]); inside_try = any(m == 'try' for m in mode)
    kinds = []
    for m in re.finditer(r'\btry\s*\{|\bcatch\s*(?:\([^)]*\))?\s*\{|\bfinally\s*\{|\{|\}', c):
        t = m.group(0)
        if t == '}':
            if mode: mode.pop()
            depth -= 1
        else:
            depth += 1; started = True
            mode.append('try' if t.startswith('try') else ('catch' if t.startswith('catch') else ('finally' if t.startswith('finally') else 'other')))
    now_try = any(m == 'try' for m in mode)
    in_catch = any(m in ('catch', 'finally') for m in mode)
    if not (inside_try and now_try) and src[j].strip() and not src[j].strip().startswith(('//', '*', '/*')):
        tag = 'C' if in_catch else ('T' if now_try else ' ')
        print(f'{j+1:>6}{tag} {src[j].rstrip()[:150]}')
    if started and depth == 0: break
