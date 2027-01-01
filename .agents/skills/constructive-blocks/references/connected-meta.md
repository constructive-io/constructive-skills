# `MetaProvider` & `_meta` Connected Containers

Use `@constructive-io/data` and the `/connected` subpaths of `@constructive-io/blocks-ui` and `@constructive-io/ui` to wire dynamic tenant tables, pickers, user directories, storage, billing, and integrations without hand-written GraphQL or ad-hoc introspection.

## `MetaProvider` and `_meta` query hooks (`@constructive-io/blocks-ui/connected`)

`MetaProvider` supplies one shared `MetaSession`, optional `StorageTransport`, error callback, and React Query cache to every `_meta` container component and hook beneath it.

```tsx
import { MetaProvider, useMetaModel, useMetaList, useMetaRecord, useMetaOptions } from '@constructive-io/blocks-ui/connected';

<MetaProvider
  execute={executeGraphQL}
  storage={storageTransport}
  scopeKey={databaseId}
  onError={(err) => console.error(err)}
>
  {children}
</MetaProvider>
```

### `MetaProviderProps`

| Prop | Type | Notes |
| --- | --- | --- |
| `session` | `MetaSession` | Pre-built session from `@constructive-io/data` (takes precedence over `execute`). |
| `execute` | `GraphQLExecutor` | Tenant GraphQL executor; required when `session` is omitted. |
| `resolver` | `TableModelResolver` | Optional pre-built resolver when initializing from `execute`. |
| `storage` | `StorageTransport` | Optional Storage API transport for resolving image and avatar URLs. |
| `scopeKey` | `string` | Cache isolation key (e.g. `databaseId` / tenant ID). |
| `queryClient` | `QueryClient` | Reuses an explicit or enclosing `QueryClientProvider`; creates one if absent. |
| `onError` | `(error: Error) => void` | Default error handler for child hooks and adapters. |

### Hooks and helpers

| Export | Purpose |
| --- | --- |
| `useMetaContext()` / `useOptionalMetaContext()` | Read the active `MetaContextValue` (`session`, `execute`, `storage`, `scopeKey`, `onError`). |
| `useMetaSession(override?)` | Resolve the active `MetaSession` (or an explicit override). |
| `metaQueryKeys` | Shared React Query key factory (`all`, `scope`, `meta`, `model`, `table`, `list`, `record`, `options`). |
| `META_STALE_TIME_MS` | Default stale time for `_meta` and `TableModel` queries (`5 * 60_000` ms). |
| `useMetaModel(table, options?)` | Fetch and cache the normalized `TableModel` for a table. |
| `useMetaList(table, options?)` | Paginated list query over a `_meta` table. |
| `useMetaRecord(table, key, options?)` | Fetch a single record by primary key. |
| `useMetaOptions(table, options?)` | Fetch picker-ready options for a table. |
| `createMetaOptionsAdapter(options)` | Build a cursor-paginated `MetaOptionsAdapter` for relation/autocomplete pickers. |
| `mapRowsToPickerOptions(input)` / `resolveMetaOptionFields(...)` | Map raw table rows into picker options using display-field inference or explicit `MetaOptionFieldMapping`. |

## Connected user directory, avatars & markdown images (`@constructive-io/blocks-ui/connected`)

- **`ConstructiveUserDirectoryProvider`**: wraps `UserDirectoryProvider` over Constructive's data and Storage APIs. Inside `<MetaProvider>`, it auto-wires a `ConstructiveUserDirectoryAdapter` from the shared `MetaSession` and `StorageTransport` if `directory` is omitted. Also accepts `avatarUpload`, `chooseFromFiles`, `userRelation`, `profileRelation`, `searchFields`, and `avatarWidth`.
- **`createConstructiveUserDirectoryAdapter(options)`**: standalone adapter factory for `UserPicker` and `UserProfileAvatar`.
- **`ConstructiveAvatarUpload`** / **`createConstructiveAvatarUploadAdapter(options)`**: connects `AvatarUploadField` to the dedicated Storage API with `Choose from Files` support and optional server-confirmed `StorageFileProjection` writes (`onFileChange`).
- **`createConstructiveMarkdownImageAdapter(options)`** / **`useConstructiveMarkdownImages(options)`**: connects `@constructive-forms/markdown` image uploads and file-picker selections to the Storage API.

## Connected workspace containers (`@constructive-io/ui/connected`)

| Export | Subpath | Purpose |
| --- | --- | --- |
| `ConstructiveBillingConsole` | `@constructive-io/ui/connected` | Connected billing console container wired to Constructive billing APIs. |
| `ConstructiveOrgMembers` | `@constructive-io/ui/connected` | Connected organization member management container. |
| `ConstructiveStorageBrowser` | `@constructive-io/ui/connected` | Connected Storage API file browser container. |
| `createSdkStorageTransport` | `@constructive-io/ui/connected` | Adapts a generated Constructive SDK storage client into a `StorageTransport`. |
| `ConstructiveIntegrationsCatalog` | `@constructive-io/ui/connected/integrations` | Connected catalog of integrations backed by Constructive settings/integrations state. |
| `ConstructiveIntegrationConfig` | `@constructive-io/ui/connected/integrations` | Connected per-integration configuration form container. |
| `createIntegrationContainerBindings` / `useIntegrationContainerBindings` | `@constructive-io/ui/connected/integrations` | Binding factories for custom integration host containers. |

## Core `_meta` primitives (`@constructive-io/data`)

All connected containers and Sheets build on `@constructive-io/data`:

- **Contract & query**: `META_CONTRACT_VERSION` (`"2026-07"`), `META_QUERY_SOURCE`, `META_DOCUMENT`, `META_CONTRACT_INTROSPECTION_SOURCE`, `assessMetaContract`, `assertMetaContract`, `assertMetaQuery`, `MetaContractError`.
- **Normalized table model**: `TableModel`, `ColumnModel`, `RelationModel`, `TableOperations`, `resolveDisplayFields`, `CELL_ERRORS_KEY`, `RELATION_TOTAL_COUNTS_KEY`, `readCellError`, `readRelationTotalCount`.
- **Table selection & storage helpers**: `selectConsoleDataTables`, `isSystemTable`, `resolveFilesTable`, `uploadBucket`, `uploadOwner`, `unfinishedUploadOf`, `withUnfinishedUpload`, `readUploadPayload`.
- **Page Context Protocol**: `@constructive-io/data/page-context`.
