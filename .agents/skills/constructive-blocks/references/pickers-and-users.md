# Relational, Search, Media, and User/Avatar Pickers

Blocks provides a full layered picker suite spanning single/multi foreign keys, polymorphic references, explicit cardinality, trees/hierarchies, spatial relations, searchable/creatable autocompletes, media options, and user/avatar directories. Every picker works both as a direct React component and as a `UIDocument` node in `@constructive-io/blocks-ui`.

## Relational & polymorphic pickers

| `UIDocument` node | Block (`@constructive-io/blocks-ui`) | React component & import | Purpose |
| --- | --- | --- | --- |
| `RelationPicker` | `RelationPickerBlock` | `RelationPickerField` (`@constructive-io/ui/relation-pickers`) | Single or multi foreign-key record picker with search, cursor pagination, and record previews. |
| `PolymorphicRef` | `PolymorphicRefBlock` | `PolymorphicRefField` (`@constructive-io/ui/relation-pickers`) | Two-step type + record reference picker (`{ type, id }`) across multiple target tables. |
| *(direct React)* | — | `RecordPicker` (`@constructive-io/ui/record-picker`) | Lightweight searchable record selector primitive. |

Shared pagination and normalization helpers exported from `@constructive-io/ui/relation-pickers`: `useCursorPaginatedPicker`, `normalizePickerRecords`, `mergePickerOptions`, `localFilterOptions`, `formatTableLabel`, `HighlightedText`, `PickerAvatar`, `PickerThumbnail`, `useListKeyboardNav`.

## Cardinality, hierarchy & spatial pickers

All React components live in `@constructive-io/ui/node-relation-pickers`; matching `UIDocument` blocks live in `@constructive-io/blocks-ui`:

| `UIDocument` node | Block | React component | Purpose |
| --- | --- | --- | --- |
| `HasOnePicker` | `HasOnePickerBlock` | `HasOnePickerField` | Strict 1:1 relation picker with single-owner enforcement and unlink support. |
| `HasManyPicker` | `HasManyPickerBlock` | `HasManyPickerField` | 1:N child-record picker with add/remove/reorder controls. |
| `ManyToManyPicker` | `ManyToManyPickerBlock` | `ManyToManyPickerField` | M:N junction-table picker supporting multi-select chips and pagination. |
| `HierarchyPicker` | `HierarchyPickerBlock` | `HierarchyPickerField` | Self-referential tree/parent picker with cycle prevention (`collectDescendantIds`). |
| `SpatialRelationPicker` | `SpatialRelationPickerBlock` | `SpatialRelationPickerField` | Spatial relation picker pairing a target record with PostGIS spatial predicates (`SPATIAL_OPERATORS`). |

## Search, creatable, media & avatar autocompletes

| `UIDocument` node | Block (`@constructive-io/blocks-ui`) | React component & import | Purpose |
| --- | --- | --- | --- |
| `Autocomplete` | `AutocompleteBlock` | `AutocompleteField` (`@constructive-io/ui/relation-pickers`) | Async search-as-you-type autocomplete with optional creatable entries. |
| `MediaOptionPicker` | `MediaOptionPickerBlock` | `MediaOptionPickerField` (`@constructive-io/ui/relation-pickers`) | Visual option picker with thumbnails/previews (`PickerThumbnail`). |
| `AvatarPicker` | `AvatarPickerBlock` | `AvatarPickerField` (`@constructive-io/ui/relation-pickers`) | Single or multi entity picker rendering avatars, titles, and subtitles. |
| `PeoplePicker` | `PeoplePickerBlock` | `PeoplePickerField` (`@constructive-io/ui/relation-pickers`) | People/member picker with avatar chips and email/role metadata. |
| `AssigneePicker` | `AssigneePickerBlock` | `AssigneeFieldInput` (`@constructive-io/ui/form-fields`) | Compact assignee selector with avatar and unassigned state. |
| `TeamPicker` | `TeamPickerBlock` | `TeamFieldInput` (`@constructive-io/ui/form-fields`) | Team/group selector with icons/badges. |
| `TagInput` | `TagInputBlock` | `TagFieldInput` (`@constructive-io/ui/form-fields`) | Freeform or suggested multi-tag input. |
| `MultiSelect` | `MultiSelectBlock` | `MultiSelectField` (`@constructive-io/ui/form-field-variants`) / `MultiSelect` (`@constructive-io/ui/multi-select`) | Searchable multi-select dropdown with removable chips. |

Low-level composable primitives when building bespoke pickers:
- `@constructive-io/ui/autocomplete`: `Autocomplete`, `AutocompleteInput`, `AutocompleteTrigger`, `AutocompletePopup`, `AutocompleteList`, `AutocompleteItem`, `AutocompleteGroup`, `AutocompleteEmpty`, `AutocompleteClear`, `AutocompleteStatus`
- `@constructive-io/ui/combobox`: `Combobox`, `ComboboxInput`, `ComboboxTrigger`, `ComboboxContent`, `ComboboxPopup`, `ComboboxList`, `ComboboxItem`, `ComboboxChips`, `ComboboxChip`, `useComboboxFilter`
- `@constructive-io/ui/tags`: `Tags`, `TagsTrigger`, `TagsValue`, `TagsContent`, `TagsInput`, `TagsList`, `TagsEmpty`, `TagsGroup`, `TagsItem`

## `AvatarUploadField`, `UserPicker`, and `UserProfileAvatar`

### Direct UI primitives

- **`AvatarUploadField`** (`@constructive-io/ui/avatar-upload-field`): drag-and-drop / file-picker avatar uploader with preview, clear, external URL fallback, and optional `onChooseFile` ("Choose from Files") hook. Document node: `AvatarUpload` (`AvatarUploadBlock`).
- **`UserAvatar`** (`@constructive-io/ui/user-avatar`): presentational user avatar with initials fallback, subtitle, and loading skeleton.

### Directory-backed components (`@constructive-io/blocks-ui`)

- **`UserDirectoryProvider`** / **`useUserDirectory()`**: supplies user search, cursor-paginated fetch, resolve-by-IDs, field mapping (`UserFieldMapping`), and avatar URL resolution (`UserAvatarUrlResolver`) to descendant `UserPicker` and `UserProfileAvatar` components.
- **`UserPicker`** (document node `UserPicker`, block `UserPickerBlock`): wraps `AvatarPickerField` on top of `UserDirectoryProvider` for async user search, pagination, and ID resolution.
- **`UserProfileAvatar`** / **`useResolvedUser(userId, options?)`**: resolves a `userId` through the active directory context and renders `UserAvatar` automatically (with loading state and fallback).

### `_meta` + Storage connected wrappers (`@constructive-io/blocks-ui/connected`)

```tsx
import {
  MetaProvider,
  ConstructiveUserDirectoryProvider,
  ConstructiveAvatarUpload,
  createConstructiveAvatarUploadAdapter,
} from '@constructive-io/blocks-ui/connected';
import { UserPicker, UserProfileAvatar } from '@constructive-io/blocks-ui';

const avatarAdapter = createConstructiveAvatarUploadAdapter({
  storage: storageTransport,
  bucket: 'avatars',
});

<MetaProvider execute={executeGraphQL} storage={storageTransport} scopeKey={databaseId}>
  <ConstructiveUserDirectoryProvider table="users" avatarUpload={avatarAdapter}>
    <UserPicker value={assigneeId} onChange={setAssigneeId} />
    <UserProfileAvatar userId={assigneeId} />
    <ConstructiveAvatarUpload adapter={avatarAdapter} value={avatar} onFileChange={setAvatar} />
  </ConstructiveUserDirectoryProvider>
</MetaProvider>;
```

Inside `<MetaProvider>`, `ConstructiveUserDirectoryProvider` automatically creates a `ConstructiveUserDirectoryAdapter` from the shared `MetaSession` and `StorageTransport` when no explicit `directory` adapter is passed.
