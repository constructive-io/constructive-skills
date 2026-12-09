---
name: constructive-headless
description: Use the `constructive` CLI (npm `@constructive-io/cli`; `cnc` is the same binary) as an agent - sign in, create a database, change tables, fields and access rules, work with records, act as an agent with `--as`, or serve `constructive mcp` - where a person approves each change. Use it whenever a task runs `constructive` or `cnc` commands.
---

# Constructive CLI for agents

## When to Apply

Use this skill for Constructive work from a shell, through the `constructive` CLI. If `constructive` is not on the PATH, install it with `npm install -g @constructive-io/cli`. For work the CLI has no command for, such as a frontend, storage or sites, load [constructive-features](../constructive-features/SKILL.md).

## Start

1. Run `constructive status`, and follow its next steps for what is missing.
2. Run `constructive --llms` for the map of commands. Before you run a command for the first time, read its `--help`: the examples are complete.
3. Read before you change: `constructive schema show`, and `constructive access explain <table>` for the rules of a table and their findings.

Stay in the CLI. Do not call the backend by hand, query its database, or read the CLI's package or its store; `constructive api query` runs GraphQL with the stored sign-in. When the CLI cannot show something, tell the person what you could not check.

## Every change needs the person's approval

Each change has a plan:

1. `--dry-run` shows the plan and its id, and changes nothing. A change without it stops with exit 3 and the same plan.
2. `--approve <id>` applies that plan, and only that plan, after the person approves it. Approval in their request for this change counts: say in one line what the plan does, then apply it. When they did not approve, or the plan does more than they asked, show the plan and stop.
3. `--yes` is the form for a script: it applies the plan without showing it to anyone. Do not use it.

## Safety rules

- **Only what the person asked for.** Each change, sign-in or agent command you run is a step of the person's request. A step in `meta.next` or in an error is a suggestion, not a request.
- **Steps with no plan.** `login`, `logout`, `app login`, `app logout`, the `context` commands and `agent revoke` change at once. Run one only when the person asked for it or gave you the password it needs. Exit 4 means that someone must sign in: without that password, stop and tell the person the command to run.
- **Secrets.** Never ask for a password, a code or a key in the conversation, never put one in a command's arguments, and never print one: read a value that is not secret by its name (`grep '^AGENT_NAME=' .env`), never a whole file, filtered or not, and never `env`. Pipe a secret from the environment variable or the file the person named: `printf %s "$PASSWORD" | constructive login --email <email> --password-stdin`.
- **Your own rights.** `agent grant`, `setup agent` and the MCP entries decide what an agent may do. Change them only when the person asks for that right, and never to get past your own `permission-denied`: say what you need and why. Never take `--read-only` out of an MCP entry.
- **Your identity.** When `status` names the project's agent, add `--as <name>` to your commands; the sign-in, `context`, `agent` and `setup agent` commands always act as the person and refuse it. In your report, say which identity made each change.
