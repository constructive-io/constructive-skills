# File artifacts

Text and structured data a function makes from an uploaded file: an image's description, OCR text, a transcript, a document's text, a CSV's table schema, a summary. They live in one table beside the files table, `<files>_artifacts`, and their text is searched through the files table's existing chunks.

## Turn it on

Add one `ProcessArtifact` node per kind to the storage files table in the blueprint. Parameters are in the [node reference](../../constructive-blueprints/references/node-reference.md#processartifact).

```json
{
  "module": { "type": "storage", "scope": "app", "table": "files" },
  "nodes": [
    { "$type": "SearchVector", "data": { "field_name": "embedding", "source_fields": ["extracted_text"], "chunks": { "chunk_size": 1000, "chunk_overlap": 200 } } },
    { "$type": "ProcessArtifact", "data": { "kind": "description", "task_identifier": "vision:describe", "mime_patterns": ["image/%"] } },
    { "$type": "ProcessArtifact", "data": { "kind": "transcript", "task_identifier": "audio:transcribe", "mime_patterns": ["audio/%", "video/%"] } }
  ]
}
```

- `task_identifier` names a function already registered for the database; construction fails with `PROCESS_ARTIFACT_TASK_NOT_REGISTERED` otherwise. The task identifiers above are examples, not built-in functions.
- The files table's scope needs its function invocation ledger (`PROCESS_ARTIFACT_INVOCATION_LEDGER_REQUIRED`).
- `model` and `provider` are optional per node; without them the function uses the tenant's config, then the platform's. Nothing is hardcoded.
- The first node creates `<files>_artifacts`; later nodes on the same files table add kinds to it.
- `families` runs a node by what the file is instead of its MIME type: it fires when the file's `card` artifact becomes `ready` with a matching `data.family`. It needs a `card` node on the same files table and cannot be combined with `mime_patterns`.
- Two functions are built in, and neither uses a model:

```json
{ "$type": "ProcessArtifact", "data": { "kind": "card", "task_identifier": "file:auto" } },
{ "$type": "ProcessArtifact", "data": { "kind": "table_schema", "task_identifier": "file:profile_table", "families": ["tabular"] } }
```

  `file:auto` reads the file's bytes and writes a card for every file: a short description, with `data.family` and `data.media_type`. It starts nothing else itself; the `families` nodes do. `file:profile_table` writes the sheets, columns, types and row counts of a CSV, TSV or XLSX.
- The files table is tagged `@hasArtifacts` (artifacts table, file reference, key), as it is tagged `@hasChunks` for its chunks. The platform sets the tag; do not write it in a blueprint.

## The model

| Table | Holds | One row per |
|---|---|---|
| `<files>` | the uploaded file | file |
| `<files>_artifacts` | text (`content`) and structured data (`data`) made from a file | file, `kind`, `name`, `lang_code` |
| `<files>_chunks` | the only embedding and full-text index | chunk of the file's own text (`artifact_id` is null) or of one artifact (`artifact_id` set) |

- The tables are flat: an artifact has no parent artifact. A translation of a description is another artifact row of the same `kind` with a different `lang_code`.
- `status` is an enum: `PENDING`, `READY` or `FAILED` in the SDK (`error` says why). `content` and `data` are set when it is `READY`.
- `task_identifier`, `model`, `provider`, `producer_version`, `params_hash` and `source_content_hash` record what produced the row.
- Deleting a file deletes its artifacts and their chunks.
- When an artifact becomes `ready` with text, the platform chunks and embeds it automatically with the files table's chunk settings and embedding model. A short text is one chunk; a very large one (a 1,000-page PDF) is chunked in batches. Each chunk carries the artifact's `lang_code` and its full-text index is stemmed in that language.
- An image or audio embedding of the file itself (`ProcessImageEmbedding`) is unchanged and stays on the file row.

## Read artifacts

Artifacts follow the files table's policies and grants: whoever can read a file can read its artifacts. Read them through the generated typed SDK; the model name is the artifacts table's name under the usual inflection (`files_artifacts` → `db.filesArtifact`, `workspace_files_artifacts` → `db.workspaceFilesArtifact`), and the file reference is `<files>_id` (`fileId` for a table named `files`).

```typescript
const artifacts = await db.filesArtifact.findMany({
  where: { fileId: { equalTo: fileId }, status: { equalTo: 'READY' } },
  select: { id: true, kind: true, name: true, langCode: true, content: true, data: true, model: true }
}).execute();
```

To read one artifact with its file, select `artifact` on the file. The field is on every files table tagged `@hasArtifacts`:

```typescript
const files = await db.file.findMany({
  where: { id: { equalTo: fileId } },
  select: {
    id: true,
    artifact: { args: { kind: 'description', langCode: 'french' }, select: { status: true, content: true, data: true } }
  }
}).execute();
```

- `kind` is required. `name` defaults to the empty name. Without `langCode` it returns the artifact made first.
- It returns the artifact whatever its `status`, and null when the file has none of that kind or the reader may not see it.

## Search

Nothing new to call: search the files table the way you already do for its chunks (see [`constructive-search`](../../constructive-search/SKILL.md) and [`constructive-agents`](../../constructive-agents/SKILL.md)). A file now also matches when one of its artifacts' chunks matches, so a photo is found by its description and a recording by its transcript. To see which text matched, read the chunk's `artifactId`: null is the file's own text, otherwise it is the artifact's id. `ragQuery` sources carry the same `artifactId` (see [Server-Side RAG](../../constructive-search/references/search-rag.md#server-side-rag-ragquery)).

## Writing is not on the API

Clients cannot insert, update or delete artifact rows, and the API has no mutations for them. Rows are written only by the producing function on its function lane, through writers the platform generates for the table (plan, write, fail). Those writers take the file's access columns from the file itself, refuse a file that is missing or superseded, and skip work when a `ready` artifact already exists for the same source hash. Artifacts go away when their file is deleted.
