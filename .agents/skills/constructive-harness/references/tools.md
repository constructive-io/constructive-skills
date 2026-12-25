# Harness Tool Guide

The Constructive harness registers typed tools that own the entire database/schema/codegen path of a Constructive build. Check which tools your host registers before calling them. Never hand-write provisioning TypeScript, raw GraphQL mutations, blueprint definitions, or ad hoc SQL in place of a harness tool (see the bridge table at the end).

## Tool index by purpose

| Purpose | Tool(s) |
|---|---|
| Backend reachability + host CLIs | No tool; see [Preflight](#preflight) |
| Bootstrap a database for the project | `provision_database`; `replace_database` to bind a new, empty one in its place |
| Inspect the provisioned schema on the control plane (read-only) | `describe_schema` |
| Create entity tables with the rules you give them, grants and standard columns | `provision_blueprint` |
| Inspect or replace a table's access (rule types, what each rule checks) | `describe_policy_type`, `explain_access`, `set_access` |
| Add a relation between **existing** tables | `add_relation` |
| Table templates | `list_templates`, `apply_template`, `create_template`, `update_template`, `delete_template` |
| Evolve fields / drop tables | `create_field`, `update_field`, `delete_field`, `delete_table` |
| Insert data | `add_records`, where the host registers it; the agent CLI does not, so rows go in through the app and its generated SDK |
| Row-level security policies | `add_policies` |
| Scaffold `packages/app` + generate the typed SDK | `run_codegen` |

Start read-only: call `describe_schema` before schema mutations when you need current state. Prefer `provision_blueprint` for anything new; reserve the field/relation tools for evolving what already exists.

## Confirmation semantics

Mutating tools prompt the user for confirmation through the host automatically. Never ask for permission in chat text before calling one — just call it. A declined or skipped confirmation is an explicit "no", the user's deliberate decision, not a failure: never re-issue the declined call in the same run (a repeat is auto-blocked without asking the user again); continue the task without it, or say in one sentence what you can't do without it. A genuinely different call — another tool, or changed arguments for a new reason — is fine and will prompt normally. Keep responses short — a one-sentence confirmation after a tool succeeds, not a play-by-play.

## Preflight

There is no preflight tool. Check `pnpm --version`, and when reachability needs checking, send one unauthenticated `{ __typename }` POST to the configured platform GraphQL API endpoint. Do not guess an endpoint or send credentials for this probe.

- **When:** first turn in a Constructive project; before any backend-dependent step (`db-setup`, `provision-db`, `blueprint-schemas`, `sdk-codegen`, `frontend-scaffold`); after any unexpected backend failure; after `command not found: pnpm`.
- **Backend `down`:** treat as an external outage. Mark the current backend-dependent feature `blocked` in `feature_list.json` (`evidence: "BACKEND UNREACHABLE: <URL> …"`), tell the user plainly, and continue with non-backend work (`SERVER-001`, `LIFECYCLE-001`, `BLOCKED-PROCEED-001`). Never start, restart, kill, or install backend processes, and never instruct the user to — surface the outage like the network being down. No retry timers (`THRASH-001`).
- **Missing required CLI:** tell the user which CLI is missing and check again only after they confirm it is available. Never `npm install -g` around it.

In a workspace with the harness template bundle, a successful preflight is followed by `./.constructive/verify-feature.sh db-setup`.

## Workspace shell (the `pgpm-workspace` feature — files, not a tool)

The project root needs `pgpm.json` + `pnpm-workspace.yaml`. **Hand-write them; never run `pgpm init`** (`PGPM-001` — its CLI hangs in the non-TTY shell, and nothing in the harness needs it):

Use the kebab-case app slug from `.constructive/feature_list.json` (`brief.name`) when present, or set `SLUG` from your intake notes before running this block.

```bash
(
set -e
if [ -z "${SLUG:-}" ] && [ -f .constructive/feature_list.json ]; then
  SLUG="$(node -e 'console.log(require("./.constructive/feature_list.json").brief?.name ?? "")')"
fi
if ! [[ "${SLUG:-}" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "Set SLUG to the kebab-case app name from the brief or intake notes." >&2
  exit 1
fi
cat > pgpm.json <<EOF
{ "name": "$SLUG", "version": "0.0.1", "license": "UNLICENSED", "workspaces": ["packages/*"] }
EOF
cat > pnpm-workspace.yaml <<'EOF'
packages:
  - "packages/*"
EOF
pnpm install
)
```

Keep exactly `workspaces: ["packages/*"]` and the `packages/*` glob — downstream steps depend on those shapes. Do not add database modules or extra `packages/*` entries here. This feature is non-backend: it proceeds even during an outage (`BLOCKED-PROCEED-001`).

## Bootstrap — `provision_database`

One call creates and binds the project's database. The binding is `.constructive/project.json`: the database (id, name, owner), the backend it is on, and a provision request while one is pending. It names no endpoint and holds no secret, and `.constructive/.gitignore` keeps it out of version control.

- Call with `database_name` = the app slug from the brief (lowercase, URL-safe; it doubles as the subdomain — `SUBDOMAIN-001`). Ownership comes from the signed-in account; there is no owner email/password parameter.
- The tool calls `requestDatabase` on the platform API endpoint with a preset slug (default `b2b:storage`) or an explicit module list, then polls the provision ticket on the modules endpoint. The backend handles owner provisioning; the tool does not run membership or email SQL fixups. Do not rebuild this flow in scripts.
- **Idempotency (`PROVISION-RERUN-001`):** with the directory already bound, a live account-owned binding no-ops with a skip note; a dead binding or one owned by a different account errors and points at `replace_database`; an unreachable backend means retry later, never replace. Never edit `.constructive/project.json` by hand to force re-provisioning, and never re-run "to make sure".
- **Replace flow** (dead/foreign binding, or an explicit clean-rebuild ask — warn that records do not carry over): `replace_database` with the same `database_name`, which the person approves as a destructive change (the old binding is archived in the file; the old database is never deleted server-side) → `provision_blueprint` (the new database is empty) → `run_codegen`.

For the typed `provision_database` path, do not scaffold a `packages/provision` package, write a `create-db.ts`, or apply the SQL-only membership/email workarounds documented for the separate script-based provisioner.

## Schema — `provision_blueprint`

Goal shape: every app entity gets a table granted to `authenticated` and protected by an `AuthzEntityMembership` policy.

- In a templated project, collect entities from `feature_list.json` (`*-crud-ui` features carry an `entity` field) and cross-reference `BRIEF.md` for fields and relations. Without the template bundle, use the entity list, fields, and relationships from your intake notes; neither file is required. Normalize entity names to lowercase plural in either case.
- **All related tables in a SINGLE call** so relations construct together — for a small app that is one call for the whole schema.
- Follow the registered tool schema. Supply `table_name`, fields (bare-string types like `'text'` are fine), required/default markers, and any relations. Give each table its `policies`, each with its `$type`, `privileges` and `data`, for the intended access model: the tool adds no rule of its own, and a table with row security and no rule lets no one in. It adds the grants, the standard nodes and the Data nodes the rules need, then polls for construction.
- Never name a table `users` (built-in). For what each Data\*/Search\*/etc node module generates, load `constructive-blueprints` (see its `references/node-type-registry.md`).
- An `already exists` error means the table is constructed — verify instead of re-running (`THRASH-001`). Use `verify-feature.sh blueprint-schemas` when the verification scripts are available, or `describe_schema` to inspect the live schema. Never use psql (`SQL-001`).
- A relation that surfaces **after** tables exist: use `add_relation` (adds the FK column or junction table without recreating anything).

### Exporting an existing schema

Use the host's typed export tool if it registers one. The modules API's
`exportBlueprint` query is the backend capability, not a tool guaranteed to
be registered by the harness. If no export tool is available, use
`describe_schema` for inspection and report that Blueprint export is
unavailable in this host; do not substitute raw SQL or treat the schema
description as a reusable Blueprint. See the
[Blueprint export guide](../../constructive-blueprints/references/blueprint-export.md)
for caller permissions, warnings, and what to review before rebuilding.

## Policies — `add_policies`

`add_policies` adds `policies` (each a registry Authz `$type` with its `privileges` and `data`) to an existing table, and keeps the rules it has. A rule whose type reads columns that a Data node adds gets those columns when the table lacks them. `set_access` replaces every rule of a table instead. Call `describe_policy_type` for the types, and with one type for its parameters and the columns it needs, instead of relying on a list here.

For choosing the right type, config shapes, and permissive/restrictive composition, load `constructive-security` (Authz\* semantics, RLS, grants) and `constructive-access-control`. Rule of thumb: entity-scoped rows want `AuthzEntityMembership` (bound to the row's entity field), not an app-level gate.

## Data — `add_records`

Bulk-insert rows through the tool, where the host registers it. The agent CLI (`@agentic-kit/cli`) does not, since it has no tenant sign-in: there, rows go in through the app and its generated SDK. Omit server-defaulted columns (`id`, timestamps, entity columns the policies derive). Never insert via SQL or hand-rolled GraphQL.

## Codegen + app scaffold — `run_codegen`

One call, fully deterministic, idempotent (re-run after schema changes to regenerate). It owns, in order:

1. **Scaffolds `packages/app`** from the `constructive-app` template if missing (replaces `pgpm init` — `PGPM-001`). Never rename it away from `packages/app` — downstream paths and verify scripts hard-code it.
2. Writes the root `pnpm-workspace.yaml` with the hoisted `overrides: { graphql: … }` so a single `graphql`/`grafast` resolves (`PNPM-GRAPHQL-OVERRIDE-001` — otherwise codegen dies with `Cannot find module 'graphile-connection-filter'`).
3. Pins `@constructive-io/graphql-codegen` to `latest` and runs one clean `pnpm install`, tolerating exactly the `ERR_PNPM_IGNORED_BUILDS` non-zero exit (`PNPM-BUILDS-001`).
4. Runs codegen with `NEXT_PUBLIC_DB_NAME` plus `CODEGEN_*_ENDPOINT`/`CODEGEN_*_HOST` in the child env — the per-DB vhosts (`admin-<db>`, `auth-<db>`, `api-<db>`) are derived from the backend that owns the binding (`.env API_ENDPOINT` pin), so they are correct on remote backends too, never localhost-only (`SUBDOMAIN-001`). It also writes the matching `NEXT_PUBLIC_*_ENDPOINT` overrides into `packages/app/.env.local` for the dev server. Never hand-edit these to "fix" an endpoint — re-run the tool. Transient `Connection reset` during introspection is retried internally (`CODEGEN-RETRY-001`).
5. Normalizes SDK directory barrels (`./hooks` → `./hooks/index`) for Turbopack (`TURBOPACK-BARREL-001`). Never hand-patch barrels or disable Turbopack — re-run the tool.

On failure, read the message and fix the root cause — never hand-run install/codegen commands. "No `hooks/orm/types` generated" means the database has no entity tables: fix `blueprint-schemas`, then re-run.

**Outage protocol (`CODEGEN-OUTAGE-001`):** a connection reset that survives internal retries returns a `BACKEND OUTAGE` failure. Check backend reachability once as described in [Preflight](#preflight). Report the blocker; if using the orchestrator, mark `sdk-codegen` `blocked`. Do not repeatedly call `run_codegen` (`THRASH-001`).

## After codegen — frontend bring-up (the `frontend-scaffold` feature)

`run_codegen` already materialized `packages/app`, wrote `packages/app/.env.local`, and generated `packages/app/src/graphql/sdk/{admin,auth,app}/`. Treat those as inputs — never delete them to "regenerate cleanly" (`PROVISION-RERUN-001`). This feature only wires and launches:

1. **Preflight:** `packages/app`, `packages/app/.env.local`, and `packages/app/src/graphql/sdk/app` must exist; if not, re-run `sdk-codegen` — don't patch here (`THRASH-001`).
2. **Workspace:** the `packages/*` glob in `pnpm-workspace.yaml` already covers `packages/app`; only append an explicit entry if the glob is missing.
3. **Install:** `pnpm install`. `ERR_PNPM_IGNORED_BUILDS` / `"pnpm" field … no longer read` warnings are benign (`PNPM-BUILDS-001`); on genuine peer-dep errors regenerate the lockfile (`rm pnpm-lock.yaml && pnpm install`), never add `--strict-peer-dependencies=false`.
4. **Dev server on :3011** (the port is baked into the boilerplate and verify script — first check if port 3011 is already listening with `lsof -i :3011`; if this project's dev server is already running there, reuse it; if an unrelated process holds the port, stop and ask the user to free port 3011 or confirm an alternate port — never force-kill unknown processes):

```bash
nohup bash -c 'cd packages/app && pnpm dev' > /tmp/next-dev.log 2>&1 &
for i in $(seq 1 60); do
  S="$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3011 2>/dev/null || echo 000)"
  [ "$S" = "200" ] && break; sleep 1
done
curl -fsS http://localhost:3011 | grep -q '<title' || echo "FAIL: no HTML — check /tmp/next-dev.log"
```

The `nohup … &` + log-redirect pattern applies to every long-running per-build process you launch (the host terminates orphaned children when the session ends otherwise). It never applies to the backend (`LIFECYCLE-001`). A `Can't resolve './hooks'` compile error is `TURBOPACK-BARREL-001` → re-run `run_codegen`; any other missing export means codegen output is incomplete → back to `sdk-codegen`. Keep the template's auth/org components — CRUD work assumes those routes exist (`UI-001`).

## Generated SDK usage notes (CRUD features)

- Read the `@example` block at the top of each generated `useX*Query`/`useX*Mutation` file — never guess `select`/`data`/`patch` shapes. The update patch parameter is `${entity}Patch`, not `patch`.
- Delete mutations require an explicit `select`: `{ where: { id }, select: { id: true } }` (`CODEGEN-001`).
- `orderBy` only offers `ID_ASC`/`ID_DESC`/`PRIMARY_KEY_*`/`NATURAL` unless you provisioned an index; `DataEntityMembership` UUIDs are time-ordered, so `ID_ASC` is oldest-first.
- Nullable text fields come back `string | null | undefined` — coerce with `?? ''` for form state; don't widen column types.
- No `confirm()`/`alert()`/`prompt()` in renderer code (`UI-001`) — use the template's Stack cards or `AlertDialog`, and the template's `@/components/ui/*` primitives, never `@constructive-io/ui/*`.

## Harness rule IDs

These IDs are cited by tool block messages and the sections above; platform-wide IDs (TS-001, CODEGEN-001, SERVER-001, PGPM-001, THRASH-001, SQL-001, …) live in `constructive-gotchas`.

| ID | Rule |
|---|---|
| `UI-001` | No browser `confirm()`/`alert()`/`prompt()` in renderer code; use the template's Stack/AlertDialog primitives, not `@constructive-io/ui/*`. |
| `LIFECYCLE-001` | Backend processes are a remote dependency — never start/restart/kill/install them; per-build artifacts (app DB, dev server, generated code) are yours. |
| `BLOCKED-PROCEED-001` | `BACKEND UNREACHABLE` blocks only backend-dependent features (`db-setup`, `provision-db`, `blueprint-schemas`, `sdk-codegen`, `frontend-scaffold`); keep working everything else. |
| `SCHEMA-001` | No raw `CREATE SCHEMA`/`ALTER TABLE` DDL outside deploy SQL — the schema tools own DDL. |
| `PROVISION-API-001` | Request provisioning on the platform API endpoint and poll the ticket on the modules endpoint. |
| `SUBDOMAIN-001` | `subdomain = database_name` keeps per-DB endpoints (`auth-<db>`, `api-<db>`, `app-<db>`) deterministic; `run_codegen` derives them from `NEXT_PUBLIC_DB_NAME` + the binding's `API_ENDPOINT`, on any backend. |
| `PROVISION-RERUN-001` | `provision_database` is idempotent on binding liveness + account ownership; `replace_database` is the only sanctioned rebuild path. |
| `CODEGEN-RETRY-001` | Transient introspection connection-resets are retried inside `run_codegen`; not yours to handle. |
| `CODEGEN-OUTAGE-001` | After repeated resets, check backend reachability once, report the blocker, and stop — never loop the tool. |
| `PNPM-GRAPHQL-OVERRIDE-001` | The root-workspace `graphql` override (written by `run_codegen`) is what keeps a single `grafast`; don't remove it. |
| `PNPM-BUILDS-001` | `ERR_PNPM_IGNORED_BUILDS` exits non-zero but the install succeeded; don't chase it. |
| `TURBOPACK-BARREL-001` | Turbopack can't resolve directory barrels; `run_codegen`'s normalization pass fixes the SDK tree — re-run it, never hand-patch. |

## Bridge: script-era docs → harness tools

Some `constructive-*` docs were written for a script-driven repo. Wherever they say the left column, do the right column:

| Script-era prose says | Under the Constructive harness, do |
|---|---|
| Run `scaffold-provision.mjs` / provision script templates / `packages/provision` | `provision_database`, then `provision_blueprint` |
| Hand-write a `BlueprintDefinition` / raw GraphQL provisioning mutations | `provision_blueprint` (use the registered tool schema) |
| Run `pgpm init` / pgpm scaffolding | Hand-write the two workspace-shell files; `run_codegen` scaffolds `packages/app` |
| Run codegen scripts / `pnpm codegen` by hand / edit codegen config | `run_codegen` |
| Inspect or fix via `psql` / ad hoc SQL | `describe_schema`, the schema tools, `verify-feature.sh` |
| Check backend reachability | Follow [Preflight](#preflight) for your host |
| Apply RLS/policies via SQL or scripts | `add_policies` (supported types) or the policies UI |
| Seed data via SQL/scripts | `add_records` where the host registers it, else the app and its generated SDK |
