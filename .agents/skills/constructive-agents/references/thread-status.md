# Agent Thread Status

Use thread status to show what a conversation is doing and whether it needs attention without loading its transcript.

## Choose a Setup

Thread status is off by default. In a blueprint's `agents` array, enable just the status fields for a chatbot with no runs:

```json
{ "agents": [{ "has_thread_status": true }] }
```

For a coding agent, enable runs and optionally add synced read state:

```json
{
  "agents": [{
    "has_runs": true,
    "has_thread_status": true,
    "thread_status": { "read_state": true }
  }]
}
```

`read_state` is off by default and also works without runs. It is the only supported key in `thread_status`, which requires `has_thread_status: true`.

## Status, Reason, and Note

| Fixed thread status | Meaning | Built-in `status_reason` values |
|---|---|---|
| `idle` | No active work | `finished`, `stopped` |
| `working` | Work is queued or running | — |
| `waiting` | Work is paused for input or another action | `approval`, `question`, `review`, `auth` |
| `failed` | The run or turn failed | `error`, `budget` |

Reasons are optional and extensible. Use a namespaced reason such as `acme.sign_off` rather than inventing another status. Reasons start with a lowercase letter and can contain lowercase letters, digits, underscores, dots, and hyphens, up to 63 characters. Clients should render the base status even when they do not recognize the reason.

`status_note` is optional plain text, at most 280 characters, for a short explanation such as “Sign off on the plan.” The SDK exposes these fields as `statusReason`, `statusNote`, and `statusChangedAt`. The last is the timestamp of a status, reason, or note change.

## Who Writes What

- **Chatbot without runs:** the chat server writes the thread directly. The Constructive messages route writes `working` at the start of a turn, then `idle` / `finished` on success or `failed` / `error` on failure.
- **Coding agent with runs:** the runtime writes the run, and the module rolls it up to the thread automatically. For example, an approval gate writes `waiting` / `approval`, then resumes the run as `running` when the gate clears. Do not mirror those transitions onto the thread yourself.

## List Threads and Find “Needs Me”

With read state enabled, fetch the thread status and the signed-in actor's read rows using the generated ORM for the agent endpoint. This example processes one page of each; paginate both before computing counts or filtering a full list. Scoped or prefixed installs may generate different model names.

```ts
import { needsYou, threadSignal } from '@agentic-kit/run-log-client';

const { agentThreads } = await db.agentThread.findMany({
  select: { id: true, status: true, statusReason: true, statusNote: true, statusChangedAt: true },
}).unwrap();
const { agentThreadReads } = await db.agentThreadRead.findMany({
  select: { threadId: true, seenAt: true },
}).unwrap();

const seenByThread = new Map(agentThreadReads.nodes.map(row => [row.threadId, row.seenAt]));
const rows = agentThreads.nodes.map(thread => ({
  ...thread,
  signal: threadSignal(thread, seenByThread.get(thread.id)),
}));
const needsMe = rows.filter(row => needsYou(row.signal));
```

`needsYou` includes `waiting`, `failed`, and `done`. `done` is a display signal, not a stored status: it means an `idle` thread changed after the actor last saw it (or has a change timestamp and no read row). `idle` / `stopped` always stays `idle`. If read state is disabled, skip the read query and don't show synced unread indicators.

## Mark What You Displayed as Read

When the signed-in actor opens a chat, pass the displayed `statusChangedAt` as `seenThrough` to `agentThreadMarkRead`. Skip the mutation if read state is unavailable or there is no displayed status timestamp.

```ts
const seenThrough = displayedThread.statusChangedAt;
if (seenThrough) {
  await db.mutation.agentThreadMarkRead(
    { input: { pThreadId: displayedThread.id, pSeenThrough: seenThrough } },
    { select: { agentThreadRead: { seenAt: true } } },
  ).unwrap();
}
```

Use the timestamp you rendered, not the client clock. The mutation caps future timestamps and never moves the actor's read marker backward, so a completion that arrived after the view was rendered stays unread.

## Security

- Statuses, reasons, and notes are display hints. They never authorize tool execution; the runtime must enforce the actual approval gate. Marking a thread read does not approve, answer, or dismiss anything.
- A note is visible to everyone who can read the thread. Never include secrets or private reviewer content.
- Read state belongs to the signed-in actor. Other thread members and admins, including holders of `manage_agents`, cannot read another actor's marker.
