# Achievements Reference

Achievements are defined at the blueprint level (not as table nodes) because they're inherently cross-table — one achievement can reference events from multiple tables. The `achievements[]` section seeds levels, requirements, and reward definitions into the events module.

## Blueprint Structure

```json
{
  "achievements": [
    {
      "name": "getting_started",
      "description": "Complete your profile setup",
      "priority": 10,
      "entity_prefix": "app",
      "requirements": [
        { "event_name": "avatar_uploaded", "count": 1 },
        { "event_name": "profile_completed", "count": 1 }
      ],
      "rewards": [
        { "reward_type": "limit_credit", "target_name": "projects", "amount": 5, "credit_type": "permanent" }
      ]
    }
  ]
}
```

## How Achievements Work

1. Named events count toward requirements for the actor and, when configured, their entity.
2. An actor earns an achievement when all its requirements are met.
3. A new achievement grant awards its configured limit or meter credits when the matching module is enabled. An achievement cannot grant duplicate rewards for the same actor, scope, and period.

## Achievement Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | **Yes** | — | Unique level name (citext). Used as the key in `levels`, `level_requirements`, and `achievement_rewards`. |
| `description` | string | No | `null` | Human-readable description |
| `priority` | integer | No | `100` | Display ordering; lower values appear first |
| `entity_prefix` | string | No | `"app"` | Which entity type's events_module to seed into. Must match a provisioned entity type with `has_levels: true`. |
| `requirements` | array | **Yes** | — | One or more event requirements (see below) |
| `rewards` | array | No | `[]` | Credits to grant when the achievement is earned (see below) |

## Requirement Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `event_name` | string | **Yes** | Event type name. Must match an EventTracker's `event_name`, a step name, or an auto-generated event like `invite_claimed`. |
| `count` | integer | **Yes** | Number of events needed. |
| `description` | string | No | Human-readable description of what this requirement entails. |

## Reward Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `reward_type` | `"limit_credit"` \| `"meter_credit"` | **Yes** | — | Which credit system to grant to (see below) |
| `target_name` | string | **Yes** | — | Limit name (for `limit_credit`) or meter slug (for `meter_credit`). Must match a provisioned limit or meter. |
| `amount` | integer | **Yes** | — | Number of credits to grant. |
| `credit_type` | string | No | `"permanent"` | Credit type: `"permanent"`, `"expiring"`, `"period"`, etc. |
| `expires_interval` | interval string | No | `null` | If set, granted credits expire after this duration (e.g., `"30 days"`). Only applies to `meter_credit` rewards. |

### Reward Types

**`limit_credit`** — Grants credits to the limits module's `limit_credits` table. The `target_name` must match the named limit enforced by `LimitEnforceCounter` (or another compatible current limit node). These credits increase the user's effective limit cap.

**`meter_credit`** — Grants credits to the billing module's `meter_credits` table. The `target_name` must match a meter slug from a provisioned `billing_module`. Requires both `events_module` and `billing_module` to be provisioned for the same database. These credits provide quota that is consumed by `record_usage()` calls.

**`expires_interval` (meter_credit only):** The credit expires after this interval, measured from the time it is granted.

```json
{
  "rewards": [
    {
      "reward_type": "meter_credit",
      "target_name": "api_calls",
      "amount": 100,
      "credit_type": "permanent",
      "expires_interval": "30 days"
    }
  ]
}
```

## Cross-Table Achievements

Achievements naturally span multiple tables because requirements reference `event_name` values, not tables. Multiple EventTrackers on different tables can feed the same achievement:

```json
{
  "tables": [
    {
      "table_name": "user_profiles",
      "nodes": [
        { "$type": "EventTracker", "data": { "event_name": "avatar_uploaded", "events": ["UPDATE"], "watch_fields": ["avatar_url"] } }
      ]
    },
    {
      "table_name": "projects",
      "nodes": [
        { "$type": "EventTracker", "data": { "event_name": "first_project_created", "events": ["INSERT"] } }
      ]
    },
    {
      "table_name": "team_members",
      "nodes": [
        { "$type": "EventTracker", "data": { "event_name": "team_joined", "events": ["INSERT"], "actor_field": "user_id" } }
      ]
    }
  ],
  "achievements": [
    {
      "name": "getting_started",
      "requirements": [
        { "event_name": "avatar_uploaded", "count": 1 },
        { "event_name": "first_project_created", "count": 1 },
        { "event_name": "team_joined", "count": 1 }
      ],
      "rewards": [
        { "reward_type": "limit_credit", "target_name": "projects", "amount": 10 }
      ]
    }
  ]
}
```

## Multi-Scope Achievements

Different entity types can have independent achievements. Use `entity_prefix` to target the correct scope:

```json
{
  "entity_types": [
    { "prefix": "app", "has_levels": true, "has_limits": true },
    { "prefix": "org", "parent_entity": "app", "has_levels": true, "has_limits": true }
  ],
  "achievements": [
    {
      "name": "app_onboarding",
      "entity_prefix": "app",
      "requirements": [
        { "event_name": "avatar_uploaded", "count": 1 }
      ]
    },
    {
      "name": "org_starter",
      "entity_prefix": "org",
      "requirements": [
        { "event_name": "first_member_invited", "count": 1 }
      ]
    }
  ]
}
```

## Achievement + Limits Interaction

Achievement rewards grant credits via the limits module. The `target_name` must match a limit used by `LimitEnforceCounter` or another compatible current limit node:

```json
{
  "tables": [
    {
      "table_name": "projects",
      "nodes": [
        { "$type": "LimitEnforceCounter", "data": { "limit_name": "projects" } },
        { "$type": "EventTracker", "data": { "event_name": "project_created", "events": ["INSERT"] } }
      ]
    }
  ],
  "achievements": [
    {
      "name": "prolific_creator",
      "requirements": [
        { "event_name": "project_created", "count": 10 }
      ],
      "rewards": [
        { "reward_type": "limit_credit", "target_name": "projects", "amount": 5 }
      ]
    }
  ]
}
```

When the user creates their 10th project → `prolific_creator` achievement unlocks → 5 additional project credits are granted → the user's effective limit increases from the base cap.

## Period-Aware Event Aggregates

Event types can define a `period_interval` that resets aggregate counts each period. This enables per-period achievement re-qualification (e.g., "earn referral credit each billing cycle").

### Counting Windows

With `period_interval` set, the first event starts a counting window. When another event arrives after that window ends, it starts a new count. Without an interval, events accumulate toward the lifetime total.

### Registering Periodic Event Types

Event types with a `period_interval` are registered during provisioning. Use the ORM or CLI to create them:

```ts
// ORM
await client.eventTypes.create({
  data: {
    name: 'billing.subscription_active',
    periodInterval: '1 month'
  }
});
```

```bash
# CLI
csdk event-types create \
  --name billing.subscription_active \
  --period-interval '1 month'
```

Non-periodic event types (the default) omit `periodInterval` — they count events across the user's entire lifetime.

## Re-Triggerable Achievements

When an event type has a `period_interval`, its count resets in each new period. Meeting the requirements again in a new period earns a fresh grant and reward.

### When an Achievement Can Be Earned Again

A lifetime achievement is earned once. A periodic achievement can grant its reward again only when the actor qualifies in a new counting period.

### Example: Recurring Referral Credits

Define the periodic event type and a re-triggerable achievement in the blueprint:

```json
{
  "achievements": [
    {
      "name": "active_referral",
      "entity_prefix": "app",
      "requirements": [
        { "event_name": "billing.subscription_active", "count": 1 }
      ],
      "rewards": [
        {
          "reward_type": "meter_credit",
          "target_name": "api_calls",
          "amount": 50,
          "credit_type": "permanent",
          "expires_interval": "30 days"
        }
      ]
    }
  ]
}
```

Then register the event type as periodic via the ORM:

```ts
await client.eventTypes.create({
  data: {
    name: 'billing.subscription_active',
    periodInterval: '1 month'
  }
});
```

Each billing period, the app records a `billing.subscription_active` event for the referrer after receiving Stripe's `invoice.paid` webhook. If this qualifies the referrer again, they earn a new credit that lasts 30 days. If the referral churns, there is no new qualifying event, and the previous credit expires.

## Provisioning Requirements

Enable `has_levels: true` for the achievement's entity scope. For `limit_credit` rewards, also enable `has_limits: true` on that scope. For `meter_credit` rewards, enable billing in the same database.
