"""Structural equivalence of p6b_price.py (old, receipt blob) and its main()-refactor (new). Exit 0 = equivalent.
Checks, each against the syntax tree (comments and layout ignored, nothing else):
 1 every statement before the pipeline is identical, in order;
 2 every helper the pipeline defined is identical, in order;
 3 main's body after its docstring and `global` lines is the old pipeline, statement for statement, in order, with the
   one permitted edit `ap.parse_args()` -> `ap.parse_args(argv)`;
 4 `global` covers every name the old pipeline bound at top level (so every helper still reads the same names);
 5 the module adds only `if __name__ == '__main__': main()`."""
import ast, sys
old = ast.parse(open(sys.argv[1], encoding='utf-8').read())
new = ast.parse(open(sys.argv[2], encoding='utf-8').read())
D = lambda n: ast.dump(n, include_attributes=False)
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok:
        fails.append(what)
start = next(i for i, n in enumerate(old.body) if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', None) == 'ap')
pre, moved = old.body[:start], old.body[start:]
odefs = [n for n in moved if isinstance(n, ast.FunctionDef)]
orest = [n for n in moved if not isinstance(n, ast.FunctionDef)]
check([D(n) for n in new.body[:len(pre)]] == [D(n) for n in pre], '1 the %d statements before the pipeline are identical' % len(pre))
ndefs = new.body[len(pre):len(pre) + len(odefs)]
check([D(n) for n in ndefs] == [D(n) for n in odefs], '2 the %d helpers are identical: %s' % (len(odefs), ', '.join(d.name for d in odefs)))
mains = [n for n in new.body if isinstance(n, ast.FunctionDef) and n.name == 'main']
check(len(mains) == 1 and new.body[len(pre) + len(odefs)] is mains[0], 'main follows the helpers')
m = mains[0]
body = list(m.body)
assert isinstance(body[0], ast.Expr) and isinstance(body[0].value, ast.Constant)
body = body[1:]
gl = []
while body and isinstance(body[0], ast.Global):
    gl += body.pop(0).names
class Norm(ast.NodeTransformer):
    def visit_Call(self, c):
        self.generic_visit(c)
        if isinstance(c.func, ast.Attribute) and c.func.attr == 'parse_args' and len(c.args) == 1 \
                and isinstance(c.args[0], ast.Name) and c.args[0].id == 'argv':
            c.args = []
        return c
edits = sum(1 for n in ast.walk(m) if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)
            and n.func.attr == 'parse_args' and n.args)   # counted BEFORE Norm, which edits in place
nb = [D(Norm().visit(n)) for n in body]
check(nb == [D(n) for n in orest], '3 main runs the old pipeline unchanged: %d statements, one permitted edit' % len(orest))
check(edits == 1, '3b exactly one parse_args(argv) edit (found %d)' % edits)
bound = set()
for n in orest:
    st = [n]
    while st:
        x = st.pop()
        if isinstance(x, (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp, ast.Lambda)):
            continue
        if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store):
            bound.add(x.id)
        st.extend(ast.iter_child_nodes(x))
check(bound <= set(gl), '4 global covers all %d names the pipeline binds (missing: %s)' % (len(bound), sorted(bound - set(gl))))
check(set(gl) <= bound, '4b global declares nothing extra (extra: %s)' % sorted(set(gl) - bound))
tail = new.body[len(pre) + len(odefs) + 1:]
want = ast.parse("if __name__ == '__main__':\n    main()\n").body
check([D(n) for n in tail] == [D(n) for n in want], "5 the only addition is the __main__ guard")
print('EQUIVALENT' if not fails else 'NOT EQUIVALENT: %d check(s) failed' % len(fails))
sys.exit(1 if fails else 0)
