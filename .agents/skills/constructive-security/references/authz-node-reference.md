# Authz node reference

> Based on `node-type-registry`, with parameters scoped to public authoring guidance.

Every Authz node of the registry, in name order: who one policy lets in, its authoring parameters, and when to use it.

| Node | Who gets access |
|---|---|
| [`AuthzAllowAll`](#authzallowall) | Anyone who can use the table gets every row, with no check. |
| [`AuthzAppMemberOwner`](#authzappmemberowner) | Only the person whose id is in the row's owner column, and only while they are an active member of the app. |
| [`AuthzAppMembership`](#authzappmembership) | Any active member of the app gets every row; the row itself is not checked. |
| [`AuthzColumnSecurity`](#authzcolumnsecurity) | Limits who may write certain columns; it never gives access to a row. |
| [`AuthzComposite`](#authzcomposite) | Combines other policies with and, or and not; who passes depends on the parts. |
| [`AuthzDatabaseClaim`](#authzdatabaseclaim) | Connections the platform binds to one database reach that database's rows; it checks no person or team. |
| [`AuthzDenyAll`](#authzdenyall) | Nobody gets access through this policy. |
| [`AuthzDirectOwner`](#authzdirectowner) | Only the person whose id is in the row's owner column gets access, with no check on team or app membership. |
| [`AuthzDirectOwnerAny`](#authzdirectownerany) | Anyone whose id is in one of the row's listed owner columns gets access, with no check on team or app membership. |
| [`AuthzEntityMembership`](#authzentitymembership) | Members of the team named in the row get access; a team is an organization or another kind of group. |
| [`AuthzFilePath`](#authzfilepath) | People a file or folder has been shared with get access, even people outside the team, while the share is valid. |
| [`AuthzMemberList`](#authzmemberlist) | People whose id is listed in a list column of the row get access. |
| [`AuthzMemberOwner`](#authzmemberowner) | Only the person whose id is in the row's owner column, and only while they are a member of the team named in the row. |
| [`AuthzNoPrincipal`](#authznoprincipal) | A limit: a call made with a principal identity of its own does not pass. |
| [`AuthzNotReadOnly`](#authznotreadonly) | A limit: members of the row's team who are read-only cannot pass; it is meant to sit on top of the policy that grants access. |
| [`AuthzOrgHierarchy`](#authzorghierarchy) | People above or below the row's person in the organization's reporting chart get access. |
| [`AuthzPeerOwnership`](#authzpeerownership) | Anyone who shares a team with the person who owns the row gets access. |
| [`AuthzPublishable`](#authzpublishable) | Anyone who can use the table can read rows once they are published; it does not check who is asking. |
| [`AuthzRelatedEntityMembership`](#authzrelatedentitymembership) | Members of the team that owns a related row get access; the row reaches that team through another table. |
| [`AuthzRelatedMemberList`](#authzrelatedmemberlist) | People whose id is listed in a list column of a related row get access. |
| [`AuthzRelatedMemberOwner`](#authzrelatedmemberowner) | Only the person whose id is in the row's owner column, while they are a member of the team that owns a related row. |
| [`AuthzRelatedPeerOwnership`](#authzrelatedpeerownership) | Anyone who shares a team with the person who owns a related row gets access. |
| [`AuthzSystemOnly`](#authzsystemonly) | A limit: only work the system runs itself passes; it never lets a normal request in. |
| [`AuthzTemporal`](#authztemporal) | Anyone who can use the table gets the row while it is inside its time window; it does not check who is asking. |
| [`AuthzValueAllowed`](#authzvalueallowed) | Rows whose column holds an allowed value pass; it does not check who is asking. |
| [`AuthzValueExists`](#authzvalueexists) | Rows that have a matching row in another table pass; who passes depends on the conditions you add. |
| [`AuthzValueMatch`](#authzvaluematch) | Rows whose matching row in another table holds an allowed value pass; who passes depends on the conditions you add. |

## AuthzAllowAll

Anyone who can use the table gets every row, with no check.

**Parameters**

No parameters.

**Use when**

- Reference data that every signed-in person may read, such as a list of countries.

**Avoid when**

- Any operation that changes rows: anyone who can use the table could change or delete every row.

**Risks**

- On create, update or delete it lets anyone who can use the table change every row.

## AuthzAppMemberOwner

Only the person whose id is in the row's owner column, and only while they are an active member of the app.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field` | string (a column) | `"owner_id"` | yes | Column name containing the owner user ID (e.g., actor_id) |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag |
| `is_owner` | boolean |  |  | If true, require is_owner flag |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Use when**

- A private list per person in an app that approves its members: use it for read, create, update and delete. New members start unapproved unless the app changes its defaults, and this rule refuses them until they are approved.
- App-wide rows that only their author may change, in an app that approves its members: use it for update and delete.

**Avoid when**

- Rows that belong to a team: use AuthzMemberOwner.

**Risks**

- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- The check compares the column with the signed-in identity. An agent key with its own identity is not the person who made the key, so it does not reach that person's rows, and a row it creates must name the agent.
- Only team memberships carry a read-only flag, so this policy lets a person who is read-only in a team through.

## AuthzAppMembership

Any active member of the app gets every row; the row itself is not checked.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag |
| `is_owner` | boolean |  |  | If true, require is_owner flag |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Use when**

- Rows that belong to the whole app, not to one team or person, in an app that approves its members. New members start unapproved unless the app changes its defaults, and this rule refuses them until they are approved.
- App-wide admin screens, with is_admin or a capability.

**Avoid when**

- Rows that belong to a team: use AuthzEntityMembership, which checks the team named in the row.
- Next to AuthzDirectOwner on a team table: use AuthzEntityMembership instead.

**Risks**

- Every active member reaches every row, whatever team or person the row is about.
- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- Only team memberships carry a read-only flag, so this policy lets a person who is read-only in a team through.

## AuthzColumnSecurity

Limits who may write certain columns; it never gives access to a row.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `columns` | string (a column)[] |  | yes | Guarded columns that share the same rule and authorization (e.g. ["is_shared"]). |
| `rule` | "set_true" or "set_false" or "set_values" or "not_values" or "writable_when" or "transition" or "immutable" | `"writable_when"` | yes | Write pattern that arms the guard: set_true/set_false (column set to that boolean), set_values (column set to one of values), not_values (column set to a non-NULL value outside values), writable_when (column written/changed at all), transition (OLD->NEW pairs in allowed), immutable (delegates to DataImmutableFields). |
| `authz` | an Authz expression |  |  | An Authz expression (one node such as {"AuthzAppMembership": {...}}, or AND, OR or NOT over nodes) that must be satisfied to perform the guarded write. Required for all rules except immutable. |
| `values` | string[] |  |  | For rule=set_values: the protected values that arm the guard. For rule=not_values: the allowed values; any non-NULL value outside them arms the guard. |
| `allowed` | string[] |  |  | For rule=transition: allowed guarded transitions expressed as "from->to" (e.g. ["member->admin"]). |
| `allow_system` | boolean | `false` |  | When true, the system role (AuthzSystemOnly) bypasses the guard so provisioning/seed paths without a JWT principal can write freely. |
| `error_code` | string |  |  | Machine-readable code prefixed onto the raised error message (e.g. MANAGED_DOMAIN_PUBLISH_FORBIDDEN). |
| `error_message` | string |  |  | Human-readable message raised when the guard denies the write. |
| `conditions` | object or object[] |  |  | Conditions on the row being written; the guard arms only when the write matches the rule and the row meets them. |

**Use when**

- Only admins may set a flag such as is_shared or is_published.
- Only some changes are allowed, such as member to admin.
- With the immutable pattern, nobody may change the column after the row is made.

**Avoid when**

- Hiding a column from a role completely: leave the column out of that role's grant instead.

## AuthzComposite

Combines other policies with and, or and not; who passes depends on the parts.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `OR` | an Authz expression[] |  |  | Array of authorization nodes combined with OR |
| `AND` | an Authz expression[] |  |  | Array of authorization nodes combined with AND |
| `NOT` | an Authz expression |  |  | A single authorization node to negate |

**Written by the backend:** `BoolExpr`. A rule you write leaves them out.

**Use when**

- Rules no single policy covers, such as "a member of the team and the row is not private".

**Avoid when**

- AuthzDirectOwner in an or-list next to a membership rule on a team table: join the owner check to a membership rule with and.

**Risks**

- A not around a membership rule lets in everyone who is not a member.
- Under OR, each part lets people in on its own, so one wide part (such as AuthzAllowAll) opens the whole rule.

## AuthzDatabaseClaim

Connections the platform binds to one database reach that database's rows; it checks no person or team.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field` | string (a column) | `"database_id"` |  | Column carrying the row's database id |
| `schema_id` | string |  |  | A schema whose database must be the claimed one, in place of a column; the rule then reads no column. |
| `lane_attested` | boolean | `false` |  | Only connections the platform attests for the claimed database pass. |

**Use when**

- Rows that a cloud function's database connection must reach for its own database.

**Avoid when**

- Rows people reach through the API: use a membership policy.

**Risks**

- By default, every session the platform binds to that database passes, including an API key used through the database connection proxy. You can require the platform to attest the connection instead.

## AuthzDenyAll

Nobody gets access through this policy.

**Parameters**

No parameters.

**Use when**

- Closing an operation, such as delete, on a table where no other policy covers that operation.

**Risks**

- It blocks nothing by itself: when another policy covers the same operation, that policy still lets people in.

## AuthzDirectOwner

Only the person whose id is in the row's owner column gets access, with no check on team or app membership.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field` | string (a column) |  | yes | Column name containing the owner user ID (e.g., owner_id) |

**Use when**

- Personal account rows with no team or app membership around them, such as a person's own devices or settings.
- A private list per person in an app that lets people in as soon as they sign up: use it for read, create, update and delete. It does not wait for anyone to approve the person, and the person keeps access to their rows after they leave the app or are banned.

**Avoid when**

- Rows that belong to a team: use AuthzMemberOwner, so a person who leaves or is banned loses access.
- A private list per person, or rows only their author may change, in an app that approves its members: use AuthzAppMemberOwner, so a person who leaves or is banned loses access.
- Next to a membership policy on the same table: a removed member keeps access to every row they own.

**Risks**

- Access does not end when the person leaves the team or the app, or is banned.
- The check compares the column with the signed-in identity. An agent key with its own identity is not the person who made the key, so it does not reach that person's rows, and a row it creates must name the agent.

## AuthzDirectOwnerAny

Anyone whose id is in one of the row's listed owner columns gets access, with no check on team or app membership.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_fields` | string (a column)[] |  | yes | Array of column names to check for ownership |

**Use when**

- A row with two or more people on it, such as the sender and the receiver of a message.

**Avoid when**

- Rows that belong to a team: fence each owner column with AuthzMemberOwner, so a person who leaves or is banned loses access.
- Rows in an app that approves its members: fence each owner column with AuthzAppMemberOwner, so a person who leaves or is banned loses access.

**Risks**

- Access does not end when a person leaves the team or the app, or is banned.
- The check compares the column with the signed-in identity. An agent key with its own identity is not the person who made the key, so it does not reach that person's rows, and a row it creates must name the agent.

## AuthzEntityMembership

Members of the team named in the row get access; a team is an organization or another kind of group.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field` | string (a column) |  | yes | Column name referencing the entity (e.g., entity_id, org_id) |
| `sel_field` | string | `"entity_id"` |  | Entity match field |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `mask_column` | string (a column) |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. Narrows access row by row without joining a grant table; a zero mask requires nothing. Composes with capabilities — both checks must pass. |
| `is_admin` | boolean |  |  | If true, require is_admin flag |
| `is_owner` | boolean |  |  | If true, require is_owner flag |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |
| `check_function_name` | string |  |  | A custom membership check that takes the row's team ID. |
| `check_function_schema` | string |  |  | The schema of that function. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.

**Written by the backend:** `mask_table`. A rule you write leaves them out.

**Use when**

- Rows that belong to an organization or a team, where every member may take part.
- Rows a person keeps for themselves: every user has a personal organization whose id is their own id.

**Avoid when**

- Rows only their author may change: use AuthzMemberOwner for update and delete.

**Risks**

- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- On create and update, the row can only name a team the person belongs to.
- Read-only members pass this policy on its own. When the platform builds a table or replaces its rules with this policy, it adds a restrictive AuthzNotReadOnly limit for the table's write grants; for a policy added on its own without write grants, add AuthzNotReadOnly as a limit.
- The team kind must be a number or entity_type: a number written as text is refused when the policy is built.
- Every person also has an organization of their own (its id is their user id), so any active member of the app passes for rows that name it.

## AuthzFilePath

People a file or folder has been shared with get access, even people outside the team, while the share is valid.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `shares_table_id` | string |  |  | UUID of the path_shares table (alternative to shares_schema/shares_table) |
| `shares_schema` | string |  |  | Schema of the path_shares table (or use shares_table_id) |
| `shares_table` | string |  |  | Name of the path_shares table (or use shares_table_id) |
| `files_table_id` | string |  |  | UUID of the files table (alternative to files_schema/files_table) |
| `files_schema` | string |  |  | Schema of the files table (or use files_table_id) |
| `files_table` | string |  |  | Name of the files table (or use files_table_id) |
| `capability_field` | string (a column of the other table) |  | yes | Boolean column on the path_shares table that grants the required permission (e.g. can_read, can_write) |
| `bucket_field` | string (a column of the other table) | `"bucket_id"` |  | Column on the files table referencing the bucket |
| `path_field` | string (a column of the other table) | `"path"` |  | Ltree column on the files table representing the file path |

**Rules**

- Give `shares_table_id`, or `shares_schema` and `shares_table`.
- Give `files_table_id`, or `files_schema` and `files_table`.

**Use when**

- Data rooms and drives where a folder is shared with someone outside the team.

**Avoid when**

- Tables that are not file tables with a path column.

**Risks**

- It reaches people outside the team on purpose. A membership check that every policy must also pass would cut them off.
- It reads another table as the person, so only the rows of that table the person can see count.

## AuthzMemberList

People whose id is listed in a list column of the row get access.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `array_field` | string (a column) |  | yes | Column name containing the array of user IDs |

**Use when**

- Small share lists kept on the row itself.

**Avoid when**

- Large or changing groups: a team membership is easier to keep correct.

**Risks**

- Anyone who may update the row can add or remove people from the list, unless the column is guarded.
- Access does not end when a person leaves the team or the app.

## AuthzMemberOwner

Only the person whose id is in the row's owner column, and only while they are a member of the team named in the row.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field` | string (a column) | `"owner_id"` | yes | Column name containing the owner user ID (e.g., owner_id) |
| `entity_field` | string (a column) | `"entity_id"` | yes | Column name referencing the entity (e.g., entity_id) |
| `sel_field` | string | `"entity_id"` |  | Entity match field |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag |
| `is_owner` | boolean |  |  | If true, require is_owner flag |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.

**Use when**

- Team rows that only their author may change: use it for update and delete, next to AuthzEntityMembership for read.
- Private rows inside a team, such as a person's own drafts.

**Avoid when**

- Rows every member should change: use AuthzEntityMembership.

**Risks**

- Admins of the team do not pass; add a separate admin policy if they must manage other people's rows.
- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- The check compares the column with the signed-in identity. An agent key with its own identity is not the person who made the key, so it does not reach that person's rows, and a row it creates must name the agent.
- Every person also has an organization of their own (its id is their user id), so any active member of the app passes for rows that name it.

## AuthzNoPrincipal

A limit: a call made with a principal identity of its own does not pass.

**Parameters**

No parameters.

**Use when**

- A write callers acting as a separate principal must not make, as a limit on top of the policy that grants access.

**Avoid when**

- As the policy that grants access: it does not check the row.
- As proof that a person is present: an agent driving a person's own session passes.

**Risks**

- Used on its own as a grant, it lets every session with no principal of its own reach every row.

## AuthzNotReadOnly

A limit: members of the row's team who are read-only cannot pass; it is meant to sit on top of the policy that grants access.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field` | string (a column) |  | yes | Column name referencing the entity (e.g., entity_id, org_id) |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.

**Use when**

- Rarely by hand: the platform adds it for team tables that a blueprint builds.

**Avoid when**

- App-wide rows: it checks the team named on the row.

**Risks**

- Used on its own as a grant, it lets every member who is not read-only reach every row of their team.

## AuthzOrgHierarchy

People above or below the row's person in the organization's reporting chart get access.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `direction` | "up" or "down" |  | yes | down=manager sees subordinates, up=subordinate sees managers |
| `entity_field` | string (a column) | `"entity_id"` |  | Field referencing the org entity |
| `anchor_field` | string (a column) |  | yes | Field referencing the user (e.g., owner_id) |
| `max_depth` | integer |  |  | Optional max depth to limit visibility |

**Use when**

- Managers who must see the work of the people below them.

**Avoid when**

- Rows every member of the organization may see: use AuthzEntityMembership.

**Risks**

- The database needs the hierarchy module; without it the policy fails to build.

## AuthzPeerOwnership

Anyone who shares a team with the person who owns the row gets access.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field` | string (a column) |  | yes | Column name on protected table referencing the owning user (e.g., owner_id) |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag on current user membership |
| `is_owner` | boolean |  |  | If true, require is_owner flag on current user membership |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.

**Use when**

- Profiles or posts that the co-members of any shared team may see.

**Avoid when**

- Rows that belong to one team: use AuthzEntityMembership.

**Risks**

- Sharing any one team of that kind is enough, even a team that has nothing to do with the row.
- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.

## AuthzPublishable

Anyone who can use the table can read rows once they are published; it does not check who is asking.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `is_published_field` | string (a column) | `"is_published"` |  | Boolean field indicating published state |
| `published_at_field` | string (a column) | `"published_at"` |  | Timestamp field for publish time |
| `require_published_at` | boolean | `true` |  | Require published_at to be non-null and <= now() |

**Use when**

- Read access to posts or pages that everyone may see once they are published. Use it for read only.

**Avoid when**

- Create, update or delete: anyone who can use the table could change every published row.

**Risks**

- With the usual grant to signed-in people, every signed-in person can read every published row, even people outside the team or the app.

## AuthzRelatedEntityMembership

Members of the team that owns a related row get access; the row reaches that team through another table.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field` | string (a column) |  | yes | Column name on protected table referencing the join table |
| `sel_field` | string | `"entity_id"` |  | Entity match field |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |
| `obj_table_id` | string |  |  | UUID of the join table (alternative to obj_schema/obj_table) |
| `obj_schema` | string |  |  | Schema of the join table (or use obj_table_id) |
| `obj_table` | string |  |  | Name of the join table (or use obj_table_id) |
| `obj_field_id` | string |  |  | UUID of field on join table (alternative to obj_field) |
| `obj_field` | string (a column of the other table) |  |  | Choose the column on the linked table that identifies the organization, group, or other membership target. |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag |
| `is_owner` | boolean |  |  | If true, require is_owner flag |
| `sel_obj` | boolean |  |  | Select sel_field from the related row instead of the team id; the platform's own related policies set it with sel_field "id". |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.
- Give `obj_field`, or `obj_field_id`.
- Give `obj_table_id`, or `obj_schema` and `obj_table`.

**Use when**

- Rows keyed by database_id, where the database belongs to an organization.

**Avoid when**

- Rows that name their team directly: use AuthzEntityMembership.

**Risks**

- To compare the row's column with the related row's id rather than the team id, set sel_obj to true and sel_field to id.
- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- It reads another table as the person, so only the rows of that table the person can see count.

## AuthzRelatedMemberList

People whose id is listed in a list column of a related row get access.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owned_table_id` | string |  |  | UUID of the related table (alternative to owned_schema/owned_table) |
| `owned_schema` | string |  |  | Schema of the related table (or use owned_table_id) |
| `owned_table` | string |  |  | Name of the related table (or use owned_table_id) |
| `owned_table_key` | string (a column of the other table) |  | yes | Array column in related table |
| `owned_table_ref_key` | string (a column of the other table) |  | yes | FK column in related table |
| `this_object_key` | string (a column) |  | yes | PK column in protected table |

**Rules**

- Give `owned_table_id`, or `owned_schema` and `owned_table`.

**Written by the backend:** `protected_table_name`. A rule you write leaves them out.

**Use when**

- Messages that the people listed on their group may see.

**Avoid when**

- Large or changing groups: a team membership is easier to keep correct.

**Risks**

- Access does not end when a person leaves the team or the app.
- It reads another table as the person, so only the rows of that table the person can see count.

## AuthzRelatedMemberOwner

Only the person whose id is in the row's owner column, while they are a member of the team that owns a related row.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `owner_field` | string (a column) | `"owner_id"` | yes | Column name containing the owner user ID (e.g., actor_id) |
| `entity_field` | string (a column) |  | yes | Column name on protected table referencing the join table |
| `sel_field` | string | `"entity_id"` |  | Entity match field |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |
| `obj_table_id` | string |  |  | UUID of the join table (alternative to obj_schema/obj_table) |
| `obj_schema` | string |  |  | Schema of the join table (or use obj_table_id) |
| `obj_table` | string |  |  | Name of the join table (or use obj_table_id) |
| `obj_field_id` | string |  |  | UUID of field on join table (alternative to obj_field) |
| `obj_field` | string (a column of the other table) |  |  | Column on the related table that identifies the entity |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag |
| `is_owner` | boolean |  |  | If true, require is_owner flag |
| `sel_obj` | boolean |  |  | Select sel_field from the related row instead of the team id; the platform's own related policies set it with sel_field "id". |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.
- Give `obj_field`, or `obj_field_id`.
- Give `obj_table_id`, or `obj_schema` and `obj_table`.

**Use when**

- Rows keyed by a database that only their author may change, while the author still belongs to the organization that owns the database.

**Avoid when**

- Rows that name their team directly: use AuthzMemberOwner.

**Risks**

- To compare the row's column with the related row's id rather than the team id, set sel_obj to true and sel_field to id.
- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- The check compares the column with the signed-in identity. An agent key with its own identity is not the person who made the key, so it does not reach that person's rows, and a row it creates must name the agent.
- It reads another table as the person, so only the rows of that table the person can see count.

## AuthzRelatedPeerOwnership

Anyone who shares a team with the person who owns a related row gets access.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `entity_field` | string (a column) |  | yes | Column name on protected table referencing the related table (e.g., message_id) |
| `membership_type` | integer |  |  | The team kind: 2=org, 3+=dynamic entity types. |
| `entity_type` | string |  |  | Entity type prefix (e.g. 'org', 'channel', 'department'), resolved to its membership_type; use it instead of membership_type for readability. |
| `obj_table_id` | string |  |  | UUID of the related table (alternative to obj_schema/obj_table) |
| `obj_schema` | string |  |  | Schema of the related table (or use obj_table_id) |
| `obj_table` | string |  |  | Name of the related table (or use obj_table_id) |
| `obj_field_id` | string |  |  | UUID of field on related table containing the owner user ID (alternative to obj_field) |
| `obj_field` | string (a column of the other table) |  |  | Field name on related table containing the owner user ID (e.g., sender_id) |
| `obj_ref_field` | string (a column of the other table) | `"id"` |  | Field on related table to select for matching entity_field |
| `levels` | string[] |  |  | Achievement level names to require (kind=level catalog rows, merged into the same mask) |
| `capabilities` | string[] |  |  | Capability names of any kind (capability, level, ...) merged into the same mask |
| `is_admin` | boolean |  |  | If true, require is_admin flag on current user membership |
| `is_owner` | boolean |  |  | If true, require is_owner flag on current user membership |
| `mask_column` | string |  |  | Per-row required permissions (DataCapabilities): a bit(n) column on this table that lists the permissions the user must have. A zero mask requires nothing. |
| `mask` | string |  |  | Capability bits a member must hold, as a bit string. Capabilities or levels, when given, replace it. |
| `bitlen` | integer |  |  | The width the mask is padded to; by default the length of the mask. |

**Rules**

- For the membership scope, use `entity_type` or `membership_type`.
- Give `obj_field`, or `obj_field_id`.
- Give `obj_table_id`, or `obj_schema` and `obj_table`.

**Use when**

- Reactions or replies that the co-members of the message author may see.

**Avoid when**

- Rows that belong to one team: use AuthzRelatedEntityMembership.

**Risks**

- Sharing any one team of that kind with the owner is enough, even a team that has nothing to do with the row.
- Only active members count: approved and not banned or disabled (app members must also be verified). New app members start unapproved unless the app changes its defaults.
- It reads another table as the person, so only the rows of that table the person can see count.

## AuthzSystemOnly

A limit: only work the system runs itself passes; it never lets a normal request in.

**Parameters**

No parameters.

**Use when**

- Create on append-only event, audit or usage tables that only the platform writes.

**Avoid when**

- Any operation people or agents must perform themselves.

## AuthzTemporal

Anyone who can use the table gets the row while it is inside its time window; it does not check who is asking.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `valid_from_field` | string (a column) |  |  | Column for start time (at least one of valid_from_field or valid_until_field required) |
| `valid_until_field` | string (a column) |  |  | Column for end time (at least one of valid_from_field or valid_until_field required) |
| `valid_from_inclusive` | boolean | `true` |  | Include start boundary |
| `valid_until_inclusive` | boolean | `false` |  | Include end boundary |

**Rules**

- Give `valid_from_field`, or `valid_until_field`.

**Use when**

- Limited-time or embargoed rows, inside AuthzComposite with a rule about people.

**Avoid when**

- As the only policy on an operation: anyone who can use the table passes during the window.

**Risks**

- It does not check who is asking: as the only policy on an operation, anyone who can use the table passes for matching rows.

## AuthzValueAllowed

Rows whose column holds an allowed value pass; it does not check who is asking.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `column` | string (a column) |  | yes | Column on the protected table to check |
| `allowed` | string (a column) or string or boolean or number or null[] |  | yes | Allowed values as a constant list, or a local column name containing the allowed values |
| `operator` | "in" or "any" or "overlap" or "contains" or "contained" |  | yes | Operator to use for the value check |

**Use when**

- The update check that limits what a row may change into, such as the allowed status values.
- Inside AuthzComposite, next to a rule about people.

**Avoid when**

- As the only policy on an operation.

**Risks**

- It does not check who is asking: as the only policy on an operation, anyone who can use the table passes for matching rows.

## AuthzValueExists

Rows that have a matching row in another table pass; who passes depends on the conditions you add.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `ref_table_id` | string |  |  | UUID of the referenced table (alternative to ref_schema/ref_table) |
| `ref_schema` | string |  |  | Schema of the referenced table (or use ref_table_id) |
| `ref_table` | string |  |  | Name of the referenced table (or use ref_table_id) |
| `ref_module` | object |  |  | Reference to a table an installed module generated, resolved during blueprint construction (alternative to ref_table_id / ref_schema + ref_table) |
| `join` | object[] |  | yes | Join conditions between the protected row and the referenced table |
| `conditions` | object[] or object |  |  | Optional higher-level condition JSON applied to the referenced table (row alias d) |
| `exists` | any or any |  |  | A further row that must exist in a third table, joined to the referenced row (alias b unless ref_alias says otherwise). |

**Rules**

- Give `ref_table_id`, or `ref_schema` and `ref_table`, or `ref_module`.

**Written by the backend:** `conditions_ast`, `protected_table_name`. A rule you write leaves them out.

**Use when**

- Access that follows a grant row in another table, with a condition that names the person.

**Avoid when**

- Plain team access: use a membership policy.

**Risks**

- With no condition about the person, anyone who can use the table passes for rows that have a match.

## AuthzValueMatch

Rows whose matching row in another table holds an allowed value pass; who passes depends on the conditions you add.

**Parameters**

| Parameter | Type | Default | Required | What it does |
|---|---|---|---|---|
| `ref_table_id` | string |  |  | UUID of the referenced table (alternative to ref_schema/ref_table) |
| `ref_schema` | string |  |  | Schema of the referenced table (or use ref_table_id) |
| `ref_table` | string |  |  | Name of the referenced table (or use ref_table_id) |
| `ref_module` | object |  |  | Reference to a table an installed module generated, resolved during blueprint construction (alternative to ref_table_id / ref_schema + ref_table) |
| `join` | object[] |  | yes | Join conditions between the protected row and the referenced table |
| `match` | object |  | yes | Value match on a referenced column |
| `conditions` | object[] or object |  |  | Optional higher-level condition JSON applied to the referenced table (row alias d) |
| `exists` | any or any |  |  | A further row that must exist in a third table, joined to the referenced row (alias b unless ref_alias says otherwise). |

**Rules**

- Give `ref_table_id`, or `ref_schema` and `ref_table`, or `ref_module`.

**Written by the backend:** `conditions_ast`, `outer_conditions`, `outer_conditions_ast`, `protected_table_name`. A rule you write leaves them out.

**Use when**

- Access that follows a value on a related row, such as the role on a grant row, with a condition that names the person.

**Avoid when**

- Plain team access: use a membership policy.

**Risks**

- With no condition about the person, anyone who can use the table passes for rows that have a match.
