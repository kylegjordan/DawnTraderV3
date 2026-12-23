#!/usr/bin/env python3
"""ci_text — B-CONVERSATION-INDEX: THE normalization, stated once (pre-audit A63, C-4).

    normalize(text) = casefold the text, then split at every non-token character.
    A token character is a Unicode letter or digit; everything else (space, punctuation, `_`, `-`, `=`, `/` ...) splits.

The index stores and searches ONLY this form, so the planted-secret gate searches every byte the build wrote both as
raw bytes and in this form; planted values are drawn lowercase with no separators, so the two forms coincide.
"""
import re

TOKEN_RX = re.compile(r"[^\W_]+")


def normalize(text):
    return TOKEN_RX.findall((text or "").casefold())


def norm_string(text):
    return " ".join(normalize(text))
