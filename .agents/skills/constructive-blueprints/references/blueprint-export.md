# Blueprint Export

On backends with Blueprint export, the authenticated modules GraphQL API
exposes the read-only `exportBlueprint` query. Its backend contract is
`metaschema_modules_public.export_blueprint(database_id uuid, include_modules boolean DEFAULT true) → jsonb`.
Use the database ID of the **source** logical database, not a blueprint,
construction, or schema ID.

## Result

| Key | Meaning |
|-----|---------|
| `definition` | Canonical Blueprint definition reconstructed from live metadata, not a copy of the original authored document. It contains `tables` (possibly empty) and applicable sections for relations, indexes, constraints, full-text searches, and module configuration. |
| `table_hashes` | Map of table-entry keys to UUID-form fingerprints of the canonical table entries. |
| `definition_hash` | UUID-form fingerprint of the canonical definition, computed the same way as for a saved blueprint. It does not cover warnings. |
| `warnings` | Array of omitted objects, each with `kind`, `schema` (logical name or null), `name`, and `reason`. Empty if no warnings were produced. |

### What gets reconstructed

- Table provisioning records each applied node's type, parameters, position,
  and generated field IDs in `table_node_provision`. Construction records
  authored non-spatial relations and their provisioned outputs in
  `relation_provision`. Export uses these records to reconstruct nodes and
  relations without duplicating their generated fields or junction tables.
  It can also reconstruct spatial relations and some simple catalog foreign keys.
- `include_modules` defaults to `true`. Setting it to `false` omits
  module-backed table provisioning entries from `definition.tables`; it does
  **not** strip module endpoints from relations, module references from
  policies, or the separately exported configuration for entity types,
  storage, namespaces, functions, agents, and achievements. It does not turn
  off module-related warnings or remove the need for module read permissions.
- Supported policy references are translated to logical names or module
  coordinates. An unmappable policy reference or a remaining source catalog
  UUID (database, schema, table, or field) detected by the exporter fails the
  export, rather than producing a warning or returning that definition.

## Permissions and RLS

Export is `STABLE SECURITY INVOKER`, not `SECURITY DEFINER`. It runs with the
effective role and identity of the actual session. `PUBLIC` has no execute
grant; `authenticated` does. Execute permission alone is not enough: the
caller must have the underlying read grants and see the relevant rows under
RLS in `metaschema_public`, `metaschema_modules_public`, and the module
configuration tables read by the exporter. In particular, the two
provisioning registries have `SELECT` grants and membership policies for
`authenticated`, plus the `authenticated_client` lane policy for its claimed
database and platform rows.

If the database row is missing or hidden, both cases produce the same error:
`Blueprint export database … does not exist or is not visible`. A missing
required grant can produce a permission error, and a visible database does
not guarantee that every related row is visible. An anonymous caller cannot
execute the export. Verify access with the intended signed-in identity,
including an allowed source and a database that identity cannot see. Do not
retry with administrator, an RLS-bypassing role, or a definer wrapper.

## Review Before Reuse

This is not a backup of application records or a full-fidelity schema dump.
Warnings flag omissions such as functions, trigger attachments, views,
unsupported indexes or constraints, revoked grants, and custom storage bucket
configuration. An empty warning list does not certify completeness or secure
access on the target. Review the definition's grants, policies, RLS settings,
and module references before sharing or applying it.

To rebuild, use only the reviewed `definition` as the new Blueprint
definition, not the export wrapper. Make sure the target has the required
schemas and modules, account for omissions explicitly, then follow the normal
[construction flow](./blueprints.md#constructblueprintblueprintid-schemaid).
Wait for `constructed` and verify access on the target with its intended
roles.
