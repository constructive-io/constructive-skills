---
name: cnc-execution-engine
description: Run raw GraphQL against Constructive APIs, and manage backend contexts, sign-in, MFA, passwords, databases, app members, and records with the cnc (constructive) CLI. Use when asked to "run a query", "execute GraphQL", "set up an API context", "sign in from the CLI", "switch backends", or when working with Constructive GraphQL APIs from a terminal.
compatibility: Node.js 22.19.0+, @constructive-io/cli 10.7.0+
metadata:
  author: constructive-io
  version: "2.1.0"
---

# CNC Execution Engine

`cnc` and `constructive` are the same binary (`@constructive-io/cli` 10.7.0+, Node.js 22.19.0+). The examples use `constructive`, as its help and next steps do. This page covers backend contexts, sign-in, account security, databases, app members, records, and raw GraphQL across all 16 planes. For the exact commands of the installed version, ask the CLI: `constructive --llms` lists every command, `constructive <command> --help` shows its flags and examples, and `constructive <command> --schema` prints its input as JSON Schema. To work as an agent in a project, follow [constructive-headless](../../constructive-headless/SKILL.md).

## When to Apply

Use this page when:
- Running a GraphQL query or mutation against any of the 16 Constructive planes from a terminal
- Adding, switching, exporting, or removing backend contexts (dev, staging, prod)
- Signing up, signing in, managing MFA/passwords, or checking the session
- Provisioning databases (`db create`, `db codegen`, `endpoints`), inspecting table nodes (`table nodes`), managing app members (`app members`), or querying rows (`records list`)
- Finding a type or a field in the schema of a plane

## Quick Start

```bash
# Sign in at a terminal (password is prompted interactively; stores the session and activates the context)
constructive login --api-endpoint https://api.example.com/graphql --email you@example.com

# Check the backend, account, server version, and bound database, then run a query
constructive status
constructive api query 'query { __typename }'
```

From a non-interactive script, passwords come from stdin (`--password-stdin`), never as a flag value. An agent runs sign-in only when asked, piping from an env var or file the person named outside conversation context (never paste passwords, links, or codes in chat).

```bash
printf %s "$PASSWORD" | constructive login --email you@example.com --password-stdin
```

## Contexts (Person-Managed)

A context is one backend: its `api`, `auth`, `modules`, `agent`, and `compute` endpoints. Contexts are kept in the shared Constructive store (see [Store](#store)).

> **Person-managed:** `env`, `env set`, and all `context` commands always act as the person and refuse `--as`. Agents should not add, switch, or remove environments or contexts unless the person explicitly requests it.

| Command | What it does |
|---------|--------------|
| `constructive env` | Show the active backend environment (including any `CONSTRUCTIVE_API_ENDPOINT` override) and list stored contexts plus available profiles from `environments.json` / `localnet`. |
| `constructive env set <target> [--name <alias>]` | Save and activate a backend environment in one step (`example.com`, `https://app.example.com`, `https://api.example.com/graphql`, `localnet`, a stored context, or an `environments.json` profile) so later commands need no `--api-endpoint`. Warns if `CONSTRUCTIVE_API_ENDPOINT` in the shell overrides the selection (e.g., points to a different backend or is invalid). |
| `constructive context list` | List stored contexts with their `status`: `complete`, `incomplete` (`missing` names missing planes), `invalid`, or `invalid-name`, plus the `repair` step. |
| `constructive context add <api-endpoint> [--use]` | Store a backend under its domain name (`api.example.com` → `example.com`) or `--name`. Hosts starting with `api.` derive the other planes automatically; other hosts pass `--auth-endpoint`, `--modules-endpoint`, `--agent-endpoint`, and `--compute-endpoint`. Pass `--use` to activate immediately. |
| `constructive context use <name>` | Make a context active (also resolves `localnet`, `environments.json` profiles, and bare domains automatically). |
| `constructive context remove <name>` | Sign out of the context's stored session first, then remove it. Refuses while agents exist under the context (`context-in-use`), listing `agent delete` steps first. |
| `constructive context export` | Read-only: print the embedded endpoints context for the bound database on stdout (`--network` or `--context` picks the network). Makes no backend request. |
| `constructive context export-file <path>` | Planned change: write the exported endpoints context to `<path>` for a build to read. |

Pass `--context <name>` on any command to target another context for one run without switching.

## Sign-in & Account Security

| Command | What it does |
|---------|--------------|
| `constructive signup --email <email>` | Request a new account (stores nothing). The backend emails a confirmation link; `--resend` re-sends it. `--confirm` confirms without a browser: the person runs `constructive signup --confirm --email <email>` interactively at their terminal (or pipes `$LINK` and `$PASSWORD` outside chat) so links and passwords never enter model context. |
| `constructive login --email <email>` / `login --browser` | Sign in with email and password (or through the system browser for Google/SSO accounts via `--browser`, which requires a standard `api.<domain>` → `app.<domain>` host grid plus an enabled identity provider and native handoff on the backend), mint a 30-day API key stored under the context, and activate the context. Non-interactive `--browser` exits 4 (`person-required`). Accounts with MFA prompt on a terminal or stop with `second-factor-required` (exit 4) and accept `--code-stdin` on the next run. |
| `constructive whoami` | Show the signed-in account (or agent under `--as`), verifying the credential with the backend and reporting email confirmation and MFA state. Exit 4 (`signed-out`) if missing or rejected. |
| `constructive status` | Show the backend, server version (`GET /version`), account/security state, project agent binding, bound database, and app user. Never fails for a missing piece; `meta.next` names the next step. |
| `constructive logout` | Remove the stored session and revoke its API key. Agents keep their own keys; `agent delete <name>` ends one. |
| `constructive mfa add <email\|app>` | **Person-only at a terminal** (exit 4 `person-required` in non-interactive/agent runs): turn on email codes or an authenticator app (TOTP). |
| `constructive mfa remove <email\|app>` | **Person-only at a terminal** (exit 4 `person-required`): turn off a second factor after verifying a code. |
| `constructive mfa backup-codes` | **Person-only at a terminal** (exit 4 `person-required`): generate new single-use backup codes shown only on the person's terminal. |
| `constructive password change` | Verify the current password and set a new one (two prompts on a terminal, or two stdin lines with `--password-stdin`). Ends all other sessions/keys. |
| `constructive password reset --email <email>` | Request a password-reset email (no sign-in required). With `--confirm`, sets the new password using the emailed link and new password (person runs at their terminal or pipes outside chat). |
| `constructive account delete` | **Destructive** planned change: emails a confirmation token on the first run and deletes the account on confirmation (`--code-stdin` in non-TTY scripts). Does not delete owned databases (listed in the plan for `db delete`). |

Sign in again before the 30-day key expires (`whoami` and `status` warn within a week). No command takes a password, token, or key as a flag value, and none prints a secret.

## Databases, Schema & Endpoints

| Command | What it does |
|---------|--------------|
| `constructive db create <name> [--with-site]` | Provision a database and bind the current directory via `.constructive/project.json`. Pass `--with-site` to include the tenant site hosting overlay (`SITE_HOSTING_OVERLAY`) alongside the database. |
| `constructive db list` / `db status` / `db use <name-or-id>` | List owned databases, inspect the bound database, or bind an existing database to the directory. |
| `constructive db recreate <name>` / `db delete [name-or-id]` | **Destructive:** bind a fresh empty database (`db recreate`) or permanently delete a database (`db delete`, requires password + emailed code). |
| `constructive db codegen` | Generate the app's typed SDK in `packages/app` from the bound database's live endpoints. |
| `constructive endpoints` | List endpoints of the bound project app (e.g. `constructive endpoints --tag role:data --json`). |
| `constructive schema show [table]` | Show tables, fields, and access rules of the bound database. |
| `constructive table nodes [type]` | List Data/Guard/Search/History node types a table accepts, or show the config schema of one type (e.g. `constructive table nodes DataDirectOwner`). |
| `constructive access types [type]` / `access explain [table]` | List Authz rule types or explain stored rules, grants, RLS state, and security findings (`high`/`medium`/`low`). |

## Raw GraphQL & the 16 Planes

`api query`, `api mutate`, `api search`, and `api describe` target one of **16 planes** via `--plane <plane>` (default: `api`).

| Category | Planes | Credential / Notes |
|----------|--------|--------------------|
| **Stored backend planes (5)** | `api`, `auth`, `modules`, `agent`, `compute` | Session credential (or none when signed out). Configured directly or derived from an `api.` host. |
| **Derived backend planes (6)** | `admin` (orgs, members, invites), `usage` (plans, billing, limits), `storage` (buckets, files), `objects`, `config` (secrets), `remote` (machines) | Session credential. Derived automatically when the backend's api host starts with `api.` (`api.example.com` → `admin.example.com`, etc.). |
| **Bound app planes (5)** | `app` (data API), `app-auth` (app user signup/signin), `app-admin` (app members, invites), `app-usage`, `app-storage` | App user sign-in (`constructive app login`) for the bound database. Under `--as <agent>`, **only `app` is allowed** — the person's app sign-in is never lent to an agent on `app-auth`, `app-admin`, `app-usage`, or `app-storage`. |

Operator planes (`cluster`, `migrate`) are not exposed through the CLI.

| Command | What it does |
|---------|--------------|
| `constructive api query <query>` | Read-only GraphQL query; runs immediately. |
| `constructive api mutate <query>` | Planned **write** GraphQL mutation; shows the endpoint, account, root fields, and arguments before execution. Deletion mutations and non-`app` access mutations require interactive terminal confirmation. |
| `constructive api search <term>` | Search types and fields across reachable planes (or one `--plane`) by introspection. |
| `constructive api describe <name>` | Describe a GraphQL type, input type, field, or root operation (`--plane` optional). |

Pass `--query` and `--variables` as inline text, `@file`, or `-` (stdin); pass secrets in variables only via `@file` or `-`, never inline text. Files inside the session store are refused as input (including symlinks/hard links).

```bash
constructive api query 'query { databases(first: 5) { nodes { id name } } }'
constructive api query 'query { currentUserId }' --plane auth
constructive api search invite --plane admin
constructive api describe Database

constructive api mutate @change.graphql --dry-run
```

## The App, Members & Rows

Rows belong to the app's own users under its own RLS rules, so these commands act as the app user signed in via `app login`, never as your platform account.

| Command | What it does |
|---------|--------------|
| `constructive app login --email <email>` / `app login --browser` | Requires a bound project directory **and a stored context** (env-var-only sessions exit 2 `invalid-input`): signs in to the bound database's app (`app-auth`) and stores the app sign-in for that database (password from prompt / `--password-stdin`, or `--browser` in a terminal for Google/SSO database owners via `mintTenantOwnerHandoff` — requires the same `api.<domain>` → `app.<domain>` host grid, enabled provider, and native handoff as `login --browser`). |
| `constructive app signup --email <email>` | Register a new app user (stores nothing; may require email confirmation before `app login`). |
| `constructive app logout` | End the app sign-in and remove it from the store. |
| `constructive app members` | List the app's members (`userId`, role, verified, approved, active) and new-member defaults (runs on `app-admin` as the app owner). |
| `constructive app members add <email> --save-password <path>` | Create a verified test user that can sign in immediately; writes the generated password to `<path>` (mode `0600`, must be outside the project directory) or reads from `--password-stdin`. |
| `constructive app members approve <user-id>` | **Destructive** planned change: approve a pending member of the app. |
| `constructive app members defaults [--approved] [--verified]` | **Destructive** planned change: configure default `isApproved` / `isVerified` state for new app members. |
| `constructive records list <table>` | Read rows as the signed-in app user under RLS (`--rows`, `--where`, `--limit` up to 500, `--fields`). |
| `constructive records add <table> --records <json>` | Planned write: insert rows as the signed-in app user. |
| `constructive records update <table> --records <json>` | Planned write: update rows by primary key. |
| `constructive records delete <table>` | Planned destructive change: delete rows selected by `--rows`, `--where`, `--sample`, or `--all`. |

## Output, Consent & Exit Codes

Pass `--json` for one JSON envelope on stdout: `{"ok":true,"data":...,"meta":{...}}` or `{"ok":false,"error":{"code":...,"message":...,"hint":...,"userActionRequired":...},"meta":{...}}`. Without `--json`, stdout carries only the answer (or created ID in pipes), and plans, receipts, warnings, and `Next:` steps go to stderr.

- **Ordinary safe `write` changes:** `--dry-run` previews the plan and `planId`; `--approve <id>` applies that exact plan (or `--yes` when explicitly requested for safe scripted writes). On the person's interactive terminal, safe writes apply directly unless `--as` is set.
- **Destructive changes & high-severity findings:** `destructive` operations (`db delete`, `db recreate`, `table delete`, `field delete`, `field retype`, `records delete`, `app members approve`, `app members defaults`, `account delete`, `agent grant`, `agent delete`, `setup agent`, etc.) and `write` plans that trigger interactive approval — such as `access set` or other changes introducing `high`-severity security findings, or `api mutate` delete / non-`app` access mutations — always require the person's interactive TTY confirmation (exit 4 `person-required` in non-interactive/agent runs).

| Exit | Meaning |
|------|---------|
| 0 | Done |
| 1 | Failed: `error.code` says why, and `meta.next` holds recovery steps |
| 2 | Bad or missing input (flag, value, or command): nothing changed |
| 3 | Approval required: nothing changed; plan is in `error.details.plan`, id in `error.details.planId` |
| 4 | Person required (`signed-out`, `second-factor-required`, `person-required`): needs the person at their own terminal |
| 130 | Canceled at a prompt (nothing changed) or interrupted (Ctrl-C) |

## Older cnc Commands (Pre-9.0)

Legacy 8.x `cnc` commands are removed, and `~/.cnc` is not migrated.

| Older command | Current (10.7.0+) |
|---------------|-------------------|
| `cnc context create <name> --endpoint <url>` | `constructive context add <api-endpoint> --name <name>` or `constructive login --api-endpoint <url>` |
| `cnc context current` | `constructive context list` or `constructive status` |
| `cnc context delete <name>` | `constructive context remove <name>` |
| `cnc auth set-token <token>` | `constructive login` or CI env vars (`CONSTRUCTIVE_USER_ID`, `CONSTRUCTIVE_ACCESS_TOKEN`, `CONSTRUCTIVE_API_ENDPOINT`) |
| `cnc auth status` | `constructive whoami` or `constructive status` |
| `cnc auth logout` | `constructive logout` |
| `cnc execute --query <q>` / `--file <path>` | `constructive api query <document>` / `constructive api mutate <document>` (`@file` or `-`) |

## Store & Environment Variables

The shared store is `~/.constructive/` (or `<dir>/.constructive/` with `CONSTRUCTIVE_STASH_DIR=<dir>`), readable only by your OS user. Never edit it by hand or pass store paths to `--query`/`--variables`.

| Variable | Description |
|----------|-------------|
| `CONSTRUCTIVE_API_ENDPOINT` | Backend `api` endpoint; derives sibling planes when host starts with `api.` |
| `CONSTRUCTIVE_AUTH_ENDPOINT`, `CONSTRUCTIVE_MODULES_ENDPOINT`, `CONSTRUCTIVE_AGENT_ENDPOINT`, `CONSTRUCTIVE_COMPUTE_ENDPOINT` | Explicit per-plane overrides (require `CONSTRUCTIVE_API_ENDPOINT`) |
| `CONSTRUCTIVE_USER_ID`, `CONSTRUCTIVE_ACCESS_TOKEN` (+ optional `CONSTRUCTIVE_API_KEY`) | CI credentials; require `CONSTRUCTIVE_API_ENDPOINT` |
| `CONSTRUCTIVE_STASH_DIR` | Override store directory for isolated runs/tests |

## References

- `constructive --llms` (and `--llms --json`), `constructive <command> --help`, `constructive <command> --schema`
- [constructive-headless](../../constructive-headless/SKILL.md) — agent workflow, `--as`, approval rules, and MCP
- [server-config.md](./server-config.md) — `cnc server`, `cnc explorer`, and `cnc codegen`
- [`constructive-codegen`](../../constructive-codegen/SKILL.md) — generated hooks and ORM
