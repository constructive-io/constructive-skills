# `@constructive-io/sheets` Reference

`@constructive-io/sheets` is the portable, extensible spreadsheet-like CRUD grid for PostGraphile (`_meta` `2026-07` contract) or any custom `SheetsBackendAdapter`. Import `@constructive-io/sheets/styles.css` in your app stylesheet.

## Package subpaths

| Subpath | Purpose |
| --- | --- |
| `@constructive-io/sheets` | Full public API: `SheetsProvider`, `Sheets`, `SheetsWorkspace`, `useSheets`, record drawers/cards, view state, import/export, hooks, backend adapter, cell type registry, dynamic forms, commands. |
| `@constructive-io/sheets/containers` | Connected container surface (`SheetsProvider`, `Sheets`, `SheetsWorkspace`, `useSheets`, `RecordPanel`, `CardStackRecordDrawer`, `SheetsFilePickerStackCard`, `SheetsMapStackCard`, `ImportRecordsControl`, `ExportViewControl`, `RelationSection`, `createPostGraphileAdapter`). |
| `@constructive-io/sheets/presentational` | Pure UI building blocks (`GridViewport`, `HeaderCell`, `RowMarkerCell`, `SheetsControls`, `SheetsStatusBar`, `SheetsPagination`, `SheetsTablePicker`, `SheetsTableSelector`, `FilterBuilder`, `SortControl`, `SearchBox`, `ViewSwitcher`, `StatusPill`, `SheetsEmptyState`, `SheetsErrorState`, `SheetsLoadingState`). |
| `@constructive-io/sheets/advanced` | Custom native DOM cell/editor primitives (`DOM_EDITOR_REGISTRY`, `resolveNativeEditor`, `wrapNativeEditor`, `OVERLAY` / `OVERLAY_SM`..`OVERLAY_XL`, `EditorFocusTrap`, `OverlayViewportGuard`, `createSheetsCell`). |
| `@constructive-io/sheets/auth` | Standalone auth surface (`SheetsAuthGate`, `SheetsAccountMenu`, `useSheetsLogin`, `useSheetsRegister`, `useSheetsForgotPassword`, `useSheetsResetPassword`). |
| `@constructive-io/sheets/testing` | Consumer test harness (`MockSheetsProvider`, `createModelBackend`, `buildMetaSchemaSdl`, `_meta` contract fixtures). |
| `@constructive-io/sheets/styles.css` | Required grid and editor CSS. |

## Core setup (`SheetsProvider` + `Sheets` / `SheetsWorkspace`)

Use `auth: { mode: 'embedded', ... }` whenever the host app already owns authentication and endpoints:

```tsx
import { SheetsProvider, SheetsWorkspace } from '@constructive-io/sheets';
import '@constructive-io/sheets/styles.css';

<SheetsProvider
  config={{
    endpoint: dataEndpoint,
    databaseId,
    auth: { mode: 'embedded', getAccessToken },
    storage: storageTransport,
  }}
>
  <SheetsWorkspace />
</SheetsProvider>;
```

- **`Sheets`**: single-table grid (`table` prop, controlled `filters` / `sort` / `search` / `columns`, `readOnly`, `slots`, `commands`, `keymap`, `interceptors`, `onCommand`).
- **`SheetsWorkspace`**: full multi-table workspace with table picker/selector, system-table toggle (`useShowSystemTables`, `visibleTables`, `pickDefaultTable`), record panel, and CSV import/export (`SAFE_SHEETS_CSV_EXPORT`).
- **`useSheets(props)`**: headless hook exposing the same data, draft, selection, and pagination bindings (`UseSheetsResult`) to drive a custom shell. Wrap read-only shells in `SheetsReadOnlyProvider`.
- **Standalone auth boundary**: when `auth.mode === 'standalone'`, always pass an explicit non-empty `authEndpoint` and tenant `databaseId` (see `references/runtime-contract.md` for pinned standalone-auth limitations).

## Record panels, CardStack drawers & storage/map cards

- **`RecordPanel`** / **`useGridRecordPanel`** / **`useRecordPanelState`**: create/edit/inspect record drawer wired to the table's `TableModel` and dynamic forms.
- **`CardStackRecordDrawer`** / **`renderCardStackRecordDrawer`**: opens record details, relation drill-downs (`SheetsOpenRecordContext`, `SheetsOpenTableContext`, `RelationSection`), and secondary pickers directly on the workspace `CardStack`.
- **`SheetsFilePickerStackCard`** / **`openFilePickerCard`** / **`useOpenFilePickerCard`**: secondary Storage API file picker card (invoked from cell inline popovers or context menus; keep grid cells clean without permanent icons).
- **`SheetsMapStackCard`** / **`openGeometryMapCard`**: spatial geometry viewer/editor card for PostGIS columns (`SheetsMapConfig`).
- **`openExternalLinkCard`** / **`useOpenExternalLinkCard`**: safe external-link preview/confirm card.
- **Storage uploads**: `createSheetsStorageTransport`, `useColumnStorage`, `useFileCellWriter`, `useFileUploadState`, `executeFieldUpload`, `uploadToFilesTable`, `resolveDownloadUrl`.

## View state, saved views & CSV import/export

- **Serializable view state (`SheetsViewState`, `SHEETS_VIEW_STATE_VERSION`)**: captures `filters` (`SheetsFilterGroup`, `SheetsFilterCondition`, `SheetsRelationCondition`, `MAX_FILTER_DEPTH`), `sort` (`SheetsSortKey`), `search`, and `columns` (`SheetsColumnLayout`, `SheetsRowHeight`).
- Always validate persisted view state with `validateSheetsViewState(raw, options)` before passing to `<Sheets>`. Build query variables via `buildViewQuery`.
- **Saved views**: configure `SheetsConfig.views` with `createKeyValueViewStorage` or `createMemoryViewStorage` (default persists per endpoint, database, identity, and table).
- **CSV/TSV import & export**: `ImportRecordsControl` (column mapping, checked preview, progress, cancel, error report, duplicate modes / match keys via `bulkCreate` / `bulkUpsert`) and `ExportViewControl` (exports all rows of the active view as CSV).

## Backend adapter & data hooks

- **`SheetsBackendAdapter`**: transport-neutral interface (`createPostGraphileAdapter` is the default `_meta` implementation; read the active adapter with `useSheetsAdapter`).
- **Hooks**: `useTableModel`, `useTableModels`, `useSheetsMeta`, `useSheetsTable`, `useSheetsInfiniteTable`, `useSheetsTableCursor`, `useRelationColumns`, `useDataGridColumns`, `useDataFiltering`, `useDataPagination`.
- **Row identity & writes**: `resolveSheetsRowIdentity`, `getSheetsWriteCapability`, `canRunSheetsMutation`, `useDynamicCreate`, `useDynamicUpdate`, `buildModelFormSpec`, `buildModelFormSchema`, `buildZodSchema`.

## Extensibility: cell types, commands & feedback

- **Custom cell types**: `defineCellType(definition)` and `createCellTypeRegistry()` let hosts register domain-specific renderers and editors on top of built-in `CellType` groups (`BOOLEAN_TYPES`, `NUMBER_TYPES`, `DATE_TIME_TYPES`, `MEDIA_TYPES`, `GEOMETRY_TYPES`, `STRUCTURED_DATA_TYPES`, `TYPED_ARRAY_TYPES`).
- **Command & keymap customization**: pass `commands`, `keymap`, `interceptors`, and `onCommand` to `<Sheets>` using `kbd(...)` from `@constructive-io/sheets`.
- **Feedback & error states**: `FeedbackProvider`, `useFeedback`, `useOperationFeedback`, `ModelIssuesNotice`, `SaveStatus`, `WriteErrorStack`, `FloatingStatus`, `DockStatusBar`, `SheetsErrorBoundary`.
- **Testing (`@constructive-io/sheets/testing`)**: use `createModelBackend` and `MockSheetsProvider` for deterministic consumer tests without a live database.
