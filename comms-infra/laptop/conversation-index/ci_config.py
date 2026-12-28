#!/usr/bin/env python3
"""ci_config — B-CONVERSATION-INDEX: load and validate the checked-in source configuration (`ci_sources.json`).

Pre-audit A62: one key, `reviewer_histories`, is `off` or `on`. `on` also needs a non-empty `decision` naming the PM
decision row that records Kyle's yes; `on` without one is REFUSED (exit 2). Nothing else in the design reads the value
except `ci_build`, which constructs the class-6 collector only when it is `on`.
`shared_classes` lists the source classes whose rows may appear in the shared (git-public) index copy; class 6
(`reviewer_histories`) may never be listed there.
Stdlib only; run with `python -I`.
"""
import json
import os

CONFIG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ci_sources.json")
CLASSES = ("claude_crew", "codex", "documents", "commits", "legacy_chatgpt", "reviewer_histories")


class ConfigRefused(Exception):
    """A configuration the build must not run under. The CLI maps it to exit 2."""
    exit_code = 2


def validate(d):
    if not isinstance(d, dict):
        raise ConfigRefused("configuration is not a JSON object")
    rh = d.get("reviewer_histories")
    if rh not in ("off", "on"):
        raise ConfigRefused("reviewer_histories must be 'off' or 'on', got %r" % (rh,))
    if rh == "on" and not str(d.get("decision") or "").strip():
        raise ConfigRefused("reviewer_histories is 'on' with no decision row: Kyle's yes must be recorded first")
    shared = d.get("shared_classes")
    if not isinstance(shared, list) or any(c not in CLASSES for c in shared):
        raise ConfigRefused("shared_classes must list known classes only")
    if "reviewer_histories" in shared:
        raise ConfigRefused("reviewer_histories may never be a shared class")
    return d


def load(path=CONFIG_PATH):
    try:
        with open(path, encoding="utf-8") as fh:
            d = json.load(fh)
    except (OSError, ValueError) as e:
        raise ConfigRefused("configuration could not be read: %s" % type(e).__name__)
    return validate(d)
