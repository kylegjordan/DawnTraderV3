#!/usr/bin/env python3
"""ci_text — B-CONVERSATION-INDEX: THE normalization, stated once (pre-audit A63, C-4).

    normalize(text) = casefold the text, then split at every non-token character.
    A token character is a Unicode letter or digit; everything else (space, punctuation, `_`, `-`, `=`, `/` ...) splits.

The index stores and searches ONLY this form, so the planted-secret gate searches every byte the build wrote both as
raw bytes and in this form; planted values are drawn lowercase with no separators, so the two forms coincide.
"""
import hashlib
import re
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

TOKEN_RX = re.compile(r"[^\W_]+")


def normalize(text):
    return TOKEN_RX.findall((text or "").casefold())


def norm_string(text):
    return " ".join(normalize(text))
