# Multi-Agent Chats

Several named agents and a person in one thread: the module settings, the GraphQL for the list of agents in a thread (the roster), and each combination of who talks to whom.

One thread holds one ordered transcript. The agents take turns in it, one at a time, and each reads everything said so far.

| What | Where it lives |
|------|----------------|
| The thread's own assistant | The thread itself: `systemPrompt`, `model` and the optional `agentId` |
| The other agents | One `agentThreadParticipant` row each |
| Handoff limit | `agentThread.maxHandoffs` |
| Who said what | `constructive.speaker` entries in the transcript (`agentEvent.entry`) |

GraphQL stores the roster and the transcript. It does not make an agent answer. A runtime does that: Constructive Desktop, a cloud run (`agent:code_task`), or your own host with `createSpeakersExtension` from `@agentic-kit/pi`. The `/v1/threads` chat routes of the agentic server have one assistant and ignore the roster.

## Choose a Setup

Both are settings of the agent module, given in a blueprint's `agents` array.

### Simple: one assistant (default)

```json
{ "agents": [{ "has_runs": true }] }
```

There is no roster, no handoff limit and no extra GraphQL. Stay here unless one conversation needs agents with different jobs. Each thread can still have its own `systemPrompt` and `model`.

### Several agents

```json
{
  "agents": [{
    "has_agents": true,
    "has_runs": true,
    "has_participants": true,
    "max_handoffs": 4
  }]
}
```

| Setting | Default | Effect |
|---------|---------|--------|
| `has_agents` | `false` | Agents and personas that you name and reuse. `has_participants` requires it. |
| `has_runs` | `false` | The transcript (`agentRun`, `agentEvent`), which records the speakers. |
| `has_participants` | `false` | The roster (`agentThreadParticipant`) and `agentThread.maxHandoffs`. |
| `max_handoffs` | `4` | The limit a new thread starts with. With `0`, agents cannot hand off and only the person picks who speaks. |

A thread in this setup still has one assistant until its owner adds an agent.

### Status of a Shared Thread

With `has_thread_status` enabled, the thread summarizes all its runs, not just the last speaker:

1. Any `waiting` run makes the thread `waiting`, even if another agent is still working.
2. Otherwise, any `pending` or `running` run makes the thread `working`.
3. Otherwise, the last status-changed run wins. A `failed` run or an `idle` run with reason `error` or `budget` makes the thread `failed`; other outcomes leave it `idle`, as does having no runs.

The thread shows the winning run's reason and note, not a list of each agent's state. See [Agent Thread Status](./thread-status.md) for read state and list indicators.

The names below are those of a database-scoped module, which Desktop uses. An entity-scoped module adds its prefix, for example `orgAgentThreadParticipant`, and its `create` inputs take `entityId` instead of `databaseId`. An app-scoped module takes neither.

## Set Up the Roster

### Create an agent

A name and instructions are enough.

```graphql
mutation CreateAgent($databaseId: UUID!) {
  createAgent(input: { agent: {
    databaseId: $databaseId
    name: "Reviewer"
    systemPrompt: "Review changes for bugs. Never edit files. Hand every fix to Builder."
  } }) {
    agent { id name }
  }
}
```

`config` is optional JSON: `model`, `tools` (the only tools it may use) and `excludeTools`. An agent with a `personaId` takes what it leaves empty from the persona. An agent with no `model` runs on the thread's.

### Add it to a thread

```graphql
mutation AddAgent($threadId: UUID!, $agentId: UUID!) {
  createAgentThreadParticipant(input: {
    agentThreadParticipant: { threadId: $threadId, agentId: $agentId }
  }) {
    agentThreadParticipant { id }
  }
}
```

An agent joins a thread once. A second row for the same pair is refused.

### List the agents of a thread

```graphql
query Roster($threadId: UUID!) {
  agentThreads(where: { id: { equalTo: $threadId } }) {
    nodes {
      maxHandoffs
      agentThreadParticipantsByThreadId(orderBy: [CREATED_AT_ASC, ID_ASC]) {
        nodes { id agent { id name status } }
      }
    }
  }
}
```

Only an agent with `status: "active"` takes turns. A paused agent keeps its place and stays silent.

### Remove an agent

```graphql
mutation RemoveAgent($participantId: UUID!) {
  deleteAgentThreadParticipant(input: { id: $participantId }) { clientMutationId }
}
```

Pass the id of the participant row, not of the agent. A row cannot be edited, so to swap agents, remove one and add the other. What the agent said stays in the transcript.

### Change the handoff limit of one thread

```graphql
mutation SetLimit($threadId: UUID!) {
  updateAgentThread(input: { id: $threadId, agentThreadPatch: { maxHandoffs: 2 } }) {
    agentThread { maxHandoffs }
  }
}
```

### The same with the SDK

```typescript
import { agent } from '@constructive-io/sdk';

const db = agent.createClient({ endpoint, headers: { Authorization: `Bearer ${token}` } });

const { createAgent } = await db.agent.create({
  data: { databaseId, name: 'Reviewer', systemPrompt: 'Review changes for bugs.' },
  select: { id: true },
}).unwrap();

await db.agentThreadParticipant.create({
  data: { threadId, agentId: createAgent.agent.id },
  select: { id: true },
}).unwrap();
```

## Who Talks to Whom

| From | To | How |
|------|----|-----|
| Person | The one assistant | Send the message. |
| Person | One of several agents | Address it by agent id. |
| Person | Several agents | Address the first. They hand the turn on. |
| Agent | Agent | The agent calls `hand_off`. |
| Agent | Person | It answers without handing off. |
| Person | Person | Not supported as a chat. See [Several people](#several-people). |

### Person to one agent

With no other agents in the thread, just send the message. The thread's assistant answers.

With several, say who the message is for. The recipient belongs to that one message, so no GraphQL field stores it.

- **Desktop:** pick the agent under "Send to" in the composer.
- **Your own host:** call `speakers.address(agentId)` before the prompt, or `speakers.address(null)` for the assistant.
- **Cloud run:** pass `agentId`, on the graphs that take it:

```typescript
import { CHAT_ASSISTANT, CloudRunGql } from '@constructive-io/compute-client';

const runs = new CloudRunGql({ endpoint, bearer });
const graphId = await runs.ensureGraph(databaseId, 'start-agent'); // 'resume-agent' to continue a run
await runs.start({ graphId, threadId, prompt, repo, harnessBundle, agentId: reviewerId });
```

`CHAT_ASSISTANT` as the `agentId` addresses the thread's own assistant. A cloud run for an agent that is not active in the thread is refused, and the next message can go to another agent.

With nobody addressed, whoever spoke last answers. So a reply to an agent's question reaches that agent.

### Person to several agents

One message goes to one agent. There is no broadcast, and two agents never answer at the same time. To involve several, address the first and let them hand the turn on:

> To Reviewer: "Check math.js for bugs and get it fixed."

Reviewer reads the file and hands the fix to Builder. Builder edits the file and answers. To hear from each agent separately, send each its own message.

### Agent to agent

Each agent has a `hand_off` tool while the limit is above `0`:

```json
{ "to": "Builder", "message": "add() in math.js subtracts. Return a + b." }
```

- The next agent takes over in the same turn, with its own instructions, model and tools.
- `to` is another agent of the thread, or the thread's assistant.
- An agent that the owner removed or paused during the turn does not get the handoff.
- At the limit the tool refuses, and the current agent answers the person. The person's next message resets the count.
- Stopping the run stops the whole exchange.

Name the other agent in the instructions and say when to hand off: "Hand every fix to Builder."

A handoff grants no rights. Every agent works with the rights of the person who sent the message, and `tools` can only narrow what it may do.

### Agent to person

An agent answers the person when it finishes its turn without a handoff. The transcript names each new speaker before its first reply:

```json
{
  "type": "custom_message",
  "customType": "constructive.speaker",
  "details": {
    "agentId": "6f1c2f0e-6d0b-4c53-9c39-0b1f6f0f2a11",
    "name": "Builder",
    "at": 1797926949852,
    "handoff": { "from": "Reviewer", "message": "add() in math.js subtracts. Return a + b.", "count": 1 }
  }
}
```

`agentId` is `null` for the thread's assistant. `handoff` is present only when another agent passed the turn on. Replies before the first speaker entry are the assistant's.

To label the replies, read the entries in order and carry the last speaker forward:

```graphql
query Transcript($threadId: UUID!) {
  agentRuns(where: { threadId: { equalTo: $threadId } }, orderBy: [CREATED_AT_ASC]) {
    nodes {
      id
      status
      agentEventsByRunId(orderBy: [SEQ_ASC]) { nodes { seq entry } }
    }
  }
}
```

`speakerOf` from `@agentic-kit/run-log` reads and checks a speaker entry. The run does not name the speaker, because one run holds the turns of every agent.

### Several people

A thread has one owner. Other people can read it: set the thread's `visibility` to `entity`, and the members of its scope see the thread, its roster and its transcript. Only the owner changes the thread or its roster.

There is no list of people in a thread, and a person cannot address another person. For a chat between people, model the messages as your own table and add [realtime](../../constructive-realtime/SKILL.md).

## Access

| Action | Who |
|--------|-----|
| Read the roster | The thread's owner, the scope's members when the thread is shared, and holders of `manage_agents` |
| Add an agent | The thread's owner, holding `invoke_agents` |
| Remove an agent | The thread's owner |

A participant copies its `visibility` from the thread when it is added. Share the thread before you add agents. After a later change, remove the agents and add them again.

Deleting a thread or an agent deletes its participant rows.

## Common Mistakes

| Symptom | Cause |
|---------|-------|
| `Cannot query field "agentThreadParticipants…"` | The module was provisioned without `has_participants`. |
| An agent in the roster never answers | It is paused, or the message went through `/v1/threads`. |
| Every reply looks like it came from one agent | The UI labels by run. Label by `constructive.speaker`. |
| An agent never hands off | `maxHandoffs` is `0`, or its instructions do not say when to. |
