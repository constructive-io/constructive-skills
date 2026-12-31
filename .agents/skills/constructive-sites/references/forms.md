# Hosted forms

A hosted form is a versioned site `page` whose block document names a target table. There is no forms table and no separate publishing step: the form is saved with `db.page`, published with `site.activeCommitId`, and served by the `mantra:form` task at `<origin>/forms/<slug>`. A submission inserts one row into the target table as the visitor.

Read [pages-and-content-presets.md](./pages-and-content-presets.md) first for page versioning, and [mantra.md](./mantra.md) for route installation.

## What is stored

| Field | Value |
|---|---|
| `page.slug` | The full path, `/forms/<slug>`. It must equal the path the browser requests. |
| `page.content` | `{ kind: 'block_document', title, document, layout? }` |
| `content.document` | A canonical `UIDocument` from `blocks-schema` containing a `Form` node |
| `content.document.meta` | `{ kind: 'form', table, schema? }`, plus the optional keys below |

| `document.meta` key | Effect |
|---|---|
| `kind: 'form'` | Marks the page as a form for the builder and `listFormPages()` |
| `table` | Required. The table that receives submissions; `'schema.table'` is also accepted |
| `schema` | The table's schema. Without it, the handler looks for one table of that name the visitor may insert into and refuses if several match. Set it. |
| `redirect` | Relative path to redirect to after a successful submission |
| `successMessage` | Success text when there is no redirect. Defaults to "Thank you. Your submission has been received." |

The binding lives in the content, so the layout and its target table are published and rolled back together.

## Build with the Form Builder

`@constructive-forms/builder` exports the visual editor and an adapter that stores forms through the generated ORM client. The adapter needs a version later than `0.3.0`; that release does not export `createSitePageFormAdapter`.

```tsx
import { useMemo } from 'react';
import {
  createSitePageFormAdapter,
  FormBuilderStudio,
  type ConstructiveSitePagesClient,
} from '@constructive-forms/builder';
import type { createClient } from '@constructive-db/constructive-sdk';
import type { MetaTable } from 'meta-to-blocks';

interface FormEditorProps {
  db: ReturnType<typeof createClient>;
  databaseId: string;
  siteId: string;
  siteOrigin: string;
  tables: MetaTable[];
}

export function FormEditor({ db, databaseId, siteId, siteOrigin, tables }: FormEditorProps) {
  const pageAdapter = useMemo(
    () =>
      createSitePageFormAdapter({
        client: db as unknown as ConstructiveSitePagesClient,
        databaseId,
        siteId,
        siteOrigin,
      }),
    [db, databaseId, siteId, siteOrigin],
  );

  return (
    <FormBuilderStudio
      pageAdapter={pageAdapter}
      tables={tables}
      schemaName="app_public"
      initialPageSlug="support-requests"
      onPagePublished={({ shareUrl }) => console.log(shareUrl)}
    />
  );
}
```

- The `ConstructiveSitePagesClient` cast is needed under `strict`: the adapter types page content as `FormPageContent`, while the generated client expects `Record<string, unknown>`. The calls themselves match.
- Read `siteOrigin` from the backend with `db.query.sitesSiteOrigin({ targetSiteId: siteId })`. Never assemble a hostname.
- `initialPageSlug` or `initialPageId` opens an existing form. Omit both to start a new one.
- Save writes the page and its draft commit. Publish saves pending edits first, then moves `site.activeCommitId`.
- The builder does not create the target table. `onGenerateTable(table, columns)` hands the host the table to provision; see [`constructive-data-modeling`](../../constructive-data-modeling/SKILL.md).

## Save and publish without the editor

The same adapter works in a script or server:

```typescript
import {
  createSitePageFormAdapter,
  toFormPageContent,
  type ConstructiveSitePagesClient,
} from '@constructive-forms/builder';
import { createDocument } from 'blocks-schema';

const { sitesSiteOrigin } = await db.query.sitesSiteOrigin({ targetSiteId: siteId }).unwrap();

const forms = createSitePageFormAdapter({
  client: db as unknown as ConstructiveSitePagesClient,
  databaseId,
  siteId,
  siteOrigin: sitesSiteOrigin ?? undefined,
});

const document = createDocument(
  {
    type: 'Page',
    key: 'page',
    props: { title: 'Contact support' },
    children: [
      {
        type: 'Form',
        key: 'form',
        props: { name: 'support_requests' },
        children: [
          { type: 'Input', key: 'email', props: { name: 'email', label: 'Email', required: true }, children: [] },
          { type: 'Textarea', key: 'message', props: { name: 'message', label: 'Message' }, children: [] },
          { type: 'Button', key: 'submit', props: { type: 'submit', label: 'Send' }, children: [] },
        ],
      },
    ],
  },
  { id: 'support-requests-form', meta: { redirect: '/thanks' } },
);

// Wraps the document as { kind: 'block_document', title, document } and sets meta.kind/table/schema.
const content = toFormPageContent(document, {
  tableName: 'support_requests',
  schemaName: 'app_public',
});

const saved = await forms.saveFormPage({ slug: 'support-requests', content }); // stored at /forms/support-requests
const { shareUrl } = await forms.publishFormPage({
  pageId: saved.id,
  slug: saved.formSlug,
  commitId: saved.commitId!,
});
// shareUrl: <origin>/forms/support-requests
```

Pass `id: saved.id` to `saveFormPage` to edit the form; without it the call creates a page, and `(siteId, slug)` is unique. `loadFormPage({ slug })` reads the draft, `loadPublishedFormPage(slug)` reads what visitors see, and `listFormPages()` lists the site's forms.

Without the package, the same two writes are plain ORM calls:

```typescript
const { createPage } = await db.page
  .create({
    data: { databaseId, siteId, slug: '/forms/support-requests', content: { ...content } },
    select: { id: true, commitId: true },
  })
  .unwrap();

await db.site
  .update({
    where: { id: siteId },
    data: { activeCommitId: createPage.page.commitId },
    select: { activeCommitId: true },
  })
  .unwrap();
```

**Publishing is site-wide.** `activeCommitId` selects one commit for the whole site, so publishing a form also publishes every other page draft and release manifest committed before it. Moving the pointer back rolls all of them back.

## Mount `/forms`

`mantra:form` declares the route `/forms`, and longest-prefix matching sends `/forms/<slug>` to it. The shipped `mantra` route preset does **not** include `/forms`, so `sitesInstallMantra({ input: { siteId } })` alone leaves form URLs unserved. Add a `route_bindings` preset to the catalog once, using an **infra** client allowed to write it:

```typescript
await infra.contentPreset
  .create({
    data: {
      kind: 'route_bindings',
      slug: 'hosted-forms',
      label: 'Hosted forms',
      // The generated type is Record<string, unknown>, but route_bindings stores an array.
      definition: [
        { path: '/forms', task_identifier: 'mantra:form', anonymous: true },
      ] as unknown as Record<string, unknown>,
    },
    select: { id: true, slug: true },
  })
  .unwrap();
```

Then install it on each site that serves forms. The site must already have a hostname:

```typescript
await db.mutation
  .sitesInstallMantra(
    { input: { siteId, routePreset: 'hosted-forms' } },
    { select: { result: { select: { id: true } } } },
  )
  .unwrap();
```

This is additive and idempotent, so it can run beside the default `mantra` install. `FUNCTION_DEFINITION_NOT_FOUND` means `mantra:form` is not published at that scope.

If you mount the task at another path, pass the same value as `routePrefix` to the adapter so slugs and share URLs match.

## What the hosted page does

**GET** renders the published document through the normal page layout and adds a CSRF token to the form and a matching cookie. Anonymous visitors also get a Turnstile widget when the database's auth settings enable captcha. Signed-in visitors never see it.

**POST** runs in this order:

1. Read the form again from the published commit. Draft edits have no effect.
2. Check the CSRF token and request origin.
3. Verify Turnstile for anonymous visitors, when enabled.
4. Collect values only from controls inside the published `Form`. Extra submitted fields, and `disabled` or `readOnly` controls, are ignored.
5. Insert one row under the visitor's own claims, grants, and RLS policies.
6. Redirect to `meta.redirect`, or render the page again with a success `FormMessage`.

A refused submission renders the form again with an error `FormMessage` and the visitor's values. If the document has no `FormMessage` node, one is added at the top of the form.

`meta.redirect` accepts only a relative path on the same site. Any other value is ignored and the success message is shown.

### Grants decide who can submit

Publishing a form grants nothing. The visitor's role needs `INSERT` on the target table and a policy that admits the row; for a public form, that role is the anonymous one. Configure this with [`constructive-security`](../../constructive-security/SKILL.md), and grant only insert so that visitors cannot read other submissions.

### Fields

Each control's `name` (or its node `key` when `name` is absent) must be a writable column on the target table. Generated columns are not writable, and system schemas are always refused.

Supported: `Input`, `Textarea`, `NumberInput`, `DatePicker`, `DateTimePicker`, `TimePicker`, `PhoneInput`, `Checkbox`, `Switch`, `Select`, `RadioGroup`, `JsonEditor`, `MarkdownEditor`, `CodeEditor`.

`FileUpload` is not supported: a hosted form containing an enabled one refuses every submission.

Leave the `Form` node's `action` and `method` unset. A form with a different `action` or a non-POST `method` is not treated as the hosted form.

## Troubleshooting

| Symptom | Cause |
|---|---|
| 404 `MANTRA_PAGE_NOT_PUBLISHED` | No page at that slug in `site.activeCommitId`: unpublished, or the slug lacks `/forms/` |
| 400 `MANTRA_FORM_NOT_CONFIGURED` | The page is prose, or `document.meta.table` is missing |
| 403 "Your form session could not be verified" | CSRF token or origin mismatch |
| 403 "You do not have permission to submit this form" | The visitor's role lacks the insert grant, or RLS rejected the row |
| 400 "This form is not configured unambiguously" | Several schemas have that table; set `meta.schema` |
| 400 "This form is out of date and cannot save all fields" | A control does not match a writable column |
| 409 "This entry already exists" | Unique constraint on the target table |
| The site's own app or a 404 answers at `/forms/<slug>` | `/forms` is not bound to `mantra:form` on that hostname |
