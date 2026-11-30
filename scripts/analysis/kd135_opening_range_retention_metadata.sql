-- KD-135 A12. One metadata-only receipt for the first-session arrival day and its successor.
WITH expected(child_name, utc_lower, utc_upper) AS (
  VALUES
    ('xstock_bar_revision_event_2026_11_30', TIMESTAMPTZ '2026-11-30 00:00:00+00', TIMESTAMPTZ '2026-12-01 00:00:00+00'),
    ('xstock_bar_revision_event_2026_12_01', TIMESTAMPTZ '2026-12-01 00:00:00+00', TIMESTAMPTZ '2026-12-02 00:00:00+00')
),
policy AS (
  SELECT count(*) AS row_count,
         min(pg_catalog.jsonb_typeof(value)) AS value_type,
         min(CASE WHEN pg_catalog.jsonb_typeof(value) = 'number' THEN value::numeric END) AS days
  FROM public.module_constants
  WHERE module_name = 'data_lifecycle' AND constant_name = 'xstock_bar_revision_event.hot_retention_days'
    AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
),
policy_check AS (
  SELECT policy.*,
         -- JavaScript Number rounds ties to even: half the minimum subnormal becomes zero,
         -- and the midpoint between the maximum finite double and 2^1024 becomes infinity.
         CASE WHEN days > 0 AND days < trunc(power(2::numeric, 1024)) - trunc(power(2::numeric, 970))
              THEN days * trunc(power(2::numeric, 1075)) > 1
              ELSE false END AS finite_positive_days
  FROM policy
),
parent AS (
  SELECT relation.oid, pg_catalog.pg_get_partkeydef(relation.oid) AS partition_key,
         key_column.atttypid AS arrival_key_type
  FROM pg_catalog.pg_class AS relation
  JOIN pg_catalog.pg_namespace AS ns ON ns.oid = relation.relnamespace
  JOIN pg_catalog.pg_partitioned_table AS definition ON definition.partrelid = relation.oid
  LEFT JOIN pg_catalog.pg_attribute AS key_column
    ON key_column.attrelid = relation.oid AND key_column.attnum = definition.partattrs[0]
    AND definition.partnatts = 1 AND NOT key_column.attisdropped
  WHERE ns.nspname = 'public' AND relation.relname = 'xstock_bar_revision_event' AND relation.relkind = 'p'
),
parent_names AS (
  SELECT count(*) AS row_count
  FROM pg_catalog.pg_class
  WHERE relname = 'xstock_bar_revision_event' AND relkind IN ('p', 'r')
),
attached AS (
  SELECT child.relname AS child_name, child.oid, ns.nspname AS child_schema,
         count(*) OVER (PARTITION BY child.relname) AS same_name_child_count,
         child.relkind = 'r' AND child.relispartition AND NOT inheritance.inhdetachpending AS attached_leaf,
         pg_catalog.pg_get_expr(child.relpartbound, child.oid) AS bound_expression
  FROM parent
  JOIN pg_catalog.pg_inherits AS inheritance ON inheritance.inhparent = parent.oid
  JOIN pg_catalog.pg_class AS child ON child.oid = inheritance.inhrelid
  JOIN pg_catalog.pg_namespace AS ns ON ns.oid = child.relnamespace
  JOIN expected ON expected.child_name = child.relname
),
parts AS (
  SELECT attached.*,
         pg_catalog.regexp_match(bound_expression,
           $bound$^FOR VALUES FROM [(]'([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9:.]+[+-][0-9:]+)'[)] TO [(]'([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9:.]+[+-][0-9:]+)'[)]$$bound$) AS bound_parts
  FROM attached
  WHERE child_schema = 'public'
),
bounds AS (
  SELECT parts.*, bound_parts[1]::timestamptz AS actual_lower, bound_parts[2]::timestamptz AS actual_upper
  FROM parts
)
SELECT pg_catalog.statement_timestamp() AS observed_at,
       policy.row_count AS policy_row_count, policy.value_type AS policy_value_type,
       CASE WHEN policy.finite_positive_days THEN policy.days END AS policy_days,
       policy.finite_positive_days,
       parent_names.row_count AS same_name_parent_count, parent.oid AS parent_oid, parent.partition_key,
       pg_catalog.format_type(parent.arrival_key_type, NULL) AS arrival_key_type,
       expected.child_name AS expected_child, bounds.oid AS child_oid, bounds.same_name_child_count, bounds.attached_leaf,
       expected.utc_lower, expected.utc_upper, bounds.actual_lower, bounds.actual_upper,
       CASE
         WHEN parent_names.row_count <> 1 OR parent.partition_key IS DISTINCT FROM 'RANGE (arrived_at)'
           OR parent.arrival_key_type IS DISTINCT FROM 'pg_catalog.timestamptz'::regtype THEN 'parent_unverified'
         WHEN policy.row_count <> 1 OR policy.finite_positive_days IS DISTINCT FROM true THEN 'policy_unverified'
         WHEN bounds.same_name_child_count IS DISTINCT FROM 1
           OR bounds.attached_leaf IS DISTINCT FROM true THEN 'attachment_unverified'
         WHEN bounds.actual_lower IS DISTINCT FROM expected.utc_lower
           OR bounds.actual_upper IS DISTINCT FROM expected.utc_upper THEN 'bounds_unverified'
         ELSE 'metadata_matched'
       END AS metadata_status
FROM expected
CROSS JOIN policy_check AS policy
CROSS JOIN parent_names
LEFT JOIN parent ON true
LEFT JOIN bounds ON bounds.child_name = expected.child_name
ORDER BY expected.utc_lower;
