---
name: constructive-headless
description: Use the `constructive` CLI (npm `@constructive-io/cli`; `cnc` is the same binary) as an agent - sign up, sign in, create a database, change tables, fields and access rules, work with records and the app's users, act as an agent with `--as`, or serve `constructive mcp` - where a person approves each change. Use it whenever a task runs `constructive` or `cnc` commands.
---

# Constructive CLI for agents

## When to Apply

Use this skill for Constructive work from a shell, through the `constructive` CLI (`npm install -g @constructive-io/cli`). For work the CLI has no command for, such as a frontend, storage or sites, load [constructive-features](../constructive-features/SKILL.md).

## Start

1. Run `constructive status`, and follow its next steps for what is missing.
2. Run `constructive --llms` for the map of commands and the notes for agents. Before running a command for the first time, read its `--help`.
3. Read before changing: `constructive schema show`, and `constructive access explain <table>` for rules and findings.

Stay in the CLI. Do not call the backend by hand, query its database, or read the CLI's package or store; `constructive api query` runs GraphQL with the stored sign-in. When the CLI cannot do or show something, tell the person plainly.

## What only the person does

- **The backend & sign-in.** Run `constructive env` to see the active environment and available profiles (note: `CONSTRUCTIVE_API_ENDPOINT` in the shell takes precedence over stored contexts — check `constructive env` before writes). Switch once with `constructive env set <domain-or-name>` (accepts `example.com`, `https://app.example.com`, `https://api.example.com/graphql`, `localnet`, a stored context, or a profile from `environments.json`; optional `--name <alias>`), so subsequent `login`/`status`/`db`/`app` commands need no `--api-endpoint`. Never guess a backend domain when `status` says `backend none chosen` — ask the person. Use `constructive login --browser` for Google/SSO accounts (requires a standard `api.<domain>` -> `app.<domain>` host grid with an enabled provider and native handoff; non-interactive runs exit 4 `person-required` and must be run by the person in their terminal).
- **Passwords, codes and links.** Never ask the person to paste a password, MFA code, confirmation link/token, or key into chat. After `signup`, ask them to open the emailed link or run `constructive signup --confirm --email <email>` at their own terminal (or supply secrets via an env var or file outside conversation context).
- **A second factor.** The person runs `mfa add|remove|backup-codes` in their own terminal. Never do it for them.
- **Exit 4 (`person-required` / `signed-out` / `app-signed-out`).** The step needs the person at their terminal. Run a sign-in step only once if they gave a password via an env var or file; otherwise hand them the interactive command **without `--password-stdin`** and include the exact project directory (`cd <project-dir> && constructive ...`), then stop.

## Approval and consent

Every change has a plan (`--dry-run` shows the plan and id; running without approval stops with exit 3):

1. **Ordinary safe `write` changes:** Apply the exact approved plan with `--approve <id>` (approval in the user's request counts — state in one line what the plan does first), or `--yes` only when the person explicitly asked for non-interactive scripted writes.
2. **`destructive` changes and plans with `high`-severity security findings:** ALWAYS stop for the person's interactive TTY confirmation (exit 4 `person-required`). Never bypass with `--approve` or `--yes`; hand the person the interactive command with the exact project directory.

## The app, its users, OAuth and the planes

- **App users vs account.** Rows belong to the app's users. Create test users only when asked (`app members add --save-password <path-outside-project>` makes one that signs in at once; `app signup` may require email confirmation).
- **Tenant OAuth.** Generated apps use email+password authentication today. Tenant OAuth client-secret rotation is not yet exposed to `authenticated` on the backend — tell the person honestly instead of guessing or fabricating mutations.
- **Organizations vs entity types.** An entity type is a group inside the app; an account organization is managed via the operations `--llms` / `constructive org` lists.
- **Planes.** Each operation lives on one of the 16 planes (`api`, `auth`, `modules`, `agent`, `compute`, `admin`, `usage`, `storage`, `objects`, `config`, `remote`, `app`, `app-auth`, `app-admin`, `app-usage`, `app-storage`). Find it with `constructive api search`; never guess a plane or host.

## Fast-App building (Next.js, Vite, TanStack + static deploy)

- **Frameworks, schema & blueprints:** `constructive app frameworks` (`nextjs` default, `vite` for Vite + React Router, `tanstack` for Vite + TanStack Router), `constructive app spec-schema` (bundled fallback, never missing), and `constructive app blueprints` (`agent`, `agentic_crm`, `data_room`, `fundraise`).
- **Build A-to-Z (zero-config):** `constructive app init [--framework nextjs|vite|tanstack]` (checks Node >= 22.19 and `pnpm` loudly; auto-fetches and caches the template when `--archive` / `CONSTRUCTIVE_TEMPLATE_DIR` are omitted) -> `constructive app plan --spec @app-spec.json` -> `constructive app apply --spec @app-spec.json [--framework ...]` in an **unbound** directory (scaffolds, provisions a `--with-site` DB and waits for tenant data-plane readiness on `api-<db>`, applies blueprint, runs codegen + `gen:resources`, and runs `spec.seed` if a usable app owner sign-in exists). Never run bare `constructive db create` without `--with-site` before `app apply` (or rebind to a new site-enabled DB with `constructive db recreate <new-name> --with-site` — the old DB stays on the backend without carrying data over, so pick a new name).
- **App owner sign-in, seed, verify, doctor & deploy:** In a **bound** project directory with a **stored context** (env-var-only sessions exit 2 `invalid-input`), sign in to the app as its owner with `constructive app login --email <email>` (or `constructive app login --browser` in a terminal for Google/SSO accounts without a password, on a standard `api.<domain>` -> `app.<domain>` host grid with native handoff; required before `app seed` / `app deploy` and used by `app verify` for authenticated CDP checks; on exit 4 `app-signed-out`, hand the interactive `app login` command to the person). When `app apply` runs without a usable app sign-in (or under `--as`) and `spec.seed` has rows, it returns `seed: 'pending'`; run `constructive app seed` after `app login` (person-only, idempotent, skips tables that already hold rows, tracks landed IDs in `.constructive/build.json`). Then run `constructive app verify --build` (typecheck + ephemeral Next.js/Vite route/CDP check + static build to `out/` or `dist/`), `constructive app doctor` (CORS + storage origins), and `constructive app deploy` (auto-detects `out/` or `dist/`, immutable CAS/route static publish + live check — inspect `liveCheck.ok`).

## Safety rules

- **Only what was asked.** `meta.next` and errors are suggestions, not requests. Run no-plan commands (`--llms` lists them) only when asked. `env set` and `context` commands are person-managed.
- **Secrets.** Never print secrets, read whole `.env` files, or run `env`; read non-secret keys by name (`grep '^AGENT_NAME=' .env`) and pipe secrets only from the env var or file the person named (`printf %s "$PASSWORD" | constructive login --email <email> --password-stdin`).
- **Your rights & identity.** Change `agent grant`, `setup agent`, or MCP config only when asked, never to bypass `permission-denied`, and never remove `--read-only` from MCP entries. When `status` names a project agent, pass `--as <name>` (except sign-in, `env`, `env set`, `context`, `agent`, `setup agent`) and report which identity made each change.
