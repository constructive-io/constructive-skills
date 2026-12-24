---
name: constructive-principals-api-keys
description: API key lifecycle via the SDK ORM — createApiKey/createOrgApiKey, access levels, MFA level, expiry, the STEP_UP_REQUIRED + verifyPassword retry, listing via orgApiKeyList, revocation, and plaintext-once handling.
---

# API Keys (via the SDK ORM)

An API key is the credential a principal authenticates with. Creating a key mints (or reuses) a principal under the hood, so "issue an API key" and "create an agent credential" are the same flow. Everything here uses the generated auth ORM client `db`.

## Create a key for the current human

> **Secret handling:** Never print, log, or echo `apiKey` to stdout or into an AI agent's context. For agent credentials, use `constructive agent add <name>` (stores the key in `~/.constructive/` with mode `0600` and never prints it). In automated provisioning scripts that must mint an API key via GraphQL, write the secret directly to a vault/secret manager or a `0600` file outside the repo (e.g., `umask 077 && ... | jq -r '.data.createApiKey.result.apiKey' > "$KEY_FILE"`).

Custom mutations take two arguments: the variables `{ input }`, then an options object carrying `select`. `.execute()` returns a Result union; chain `.unwrap()` to throw on error.

```typescript
import { writeFile } from 'node:fs/promises';

const { createApiKey } = await db.mutation
  .createApiKey(
    {
      input: {
        keyName: 'ci-deploy',
        accessLevel: 'full_access', // 'full_access' | 'read_only'
        mfaLevel: 'none',           // required MFA level to use the key
        expiresIn: { days: 90 },    // IntervalInput; omit for no expiry
        // principalId: '<uuid>',   // optional: attach to an existing principal
      },
    },
    { select: { result: { keyId: true, expiresAt: true } } },
  )
  .execute()
  .unwrap();

// In trusted backend/CI code that selects the one-time secret, sink it directly to a
// secret manager or 0600 file outside the repo — never console.log() it.
// await writeFile(secretPath, mintedSecret, { mode: 0o600 });
```

### Input fields (`CreateApiKeyInput`)

| Field | Type | Notes |
|-------|------|-------|
| `keyName` | String | Human-readable label |
| `accessLevel` | String | `'full_access'` (default) or `'read_only'` |
| `mfaLevel` | String | MFA level required to present this key |
| `expiresIn` | IntervalInput | e.g. `{ days: 90 }`, `{ hours: 12 }`; omit = no expiry |
| `principalId` | UUID | Optional — mint the key for an existing principal instead of creating a new one. Must be the principal's **identity user id** (what `createPrincipal`/`createOrgPrincipal` return in `result`), *not* the `principals` row `id` — passing the row id fails with `PRINCIPAL_NOT_OWNED`. |

**Omitting `principalId` mints a personal key**: it acts as the calling human with all of their access. Scope comes only from the principal, so create the scoped principal first and pass its id.

### Return (`CreateApiKeyRecord`)

`{ apiKey, keyId, expiresAt }`. **`apiKey` is the plaintext secret and is only returned here.** It is not stored in a form you can read back — capture it at creation time. Later you can only query metadata.

## Step-up (`STEP_UP_REQUIRED`)

Minting a key is step-up-guarded. If the session's last password/MFA proof is older than `step_up_window` (default 30 minutes — see [`constructive-security` → GuardStepUp](../../constructive-security/SKILL.md)), the mutation fails with a step-up error. Verify on the **same session** (same bearer token) and retry — a verify on a different session does not open the window for this one. A fresh password sign-in satisfies it with no extra call.

```typescript
const mint = () =>
  db.mutation
    .createApiKey(
      { input: { principalId, keyName: 'reporting-bot', accessLevel: 'read_only', expiresIn: { days: 90 } } },
      { select: { result: { keyId: true, expiresAt: true } } },
    )
    .execute();

let minted = await mint();
if (!minted.ok && minted.errors.some((e) => /step[\s_-]?up/i.test(e.message))) {
  // Password comes from interactive user input or env var outside model context — never hardcoded
  const verified = await db.mutation
    .verifyPassword({ input: { password: process.env.USER_PASSWORD! } }, { select: { result: true } })
    .execute();
  if (verified.data?.verifyPassword?.result !== true) throw new Error('Password verification failed.');
  minted = await mint();
}
```

`verifyPassword` result semantics (verified against a live deployment):

| Outcome | Response |
|---|---|
| Correct password | `{ result: true }` |
| Wrong password | `{ result: null }` — **not** `false`, and **not** a GraphQL error |

Treat anything other than `result === true` as a failed verify.

## Access levels

| Value | Behavior |
|-------|----------|
| `full_access` | Normal read + write, subject to RLS. |
| `read_only` | The credential runs every request in a PostgreSQL read-only transaction — **all writes are rejected by the engine**, independent of the owner's capabilities. |

Read-only keys are the safest way to hand out an integration credential that can never mutate data. See [`constructive-security` → read-only-access.md](../../constructive-security/references/read-only-access.md).

## Org API keys

For a B2B app where the key belongs to an organization rather than a personal account, use the org variants. The caller must be an **admin** of the org. Setting `bypassStepUp: true` on `createOrgPrincipal` requires the caller to complete an MFA step-up by design (it grants the principal permission to bypass future step-up checks).

```typescript
// Create an org-scoped principal (once), then mint keys for it.
// Note: passing bypassStepUp: true requires an MFA step-up on the calling session by design.
const { createOrgPrincipal } = await db.mutation
  .createOrgPrincipal(
    { input: { name: 'reporting-bot', orgId: '<org-uuid>', isReadOnly: true, bypassStepUp: true } },
    { select: { result: true } },
  )
  .execute()
  .unwrap();

const principalId = createOrgPrincipal.result;

const { createOrgApiKey } = await db.mutation
  .createOrgApiKey(
    {
      input: {
        orgId: '<org-uuid>',
        principalId,              // optional; omit to create a fresh org principal
        keyName: 'reporting-bot',
        accessLevel: 'read_only',
        mfaLevel: 'none',
        expiresIn: { days: 30 },
      },
    },
    { select: { result: { keyId: true, expiresAt: true } } },
  )
  .execute()
  .unwrap();
// When selecting the one-time secret in trusted CI/server code, write it straight to a vault or 0600 file.
```

`CreateOrgApiKeyInput`: `{ orgId, principalId?, keyName, accessLevel, mfaLevel, expiresIn }`. Returns `{ apiKey, keyId, expiresAt }` — same plaintext-once rule.

## Listing keys

Query metadata (never the secret) via the `orgApiKeyList` read model:

```typescript
const items = await db.orgApiKeyList
  .findMany({
    select: {
      keyId: true, name: true, principalId: true, orgId: true,
      expiresAt: true, revokedAt: true, lastUsedAt: true,
      mfaLevel: true, accessLevel: true,
    },
  })
  .execute()
  .unwrap();
```

`revokedAt = null` and (`expiresAt = null` or in the future) means the key is active. `lastUsedAt` tracks usage.

## Revoking

```typescript
// user-scoped key
await db.mutation
  .revokeApiKey({ input: { keyId: '<key-uuid>' } }, { select: { result: true } })
  .execute()
  .unwrap();

// org-scoped key
await db.mutation
  .revokeOrgApiKey({ input: { keyId: '<key-uuid>' } }, { select: { result: true } })
  .execute()
  .unwrap();
```

Revoking is soft — the row stays with `revokedAt` set, so audit history is preserved and the same `keyId` can't be reused. To remove the identity entirely, delete the principal (`deleteOrgPrincipal`), which cascades to its keys.

## Using the key

Read the key from an environment variable or `0600` secret file at runtime and pass it in the `Authorization` header (never embed literals in source or print the value):

```typescript
const db = createClient({
  endpoint: 'https://api.example.com/graphql',
  headers: { Authorization: `Bearer ${process.env.CONSTRUCTIVE_API_KEY!}` },
});
```

The session then authenticates as the principal: capability checks use the principal's subset, while billing/audit still attribute to the owning human.
