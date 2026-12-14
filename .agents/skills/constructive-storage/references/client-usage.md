# Client-Side Upload Usage

## `@constructive-io/upload-client` + `@constructive-io/graphql-query`

For orchestrated presigned uploads (**hash → `uploadFile` / `upload<FilesType>` → PUT**), combine `createStorageClient` from `@constructive-io/graphql-query` with `storageTransport` from `@constructive-io/upload-client`:

```bash
pnpm add @constructive-io/upload-client @constructive-io/graphql-query
```

### Orchestrated Upload (`createStorageClient`)

```typescript
import { createStorageClient } from '@constructive-io/graphql-query';
import { storageTransport } from '@constructive-io/upload-client';

const storage = createStorageClient({
  execute: myGraphQLExecutor,  // your GraphQL client wrapper
  transport: storageTransport,
});

const result = await storage.upload(
  { filesType: 'AppFile' },    // replace with your plane's GraphQL files type (or table)
  {
    file: selectedFile,        // browser File or FileInput-compatible object
    bucketKey: 'avatars',
    onProgress: (pct) => console.log(`${pct}%`),
    signal: abortController.signal, // optional cancellation
  },
);

// result: { fileId, key, deduplicated }
```

### Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `file` | `FileInput` | Yes | File to upload (browser `File`, Node.js `Blob`, or compatible) |
| `bucketKey` | `string` | Yes | Bucket key (e.g. `"public"`, `"private"`, `"avatars"`) |
| `execute` | `GraphQLExecutor` | Yes | Function that runs GraphQL mutations |
| `onProgress` | `(percent: number) => void` | No | Progress callback (0–100), fires during PUT |
| `signal` | `AbortSignal` | No | Cancellation signal |

### Result (`UploadResult`)

| Field | Type | Description |
|-------|------|-------------|
| `fileId` | `string` | UUID of the file record — use this to link to domain tables |
| `key` | `string` | S3 object key (= SHA-256 content hash) |
| `deduplicated` | `boolean` | `true` if file already existed (no bytes uploaded) |

### `GraphQLExecutor`

A function that sends a GraphQL mutation and returns the `data` portion:

```typescript
type GraphQLExecutor = (
  query: string,
  variables: Record<string, unknown>,
) => Promise<Record<string, unknown>>;
```

Works with any GraphQL client. Example with `fetch`:

```typescript
const execute: GraphQLExecutor = async (query, variables) => {
  const res = await fetch('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors?.length) throw new UploadError('GRAPHQL_ERROR', json.errors[0].message);
  return json.data;
};
```

---

## Deduplication

The upload client computes a SHA-256 hash of the file content before calling `uploadFile`. This hash becomes the S3 object key.

**How it works:**

1. Client computes `contentHash = SHA-256(fileBytes)` (hex-encoded, 64 chars)
2. `uploadFile` checks: does a file with this hash already exist in the target bucket?
3. **If yes** (`deduplicated = true`):
   - `uploadUrl = null` — no presigned URL is generated
   - `fileId` = the *existing* file's UUID
   - The client **skips the PUT entirely** — the bytes are already in S3
4. **If no** (`deduplicated = false`):
   - `uploadUrl` = a presigned PUT URL (default 15-minute expiry)
   - `fileId` = a *new* UUID (file record created)
   - Client must PUT the file bytes to the presigned URL (forwarding any `uploadHeaders`)

**Why it matters:**
- Saves bandwidth — identical files are never uploaded twice to the same bucket
- Saves storage — S3 stores one copy per unique content hash
- Two users uploading the same file get the same S3 key (content-addressed)
- `storage.upload()` handles this automatically — it checks `deduplicated` and skips the PUT if true
- No database tracking fields — enforced by `UNIQUE(bucket_id, key)` constraint

---

## Atomic Functions

If you need more control, use the atomic functions individually:

### `hashFile(file)`

Computes SHA-256 hash using the Web Crypto API:

```typescript
import { hashFile } from '@constructive-io/upload-client';

const hash = await hashFile(myFile);
// "e3b0c44298fc1c149afbf4c8996fb924..."
```

### `hashFileChunked(file, chunkSize?, onProgress?)`

For large files — hashes in chunks to avoid loading the entire file into memory:

```typescript
import { hashFileChunked } from '@constructive-io/upload-client';

const hash = await hashFileChunked(myFile, 1024 * 1024, (pct) => {
  console.log(`Hashing: ${pct}%`);
});
```

---

## `FileInput` Interface

The upload client accepts any object matching this interface (compatible with browser `File`):

```typescript
interface FileInput {
  readonly name: string;
  readonly size: number;
  readonly type: string;          // MIME type
  arrayBuffer(): Promise<ArrayBuffer>;
  slice(start?: number, end?: number): Blob;
}
```

---

## Error Handling

The client throws `UploadError` with typed error codes:

```typescript
import { UploadError } from '@constructive-io/upload-client';

try {
  await storage.upload({ filesType: 'AppFile' }, { file: selectedFile, bucketKey: 'avatars' });
} catch (err) {
  if (err instanceof UploadError) {
    switch (err.code) {
      case 'HASH_FAILED':     // SHA-256 computation failed
      case 'INVALID_FILE':    // File is null/empty/invalid
      case 'GRAPHQL_ERROR':   // GraphQL mutation returned errors
      case 'PUT_UPLOAD_FAILED': // S3 PUT failed
      case 'ABORTED':         // Upload cancelled via AbortSignal
    }
  }
}
```

---

## Manual Flow (without `createStorageClient`)

If you prefer to manage the presigned upload flow yourself:

### GraphQL Mutation

```typescript
const UPLOAD_FILE = `
  mutation UploadFile($input: UploadFileInput!) {
    uploadFile(input: $input) {
      uploadUrl
      uploadHeaders
      fileId
      key
      deduplicated
      expiresAt
    }
  }
`;
```

### Step-by-step

```typescript
import { createHash } from 'crypto';

// 1. Hash the file
const fileContent = await file.arrayBuffer();
const contentHash = createHash('sha256')
  .update(Buffer.from(fileContent))
  .digest('hex');

// 2. Request presigned upload URL via uploadFile
const { data } = await graphqlClient.mutate({
  mutation: UPLOAD_FILE,
  variables: {
    input: {
      bucketKey: 'public',
      contentHash,
      contentType: file.type,
      size: file.size,
      filename: file.name,
      // ownerId: entityId,  // for entity-scoped uploads
    },
  },
});

const { uploadUrl, uploadHeaders, fileId, deduplicated } = data.uploadFile;

// 3. PUT to presigned URL (skip if deduplicated)
if (!deduplicated && uploadUrl) {
  await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
      'Content-Length': file.size.toString(),
      ...(uploadHeaders ?? {}),
    },
    body: file,
  });
}

// fileId is ready to use — link it to your domain tables
```

### Entity-scoped upload (with `ownerId`)

Same flow, just add `ownerId` to the input:

```typescript
const { data } = await graphqlClient.mutate({
  mutation: UPLOAD_FILE,
  variables: {
    input: {
      bucketKey: 'documents',
      ownerId: dataRoomId,   // entity instance UUID
      contentHash,
      contentType: file.type,
      size: file.size,
      filename: file.name,
    },
  },
});
```
