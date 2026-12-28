"""OBJ-5 path-card re-run, step 3: mechanical checks on filled path cards (Langston 1585439822535729264
R5-a/b; R4 fold-in 1585441342115418196 conditions a and c).

Usage: python -I path_check.py [--pin <checkout at 8c8b46bf6>] <filled cards file> [<more files> ...]

Per card, refuses (exit 1, every failure printed) unless:
  - no `___` is left;
  - the PATH names its forks as `F1: ... | F2: ...` (or is one unlabelled path), and for each fork exactly ONE
    exit is `taken` (a fallthrough counts as an exit; with forks the taken exit carries `[F<n>]` or `[F1,F2]`);
  - every `diverted at <path:line>` cites a path:line that appears in the PATH, and its `→ takes E<k>` names an
    exit that is taken;
  - every `unreachable: <path:line>` names a path:line that does NOT appear in the PATH (a line on the card
    cannot be an unconditional cut), and states that the cut holds with the input present;
  - every R4 read (A<n>, B<n>) carries a form on arrival from the fixed list: `raw absence`, `substituted value`,
    `typed negative`, `throw`, `hole` (the absent input never reaches the read, yet its output changes: the (f)
    cell), `not reached`, or `unaffected`; every form but `unaffected` cites the path:line that sets it, and
    that line is on the PATH, is the site, or is a taken exit (the form is derived from the card);
  - `unaffected` if and only if `ARM: none:`, and `ARM: none:` carries `SINK: n/a (arm none) · R6: n/a (arm none)`;
  - every fork named in any SHAPE-EXITS cell gets a clause in every read that answers the cells (a shared-fork
    cell is otherwise answered through a fork it shares: Langston 1585686392963596370 overlap; chosen over a
    composite-key rule, which would ask for 70 restated segments where each fork is already answered).
  - with --pin: a `SINK: contained (terminates at <path:line>: console.x ...)` names a line that holds a console
    call (Langston 1585691352207986729 R4: the traced form keeps its trace and gets the same mechanical check).
  - with --pin: a `SINK: log (<path:line>)` cites a line whose text holds a console call (Langston 1585683906525528136
    R3 rider 1: the log sink kind is declared, and checked so it cannot become a catch-all).
  - a `hole` never carries `ARM: none:` (W14's shape). A `hole` lettered other than P is listed as a WARN for
    review: under Langston's (f) ruling a hole is P unless the read compares the collection against a roster,
    count or keyed slot.
  - with --pin <checkout>: a `not reached` cut cites a line that can leave the path (a test, an exit token or a
    short-circuit), unless the card says it throws - in ARRIVES, ARM, or the PATH fork that cites the line (Langston 1585597293019529228 condition 4: an awaited read leaves
    the path only on a throw). A file name that does not resolve to exactly one pin file is passed, not failed.
  - with --pin: a `not reached` read whose R6 names a signal cites at least one line inside the body of the branch
    that reaches its exit - from the diverting test (the first less-indented line above the exit token) to the
    token (Langston 1585597293019529228 condition 3). WARN, not FAIL: an R6 citing only other files (a called
    logger), one citing the body of a same-file function the branch calls (cite the call site instead), and one on
    a throw exit (its signal is the catch, outside the branch).
"""
import re
import sys
from pathlib import Path

LOC = re.compile(r'[\w./-]+\.\w+:\d+')
SHAPE_SCOPE = None
NOTES = {}
EX = re.compile(r'^  - (E\d+) (\S+:\d+) .* · CLASS: (.*) · R6: (.*)$')
RD = re.compile(r'^  - ([AB]\d+) .* · ARRIVES: (.*) · ARM: (.*) · SINK: (.*) · R6: (.*)$')
FORMS = ('raw absence', 'substituted value', 'typed negative', 'throw', 'hole', 'not reached', 'unaffected')
WARN = []


def norm(loc):
    return loc.split('/')[-1]


PIN = None
_SRC = {}
UNRESOLVED = set()
CALL = re.compile(r'\bawait\b|\bnew\s+[A-Za-z_$]|(?<![\w$])(?!(?:if|for|while|switch|catch|return|typeof)\b)[A-Za-z_$][\w$.]*\s*(?:<[\w$.,\s\[\]|<>]*>\s*)?\(')  # a generic call f<T>( counts
UNL = re.compile(r'\b(returns?|returned|continues?|throws?|thrown|breaks?|exits?)\s+(?:(?:early|earlier|first|instead|already|null|false|undefined|out)\s+)?(?:at|from)\s+([\w./-]+\.\w+:\d+)')
LEAVES = re.compile(r'\b(if|else|return|continue|break|throw|catch|case|default|while|for|switch)\b|\?|&&|\|\|')


def leaves(loc):
    """True if the pin's source line can divert control: a test, an exit token, or a short-circuit (condition 4)."""
    f, n = loc.rsplit(':', 1)
    if not _SRC.get('__index__'):
        import subprocess
        _SRC['__index__'] = subprocess.run(['git', '-C', str(PIN), 'ls-files', '*.ts'], capture_output=True, text=True,
                                           check=True).stdout.split()
    hits = [PIN / q for q in _SRC['__index__'] if q == f or q.endswith('/' + f)]
    if len(hits) != 1:
        UNRESOLVED.add(f)  # fail closed (Langston 1585602804150575227: the old 'passed' escape was latent)
        return False
    if hits[0] not in _SRC:
        _SRC[hits[0]] = hits[0].read_text(encoding='utf-8').split('\n')
    src = _SRC[hits[0]]
    k = int(n) - 1
    if not 0 <= k < len(src):
        return False
    # a statement spanning lines (a multi-line ternary or condition) is read to its end, at most 4 lines
    stmt = src[k].split('//')[0]
    # a line with no code (blank, a // comment, or inside a /* */ block) cannot divert control and must not borrow the
    # next statement through the continuation read below (Langston 1585613261221404683 FINDING-1: a gate cited on the
    # comment line :5453 passed because the read ran on into :5454-5455)
    if not stmt.strip() or stmt.lstrip().startswith(('*', '/*')):
        return False
    for j in range(k + 1, min(k + 4, len(src))):
        if stmt.rstrip().endswith((';', '{', '}')):
            break
        stmt += ' ' + src[j].split('//')[0]
    return bool(LEAVES.search(stmt))


# Langston 1585619608734535711 FINDING-3: leaves() is lexical over the raw line, so a control word inside a string or
# template literal ("addAlert failed for ..."), a ternary assignment, a `?? 0` default or an arrow's `&&` all passed
# route (a). A gate is a statement that tests and diverts, so route (a) also requires a real control keyword once the
# literals are stripped. leaves() itself is unchanged (unlisted() and condition 4 still use it). Honest bound: STRIP_LIT
# is lexical too (a nested ${} holding a backtick, or a regex literal holding a quote, can fool it).
GATE_KW = re.compile(r'\b(if|else|return|continue|break|throw|catch|case|default|while|for|switch)\b')
STRIP_LIT = re.compile(r'`(?:\\.|[^`\\])*`|\'(?:\\.|[^\'\\])*\'|"(?:\\.|[^"\\])*"')


def gates(loc):
    """True if the pin's statement at loc can divert control AND carries a control keyword outside its literals."""
    return leaves(loc) and bool(GATE_KW.search(STRIP_LIT.sub(' ', stmt_at(loc))))


def guard_ok(loc, member=''):
    """A SHAPE-EXITS member's guard line (amendment 1, read at the pin - Langston 1585619608734535711 FINDING-2): it
    resolves to exactly one pin file, names a code line in it, and that statement can divert or default once its
    literals are stripped (a test, an exit, `?`, `?.`, `??`, `&&` or `||` - a member's own guard is often a `??` default,
    so the gate keyword test is NOT applied here). A member whose name says it THROWS may instead cite the awaited
    call that rejects (an await on the stripped statement - a bare call is not enough: a log call inside the catch
    would pass): its guard is the rejection, not a test on that line."""
    st = STRIP_LIT.sub(' ', stmt_at(loc))
    if not st.strip():
        return False
    if LEAVES.search(st):
        return True
    if not (re.search(r'\bthrow', member) and re.search(r'\bawait\b', st)):
        return False
    # Langston 1585639065028399186 R1 closure: an await inside a catch body (a notify or log of the error) is not the
    # rejecting call, so the throw clause FAILS when any enclosing opener above the cited line is a catch. Langston
    # 1585644929391267973: the WHOLE opener chain, not the nearest (active-execution-engine.ts:2568 sits in a try that
    # sits in a catch), and an optional catch binding (`} catch {`) counts.
    _, src = source(loc)
    k = int(loc.rsplit(':', 1)[1]) - 1
    if src is None or not 0 <= k < len(src):
        return False
    ind = len(src[k]) - len(src[k].lstrip())
    for j in range(k - 1, -1, -1):
        line = src[j]
        if not line.strip():
            continue
        lind = len(line) - len(line.lstrip())
        if lind < ind:
            if re.search(r'\bcatch\s*[({]', STRIP_LIT.sub(' ', line.split('//')[0])):
                return False
            ind = lind
            if ind == 0:
                break
    return True


def source(loc):
    """The pin's source lines for a file name (None if it does not resolve to exactly one pin file)."""
    f = loc.rsplit(':', 1)[0]
    if not _SRC.get('__index__'):
        import subprocess
        _SRC['__index__'] = subprocess.run(['git', '-C', str(PIN), 'ls-files', '*.ts'], capture_output=True, text=True,
                                           check=True).stdout.split()
    hits = [PIN / q for q in _SRC['__index__'] if q == f or q.endswith('/' + f)]
    if len(hits) != 1:
        return None, None
    if hits[0] not in _SRC:
        _SRC[hits[0]] = hits[0].read_text(encoding='utf-8').split('\n')
    return hits[0], _SRC[hits[0]]


def branch_span(loc):
    """(file, opener, exit) for the block holding the exit token at loc: walk up from it to the first non-blank line
    indented less, which is the diverting test (or the else/catch) that owns the branch (condition 3)."""
    f, src = source(loc)
    if src is None:
        return None
    k = int(loc.rsplit(':', 1)[1]) - 1
    if not 0 <= k < len(src):
        return None
    ind = len(src[k]) - len(src[k].lstrip())
    j = k - 1
    while j >= 0 and (not src[j].strip() or len(src[j]) - len(src[j].lstrip()) >= ind):
        j -= 1
    return f, j + 1, k + 1


def r6_in_branch(r6, exit_loc, cut_loc):
    """Condition 3: a not-reached read's R6 cites a line inside the body of the branch that reaches its exit.
    Returns 'ok', 'fail' or 'warn' (every cited line is in another file, e.g. a called logger: not checkable)."""
    span = branch_span(exit_loc)
    if span is None:
        return 'warn'
    f, lo, hi = span
    # the signal's own location only: a bracketed clause is an annotation (a census, a contract, a granularity) and
    # citing the exit line inside one must not satisfy the position test (C5.4#1's census cites :926)
    sig = re.sub(r'\[[^\]]*\]', ' ', r6)
    cites = LOC.findall(sig) + [exit_loc.rsplit(':', 1)[0] + m for m in re.findall(r'(?<![\w.])(:\d+)', sig)]
    same, other = [], []
    for c in cites:
        cf, _ = source(c)
        (same if cf == f else other).append(int(c.rsplit(':', 1)[1]))
    def routes():
        # Langston 1585610696329138237: each clause is checked for CONTENT, not presence. (c) names a granularity word;
        # (b) cites write sites AND caller sites, each with a line; (a) cites the gate line in the exit's own file at or
        # before the exit, and (d) cites the contract line - a HYPOTHESIS in place of (d) is a WARN, never a silent PASS.
        tag = {k: v.strip() for k, v in re.findall(r'\[(gated|contract|unique|granularity):([^\]]*)\]', r6)}
        gran = bool(re.search(r'per-event|per-cycle|per-class|aggregate|per-call', tag.get('granularity', '')))
        u = tag.get('unique', '')
        uniq = bool(re.search(r'write sites?\b[^;]*?(?:[\w./-]+\.\w+)?:\d+', u)
                    and re.search(r'caller[^;]*?(?:[\w./-]+\.\w+)?:\d+', u))
        g = LOC_OR_COLON.search(tag.get('gated', ''))
        gated = False
        if g:
            # Langston 1585613261221404683 FINDING-1: position alone passed a gate moved onto a comment or a declaration.
            # A bare :NNN is read in the exit's own file, which branch_span has already resolved. A cited file that does
            # not resolve fails closed here (source() returns None), but source() records nothing, so it raises no
            # UNRESOLVED line (corrected per Langston 1585619608734535711). The cited line must also be a real gate:
            # gates() (FINDING-3), which requires a control keyword outside string and template literals.
            gl = g.group(0) if not g.group(0).startswith(':') else exit_loc.rsplit(':', 1)[0] + g.group(0)
            gf = source(gl)[0]
            gated = gf is not None and gf == f and int(gl.rsplit(':', 1)[1]) <= hi and (not PIN or gates(gl))
        con = tag.get('contract', '')
        if gran and uniq:
            return 'routed'
        if gran and gated and LOC_OR_COLON.search(con) and not con.startswith('HYPOTHESIS'):
            return 'routed'
        if gran and gated and con.startswith('HYPOTHESIS'):
            return 'routed-hypothesis'
        return None
    if same and any(lo <= n <= hi for n in same):
        return 'ok'
    # the routes run before the cross-file return: a callee counter in another file is exactly the case route (b)'s
    # census exists for (C2.12#1), and it read as "not checkable" while the census was never consulted
    rv = routes()
    if rv:
        return rv
    if not same:
        return 'warn' if other else 'none'
    # the read's own diverting test is its cut: a line on the path from the cut to the exit is inside (C9.4#1)
    if cut_loc and source(cut_loc)[0] == f:
        cl = int(cut_loc.rsplit(':', 1)[1])
        if cl < lo and any(cl <= n <= hi for n in same):
            return 'ok'
    _, src = source(exit_loc)
    # Langston 1585608070942425122: the span is a fast PASS, not the decider. The decider is discrimination: does the
    # signal fire on this shape and no other the card enumerates. Three further routes, each stated in the R6:
    # (a) [gated: <loc>] the line executes only under a condition entailing the shape, with (d) the entailment's
    #     carrier [contract: <loc>] or the word HYPOTHESIS; (b) [unique: ...] a census of the signal's write sites and
    #     its enclosing function's call sites; (c) [granularity: ...] per-event line or per-cycle aggregate, required
    #     with (a) or (b).
    # a caller line that runs on the exit's returned value (a value-carrying return): inside a caller branch whose
    # condition tests that value (the 15-line radius it replaces had no semantic content - C7.9#1 / C5.4#1)
    xfn = enclosing_fn(src, hi)
    if xfn and any(caller_branch_tests(src, xfn, n) for n in same if not lo <= n <= hi):
        return 'after' if 'assigned only at' in r6 else 'after-uncensused'
    if re.search(r'\bthrow\b', src[hi - 1]):
        return 'throw'
    body = '\n'.join(src[lo - 1:hi])
    for n in same:
        name = enclosing_fn(src, n)
        if name and re.search(r'\b' + re.escape(name) + r'\s*\(', body):
            return 'callee'
    return 'fail'


LOC_OR_COLON = re.compile(r'(?:[\w./-]+\.\w+)?:\d+')
ASSIGN = re.compile(r'^\s*(?:const|let|var)?\s*([A-Za-z_$][\w$]*)\s*=(?!=)\s*(.*)$')
DESTR = re.compile(r'^\s*(?:const|let|var)?\s*\{([^}]*)\}\s*=(?!=)\s*(.*)$')
IFOPEN = re.compile(r'\bif\s*\((.*)')


def fn_start(src, n):
    for j in range(min(n, len(src)) - 1, -1, -1):
        if is_fn_def(src, j) and _fn_covers(src, j, n):
            return j
    return 0


def caller_branch_tests(src, xfn, n):
    """True when line n sits in a caller (not xfn) inside an if-branch whose condition tests a value carried from a
    call to xfn earlier in the same caller function (the call's result, traced through plain and destructured
    assignments)."""
    if enclosing_fn(src, n) == xfn:
        return False
    st = fn_start(src, n)
    call = next((j for j in range(st, n - 1) if re.search(r'\b' + re.escape(xfn) + r'\s*\(', src[j])
                 and not FNDEF.match(src[j])), None)
    if call is None:
        return False
    ind = len(src[n - 1]) - len(src[n - 1].lstrip())
    opener = None
    for j in range(n - 1, call, -1):
        q = src[j]
        if IFOPEN.search(q) and (j == n - 1 or len(q) - len(q.lstrip()) < ind):
            opener = j
            break
    if opener is None:
        return False
    cond = IFOPEN.search(src[opener]).group(1)
    if re.search(r'\b' + re.escape(xfn) + r'\s*\(', cond):
        return True
    taint = set()
    for j in range(call, opener):
        q = src[j]
        m, d = ASSIGN.match(q), DESTR.match(q)
        rhs = (d.group(2) if d else m.group(2) if m else '')
        hit = j == call or any(re.search(r'\b' + re.escape(t) + r'\b', rhs) for t in taint)
        if hit and d:
            taint |= {x.split(':')[-1].strip() for x in d.group(1).split(',') if x.strip()}
        elif hit and m:
            taint.add(m.group(1))
    return any(re.search(r'\b' + re.escape(t) + r'\b', cond) for t in taint)


FNDEF = re.compile(r'^\s*(?:export\s+)?(?:(?:public|private|protected|static|async|readonly)\s+)*(?:function\s+)?'
                   r'([A-Za-z_$][\w$]*)\s*(?:<[^()]*?>)?\s*\(')  # optional generic parameters (X2.2#1)
NOTFN = {'if', 'for', 'while', 'switch', 'catch', 'return', 'await', 'new', 'typeof', 'super', 'try'}


_FN_STR = re.compile(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"|`(?:\\.|[^`\\])*`")


def _fn_code(l):
    """A line's code: '' for a block-comment line, inline /* */ and // comments removed, string bodies emptied."""
    s = l.strip()
    if s.startswith(('*', '/*', '*/')):
        return ''
    return _FN_STR.sub('""', re.sub(r'/\*.*?\*/', ' ', l)).split('//')[0]


def _fn_def_close(src, j):
    """Whether line j starts a function or method DEFINITION. FNDEF alone also matches a call statement such as
    'archiveSignalEval({' or 'advanceBookStateComparator(position.symbol, {', which then read as a function boundary:
    with the end-of-scope rule below, 897 of 920 "other-function" not-reached cuts (353 of 353 read-level, 544 of 567
    cell-level) were same-function cuts split that way, and one signal check (N15#1 A2) passed through a call name
    (CC-A, 2026-12-24; FN_FINDER_CONTROL.py, FN_BOUNDARY_CONTROL.py). Here the parameter
    list's matching ')' must be followed, within six lines, by '{' or '=>' (a body), or by ':' (a return type) with a
    '{' before any ';' (a ';' first is an interface or overload signature). Returns the 0-based line of the parameter
    list's closing ')' for a definition, else None."""
    m = FNDEF.match(src[j])
    ok = False
    if m and m.group(1) not in NOTFN:
        text, q, depth, rest = _fn_code(src[j][m.end() - 1:]), j, 0, None
        while True:
            for i, ch in enumerate(text):
                if ch == '(':
                    depth += 1
                elif ch == ')':
                    depth -= 1
                    if depth == 0:
                        rest = text[i + 1:]
                        break
            if rest is not None:
                break
            q += 1
            if q >= len(src) or q > j + 200:  # a parameter list can carry long doc comments (aee _closePositionBody)
                break
            text = _fn_code(src[q])
        if rest is not None:
            s = (rest + ' ' + ' '.join(_fn_code(src[x]) for x in range(q + 1, min(q + 7, len(src))))).lstrip()
            if s.startswith(('{', '=>')):
                ok = True
            elif s.startswith(':'):
                b, c = s.find('{'), s.find(';')
                ok = b != -1 and (c == -1 or b < c)
    return q if ok else None


def is_fn_def(src, j):
    return _fn_def_close(src, j) is not None


def _fn_body_end(src, j):
    """For a definition at 0-based line j: the 0-based line its body closes on - the first line after the parameter
    list at the definition's own indent that is a bare '}' (optionally ';' or ','). A line such as '  }> {' or
    '} | null {' closes an object-type return annotation and opens the body instead. A one-line body closes on j.
    None when no such line is found."""
    q = _fn_def_close(src, j)
    code = _fn_code(src[q])
    if q == j and code.count('{') and code.count('{') == code.count('}'):
        return j
    d = _ind(src[j])
    return next((r for r in range(q + 1, len(src))
                 if src[r].strip() and _ind(src[r]) <= d and re.match(r'\s*\}\s*[;,]?\s*$', _fn_code(src[r]))), None)


def _fn_covers(src, j, n):
    """For a definition at 0-based line j: False when 1-based line n lies after its body has closed (a nested
    function defined earlier in the enclosing function, e.g. fx5 computeDistStats at :1525 seen from :1806, C1.1#2)."""
    e = _fn_body_end(src, j)
    return e is None or n - 1 <= e


def enclosing_fn(src, n):
    for j in range(min(n, len(src)) - 1, -1, -1):
        if is_fn_def(src, j) and _fn_covers(src, j, n):
            return FNDEF.match(src[j]).group(1)
    return None


def stmt_at(loc):
    """The pin's statement at loc, read to its end over at most 4 lines ('' if the file or line does not resolve)."""
    f, src = source(loc)
    if src is None:
        return ''
    k = int(loc.rsplit(':', 1)[1]) - 1
    if not 0 <= k < len(src):
        return ''
    stmt = src[k].split('//')[0]
    # a line with no code (blank, a // comment, or inside a /* */ block) cannot divert control and must not borrow the
    # next statement through the continuation read below (Langston 1585613261221404683 FINDING-1: a gate cited on the
    # comment line :5453 passed because the read ran on into :5454-5455)
    if not stmt.strip() or stmt.lstrip().startswith(('*', '/*')):
        return ''
    for j in range(k + 1, min(k + 4, len(src))):
        if stmt.rstrip().endswith((';', '{', '}')):
            break
        stmt += ' ' + src[j].split('//')[0]
    return stmt


def throws_stated(loc, arr, arm, path):
    """The card states the cut throws (in ARRIVES, in ARM, or in a PATH fork segment that cites the cut line) AND the
    code agrees: the cut statement is a call that can reject or throw (await, new, or a call expression). Langston
    1585602804150575227: the prose clause alone let 961 of 961 not-reached cells through, so it had no power."""
    said = re.search(r'\bthrow', arr + ' ' + arm) or any(
        re.search(r'\bthrow', seg) and norm(loc) in {norm(x) for x in LOC.findall(seg)} for seg in path.split('|'))
    return bool(said) and bool(CALL.search(stmt_at(loc)))


# NOT-REACHED MECHANISM (Langston 1585702570410770566 taxonomy, rulings 1585706258206433393 R1-R3). Replaces leaves() as
# the test for a not-reached cut, which passed nearly any line of TypeScript and treated catch, else and case as exits.
# A cut passes only as one of five mechanisms, read at the pin:
#   terminator      the cited statement starts with return/throw/continue/break
#   guard-arm       the cited line heads a test whose own arm holds a terminator at the arm's top level (R1: the guard
#                   line is the anchor; the one-line form `if (x) return;` counts)
#   not-entered     the cited line heads a construct (if/else chain, loop, switch, case, catch) and the read sits
#                   inside it, in the same file
#   call-throw      the cited statement is a call the card says throws, and the callee resolves at the pin to a body
#                   that holds a throw (R2: resolved once per callee in CALLEE_THROWS); an unresolved callee is a
#                   HYPOTHESIS, counted and warned, never a cut
#   same-line       the cited line is the read's own line and short-circuits (?, &&, ||, ??) (R3: its own sub-form); a one-line `if (c) read();` on that line counts too
#   off-path        the cited line is the read's own line and sits in a function other than the card's (the card's
#                   path never enters it; a class field initialiser or another method) - not in the taxonomy yet
#   other-function  the read sits in a function other than the cut's: whether the cut stops the call that reaches
#                   the read is a call-graph claim this lexical test cannot check, so it is counted and listed
#                   (OTHERFN), never passed silently - not in the taxonomy yet
# Two shapes extend these: a one-line `try { ... } catch { return ...; }` counts as guard-arm (the catch arm leaves),
# and a ternary whose arm holds the read counts as not-entered. A one-line arm is split into its top-level
# statements, so a terminator nested in an inner `if` on the same line does not count.
# Any throw-based cut (a throw terminator, a guard arm whose terminator is a throw, a call-throw) must also survive the
# interposition test: walking out from the throw, the first try that does not also enclose the read catches it, and the
# cut fails if that catch's body does not leave at its top level (return/throw/continue/break) - control then reaches
# a read placed in the catch or after the try. Depth is _ind (leading whitespace), the presite proxy, with its limits:
# a tab-indented line in the span fails closed; promise .catch() handlers, finally blocks and a read in another file
# than the throw are not seen (the last is counted as MECH_NOTES['interposition not checked: cross-file']).
TERM_RE = re.compile(r'\s*(?:\}\s*)?(return|throw|continue|break)\b')
HEAD_RE = re.compile(r'\s*(?:\}\s*)?(?:else\s+)?(if|else|for|while|switch|case|default|catch)\b')
CHAIN_RE = re.compile(r'\s*\}\s*(else|catch|finally)\b')
TOPEXIT_RE = re.compile(r'\s*(?:\}\s*)?(?:return|throw|continue|break)\b')
MECH_NOTES = {}
OTHERFN = []
GRAN = ['read']  # set by each nr_mech caller: 'read' (a read's own ARRIVES cut) or 'cell' (one per-cell clause)
CROSSED = []  # every catch _caught_at walks into: (1-based catch line, what its arm does)
CALLEE_THROWS = {}
_FNINDEX = {}


def _note(k):
    MECH_NOTES[k] = MECH_NOTES.get(k, 0) + 1


def _construct_end(src, k):
    """0-based exclusive end of the construct headed at line k, an if/else or try/catch chain read as one construct."""
    d = _ind(src[k])
    j = k + 1
    while j < len(src):
        s = src[j]
        if s.strip() and _ind(s) <= d:
            if CHAIN_RE.match(s):
                j += 1
                continue
            if re.match(r'\s*\}\s*$', s):
                nxt = next((t for t in src[j + 1:j + 4] if t.strip()), '')
                if _ind(nxt) == _ind(s) and re.match(r'\s*(else|catch|finally)\b', nxt):
                    j += 1
                    continue
                return j + 1
            return j
        j += 1
    return j


def _arm(src, k):
    """The first arm of the head at line k: the lines after it, deeper than it, up to the first line that is not."""
    d, out = _ind(src[k]), []
    for j in range(k + 1, len(src)):
        if src[j].strip() and _ind(src[j]) <= d:
            break
        out.append(j)
    return out


def _top_stmts(s):
    """The top-level statements of the first balanced {...} block in s, or None if it does not close on this line."""
    i = s.find('{')
    if i < 0:
        return None
    depth, cur, out = 0, '', []
    for ch in s[i:]:
        if ch in '({[':
            depth += 1
            if depth == 1:
                continue
        elif ch in ')}]':
            depth -= 1
            if depth == 0:
                out.append(cur)
                return [x.strip() for x in out if x.strip()]
        if depth == 1 and ch == ';':
            out.append(cur)
            cur = ''
        elif depth >= 1:
            cur += ch
    return None


def _oneline_arm(line):
    """For a head whose arm sits on its own line: the terminator word at the arm's top level, '' if the arm is on the
    line and has none, None if the arm is not on this line. `if (a) { if (b) return; log(); }` gives '' (the nested
    return is not top level); `if (a) { n++; continue; }` and `if (a) return;` give the word."""
    s = STRIP_LIT.sub(' ', line.split('//')[0])
    m = re.match(r'\s*(?:\}\s*)?(?:else\s+)?(if|for|while|switch|catch)\b\s*\(', s)
    if m:
        depth, j = 0, m.end() - 1
        while j < len(s):
            depth += {'(': 1, ')': -1}.get(s[j], 0)
            if depth == 0:
                break
            j += 1
        rest = s[j + 1:].strip()
    else:
        m = re.match(r'\s*(?:\}\s*)?else\b(?!\s+if\b)', s)
        if not m:
            return None
        rest = s[m.end():].strip()
    if not rest:
        return None
    if rest.startswith('{'):
        st = _top_stmts(rest)
        if st is None:
            return None
        hit = next((x for x in st if re.match(r'(return|throw|continue|break)\b', x)), None)
        return re.match(r'\w+', hit).group(0) if hit else ''
    w = re.match(r'(return|throw|continue|break)\b', rest)
    return w.group(1) if w else ''


def _arm_terminator(src, k):
    """0-based line of a terminator at the top level of the head's own arm, or of the head itself for a one-line guard."""
    one = _oneline_arm(src[k])
    if one:
        return k
    if one == '':
        return None
    arm = [j for j in _arm(src, k) if src[j].strip() and not src[j].lstrip().startswith(('//', '*', '/*'))]
    if not arm:
        return None
    top = min(_ind(src[j]) for j in arm)
    return next((j for j in arm if _ind(src[j]) == top and TOPEXIT_RE.match(src[j])), None)


def _caught_at(src, t, r):
    """For a throw at 0-based line t and a read at 0-based line r in the same file: the 1-based line of the catch that
    takes the throw and lets control reach the read, or None if no such catch (the cut holds)."""
    d = _ind(src[t])
    for j in range(t - 1, -1, -1):
        s = src[j]
        if not s.strip() or _ind(s) >= d:
            continue
        d = _ind(s)
        if is_fn_def(src, j):
            return None  # the throw leaves the function: nothing in this function can catch it
        if not re.search(r'\btry\s*\{\s*$', s):
            continue
        c = next((q for q in range(t + 1, len(src)) if _ind(src[q]) == d and re.match(r'\s*\}\s*catch\b', src[q])), None)
        if c is None:
            continue  # try/finally: the throw goes on outward
        if j < r < c:
            continue  # the read is inside the same try, after the throw: skipped, try the next try out
        body = [q for q in range(c + 1, len(src)) if src[q].strip()]
        top = []
        for q in body:
            if _ind(src[q]) <= d:
                break
            top.append(q)
        tind = min((_ind(src[q]) for q in top), default=None)
        if top and c < r <= top[-1]:
            CROSSED.append((c + 1, 'holds the read in its own arm'))
            return c + 1  # the read sits inside this catch: the throw lands on it whatever the arm does after
        leaves_top = any(_ind(src[q]) == tind and TOPEXIT_RE.match(src[q]) for q in top) if top else False
        if leaves_top:
            if any(_ind(src[q]) == tind and re.match(r'\s*throw\b', src[q]) for q in top):
                CROSSED.append((c + 1, 'rethrows'))
                t, d = c, _ind(src[c])  # re-thrown: carry on outward from the catch
                continue
            w = next(TOPEXIT_RE.match(src[q]).group(0).strip() for q in top if _ind(src[q]) == tind and TOPEXIT_RE.match(src[q]))
            CROSSED.append((c + 1, 'leaves by ' + w))
            _note('interposed catch crossed, its arm leaves (cut holds)')
            return None
        CROSSED.append((c + 1, 'falls through to the read'))
        return c + 1
    return None


def _fn_index():
    if not _FNINDEX:
        import subprocess
        files = [q for q in subprocess.run(['git', '-C', str(PIN), 'ls-files', '*.ts'], capture_output=True, text=True,
                                           check=True).stdout.split()
                 if q.startswith(('server/', 'shared/')) and '/__tests__/' not in q and not q.endswith(('.test.ts', '.spec.ts'))]
        for q in files:
            _ls = (PIN / q).read_text(encoding='utf-8').split('\n')
            for i, l in enumerate(_ls):
                m = FNDEF.match(l)
                if m and is_fn_def(_ls, i):
                    _FNINDEX.setdefault(m.group(1), []).append((q, i))
                m = re.match(r'\s*(?:export\s+)?(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(.*=>\s*\{\s*$', l)
                if m:
                    _FNINDEX.setdefault(m.group(1), []).append((q, i))
        _FNINDEX['__built__'] = [('', 0)]
    return _FNINDEX


def callee_throw(stmt):
    """R2: resolve the first (outermost) called name on the statement - the call the statement makes - to one definition
    at the pin and look for a throw in its body.
    Returns (callee, 'file:line' of the throw) or (callee, None) - None is a HYPOTHESIS, not a cut."""
    names = [m.group(1) for m in re.finditer(r'([A-Za-z_$][\w$]*)\s*(?:<[^()]*>)?\s*\(', STRIP_LIT.sub(' ', stmt))
             if m.group(1) not in NOTFN | {'Promise', 'Error', 'parseFloat', 'parseInt', 'Number', 'String', 'race', 'all'}]
    if not names:
        return None, None
    callee = names[0]
    if callee in CALLEE_THROWS:
        return callee, CALLEE_THROWS[callee]
    defs = _fn_index().get(callee, [])
    hit = None
    if len(defs) == 1:
        q, i = defs[0]
        src = (PIN / q).read_text(encoding='utf-8').split('\n')
        # the body's own extent, not _construct_end: that stops at the end of a multi-line parameter list, so a throw
        # in the body was never seen and every callee read as unresolved (CC-A 2026-12-24: 0 of 8 resolved)
        e = (_fn_body_end(src, i) if is_fn_def(src, i) else None) or _construct_end(src, i)
        for j in range(i + 1, e):
            if re.match(r'\s*throw\b', src[j]) and _caught_at(src, j, e) is None:
                hit = f'{q}:{j + 1}'
                break
    CALLEE_THROWS[callee] = hit
    return callee, hit


def nr_mech(cut, readloc, said_throw, card_fn=None):
    """(mechanism, problem). mechanism is one of the five above, or None; problem is a FAIL reason or ''. A HYPOTHESIS
    call-throw returns ('call-throw', '') and is counted in MECH_NOTES, not failed (Langston R2)."""
    f, src = source(cut)
    if src is None:
        return None, f'{cut} does not resolve to one pin file'
    k = int(cut.rsplit(':', 1)[1]) - 1
    if not 0 <= k < len(src):
        return None, f'{cut} is past the end of its file'
    line = src[k]
    same_file = readloc is not None and norm(readloc).rsplit(':', 1)[0] == norm(cut).rsplit(':', 1)[0]
    r = int(readloc.rsplit(':', 1)[1]) - 1 if same_file else None
    span = range(min(k, r if r is not None else k), max(k, r if r is not None else k) + 1)
    if any(src[q].startswith('\t') for q in span):
        return None, f'{cut}: a tab-indented line between cut and read (depth unreadable, fail closed)'

    def throw_ok(t):
        if r is None:
            _note('interposition not checked: cross-file')
            return ''
        c = _caught_at(src, t, r)
        return f'the throw at {norm(cut).rsplit(":", 1)[0]}:{t + 1} is caught at :{c} and control reaches the read' if c else ''

    if r is not None and k > r and enclosing_fn(src, k + 1) == enclosing_fn(src, r + 1):
        return None, f'{cut} comes after the read :{r + 1} in the same function'
    if r is not None and r != k and enclosing_fn(src, k + 1) != enclosing_fn(src, r + 1):
        # per level only, as for call-throw below (Langston 1585731537318715413)
        OTHERFN.append((cut, readloc, bool(said_throw)))
        _note(f'other-function {GRAN[0]}-level' + (' THROW-STATED' if said_throw else ''))
        return 'other-function', ''
    stmt = STRIP_LIT.sub(' ', stmt_at(cut))
    if r is not None and r == k and re.search(r'\?|&&|\|\|', stmt):
        return 'same-line', ''
    if r is not None and r == k and _oneline_arm(line) is not None and re.match(r'\s*(?:\}\s*)?(?:else\s+)?if\b', line):
        return 'same-line', ''  # `if (c) read();` on the read's own line: the test skips the read, as `c && read()` does
    if r is not None and r == k and card_fn and enclosing_fn(src, k + 1) != card_fn:
        return 'off-path', ''  # the read's own line, in a function the card's path does not enter
    cm = re.search(r'\bcatch\b\s*(?:\([^)]*\))?\s*(\{.*)$', STRIP_LIT.sub(' ', line.split('//')[0]))
    if r is not None and r == k and re.match(r'\s*try\s*\{', line) and cm:
        return 'same-line', ''  # a read on a one-line try/catch's own line sits in the catch: the try selects whether it runs (P-4 G-same-line, so:676; Langston 1585754425438380144)
    if re.match(r'\s*try\s*\{', line) and cm:
        st = _top_stmts(cm.group(1)) or []
        w = next((x for x in st if re.match(r'(return|throw|continue|break)\b', x)), None)
        if w:
            return 'guard-arm', ''  # one-line try whose catch arm leaves: a throw in the try takes the catch's exit
    if r is not None and k < r and re.search(r'\?(?![.?])', re.sub(r'\?\?', ' ', stmt)):
        e = next((q for q in range(k + 1, len(src)) if src[q].strip() and _ind(src[q]) <= _ind(line)), len(src))
        if r <= e:
            return 'not-entered', ''  # a ternary whose arm holds the read
    tm = TERM_RE.match(line)
    if tm:
        return 'terminator', throw_ok(k) if tm.group(1) == 'throw' else ''
    if HEAD_RE.match(line):
        if r is not None and k < r < _construct_end(src, k):
            return 'not-entered', ''
        t = _arm_terminator(src, k)
        if t is not None:
            return 'guard-arm', throw_ok(t) if re.search(r'\bthrow\b', STRIP_LIT.sub(' ', src[t].split('//')[0])) else ''
        return None, f'{cut} heads a construct that neither contains the read nor ends its arm in a terminator'
    if said_throw and CALL.search(stmt):
        callee, site = callee_throw(stmt)
        if site is None:
            # per level only (Langston 1585731537318715413): an unlabelled key summed read- and cell-level, and 459 of the
            # 960 not-reached reads also carry a per-cell block, so one unresolved callee was counted twice
            _note(f'call-throw HYPOTHESIS {GRAN[0]}-level')
        return 'call-throw', throw_ok(k)
    return None, f'{cut} is none of terminator, guard arm, construct head over the read, call stated to throw, or same-line short-circuit'


def unlisted(card, name):
    """Amendment 2 (Langston 1585602804150575227): an exit the card's own text names - an exit word, then 'at' or
    'from' and a path:line that can leave the path - that is not in the exit table. Machine-derived, so the author who
    omitted the exit is not the one who has to type it. Lexical limit: only that phrase form is read."""
    exl = {norm(m.group(2)) for l in card for m in [EX.match(l)] if m}
    out, seen = [], set()
    for l in card:
        for m in UNL.finditer(l):
            loc = m.group(2)
            if norm(loc) in exl or norm(loc) in seen or not PIN or not leaves(loc):
                continue
            seen.add(norm(loc))
            out.append(f'{name}: UNLISTED exit named by the card itself: "{m.group(0)}" is not in the exit table')
    return out


SHAPE_CELL = re.compile(r'^(E\d+)\s*\(([^)]*)\)\s*\[([^\]]*)\](?:\s*\{([^}]*)\})?$')
# Langston 1585641377415561257 R3 form (b): a shape that leaves BEFORE the site keeps its cell, with exit class
# pre-site and three fields. PRE-SITE (PS<n>) [member · condition; ...] {guard: <loc> `<predicate verbatim>` ·
# exit: <loc> <throw|return>[ via <callee loc>] · entails: <one line>}
PRE_CELL = re.compile(r'^PRE-SITE\s*\((PS\d*)\)\s*\[([^\]]*)\]\s*\{guard:\s*(\S+:\d+)\s+`([^`]+)`\s*·\s*'
                      r'exit:\s*(\S+:\d+)\s+(throw|return)(?:\s+via\s+(\S+:\d+))?\s*·\s*entails:\s*([^}]+)\}$')
PRESITE = []
JS_WORDS = {'or', 'and', 'not', 'this', 'null', 'undefined', 'true', 'false', 'length', 'typeof', 'new', 'return', 'throw'}


CARRIES = []
SHARED = []    # (card, cell index, labels): a cell with no fork label of its own (overlap, not identical)
NOCELL = []    # (card, read): every per-cell segment says not reached
WIDE = []
CARRY_WIDE = {}
_cw = Path(__file__).with_name('CARRY_WIDE.tsv')
if _cw.exists():
    for _l in _cw.read_text(encoding='utf-8').splitlines():
        if _l.strip() and not _l.startswith('#'):
            _f = _l.split('\t')
            CARRY_WIDE[(_f[0], _f[1], _f[2])] = (_f[3], _f[4])


def carry(card, name, member, loc, field, errs):
    """Langston 1585639065028399186 R2: a member no line distinguishes is written `carry <loc> <field>` (the field may
    be a slash list of the names it takes). (1) loc resolves to exactly one pin file and its statement names a field
    token; (2) FAILS if any gates()-passing line cited on the card's own PATH names a field token - the carry claims
    nothing on this path examines the field; (3) every carry is enumerated in the output."""
    card_file = name.split(' ')[2].rsplit(':', 1)[0]
    f_short = loc.rsplit(':', 1)[0]
    if card_file == f_short or card_file.endswith('/' + f_short):
        loc = card_file + ':' + loc.rsplit(':', 1)[1]
    toks = [t for t in field.split('/') if t]
    word = lambda t, st: re.search(r'(?<![\w$])' + re.escape(t) + r'(?![\w$])', st)
    st = stmt_at(loc)
    if source(loc)[1] is None or not st.strip() or not any(word(t, STRIP_LIT.sub(' ', st)) for t in toks):
        errs.append(f'{name}: SHAPE-EXITS carry {member!r} cites {loc}, which does not resolve to one pin file or does '
                    f'not name {field} (R2 condition 1)')
    path = ' '.join(l[len('PATH: '):] for l in card if l.startswith('PATH: '))
    cur, plocs = card_file, []
    for m in LOC_OR_COLON.finditer(path):
        x = m.group(0)
        if x.startswith(':'):
            x = cur + x
        else:
            cur = x.rsplit(':', 1)[0]
        plocs.append(x)
    # Langston 1585644929391267973: (a) the denominator is the gates()-passing subset, printed as G of N; (b) the
    # population widens to every gates()-passing line in the site's own file, so an empty PATH subset is not a vacuous 0.
    names = lambda x: any(word(t, STRIP_LIT.sub(' ', stmt_at(x))) for t in toks)
    pd = list(dict.fromkeys(plocs))
    pg = [x for x in pd if gates(x)]
    _, csrc = source(name.split(' ')[2])
    fg = [f'{card_file}:{i + 1}' for i in range(len(csrc or [])) if gates(f'{card_file}:{i + 1}')]
    phits = [x for x in pg if names(x)]
    if phits:
        errs.append(f'{name}: SHAPE-EXITS carry {member!r} ({field}) but the PATH gates on it at {phits} (R2 condition 2)')
    # A file-wide hit matches by NAME, so it may be another object; each one needs a hand disposition in CARRY_WIDE.tsv.
    cid = name.split(' ')[1]
    whits = [x for x in fg if names(x) and x not in phits]
    for x in whits:
        row = CARRY_WIDE.get((cid, member, x))
        if row is None:
            errs.append(f'{name}: SHAPE-EXITS carry {member!r} ({field}): a gate names it at {x} and CARRY_WIDE.tsv has no disposition for it (R2(b))')
        elif row[0] not in ('other-object', 'downstream-value', 'log-only') or source(row[1])[1] is None:
            errs.append(f'{name}: CARRY_WIDE.tsv row for {x} has class {row[0]!r} or evidence {row[1]!r} that does not resolve')
        else:
            WIDE.append((cid, member, x, row[0], row[1]))
    for (c2, m2, x2) in CARRY_WIDE:
        if c2 == cid and m2 == member and x2 not in whits:
            errs.append(f'{name}: CARRY_WIDE.tsv disposes of {x2}, which is not a file-wide hit for {member!r} (stale row)')
    CARRIES.append((name, member, loc, field, [], len(pd), len(phits) + len(whits), len(pg), len(fg)))


def _ind(line):
    return len(line) - len(line.lstrip())


def presite(card, name, label, members_txt, guard, pred, exit_loc, verb, via, entails, prop_tokens, errs):
    """R3 (Langston 1585641377415561257). FAILS: the guard line does not resolve to one pin file in the site's file or its
    statement does not contain the predicate text verbatim; the exit line is not a throw/return of the stated verb; the
    callee line (when given) is not a throw/return; guard or exit is not textually before the site. Textual precedence
    is necessary, not sufficient, so the cell is stamped VERIFIED only when (i) the predicate names the member's own
    property (an identifier from the member's guard text in the members list) and (ii) the guard sits at the site's
    block depth or shallower, with no line between them at a depth below the guard's (its block was not left) and no
    block-opening line between them at a depth below the site's (no intervening branch). Anything else is INFERRED,
    which is not a failure: the entails line then carries the link, and it is not stamped verified.
    A braceless conditional (`if|for|while (...) stmt` on one line) between the guard and the site, or the site line
    itself, counts as an intervening branch (Langston 1585672389973385311 fix 2), and the exit verb is matched with a
    word boundary (fix 1). Depth is `_ind`, a count of leading whitespace characters: a tab-indented file would
    flatten depth silently, so any tab-indented line from guard to site makes the cell INFERRED. The pin's two
    pre-site files hold 0 leading-tab lines (Langston, same ruling), which bounds the proxy there; it is not a
    property of the checker."""
    site = name.split(' ')[2]
    sfile, sline = site.rsplit(':', 1)[0], int(site.rsplit(':', 1)[1])

    def full(loc):
        f = loc.rsplit(':', 1)[0]
        return sfile + ':' + loc.rsplit(':', 1)[1] if (sfile == f or sfile.endswith('/' + f)) else loc
    g, x = full(guard), full(exit_loc)
    norm_ws = lambda t: re.sub(r'\s+', ' ', t).strip()
    if source(g)[1] is None or g.rsplit(':', 1)[0] != sfile or norm_ws(pred) not in norm_ws(stmt_at(g)):
        errs.append(f'{name}: PRE-SITE {label} guard {g} is not in the site file at the pin or its statement does not '
                    f'contain the predicate verbatim ({pred!r}) (R3 field 1)')
        return
    if source(x)[1] is None or x.rsplit(':', 1)[0] != sfile or not re.match(r'\s*' + verb + r'\b', stmt_at(x) or ''):
        errs.append(f'{name}: PRE-SITE {label} exit {x} is not a {verb} in the site file at the pin (R3 field 2)')
        return
    if via is not None and not re.match(r'\s*(return|throw)\b', stmt_at(via) or ''):
        errs.append(f'{name}: PRE-SITE {label} callee line {via} is not a return or throw at the pin (R3 field 2)')
        return
    gl, xl = int(g.rsplit(':', 1)[1]), int(x.rsplit(':', 1)[1])
    if not gl <= xl < sline:
        errs.append(f'{name}: PRE-SITE {label} guard {gl} and exit {xl} are not before the site {sline} in that order')
        return
    if not entails.strip():
        errs.append(f'{name}: PRE-SITE {label} entails is empty (R3 field 3)')
        return
    src = source(g)[1]
    why = []
    word = lambda t: re.search(r'(?<![\w$])' + re.escape(t) + r'(?![\w$])', STRIP_LIT.sub(' ', pred))
    named = sorted(t for t in prop_tokens if word(t))
    if not named:
        why.append(f'predicate names none of {sorted(prop_tokens)}')
    gi, si = _ind(src[gl - 1]), _ind(src[sline - 1])
    if gi > si:
        why.append(f'guard depth {gi} deeper than site depth {si}')
    if any(src[k].startswith('\t') for k in range(gl - 1, sline)):
        why.append('a tab-indented line from guard to site, so leading-whitespace depth is not a sound proxy')
    for k in range(gl, sline):
        t = src[k].split('//')[0]
        if _ind(t) >= gi and re.match(r'\s*(\}\s*)?(else\s+)?(if|for|while)\s*\(', t) and not t.rstrip().endswith('{'):
            why.append(f'braceless branch at :{k + 1}')
            break
    if gi <= si:
        for k in range(gl, sline - 1):
            t = src[k].split('//')[0]
            if not t.strip() or t.lstrip().startswith(('*', '/*')):
                continue
            if _ind(t) < gi:
                why.append(f'the guard block is left at :{k + 1} before the site')
                break
            if _ind(t) < si and _ind(t) > gi - 1 and (t.rstrip().endswith('{') or re.match(r'\s*(\}\s*)?(else|case|catch)\b', t)) \
                    and k + 1 != gl:
                why.append(f'intervening branch at :{k + 1}')
                break
    if via is not None:
        why.append(f'the refusal is implemented in the callee {via}')
    PRESITE.append((name, label, members_txt, g, x, via, 'INFERRED' if why else 'VERIFIED', '; '.join(why) or named))


def shape_exits(card, name, exits, reads, errs):
    """Condition 1 (Langston 1585597293019529228; form approved 1585602804150575227 with three amendments).
    SHAPE-EXITS: E<k> (F<n>[,F<m>]) [member · condition; member · condition] | ... · members: <name> (<loc> <guard>), ...
    · total: yes
    Checks: every cell names an exit on the card's table (an exit not in the table is UNLISTED and refused); every
    member is stated with the code line that distinguishes it (amendment 1: members come from the guard, not the
    prose); the members named in the cells equal the members list; total is yes; and with two or more cells, every
    read carries one clause per cell, by fork label, or names where the shapes converge (amendment 3); no ARRIVES
    form is exempt, `unaffected` included (Langston 1585660563525206130 R1). A cell
    `PRE-SITE (PS<n>) [..] {guard: .. · exit: .. · entails: ..}` holds a shape that leaves before the site; presite()
    checks it (R3) and its fork label for amendment 3 is PS<n>."""
    line = next((l[len('SHAPE-EXITS: '):] for l in card if l.startswith('SHAPE-EXITS: ')), None)
    if line is None:
        return None
    parts = [x.strip() for x in line.split(' · members: ')]
    if len(parts) != 2 or ' · total: ' not in parts[1]:
        errs.append(f'{name}: SHAPE-EXITS is not "<cells> · members: <list> · total: <yes|no>"')
        return None
    cells_txt, rest = parts
    mem_txt, total = rest.rsplit(' · total: ', 1)
    ids = {e for e, _, _, _ in exits}
    cells, named, cell_members = [], set(), []
    pre = []
    for c in [x.strip() for x in cells_txt.split(' | ')]:
        pm = PRE_CELL.match(c)
        if pm:
            label, body = pm.group(1), pm.group(2)
            bm = {ent.split(' · ', 1)[0].strip() for ent in [x.strip() for x in body.split(';') if x.strip()]}
            named |= bm
            cell_members.append(('pre-site', bm))
            cells.append(('pre-site', [label]))
            pre.append(pm.groups())
            continue
        if c.startswith('PRE-SITE'):
            errs.append(f'{name}: SHAPE-EXITS cell {c[:60]!r} is not "PRE-SITE (PS<n>) [..] {{guard: <loc> `<predicate>` · '
                        f'exit: <loc> <throw|return>[ via <loc>] · entails: <line>}}" (R3)')
            continue
        m = SHAPE_CELL.match(c)
        if not m:
            errs.append(f'{name}: SHAPE-EXITS cell {c[:50]!r} is not "E<k> (F..) [member · condition; ...]"')
            continue
        e, forks, body, sig = m.groups()
        if e not in ids:
            errs.append(f'{name}: SHAPE-EXITS cell names {e}, which is not in the exit table (UNLISTED)')
        bm = {ent.split(' · ', 1)[0].strip() for ent in [x.strip() for x in body.split(';') if x.strip()]}
        named |= bm
        cell_members.append((e, bm))
        cells.append((e, [f.strip() for f in forks.split(',') if f.strip()]))
    taken_by = {}
    for e2, _, c2, _ in exits:
        fm2 = re.match(r'taken(?: \[([^\]]*)\])?:', c2)
        if fm2:
            taken_by[e2] = {x.strip() for x in (fm2.group(1) or '').split(',') if x.strip()}
    seen_labels = {}
    for k, (e2, fs) in enumerate(cells):
        key = tuple(sorted(fs))
        if key in seen_labels:
            errs.append(f'{name}: SHAPE-EXITS cells {seen_labels[key] + 1} and {k + 1} share the fork labels {"/".join(key)}, so one '
                        f'clause clears both (Langston 1585670289881178133 R1 condition 1): merge them or give each its own fork')
        seen_labels.setdefault(key, k)
        if e2 == 'pre-site':
            continue
        if e2 not in taken_by:
            errs.append(f'{name}: SHAPE-EXITS cell {k + 1} names {e2}, whose exit row is not taken')
        elif taken_by[e2] and not set(fs) <= taken_by[e2]:
            errs.append(f'{name}: SHAPE-EXITS cell {k + 1} names {e2} under {"/".join(fs)}, but {e2} is taken by '
                        f'{"/".join(sorted(taken_by[e2]))} only')
    for k, (e2, fs) in enumerate(cells):
        others = {f for j, (_, g) in enumerate(cells) if j != k for f in g}
        if len(cells) >= 2 and fs and set(fs) <= others and tuple(sorted(fs)) not in [tuple(sorted(g)) for j, (_, g) in enumerate(cells) if j != k]:
            SHARED.append((name, k + 1, '/'.join(fs)))
    members, carried = {}, set()
    for ent in [x.strip() for x in re.split(r',\s*(?![^()]*\))', mem_txt) if x.strip()]:
        mm = re.match(r'^(.*?)\s*\((.*)\)$', ent)
        if not mm or not LOC_OR_COLON.search(mm.group(2)):
            errs.append(f'{name}: SHAPE-EXITS member {ent[:50]!r} states no guard line (amendment 1)')
            continue
        members[mm.group(1).strip()] = mm.group(2)
        cm = re.match(r'^carry\s+(\S+:\d+)\s+(\S+)', mm.group(2))
        if cm:
            carried.add(mm.group(1).strip())
            if PIN:
                carry(card, name, mm.group(1).strip(), cm.group(1), cm.group(2), errs)
            continue
        if PIN:
            gl = LOC_OR_COLON.search(mm.group(2)).group(0)
            card_file = name.split(' ')[2].rsplit(':', 1)[0]
            gf_short = gl.rsplit(':', 1)[0]
            # a bare :NNN, or a short name that is the card's own file, is read in the card's own file; any other short
            # name must resolve to exactly one pin file (a short name can match a copy elsewhere, e.g. under docs/)
            if not gf_short or card_file == gf_short or card_file.endswith('/' + gf_short):
                gl = card_file + ':' + gl.rsplit(':', 1)[1]
            if not guard_ok(gl, mm.group(1)):
                errs.append(f'{name}: SHAPE-EXITS member {mm.group(1).strip()!r} cites {gl}, which is not a guard line '
                            f'at the pin (no single file, no code line, or nothing that diverts or defaults)')
    for label, body, guard, pred, exit_loc, verb, via, entails in pre:
        bm = [ent.split(' · ', 1)[0].strip() for ent in [x.strip() for x in body.split(';') if x.strip()]]
        toks = set()
        for mname in bm:
            gtxt = re.sub(r'^\S+:\d+\s*', '', members.get(mname, ''))
            toks |= set(re.findall(r'[A-Za-z_$][\w$]*', gtxt)) - JS_WORDS
        if PIN:
            presite(card, name, label, '; '.join(bm), guard, pred, exit_loc, verb, via, entails, toks, errs)
    for e, body_members in cell_members:
        if body_members and body_members <= carried:
            for c in CARRIES:
                if c[0] == name and c[1] in body_members:
                    c[4].append(e)
    if set(members) != named:
        errs.append(f'{name}: SHAPE-EXITS union {sorted(named)} != members {sorted(members)}')
    if total.strip() != 'yes':
        errs.append(f'{name}: SHAPE-EXITS total is {total.strip()!r}, not yes')
    if len(cells) >= 2:
        labels = [fs for _, fs in cells]
        for r, _, cells_r in reads:
            txt = ' '.join(cells_r)
            if re.search(r'converge[sd]? at \S+:\d+|converge[sd]? at :\d+', txt):
                continue
            missing = [fs for fs in labels if not any(re.search(r'\b' + re.escape(f) + r'\b', txt) for f in fs)]
            pcm = re.search(r'\[per-cell: (.*?)\]', txt)
            if pcm and not missing and not cells_r[0].startswith('not reached'):
                segs = [s.strip() for s in re.split(r' · (?=(?:F\d+|PS\d*)[^:]*:)', pcm.group(1))]
                if segs and all(re.match(r'^(?:F\d+|PS\d*)[^:]*:\s*not reached', s) for s in segs):
                    NOCELL.append((name, r))
            for e2, fs in cells:
                if e2 == 'pre-site':
                    pc = re.search(r'\b' + re.escape(fs[0]) + r':\s*([^·\]]*)', txt)
                    if pc and not pc.group(1).strip().startswith('not reached'):
                        errs.append(f'{name} {r}: clause for pre-site cell {fs[0]} does not say "not reached" (R3)')
            if not missing:
                allf = sorted({f for fs in labels for f in fs if not fs[0] == 'pre-site'})
                unnamed = [f for f in allf if not re.search(r'\b' + re.escape(f) + r'\b', txt)]
                if unnamed:
                    errs.append(f'{name} {r}: fork(s) {unnamed} of a shape cell get no clause in this read, though every cell has one (overlap: a cell answered only through a fork it shares)')
            if missing:
                errs.append(f'{name} {r}: {len(cells)} shape cells and this read has no clause for '
                            f'{["/".join(fs) for fs in missing]} and names no convergence (amendment 3)')
    return len(cells)


def check(card, name, site=None):
    errs = unlisted(card, name)
    path = next((l[len('PATH: '):] for l in card if l.startswith('PATH: ')), None)
    exits = [EX.match(l).groups() for l in card if EX.match(l)]
    if path is None or '___' in path:
        return [f'{name}: PATH missing or blank']
    rds = [(m.group(1), None, list(m.groups()[1:])) for m in (RD.match(l) for l in card) if m]
    ncell = shape_exits(card, name, exits, rds, errs)
    if SHAPE_SCOPE is not None and name.split(' ')[1] in SHAPE_SCOPE and ncell is None:
        errs.append(f'{name}: in the SHAPE-EXITS scope ({SHAPE_SCOPE[name.split(" ")[1]]}) and carries no SHAPE-EXITS line')
    if any('___' in c or '___' in r for _, _, c, r in exits):
        errs.append(f'{name}: blank CLASS or R6')
    forks = re.findall(r'(?:^|\|)\s*(F\d+)\s*[\[:]', path) or ['']
    card_fn = next((m.group(1) for m in (re.search(r'\bfunction ([A-Za-z_$][\w$]*) @', l) for l in card) if m), None)
    onpath = {norm(x) for x in LOC.findall(path)}
    taken = {}
    for e, _, c, _ in exits:
        if c.startswith('taken'):
            fm = re.match(r'taken \[(F\d+(?:,\s*F\d+)*)\]', c)
            for f in (re.findall(r'F\d+', fm.group(1)) if fm else ['']):
                taken.setdefault(f, []).append(e)
    for f in forks:
        n = len(taken.get(f, []))
        if n != 1:
            errs.append(f'{name}: fork {f or "(single)"} has {n} taken exits {taken.get(f, [])}')
    extra = set(taken) - set(forks)
    if extra:
        errs.append(f'{name}: taken exits name forks not on the PATH: {sorted(extra)}')
    takenset = {e for v in taken.values() for e in v}
    for e, _, c, _ in exits:
        if c.startswith('diverted at'):
            m = LOC.search(c)
            if not m or norm(m.group(0)) not in onpath:
                errs.append(f'{name} {e}: diverted line {m.group(0) if m else "?"} is not on the PATH')
            t = re.search(r'→ takes (E\d+)', c)
            if not t or t.group(1) not in takenset:
                errs.append(f'{name} {e}: diverted → takes {t.group(1) if t else "?"} is not a taken exit')
        elif c.startswith('unreachable'):
            m = LOC.search(c)
            if not m:
                errs.append(f'{name} {e}: unreachable names no cut')
            elif norm(m.group(0)) in onpath:
                errs.append(f'{name} {e}: unreachable cut {m.group(0)} is ON the PATH')
            if 'holds with the input present' not in c:
                errs.append(f'{name} {e}: unreachable does not state the cut holds with the input present')
        elif not c.startswith('taken'):
            errs.append(f'{name} {e}: CLASS is not taken / diverted at / unreachable')
    allowed = onpath | ({norm(site)} if site else set()) | {norm(p) for e, p, c, _ in exits if c.startswith('taken')}
    for line in card:
        m = RD.match(line)
        if not m:
            continue
        r, arr, arm, sink, r6 = m.groups()
        if '___' in line:
            errs.append(f'{name} {r}: blank cell')
            continue
        form = next((f for f in FORMS if arr.startswith(f)), None)
        if form is None:
            errs.append(f'{name} {r}: ARRIVES is not one of {FORMS}')
            continue
        none = arm.startswith('none')
        if (form == 'unaffected') != none:
            errs.append(f'{name} {r}: ARRIVES {form} with ARM {"none" if none else "a letter"}')
        if none and not (sink.startswith('n/a (arm none)') and r6.startswith('n/a (arm none)')):
            errs.append(f'{name} {r}: ARM none without SINK/R6 n/a (arm none)')
        if sink.startswith('log') and PIN:
            sm = LOC.search(sink)
            if not sm:
                errs.append(f'{name} {r}: SINK log cites no path:line')
            else:
                _, src = source(sm.group(0))
                n = int(sm.group(0).rsplit(':', 1)[1])
                if src is not None and not (0 < n <= len(src) and 'console.' in src[n - 1]):
                    errs.append(f'{name} {r}: SINK log line {sm.group(0)} holds no console call')
        cm = re.match(r'contained \(terminates at ([\w./-]+\.\w+:\d+): console\.', sink)
        if cm and PIN:
            _, src = source(cm.group(1))
            n = int(cm.group(1).rsplit(':', 1)[1])
            if src is not None and not (0 < n <= len(src) and 'console.' in src[n - 1]):
                errs.append(f'{name} {r}: SINK contained names a console terminus at {cm.group(1)}, which holds no console call')
        if form != 'unaffected':
            lm = LOC.search(arr)
            if not lm:
                errs.append(f'{name} {r}: ARRIVES {form} cites no path:line')
            elif norm(lm.group(0)) not in allowed:
                errs.append(f'{name} {r}: ARRIVES line {lm.group(0)} is not on the PATH, the site, or a taken exit')
            elif form == 'not reached' and PIN:
                _rl = re.match(r'\s*-\s+[AB]\d+\s+(?:[^`:]*?\s)?([\w./-]+\.\w+:\d+)\s', line)
                GRAN[0] = 'read'
                _mk, _pb = nr_mech(lm.group(0), _rl.group(1) if _rl else None, throws_stated(lm.group(0), arr, arm, path), card_fn)
                MECH_NOTES['ARRIVES ' + (_mk or 'FAIL')] = MECH_NOTES.get('ARRIVES ' + (_mk or 'FAIL'), 0) + 1
                if _pb:
                    errs.append(f'{name} {r}: not-reached cut: {_pb}')
        # PER-CELL clauses (Langston 1585697954465849526 / 1585702570410770566): a not-reached clause passes on its
        # mechanism (nr_mech); any other located form on membership in the allowed set. Every clause is counted in
        # MECH_NOTES, including the ones dropped unparsed, so the denominator is printed, not assumed (Langston
        # 1585707262045986928 condition (ii)).
        pcm = re.search(r'\[per-cell: (.*)\]', arr)
        if pcm:
            _rl = re.match(r'\s*-\s+[AB]\d+\s+(?:[^`:]*?\s)?([\w./-]+\.\w+:\d+)\s', line)
            readloc = _rl.group(1) if _rl else None
            for cl in pcm.group(1).split(' · '):
                _note('cell clauses')
                if re.match(r'converge at ', cl):
                    _note('cell converge marker (the cells share the next clause)'); continue
                km = re.match(r'((?:F\d+|PS)(?:,F\d+)*(?:/F\d+)*(?: \([^)]*\))?):\s*(.*)', cl)
                if km:
                    key, body = km.group(1), re.sub(r'^fill state \([a-z]\):\s*', '', km.group(2))
                elif any(cl.startswith(f) for f in FORMS):
                    key, body = 'converged', cl  # the shared outcome after a converge marker
                else:
                    _note('cell dropped: no fork key'); continue
                cf = next((f for f in FORMS if body.startswith(f)), None)
                if cf is None:
                    _note('cell dropped: no form'); continue
                if cf == 'unaffected':
                    _note('cell unaffected'); continue
                m2 = re.search(r'([\w./-]+\.\w+:\d+)|(?<![\w.)\]])(:\d+)\b', body[len(cf):])
                if not m2:
                    errs.append(f'{name} {r}: per-cell {key} {cf} cites no location'); continue
                if not readloc and m2.group(2):
                    _note('cell dropped: bare line on a use row'); continue
                loc = m2.group(1) or (readloc.rsplit(':', 1)[0] + m2.group(2))
                if cf != 'not reached':
                    _note('cell ' + cf)
                    if norm(loc) not in allowed:
                        errs.append(f'{name} {r}: per-cell {key} {cf} cites {loc}, not on the PATH, the site, or a taken exit')
                    continue
                # the throw must be stated in THIS clause (or a fork segment citing the line), not anywhere in ARM
                GRAN[0] = 'cell'
                _mk, _pb = nr_mech(loc, readloc, throws_stated(loc, body, '', path), card_fn)
                _note('cell not reached ' + (_mk or 'FAIL'))
                if _pb:
                    errs.append(f'{name} {r}: per-cell {key} not-reached cut: {_pb}')
        if form == 'not reached' and PIN and lm and not r6.lower().startswith(('n/a', 'nothing', 'none')):
            cut = norm(lm.group(0))
            ex = [p for e, p, c, _ in exits if c.startswith('taken') and norm(p) == cut]
            if not ex:
                for seg in (path or '').split('|'):
                    if cut in {norm(x) for x in LOC.findall(seg)}:
                        ids = re.findall(r'→\s*(E\d+)', seg)
                        ex += [p for e, p, c, _ in exits if e in ids]
            per = {p: r6_in_branch(r6, p, lm.group(0)) for p in ex} if ex else {}
            verdicts = set(per.values()) or {'warn'}
            # decided per exit (Langston 1585610696329138237): an annotation that passes one exit cannot carry an
            # exit of the same row whose own verdict fails
            for p, v in per.items():
                if v in ('routed', 'after', 'routed-hypothesis'):
                    NOTES[v] = NOTES.get(v, 0) + 1
            if 'fail' in verdicts and 'ok' not in verdicts:
                pass  # reported by the branch below
            elif 'fail' in verdicts:
                bad = [p for p, v in per.items() if v == 'fail']
                errs.append(f'{name} {r}: R6 {r6[:60]!r} passes some exits but not {",".join(bad)} (condition 3, '
                            f'decided per exit)')
                verdicts = {'ok'}
            if 'routed-hypothesis' in verdicts and 'fail' not in verdicts:
                WARN.append(f'{name} {r}: R6 passes route (a) on a HYPOTHESIS contract, not a cited one: {r6[:60]!r}')
            if 'ok' not in verdicts and not (verdicts - {'routed', 'after', 'routed-hypothesis'}):
                pass
            elif 'ok' not in verdicts and 'fail' in verdicts:
                errs.append(f'{name} {r}: R6 {r6[:60]!r} cites no line inside the branch body of its exit '
                            f'{",".join(ex)} (condition 3)')
            elif 'ok' not in verdicts and 'after-uncensused' in verdicts:
                WARN.append(f'{name} {r}: R6 cites a caller branch testing the returned value but states no census of '
                            f'that value\'s assignment sites ("assigned only at"): {r6[:60]!r}')
            elif 'ok' not in verdicts and 'callee' in verdicts:
                WARN.append(f'{name} {r}: R6 cites the body of a function the branch calls, not the call site: {r6[:60]!r}')
            elif 'ok' not in verdicts and 'throw' in verdicts:
                WARN.append(f'{name} {r}: exit is a throw; R6 cites a line outside the branch (a catch?): {r6[:60]!r}')
            elif 'ok' not in verdicts:
                WARN.append(f'{name} {r}: R6 not checkable at the pin (cross-file or no exit resolved): {r6[:60]!r}')
        if form == 'hole' and not none and not arm.startswith('P'):
            WARN.append(f'{name} {r}: hole lettered {arm[:1]} (P unless the read compares against a roster)')
    return errs


def main():
    global PIN, SHAPE_SCOPE
    args = sys.argv[1:]
    if '--shape-scope' in args:
        i = args.index('--shape-scope')
        SHAPE_SCOPE = {l.split('\t')[0]: l.split('\t')[2] for l in Path(args[i + 1]).read_text(encoding='utf-8').split('\n') if l.strip()}
        args = args[:i] + args[i + 2:]
    if '--pin' in args:
        i = args.index('--pin')
        PIN = Path(args[i + 1])
        args = args[:i] + args[i + 2:]
    errs, ncards, nexits = [], 0, 0
    for f in args:
        card, name = [], None
        for line in Path(f).read_text(encoding='utf-8').split('\n') + ['## END']:
            if line.startswith('## '):
                if name:
                    ncards += 1
                    nexits += sum(1 for l in card if EX.match(l))
                    sm = LOC.search(name)
                    errs += check(card, f'{Path(f).name} {name}', sm.group(0) if sm else None)
                name, card = line[3:].strip(), []
                continue
            card.append(line)
    errs += [f'{u}: file does not resolve to exactly one pin file (fail closed)' for u in sorted(UNRESOLVED)]
    for e in errs:
        print('FAIL', e)
    for w in WARN:
        print('WARN', w)
    for k in sorted(NOTES):
        print(f'NOTE condition 3: {NOTES[k]} exit verdicts passed by route {k!r} (not by the span)')
    for c in CARRIES:
        allc = f' · all-carry cell {",".join(c[4])}: condition 2 is the whole evidence' if c[4] else ''
        print(f'CARRY {c[0]} · {c[1]} · {c[2]} · {c[3]} · PATH {c[7]} of {c[5]} locs gating · file {c[8]} gating lines '
              f'· {c[6]} name it{allc}')
        if c[7] == 0:
            print(f'NOTE carry {c[0].split(" ")[1]} {c[1]!r}: 0 gating locs on the PATH; condition 2 rests on the file-wide read')
    for w in WIDE:
        print(f'WIDE {w[0]} · {w[1]} · {w[2]} · {w[3]} · evidence {w[4]}')
    print(f'NOTE carries: {len(CARRIES)} (R2: enumerated above); file-wide hits dispositioned by hand: {len(WIDE)}')
    for s in SHARED:
        print(f'SHARED {s[0]} · cell {s[1]} ({s[2]}) has no fork label of its own: a clause for another cell clears it')
    print(f'NOTE shared-label cells (overlap, not identical): {len(SHARED)} on {len({s[0] for s in SHARED})} cards')
    for n_ in NOCELL:
        print(f'NOCELL {n_[0]} {n_[1]}')
    print(f'NOTE reads whose ARRIVES is not `not reached` yet run on no cell (every per-cell segment not reached; R2 class): {len(NOCELL)} on '
          f'{len({n_[0] for n_ in NOCELL})} cards')
    for p in PRESITE:
        print(f'PRESITE {p[0]} · {p[1]} [{p[2]}] · guard {p[3]} · exit {p[4]}{" via " + p[5] if p[5] else ""} · {p[6]} ({p[7]})')
    print(f'NOTE pre-site cells: {len(PRESITE)}, VERIFIED {sum(p[6] == "VERIFIED" for p in PRESITE)}, '
          f'INFERRED {sum(p[6] == "INFERRED" for p in PRESITE)} (R3: INFERRED is not stamped verified)')
    for k in sorted(MECH_NOTES):
        print(f'MECH {k}: {MECH_NOTES[k]}')
    for c_, r_, th_ in sorted(set(OTHERFN)):
        print(f'OTHERFN cut {c_} read {r_}' + (' THROW-STATED' if th_ else ''))
    print(f'MECH callees resolved: {sum(v is not None for v in CALLEE_THROWS.values())} of {len(CALLEE_THROWS)}')
    # Langston 1585724389662392443: ARRIVES counts once per READ, the cell counters once per per-cell CLAUSE - the same
    # read at two granularities - so the two are printed apart and never summed.
    for _lab, _pre, _g in (('READ-LEVEL (a read whose own ARRIVES cut is not reached; one per read)', 'ARRIVES ', 'read'),
                           ('CELL-LEVEL (one per per-cell not-reached clause)', 'cell not reached ', 'cell')):
        _nr = {k: v for k, v in MECH_NOTES.items() if k.startswith(_pre)}
        _of = sum(v for k, v in _nr.items() if k.endswith(' other-function'))
        _op = sum(v for k, v in _nr.items() if k.endswith(' off-path'))
        _th = MECH_NOTES.get(f'other-function {_g}-level THROW-STATED', 0)
        _hy = MECH_NOTES.get(f'call-throw HYPOTHESIS {_g}-level', 0)
        print(f'NOT-REACHED {_lab}: {sum(_nr.values())} · checked lexically at the pin {sum(_nr.values()) - _of - _op - _hy} · '
              f'listed, NOT checked: other-function {_of} ({_th} state a throw a caller catch could take), off-path {_op}, '
              f'call-throw whose callee does not resolve to a throw at the pin {_hy}')
    print('NOT-REACHED: the two lines above are one population at two granularities and are not summed; the failure count '
          'below is of the checked sets and the membership checks, not of a full pass (Langston 1585716670234759249)')
    _pairs = set(OTHERFN); _tp = {(c, r) for c, r, th in _pairs if th}
    print(f'OTHERFN WORK-LIST: the OTHERFN lines above are distinct (cut, read) pairs, not clauses: {len({(c, r) for c, r, _ in _pairs})} pairs, '
          f'{len(_tp)} THROW-STATED (the caller-catch pass works these); the READ-LEVEL and CELL-LEVEL counts are the coverage denominators (Langston 1585721034718585087)')
    print(f'cards {ncards} · exits {nexits} (exit rows on the cards; PATH_CARD_METHOD.md Step 1 reconciles them to the R5 join) · failures {len(errs)}')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
