# B-SYMBOL-CLASS-IDENTITY (row 19, #1024) P12 — the CUTOVER-MOMENT READ of in-flight per-instrument alert rows.
# Read-only. Runs ON STAGING, sent over stdin so no quoting survives the trip:
#     ssh root@188.245.193.8 'python3 -' < scripts/symbol-class-cutover-read.py
#
# Why it exists (Langston's Step-2 PROCEED, condition P12): the P11 deploy changes the dedupe key of eight alert
# families from <family>-<mode>-<SYMBOL> to <family>-<mode>-<assetClass>|<SYMBOL>. A row minted under the OLD key and
# still open at the deploy instant is the population at risk, and that population is a DEPLOY-INSTANT fact, not a
# pre-audit fact — so it is read here, at the cutover, rather than rewritten by a migration (the rows do not carry
# their class, so a rewriter has nothing to rewrite from). The price-skip reader accepts BOTH shapes for one deploy
# cycle (venue-quiet-alerting.ts matchPriceSkipKey); the legacy arm is dropped in the named follow-up.
#
# Run it twice: just BEFORE the deploy (the at-risk population) and after the first post-deploy sweep (what is left).
# It reads the WHOLE file (never a tail, #980), keeps the last row per id, and counts every NON-TERMINAL row
# (state != resolved) in each family by key shape:
#   classed   — <family>-<mode>-<valid class>|<SYMBOL>   (the new shape)
#   unclassed — <family>-<mode>-unclassed|<SYMBOL>       (the builder's counted fallback; never self-resolves)
#   legacy    — <family>-<mode>-<SYMBOL>                 (the old shape; price-skip clears it for one cycle)
#   other     — under the family prefix but neither mode nor shape parses (should be 0)
# Every legacy, unclassed and other row is listed with its FULL id. The last line is a COUNT line naming the host —
# the positive control: no COUNT line means the read did not finish, and a host that is not staging means a stray
# local copy was read. Neither is "nothing in flight".
#
# The two lists below are pinned to their TypeScript sources by server/tests/unit/symbol-class-cutover-read.test.ts.
import json, os, socket

PATH = '/var/log/dawntrader/system-alerts.jsonl'
# B-XSTOCK-SCAN-STALLS design B r2: compaction moves resolved rows older than 7 days to the archive. It is read FIRST
# and the live file second, so the last row per id still wins and family_rows_resolved / ids do not shrink. An archive
# that exists but cannot be opened raises, so no COUNT line prints (the read did not finish, never "nothing").
# A single UNPARSEABLE line is skipped, as the live read always did, and the archive read does the same on purpose
# (Langston, Gate C call 2). A skipped ARCHIVE line can
# only have been a resolved row, and resolved rows are excluded from family_rows_open and flagged, so the skip cannot
# move the two numbers this read exists for: it can shorten only ids= and family_rows_resolved=. Refusing the whole
# file over one line would trade a short count for no count.
ARCHIVE = '/var/log/dawntrader/system-alerts.archive.jsonl'

# = INSTRUMENT_ALERT_FAMILIES in server/services/instrument-alert-keys.ts
FAMILIES = [
    'price-skip',
    'close-entry-cost-from-record',
    'close-entry-cost-missing',
    'close-record-unresolved',
    'book-state-hollow',
    'close-refused',
    'reconcile-left-open',
    'flatten-left-open',
]
# = the values of ASSET_CLASSES in shared/asset-classes.ts
VALID_CLASSES = {
    'crypto_spot', 'crypto_perp', 'xstock_spot', 'xstock_perp',
    'equity_spot', 'equity_futures', 'commodity_futures', 'fx_spot',
}
UNCLASSED = 'unclassed'
MODES = ('paper', 'live')


def shape(family, key):
    """Return (shape, mode) for a key under this family's prefix, or None if the key is not this family's."""
    for mode in MODES:
        prefix = '%s-%s-' % (family, mode)
        if not key.startswith(prefix):
            continue
        rest = key[len(prefix):]
        if '|' in rest:
            cls = rest.split('|', 1)[0]
            if cls in VALID_CLASSES:
                return ('classed', mode)
            if cls == UNCLASSED:
                return ('unclassed', mode)
            return ('other', mode)
        return ('legacy', mode) if rest else ('other', mode)
    return None


def family_of(key):
    # Longest family first, so no family is shadowed by a shorter one that shares its start.
    for family in sorted(FAMILIES, key=len, reverse=True):
        s = shape(family, key)
        if s is not None:
            return family, s
    return None


last = {}
for path in ([ARCHIVE] if os.path.exists(ARCHIVE) else []) + [PATH]:
    for raw in open(path, encoding='utf-8', errors='replace'):
        raw = raw.strip()
        if not raw:
            continue
        try:
            a = json.loads(raw)
        except Exception:
            continue
        if a.get('id'):
            last[a['id']] = a

counts = {f: {'classed': 0, 'unclassed': 0, 'legacy': 0, 'other': 0} for f in FAMILIES}
terminal_in_families = 0
flagged = []
for a in last.values():
    key = a.get('dedupe_key')
    if not isinstance(key, str):
        continue
    hit = family_of(key)
    if hit is None:
        continue
    family, (sh, mode) = hit
    if a.get('state') == 'resolved':
        terminal_in_families += 1
        continue
    counts[family][sh] += 1
    if sh != 'classed':
        flagged.append((family, sh, a))

for f in FAMILIES:
    c = counts[f]
    print('FAMILY | %-28s | classed=%d unclassed=%d legacy=%d other=%d' % (f, c['classed'], c['unclassed'], c['legacy'], c['other']))
for family, sh, a in sorted(flagged, key=lambda x: (x[0], x[1], str(x[2].get('fired_at') or ''))):
    print('%-9s| %s | %s | %s | ack=%s | fired=%s | %s' % (
        sh.upper(), family, a.get('id'), a.get('state'), 'y' if a.get('acknowledged_at') else 'n',
        a.get('fired_at'), a.get('dedupe_key')))
open_total = sum(sum(c.values()) for c in counts.values())
print('COUNT | host=%s ids=%d family_rows_resolved=%d family_rows_open=%d flagged=%d' % (
    socket.gethostname(), len(last), terminal_in_families, open_total, len(flagged)))
