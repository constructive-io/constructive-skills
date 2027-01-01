# Form Field Packs (`@constructive-forms/*`) & Live Theme Picker

Core `@constructive-io/ui` stays free of heavy optional dependencies. Rich-media, mapping, 3D, formula, and studio tooling ship as standalone opt-in `@constructive-forms/*` packages that plug directly into `blocks-schema` and `blocks-renderer`.

## Plugin registration model

Define or compose opt-in field plugins using:

- **`blocks-schema`**: `defineFormField`, `createFormFieldRegistry`, `mergeFormFieldRegistries` (schema validation, `meta-to-blocks` column mapping, server-safe).
- **`blocks-renderer`**: `defineReactFormField`, `createReactFormFieldRegistry`, `mergeReactFormFieldRegistries`, `toBlockRegistry`, `composeRegistry`.

```tsx
import { DocumentRenderer, composeRegistry, mergeReactFormFieldRegistries, toBlockRegistry } from 'blocks-renderer';
import { defaultBlockRegistry } from '@constructive-io/blocks-ui';
import { markdownFormRegistry } from '@constructive-forms/markdown';
import { postgisFormFieldRegistry } from '@constructive-forms/postgis';
import { createThreeDFormFieldRegistry } from '@constructive-forms/3d';
import { createLatexFormFieldRegistry } from '@constructive-forms/latex';

const pluginRegistry = mergeReactFormFieldRegistries(
  postgisFormFieldRegistry,
  createThreeDFormFieldRegistry(),
  createLatexFormFieldRegistry(),
);

const registry = composeRegistry(
  defaultBlockRegistry,
  markdownFormRegistry,
  toBlockRegistry(pluginRegistry),
);
```

## Opt-in `@constructive-forms/*` packages

### `@constructive-forms/builder` — Form Builder Studio

Form-first visual studio over canonical `blocks-schema` `UIDocument`s with bidirectional `meta-to-blocks` support (generate tables from a form via `blocksToMetaTable` as well as import tables into forms):

- **Main studio**: `FormBuilderStudio` (separates column-bound `TABLE_FIELD_ITEMS` from unbound `LAYOUT_ITEMS` and `DECORATIVE_ITEMS`).
- **Site-page persistence & publishing**: `createSitePageFormAdapter({ client: db, databaseId, siteId, siteOrigin })` wires Save, Publish (`db.site.update` setting `activeCommitId`), initial load, and Copy Link (`buildFormShareUrl`) directly to the generated Constructive SDK (`db.page`, `db.site`, `db.query.pagePublished`). Helpers: `FORM_PAGE_CONTENT_KIND`, `DEFAULT_FORM_ROUTE_PREFIX`, `toFormPageContent`, `parseFormPageContent`, `isFormPageContent`, `toFormPageSlug`, `stripFormPageSlug`, `normalizeFormSlug`.
- **Catalog & tree operations**: `getStudioCatalog`, `getCatalogItem`, `getOrdinaryLabel`, `FIELD_GROUP_ICONS`, `createEmptyFormDocument`, `createNodeFromCatalog`, `createNodeFromMetaField`, `insertNode`, `moveNode`, `removeNode`, `duplicateNode`, `reorderSibling`, `changeNodeType`, `updateNodeProps`, `updateFormMetadata`, `collectFieldSummaries`, `inferNodeColumnMeta`, `validateBuilderDocument`.

### `@constructive-forms/markdown` — WYSIWYG Markdown Editor & Storage Images

- **Components**: `MarkdownEditor` (`variant`), `StorageMarkdownRenderer`, `AdaptiveMarkdownImage`.
- **Registry plugin**: `markdownFormRegistry`, `createMarkdownFormRegistry(options?)`, `MarkdownEditorBlock`, `StorageMarkdownBlock`.
- **Storage image protocol**: `STORAGE_IMAGE_URI_PREFIX`, `formatStorageImageUri`, `parseStorageImageUri`, `isStorageImageUri`, `extractStorageImageIds`, `resolveCompanionImage`, `resolveImageSelectionUri`, `buildAdaptiveImageProps`, `normalizeResolvedImage`, `safeImageUrl`, `StorageImageContext`, `StorageImageExtension`.
- **Connected Storage adapter** (`@constructive-io/blocks-ui/connected`): `createConstructiveMarkdownImageAdapter`, `useConstructiveMarkdownImages`.

### `@constructive-forms/postgis` — PostGIS Geometry Picker & GeoJSON Renderer

- **Field plugin**: `POSTGIS_GEOMETRY_PICKER_TYPE`, `postgisGeometryPickerField`, `GeometryPickerBlock`, `postgisGeometryPickerReactField`, `postgisFormFieldPlugin`, `postgisFormFieldRegistry`, `createPostgisFormFieldRegistry`.
- **MIME renderer**: `geoJsonMimeRenderer`, `postgisMimeRendererRegistry`.

### `@constructive-forms/3d` — 3D Scene Asset Field & MIME Preview

- **Field plugin**: `SCENE_ASSET_FIELD_TYPE`, `sceneAssetField`, `sceneAssetFieldDefinition`, `threeDFormFieldPlugin`, `createThreeDFormFieldRegistry`.
- **MIME renderer**: `threeDMimeRenderer`, `createThreeDMimeRegistry`, `THREE_D_MIME_TYPES`.
- **Types**: `SceneAssetValue`, `CameraPose`, `Bounds`, `Vector3`.

### `@constructive-forms/latex` — LaTeX Formula Field & MIME Renderer

- **Field plugin**: `LatexFormulaField`, `latexFormulaField`, `latexFormFieldPlugin`, `createLatexFormFieldRegistry`.
- **MIME renderer**: `latexMimeRenderer`, `createLatexMimeRegistry` (also available from `@constructive-forms/latex/mime`).
- **Types**: `LatexFormulaValue`, `LatexFormulaDocument`.

### `@constructive-forms/country-flags` & `@constructive-io/integration-icons`

- **`@constructive-forms/country-flags`**: ISO 3166-1 alpha-2 3:2 SVG flags, country metadata, E.164 dial codes, and subdivisions. Subpaths: `.`, `./catalog`, `./browser`, `./subdivisions`, `./flags/*`.
- **`@constructive-io/integration-icons`**: color and monochrome integration brand SVGs in official colors (black logos invert cleanly in dark mode). Subpaths: `.`, `./catalog`, `./browser`, `./icons/*`.

## Live Theme Picker & Color Fields

### `ColorThemePickerField` (`@constructive-io/ui/color-theme-picker`)

Live form/page theme picker producing canonical `blocks-schema` semantic tokens (never raw CSS). Document node: `ColorThemePickerField` (`ColorThemePickerFieldBlock` from `@constructive-io/blocks-ui`).

- **7 built-in style presets** (`DEFAULT_FORM_THEME_PRESETS`): `Classic`, `Borderless`, `Muted`, `Outline`, `Raised`, `Soft`, `Monochrome`.
- **Canonical token keys**: `preset`, `mode` (`light` | `dark` | `system`), `surface`, `inputStyle`, `primary`, `accent`, `neutral`, `radius`, `fontFamily`, `fontScale`, `headingWeight`, `headerLayout`, `headerCoverTone`, plus optional header content tokens (`headerTitle`, `headerSubtitle`, `headerLogoUrl` — omitted when empty and do not clear `preset`).
- **Controls & exports**: `ColorThemePickerField`, `ThemeLivePreview`, `completeFormTheme`, `findFormThemePreset`, `FORM_THEME_BINDING_PARTS`, `FORM_THEME_STYLE_PRESETS`, `FORM_THEME_STYLE_TOKENS`, `isSafeThemeLogoUrl`.
- Pass `presets` to supply custom presets, `customizable={false}` for preset-only selection, and `showPreview={false}` to hide the live preview pane.

### Color fields & app theme tuning

- **`@constructive-io/ui/color-fields`**: `ColorPickerField` (node `ColorPicker`, variants `popover` | `inline`, optional `alpha`), `ColorTokenField` (node `ColorTokenField`, variants `tokens` | `input` | `swatches`), `ColorSwatchInput`, `ColorPanel`, `DEFAULT_COLOR_SWATCHES`, `COLOR_TONES`, `fromRgbChannels`, `toRgbChannels`.
- **`@constructive-io/ui/theme`**: `constructiveTheme`.
- **`@constructive-io/ui/theme-presets`**: `THEME_PRESETS`, `THEME_PRESET_IDS`, `getThemePreset`, `isThemePresetId`, `deriveLightScheme`, `schemeToTokens`.
- **`@constructive-io/ui/theme-tuning`**: `defaultThemeTuning`, `resolveThemeTuning`, `toCssDeclarations`, `themeOverrideStyleSheet`, `contrastRatio`, `parseOklch`, `formatOklch`.
