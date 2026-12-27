#!/usr/bin/env python3
"""ci_redact — B-CONVERSATION-INDEX: the INDEX-ONLY redaction pass, run AFTER the existing redactor.

The existing `dt_transcript.Redactor` is reused UNCHANGED (scope OBJ-4: changing it would change the Claude archive).
Its own header lists what it misses. This pass covers some of those, for the index only (pre-audit A63):
  P2b  a GENERIC secret name with a separator (`"api_key": "<v>"`, `TOKEN: <v>`) — see GENERIC below.
  P4a  a secret after a command-line flag, `--password <v>`, `--token <v>`, `-p <v>`: the value is replaced by
       `[REDACTED flag:<flag>]`. Applied to every passage. (`--password=<v>` is caught first by P2b, so the receipt
       books that form as `generic-name`, not as P4a.)
  P4c  (a) the glued form `-p<v>`, and (b) a listed shapeless value of 6 or more characters (the redactor's layer (c)
       is blind under 12). Langston ask 1: a REGISTERED MISS for the private index, but the shared (git-public) copy
       must catch both before it ships, so `shared_leaks` is run on every shared-copy row and a hit refuses the build.
`hmac_hits` is also the G2 scan of the planted-secret gate.

STATED LIMIT (C-6, C-16): the 6-or-more-character match and G2 test only against the KNOWN layer-(c) list. A shapeless
secret that is not on that list is invisible to both. They are regression checks, not detectors.
"""
import hashlib
import hmac
import re
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

FLAG_NAMES = r"password|passwd|pass|token|secret|api-key|apikey|access-key|auth"
FLAG = re.compile(r"(?P<flag>(?<![\w-])--(?:%s))(?P<sep>[ \t]+|=)(?P<val>[^\s\"']+|\"[^\"\n]*\"|'[^'\n]*')"
                  % FLAG_NAMES, re.IGNORECASE)
SHORT_P = re.compile(r"(?P<flag>(?<![\w-])-p)(?P<sep>[ \t]+)(?P<val>[^\s\"'-][^\s\"']*)")
GLUED_P = re.compile(r"(?<![\w-])-p(?P<val>[^\s\"'=-][^\s\"']{3,})")
TOKEN6 = re.compile(r"[A-Za-z0-9_\-+/=.]{6,}")


# P2b (ADDED IN STEP 3, outside the reviewed plan — raised for ruling at Step 4): the existing redactor's layer (b)
# lists the project's own key NAMES, so a generic name (`"api_key": "..."`, `TOKEN: ...`, `client_secret=...`) is not
# caught by name — both forms are in the pre-audit's P2 table. Index-only, value 8+ characters (so `max_tokens: 4096`
# is untouched), never re-redacting a marker.
GENERIC = re.compile(r"(?P<name>(?<![\w-])[\w-]*?(?:api[_-]?key|secret|token|passw(?:or)?d|pwd|access[_-]?key"
                     r"|private[_-]?key|credential)s?)(?P<sep>[\"']?[ \t]*(?::|=|->)[ \t]*)"
                     r"(?:(?P<q>[\"'])(?P<qval>(?!\[REDACTED)[^\"'\n]{8,})(?P=q)"
                     r"|(?P<raw>(?!\[REDACTED)[^\s,;}\])]{8,}))", re.IGNORECASE)


def index_pass(text, counts=None):
    """The index-only pass, for every passage: P2b generic names, then P4a flag forms."""
    counts = {} if counts is None else counts

    def named(m):
        k = "generic-name"
        counts[k] = counts.get(k, 0) + 1
        if m.group("q"):
            return m.group("name") + m.group("sep") + m.group("q") + "[REDACTED %s]" % k + m.group("q")
        return m.group("name") + m.group("sep") + "[REDACTED %s]" % k

    def hit(m):
        k = "flag:" + m.group("flag").lstrip("-").lower()
        counts[k] = counts.get(k, 0) + 1
        return m.group("flag") + m.group("sep") + "[REDACTED %s]" % k
    text = GENERIC.sub(named, text or "")
    text = FLAG.sub(hit, text)
    return SHORT_P.sub(hit, text)


def flag_hits(text):
    """G2's re-run of the flag rule: flag forms whose value is not already a marker. Returns kinds, never values."""
    out = []
    for rx in (FLAG, SHORT_P):
        for m in rx.finditer(text or ""):
            if not m.group("val").lstrip("\"'").startswith("[REDACTED"):
                out.append("flag:" + m.group("flag").lstrip("-").lower())
    return out


def hmac_hits(text, redactor, min_len=6):
    """Names of layer-(c) list entries whose value appears in `text` as a token of `min_len`+ characters, whole or
    behind any `=` of the token. Uses the redactor's own loaded list and key; returns [] when layer (c) is off."""
    by_len, key = getattr(redactor, "by_len", None), getattr(redactor, "key", None)
    if not by_len or not key:
        return []
    found = []
    for m in TOKEN6.finditer(text or ""):
        t = m.group(0)
        cands = [t, t[:-1] if t.endswith(".") else None] + [t[i + 1:] for i, ch in enumerate(t) if ch == "="]
        for c in cands:
            if c and len(c) >= min_len and len(c) in by_len:
                n = by_len[len(c)].get(hmac.new(key, c.encode("utf-8"), hashlib.sha256).hexdigest())
                if n:
                    found.append(n)
    return found


def shared_leaks(text, redactor):
    """P4c for the shared copy: a glued `-p<v>` or a listed value of 6+ characters. Returns a list of kinds (no values)."""
    kinds = ["glued-flag:-p"] * len(GLUED_P.findall(text or ""))
    kinds += ["value:" + n for n in hmac_hits(text, redactor)]
    return kinds
