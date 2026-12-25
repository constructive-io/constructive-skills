# Invite Virality Achievements

The invite virality system composes EventTracker with the invites module to create viral growth loops. Two tiers of invite-based achievements are available.

## Prerequisites

All three flags must be set on the entity type:

```json
{
  "entity_types": [
    {
      "name": "App User",
      "prefix": "app",
      "has_invites": true,
      "has_levels": true,
      "has_invite_achievements": true
    }
  ]
}
```

| Flag | Required | Purpose |
|------|----------|---------|
| `has_invites` | **Yes** | Enables creating and claiming invitations |
| `has_levels` | **Yes** | Provisions events module (events, aggregates, levels, achievements) |
| `has_invite_achievements` | **Yes** | Credits inviters for claims and achievements by their invitees |

## Tier 1: Simple Invite Tracking

When `has_invite_achievements: true`, each successful invite claim credits the inviter, not the recipient, with an `invite_claimed` event. No manual `EventTracker` configuration is needed.

### Example: "Invite 5 friends" achievement

```json
{
  "achievements": [
    {
      "name": "social_butterfly",
      "description": "Successfully invite 5 people",
      "requirements": [
        { "event_name": "invite_claimed", "count": 5 }
      ],
      "rewards": [
        { "reward_type": "limit_credit", "target_name": "projects", "amount": 10 }
      ]
    }
  ]
}
```

### Tiered invite achievements

```json
{
  "achievements": [
    {
      "name": "recruiter_bronze",
      "priority": 10,
      "requirements": [{ "event_name": "invite_claimed", "count": 3 }],
      "rewards": [{ "reward_type": "limit_credit", "target_name": "storage_gb", "amount": 1 }]
    },
    {
      "name": "recruiter_silver",
      "priority": 20,
      "requirements": [{ "event_name": "invite_claimed", "count": 10 }],
      "rewards": [{ "reward_type": "limit_credit", "target_name": "storage_gb", "amount": 5 }]
    },
    {
      "name": "recruiter_gold",
      "priority": 30,
      "requirements": [{ "event_name": "invite_claimed", "count": 25 }],
      "rewards": [{ "reward_type": "limit_credit", "target_name": "storage_gb", "amount": 20 }]
    }
  ]
}
```

## Tier 2: Meta — Invitee Achievements

The meta tier rewards inviters when their invitees earn achievements. This is the viral loop.

With `has_invite_achievements: true`, an invitee earning a level credits their inviter with `invitee_achieved_{level_name}`. An achievement earned by someone without an inviter does not produce this event.

### Example: "Mentor" achievement

```json
{
  "achievements": [
    {
      "name": "getting_started",
      "requirements": [
        { "event_name": "avatar_uploaded", "count": 1 },
        { "event_name": "profile_completed", "count": 1 }
      ]
    },
    {
      "name": "mentor",
      "description": "3 of your invitees earned Getting Started",
      "requirements": [
        { "event_name": "invitee_achieved_getting_started", "count": 3 }
      ],
      "rewards": [
        { "reward_type": "limit_credit", "target_name": "projects", "amount": 50 }
      ]
    }
  ]
}
```

When User B earns `getting_started`, User A gets one `invitee_achieved_getting_started` event as their inviter. Three qualifying events earn User A the `mentor` achievement and its 50 credits.

## Full Virality Chain

```
User A invites User B
  → B claims invite → A gets 'invite_claimed' event (tier 1)
  → B uploads avatar → B gets 'avatar_uploaded' event
  → B completes profile → B gets 'profile_completed' event
  → B earns 'getting_started' achievement
    → A gets 'invitee_achieved_getting_started' event (tier 2)
  → A has 3 invitees who earned 'getting_started'
    → A earns 'mentor' achievement → A gets 50 credits
    → A invites more people (viral loop)
```

## Multi-Level Referral Chains (EventReferral + max_depth)

For MLM-style referral rewards that go beyond direct inviters, use `EventReferral` with `max_depth > 1` on table nodes. This can credit up to that many ancestors in the invitation chain:

```
User A invites B, B invites C, C invites D

D creates a database (EventReferral with max_depth=5):
  → C gets 'invitee_created_db' event (depth 1)
  → B gets 'invitee_created_db' event (depth 2)
  → A gets 'invitee_created_db' event (depth 3)
```

This is separate from `has_invite_achievements` (which only tracks invite claims and achievement completions). See [event-referral.md](event-referral.md) for the full reference, blueprint examples, and attenuation design.

## Entity-Scoped Invites

Invite tracking is independent for each enabled scope. App invite activity counts toward app achievements; org invite activity counts toward achievements for the relevant org.

Achievements reference their entity scope via `entity_prefix`:

```json
{
  "entity_types": [
    { "prefix": "app", "has_invites": true, "has_levels": true, "has_invite_achievements": true },
    { "prefix": "org", "parent_entity": "app", "has_invites": true, "has_levels": true, "has_invite_achievements": true }
  ],
  "achievements": [
    {
      "name": "app_recruiter",
      "entity_prefix": "app",
      "requirements": [{ "event_name": "invite_claimed", "count": 5 }]
    },
    {
      "name": "org_recruiter",
      "entity_prefix": "org",
      "requirements": [{ "event_name": "invite_claimed", "count": 3 }]
    }
  ]
}
```

## Composing with Other Events

Invite achievements compose naturally with regular EventTracker events. A single achievement can require both invite events and table-driven events:

```json
{
  "achievements": [
    {
      "name": "community_builder",
      "description": "Invite 3 people AND create 5 projects",
      "requirements": [
        { "event_name": "invite_claimed", "count": 3 },
        { "event_name": "project_created", "count": 5 }
      ],
      "rewards": [
        { "reward_type": "limit_credit", "target_name": "projects", "amount": 25 }
      ]
    }
  ]
}
```
