---
name: constructive-history
description: "Row history / temporal versioning — the DataHistory blueprint node and its optional retention window, and the graphile-history plugin that adds history, versionAt, versionsBetween, and restore<Table>Version to the GraphQL API. Use when asked to 'add row history', 'audit log', 'track changes to a table', 'version history', 'point-in-time query', 'time-travel', 'as-of query', 'restore a previous version', 'roll back a row', 'DataHistory', 'versionAt', 'versionsBetween', 'restoreVersion', 'history retention', or when working with history/versioning in blueprints or the SDK."
compatibility: "Constructive platform; graphile-history enabled via createConstructivePreset({ enableHistory: true })."
metadata:
  author: constructive-io
  version: "1.0.0"
---

# Constructive History

Configure row history in Blueprint and query or restore versions through GraphQL or the SDK.

- **`DataHistory`** records versions on create, update, and delete. A delete records a tombstone. Configure retention if you do not need to keep history indefinitely.
- **`graphile-history`** exposes `history`, `versionAt`, `versionsBetween`, and `restore<Table>Version`. The caller's access policies apply.

## When to Apply

Use this skill when:
- Adding an audit/version log to a table (who-changed-what-when)
- Querying a row as it looked at a past instant (point-in-time / as-of reads)
- Listing every version of a row within a time window
- Rolling a row back to a previous version (restore/revert)
- Configuring history retention / partitioning so old versions age out

## DataHistory Blueprint Node

```json
{
  "tables": [{
    "table_name": "posts",
    "nodes": [
      "DataId", "DataTimestamps",
      { "$type": "DataHistory", "data": {
        "exclude_fields": ["large_body_html"]
      }}
    ],
    "fields": [
      { "name": "title", "type": { "name": "text" }, "is_required": true },
      { "name": "body", "type": { "name": "text" } }
    ]
  }]
}
```

The configured versions include the source fields except those excluded by `exclude_fields`, with a timestamp and operation marker. GraphQL history is read-only by default.

**Requires a primary key.** Per-row `versionAt` / `versionsBetween` / restore key on the source primary key, so a table with no PK is rejected (`DATA_HISTORY_REQUIRES_PK`). Composite primary keys are fully supported. A history table cannot itself have a history table (`DATA_HISTORY_ON_HISTORY_TABLE`).

### `data` parameters

| Param | Default | Purpose |
|-------|---------|---------|
| `table_suffix` | `"_history"` | Suffix for the companion table name |
| `recorded_at_field` | `"recorded_at"` | Version-timestamp field |
| `operation_field` | `"history_op"` | `INSERT` \| `UPDATE` \| `DELETE` marker |
| `exclude_fields` | `[]` | Source columns to omit (e.g. large jsonb/vector) |
| `copy_mutation_policies` | `false` | Also clone INSERT/UPDATE/DELETE RLS (default clones SELECT only) |
| `partitioned` | `false` | Enable partitioned history |
| `partition_interval` | `"1 month"` | Time span covered by each partition |
| `retention` | `"12 months"` | Retention window (empty = keep forever) |
| `premake` | `2` | Number of future time intervals to prepare |

SELECT policies are cloned from the source table's secure provision, so history rows are visible under the same RLS as the source.

## Enabling the GraphQL Plugin

`graphile-history` is off by default. Enable it in the Constructive preset:

```ts
import { createConstructivePreset } from 'graphile-settings';

const preset = createConstructivePreset({ enableHistory: true });
```

## GraphQL Surface

Each history-enabled row type gains three read fields; a `restore<Table>Version` root mutation is added per table. `<TableVersion>` exposes the source columns plus `recordedAt` and `historyOp`.

```graphql
query {
  postByRowId(rowId: 1) {
    title
    # full version stream, newest first (recorded_at DESC)
    history { title historyOp recordedAt }
    # the version current at a given instant (latest at-or-before)
    versionAt(at: "2024-02-15T00:00:00Z") { title }
    # every version within an inclusive window, newest first
    versionsBetween(from: "2024-01-01T00:00:00Z", to: "2024-03-01T00:00:00Z") {
      title
      recordedAt
    }
  }
}

mutation {
  # rewrite the live row from a historical version; reinsert restores a deleted row.
  # Restoring a row records a new version.
  restorePostVersion(input: { id: 1, recordedAt: "2024-02-15T00:00:00Z" }) {
    version { title }
    restored { title body }
  }
}
```

The restore `input` carries the source primary key (all columns for a composite PK), the `recordedAt` of the target version, and optional `reinsert`. Read and mutation access policies apply to history operations.

## SDK / ORM

`history`, `versionAt`, and `versionsBetween` are computed fields on the row type; `restore<Table>Version` is a root mutation. Select and call them through the generated ORM like any other field/mutation:

```ts
// version stream + point-in-time read
const res = await db.post.findOne({
  where: { rowId: 1 },
  select: {
    title: true,
    history: { select: { title: true, historyOp: true, recordedAt: true } },
    versionAt: { args: { at: '2024-02-15T00:00:00Z' }, select: { title: true } }
  }
}).unwrap();

// roll a row back to a prior version
await db.query.restorePostVersion({
  input: { id: 1, recordedAt: '2024-02-15T00:00:00Z' },
  select: { restored: { select: { title: true, body: true } } }
}).unwrap();
```

Use the public GraphQL or SDK operations to read and restore versions.

## Cross-References

- **Blueprint definitions:** [`constructive-blueprints`](../constructive-blueprints/SKILL.md)
- **ORM query patterns:** [`constructive-orm`](../constructive-orm/SKILL.md)
- **RLS / effective authorization:** [`constructive-security`](../constructive-security/SKILL.md)
- **Partitioned retention (billing/limits share the mechanism):** [`constructive-billing`](../constructive-billing/SKILL.md)
- **i18n + history compose** (declare `DataHistory` on the `_translations` table too): [`constructive-i18n`](../constructive-i18n/SKILL.md)
