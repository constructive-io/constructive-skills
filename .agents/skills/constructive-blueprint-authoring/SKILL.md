---
name: constructive-blueprint-authoring
description: Author secure Constructive blueprints with instant authorization proof feedback using `cnc verify-authz` (`constructive verify-authz`). Use when writing or editing `blueprint.json` policies, verifying proof certificates (`verification-certificate.json`), preventing cross-tenant OR leaks or allow-all writes, checking org-scoped isolation, or cross-checking a live database catalog with Safegres.
compatibility: Node.js >= 22, @constructive-io/cli (`cnc` / `constructive`)
metadata:
  author: constructive-io
  version: "1.0.0"
---

# Constructive Blueprint Authoring & Authz Verification

Author declarative Constructive blueprints with an instant, zero-database authorization proof loop. Run `cnc verify-authz` after every policy edit to catch cross-tenant leaks, unsafe write policies, non-monotonic rules, and certificate or live-catalog drift before provisioning.

## When to Apply

Use this skill whenever you:
- Create or modify tables, relations, or `policies` in a Constructive `blueprint.json` or `definition.json`.
- Need to verify that multi-tenant policies enforce organization-scoped isolation (`--require-org-scoped`).
- Validate a machine-readable `verification-certificate.json` alongside a blueprint.
- Cross-check a deployed PostgreSQL catalog against a blueprint or certificate (`--live`).
- Fix an `authz-verification-failed` finding reported by `cnc verify-authz`.

## The Instant Proof Feedback Loop

Run `cnc verify-authz` after **every** policy change in your blueprint:

```bash
# 1. Fast static check (auto-detects sibling verification-certificate.json if present)
cnc verify-authz ./blueprint.json

# 2. Strict multi-tenant org-isolation check
cnc verify-authz ./blueprint.json --require-org-scoped

# 3. Structured JSON output for agent loops and CI
cnc verify-authz ./blueprint.json --require-org-scoped --json

# 4. Optional live catalog cross-check against a deployed database (via Safegres)
cnc verify-authz ./blueprint.json --live --database mydb --pg-schema app_public
```

If you pass a directory (`cnc verify-authz ./my-blueprint`), the CLI automatically resolves `blueprint.json` (or `definition.json`) and any sibling `verification-certificate.json`.

Exit codes:
- `0` — all enabled trust boundaries passed.
- `1` (`authz-verification-failed`) — one or more blocking findings (`critical`, `high`, or `error`); fix the policy or regenerate the certificate and re-run.

## The Three Trust Boundaries

`cnc verify-authz` reports a **Trust Boundaries** table covering three independent layers:

| Layer | What It Checks | Requires DB? |
|-------|----------------|--------------|
| **Static Policy Analysis** | Compiles every user table's `(role, privilege, phase)` policy bucket into a boolean AST and verifies 6 security invariants. | No |
| **Proof Certificate** | Verifies canonical JSON SHA-256 integrity (`CERT1`) and confirms `definitionSha256` matches the current blueprint (`CERT_DIGEST_MISMATCH`). | No |
| **Live Catalog Cross-Check** | Parses live `pg_policy` expressions with `pgsql-parser` and checks `relrowsecurity`, policy ASTs, and effective role grants via Safegres (`CERT2`–`CERT6`). | Yes (`--live`) |

## Safe Blueprint Policy Patterns

Always author authorization through Constructive Authz nodes in blueprint JSON — never hand-written SQL.

### 1. Multi-Tenant Organization Table (Recommended Default)

Use `AuthzEntityMembership` for org-wide reads/creates and `AuthzMemberOwner` for owner-only edits/deletes. `AuthzMemberOwner` checks **both** active org membership and row ownership in one node, so a removed org member immediately loses access.

```json
{
  "name": "org-crm",
  "definition": {
    "modules": [
      { "name": "org_memberships", "type": "entity_membership" }
    ],
    "tables": [
      {
        "table_name": "contacts",
        "fields": [
          { "name": "organization_id", "type": "uuid", "is_required": true },
          { "name": "owner_id", "type": "uuid", "is_required": true },
          { "name": "email", "type": "text", "is_required": true }
        ],
        "policies": [
          {
            "$type": "AuthzEntityMembership",
            "privileges": ["select", "insert"],
            "data": {
              "membership_type": 2,
              "entity_field": "organization_id"
            }
          },
          {
            "$type": "AuthzMemberOwner",
            "privileges": ["update", "delete"],
            "data": {
              "membership_type": 2,
              "entity_field": "organization_id",
              "owned_by_field": "owner_id"
            }
          }
        ]
      }
    ]
  }
}
```

### 2. Child Table Inheriting Parent Organization Scope

For child tables without a direct `organization_id` column, use `AuthzRelatedEntityMembership` or `AuthzRelatedMemberOwner` so tenant isolation follows the foreign key (`entity_field`) to the parent table (`obj_schema`, `obj_table`, `obj_field`):

```json
{
  "$type": "AuthzRelatedEntityMembership",
  "privileges": ["select", "insert", "update", "delete"],
  "data": {
    "entity_field": "contact_id",
    "membership_type": 2,
    "obj_schema": "app_public",
    "obj_table": "contacts",
    "obj_field": "organization_id"
  }
}
```

### 3. Public Read with Owner-Scoped Writes

`AuthzAllowAll` is allowed for `select` on intentionally public tables, but **never** on `insert`, `update`, or `delete`:

```json
{
  "table_name": "articles",
  "policies": [
    { "$type": "AuthzAllowAll", "privileges": ["select"] },
    {
      "$type": "AuthzDirectOwner",
      "privileges": ["insert", "update", "delete"],
      "data": { "owned_by_field": "author_id" }
    }
  ]
}
```

## Anti-Patterns Caught Automatically

### Cross-Tenant OR Leak (`CROSS_TENANT_OR_LEAK`)

Permissive policies on the same `(table, role, privilege)` are combined with **OR**. Putting `AuthzEntityMembership` and bare `AuthzDirectOwner` in the same permissive bucket lets a user who was **removed** from the organization keep accessing rows they previously owned:

```json
// BAD — triggers CROSS_TENANT_OR_LEAK
"policies": [
  { "$type": "AuthzEntityMembership", "privileges": ["select"], "data": { "membership_type": 2, "entity_field": "organization_id" } },
  { "$type": "AuthzDirectOwner", "privileges": ["select"], "data": { "owned_by_field": "owner_id" } }
]
```

**Fix:** Replace the pair with `AuthzMemberOwner` (which requires active membership AND ownership), or use `AuthzEntityMembership` alone if all org members should read the table.

### Unconditional Write (`ALLOW_ALL_WRITE`)

Never put `AuthzAllowAll` on `insert`, `update`, or `delete`. Scope writes with `AuthzDirectOwner`, `AuthzEntityMembership`, or `AuthzMemberOwner`.

### Negated / Non-Monotonic Policies (`NON_MONOTONIC_POLICY`)

Avoid `NOT` composites in policy expressions; negation breaks grant-revocation monotonicity. Prefer positive membership/capability checks or restrictive `AuthzDenyAll` / `AuthzNotReadOnly` policies.

### Missing Table Policies (`NO_POLICIES_ON_USER_TABLE`)

Every user-defined table must declare at least one policy. System tables provisioned by built-in modules (e.g. `entity_membership`, `storage_module`) are recognized automatically.

## Findings Reference

| Code | Layer | Severity | Meaning & Fix |
|------|-------|----------|---------------|
| `CROSS_TENANT_OR_LEAK` | Static | `error` | Permissive OR combines org membership with an unscoped rule (such as bare `AuthzDirectOwner`). Replace with `AuthzMemberOwner` or `AuthzRelatedMemberOwner`. |
| `ALLOW_ALL_WRITE` | Static | `error` | A write privilege (`insert`, `update`, `delete`) simplifies to `AuthzAllowAll`. Scope writes to owners or org members. |
| `NO_POLICIES_ON_USER_TABLE` | Static | `error` | User table has no authorization policies. Add policies for each allowed privilege. |
| `UNREGISTERED_AUTHZ_NODE` | Static | `error` | Unknown `$type` not in `node-type-registry`. Run `cnc access types` to list valid Authz nodes. |
| `NOT_ORG_SCOPED` | Static | `error` | With `--require-org-scoped`, policy does not enforce org membership (`--org-membership-type`, default `2`). Use `AuthzEntityMembership`, `AuthzMemberOwner`, `AuthzRelatedEntityMembership`, or `AuthzRelatedMemberOwner`. |
| `NON_MONOTONIC_POLICY` | Static | `warning` | Policy uses `NOT` negation. Replace with positive capability/membership checks or restrictive `AuthzDenyAll`. |
| `CERT1` | Certificate | `critical` | Certificate schema, SHA-256 digest, or `verified` status is invalid. Regenerate `verification-certificate.json`. |
| `CERT_DIGEST_MISMATCH` | Certificate | `critical` | Blueprint changed after the certificate was emitted (`definitionSha256` mismatch). Re-emit the certificate for the current blueprint. |
| `CERT2` | Live (`--live`) | `critical` | Certified table is missing or has RLS disabled in PostgreSQL. Re-apply the blueprint so RLS is enabled. |
| `CERT3` | Live (`--live`) | `high` | Certified `(table, role, privilege, phase)` lacks a valid, parseable `pg_policy` clause. Re-deploy blueprint policies. |
| `CERT4` | Live (`--live`) | `high` | Table grants an effective RLS privilege to a role not attested in the certificate. Revoke the extra grant or pass `--ignore-role` for expected owner roles. |
| `CERT5` | Live (`--live`) | `critical` | Matching `pg_policy` clause is trivially permissive (`USING (true)` / `WITH CHECK (true)`) when the certificate does not attest `allowUnconditional: true`. Re-deploy the compiled scoped predicate. |
| `CERT6` | Live (`--live`) | `high` | Matching `pg_policy` clause passes a table column into a function call (e.g. `is_org_member(organization_id)`), forcing per-row evaluation instead of Constructive's inline `col = ANY (ARRAY(SELECT ... WHERE actor_id = (SELECT ...)))` InitPlan predicate. Author policies via Authz nodes rather than hand-written per-row helper functions. |

## Related Skills

- `constructive-blueprints` — full blueprint JSON schema, module presets, and node type registry.
- `constructive-security` — deep reference for all 27 registry Authz nodes, capabilities, and storage policies.
- `constructive-access-control` — roles, profiles, memberships, and entity-scoped authorization.
- `constructive-headless` — using `cnc` (`constructive`) CLI commands as an agent.

Install this skill individually:

```bash
npx skills add constructive-io/constructive-skills --skill constructive-blueprint-authoring -y
```
