# Blueprint node reference

> Based on `node-type-registry`, with descriptions scoped to public authoring guidance.

Every node of the registry except the Authz nodes, by family and in name order: where a blueprint names it, and its parameters. A table names a node in `nodes` as a string only when the node needs no data; otherwise it gives the object with `data`. The Authz nodes are in the Authz node reference of the constructive-security skill.

| Node | In a blueprint | As a string |
|---|---|---|
| [`DataArchivable`](#dataarchivable) | `tables[].nodes[]` | yes |
| [`DataBulk`](#databulk) | `tables[].nodes[]` | yes |
| [`DataCapabilities`](#datacapabilities) | `tables[].nodes[]` | yes |
| [`DataCompositeField`](#datacompositefield) | `tables[].nodes[]` | no |
| [`DataDenormalized`](#datadenormalized) | `tables[].nodes[]` | no |
| [`DataDirectOwner`](#datadirectowner) | `tables[].nodes[]` | yes |
| [`DataEntityMembership`](#dataentitymembership) | `tables[].nodes[]` | yes |
| [`DataFileRef`](#datafileref) | `tables[].nodes[]` | no |
| [`DataForceCurrentUser`](#dataforcecurrentuser) | `tables[].nodes[]` | yes |
| [`DataGenerated`](#datagenerated) | `tables[].nodes[]` | no |
| [`DataHistory`](#datahistory) | `tables[].nodes[]` | yes |
| [`DataI18n`](#datai18n) | `tables[].nodes[]` | no |
| [`DataId`](#dataid) | `tables[].nodes[]` | yes |
| [`DataIdentity`](#dataidentity) | `tables[].nodes[]` | no |
| [`DataImmutableFields`](#dataimmutablefields) | `tables[].nodes[]` | no |
| [`DataInflection`](#datainflection) | `tables[].nodes[]` | no |
| [`DataInheritFromParent`](#datainheritfromparent) | `tables[].nodes[]` | no |
| [`DataJsonb`](#datajsonb) | `tables[].nodes[]` | yes |
| [`DataLock`](#datalock) | `tables[].nodes[]` | yes |
| [`DataMemberOwner`](#datamemberowner) | `tables[].nodes[]` | yes |
| [`DataOwnedFields`](#dataownedfields) | `tables[].nodes[]` | no |
| [`DataOwnershipInEntity`](#dataownershipinentity) | `tables[].nodes[]` | yes |
| [`DataPeoplestamps`](#datapeoplestamps) | `tables[].nodes[]` | yes |
| [`DataPrincipalstamps`](#dataprincipalstamps) | `tables[].nodes[]` | yes |
| [`DataPublishable`](#datapublishable) | `tables[].nodes[]` | yes |
| [`DataRealtime`](#datarealtime) | `tables[].nodes[]` | yes |
| [`DataSlug`](#dataslug) | `tables[].nodes[]` | yes |
| [`DataSoftDelete`](#datasoftdelete) | `tables[].nodes[]` | yes |
| [`DataStatusField`](#datastatusfield) | `tables[].nodes[]` | yes |
| [`DataTags`](#datatags) | `tables[].nodes[]` | yes |
| [`DataTimestamps`](#datatimestamps) | `tables[].nodes[]` | yes |
| [`TableOrganizationSettings`](#tableorganizationsettings) | `tables[].nodes[]` | yes |
| [`TableUserProfiles`](#tableuserprofiles) | `tables[].nodes[]` | yes |
| [`TableUserSettings`](#tableusersettings) | `tables[].nodes[]` | yes |
| [`CheckGreaterThan`](#checkgreaterthan) | `tables[].nodes[]`, `tables[].check_constraints[]`, `check_constraints[]` | yes |
| [`CheckLessThan`](#checklessthan) | `tables[].nodes[]`, `tables[].check_constraints[]`, `check_constraints[]` | yes |
| [`CheckNotEqual`](#checknotequal) | `tables[].nodes[]`, `tables[].check_constraints[]`, `check_constraints[]` | no |
| [`CheckOneOf`](#checkoneof) | `tables[].nodes[]`, `tables[].check_constraints[]`, `check_constraints[]` | no |
| [`CheckOwnedRelation`](#checkownedrelation) | `tables[].nodes[]` | no |
| [`SearchBm25`](#searchbm25) | `tables[].nodes[]` | no |
| [`SearchFullText`](#searchfulltext) | `tables[].nodes[]` | no |
| [`SearchSpatial`](#searchspatial) | `tables[].nodes[]` | yes |
| [`SearchSpatialAggregate`](#searchspatialaggregate) | `tables[].nodes[]` | no |
| [`SearchTrgm`](#searchtrgm) | `tables[].nodes[]` | no |
| [`SearchUnified`](#searchunified) | `tables[].nodes[]` | yes |
| [`SearchVector`](#searchvector) | `tables[].nodes[]` | yes |
| [`ProcessArtifact`](#processartifact) | `tables[].nodes[]` | no |
| [`ProcessChunks`](#processchunks) | `tables[].nodes[]` | yes |
| [`ProcessCustom`](#processcustom) | `tables[].nodes[]` | no |
| [`ProcessExtraction`](#processextraction) | `tables[].nodes[]` | yes |
| [`ProcessFileEmbedding`](#processfileembedding) | `tables[].nodes[]` | yes |
| [`ProcessImageEmbedding`](#processimageembedding) | `tables[].nodes[]` | yes |
| [`ProcessImageVersions`](#processimageversions) | `tables[].nodes[]` | yes |
| [`JobTrigger`](#jobtrigger) | `tables[].nodes[]` | no |
| [`EventReferral`](#eventreferral) | `tables[].nodes[]` | no |
| [`EventTracker`](#eventtracker) | `tables[].nodes[]` | no |
| [`GuardStepUp`](#guardstepup) | `tables[].nodes[]` | yes |
| [`LimitEnforceAggregate`](#limitenforceaggregate) | `tables[].nodes[]` | no |
| [`LimitEnforceCounter`](#limitenforcecounter) | `tables[].nodes[]` | no |
| [`LimitEnforceFeature`](#limitenforcefeature) | `tables[].nodes[]` | no |
| [`LimitEnforceRate`](#limitenforcerate) | `tables[].nodes[]` | no |
| [`LimitTrackUsage`](#limittrackusage) | `tables[].nodes[]` | no |
| [`LimitWarningAggregate`](#limitwarningaggregate) | `tables[].nodes[]` | no |
| [`LimitWarningCounter`](#limitwarningcounter) | `tables[].nodes[]` | no |
| [`LimitWarningRate`](#limitwarningrate) | `tables[].nodes[]` | no |
| [`RelationBelongsTo`](#relationbelongsto) | `relations[]` |  |
| [`RelationHasMany`](#relationhasmany) | `relations[]` |  |
| [`RelationHasOne`](#relationhasone) | `relations[]` |  |
| [`RelationManyToMany`](#relationmanytomany) | `relations[]` |  |
| [`RelationSpatial`](#relationspatial) | `relations[]` |  |
| [`ViewAggregated`](#viewaggregated) | none |  |
| [`ViewComposite`](#viewcomposite) | none |  |
| [`ViewFilteredTable`](#viewfilteredtable) | none |  |
| [`ViewJoinedTables`](#viewjoinedtables) | none |  |
| [`ViewTableProjection`](#viewtableprojection) | none |  |

## Data nodes

### DataArchivable

Adds user-reversible archive support with is_archived boolean and archived_at timestamp, plus a partial index for efficient active-row queries.

**In a blueprint:** in `tables[].nodes[]`, as `"DataArchivable"` or as `{ "$type": "DataArchivable", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `is_archived_field` | string (a column) | `"is_archived"` |  | Column name for the archive boolean flag |
| `archived_at_field` | string (a column) | `"archived_at"` |  | Column name for the archive timestamp |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |

### DataBulk

Enables bulk mutation smart tags on a table. When provisioned, adds @behavior tags for the selected bulk operations (insert, upsert, update, delete). Requires the graphile-bulk-mutations plugin.

**In a blueprint:** in `tables[].nodes[]`, as `"DataBulk"` or as `{ "$type": "DataBulk", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `insert` | boolean | `true` |  | Enable bulk insert (+bulkInsert) |
| `upsert` | boolean | `false` |  | Enable bulk upsert (+bulkUpsert) |
| `update` | boolean | `false` |  | Enable bulk update (+bulkUpdate) |
| `delete` | boolean | `false` |  | Enable bulk delete (+bulkDelete) |

### DataCapabilities

Declares the permissions required for each row. With `AuthzEntityMembership` and `mask_column`, a member must hold all required permissions; this cannot grant access to a non-member. An unclassified row requires no extra permissions. In direct mode the writer sets the requirements, subject to the subset guard. In derived mode the requirements come from a referenced classification row.

**In a blueprint:** in `tables[].nodes[]`, as `"DataCapabilities"` or as `{ "$type": "DataCapabilities", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field` | string (a column) | `"required_capabilities"` |  | Name of the field holding the row’s required capabilities. |
| `capabilities` | object |  |  | Selector for the capabilities module that defines the available capabilities, e.g. {"scope": "org"}. Every key given must match exactly one module; none or several raises naming the candidates. Required only when the database has more than one. |
| `default` | string[] |  |  | Capabilities required by default. Omit to require no extra capabilities. |
| `mode` | "direct" or "derived" | `"direct"` |  | Who specifies the requirements: the caller in direct mode (subject to the subset guard), or the referenced row in derived mode. Derived values cannot be written through mutations. |
| `from_column` | string (a column) |  |  | Derived mode only: the field identifying the classification (e.g. classification_id). |
| `mapping_table` | string |  |  | Derived mode only: table defining the capabilities required for each class (e.g. document_classifications). |
| `mapping_key` | string (a column) | `"id"` |  | Derived mode only: column on the mapping table that from_column matches. |
| `mapping_column` | string (a column) |  |  | Derived mode only: the mapping table's capability field. Created when absent, so a classification table needs no DataCapabilities declaration of its own. Defaults to the same name as field. |
| `subset_guard` | boolean | `true` |  | Direct mode only: refuse a write requiring capabilities the writer does not hold, so nobody can lock a row away from everyone including themselves. Off is for trusted-writer tables only. |
| `entity_field` | string (a column) | `"entity_id"` |  | Direct mode only: the entity column the subset guard's membership check reads. |

### DataCompositeField

Combines multiple source fields into one text field (for example `embedding_text`). The result stays in sync when the row is created or updated, including when search uses the combined text.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataCompositeField", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `target` | string (a column) | `"embedding_text"` |  | Name of the derived text field to create |
| `source_fields` | string (a column)[] |  | yes | Array of source field names to concatenate into the target field |
| `format` | "labeled" or "plain" | `"labeled"` |  | Output format: 'labeled' (field_name: value) or 'plain' (values only) |

### DataDenormalized

Copies fields from a referenced parent when the row is created or the reference changes, so the copied values are available on the current row.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataDenormalized", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field` | string (a column) |  | yes | FK field on this table that references the parent row (e.g. view_id) |
| `set_fields` | string (a column)[] |  | yes | Field names on this table to be populated from the parent (e.g. ["database_id"]) |
| `ref_field` | string (a column) |  | yes | Field on the parent table that is the FK target (e.g. id) |
| `ref_fields` | string (a column)[] |  | yes | Field names on the parent table to copy from (e.g. ["database_id"]) |
| `use_updates` | boolean | `true` |  | If true, changes to the foreign key also refresh the copied values |
| `update_defaults` | boolean | `true` |  | If true, allows the copied fields to be populated automatically when no values are supplied |
| `func_name` | string |  |  | Custom function name suffix (defaults to the FK field name) |
| `func_order` | integer | `0` |  | Controls the order of copies when multiple are configured; lower numbers run first |

### DataDirectOwner

Adds ownership column for direct user ownership. Enables AuthzDirectOwner authorization.

**In a blueprint:** in `tables[].nodes[]`, as `"DataDirectOwner"` or as `{ "$type": "DataDirectOwner", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field_name` | string (a column) | `"owner_id"` |  | Column name for owner ID |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |
| `include_user_fk` | boolean | `true` |  | If true, adds a foreign key constraint from owner_id to the users table |
| `create_index` | boolean | `true` |  | If true, creates a B-tree index on the owner column |

### DataEntityMembership

Adds entity reference for organization/group scoping. Enables AuthzEntityMembership, AuthzMembership, AuthzOrgHierarchy authorization.

**In a blueprint:** in `tables[].nodes[]`, as `"DataEntityMembership"` or as `{ "$type": "DataEntityMembership", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field_name` | string (a column) | `"entity_id"` |  | Column name for entity ID |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |
| `include_user_fk` | boolean | `true` |  | If true, adds a foreign key constraint from entity_id to the entity type's table: the users table, or the table of the type named by entity_type. A column that already has a foreign key keeps it. |
| `create_index` | boolean | `true` |  | If true, creates a B-tree index on the entity column |
| `entity_type` | string |  |  | Membership scope of a provisioned entity type (e.g. 'data_room') whose own table the entity column references. Omit for scopes whose entities are users (e.g. 'org'). |

### DataFileRef

Registers an existing upload, image, or attachment field as a managed file reference for the chosen storage scope and bucket. Declare the field in `fields[]` first; this node does not create it.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataFileRef", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field` | string (a column) |  | yes | The upload, image or attachment column to register |
| `storage` | object |  |  | The storage module the file lives in, selected by its scope and/or key; every key given must match exactly one module. When omitted, the table's scope column decides, and a table with no scope column uses the app's storage. |
| `bucket` | string |  |  | Key of the bucket an upload resolves to. Set this or bucket_tags, not both. |
| `bucket_tags` | string[] |  |  | Tags of the bucket an upload resolves to. Set this or bucket, not both. |
| `is_public` | boolean |  |  | With no bucket named, picks the default public (true) or private (false) bucket; with a bucket named, asserts that bucket is public or private. Omitted, the bucket alone decides. |
| `enforce_fk` | boolean | `false` |  | Strict mode: a real foreign key beside the column. Not implemented yet, so the backend refuses true. |

### DataForceCurrentUser

On creation, the field always records the authenticated human user, regardless of the value supplied by the caller.

**In a blueprint:** in `tables[].nodes[]`, as `"DataForceCurrentUser"` or as `{ "$type": "DataForceCurrentUser", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"actor_id"` |  | Field that records the authenticated human user |

### DataGenerated

Creates a native PostgreSQL GENERATED ALWAYS AS (expr) column (STORED or VIRTUAL) from a source field expression, preset, or raw AST. The column is read-only for clients and computed automatically by PostgreSQL.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataGenerated", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `target` | string (a column) |  | yes | Name of the generated column to create |
| `type` | object | `{"name":"text"}` |  | FieldType for the generated column (default: text) |
| `kind` | "expression" or "concat" or "slug" or "object_name" or "hash" | `"expression"` |  | Preset for building the generation expression |
| `generation_type` | "stored" or "virtual" | `"stored"` |  | Whether the column is STORED (persisted on write) or VIRTUAL (computed on read, PostgreSQL 18+) |
| `source_field` | string (a column) |  |  | Single source field for expression/slug/object_name presets |
| `source_fields` | string (a column)[] |  |  | Array of source field names for concat/hash presets |
| `expression` | object |  |  | Raw FieldGeneration DSL or AST (used when kind is expression) |
| `separator` | string | `" "` |  | Separator used by concat preset |
| `format` | "labeled" or "plain" | `"plain"` |  | Output format for concat preset: 'labeled' (field_name: value) or 'plain' (values only) |
| `prefix` | string |  |  | Optional prefix for object_name preset |
| `suffix` | string |  |  | Optional suffix for object_name preset |
| `algorithm` | string | `"sha256"` |  | Hash algorithm for hash preset (e.g. sha256, md5) |
| `is_required` | boolean | `false` |  | Whether the generated column is NOT NULL |

### DataHistory

Records a version for each create, update, and delete (a deletion records a tombstone). The source table's read policies also govern history access. You can exclude fields and configure retention. The history API exposes version queries and restore operations.

**In a blueprint:** in `tables[].nodes[]`, as `"DataHistory"` or as `{ "$type": "DataHistory", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `table_suffix` | string | `"_history"` |  | Suffix for the history table name |
| `recorded_at_field` | string (a column) | `"recorded_at"` |  | Column name for the version timestamp (also the partition key when partitioned) |
| `operation_field` | string (a column) | `"history_op"` |  | Column name recording the operation ('INSERT' \| 'UPDATE' \| 'DELETE') |
| `exclude_fields` | string (a column)[] | `[]` |  | Source columns to omit from the history table (e.g. large jsonb or vector columns). Excluded columns are never created on the history table or written to it. |
| `copy_mutation_policies` | boolean | `false` |  | Whether to also clone INSERT/UPDATE/DELETE policies (not just SELECT). Default false — the history table is read-only through GraphQL. |
| `partitioned` | boolean | `false` |  | When true, range-partition the history table by recorded_at via pg_partman so old partitions can be dropped per the retention window. |
| `partition_interval` | string | `"1 month"` |  | pg_partman partition interval (when partitioned) |
| `retention` | string | `"12 months"` |  | pg_partman retention window; partitions older than this are dropped by run_maintenance (when partitioned). Empty keeps forever. |
| `premake` | integer | `2` |  | Number of future partitions pg_partman pre-creates |

### DataI18n

Creates a companion _translations table with lang_code + translatable fields. Copies SELECT policies and column-ref fields from the base table. Adds @i18n smart comment so the Graphile i18n plugin discovers it. Requires i18n_module to be provisioned for the database.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataI18n", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `fields` | string (a column)[] |  | yes | Field names on the base table to make translatable. Each field is duplicated on the translation table with the same type. |
| `table_suffix` | string | `"_translations"` |  | Suffix for the translation table name |
| `lang_code_type` | "citext" or "text" | `"citext"` |  | Type for the lang_code column |
| `copy_mutation_policies` | boolean | `true` |  | Whether to also copy INSERT/UPDATE/DELETE policies (not just SELECT). Default true — translations should be editable by the same users who can edit the base row. |
| `search` | object |  |  | SearchFullText configuration for the translations table. When provided, creates a tsvector column on the translations table with lang_column=lang_code for dynamic per-row language stemming. |

### DataId

Adds a UUID primary key column with auto-generation default (uuidv7). This is the standard primary key pattern for all tables.

**In a blueprint:** in `tables[].nodes[]`, as `"DataId"` or as `{ "$type": "DataId", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"id"` |  | Column name for the primary key |

### DataIdentity

Creates a native PostgreSQL identity column (GENERATED ALWAYS / BY DEFAULT AS IDENTITY) backed by an implicit sequence. The database assigns values automatically; ALWAYS identity columns are not writable by clients.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataIdentity", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `target` | string (a column) |  | yes | Name of the identity column to create |
| `type` | object | `{"name":"bigint"}` |  | FieldType for the identity column (default: bigint) |
| `generation` | "always" or "by_default" | `"by_default"` |  | 'always' for GENERATED ALWAYS AS IDENTITY, 'by_default' for GENERATED BY DEFAULT AS IDENTITY |
| `sequence` | object |  |  | Optional sequence tuning for the backing identity sequence |
| `is_required` | boolean | `false` |  | Whether the identity column is NOT NULL (identity columns are implicitly NOT NULL) |

### DataImmutableFields

Rejects updates that change any of the specified fields after row creation. Use `FieldImmutable` for a single field.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataImmutableFields", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `fields` | string (a column)[] |  | yes | Field names that cannot be modified after INSERT (e.g. ["key", "bucket_id", "owner_id"]) |

### DataInflection

Applies the selected inflection (snake case, camel case, slug, plural, singular, and others) to a named field when a row is created or updated.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataInflection", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) |  | yes | Name of the field to transform |
| `ops` | "plural" or "singular" or "camel" or "pascal" or "dashed" or "slugify" or "underscore" or "lower" or "upper"[] |  | yes | Inflection operations to apply in order |

### DataInheritFromParent

Copies named fields from a parent on creation or when the parent reference changes. The write fails if the caller cannot read the parent.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataInheritFromParent", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `parent_fk_field` | string (a column) |  | yes | Name of the FK field on this table that references the parent (e.g. bucket_id) |
| `fields` | string (a column)[] |  | yes | Field names to copy from the parent row (e.g. ["owner_id", "is_public"]) |
| `parent_table` | string |  |  | Parent table name (optional fallback if FK not yet registered in metaschema) |
| `parent_schema` | string |  |  | Parent table schema (optional, defaults to same schema as child table) |

### DataJsonb

Adds a JSONB column with optional GIN index for containment queries (@>, ?, ?|, ?&). Standard pattern for semi-structured metadata.

**In a blueprint:** in `tables[].nodes[]`, as `"DataJsonb"` or as `{ "$type": "DataJsonb", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"metadata"` |  | Column name for the JSONB field |
| `default_value` | object | `{"value":{},"cast":{"name":"jsonb"}}` |  | Default value as a FieldDefault object |
| `is_required` | boolean | `false` |  | Whether the column has a NOT NULL constraint |
| `create_index` | boolean | `true` |  | Whether to create a GIN index |

### DataLock

Adds a boolean lock column and guards mutations while a row is locked, so infrastructure rows other things depend on (a bucket a function needs, a route, a resource) are not deleted or edited by accident. Two enforcement modes: step_up requires recent strong verification (via GuardStepUp / require_step_up) for the guarded verbs, while block refuses them outright until the row is unlocked. Clearing the lock is itself step-up guarded, so unlocking is a deliberate, re-authenticated step rather than a silent prelude to deletion.

**In a blueprint:** in `tables[].nodes[]`, as `"DataLock"` or as `{ "$type": "DataLock", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `lock_field` | string (a column) | `"locked"` |  | Boolean column holding the lock state |
| `events` | "UPDATE" or "DELETE"[] | `["DELETE"]` |  | Which DML events are guarded while the row is locked. INSERT is not lockable — a row cannot be locked before it exists. |
| `enforcement` | "step_up" or "block" | `"step_up"` |  | How a guarded verb is stopped while locked. step_up requires recent strong verification (needs a provisioned user_auth_module); block refuses the verb outright with ROW_LOCKED until unlocked. |
| `step_up_type` | string | `"fresh_auth"` |  | The attribute a recent proof must carry, for the guarded verbs in step_up mode and for clearing the lock. An attribute is a row of step_up_attributes in the target database, as for GuardStepUp. |
| `guard_unlock` | boolean | `true` |  | Require step-up to change the lock column itself, so a locked row cannot be quietly unlocked and then deleted. Redundant (and therefore skipped) in step_up mode when UPDATE is already guarded. |
| `protect_fields` | string (a column)[] | `[]` |  | For a guarded UPDATE, restrict the guard to changes touching these columns. Empty guards the whole row. |
| `default_locked` | boolean | `false` |  | Initial value of the lock column for new rows |
| `min_age` | string | `""` |  | Optional interval (e.g. "24 hours"); in step_up mode the guard only fires for rows older than this, so freshly created rows stay easy to clean up. Empty guards rows of any age. |

### DataMemberOwner

Adds owner_id and entity_id columns with a compound AuthzMemberOwner policy. The current user must own the row and be a member of the entity it belongs to. Use for private data within an entity scope — e.g., personal chat threads that belong to the company but only the author can see.

**In a blueprint:** in `tables[].nodes[]`, as `"DataMemberOwner"` or as `{ "$type": "DataMemberOwner", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field_name` | string (a column) | `"owner_id"` |  | Column name for the owner reference |
| `entity_field_name` | string (a column) | `"entity_id"` |  | Column name for the entity reference |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |
| `include_user_fk` | boolean | `true` |  | If true, adds foreign key constraints from owner_id and entity_id to the users table |
| `create_index` | boolean | `true` |  | If true, creates B-tree indexes on the owner and entity columns |
| `entity_type` | string |  |  | Membership scope (e.g. 'org', 'room'). Resolved to a membership type via the database's membership_types_module. This is the authoring form — use it instead of membership_type. |
| `membership_type` | integer |  |  | Membership type resolved from the scope. Internal: prefer entity_type. Cannot be combined with entity_type. |

### DataOwnedFields

Lets only the owner change the specified fields on a shared row. An attempt by a non-owner returns `OWNED_PROPS`.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "DataOwnedFields", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `role_key_field_name` | string (a column) |  | yes | Name of the field identifying the owner (e.g. sender_id) |
| `protected_field_names` | string (a column)[] |  | yes | Names of fields only this owner can modify |

### DataOwnershipInEntity

Combines direct ownership with entity scoping. Adds both owner_id and entity_id columns. Enables AuthzDirectOwner, AuthzEntityMembership, and AuthzOrgHierarchy authorization. Particularly useful for OrgHierarchy where a user owns a row (owner_id) within an entity (entity_id), and managers above can see subordinate-owned records.

**In a blueprint:** in `tables[].nodes[]`, as `"DataOwnershipInEntity"` or as `{ "$type": "DataOwnershipInEntity", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field_name` | string (a column) | `"owner_id"` |  | Column name for the owner reference |
| `entity_field_name` | string (a column) | `"entity_id"` |  | Column name for the entity reference |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |
| `include_user_fk` | boolean | `true` |  | If true, adds foreign key constraints from owner_id and entity_id to the users table |
| `create_index` | boolean | `true` |  | If true, creates B-tree indexes on the owner and entity columns |

### DataPeoplestamps

Adds human actor tracking for creates/updates: created_by/updated_by record the human user (jwt_public.current_user_id()).

**In a blueprint:** in `tables[].nodes[]`, as `"DataPeoplestamps"` or as `{ "$type": "DataPeoplestamps", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `created_by_field` | string (a column) | `"created_by"` |  | Column name for the creating user reference |
| `updated_by_field` | string (a column) | `"updated_by"` |  | Column name for the last-updating user reference |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |
| `include_user_fk` | boolean | `false` |  | If true, adds foreign key constraints from created_by and updated_by to the users table |
| `create_index` | boolean | `true` |  | If true, creates B-tree indexes on the peoplestamp columns |

### DataPrincipalstamps

Adds acting-principal tracking for creates/updates: created_by_principal/updated_by_principal record the acting principal — agent, API key, service identity, or the user itself (jwt_public.current_principal_id()).

**In a blueprint:** in `tables[].nodes[]`, as `"DataPrincipalstamps"` or as `{ "$type": "DataPrincipalstamps", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `created_by_principal_field` | string (a column) | `"created_by_principal"` |  | Column name for the creating principal reference (agent, API key, or user) |
| `updated_by_principal_field` | string (a column) | `"updated_by_principal"` |  | Column name for the last-updating principal reference (agent, API key, or user) |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |
| `create_index` | boolean | `true` |  | If true, creates B-tree indexes on the principalstamp columns |

### DataPublishable

Adds publish state columns (is_published, published_at) for content visibility. Enables AuthzPublishable and AuthzTemporal authorization.

**In a blueprint:** in `tables[].nodes[]`, as `"DataPublishable"` or as `{ "$type": "DataPublishable", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `is_published_field_name` | string (a column) | `"is_published"` |  | Column name for the published boolean flag |
| `published_at_field_name` | string (a column) | `"published_at"` |  | Column name for the publish timestamp |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |

### DataRealtime

Enables GraphQL subscriptions for the selected row changes. Subscription access follows the source table's read permissions.

**In a blueprint:** in `tables[].nodes[]`, as `"DataRealtime"` or as `{ "$type": "DataRealtime", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `operations` | "INSERT" or "UPDATE" or "DELETE"[] | `["INSERT","UPDATE","DELETE"]` |  | Which row changes to publish to subscribers |
| `subscriber_table_name` | string |  |  | Custom name for the subscriber table (defaults to {source_table}_subscriber) |
| `ephemeral` | boolean | `false` |  | When true, delivery is best-effort with no replay. Use for high-frequency signals such as cursor positions and live indicators. Subscription authorization still applies. |

### DataSlug

Keeps the named field in URL-friendly slug form when rows are created or updated.

**In a blueprint:** in `tables[].nodes[]`, as `"DataSlug"` or as `{ "$type": "DataSlug", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"slug"` |  | Name of the field to slugify |
| `source_field_name` | string (a column) |  |  | Optional source field name (defaults to field_name) |

### DataSoftDelete

Adds soft delete support with deleted_at and is_deleted columns.

**In a blueprint:** in `tables[].nodes[]`, as `"DataSoftDelete"` or as `{ "$type": "DataSoftDelete", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `deleted_at_field` | string (a column) | `"deleted_at"` |  | Column name for the soft-delete timestamp |
| `is_deleted_field` | string (a column) | `"is_deleted"` |  | Column name for the soft-delete boolean flag |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |

### DataStatusField

Adds a status column with B-tree index for efficient equality filtering and sorting. Optionally constrains values via CHECK constraint when allowed_values is provided.

**In a blueprint:** in `tables[].nodes[]`, as `"DataStatusField"` or as `{ "$type": "DataStatusField", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"status"` |  | Column name for the status field |
| `type` | object | `{"name":"text"}` |  | Column type as a FieldType object |
| `default_value` | object |  |  | Default value as a FieldDefault object (e.g., { value: "active" }) |
| `is_required` | boolean | `true` |  | Whether the column has a NOT NULL constraint |
| `allowed_values` | string[] |  |  | If provided, creates a CHECK constraint restricting the column to these values |

### DataTags

Adds a citext[] tags column with GIN index for efficient array containment queries (@>, &&). Standard tagging pattern for categorization and filtering.

**In a blueprint:** in `tables[].nodes[]`, as `"DataTags"` or as `{ "$type": "DataTags", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"tags"` |  | Column name for the tags array |
| `default_value` | object | `{"value":[],"cast":{"name":"citext","array_dimensions":1}}` |  | Default value as a FieldDefault object |
| `is_required` | boolean | `false` |  | Whether the column has a NOT NULL constraint |

### DataTimestamps

Adds automatic timestamp tracking with created_at and updated_at columns.

**In a blueprint:** in `tables[].nodes[]`, as `"DataTimestamps"` or as `{ "$type": "DataTimestamps", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `created_at_field` | string (a column) | `"created_at"` |  | Column name for the creation timestamp |
| `updated_at_field` | string (a column) | `"updated_at"` |  | Column name for the last-updated timestamp |
| `include_id` | boolean | `true` |  | If true, also adds a UUID primary key column with auto-generation |

### TableOrganizationSettings

Creates an organization settings table with standard business fields (legal_name, address fields). Uses AuthzEntityMembership for access control.

**In a blueprint:** in `tables[].nodes[]`, as `"TableOrganizationSettings"` or as `{ "$type": "TableOrganizationSettings", "data": { … } }`.

**Parameters**

No parameters.

### TableUserProfiles

Creates a user profiles table with standard profile fields (profile_picture, bio, first_name, last_name, tags, desired). Uses AuthzDirectOwner for edit access and AuthzAllowAll for select.

**In a blueprint:** in `tables[].nodes[]`, as `"TableUserProfiles"` or as `{ "$type": "TableUserProfiles", "data": { … } }`.

**Parameters**

No parameters.

### TableUserSettings

Creates a user settings table for user-specific configuration. Uses AuthzDirectOwner for access control.

**In a blueprint:** in `tables[].nodes[]`, as `"TableUserSettings"` or as `{ "$type": "TableUserSettings", "data": { … } }`.

**Parameters**

No parameters.

## Check nodes

### CheckGreaterThan

Requires a value to be greater than a configured threshold or another column’s value.

**In a blueprint:**

- in `tables[].nodes[]`, as `"CheckGreaterThan"` or as `{ "$type": "CheckGreaterThan", "data": { … } }`.
- in `tables[].check_constraints[]`, as `{ "$type": "CheckGreaterThan", … }`. Required: `name` and `data`.
- in `check_constraints[]`, as `{ "$type": "CheckGreaterThan", … }`. Required: `name`, `data` and `table_name`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `column` | string (a column) |  |  | Single column to compare against value (mutually exclusive with columns) |
| `value` | number | `0` |  | Threshold value for single-column comparison (column > value) |
| `columns` | string (a column)[] |  |  | Two columns for cross-column comparison (columns[0] > columns[1]) |

### CheckLessThan

Requires a value to be less than a configured threshold or another column’s value.

**In a blueprint:**

- in `tables[].nodes[]`, as `"CheckLessThan"` or as `{ "$type": "CheckLessThan", "data": { … } }`.
- in `tables[].check_constraints[]`, as `{ "$type": "CheckLessThan", … }`. Required: `name` and `data`.
- in `check_constraints[]`, as `{ "$type": "CheckLessThan", … }`. Required: `name`, `data` and `table_name`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `column` | string (a column) |  |  | Single column to compare against value (mutually exclusive with columns) |
| `value` | number |  |  | Threshold value for single-column comparison (column < value) |
| `columns` | string (a column)[] |  |  | Two columns for cross-column comparison (columns[0] < columns[1]) |

### CheckNotEqual

Requires the values of two columns to differ. Useful for preventing self-referencing rows.

**In a blueprint:**

- in `tables[].nodes[]`, as `{ "$type": "CheckNotEqual", "data": { … } }`. `data` is required.
- in `tables[].check_constraints[]`, as `{ "$type": "CheckNotEqual", … }`. Required: `name` and `data`.
- in `check_constraints[]`, as `{ "$type": "CheckNotEqual", … }`. Required: `name`, `data` and `table_name`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `columns` | string (a column)[] |  | yes | Two columns that must not be equal |

### CheckOneOf

Requires the value to be one of the configured choices, such as `free`, `paid`, or `custom`.

**In a blueprint:**

- in `tables[].nodes[]`, as `{ "$type": "CheckOneOf", "data": { … } }`. `data` is required.
- in `tables[].check_constraints[]`, as `{ "$type": "CheckOneOf", … }`. Required: `name` and `data`.
- in `check_constraints[]`, as `{ "$type": "CheckOneOf", … }`. Required: `name`, `data` and `table_name`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `column` | string (a column) |  | yes | Column to validate against the allowed values |
| `values` | string[] |  | yes | Array of allowed values for the column |

### CheckOwnedRelation

Restricts references to targets in the same ownership scope and, optionally, to targets that meet configured conditions. Select `catalog` (default) for catalog-backed ownership or `direct` to check the referenced row.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "CheckOwnedRelation", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `proof_mode` | "catalog" or "direct" | `"catalog"` |  | How pointer admissibility is proven: "catalog" (default) resolves through a registered link table; "direct" queries the target table directly with optional scope-key equality and target_conditions |
| `link_schema_name` | string |  |  | Schema holding the link tables the ownership is proven through (required in catalog mode) |
| `owner_scope` | string |  |  | Scope that owns the referencing rows; matched against the link row's owner_scope in catalog mode (e.g. database, platform) |
| `owner_key_field_name` | string (a column) |  |  | Column on the referencing table carrying its scope key, matched against the link row's owner_key (catalog mode) or target_scope_field_name (direct mode). NULL for a global scope |
| `allow_system` | boolean | `false` |  | Direct mode only: when true, the guard allows platform system operations |
| `pointers` | object[] |  | yes | Typed pointer columns to guard, each resolved through its link table (catalog mode) or target table (direct mode) |
| `arity` | "exactly_one" or "all" or "any" | `"exactly_one"` |  | How many pointers a row must set: exactly_one for a polymorphic target (route → api OR site OR bucket), all for a junction/join row of a has-and-belongs-to-many relation (and for a mandatory belongs-to), any for optional pointers that are only checked when set |
| `required_error` | string | `"OWNED_RELATION_TARGET_REQUIRED"` |  | Error code raised when the arity rule over the pointers is violated |
| `denied_error` | string | `"OWNED_RELATION_TARGET_NOT_OWNED"` |  | Error code raised when the target is not owned by the referencing row owner or fails target_conditions |
| `trigger_function_schema` | string |  |  | Schema the guard trigger function is created in; defaults to the table schema |
| `trigger_function_name` | string |  |  | Optional name override |
| `trigger_name` | string |  |  | Optional name override |

## Search nodes

### SearchBm25

Creates a BM25 index on an existing text column using pg_textsearch. Enables statistical relevance ranking with configurable k1 and b parameters. The BM25 index is auto-detected by graphile-search.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "SearchBm25", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) |  | yes | Name of existing text column to index with BM25 |
| `text_config` | string | `"english"` |  | PostgreSQL text search configuration for BM25 |
| `k1` | number |  |  | BM25 k1 parameter: term frequency saturation (typical: 1.2-2.0) |
| `b` | number |  |  | BM25 b parameter: document length normalization (0=none, 1=full, typical: 0.75) |
| `search_score_weight` | number | `1` |  | Weight for this algorithm in composite searchScore |

### SearchFullText

Enables full-text search across the configured fields. Search reflects new and updated rows and supports per-field weights and languages.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "SearchFullText", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"search"` |  | Name of the tsvector column |
| `source_fields` | object[] |  | yes | Source columns that feed the tsvector. Each has a field name, weight (A-D), and language config. |
| `lang_column` | string (a column) |  |  | Column that selects the text search language for each row, instead of a static language. |
| `search_score_weight` | number | `1` |  | Weight for this algorithm in composite searchScore |

### SearchSpatial

Adds a PostGIS geometry or geography column with a spatial index (GiST or SP-GiST). Supports configurable geometry types (Point, Polygon, etc.), SRID, and dimensionality. The graphile-postgis plugin auto-detects geometry/geography columns by codec type for spatial filtering (ST_Contains, ST_DWithin, bbox operators).

**In a blueprint:** in `tables[].nodes[]`, as `"SearchSpatial"` or as `{ "$type": "SearchSpatial", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"geom"` |  | Name of the geometry/geography column |
| `geometry_type` | "Point" or "LineString" or "Polygon" or "MultiPoint" or "MultiLineString" or "MultiPolygon" or "GeometryCollection" or "Geometry" | `"Point"` |  | PostGIS geometry type constraint |
| `srid` | integer | `4326` |  | Spatial Reference System Identifier (e.g. 4326 for WGS84) |
| `dimension` | 2 or 3 or 4 | `2` |  | Coordinate dimension (2=XY, 3=XYZ, 4=XYZM) |
| `use_geography` | boolean | `false` |  | Use geography type instead of geometry (for geodetic calculations on the sphere) |
| `index_method` | "gist" or "spgist" | `"gist"` |  | Spatial index method |

### SearchSpatialAggregate

Keeps a parent row's aggregate geometry up to date as its child rows change. Use it to derive spatial boundaries from a collection of points or polygons.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "SearchSpatialAggregate", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"geom_aggregate"` |  | Name of the aggregate geometry column on the parent table |
| `source_table_id` | string |  | yes | UUID of the source (child) table containing individual geometries |
| `source_geom_field` | string (a column) | `"geom"` |  | Name of the geometry column on the source table |
| `source_fk_field` | string (a column) |  | yes | Name of the foreign key column on the source table pointing to the parent |
| `aggregate_function` | "union" or "collect" or "convex_hull" or "concave_hull" | `"union"` |  | PostGIS aggregation function: union (ST_Union, merges overlapping), collect (ST_Collect, groups without merging), convex_hull (smallest convex polygon), concave_hull (tighter boundary) |
| `geometry_type` | "Point" or "LineString" or "Polygon" or "MultiPoint" or "MultiLineString" or "MultiPolygon" or "GeometryCollection" or "Geometry" | `"MultiPolygon"` |  | Output geometry type constraint for the aggregate field |
| `srid` | integer | `4326` |  | Spatial Reference System Identifier (e.g. 4326 for WGS84) |
| `dimension` | 2 or 3 or 4 | `2` |  | Coordinate dimension (2=XY, 3=XYZ, 4=XYZM) |
| `use_geography` | boolean | `false` |  | Use geography type instead of geometry |
| `index_method` | "gist" or "spgist" | `"gist"` |  | Spatial index method for the aggregate field |

### SearchTrgm

Creates GIN trigram indexes (gin_trgm_ops) on specified text/citext fields for fuzzy LIKE/ILIKE/similarity search. Adds @trgmSearch smart tag for PostGraphile integration. Fields must already exist on the table.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "SearchTrgm", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `fields` | string (a column)[] |  | yes | Field names to create trigram indexes on (fields must already exist on the table) |

### SearchUnified

Composite node type that orchestrates multiple search modalities (full-text search, BM25, embeddings, trigram) on a single table. Configures per-table search score weights, normalization strategy, and recency boost via the @searchConfig smart tag.

**In a blueprint:** in `tables[].nodes[]`, as `"SearchUnified"` or as `{ "$type": "SearchUnified", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `full_text_search` | object |  |  | SearchFullText parameters. Omit to skip FTS setup. |
| `bm25` | object |  |  | SearchBm25 parameters. Omit to skip BM25 setup. |
| `embedding` | object |  |  | SearchVector parameters. Omit to skip embedding setup. |
| `embedding_text_field` | string (a column) | `"embedding_text"` |  | Name of the composite text field created for embedding input |
| `composite_format` | "labeled" or "plain" | `"labeled"` |  | Output format for the composite text field |
| `trgm_fields` | string (a column)[] |  |  | Field names to tag with @trgmSearch for fuzzy/typo-tolerant matching |
| `search_config` | object |  |  | Unified search score configuration written to @searchConfig smart tag |

### SearchVector

Enables vector similarity search with a choice of HNSW or IVFFlat index, configurable dimensions and distance metric, and optional automatic embedding generation. The embedding's update timestamp is read-only in GraphQL.

**In a blueprint:** in `tables[].nodes[]`, as `"SearchVector"` or as `{ "$type": "SearchVector", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"embedding"` |  | Name of the vector column |
| `dimensions` | integer | `768` |  | Vector dimensions (e.g. 384, 768, 1536, 3072) |
| `index_method` | "hnsw" or "ivfflat" | `"hnsw"` |  | Index type for similarity search |
| `metric` | "cosine" or "l2" or "ip" | `"cosine"` |  | Distance metric (cosine, l2, ip) |
| `index_options` | object | `{}` |  | Index-specific options. HNSW: {m, ef_construction}. IVFFlat: {lists}. |
| `source_fields` | string (a column)[] |  |  | Column names that feed the embedding. Changes to these fields mark the embedding stale. |
| `embedding_model` | string |  |  | Embedding model identifier (e.g. "nomic-embed-text", "text-embedding-3-small"). Included in the job payload so the worker knows which model to use. When null, the worker falls back to runtime config (llm_module / env vars). |
| `embedding_provider` | string |  |  | Embedding provider name (e.g. "ollama", "openai"). When null, the worker falls back to runtime config. |
| `enqueue_job` | boolean | `true` |  | Automatically queue embedding generation jobs |
| `job_task_name` | string | `"embedding:embed_record"` |  | Task identifier for the job queue. Must match a registered function definition when function_module is installed. |
| `chunks` | object |  |  | Chunking configuration for long-text embedding. Creates an embedding_chunks record that drives automatic text splitting and per-chunk embedding. Omit to skip chunking. |

## Process nodes

### ProcessArtifact

Produces one kind of machine-made artifact (card, description, OCR text, transcript, document text, table schema, summary, or a custom kind) for the files of a storage files table. Creates the derived <files>_artifacts table on first use (one row per file, kind, name and lang_code; policies and grants follow the files table), enqueues the registered task when a file reaches status = 'uploaded' (or when its card artifact turns ready with a matching family), and generates the lane-guarded writers the task calls back.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "ProcessArtifact", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `kind` | string |  | yes | Kind of artifact this lane produces. Platform kinds are card (what the file is; written for every file), description, ocr, transcript, text, table_schema and summary; any other lowercase identifier is a tenant-defined kind. |
| `task_identifier` | string |  | yes | Task identifier of the function that produces the artifact (namespace:name). Must resolve through the function registry for this database at provisioning time. |
| `model` | string |  |  | Model identifier the task should use. When omitted the task falls back to the tenant's config, then the platform's; with none the job fails. |
| `provider` | string |  |  | Model provider name. When omitted the task falls back to runtime config. |
| `mime_patterns` | string[] |  |  | Optional MIME type LIKE patterns to match. Multiple patterns are OR'd together. When omitted every uploaded file is processed. |
| `families` | "text" or "code" or "document" or "office" or "image" or "audio" or "video" or "tabular" or "archive" or "unknown"[] |  |  | Content families this lane processes, as the file's card artifact reports them (data.family). When given, the lane fires when the card turns ready with one of these families instead of when the file is uploaded, so it needs a card lane on the same files table. Not combined with mime_patterns. |
| `trigger_conditions` | any |  |  | Additional conditions that must hold before a matching file is processed. |
| `entity_field` | string (a column) |  |  | Column on the files table that holds (or references) the entity_id for billing scope. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. |
| `queue_name` | string | `"process_artifact"` |  | Job queue name for the task |
| `max_attempts` | integer | `5` |  | Maximum number of retry attempts |
| `priority` | integer | `0` |  | Job priority (lower = higher priority) |

### ProcessChunks

Creates a chunked-embedding child table for any parent table. Provisions the chunks table with content, chunk_index, embedding vector, metadata, HNSW index, inherited RLS, and optional job trigger for automatic text splitting. Composed internally by ProcessFileEmbedding (enabled by default in extract mode) but can also be used standalone.

**In a blueprint:** in `tables[].nodes[]`, as `"ProcessChunks"` or as `{ "$type": "ProcessChunks", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `content_field_name` | string (a column) | `"content"` |  | Name of the text content column in the chunks table |
| `source_fields` | string (a column)[] |  |  | Parent columns the chunks are cut from. When set, the enqueue triggers fire only once one of them is populated (INSERT) or changed (UPDATE), and the worker chunks exactly those columns. Omit to chunk every readable content column on every write. |
| `chunk_size` | integer | `1000` |  | Maximum number of characters per chunk |
| `chunk_overlap` | integer | `200` |  | Number of overlapping characters between consecutive chunks |
| `chunk_strategy` | "fixed" or "sentence" or "paragraph" or "semantic" | `"paragraph"` |  | Strategy for splitting text into chunks |
| `dimensions` | integer | `768` |  | Vector dimensions for per-chunk embeddings |
| `metric` | "cosine" or "l2" or "ip" | `"cosine"` |  | Distance metric for the HNSW index on chunk embeddings |
| `embedding_model` | string |  |  | Embedding model identifier for per-chunk embeddings. When null, the worker falls back to runtime config (llm_module / env vars). |
| `embedding_provider` | string |  |  | Embedding provider name (e.g. "ollama", "openai"). When null, the worker falls back to runtime config. |
| `chunks_table_name` | string |  |  | Override the chunks table name. Defaults to {parent_table}_chunks. |
| `metadata_fields` | string[] |  |  | Field names from the parent table to copy into chunk metadata |
| `search_indexes` | "fulltext" or "bm25" or "trigram"[] |  |  | Text search indexes to create on the chunks content column. Omit to mirror the parent table's text search indexes. Set explicitly to override (e.g. ["fulltext", "bm25"]). |
| `entity_field` | string (a column) |  |  | Column on the parent table that holds (or references) the entity_id for billing scope. Forwarded to the chunking job trigger. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Forwarded to the chunking job trigger. |
| `enqueue_chunking_job` | boolean | `true` |  | Whether to create a job trigger that auto-enqueues chunking on parent INSERT/UPDATE |
| `chunking_task_name` | string | `"embedding:chunk_record"` |  | Task identifier for the chunking job queue |

### ProcessCustom

Enqueues a tenant-registered task when a file on a storage files table reaches status = 'uploaded' and generates the result writer the task calls back over the function lane. The task must already be registered for the database (register_function with scope database); the node is refused otherwise.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "ProcessCustom", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `task_identifier` | string |  | yes | Task identifier of the tenant-registered function (namespace:name). Must resolve through the function registry for this database at provisioning time. |
| `result_field` | string (a column) |  |  | Optional jsonb field on the files table that receives the result the task hands to the generated writer. When omitted the writer only records the uploaded → processed transition. |
| `mime_patterns` | string[] |  |  | Optional MIME type LIKE patterns to match. Multiple patterns are OR'd together. When omitted every uploaded file is processed. |
| `trigger_conditions` | any |  |  | Additional conditions that must hold before a matching file is processed. |
| `entity_field` | string (a column) |  |  | Column on the files table that holds (or references) the entity_id for billing scope. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. |
| `queue_name` | string | `"process_custom"` |  | Job queue name for the task |
| `max_attempts` | integer | `5` |  | Maximum number of retry attempts |
| `priority` | integer | `0` |  | Job priority (lower = higher priority) |

### ProcessExtraction

Creates extraction output fields and a job trigger for file text extraction. On a storage files table it fires when the file reaches status = 'uploaded'; on a business table with a file column it fires on INSERT and on an UPDATE that changes the file; events, when given, replace that default. The external worker extracts text/metadata from the file (PDF, DOCX, HTML, etc.) and writes the result back to the configured output fields. Typically used upstream of ProcessFileEmbedding or ProcessChunks.

**In a blueprint:** in `tables[].nodes[]`, as `"ProcessExtraction"` or as `{ "$type": "ProcessExtraction", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `text_field` | string (a column) | `"extracted_text"` |  | Field to store extracted text/markdown |
| `metadata_field` | string (a column) | `"extracted_metadata"` |  | JSONB field for extraction metadata (page count, language, etc.) |
| `extraction_model` | string |  |  | Extraction model identifier (e.g. a vision model for OCR, an LLM for structured extraction). Included in the job payload so the worker knows which model to use. When null, the worker falls back to runtime config. |
| `extraction_provider` | string |  |  | Extraction provider name (e.g. "ollama", "openai"). When null, the worker falls back to runtime config. |
| `mime_patterns` | string[] | `["application/pdf","text/%"]` |  | MIME type LIKE patterns to match. Multiple patterns are OR'd together. Examples: ['application/pdf', 'text/%'], ['application/vnd.openxmlformats%']. |
| `routes` | object[] |  |  | MIME types sent to another extraction function. A file runs the first route whose mime_patterns match it; the node's own mime_patterns and task_identifier take only the files no route matched, so one file never runs two functions. Every route writes the node's text_field and metadata_field, and shares its file_field, events, trigger_conditions and billing scope. A task is named once across the node and its routes (PROCESS_EXTRACTION_DUPLICATE_ROUTE_TASK). Example: [{"mime_patterns": ["application/vnd.openxmlformats-officedocument.%"], "task_identifier": "office:extract_text"}]. |
| `task_identifier` | string | `"document:extract_file_text"` |  | Job task identifier for the extraction worker |
| `events` | "INSERT" or "UPDATE"[] | `["INSERT"]` |  | Trigger events that fire the job on a business table. Ignored on a storage files table, where the trigger is always the status transition to uploaded (INSERT is rejected there: the row is still requested). |
| `file_field` | string (a column) |  |  | Name of an upload/image domain column holding the file reference. When set, no separate key, MIME type, or bucket fields are required, and MIME patterns match the file's MIME type. The column may be an array (image[]/upload[]): the lane then runs once per element whose key is new to the array, and text_field (created as jsonb) and metadata_field hold one entry per element, as jsonb objects keyed by the element's object key. |
| `payload_custom` | object |  |  | Custom payload key-to-source mapping for the job trigger. A source is either a column name or a read into a jsonb column ({"field": "upload", "path": ["key"]}). Defaults to the four file columns, or to the file_field document when file_field is set. |
| `trigger_conditions` | any |  |  | Additional conditions that must hold before a matching file is processed. |
| `entity_field` | string (a column) |  |  | Column on the table that holds (or references) the entity_id for billing scope. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. |
| `queue_name` | string | `"extraction"` |  | Job queue name for extraction tasks |
| `max_attempts` | integer | `5` |  | Maximum number of retry attempts |
| `priority` | integer | `0` |  | Job priority (lower = higher priority) |

### ProcessFileEmbedding

Generates embeddings for files matching the configured MIME patterns. By default, each file gets one vector. With extraction configured, the node extracts text and embeds individual chunks by default. Managed storage files are eligible when they reach `uploaded`; for other tables with a file field, the default is on creation or when that field changes, unless `events` is set. You can configure multiple instances for different MIME patterns, fields, and strategies.

**In a blueprint:** in `tables[].nodes[]`, as `"ProcessFileEmbedding"` or as `{ "$type": "ProcessFileEmbedding", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"embedding"` |  | Name of the vector embedding column |
| `dimensions` | integer | `768` |  | Vector dimensions (e.g. 512 for CLIP, 768 for nomic, 1536 for ada-002) |
| `index_method` | "hnsw" or "ivfflat" | `"hnsw"` |  | Index type for similarity search |
| `metric` | "cosine" or "l2" or "ip" | `"cosine"` |  | Distance metric |
| `index_options` | object | `{}` |  | Index-specific options. HNSW: {m, ef_construction}. IVFFlat: {lists}. |
| `embedding_model` | string |  |  | Embedding model identifier (e.g. "nomic-embed-text", "text-embedding-3-small", "clip-vit-base-patch32"). Included in the job payload so the worker knows which model to use. When null, the worker falls back to runtime config (llm_module / env vars). |
| `embedding_provider` | string |  |  | Embedding provider name (e.g. "ollama", "openai"). When null, the worker falls back to runtime config. |
| `mime_patterns` | string[] |  |  | MIME type LIKE patterns to match. Multiple patterns are OR'd together. Examples: ['image/%'], ['application/pdf', 'text/%'], ['audio/%']. Defaults to ['image/%'] in direct mode and to ['application/pdf', 'text/%'] in extract mode. |
| `task_identifier` | string |  |  | Job task identifier for the worker. In direct mode this is the embedding worker (default embedding:process_file_embedding); in extract mode this is the extraction worker (default document:extract_file_text). |
| `events` | "INSERT" or "UPDATE"[] | `["INSERT"]` |  | Trigger events that fire the job on a business table. Ignored on a storage files table, where the trigger is always the status transition to uploaded (INSERT is rejected there: the row is still requested). |
| `file_field` | string (a column) |  |  | Name of an upload/image domain column holding the file reference. When set, no separate key, MIME type, or bucket fields are required, and MIME patterns match the file's MIME type. An array column (image[]/upload[]) is refused (PROCESS_FILE_EMBEDDING_ARRAY_FILE_FIELD_UNSUPPORTED): one vector column cannot hold a vector per element. |
| `payload_custom` | object |  |  | Custom payload key-to-source mapping for the job trigger. A source is either a column name or a read into a jsonb column ({"field": "upload", "path": ["key"]}). Defaults to the four file columns, or to the file_field document when file_field is set. |
| `trigger_conditions` | any |  |  | Additional conditions that must hold before a matching file is processed. |
| `source_bucket` | object |  |  | Typed bucket reference ({"$ref":"bucket","tags":[...],"type":...}) for the bucket the source files live in, when it is not the record's own bucket_id (which payload_custom already carries). Stamped into the trigger payload at attach time and resolved to coordinates at dispatch. |
| `variants_bucket` | object |  |  | Typed bucket reference for where derived outputs (thumbnails, resized variants, extracted assets) are written. Stamped into the trigger payload at attach time and resolved to coordinates at dispatch, so the function never selects a bucket. |
| `entity_field` | string (a column) |  |  | Column on the table that holds (or references) the entity_id for billing scope. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. |
| `extraction` | object |  |  | Configure text extraction before embedding. Omit for one vector per file without text extraction. |
| `include_chunks` | boolean |  |  | Whether to create a chunks table via ProcessChunks. Defaults to true when extraction is provided, false in direct mode. Set explicitly to override. |
| `chunks` | object | `{}` |  | Chunking configuration passed through to ProcessChunks. When include_chunks is true (or defaults to true in extract mode), these params configure the chunks table, embedding dimensions, strategy, etc. |

### ProcessImageEmbedding

Image-specific preset of ProcessFileEmbedding. Delegates to ProcessFileEmbedding with image-oriented defaults: dimensions=512 (CLIP), mime_patterns=['image/%'], task_identifier='embedding:process_file_embedding', direct mode only: there is no image extraction (OCR) worker, so extraction is refused. Every other parameter is forwarded through.

**In a blueprint:** in `tables[].nodes[]`, as `"ProcessImageEmbedding"` or as `{ "$type": "ProcessImageEmbedding", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) | `"embedding"` |  | Name of the vector embedding column |
| `dimensions` | integer | `512` |  | Vector dimensions (default 512 for CLIP-style image embeddings) |
| `index_method` | "hnsw" or "ivfflat" | `"hnsw"` |  | Index type for similarity search |
| `metric` | "cosine" or "l2" or "ip" | `"cosine"` |  | Distance metric |
| `index_options` | object | `{}` |  | Index-specific options. HNSW: {m, ef_construction}. IVFFlat: {lists}. |
| `embedding_model` | string |  |  | Embedding model identifier (e.g. "clip-vit-base-patch32"). Included in the job payload so the worker knows which model to use. When null, the worker falls back to runtime config (llm_module / env vars). |
| `embedding_provider` | string |  |  | Embedding provider name (e.g. "ollama", "openai"). When null, the worker falls back to runtime config. |
| `mime_patterns` | string[] | `["image/%"]` |  | MIME type LIKE patterns to match. Multiple patterns are OR'd together. |
| `task_identifier` | string | `"embedding:process_file_embedding"` |  | Job task identifier for the image embedding worker. The payload is the file row (file_id, key, mime_type, bucket_id), so the task must be a record worker that reads the object itself — not embedding:process_image_embedding, which embeds an image_url it is handed. |
| `events` | "INSERT" or "UPDATE"[] | `["INSERT"]` |  | Trigger events that fire the job |
| `file_field` | string (a column) |  |  | Name of an upload/image domain column holding the file reference. When set, no separate key, MIME type, or bucket fields are required, and MIME patterns match the file's MIME type. An array column (image[]/upload[]) is refused (PROCESS_IMAGE_EMBEDDING_ARRAY_FILE_FIELD_UNSUPPORTED): one vector column cannot hold a vector per element. |
| `payload_custom` | object |  |  | Custom payload key-to-source mapping for the job trigger. A source is either a column name or a read into a jsonb column ({"field": "upload", "path": ["key"]}). Defaults to the four file columns, or to the file_field document when file_field is set. |
| `trigger_conditions` | any |  |  | Additional conditions that must hold before a matching file is processed. |
| `entity_field` | string (a column) |  |  | Column on the table that holds (or references) the entity_id for billing scope. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. |

### ProcessImageVersions

Creates a job trigger for image variant generation. On a storage files table it fires when the file reaches status = 'uploaded'; on a business table with a file column it fires on INSERT and on an UPDATE that changes the file; events, when given, replace that default. The image worker generates resized, cropped, or reformatted versions (thumbnails, previews, WebP conversions, etc.), stores them beside the source object in the file's own bucket, and records each variant's name, key, format, dimensions and size: inside the file column's own document (its versions member) on a business table, in the manifest column on a storage files table. With no versions given the worker uses the default ladder (thumbnail, small, medium, large, xlarge), resolved when the job runs, and skips any version larger than the source.

**In a blueprint:** in `tables[].nodes[]`, as `"ProcessImageVersions"` or as `{ "$type": "ProcessImageVersions", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `versions` | object[] |  |  | Array of version definitions. Each version specifies dimensions, format, and quality for a generated image variant. Optional: when omitted the worker resolves the default ladder at job time (thumbnail 160x160 cover, then small 320, medium 640, large 1280 and xlarge 1920 wide, WebP quality 80), so a later change to the default reaches tables already provisioned. A version larger than the source is skipped rather than upscaled. |
| `versions_field` | string (a column) | `"image_versions"` |  | Files tables only: name of the jsonb column the variants manifest is written to. Created by the generator when absent; forwarded to the worker in the job payload. Rejected with file_field, where the manifest is written inside the file document. |
| `mime_patterns` | string[] | `["image/%"]` |  | MIME type LIKE patterns to match. Defaults to all image types except image/svg+xml, which is not rasterized unless a pattern given here asks for it. |
| `task_identifier` | string | `"image:process_image_versions"` |  | Job task identifier for the image processing worker |
| `events` | "INSERT" or "UPDATE"[] | `["INSERT"]` |  | Trigger events that fire the job on a business table. Ignored on a storage files table, where the trigger is always the status transition to uploaded (INSERT is rejected there: the row is still requested). |
| `file_field` | string (a column) |  |  | Name of an upload/image domain column holding the file reference. When set, no separate key, MIME type, or bucket fields are required, and MIME patterns match the file's MIME type. The column may be an array (image[]/upload[]): the lane then runs once per element whose key is new to the array, and each element carries its own manifest in its versions member. |
| `payload_custom` | object |  |  | Custom payload key-to-source mapping for the job trigger. A source is either a column name or a read into a jsonb column ({"field": "upload", "path": ["key"]}). Defaults to the four file columns, or to the file_field document when file_field is set. |
| `trigger_conditions` | any |  |  | Additional conditions that must hold before a matching file is processed. |
| `entity_field` | string (a column) |  |  | Column on the table that holds (or references) the entity_id for billing scope. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. |
| `queue_name` | string | `"image_processing"` |  | Job queue name for image processing tasks |
| `max_attempts` | integer | `5` |  | Maximum number of retry attempts |
| `priority` | integer | `0` |  | Job priority (lower = higher priority) |

## Job nodes

### JobTrigger

Queues background jobs for configured creates, updates, or deletes. Choose the payload, watched fields, and eligibility conditions in Blueprint data.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "JobTrigger", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `task_identifier` | string |  | yes | Job task identifier passed to add_job (e.g., process_invoice, sync_to_stripe). Must match a registered function definition when function_module is installed. |
| `payload_strategy` | "row" or "row_id" or "fields" or "custom" | `"row_id"` |  | How to build the job payload: row (full NEW/OLD), row_id (just id), fields (selected columns), custom (mapped columns) |
| `payload_fields` | string (a column)[] |  |  | Column names to include in payload (only for fields strategy) |
| `payload_custom` | object |  |  | Key-to-column mapping for custom payload (e.g., {"invoice_id": "id", "total": "amount"}) |
| `events` | "INSERT" or "UPDATE" or "DELETE"[] | `["INSERT","UPDATE"]` |  | Row operations that queue a job |
| `include_old` | boolean | `false` |  | Include the previous row in update payloads |
| `include_meta` | boolean | `false` |  | Include table/schema metadata in payload |
| `condition_field` | string (a column) |  |  | Column name for conditional WHEN clause (fires only when field equals condition_value) |
| `condition_value` | string |  |  | Value to compare against condition_field in WHEN clause |
| `conditions` | any |  |  | Compound conditions for the operation. Accepts a single leaf condition, an array of conditions (implicitly AND), or a nested combinator tree ({AND: [...], OR: [...], NOT: {...}}). Each leaf is {field, op, value?, row?, ref?}. Column types are resolved automatically from the table schema. Cannot be combined with condition_field or watch_fields. |
| `watch_fields` | string (a column)[] |  |  | Apply only to updates that change one of these fields |
| `entity_field` | string (a column) |  |  | Column on the trigger table that holds (or references) the entity_id for billing scope. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `job_key` | string |  |  | Static job key for upsert semantics (prevents duplicate jobs) |
| `queue_name` | string |  |  | Job queue name for routing to specific workers |
| `queue_key_field` | string (a column) |  |  | Column whose value keys the job queue, so the queue name becomes "<queue_name or task_identifier>:<row value>". A named queue is held for the whole job, so a shared literal queue serializes every job that uses it; keying on the work's subject keeps same-subject jobs ordered while unrelated subjects run in parallel. |
| `priority` | integer | `0` |  | Job priority (lower = higher priority) |
| `run_at_delay` | string |  |  | Delay before job runs as PostgreSQL interval (e.g., 30 seconds, 5 minutes) |
| `max_attempts` | integer | `25` |  | Maximum retry attempts for the job |

## Event nodes

### EventReferral

Credits a referrer when an invitee performs a qualifying action. Configure the eligible row changes, conditions, and depth of referral attribution.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "EventReferral", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `event_name` | string |  | yes | Event type name to record for the referrer (e.g., "invitee_uploaded_avatar", "invitee_completed_onboarding") |
| `events` | "INSERT" or "UPDATE" or "DELETE"[] | `["INSERT"]` |  | DML events that trigger recording |
| `actor_field` | string (a column) | `"owner_id"` |  | Column containing the invitee (actor) ID on the source table — used to look up the referrer via claimed_invites.receiver_id |
| `entity_field` | string (a column) |  |  | Column containing the entity ID (org/group) for entity-scoped referral events. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. Omit for user-only events. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `max_depth` | integer | `1` |  | Maximum depth to walk up the invite chain. Default 1 (direct inviter only). Set 2–10 to enable multi-level referral rewards. App-level only — must not be combined with entity_field. |
| `auto_register_type` | boolean | `true` |  | Automatically register the event_name in event_types during provisioning |
| `condition_field` | string (a column) |  |  | Column name for conditional WHEN clause (fires only when field equals condition_value) |
| `condition_value` | string |  |  | Value to compare against condition_field in WHEN clause |
| `conditions` | any |  |  | Compound conditions for the operation. Accepts a single leaf condition, an array of conditions (implicitly AND), or a nested combinator tree ({AND: [...], OR: [...], NOT: {...}}). Each leaf is {field, op, value?, row?, ref?}. Column types are resolved automatically from the table schema. Cannot be combined with condition_field or watch_fields. |
| `watch_fields` | string (a column)[] |  |  | Apply only to updates that change one of these fields |

### EventTracker

Records and aggregates events when configured row changes meet the node's conditions. Use with the events module.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "EventTracker", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `event_name` | string |  | yes | Event type name to record (e.g., "avatar_uploaded", "order_completed") |
| `events` | "INSERT" or "UPDATE" or "DELETE"[] | `["INSERT"]` |  | DML events that trigger recording |
| `count` | integer | `1` |  | Number of events to record per matching operation |
| `toggle` | boolean | `false` |  | Toggle mode: records event when condition is met, removes when condition is unmet |
| `actor_field` | string (a column) | `"owner_id"` |  | Column containing the actor (user) ID to attribute the event to |
| `entity_field` | string (a column) |  |  | Column containing the entity ID (org/group) for entity-scoped events. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. Omit for user-only events. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `auto_register_type` | boolean | `true` |  | Automatically register the event_name in event_types during provisioning |
| `condition_field` | string (a column) |  |  | Column name for conditional WHEN clause (fires only when field equals condition_value) |
| `condition_value` | string |  |  | Value to compare against condition_field in WHEN clause |
| `conditions` | any |  |  | Compound conditions for the operation. Accepts a single leaf condition, an array of conditions (implicitly AND), or a nested combinator tree ({AND: [...], OR: [...], NOT: {...}}). Each leaf is {field, op, value?, row?, ref?}. Column types are resolved automatically from the table schema. Cannot be combined with condition_field or watch_fields. |
| `watch_fields` | string (a column)[] |  |  | Apply only to updates that change one of these fields |

## Guard nodes

### GuardStepUp

Requires recent strong verification for configured mutations. Requires `sessions_module`; the default verification window is 30 minutes. You can restrict enforcement with conditions or watched fields.

**In a blueprint:** in `tables[].nodes[]`, as `"GuardStepUp"` or as `{ "$type": "GuardStepUp", "data": { … } }`.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `step_up_type` | string | `"fresh_auth"` |  | The attribute a recent proof must carry, such as mfa or fresh_auth, named as a lowercase identifier. Each attribute is a row of step_up_attributes in the target database, and require_step_up refuses a name that has no row when the guard runs. |
| `events` | "INSERT" or "UPDATE" or "DELETE"[] | `["UPDATE","DELETE"]` |  | Which DML events require step-up verification |
| `condition_field` | string (a column) |  |  | Column name for conditional WHEN clause (fires only when field equals condition_value) |
| `condition_value` | string |  |  | Value to compare against condition_field in WHEN clause |
| `conditions` | any |  |  | Compound conditions for the operation. Accepts a single leaf condition, an array of conditions (implicitly AND), or a nested combinator tree ({AND: [...], OR: [...], NOT: {...}}). Each leaf is {field, op, value?, row?, ref?}. Column types are resolved automatically from the table schema. Cannot be combined with condition_field or watch_fields. |
| `watch_fields` | string (a column)[] |  |  | Apply only to updates that change one of these fields |

## Limit nodes

### LimitEnforceAggregate

Tracks a named aggregate limit for each entity. Creation increases usage and deletion decreases it. Requires the limits module.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitEnforceAggregate", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `limit_name` | string |  | yes | Name of the aggregate limit to track (must match a default_limits entry, e.g. "databases", "members") |
| `scope` | string | `"org"` |  | Membership type prefix that determines which limits_module row to use. Resolved dynamically via memberships_module — supports any provisioned type (e.g. "org", "data_room", "channel", "team"). |
| `entity_field` | string (a column) | `"entity_id"` |  | Column on the target table that holds (or references) the entity id for aggregate limit lookup. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `events` | "INSERT" or "DELETE" or "UPDATE"[] | `["INSERT","DELETE"]` |  | Which row operations to track |

### LimitEnforceCounter

Tracks a named limit for the target scope. Creation increases usage and deletion decreases it. Requires the limits module.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitEnforceCounter", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `limit_name` | string |  | yes | Name of the limit to track (must match a default_limits entry, e.g. "projects", "members") |
| `scope` | string | `"app"` |  | Membership type prefix that determines which limits_module row to use. Resolved dynamically via memberships_module — supports any provisioned type (e.g. "app", "org", "data_room", "channel", "team"). |
| `actor_field` | string (a column) | `"owner_id"` |  | Column on the target table that holds the actor or entity id used for limit lookup |
| `entity_field` | string (a column) |  |  | Column on the target table that holds (or references) the entity id for entity context resolution. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `events` | "INSERT" or "DELETE" or "UPDATE"[] | `["INSERT","DELETE"]` |  | Which row operations to track |

### LimitEnforceFeature

Allows matching writes only if the named feature is enabled. The entity's setting takes precedence over the scope default; the feature is disabled if neither is set. Include updates when an existing row can enter the gated state, and use conditions to limit enforcement to the relevant rows.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitEnforceFeature", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `feature_name` | string |  | yes | Cap name representing this feature (must match a limit_caps_defaults entry with max=0 or max=1) |
| `scope` | string | `"app"` |  | Membership type prefix that determines which limits_module row to use. Resolved dynamically via memberships_module — supports any provisioned type (e.g. "app", "org", "data_room", "channel", "team"). |
| `entity_field` | string (a column) | `"entity_id"` |  | Column on the target table that holds (or references) the entity id for per-entity cap lookups (only used for org scope). For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `events` | "INSERT" or "UPDATE"[] | `["INSERT"]` |  | Which DML events the cap gates. UPDATE is required when a row can reach the gated state after creation (e.g. a discriminator flipped from an ungated value to a gated one). DELETE is not supported: a cap answers whether a row may exist. |
| `conditions` | any |  |  | Compound conditions for the operation, so the cap gates a subset of rows rather than the whole table (e.g. only the rows a customer authors on a table the platform also writes). Accepts a single leaf condition, an array of conditions (implicitly AND), or a nested combinator tree ({AND: [...], OR: [...], NOT: {...}}). Each leaf is {field, op, value?, row?, ref?}. Column types are resolved automatically from the table schema. |

### LimitEnforceRate

Enforces configured sliding-window rate limits on mutations at the entity, actor-in-entity, or actor scope. Requires the meter rate limits and billing modules.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitEnforceRate", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `meter_slug` | string |  | yes | Slug of the billing meter to check rate limits against (must match a meters table entry, e.g. "messaging", "inference") |
| `entity_field` | string (a column) | `"entity_id"` |  | Column on the target table that holds (or references) the entity id for rate limiting. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `actor_field` | string (a column) | `"owner_id"` |  | Column on the target table that holds the actor id (user) for rate limiting |
| `events` | "INSERT" or "UPDATE"[] | `["INSERT"]` |  | Which DML events to enforce rate limits on (DELETE is excluded since it reduces load) |

### LimitTrackUsage

Tracks usage for a named billing meter. Creation adds usage, deletion reverses it, and changing the assigned entity moves usage to the new entity.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitTrackUsage", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `meter_slug` | string |  | yes | Slug of the billing meter to record usage against (must match a meters table entry, e.g. "databases", "seats") |
| `entity_field` | string (a column) | `"entity_id"` |  | Column on the target table that holds (or references) the entity id for billing. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `quantity` | integer | `1` |  | Units to record per event (default 1) |
| `events` | "INSERT" or "DELETE" or "UPDATE"[] | `["INSERT","DELETE"]` |  | Which row operations to track |
| `enforce` | boolean | `false` |  | When creation is tracked, reject a new row that exceeds the allowance (BILLING_QUOTA_EXCEEDED), like the invocation quota gate. Off (default), rows past the allowance are inserted and their charge is refused. A slug with no meter row is never refused. |

### LimitWarningAggregate

Queues a notification job when the entity first crosses a configured aggregate usage threshold, once per warning, actor, and entity. Requires the limits module with aggregate warnings enabled.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitWarningAggregate", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `limit_name` | string |  | yes | Name of the aggregate limit to watch (must match a limit_warnings.name entry, e.g. "databases", "members") |
| `scope` | string | `"org"` |  | Membership type prefix that determines which limits_module row to use. Resolved dynamically via memberships_module — supports any provisioned type (e.g. "org", "data_room", "channel", "team"). |
| `entity_field` | string (a column) | `"entity_id"` |  | Column on the target table that holds (or references) the entity id for aggregate limit lookup. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |

### LimitWarningCounter

Queues a notification job when an actor first crosses a configured usage threshold, once per warning and actor. Requires the limits module with warnings enabled.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitWarningCounter", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `limit_name` | string |  | yes | Name of the limit to watch (must match a limit_warnings.name entry, e.g. "projects", "members") |
| `scope` | string | `"app"` |  | Membership type prefix that determines which limits_module row to use. Resolved dynamically via memberships_module — supports any provisioned type (e.g. "app", "org", "data_room", "channel", "team"). |
| `actor_field` | string (a column) | `"owner_id"` |  | Column on the target table that holds the actor id for limit lookup |
| `entity_field` | string (a column) |  |  | Column on the target table that holds (or references) the entity id. When provided, entity_id is included in the job payload and dedup state. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |

### LimitWarningRate

Queues a notification job when an actor first crosses a configured threshold within the active rate window, once per warning and actor. Requires the limits and rate-limit meter modules.

**In a blueprint:** in `tables[].nodes[]`, as `{ "$type": "LimitWarningRate", "data": { … } }`. `data` is required.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `meter_slug` | string |  | yes | Slug of the billing meter to check rate limits against (must match a meters table entry) |
| `scope` | string | `"app"` |  | Membership type prefix that determines which limits_module row to use for warnings and warning_state tables. Resolved dynamically via memberships_module — supports any provisioned type (e.g. "app", "org", "data_room", "channel", "team"). |
| `entity_field` | string (a column) | `"entity_id"` |  | Column on the target table that holds (or references) the entity id for rate limit lookup. For direct entity_id columns, just set this field. For FK lookups (e.g., channel_id → channels.entity_id), combine with entity_lookup. |
| `entity_lookup` | object |  |  | FK lookup configuration for resolving entity_id through a related table. Used when entity_field is a FK (e.g., channel_id) rather than a direct entity_id. The related fields must exist in the same database. |
| `actor_field` | string (a column) | `"owner_id"` |  | Column on the target table that holds the actor id for rate limit lookup |

## Relation nodes

### RelationBelongsTo

Creates a foreign key field on the source table referencing the target table. Auto-derives the FK field name from the target table name using inflection (e.g., projects derives project_id). delete_action is required and must be explicitly provided by the caller.

**In a blueprint:** in `relations[]`, as `{ "$type": "RelationBelongsTo", … }` with the parameters at the top level. Required: `delete_action`. The backend sets `source_table_id` and `target_table_id` from the two ends.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) |  |  | FK field name on the source table. Auto-derived from target table name if omitted (e.g., projects → project_id) |
| `delete_action` | "c" or "r" or "n" or "d" or "a" |  | yes | FK delete action: c=CASCADE, r=RESTRICT, n=SET NULL, d=SET DEFAULT, a=NO ACTION. Required. |
| `is_required` | boolean | `true` |  | Whether the FK field is NOT NULL |
| `scope_fields` | string (a column)[] |  |  | Columns both tables carry that the referenced row must share with the referencing row (e.g. ["entity_id"], or ["project_id"] for a stage of the same project). Adds a hidden composite FK (field_name, ...scope_fields) -> target (id, ...scope_fields) plus the target unique key it needs, so a row cannot point at another scope's row even when it knows the id. |

**Rules**

- Give exactly one of `source_table`, or `source_module`.
- Give exactly one of `target_table`, or `target_module`.

### RelationHasMany

Creates a foreign key field on the target table referencing the source table. Inverse of RelationBelongsTo — same FK, different perspective. "projects has many tasks" creates tasks.project_id. Auto-derives the FK field name from the source table name using inflection. delete_action is required and must be explicitly provided by the caller.

**In a blueprint:** in `relations[]`, as `{ "$type": "RelationHasMany", … }` with the parameters at the top level. Required: `delete_action`. The backend sets `source_table_id` and `target_table_id` from the two ends.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) |  |  | FK field name on the target table. Auto-derived from source table name if omitted (e.g., projects derives project_id) |
| `delete_action` | "c" or "r" or "n" or "d" or "a" |  | yes | FK delete action: c=CASCADE, r=RESTRICT, n=SET NULL, d=SET DEFAULT, a=NO ACTION. Required. |
| `is_required` | boolean | `true` |  | Whether the FK field is NOT NULL |

**Rules**

- Give exactly one of `source_table`, or `source_module`.
- Give exactly one of `target_table`, or `target_module`.

### RelationHasOne

Creates a foreign key field with a unique constraint on the source table referencing the target table. Enforces 1:1 cardinality. Auto-derives the FK field name from the target table name using inflection. delete_action is required and must be explicitly provided by the caller.

**In a blueprint:** in `relations[]`, as `{ "$type": "RelationHasOne", … }` with the parameters at the top level. Required: `delete_action`. The backend sets `source_table_id` and `target_table_id` from the two ends.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `field_name` | string (a column) |  |  | FK field name on the source table. Auto-derived from target table name if omitted (e.g., users → user_id) |
| `delete_action` | "c" or "r" or "n" or "d" or "a" |  | yes | FK delete action: c=CASCADE, r=RESTRICT, n=SET NULL, d=SET DEFAULT, a=NO ACTION. Required. |
| `is_required` | boolean | `true` |  | Whether the FK field is NOT NULL |

**Rules**

- Give exactly one of `source_table`, or `source_module`.
- Give exactly one of `target_table`, or `target_module`.

### RelationManyToMany

Creates a junction table between source and target tables with auto-derived naming and FK fields. The junction has foreign keys to both tables and can use a composite PK (use_composite_key). Ownership and access use the security settings you supply; deleting either related row removes its links.

**In a blueprint:** in `relations[]`, as `{ "$type": "RelationManyToMany", … }` with the parameters at the top level. Nothing is required beyond the two ends. The backend sets `source_table_id` and `target_table_id` from the two ends.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `junction_table_id` | string |  |  | Existing junction table to use. If uuid_nil(), a new bare table is created |
| `junction_table_name` | string |  |  | Junction table name. Auto-derived from both table names if omitted (e.g., projects + tags derives project_tags) |
| `source_field_name` | string (a column) |  |  | FK field name on junction for source table. Auto-derived if omitted (e.g., projects derives project_id) |
| `target_field_name` | string (a column) |  |  | FK field name on junction for target table. Auto-derived if omitted (e.g., tags derives tag_id) |
| `use_composite_key` | boolean | `false` |  | When true, creates a composite PK from the two FK fields. When false, no primary key is added by default (use nodes with DataId for UUID PK). Mutually exclusive with nodes containing DataId. |
| `nodes` | object[] |  |  | Array of node objects for field creation on junction table. Each object has a $type key (e.g. DataId, DataEntityMembership) and optional data keys. |
| `grants` | object[] |  |  | Unified grant objects for the junction table. Each entry is { roles: string[], privileges: string[][] }. |
| `policies` | object[] |  |  | RLS policy objects for the junction table. Each entry has $type (Authz* generator), optional data, privileges, policy_role, permissive, policy_name. |

**Rules**

- Give exactly one of `source_table`, or `source_module`.
- Give exactly one of `target_table`, or `target_module`.

### RelationSpatial

Declares a spatial predicate between two existing geometry/geography columns. It records the relation, and the backend tags the owner column with a @spatialRelation smart tag, so the GraphQL API can expose it as a cross-table filter. Metadata-only: both source_field and target_field must already exist on their tables. Idempotent on (source_table_id, name). One direction per tag — author two RelationSpatial entries if symmetry is desired.

**In a blueprint:** in `relations[]`, as `{ "$type": "RelationSpatial", … }` with the parameters at the top level. Required: `name`, `operator`, `source_field` and `target_field`. The backend sets `source_table_id`, `source_field_id`, `target_table_id` and `target_field_id` from the two ends.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `name` | string |  | yes | Relation name (stable, snake_case). Becomes the generated filter field name in GraphQL (e.g. nearby_clinic). Unique per (source_table_id, name) — idempotency key. |
| `operator` | "st_contains" or "st_within" or "st_intersects" or "st_covers" or "st_coveredby" or "st_overlaps" or "st_touches" or "st_dwithin" |  | yes | PostGIS spatial predicate. One of the 8 whitelisted operators. st_dwithin requires param_name. |
| `param_name` | string |  |  | Parameter name for parametric operators (currently only st_dwithin, which needs a distance argument). Must be NULL for all other operators. Enforced by table CHECK. |

**Rules**

- Give exactly one of `source_table`, or `source_module`.
- Give exactly one of `target_table`, or `target_module`.

## View nodes

### ViewAggregated

View with GROUP BY and aggregate functions. Useful for summary/reporting views.

**In a blueprint:** no key of a blueprint takes it.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `source_table_id` | string |  | yes | UUID of the source table |
| `group_by_fields` | string (a column)[] |  | yes | Field names to group by |
| `aggregates` | object[] |  | yes | Array of aggregate specifications |

### ViewComposite

Advanced view using composite AST for the query. Use when other node types are insufficient (CTEs, UNIONs, complex subqueries, etc.).

**In a blueprint:** no key of a blueprint takes it.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `query_ast` | object |  | yes | Composite SELECT query AST (JSONB) |

### ViewFilteredTable

Table projection with an Authz* filter baked into the view definition. The view only returns records matching the filter.

**In a blueprint:** no key of a blueprint takes it.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `source_table_id` | string |  | yes | UUID of the source table |
| `filter_type` | string |  | yes | Authz* node type name (e.g., AuthzDirectOwner, AuthzPublishable) |
| `filter_data` | object |  |  | Parameters for the Authz* filter type |
| `field_ids` | string[] |  |  | Optional array of field UUIDs to include (alternative to field_names) |
| `field_names` | string (a column)[] |  |  | Optional array of field names to include (alternative to field_ids) |

### ViewJoinedTables

View that joins multiple tables together. Supports INNER, LEFT, RIGHT, and FULL joins.

**In a blueprint:** no key of a blueprint takes it.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `primary_table_id` | string |  | yes | UUID of the primary (left-most) table |
| `primary_columns` | string (a column)[] |  |  | Optional array of column names to include from the primary table |
| `joins` | object[] |  | yes | Array of join specifications |
| `field_ids` | string[] |  |  | Optional array of field UUIDs to include (alternative to per-table columns) |

### ViewTableProjection

Simple column selection from a single source table. Projects all or specific fields.

**In a blueprint:** no key of a blueprint takes it.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `source_table_id` | string |  | yes | UUID of the source table to project from |
| `field_ids` | string[] |  |  | Optional array of field UUIDs to include (all fields if omitted) |
| `field_names` | string (a column)[] |  |  | Optional array of field names to include (alternative to field_ids) |
