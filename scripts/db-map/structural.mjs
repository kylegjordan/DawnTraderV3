// The structural projection: the part of the database map that the weekly drift check compares.
//
// Partition children are FOLDED into their top-level parent (B-DB-MAP Step 9, alert 3b286502).
// The app creates dated children ahead of time and the retention sweep drops old ones, so the
// child LIST changes every day with no shipped change. Hashing it made the drift key fire on every
// weekly run by construction. What a review cares about is each parent's own structure and the
// SHAPE of its children; so each child is reduced to a shape (its name with digits masked, its
// bound described by width and alignment, and its full structure with its own name replaced by a placeholder),
// and only the set of distinct shapes per parent is kept. A routine daily roll leaves that set
// unchanged; a child whose structure differs from its siblings, or a change of naming or bound
// scheme, still changes it. The children stay in the human-readable artifact.
import { compareBytes, relationKey, stableJson } from './util.mjs';

const VOLATILE_RELATION_FIELDS = ['estimated_rows', 'table_bytes', 'index_bytes', 'total_bytes', 'last_analyze', 'last_autoanalyze'];

function stableRelation(row) {
  const copy = { ...row };
  for (const field of VOLATILE_RELATION_FIELDS) delete copy[field];
  return copy;
}

function maskDigits(text) {
  return typeof text === 'string' ? text.replace(/[0-9]/g, '9') : text;
}

// A dated range bound is described by its WIDTH and by whether it starts on the date in the child's name,
// never by its dates. Masking digits alone would let a two-day child or a child attached at the wrong date
// collapse onto its siblings (Langston, Step 9 ruling). A bound this cannot read is kept as written, so it
// still moves the sha.
function parseInstant(text) {
  const iso = text.trim().replace(' ', 'T').replace(/([+-][0-9]{2})$/, '$1:00');
  const value = Date.parse(/[T]/.test(iso) ? iso : `${iso}T00:00:00Z`);
  return Number.isFinite(value) ? new Date(value) : null;
}

function nameDate(childName, parentName) {
  const tail = childName.startsWith(`${parentName}_`) ? childName.slice(parentName.length + 1) : null;
  const day = tail && /^([0-9]{4})_([0-9]{2})_([0-9]{2})$/.exec(tail);
  if (day) return `${day[1]}-${day[2]}-${day[3]}`;
  const month = tail && /^([0-9]{4})_([0-9]{2})$/.exec(tail);
  return month ? `${month[1]}-${month[2]}-01` : null;
}

function boundShape(bound, childName, parentName) {
  const range = typeof bound === 'string' && /^FOR VALUES FROM \('([^']+)'\) TO \('([^']+)'\)$/.exec(bound);
  const from = range && parseInstant(range[1]);
  const to = range && parseInstant(range[2]);
  if (!from || !to || to <= from) return { raw: bound };
  const monthly = from.getUTCDate() === 1 && to.getUTCDate() === 1 && from.getUTCHours() === 0 && to.getUTCHours() === 0
    && (to.getUTCFullYear() * 12 + to.getUTCMonth()) - (from.getUTCFullYear() * 12 + from.getUTCMonth()) === 1;
  const ms = to - from;
  const width = monthly ? 'P1M' : ms % 86400000 === 0 ? `P${ms / 86400000}D` : `PT${ms}MS`;
  const named = nameDate(childName, parentName);
  return { range_width: width, starts_on_name_date: named !== null && from.toISOString().slice(0, 10) === named && from.getUTCHours() === 0, from_literal_shape: maskDigits(range[1]) };
}

function replaceName(value, name, token = '{child}') {
  if (typeof value === 'string') return value.split(name).join(token);
  if (Array.isArray(value)) return value.map((item) => replaceName(item, name, token));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceName(item, name, token)]));
  return value;
}

function sortedUnique(values) {
  const byJson = new Map(values.map((value) => [stableJson(value), value]));
  return [...byJson.keys()].sort(compareBytes).map((key) => byJson.get(key));
}

export function structuralProjection(catalog, scan) {
  const edges = catalog.partition_edges;
  const parentOf = new Map(edges.map((edge) => [relationKey(edge.child_schema, edge.child_relation), edge]));
  const isChild = (schema, name) => parentOf.has(relationKey(schema, name));
  const topAncestor = (key) => {
    let current = key;
    let depth = 0;
    for (const seen = new Set(); parentOf.has(current); depth += 1) {
      if (seen.has(current)) throw new Error(`db-map: partition cycle at ${current}`);
      seen.add(current);
      const edge = parentOf.get(current);
      current = relationKey(edge.parent_schema, edge.parent_relation);
    }
    return { ancestor: current, depth };
  };
  const ownRows = (rows, schema, name) => rows.filter((row) => row.schema === schema && row.relation === name);
  const relationByKey = new Map(catalog.relations.map((row) => [relationKey(row.schema, row.name), row]));

  const shapesByAncestor = new Map();
  for (const edge of edges) {
    const childKey = relationKey(edge.child_schema, edge.child_relation);
    const { ancestor, depth } = topAncestor(childKey);
    const name = edge.child_relation;
    const relation = relationByKey.get(childKey);
    if (!relation) throw new Error(`db-map: partition child ${childKey} has no relation row`);
    const { schema, name: _name, key: _key, parent: _parent, ...relationShape } = stableRelation(relation);
    const strip = ({ schema: _s, relation: _r, ...rest }) => rest;
    // A child's index and constraint names are generated by Postgres when the parent's index is cascaded: it cuts
    // long names at 63 characters and appends collision counters, so the same index gets different names on
    // different days (measured 12-24: 297 of 396 xstock_bar_aggregate_revision child index names lack the child
    // name). Those names carry no structure, so they are left out of the shape; what the index or constraint DOES
    // (its definition with its own name and the child name replaced, its columns and flags) stays in. Policy names
    // are chosen by people and are kept. Rows are sorted so catalog order, which follows the names, cannot matter.
    const normalise = (rows, keepName) => rows.map((row) => {
      const { name: _generatedName, ...rest } = replaceName(replaceName(strip(row), row.name, '{own_name}'), name);
      return keepName ? { ...rest, name: maskDigits(replaceName(row.name, name)) } : rest;
    }).sort((left, right) => compareBytes(stableJson(left), stableJson(right)));
    const shape = {
      depth,
      schema_relative: edge.child_schema === edge.parent_schema,
      name_shape: maskDigits(name.startsWith(`${edge.parent_relation}_`) ? `{parent}${name.slice(edge.parent_relation.length)}` : name),
      bound_shape: boundShape(edge.bound, name, edge.parent_relation),
      relation: relationShape,
      columns: ownRows(catalog.columns, schema, name).map(strip).sort((left, right) => left.ordinal - right.ordinal),
      constraints: normalise(ownRows(catalog.constraints, schema, name), false),
      indexes: normalise(ownRows(catalog.indexes, schema, name), false),
      policies: normalise(ownRows(catalog.policies, schema, name), true),
    };
    if (!shapesByAncestor.has(ancestor)) shapesByAncestor.set(ancestor, []);
    shapesByAncestor.get(ancestor).push(shape);
  }
  const partitionShapes = [...shapesByAncestor.entries()]
    .sort(([left], [right]) => compareBytes(left, right))
    .map(([parent, shapes]) => ({ parent, shapes: sortedUnique(shapes) }));

  const keep = (rows) => rows.filter((row) => !isChild(row.schema, row.relation));
  return {
    schema_version: 2,
    relations: catalog.relations.filter((row) => !isChild(row.schema, row.name)).map(stableRelation),
    columns: keep(catalog.columns),
    constraints: keep(catalog.constraints),
    indexes: keep(catalog.indexes),
    partition_shapes: partitionShapes,
    policies: keep(catalog.policies),
    enums: catalog.enums,
    usage: scan.usage,
    unresolved: scan.unresolved,
    helpers: scan.helpers,
  };
}
