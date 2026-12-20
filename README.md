# Constructive Skills

<p align="center" width="100%">
  <img height="150" src="https://raw.githubusercontent.com/constructive-io/constructive/refs/heads/main/assets/logo.svg" />
</p>

A collection of skills for AI coding agents working with [Constructive](https://constructive.io) tooling. Skills cover application feature packs, Console Kit, PostgreSQL development, authorization, GraphQL workflows, and platform operations.

Skills follow the [Agent Skills](https://agentskills.io/) format.

## Installation

Install only the specific skill(s) your workflow needs (start with `constructive-headless` for CLI-driven agent work):

```bash
npx skills add constructive-io/constructive-skills --skill constructive-headless -y
```

Add additional domain skills individually as needed:

```bash
npx skills add constructive-io/constructive-skills --skill constructive-security -y
```

Never install every skill with a wildcard selector — targeted installs keep agent context lean and prevent operator-only instructions from loading into app-builder sessions.

## Available Skills

Skills are organized into 35 focused skills. Every skill has a `SKILL.md`, with references and executable helpers where useful.

| Skill | Description |
|-------|-------------|
| [`constructive-headless`](.agents/skills/constructive-headless/SKILL.md) | Use the `constructive` CLI as an agent — how to start, the plan and approval path for changes, and the rules for sign-in, secrets and agent rights |
| `constructive-features` | Intent router — maps application capabilities to Blocks feature packs and the domain skill that explains the underlying behavior |
| `constructive-blocks` | Constructive Blocks — feature packs, Console Kit, registry installation, tenant descriptors, capability discovery, and runtime contracts |
| `constructive-builder` | Agent-driven tenant frontend harness — assembles and acceptance-checks Blocks against an existing app workspace and already-provisioned tenant |
| `constructive-blueprints` | Declarative schema definition — blueprints, node type registry, presets |
| `constructive-blueprint-authoring` | Secure blueprint authoring and instant authz proof feedback with `cnc verify-authz` (static invariants, proof certificates, live Safegres checks) |
| `constructive-auth` | Identity, login, sessions, MFA, devices, auth settings |
| `constructive-principals` | Scoped identities for API keys, agents, and service accounts |
| `constructive-security` | Authorization — the registry Authz nodes (`AuthzHumanOnly` among them), RLS, grants, and storage policies. |
| `constructive-access-control` | Roles, capabilities, profiles, grants, memberships, and hierarchy |
| `constructive-entities` | Multi-tenancy — entity types, memberships, invites, entity-scoped storage |
| `constructive-data-modeling` | Tables, fields, relations, constraints, indexes, database provisioning |
| `constructive-billing` | Billing, limits, plans, credits, feature flags, meters |
| `constructive-storage` | Uploads, buckets, presigned URLs, file lifecycle, upload-client |
| `constructive-sites` | Sites — static sites, release manifests and rollback, named previews, versioned pages, Mantra auth pages, content presets, mobile app links and deep links (SDK ORM) |
| `constructive-search` | All search strategies — tsvector, BM25, trigram, pgvector, PostGIS, unified composite |
| `constructive-agents` | AI — agent module, LLM providers, RAG pipelines, embeddings, agentic-kit |
| `constructive-events` | EventTracker, achievements, referrals, invite virality, gamification |
| `constructive-notifications` | Inbox, delivery, channels, preferences, suppression, and message lifecycle |
| `constructive-realtime` | Subscriptions, change_log, CursorTracker |
| `constructive-jobs` | Background jobs — JobTrigger, Process* wrappers, Knative worker, scheduling |
| `constructive-flow-graphs` | Graph module + merkle store (SDK-authorable) with FBP spec links |
| `constructive-i18n` | Internationalization — DataI18n, multilingual search, lang_column, i18n_module |
| `constructive-functions` | Customer-authored functions & trigger attachments — `db.function` (sql/plpgsql/trigger kinds, validated `bodyAst`, `apiExposed`), `db.trigger` attachments (`events`, `whenAst`) |
| `constructive-history` | Row history — DataHistory version tables, retention/partitioning, graphile-history (history, versionAt, versionsBetween, restore) |
| `constructive-frontend` | Constructive UI primitives, visual composition, CRUD Stack cards, and custom domain UI patterns |
| `constructive-codegen` | Optional generated clients for stable, custom domain UI and server workflows |
| `constructive-orm` | Optional generated ORM patterns for stable custom-domain schemas |
| `constructive-hooks` | Optional generated React Query hook patterns for fixed endpoints |
| `constructive-platform` | Server config, services, domains, deployment, env, cloud functions, cnc CLI |
| `constructive-architecture` | Platform model, endpoint map, and provisioning and authorization concepts |
| `constructive-gotchas` | Stable rule IDs for common build failures |
| `constructive-harness` | Agent workflow and typed build tools |
| `constructive-secrets-config` | Secret stores, config realms, site domains, and email |
| `constructive-troubleshooting` | Diagnose failures by error and build phase |

### Skills in Other Repos

These are entry points; browse the [Constructive skill tree](https://github.com/constructive-io/constructive/tree/main/.agents/skills) or the [Constructive DB skill tree](https://github.com/constructive-io/constructive-db/tree/main/.agents/skills) for the full source-repository inventories.

| Skill | Repo | Description |
|-------|------|-------------|
| `pgpm` | [constructive-io/constructive](https://github.com/constructive-io/constructive) | PostgreSQL Package Manager — migrations, CLI, Docker, CI/CD, starter kits |
| `constructive-pnpm` | [constructive-io/constructive](https://github.com/constructive-io/constructive) | PNPM workspace management, dist-folder publishing |
| `constructive-setup` | [constructive-io/constructive](https://github.com/constructive-io/constructive) | Monorepo setup, local dev environment |
| `constructive-testing` | [constructive-io/constructive](https://github.com/constructive-io/constructive) | All test frameworks (pgsql-test, drizzle-orm-test, supabase-test) |
| `constructive-cli` | [constructive-io/constructive](https://github.com/constructive-io/constructive) | Generated CLI commands, scaffolding |
| `graphile-search` | [constructive-io/constructive](https://github.com/constructive-io/constructive) | Unified search plugin internals |
| `constructive-starter-kits`, `pgpm-migration-bundle`, `pgpm-projections`, `ephemeral-pgpm-fixtures` | [Constructive skills](https://github.com/constructive-io/constructive/tree/main/.agents/skills) | Scaffolding, migrations, projections, and test fixtures |
| `graphile-meta`, `graphile-postgis`, `graphile-file-urls`, `query-builder`, `safegres` | [Constructive skills](https://github.com/constructive-io/constructive/tree/main/.agents/skills) | Graphile plugins and query tooling |
| `dev-utils` | [constructive-io/dev-utils](https://github.com/constructive-io/dev-utils) | CLI framework (inquirerer, yanse, appStash) and 25+ packages |
| `fbp` | [constructive-io/fbp](https://github.com/constructive-io/fbp/tree/main/.agents/skills/fbp) | Flow-Based Programming — types, spec, evaluator, graph editor |
| `orm-<target>`, `cli-<target>`, `hooks-<target>` | [constructive-io/constructive](https://github.com/constructive-io/constructive/tree/main/.agents/skills) | Generated per-API-target ORM / CLI / React Query hook references (`admin`, `agent`, `api`, `auth`, `compute`, `config`, `infra`, `modules`, `objects`, `remote`, `storage`, `usage`) — regenerated by codegen, never hand-edited |
| `sdk-scope-syntax` | [constructive-io/constructive-db](https://github.com/constructive-io/constructive-db) | Tenant (`db.site`) vs on-prem/platform (`db.platformSite`) lane naming in the ORM |
| `compute-dev-loop`, `compute-sync-functions`, `compute-async-jobs`, `spinning-up` | [constructive-io/constructive-db](https://github.com/constructive-io/constructive-db) | Local compute stack — `fun` CLI, function handlers, sync gateway, app_jobs worker, webhooks |
| `resources-installations` | [constructive-io/constructive-db](https://github.com/constructive-io/constructive-db) | Resource definitions vs installations vs live resources; reconciler projection into Kubernetes |
| `constructive-db-*` | [constructive-io/constructive-db](https://github.com/constructive-io/constructive-db) | SQL-level internals twins of the skills here (`-security`, `-storage`, `-jobs`, `-history`, `-i18n`, `-notifications`, `-principals`, `-billing-limits`, `-data`, `-modules`, `-search`, `-errors`, `-secrets`, `-access-modes`, `-local-k8s`, `-testing`, `-codegen`, `-glossary`) |

## Usage

Skills are automatically available to AI agents once installed. The agent will use them when relevant tasks are detected.

**Examples:**
```
Deploy my database changes with pgpm

Write a test for my RLS policy

Generate GraphQL hooks for my PostGraphile endpoint

Install the b2b-storage Console Kit preset for this tenant

Set up authorization with Constructive Authz
```

## Skill Structure

Skills are located at `.agents/skills/` following the [Agent Skills](https://agentskills.io/) standard, making them auto-discoverable by Devin, Claude Code, Cursor, Copilot, and other compatible agents.

Each skill contains a `SKILL.md` following the Agent Skills format. A skill may also include focused `references/` and deterministic `scripts/` loaded only when needed.

## Development

See [AGENTS.md](./AGENTS.md) for guidance on creating new skills for this repository.

## License

MIT
