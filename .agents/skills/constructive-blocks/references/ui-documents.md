# UI Documents (`UIDocument`, `blocks-schema`, `meta-to-blocks`)

A **UI document** (`UIDocument` in code, `UISchema` in storage) is the single declarative JSON format Constructive uses for forms, record layouts, admin screens, and pages. Never invent a parallel layout JSON format.

## Package architecture

| Package | Role | Import surface |
| --- | --- | --- |
| `json-renderer` | Framework-agnostic core: envelope, node tree, validation, composition, binding resolution, adapter contract. | `json-renderer` |
| `blocks-schema` | Constructive vocabulary (`CONTAINER_NODE_TYPES`, `WIDGET_NODE_TYPES`, `BLOCK_NODE_TYPES`), Zod parsers, JSON Schema export, compose/override helpers, field plugins, cross-field rules, theme tokens. No React. | `blocks-schema` (makage publish-from-`dist`, root-level entry points, no `exports` map) |
| `blocks-renderer` | Recursive React renderer (`DocumentRenderer`, `BlockRenderer`, `ItemRenderer`), binding resolution, form state, layerable registries, React field plugin helpers. | `blocks-renderer` |
| `@constructive-io/blocks-ui` | Default widget registry (`defaultBlockRegistry`, `blockRegistry`, `containerRegistry`, `widgetRegistry`) mapping every `blocks-schema` node type to `@constructive-io/ui` components, plus MIME renderers and `_meta`-connected adapters. | `@constructive-io/blocks-ui`, `@constructive-io/blocks-ui/connected` |
| `meta-to-blocks` | Bidirectional lowering between `_meta` tables and `UIDocument` (`tableToFormDocument`, `tableToListDocument`, `tableToDetailDocument`, `blocksToMetaTable`, `blocksToMetaColumns`). | `meta-to-blocks` |
| `json-schema-to-blocks` | Lower JSON Schema into `UIDocument` with composable widget rules, constraints, and `x-ui` overrides. | `json-schema-to-blocks` |
| `flow-to-blocks` | Evaluate a flow-based programming graph (`@fbp/spec`) into a `UIDocument`. | `flow-to-blocks` |

## Document envelope

```json
{
  "formatVersion": "1.0",
  "type": "UISchema",
  "id": "orders-form",
  "meta": { "title": "Orders", "kind": "form", "table": "orders" },
  "page": {
    "type": "Page",
    "key": "page",
    "props": {},
    "children": []
  }
}
```

Each node is pure data: `{ type, key, props, children, bindings?, actions? }`. Raw `style` and `className` props are rejected by `blocks-schema`; use semantic layout and tone tokens (`width`, `gap`, `align`, `spacing`, `orientation`, `tone`).

## Rendering a document

```tsx
import { DocumentRenderer, composeRegistry } from 'blocks-renderer';
import { defaultBlockRegistry } from '@constructive-io/blocks-ui';
import type { UIDocument } from 'blocks-schema';

const registry = composeRegistry(defaultBlockRegistry, customOverrides);

<DocumentRenderer
  document={doc}
  registry={registry}
  initialValues={initialValues}
  onSubmit={(values) => save(values)}
/>;
```

Custom widgets read and write form values via `useNodeField(props)` from `@constructive-io/blocks-ui` or `useBlockField(name, fieldBindings)` from `blocks-renderer`. Use `FieldShell` from `@constructive-io/blocks-ui` to inherit standard labels, descriptions, errors, and read-only lock styling.

## Bidirectional `_meta` conversion (`meta-to-blocks`)

Generate screens from a `_meta` table:

- `tableToFormDocument(table, options)` — form `UIDocument` with responsive `Row` layouts
- `tableToListDocument(table, options)` — list screen `UIDocument`
- `tableToDetailDocument(table, options)` — detail screen `UIDocument`
- `tableToNodes(table, options)` / `fieldsToRows(nodes, fieldRegistry?)` / `defaultFieldWidth(node, fieldRegistry?)` — lower-level layout helpers

Generate `_meta` table and column definitions from a form-first `UIDocument`:

- `blocksToMetaColumns(input, fieldRegistry?)` — infers `FormFieldColumnSpec[]` from every bound field node
- `blocksToMetaTable(input, options)` — builds a complete table metadata specification from a form document

Pass a merged `FormFieldRegistry` when the document uses opt-in `@constructive-forms/*` field plugins so custom fields map cleanly to columns.

## Containers, groups, and layouts

`CONTAINER_NODE_TYPES`: `Page`, `Form`, `FormWizard`, `FormStep`, `Row`, `Grid`, `GridColumn`, `Section`, `FieldGroup`, `CollapsibleGroup`, `RepeaterGroup`, `Tabs`, `Tab`, `AuthGate`, `SignInPrompt`, `StepUpGate`, `FormLocaleProvider`.

### Groups, repeaters, and dividers

Direct React exports live in `@constructive-io/ui/form-groups` (`FormFieldGroup`, `FormRepeater`, `Divider`, `FORM_GROUP_ICON_NAMES`) and document blocks in `@constructive-io/blocks-ui` (`FieldGroupBlock`, `RepeaterGroupBlock`, `DividerBlock`).

- **`FieldGroup`**: groups related fields with `title`, `description`, `icon`, `variant` (`"bordered"` | `"subtle"` | `"card"`), `collapsible`, and `defaultOpen`. Grouping never prefixes child field names.
- **`CollapsibleGroup`**: always-collapsible `FieldGroup`; automatically expands when a descendant field has a validation error.
- **`RepeaterGroup`**: array-of-objects container stored under `name`. Child `name` and `fieldBindings` address keys of each item; bindings can reference `{{ item.<field> }}` and `{{ index }}`. Props: `itemLabel`, `addLabel`, `emptyLabel`, `minItems`, `maxItems`. Errors key as `<name>.<index>.<field>`.
- **`Divider`**: horizontal rule with `variant` (`"solid"` | `"dashed"` | `"dotted"`), `spacing` (`"sm"` | `"md"` | `"lg"`), optional `label`, and `align` (`"center"` | `"start"`).
- Supported `icon` names: `building`, `calendar`, `credit-card`, `document`, `link`, `list`, `lock`, `mail`, `map-pin`, `package`, `palette`, `phone`, `settings`, `shield`, `truck`, `user`, `users`.

### Multi-step forms (`FormWizard` & `FormStep`)

Direct React export: `FormWizard` from `@constructive-io/ui/form-wizard`. Document blocks: `FormWizardBlock`, `FormStepBlock` from `@constructive-io/blocks-ui`.

- **`FormWizard` props**: `title`, `subtitle`, `progressVariant` (`"numbered"` | `"bar"` | `"dots"` | `"tabs"` | `"numbered-with-bar"`), `allowStepJump`, `submitLabel`, `continueLabel`, `backLabel`, `showReview`, `reviewTitle`, `reviewDescription`.
- **`FormStep` props**: `id`, `title`, `description`, `optional`.
- **Validation & submission**: advancing validates only visible widgets in the active `FormStep`. All steps write into the single `DocumentRenderer` `values` map and emit one unified payload on submit.

## One field, multiple columns (`fieldBindings`)

Widgets whose value is an object can spread across multiple form keys instead of a single `name`:

```json
{
  "type": "ColorPicker",
  "key": "brand-color",
  "props": {
    "label": "Brand color",
    "required": true,
    "fieldBindings": { "r": "color_r", "g": "color_g", "b": "color_b" }
  },
  "children": []
}
```

- Set either `name` or `fieldBindings`, never both.
- `required` applies to every bound part unless listed in `optionalParts`.
- Common multi-column parts:
  - `ColorPicker` / `ColorTokenField`: `r`, `g`, `b`, optional `a`
  - `TermsOfServiceField`: `accepted`, `acceptedAt`, `version`
  - `ColorThemePickerField`: `preset`, `mode`, `surface`, `inputStyle`, `primary`, `accent`, `neutral`, `radius`, `fontFamily`, `fontScale`, `headingWeight`, `headerLayout`, `headerCoverTone`, `headerTitle`, `headerSubtitle`, `headerLogoUrl`
  - `FullNameField`: `prefix`, `firstName`, `middleName`, `lastName`
  - `DateRangePicker`: `start`, `end`

## Terms of service (`TermsOfServiceField`)

Direct export: `TermsOfServiceField` from `@constructive-io/ui/terms-of-service-field`. Document block: `TermsOfServiceFieldBlock` from `@constructive-io/blocks-ui`.

Props: `title`, `description`, `content`, `checkboxLabel`, `version`, `requireScrollToBottom`. Supports single-column ISO timestamp (`name`), JSONB object (`name` + `storage: "object"` -> `{ accepted, acceptedAt, version }`), or multi-column `fieldBindings`.

## Hosting forms as versioned site pages

Hosted forms are stored as versioned site `pages` rows with `slug: "/forms/<slug>"` and `content: { kind: "block_document", title, document }`, with the backing table stored in `document.meta` (`{ kind: "form", table, schema? }`). Use `createSitePageFormAdapter` from `@constructive-forms/builder` to wire Save, Publish (`db.site.update` setting `activeCommitId`), initial load, and share links (`<site-origin>/forms/<slug>`) against the generated Constructive SDK client.
