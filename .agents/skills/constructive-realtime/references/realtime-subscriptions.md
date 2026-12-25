# Realtime Subscriptions

Add `DataRealtime` to a table's Blueprint `nodes[]` to make its changes available through GraphQL subscriptions. Clients receive only changes they are authorized to read.

## Enabling Realtime

### Step 1: Add `DataRealtime`

Use the table's `DataRealtime` node instead of changing a backend preset. The node enables the realtime capability when needed.

### Step 2: Configure the table node

In your blueprint definition, add `DataRealtime` to the table's `nodes[]`:

```json
{
  "table_name": "messages",
  "nodes": [
    "DataId",
    "DataTimestamps",
    { "$type": "DataEntityMembership", "data": { "entity_field_name": "channel_id" } },
    "DataRealtime"
  ],
  "fields": [
    { "name": "body", "type": { "name": "text" } },
    { "name": "author_id", "type": { "name": "uuid" } }
  ],
  "grants": [
    { "roles": ["authenticated"], "privileges": [["select", "*"], ["insert", "*"], ["update", "*"], ["delete", "*"]] }
  ],
  "use_rls": true,
  "policies": [
    {
      "$type": "AuthzEntityMembership",
      "data": { "entity_field": "channel_id", "membership_type": 2 },
      "privileges": ["select", "insert", "update", "delete"]
    }
  ]
}
```

This enables subscriptions to creates, updates, and deletes on `messages` for authorized users.

### DataRealtime Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `operations` | `string[]` | `['INSERT', 'UPDATE', 'DELETE']` | Which DML operations to track |
| `ephemeral` | `boolean` | `false` | Best-effort delivery; missed events cannot be replayed |
| `subscriber_table_name` | `string` | `{source_table}_subscriber` | Custom name for the subscriber table |

**Tracking only inserts and deletes:**
```json
{
  "$type": "DataRealtime",
  "data": { "operations": ["INSERT", "DELETE"] }
}
```

**Ephemeral mode (high-frequency signals, no change_log):**
```json
{
  "$type": "DataRealtime",
  "data": { "ephemeral": true, "operations": ["INSERT"] }
}
```

**Custom subscriber table name:**
```json
{
  "$type": "DataRealtime",
  "data": { "subscriber_table_name": "message_watchers" }
}
```

### Realtime on a module-generated table

A table you did not declare — the agent module's `agent_message`, the storage module's `files` — takes `DataRealtime` the same way, by referencing the module instead of naming the table:

```json
{
  "module": { "type": "agent", "scope": "app", "table": "message" },
  "nodes": [{ "$type": "DataRealtime", "data": { "operations": ["INSERT", "UPDATE"] } }]
}
```

That is how an agent chat becomes live: every message written to a thread reaches subscribers, so a client renders the assistant's reply as it lands instead of polling. Subscription access follows the source table's read permissions.

Name the table by role rather than by `table_name` + `schema_name`: a `table_name` that matches nothing is a declaration, so a near-miss creates an empty table and puts the realtime lane on that. See [Referencing a module-generated table](../../constructive-blueprints/references/blueprint-definition-format.md#referencing-a-module-generated-table).

### Live agent thread status

With `has_thread_status: true`, add `DataRealtime` to the module's `thread` role, not its `message` role. Put this entry in the blueprint's `tables` array and adjust `scope` to match the installed module:

```json
{
  "module": { "type": "agent", "scope": "app", "table": "thread" },
  "nodes": [{ "$type": "DataRealtime", "data": { "operations": ["INSERT", "UPDATE"] } }]
}
```

Use the generated thread subscription hook to refresh the thread list on changes. Render from `status`, `statusReason`, `statusNote`, and `statusChangedAt` rather than inferring status from new messages. Subscription access follows thread read permissions; actor-private read markers are separate. See [Agent Thread Status](../../constructive-agents/references/thread-status.md) for unread handling.

## Ephemeral Realtime

Use `ephemeral: true` for high-frequency signals such as cursor positions, presence, and typing status.

| | Default mode | Ephemeral mode |
|---|---|---|
| **Delivery** | At least once | Best effort |
| **Catch-up** | Resume from the last cursor after reconnecting | Missed events cannot be replayed |
| **Access** | Only authorized subscribers receive changes | Only authorized subscribers receive changes |

### Blueprint Usage

```json
{
  "table_name": "cursor_positions",
  "nodes": [
    "DataId",
    { "$type": "DataRealtime", "data": { "ephemeral": true, "operations": ["INSERT"] } }
  ],
  "fields": [
    { "name": "user_id", "type": { "name": "uuid" } },
    { "name": "x", "type": { "name": "float8" } },
    { "name": "y", "type": { "name": "float8" } }
  ],
  "grants": [
    { "roles": ["authenticated"], "privileges": [["select", "*"], ["insert", "*"]] }
  ]
}
```

### Overflow Safety

Large batches may produce an overflow marker instead of individual row changes. If you receive one, refetch current state rather than applying individual updates.

### When to Use Ephemeral vs Normal

**Use ephemeral for:**
- Cursor/pointer positions in collaborative editing
- Presence indicators (online/typing/idle)
- Live counters and progress bars
- Any signal where missing one event doesn't break the experience

**Use normal (default) for:**
- Chat messages, comments, document changes
- Anything where every event must be delivered at least once
- Audit-critical tables
- Tables where clients may reconnect and need to catch up

## Subscription Access and Delivery

- A user can subscribe to changes they are authorized to read. If they lose access to the source data, their subscription stops returning those changes. No separate policy is required.
- Default delivery is at least once, so clients should handle duplicates. Reconnecting clients can catch up from their last cursor.
- Ephemeral delivery is best effort; events missed during a disconnect cannot be replayed.

## Enable Realtime on the Server

Set `enable_realtime` in your database settings (or per-API settings). The server includes the realtime subscription plugin only when this is `true`.

```ts
// Via ORM
await db.databaseSetting.update({
  where: { id: settingId },
  data: { enableRealtime: true },
  select: { id: true },
}).execute();

// Or via the generated SDK CLI (csdk)
csdk database-setting update --enable-realtime true
```

## GraphQL Subscription API

For each table with `DataRealtime`, the server generates a GraphQL subscription field. The field name follows the pattern `on{TypeName}Changed`.

### Generated Schema

```graphql
extend type Subscription {
  """Subscribe to changes. Pass ids to watch specific rows, or no args for all."""
  onDocumentsChanged(ids: [UUID!]): DocumentsSubscriptionPayload
}

type DocumentsSubscriptionPayload {
  """The DML operation: INSERT, UPDATE, DELETE, or INVALIDATE."""
  event: String!
  """The current row state (null for DELETE, INVALIDATE, or if RLS denies access)."""
  documents: Documents
  """The changed row ID (null for INVALIDATE, or masked when RLS denies access)."""
  rowId: UUID
  """True when too many changes occurred and the client should refetch."""
  overflow: Boolean!
}
```

### Subscription Modes

| Mode | Arguments | Behavior |
|------|-----------|----------|
| Specific rows | `ids: [UUID!]` | Only delivers events for the listed row IDs |
| Full collection | _(none)_ | Delivers all events for the table (subject to RLS) |

### Payload Fields

| Field | Type | Description |
|-------|------|-------------|
| `event` | `String!` | `INSERT`, `UPDATE`, `DELETE`, or `INVALIDATE` |
| `{tableName}` | `TableType` | Current row data (null for DELETE, INVALIDATE, or RLS-denied) |
| `rowId` | `UUID` | Changed row ID (null for INVALIDATE, masked when RLS denies access) |
| `overflow` | `Boolean!` | `true` when too many changes occurred — client should refetch |

### Raw GraphQL Usage

```graphql
# Watch specific rows
subscription {
  onDocumentsChanged(ids: ["uuid-a", "uuid-b"]) {
    event
    rowId
    documents { id title content updatedAt }
    overflow
  }
}

# Watch all changes on a table
subscription {
  onMessagesChanged {
    event
    rowId
    messages { id body authorId createdAt }
    overflow
  }
}
```

### Overflow Handling

When a single SQL statement affects more than 50 rows, the event is `INVALIDATE` with `overflow: true` instead of individual row events. The client should respond by refetching the relevant query. The server also applies per-subscriber rate limiting (50 events/second/table) — if exceeded, a synthetic `INVALIDATE` is sent.

## Client-Side Usage

### ORM Client (TypeScript)

The generated ORM client includes a `subscribe()` method when realtime is configured. Pass a `graphql-ws` client instance via the `realtime` config:

```ts
import { createClient as createWsClient } from 'graphql-ws';
import { createClient } from './orm';

const db = createClient({
  endpoint: 'https://api.example.com/graphql',
  headers: { Authorization: 'Bearer <token>' },
  realtime: {
    client: createWsClient({ url: 'wss://api.example.com/graphql' }),
  },
});

// Subscribe to changes on a table
const unsubscribe = db.subscribe(
  { fieldName: 'onDocumentsChanged', tableName: 'documents', dataFieldName: 'documents' },
  'subscription { onDocumentsChanged { event documents { id title } overflow } }',
  {},
  {
    onEvent: (event) => {
      console.log(event.operation, event.data);
    },
    onError: (err) => console.error(err),
  },
);

// Later: cancel the subscription
unsubscribe();
```

### React Hooks (Codegen)

For tables with `DataRealtime`, `cnc codegen` generates per-table subscription hooks in the `hooks/subscriptions/` directory. These hooks automatically invalidate React Query cache on events.

```tsx
import { useDocumentsSubscription } from './hooks/subscriptions/useDocumentsSubscription';
import { useConnectionState } from './hooks/subscriptions/useConnectionState';

function DocumentList() {
  // Subscribe to realtime changes — auto-invalidates queries
  useDocumentsSubscription({
    onEvent: (event) => {
      console.log(event.operation, event.data);
      // event.operation: 'INSERT' | 'UPDATE' | 'DELETE'
      // event.data: the row, or null for DELETE
    },
    onError: (err) => console.error(err),
    enabled: true,            // default true, set false to pause
    invalidateQueries: true,  // default true, auto-invalidates React Query cache
  });

  // Monitor WebSocket connection state
  const state = useConnectionState();
  // state: 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

  return <div>Connection: {state}</div>;
}
```

### Generated Hook Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `onEvent` | `(event) => void` | _(required)_ | Called when a subscription event is received |
| `onError` | `(error) => void` | — | Called on subscription errors |
| `enabled` | `boolean` | `true` | Set `false` to pause the subscription |
| `invalidateQueries` | `boolean` | `true` | Auto-invalidate React Query cache on events |

## Runtime Toggle

Realtime can be enabled or disabled per-database and per-API via the `enable_realtime` setting:

- `database_settings.enable_realtime` — database-wide default
- `api_settings.enable_realtime` — per-API override (takes precedence)

The server resolves the effective value using a COALESCE cascade: API setting > database setting > `false`.

## When to Use DataRealtime

**Good for:**
- Chat / messaging tables where users need live updates
- Collaborative editing (document changes, cursor positions)
- Activity feeds and notification streams
- Dashboards with live data
- Any table where connected clients need push updates on changes

**Not needed for:**
- Static reference data that rarely changes
- Tables only accessed via batch jobs
- Historical / archival tables
- Tables with no connected subscribers

## Complete Example

A personal document editor with an edit history and realtime updates across the owner's sessions. It does not share documents or edits with other users:

```json
{
  "tables": [
    {
      "table_name": "documents",
      "nodes": [
        "DataId",
        { "$type": "DataTimestamps", "data": { "include_id": false } },
        "DataDirectOwner",
        "DataPublishable",
        "DataRealtime"
      ],
      "fields": [
        { "name": "title", "type": { "name": "text" } },
        { "name": "content", "type": { "name": "jsonb" } }
      ],
      "grants": [
        { "roles": ["authenticated"], "privileges": [["select", "*"], ["insert", "*"], ["update", "*"], ["delete", "*"]] }
      ],
      "use_rls": true,
      "policies": [
        {
          "$type": "AuthzDirectOwner",
          "data": { "entity_field": "owner_id" },
          "privileges": ["select", "insert", "update", "delete"]
        }
      ]
    },
    {
      "table_name": "document_edits",
      "nodes": [
        "DataId",
        { "$type": "DataTimestamps", "data": { "include_id": false } },
        "DataDirectOwner",
        { "$type": "DataRealtime", "data": { "operations": ["INSERT"] } }
      ],
      "fields": [
        { "name": "patch", "type": { "name": "jsonb" } }
      ],
      "grants": [
        { "roles": ["authenticated"], "privileges": [["select", "*"], ["insert", "*"]] }
      ],
      "policies": [
        {
          "$type": "AuthzDirectOwner",
          "data": { "entity_field": "owner_id" },
          "privileges": ["select", "insert"]
        }
      ]
    }
  ],
  "relations": [
    {
      "$type": "RelationBelongsTo",
      "source_table": "document_edits",
      "target_table": "documents",
      "field_name": "document_id",
      "scope_fields": ["owner_id"],
      "delete_action": "c"
    }
  ]
}
```

This gives you:
- `documents` table with owner-based security and realtime on all operations
- `document_edits` append-only table: a person reads and adds the edits of their own documents (`scope_fields` keeps an edit on a document with the same `owner_id`), with realtime on inserts only
- Subscriber tables in `subscriptions_public` with derived RLS for both
