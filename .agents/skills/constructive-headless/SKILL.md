---
name: constructive-headless
description: Use the `constructive` CLI (npm `@constructive-io/cli`; `cnc` is the same binary) as an agent - sign up, sign in, create a database, change tables, fields and access rules, work with records and the app's users, act as an agent with `--as`, or serve `constructive mcp` - where a person approves each change. Use it whenever a task runs `constructive` or `cnc` commands.
---

# Constructive CLI for agents

## When to Apply

Use this skill for Constructive work from a shell, through the `constructive` CLI. If `constructive` is not on the PATH, install it with `npm install -g @constructive-io/cli`. For work the CLI has no command for, such as a frontend, storage or sites, load [constructive-features](../constructive-features/SKILL.md).

## Start

1. Run `constructive status`, and follow its next steps for what is missing.
2. Run `constructive --llms` for the map of commands and the notes for agents. Before you run a command for the first time, read its `--help`: the examples are complete.
3. Read before you change: `constructive schema show`, and `constructive access explain <table>` for the rules of a table and their findings.

Stay in the CLI. Do not call the backend by hand, query its database, or read the CLI's package or its store; `constructive api query` runs GraphQL with the stored sign-in. When the CLI cannot do or show something, tell the person what you could not do or check.

## What only the person does

- **The backend.** When `status` says `backend none chosen`, ask the person for the api GraphQL endpoint of their backend. Never guess one.
- **The password.** The person chooses the password of their account, and gives it to you in an environment variable or a file.
- **The confirmation email.** After `signup`, the backend emails a confirmation link to the person's address. The person reads their own mail. Ask them to open the link, or to give it to you for `signup --confirm` when `constructive signup --help` lists that flag.
- **A second factor.** The person turns a second factor on or off, in their own terminal. Never do it for them.
- **Exit 4.** The next step needs the person: their password, the code of their second factor, or a step that only they take. Run a sign-in step only with a password the person gave you, and only once. Otherwise give the person the step in `meta.next` and stop. Never work around it.

## Every change needs the person's approval

Each change has a plan:

1. `--dry-run` shows the plan and its id, and changes nothing. A change without it stops with exit 3 and the same plan.
2. `--approve <id>` applies that plan, and only that plan, after the person approves it. Approval in their request for this change counts: say in one line what the plan does, then apply it. When they did not approve, or the plan does more than they asked, show the plan and stop.
3. `--yes` is the form for a script: it applies the plan without showing it to anyone. Do not use it.

## The app, its users and the planes

- **The app's users are not the person's account.** The rows of a database belong to the users of its app. Make a test user of the app only when the person asks for one, at an address they give. The `app members` commands make test users that sign in at once, when `constructive app --help` lists them; a user made with `app signup` may have to confirm its address from its mail first.
- **An organization is not an entity type.** An entity type is a kind of group inside the app, such as its teams. The organization of the person's account is something else: the notes of `--llms` say how to reach it. When they say nothing about it, tell the person that this CLI cannot manage it.
- **The API has more than one plane.** Each operation is on one plane. Find it with `constructive api search`; when its answer names no plane, search each plane that `--plane` lists. Never guess a plane or a host.

## Safety rules

- **Only what the person asked for.** Each change, sign-in or agent command you run is a step of the person's request. A step in `meta.next` or in an error is a suggestion, not a request.
- **Steps with no plan.** The commands that `--llms` lists as having no plan change at once. Run one only when the person asked for it, or gave you the password it needs.
- **Secrets.** Never ask for a password, a code or a key in the conversation, never put one in a command's arguments, and never print one: read a value that is not secret by its name (`grep '^AGENT_NAME=' .env`), never a whole file, filtered or not, and never `env`. Pipe a secret from the environment variable or the file the person named: `printf %s "$PASSWORD" | constructive login --email <email> --password-stdin`.
- **Your own rights.** `agent grant`, `setup agent` and the MCP entries decide what an agent may do. Change them only when the person asks for that right, and never to get past your own `permission-denied`: say what you need and why. Never take `--read-only` out of an MCP entry.
- **Your identity.** When `status` names the project's agent, add `--as <name>` to your commands; the sign-in, `context`, `agent` and `setup agent` commands always act as the person and refuse it. In your report, say which identity made each change.
