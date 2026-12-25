# Event Tracking and Achievement Behavior

## EventTracker

Use `EventTracker` in a table's Blueprint `nodes[]` to record an event when a row is created, updated, or deleted. Choose the operations, event name, and optional actor or entity scope. Conditions can match a single field, watch for changes to specific fields, or combine predicates with `AND`, `OR`, and `NOT`.

## Achievements and Rewards

- Event counts are tracked per actor and, for entity-scoped events, per entity. An achievement is earned when all its requirements are met.
- Lifetime achievements are awarded once. Periodic achievements can be earned again in a new counting period, but not twice in the same period.
- Configured rewards are granted when the achievement is earned. Limit credits require a matching limits capability; meter credits require billing and can have an expiration.
- Invite achievement tracking credits an inviter with `invite_claimed` when someone claims their invite, and `invitee_achieved_{level_name}` when that invitee earns a level.

See [Achievements](./achievements.md) for Blueprint examples and [Invite Virality](./invite-virality.md) for referral attribution.
