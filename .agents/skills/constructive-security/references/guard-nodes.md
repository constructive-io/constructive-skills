# Guard Nodes — Session-Level Enforcement

Guards are a distinct category from Authz* policies:

| Concept | Authz* | Guard* |
|---------|--------|--------|
| Question | "Can this **user** access this **row**?" | "Does this **session** meet the **requirements**?" |
| Failure mode | Silent filtering (no rows returned) | Explicit error (`STEP_UP_REQUIRED`) |
| Composition | Access depends on the configured policies | Every applicable guard must pass |


## GuardStepUp

### What It Requires

`GuardStepUp` rejects configured mutations unless the session has the required recent verification. The default verification window is 30 minutes. A session that needs step-up receives the error for the configured verification method. API keys with `mfa_level = 'verified'` satisfy the check.

### Blueprint Examples

#### Basic — guard updates and deletes

```jsonc
{
  "tables": [{
    "table_name": "contracts",
    "fields": [
      { "name": "title", "type": { "name": "text" } },
      { "name": "status", "type": { "name": "text" } }
    ],
    "nodes": [
      "DataId",
      { "$type": "DataTimestamps", "data": { "include_id": false } },
      "DataDirectOwner",
      { "$type": "GuardStepUp" }
    ],
    "policies": [{ "$type": "AuthzDirectOwner", "privileges": ["select", "insert", "update", "delete"], "data": { "entity_field": "owner_id" } }]
  }]
}
```

Default behavior: requires `password_or_mfa` for UPDATE and DELETE.

#### Watch fields — only guard specific column changes

```jsonc
{ "$type": "GuardStepUp", "data": {
    "watch_fields": ["bitlen", "capabilities"],
    "step_up_type": "password"
}}
```

Step-up is required only when an update changes one of the watched fields.

#### Simple condition — single field match

```jsonc
{ "$type": "GuardStepUp", "data": {
    "events": ["UPDATE"],
    "condition_field": "role",
    "condition_value": "admin"
}}
```

Requires verification only when the proposed role is `admin`.

#### Compound AND — multiple conditions must all match

```jsonc
{ "$type": "GuardStepUp", "data": {
    "events": ["UPDATE"],
    "conditions": { "AND": [
      { "field": "role", "op": "=", "value": "admin", "row": "NEW" },
      { "field": "status", "op": "=", "value": "active", "row": "NEW" }
    ]}
}}
```

Requires verification only when the proposed role is `admin` and status is `active`.

#### NOT condition — fire when condition does NOT match

```jsonc
{ "$type": "GuardStepUp", "data": {
    "events": ["UPDATE"],
    "conditions": { "NOT": { "field": "role", "op": "=", "value": "viewer", "row": "NEW" } }
}}
```

Requires verification when the proposed role is not `viewer`.

#### min_age — only guard rows older than an interval

```jsonc
{ "$type": "GuardStepUp", "data": {
    "events": ["DELETE"],
    "step_up_type": "mfa",
    "min_age": "24 hours"
}}
```

This requires step-up to delete rows older than 24 hours. Rules:

- `UPDATE`/`DELETE` events only (new rows have no age)
- Requires a `created_at` column on the table (e.g. via `DataTimestamps`)
- Cannot be combined with `watch_fields`

### Declarative `step_up` field

For guards without conditions/watch_fields, prefer the `stepUp` field on the table row (see the `Declarative step_up field` section in SKILL.md). It accepts a verb → spec map where each spec is `true`, a type string, or `{ type?, min_age? }`, and clearing the field removes the requirement:

```typescript
await db.table.update({
  where: { id: tableId },
  data: { stepUp: { DELETE: { min_age: '6 hours' } } },
}).execute();
```

### Condition System

The conditions use the same compound condition system as `JobTrigger` and `EventTracker`:

```typescript
type Condition =
  | { field: string; op: '=' | '!=' | '>' | '<' | '>=' | '<='; value: string; row?: 'NEW' | 'OLD' }
  | { AND: Condition[] }
  | { OR: Condition[] }
  | { NOT: Condition };
```

**Operators:** `=`, `!=`, `>`, `<`, `>=`, `<=`
**Row reference:** `NEW` (default) or `OLD` — the proposed row or the prior row, respectively
**Validation:** Referenced fields must exist on the table.

### Error Codes

| Error | Meaning |
|-------|---------|
| `STEP_UP_REQUIRED_PASSWORD_OR_MFA` | Need recent password OR MFA verification |
| `STEP_UP_REQUIRED_PASSWORD` | Need recent password verification specifically |
| `STEP_UP_REQUIRED_MFA` | Need recent MFA verification specifically |

### Prerequisites

- `sessions_module` must be provisioned (provides session lookup)
- `user_auth_module` must be provisioned (provides `require_step_up()` in auth_public schema)
- `app_settings_auth` singleton must exist (provides `step_up_window` config)
- Resolve required auth modules from the current backend preset registry; do not depend on the removed `AUTH_EMAIL` preset alias

## DataLock

`GuardStepUp` guards a table — *every* row on it. `DataLock` guards a **row**: it adds a boolean lock column and only guards rows where that column is `true`. Use it for infrastructure rows other things depend on (the bucket a cloud function needs, a production route, a billing plan) so they cannot be deleted or edited by accident, while the rest of the table stays freely mutable.

Registry category is `data` (not `guard`), because it owns a column; behaviorally it belongs to this family.

### Two enforcement modes

| `enforcement` | Guarded verb on a locked row | Needs auth module |
|---|---|---|
| `step_up` (default) | allowed after recent verification — raises `STEP_UP_REQUIRED_*` otherwise | yes |
| `block` | always refused with `ROW_LOCKED`; you must unlock first | no |

So `block` is a true two-step: unlock, then delete. `step_up` is one step for someone who can re-authenticate.

### Options

| Option | Default | Meaning |
|---|---|---|
| `lock_field` | `"locked"` | Boolean column holding the lock state (created if absent) |
| `events` | `["DELETE"]` | Which verbs to guard — `UPDATE`, `DELETE`, or both. `INSERT` is rejected |
| `enforcement` | `"step_up"` | `step_up` or `block` |
| `step_up_type` | `"fresh_auth"` | `fresh_auth`, `mfa`, or `password` |
| `guard_unlock` | `true` | Require step-up to change the lock column itself |
| `protect_fields` | `[]` | Narrow a guarded UPDATE to changes touching these columns |
| `default_locked` | `false` | Initial value of the lock column |
| `min_age` | *(none)* | Only guard rows older than this interval |

### Blueprint examples

```jsonc
// A bucket a cloud function depends on: locked buckets cannot be deleted at all
{ "$type": "DataLock", "data": { "enforcement": "block" } }
```

```jsonc
// Locked production routes are read-only AND undeletable, MFA to override
{ "$type": "DataLock", "data": {
    "events": ["UPDATE", "DELETE"],
    "step_up_type": "mfa"
}}
```

```jsonc
// Locked rows stay editable except for the fields that actually matter
{ "$type": "DataLock", "data": {
    "events": ["UPDATE"],
    "enforcement": "block",
    "protect_fields": ["region", "endpoint"]
}}
```

`events` is a list, so DELETE and UPDATE protection are independent: `["DELETE"]` leaves locked rows editable, `["UPDATE"]` leaves them deletable. `enforcement` currently applies to the whole node — you cannot yet block DELETE while only stepping up UPDATE.

### Locking and unlocking through the SDK

The lock is an ordinary boolean column, so it is set like any other field:

```typescript
await db.bucket.update({ where: { id: bucketId }, data: { locked: true } }).execute();
```

Unlocking is guarded, so verify first (as with any step-up mutation):

```typescript
await db.query.requireStepUp({ stepUpType: 'mfa' }).execute();
await db.bucket.update({ where: { id: bucketId }, data: { locked: false } }).execute();
await db.bucket.delete({ where: { id: bucketId } }).execute();
```

### Lock protection and verification

- Delete protection applies to locked rows.
- With `UPDATE` protection in `block` mode, edits to protected fields are blocked while the row remains locked. You can still unlock it.
- With `UPDATE` protection in `step_up` mode, verification applies to protected edits and unlocking.
- When `guard_unlock` is enabled, changing the lock state requires step-up rather than being permanently blocked.

### Known gaps

- **Cascading deletes bypass the lock.** A locked row deleted via `ON DELETE CASCADE` from a parent is removed without the guard firing. Lock (or restrict) the parent as well if the row must survive.
- `min_age` requires a `created_at` column (e.g. via `DataTimestamps`) and applies to `UPDATE`/`DELETE` only.

### Error codes

| Error | Meaning |
|-------|---------|
| `ROW_LOCKED` | `block` enforcement refused the verb; unlock the row first. Context carries `table`, `operation`, `lock_field` |
| `STEP_UP_REQUIRED_*` | `step_up` enforcement — verify, then retry (see the table above) |

### Prerequisites

- `enforcement: "block"` needs nothing beyond the table itself.
- `enforcement: "step_up"` (and any `guard_unlock`) needs `user_auth_module`, same as `GuardStepUp`.
