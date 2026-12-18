"""Render the offline review candidate for planning the frozen opening-volume query."""

import hashlib
import sys

from p7a_opening_volume import CATALOG, CATALOG_SHA256, PINNED_LEAVES, TABLE, leaf_name, render_query


EXPLAIN = "EXPLAIN (ANALYZE FALSE, VERBOSE TRUE, SETTINGS FALSE, FORMAT JSON)"
ACQUISITION_SHA256 = "fd189d647526ceb3d3a95fea9800bab5144b0973346428c7a7cf97b019196fc5"


def render_plan_query(**binding):
    """Keep the exact reviewed query body inside a plan-only transaction."""
    acquisition = render_query(**binding)
    if not binding and hashlib.sha256(acquisition.encode()).hexdigest() != ACQUISITION_SHA256:
        raise ValueError("opening-volume query changed from reviewed bytes")
    settings, statement = acquisition.split("\n\n", 1)
    if not statement.startswith("WITH metadata AS MATERIALIZED (") or not statement.endswith("\n\nCOMMIT;\n"):
        raise ValueError("unexpected opening-volume transaction")
    statement = statement.removesuffix("\n\nCOMMIT;\n")
    catalog = CATALOG.read_text(encoding="utf-8")
    if hashlib.sha256(catalog.encode()).hexdigest() != CATALOG_SHA256:
        raise ValueError("catalog statement changed from reviewed bytes")
    catalog = catalog.split("\n\n", 1)[1].removesuffix(";\nCOMMIT;\n")
    relations = ", ".join(f"ONLY public.{name}" for name in (TABLE, *(leaf_name(month) for month in PINNED_LEAVES)))

    def witness(phase):
        return f"""WITH metadata AS MATERIALIZED (
{catalog}
)
SELECT '{phase}' AS phase, to_jsonb(m) AS route_witness,
       pg_catalog.row_security_active(m.parent_oid::regclass) AS parent_row_security,
       pg_catalog.row_security_active(m.leaf_oid::regclass) AS leaf_row_security
FROM metadata AS m
ORDER BY m.name;"""

    return f"""{settings}
LOCK TABLE {relations} IN ACCESS SHARE MODE NOWAIT;

{witness("before")}

{EXPLAIN}
{statement}

{witness("after")}

COMMIT;
"""


if __name__ == "__main__":
    sys.stdout.buffer.write(render_plan_query().encode("utf-8"))
