---
name: constructive-agents
description: "AI — agent module, LLM providers, RAG pipelines, embeddings, agentic-kit multi-provider client, Search* blueprint nodes (SearchUnified, SearchVector), ProcessFileEmbedding/ProcessImageEmbedding/ProcessChunks. Use when asked to 'add AI search', 'build RAG pipeline', 'embedding worker', 'agentic-kit', 'LLM integration', 'Ollama', 'Anthropic', 'OpenAI', 'file embedding', 'image embedding', 'chunking', 'SearchUnified', 'SearchVector', 'multiplayer agents', 'shared agents', 'multi-agent', 'agent handoff', 'agents talking to each other', 'has_participants', 'agent_id', 'needs input', 'agent is thinking', 'unread', 'thread status', or when working with AI features in blueprints."
metadata:
  author: constructive-io
  version: "1.0.0"
---

# Constructive Agents

AI-powered features on the Constructive platform — vector search, embedding pipelines, LLM integration, and RAG patterns.

## When to Apply

Use this skill when:
- Adding vector search / embeddings to a table (SearchUnified, SearchVector)
- Adding file/image embeddings (ProcessFileEmbedding, ProcessImageEmbedding)
- Adding standalone chunking (ProcessChunks)
- Building RAG pipelines
- Integrating LLM providers via agentic-kit (Ollama, Anthropic, OpenAI)
- Understanding the embedding worker pipeline
- Configuring multiplayer (shared) agent modules
- Putting several agents in one chat, or deciding whether to
- Working with multi-agent attribution
- Showing thread status, attention, or unread indicators in a chat list

## Architecture

```
Blueprint (SearchUnified / SearchVector / ProcessFileEmbedding / ProcessChunks)
  → construct_blueprint() enqueues the build, which creates:
    * vector(N) column + HNSW index
    * embedding_text composite + concat trigger (SearchUnified)
    * stale-marking triggers + enqueue_embedding job trigger
    * extraction fields + MIME-scoped trigger (ProcessFileEmbedding)
    * chunks table with per-chunk embeddings (ProcessChunks)
  → Row INSERT/UPDATE fires stale trigger
    → Job enqueued via app_jobs
      → Worker: embed_record / process_file_embedding / generate_chunks
        → ORM queries with vectorEmbedding filter
          → RAG: retrieve context → feed to LLM

Request-time (graphile-llm, optional):
  client sends text → GraphQL server embeds it
    * vectorEmbedding: { text }   — similarity search
    * unifiedSearch: '...'        — pgvector joins the fan-out
    * {column}Text on mutations   — embed on write
    * ragQuery(prompt:)           — embed → retrieve chunks → chat model
```

## Embedding Modes

Two supported modes; choose per application (they share the same columns and indexes):

| Mode | Client sends | Embedding done by | Requires |
|------|--------------|-------------------|----------|
| **Raw vectors** | `number[]` | Your code (e.g. agentic-kit) | Nothing extra |
| **Server-side** | Text only | GraphQL server (`graphile-llm`) and the background worker | `graphile-llm` with an embedding provider (`enableRag` for `ragQuery`) |

Background embedding of stored rows (Search* nodes) works in either mode. Details: [search-pgvector.md](../constructive-search/references/search-pgvector.md#server-side-embedding-graphile-llm).

## Search* Blueprint Nodes

### SearchUnified (primary — use for most tables)

Orchestrates embedding + BM25 + optional FTS + optional trigram in one declaration:

```json
{ "$type": "SearchUnified", "data": {
  "embedding": {
    "source_fields": ["first_name", "last_name", "bio"],
    "chunks": {}
  },
  "bm25": { "field_name": "embedding_text" },
  "full_text_search": {
    "field_name": "search_tsv",
    "source_fields": [
      { "field": "first_name", "weight": "A" },
      { "field": "bio", "weight": "C" }
    ]
  }
}}
```

### SearchVector (standalone vector columns)

For tables needing only embeddings (no BM25/FTS/trigram):

```json
{ "$type": "SearchVector", "data": { "field_name": "embedding", "enqueue_job": false } }
```

### ProcessFileEmbedding / ProcessImageEmbedding

For storage tables — extract text from files, generate embeddings:

```json
{ "$type": "ProcessFileEmbedding", "data": {
  "mime_patterns": ["application/pdf", "text/%"],
  "extraction": {}
}}
```

### ProcessChunks

Split text into chunks and embed each chunk:

```json
{ "$type": "ProcessChunks", "data": {
  "source_field": "content",
  "chunk_size": 512,
  "chunk_overlap": 50
}}
```

## App AI Chat & Embeddings (Agentic Server & Inference Billing)

When adding an AI chat, "chat with our database", or semantic search / embeddings to a Constructive frontend app:

- **UI shape:** Use a compact floating popover pinned to the bottom-right corner so the assistant stays reachable across every screen of the app (only use a full-page route when the user asks for a dedicated chat-first app).
- **Agent module:** Persist conversations in the Constructive agent module's threads and messages (`agent_thread` / `agent_message`, or `org_agent_thread` / `org_agent_message` on org-scoped blueprints) registered via `agent_module` on an entity scope (such as `org`). Load existing threads and messages through the generated typed SDK (`db`), never raw GraphQL.
- **Route through the Constructive agentic server — never direct browser provider calls:** The Constructive GraphQL server mounts the stateful agentic REST router (`createAgenticRouter()`) on the app's own API origin, exposed as `runtimeConfig.agenticEndpoint` (per-environment typed JSON config — never hardcode domains), authenticated with the signed-in user's Bearer token (`Authorization: Bearer <token>`). Never call Anthropic, OpenAI, or Gemini directly from the browser, and never prompt end users to paste a provider API key.
- **Org-scoped vs personal inference & embedding billing:** Select the route from the active workspace context so Constructive checks quota (`429` when exceeded), records usage, and logs `inference_log` against the right billable entity (`billing_module` + `inference_log_module` on the database serving the request — works for both platform orgs on the platform DB and tenant orgs on tenant DBs):

| Billing context | Create thread | Send / stream message | Generate embeddings | Billed entity |
|---|---|---|---|---|
| **Organization selected** (`entity_id = activeOrgId`) | `POST /v1/orgs/:entity_id/threads` | `POST /v1/orgs/:entity_id/threads/:thread_id/messages` | `POST /v1/orgs/:entity_id/embed` | Selected organization |
| **Personal / no org selected** | `POST /v1/threads` | `POST /v1/threads/:thread_id/messages` | `POST /v1/embed` | Signed-in user (`user_id` from JWT) |

```typescript
const base = runtimeConfig.agenticEndpoint;
const threadsBase = activeOrgId ? `${base}/v1/orgs/${activeOrgId}/threads` : `${base}/v1/threads`;
const embedUrl = activeOrgId ? `${base}/v1/orgs/${activeOrgId}/embed` : `${base}/v1/embed`;

// 1. Create a thread (persisted in agent_thread / org_agent_thread under RLS)
const thread = await fetch(threadsBase, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  body: JSON.stringify({ mode: 'ask', title: 'Database assistant' }),
}).then((r) => r.json());

// 2. Send a message & stream SSE response (persists turns + bills inference)
const res = await fetch(`${threadsBase}/${thread.id}/messages`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], stream: true }),
});
// SSE frames: data: {"choices":[{"delta":{"content":"..."}}]} ... data: [DONE]
// Handle HTTP 429 (Token quota exceeded) as a billing/quota notice.

// 3. Generate query embeddings for semantic search (bills embedding tokens)
const embedRes = await fetch(embedUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  body: JSON.stringify({ input: searchQuery }),
}).then((r) => r.json());
// embedRes.data[0].embedding -> pass as vector to db.<model>.findMany({ where: { vectorEmbedding: { vector, metric: 'COSINE' } } })
```

Read existing threads and messages through the generated typed SDK (`db.agentThread` / `db.agentMessage` or `db.orgAgentThread` / `db.orgAgentMessage`), show the active billing context (organization name vs Personal) in the popover header, and reload threads when the user switches organizations.

## agentic-kit (Server-Side LLM Client)

Use `complete()` for a full response or `stream()` for incremental events in a server, worker, or CLI. See [Agentic Kit](./references/agentic-kit.md) for model and provider setup. Browser apps use the Constructive agentic server routes above.

## RAG Pattern

### Chat frontend (generated hooks — preferred)

Codegen with `reactQuery: true` (the app templates' default, mounted under `<ConstructiveClientProvider client={db}>`) exports `fetchRagQueryQuery` / `useRagQueryQuery` from `@sdk/app`. A chat turn is an event, so run it through `useMutation`; never hand-write the GraphQL or call a provider from the browser:

```tsx
import { useMutation } from '@tanstack/react-query';
import { fetchRagQueryQuery } from '@sdk/app';

const ask = useMutation({
  mutationFn: (prompt: string) =>
    fetchRagQueryQuery({
      variables: { prompt, contextLimit: 5 },
      selection: {
        fields: {
          answer: true,
          sources: { select: { content: true, similarity: true, tableName: true, parentId: true, artifactId: true } },
        },
      },
    }),
});
```

- **Citations:** `parentId` is the row the chunk came from; `artifactId` is set when the chunk was extracted from an uploaded file, whose row exposes it as `artifact(kind)`. Drop `artifactId` when the generated `RagSourceSelect` does not list it.
- **UI:** build the chat from the `@constructive/ai` Blocks item (`ChatContainer`, `Message`, `PromptInput`) and render citations with its `Sources` / `ContextCards`; see `constructive-blocks`.
- **Search without an answer:** `use<Model>sQuery` with `where: { unifiedSearch }` or `where: { vectorEmbedding: { text } }`.

### Server-side / ORM (`graphile-llm` with `enableRag: true`)

One call, the client sends only text:

```typescript
const result = await db.query.ragQuery(
  { prompt: query, contextLimit: 5 },
  {
    select: {
      answer: true,
      sources: { select: { content: true, similarity: true, tableName: true, parentId: true, artifactId: true } },
    },
  }
).execute();
```

Retrieve on the server, generate yourself — pass `text` (server embeds) or `vector` (raw, client-embedded). Use the model descriptor from the [Agentic Kit reference](./references/agentic-kit.md#completion):

```typescript
import { complete, getMessageText } from 'agentic-kit';

// 1. Retrieve context via ORM
const result = await db.document.findMany({
  where: { vectorEmbedding: { text: query, metric: 'COSINE' } }, // or { vector: queryEmbedding, metric: 'COSINE' }
  orderBy: 'EMBEDDING_VECTOR_DISTANCE_ASC',
  first: 5,
  select: { content: true, title: true },
}).execute();
const docs = result.data?.documents?.nodes ?? [];

// 2. Pass the retrieved documents to the model
const reply = await complete(model, {
  messages: [{
    role: 'user',
    content: `Based on: ${docs.map(d => d.content).join('\n')}\n\nQuestion: ${query}`,
    timestamp: Date.now(),
  }],
});
if (reply.stopReason === 'error' || reply.stopReason === 'aborted') {
  throw new Error(reply.errorMessage ?? reply.stopReason);
}
const answer = getMessageText(reply);
```

See [rag-pipeline.md](./references/rag-pipeline.md) for the full RAG reference.

## Agent Module Access Modes

The `agent_module` supports two access modes configured at provision time via the `shared` flag:

| `shared` | Security Policy | Behavior |
|----------|----------------|----------|
| `false` (default) | `AuthzMemberOwner` | Private — only the thread creator sees their own threads/messages within the entity |
| `true` | `AuthzEntityMembership` | Multiplayer — all entity members can see and contribute to all threads |

### Multi-Agent Attribution

When `has_agents` is enabled, `agent_messages` includes an `agent_id` FK. This allows multiple AI agents (each with their own persona) to participate in a single thread:

- Messages are attributed via `actor_id` (the human user) and optionally `agent_id` (the AI agent)
- Tasks are attributed via `actor_id`
- Agent personas define system prompts, model config, and linked resources

### One Agent or Several

By default a thread has one assistant. With `has_agents` and `has_participants`, its owner can add named agents that take turns in the same thread and hand it to each other, up to `max_handoffs` times per message (default 4). See [multi-agent-chats.md](./references/multi-agent-chats.md) for both setups, the GraphQL, and how people and agents address each other.

### Thread Status and Read State

Enable `has_thread_status` to show whether a thread is idle, working, waiting, or failed. Add `thread_status: { read_state: true }` for per-actor unread indicators across devices. A chatbot writes its thread status; a coding agent writes run status and the module rolls it up. See [thread-status.md](./references/thread-status.md) for setup, custom reasons, and the “needs me” list.

### Adding Behaviors to the Module's Tables

The module generates its own tables, so a blueprint adds behavior to them by referencing the module rather than re-declaring a table by name — realtime on messages, history on threads, vector search on resources:

```json
{
  "module": { "type": "agent", "scope": "app", "table": "message" },
  "nodes": [{ "$type": "DataRealtime", "data": { "operations": ["INSERT", "UPDATE"] } }]
}
```

`table` is the role (`thread`, `message`, `task`, `prompts`, `plan`, `agent`, `persona`, `resource`, `participant`), and `scope` is required when the tenant holds the module at more than one scope. See [Referencing a module-generated table](../constructive-blueprints/references/blueprint-definition-format.md#referencing-a-module-generated-table).

### Module Capabilities

The agent module auto-registers these capabilities on install:

| Capability | Default | Purpose |
|------------|---------|---------|
| `invoke_agents` | Granted to all members | Use agent features (threads, messages, tasks) |
| `manage_agents` | Admin-only | Administer agent infrastructure |

## References

| File | Content |
|------|---------|
| [multi-agent-chats.md](./references/multi-agent-chats.md) | One agent or several in a thread: module settings, roster GraphQL, addressing and handoffs |
| [thread-status.md](./references/thread-status.md) | Thread and run status, “needs me” lists, and actor-private read state |
| [agentic-kit.md](./references/agentic-kit.md) | Multi-provider LLM client reference |
| [rag-pipeline.md](./references/rag-pipeline.md) | RAG pipeline patterns and examples |

## Cross-References

- **Search strategies (all algorithms):** [`constructive-search`](../constructive-search/SKILL.md)
- **File uploads (storage tables):** [`constructive-storage`](../constructive-storage/SKILL.md)
- **Background jobs (embedding worker):** [`constructive-jobs`](../constructive-jobs/SKILL.md)
- **Blueprint definitions:** [`constructive-blueprints`](../constructive-blueprints/SKILL.md)
- **Agent identity & credentials (principals / API keys):** [`constructive-principals`](../constructive-principals/SKILL.md)
