# Creating and Querying TSVector Search

Built-in PostgreSQL full-text search with stemming, ranking, and phrase matching. No extension required — `tsvector` and `tsquery` are core PostgreSQL types.

---

## Creating TSVector Search via SDK

### Recommended: Declarative Full-Text Search (`db.fullTextSearch.create`)

Use Constructive's `fullTextSearch` model to keep a search field synchronized with the source text. Configure per-field weights (A–D) for ranking and languages for stemming.

#### Step 1: Create a tsvector field on your table

```typescript
const tsvField = await db.field.create({
  data: {
    databaseId,
    tableId: articlesTableId,
    name: 'search_tsv',
    type: 'tsvector',
  },
  select: { id: true, name: true },
}).execute();
```

#### Step 2: Create a GIN index on the tsvector field

```typescript
const indexResult = await db.index.create({
  data: {
    databaseId,
    tableId: articlesTableId,
    name: 'idx_articles_search_tsv_gin',
    fieldIds: [tsvField.data.createField.field.id],
    accessMethod: 'gin',
  },
  select: { id: true, name: true },
}).execute();
```

#### Step 3: Declare the full-text search configuration

Call `db.fullTextSearch.create()` to declare the text sources, weights, and language settings for the search field:

```typescript
const ftsResult = await db.fullTextSearch.create({
  data: {
    tableId: articlesTableId,
    fieldId: tsvField.data.createField.field.id,  // the tsvector field to populate
    fieldIds: [titleFieldId, bodyFieldId],          // source text columns
    weights: ['A', 'B'],                            // title weighted highest, body next
    langs: ['english', 'english'],                  // stemming language per field
  },
  select: { id: true },
}).execute();
```

The `fieldIds`, `weights`, and `langs` arrays must all have the same length — each position corresponds to one source field.

**Weight values** (A, B, C, D) control ranking priority:
- **A** = highest priority (e.g., title)
- **B** = high priority (e.g., subtitle, summary)
- **C** = normal priority (e.g., body text)
- **D** = low priority (e.g., metadata, tags)

After setup, creating or updating an article refreshes its `search_tsv` value from the configured source fields.

## Querying TSVector Search via SDK

Once the tsvector field, GIN index, and full-text search configuration exist, the SDK exposes search condition fields, rank scores, and ordering automatically.

### Basic Full-Text Search

```typescript
const result = await db.article.findMany({
  where: {
    fullTextSearchTsv: 'postgres full text',
  },
  orderBy: 'SEARCH_TSV_RANK_DESC',
  select: {
    id: true,
    title: true,
    searchTsvRank: true,
  },
}).execute();

if (result.ok) {
  const articles = result.data.articles.nodes;
  articles.forEach(a => {
    console.log(`${a.title} (rank: ${a.searchTsvRank})`);
  });
}
```

### Search with Pagination

```typescript
const result = await db.article.findMany({
  where: {
    fullTextSearchTsv: 'database indexing',
  },
  orderBy: 'SEARCH_TSV_RANK_DESC',
  first: 10,
  after: cursor,
  select: {
    id: true,
    title: true,
    searchTsvRank: true,
  },
}).execute();
```

### Combining Search with Other Filters

```typescript
const result = await db.article.findMany({
  where: {
    fullTextSearchTsv: 'postgres',
    isPublished: { equalTo: true },
    category: { equalTo: 'tech' },
  },
  orderBy: 'SEARCH_TSV_RANK_DESC',
  first: 20,
  select: {
    id: true,
    title: true,
    category: true,
    searchTsvRank: true,
  },
}).execute();
```

---

## Managing Full-Text Search Configurations

### List existing configurations

```typescript
const configs = await db.fullTextSearch.findMany({
  where: {
    tableId: { equalTo: articlesTableId },
  },
  select: {
    id: true,
    fieldId: true,
    fieldIds: true,
    weights: true,
    langs: true,
  },
}).execute();
```

### Update a configuration

Update the configuration to change the source fields, weights, or languages for future writes:

```typescript
await db.fullTextSearch.update({
  where: { id: existingFtsId },
  data: {
    fieldIds: [titleFieldId, bodyFieldId, tagsFieldId],
    weights: ['A', 'B', 'D'],
    langs: ['english', 'english', 'simple'],
  },
  select: { id: true },
}).execute();
```

### Delete a configuration

Delete the configuration to stop automatically refreshing the search field:

```typescript
await db.fullTextSearch.delete({
  where: { id: existingFtsId },
  select: { id: true },
}).execute();
```

---

## Field Naming Convention

The SDK field names are derived from your database column name:

| DB Column | Condition Field | Score Field | OrderBy |
|-----------|----------------|-------------|---------|
| `search_tsv` | `fullTextSearchTsv` | `searchTsvRank` | `SEARCH_TSV_RANK_ASC/DESC` |
| `body_tsv` | `fullTextBodyTsv` | `bodyTsvRank` | `BODY_TSV_RANK_ASC/DESC` |
| `tsv` | `tsvTsv` | `tsvRank` | `TSV_RANK_ASC/DESC` |

**Pattern:**
- Condition: `fullText` + camelCase(column name)
- Rank score: camelCase(column name) + `Rank`
- OrderBy: SCREAMING_SNAKE(column name) + `_RANK_ASC` / `_RANK_DESC`

The rank score is a `Float` — higher values indicate better matches. It is `null` when no search condition is active.

---

## Common Gotchas

1. **Array length mismatch**: `fieldIds`, `weights`, and `langs` must have the same number of elements. Mismatched lengths will cause an error.
2. **Create the GIN index explicitly**: Use Step 2 to add the index; `db.fullTextSearch.create()` maintains the search field but does not create the index.
3. **Language choice matters**: Using `'simple'` skips stemming entirely (useful for proper nouns, tags, identifiers). Using `'english'` applies English stemming rules. Mismatched language between indexing and querying produces zero results.
4. **Updating source fields requires a backfill**: After calling `db.fullTextSearch.update()` to change `fieldIds`/`weights`/`langs`, existing rows are not automatically re-indexed. The new configuration applies to future creates and updates. To backfill, touch each row (e.g., update a timestamp column).
5. **One tsvector field = one `fullTextSearch` config**: Each tsvector column should have exactly one `fullTextSearch` configuration. Use one configuration per destination field.
6. **`fieldId` vs `fieldIds`**: `fieldId` (singular) is the tsvector destination column. `fieldIds` (plural) are the source text columns that populate it. Don't confuse them.

---

## When to Use TSVector

- Keyword search with stemming ("running" matches "run", "ran")
- Weighted multi-field search (title weighted higher than body)
- Phrase and proximity matching
- When you want Constructive to keep the tsvector field up to date via `db.fullTextSearch.create()`

For better relevance ranking on document-heavy tables, consider BM25 (`references/bm25.md`).
