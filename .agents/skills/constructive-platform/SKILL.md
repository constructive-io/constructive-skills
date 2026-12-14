---
name: constructive-platform
description: "Platform core — services/schemas, deployment, server config, cloud functions, environment configuration, and the cnc CLI execution engine. Use when asked to 'deploy constructive', 'start the server', 'cnc server', 'GraphQL API', 'configure domains', 'cloud functions', 'Knative', 'env config', 'cnc api query', 'docker compose', 'set up service', 'API routing', 'services_public', or when working with server deployment or environment configuration."
metadata:
  author: constructive-io
  version: "1.0.0"
  user-invocable: "false"
---

# Constructive Platform

Server configuration, services/schemas, deployment, cloud functions, environment configuration, and the cnc CLI execution engine.

This is an operator/platform skill. Tenant application UI receives explicit public endpoints from its host; it must not use admin routing headers, derive sibling hosts, or fall through to operator APIs when RLS hides data. Use [`constructive-blocks`](../constructive-blocks/SKILL.md) for the tenant Console runtime.

## When to Apply

Use this skill when:

- Starting the Constructive GraphQL server or GraphiQL explorer
- Configuring services, APIs, domains, and schema grants
- Deploying with Docker Compose or building Docker images
- Writing Knative cloud functions
- Configuring environment variables and config files
- Using the cnc CLI for queries and context management

## Services & Schemas

- Create and configure API services, attach database schemas, set up domain/subdomain routing, and manage schema grants
- Entity hierarchy: Database > Schema > Api > ApiSchema, ApiModule, Domain, Site
- Full CRUD via ORM for Api, ApiSchema, ApiModule, Domain, SchemaGrant, and Site entities

See [services-schemas.md](./references/services-schemas.md) for details. See [services-schemas-entity-fields.md](./references/services-schemas-entity-fields.md) for the full field reference.

## Deployment

- Local development with Docker Compose (Postgres, MinIO, application servers)
- Database deployment with pgpm: bootstrap roles, deploy modules, verify, and revert
- Docker image build process: multi-stage build, CLI shims (`constructive`, `cnc`, `pgpm`)
- Makefile targets, environment variables, networking, and troubleshooting

See [deployment.md](./references/deployment.md) for details.

## Server Configuration

- Running the Constructive GraphQL server (`cnc server`), GraphiQL explorer (`cnc explorer`), and code generation (`cnc codegen`)
- Operator API routing modes: public (domain-based) vs private admin (header-based), Services API routing
- The schema-to-GraphQL pipeline: PostgreSQL schemas > PostGraphile introspection > GraphQL API, with codegen available as an optional custom-domain step

See [server-config.md](./references/server-config.md) for details.

## Cloud Functions

- Build and deploy Knative-style TypeScript HTTP cloud functions (email, webhooks, background jobs)
- Function handler pattern: `export default async (params, context) => { ... }` with GraphQL client access
- Direct database access via `pg-cache`, programmatic PGPM usage, Docker builds, and Kubernetes deployment

See [cloud-functions.md](./references/cloud-functions.md) for details.

## Environment Configuration

- Unified, type-safe environment configuration for all Constructive and PGPM projects
- Two packages: `@pgpmjs/env` (core) and `@constructive-io/graphql-env` (extends with GraphQL/API options)
- Merge hierarchy: defaults > config file > env vars > runtime overrides

See [env-config.md](./references/env-config.md) for details.

Sub-references:

- [env-defaults.md](./references/env-defaults.md) — Default values for all configuration options
- [env-vars.md](./references/env-vars.md) — Source file locations for env vars and types
- [env-config-file.md](./references/env-config-file.md) — Config file reference (`pgpm.json`)

## CNC CLI Execution Engine (`@constructive-io/cli` 10.4.0+)

- Run raw GraphQL across all 16 planes (`api`, `auth`, `modules`, `agent`, `compute`, `admin`, `usage`, `storage`, `objects`, `config`, `remote`, `app`, `app-auth`, `app-admin`, `app-usage`, `app-storage`) with `cnc api query`, `cnc api mutate`, `cnc api search`, and `cnc api describe`
- Person-managed backend contexts (`context list`, `add`, `use`, `remove`, `export`, `export-file`), stored in `~/.constructive`
- Sign-in, account security, databases, app members, and rows (`signup --confirm`, `login`, `whoami`, `status`, `logout`, `mfa`, `password`, `account delete`, `db create --with-site`, `db codegen`, `endpoints`, `table nodes`, `app members`, `records list`)

See [cnc-cli.md](./references/cnc-cli.md) for details.

## References

| File | Content |
|------|---------|
| [server-config.md](./references/server-config.md) | Server, explorer, API routing, schema pipeline |
| [services-schemas.md](./references/services-schemas.md) | Services, APIs, domains, schema grants |
| [services-schemas-entity-fields.md](./references/services-schemas-entity-fields.md) | Full field reference for services entities |
| [deployment.md](./references/deployment.md) | Docker Compose, pgpm deploy, image build |
| [cloud-functions.md](./references/cloud-functions.md) | Knative cloud functions |
| [env-config.md](./references/env-config.md) | Environment configuration overview |
| [env-config-file.md](./references/env-config-file.md) | Config file reference |
| [env-defaults.md](./references/env-defaults.md) | Default values |
| [env-vars.md](./references/env-vars.md) | Environment variable reference |
| [cnc-cli.md](./references/cnc-cli.md) | CNC CLI execution engine |

## Cross-References

- **Blueprints (definition format, presets, construction):** [`constructive-blueprints`](../constructive-blueprints/SKILL.md)
- **Auth (MFA, sessions, devices, service settings):** [`constructive-auth`](../constructive-auth/SKILL.md)
- **Security (Constructive Authz, RLS, storage policies):** [`constructive-security`](../constructive-security/SKILL.md)
- **Background jobs:** [`constructive-jobs`](../constructive-jobs/SKILL.md)
- **Code generation:** [`constructive-codegen`](../constructive-codegen/SKILL.md)
- **Tenant application registry/runtime:** [`constructive-blocks`](../constructive-blocks/SKILL.md)
