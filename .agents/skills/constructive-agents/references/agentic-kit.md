---
name: agentic-kit
description: "Use agentic-kit for server-side LLM completion, streaming, and embeddings with Ollama, Anthropic, or OpenAI."
compatibility: Node.js 22+, agentic-kit 2.11+
metadata:
  author: constructive-io
  version: "2.0.0"
---

# Agentic Kit

Use [agentic-kit](https://www.npmjs.com/package/agentic-kit) for inference in a server, worker, or CLI. Keep provider credentials out of browser code.

## Completion

`complete(model, context, options?)` returns an assistant message, including on provider failure. Check `stopReason` before reading text with `getMessageText()`. For Ollama, start the server and pull the model first (`ollama pull llama3.2`).

```typescript
import { complete, getMessageText, OllamaAdapter, type Context } from 'agentic-kit';

const model = new OllamaAdapter().createModel('llama3.2');
const context: Context = {
  systemPrompt: 'You are a database assistant.',
  messages: [{ role: 'user', content: 'What is a GIN index?', timestamp: Date.now() }],
};

const reply = await complete(model, context);
if (reply.stopReason === 'error' || reply.stopReason === 'aborted') {
  throw new Error(reply.errorMessage ?? reply.stopReason);
}
console.log(getMessageText(reply));
```

Choose a different model descriptor to switch providers. The registry includes Anthropic and OpenAI models; pass the corresponding server-side key as `options.apiKey`.

```typescript
import { getModel } from 'agentic-kit';

const claude = getModel('anthropic', 'claude-sonnet-4-5');
const apiKey = process.env.ANTHROPIC_API_KEY;
if (!claude || !apiKey) throw new Error('Anthropic model or API key missing');

const reply = await complete(claude, context, { apiKey });
if (reply.stopReason === 'error' || reply.stopReason === 'aborted') {
  throw new Error(reply.errorMessage ?? reply.stopReason);
}
```

## Streaming

`stream()` takes the same arguments and returns an async iterable of assistant events.

```typescript
import { stream } from 'agentic-kit';

for await (const event of stream(model, context)) {
  if (event.type === 'text_delta') process.stdout.write(event.delta);
  if (event.type === 'error') throw new Error(event.error.errorMessage ?? event.reason);
}
```

## Embeddings

Use `OllamaClient` when your code supplies raw vectors. Pull the embedding model first (`ollama pull nomic-embed-text`) and use the same model for ingestion and retrieval.

```typescript
import { OllamaClient } from 'agentic-kit';

const client = new OllamaClient('http://localhost:11434');
const { embedding } = await client.generateEmbedding('PostgreSQL expert', 'nomic-embed-text');
```

Pass the `number[]` as `vectorEmbedding: { vector: embedding }` to the generated ORM. With `graphile-llm` enabled, you can send text instead and let the server embed it.

- [RAG pipeline](./rag-pipeline.md) — end-to-end retrieval and generation
- [RAG patterns](../../constructive-search/references/search-rag.md) — single-table, multi-table, and routed retrieval
- [Vector search](../../constructive-search/references/search-pgvector.md#server-side-embedding-graphile-llm) — server-side embedding
