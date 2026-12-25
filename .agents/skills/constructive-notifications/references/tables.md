# Notification Tables

Overview of the notification models exposed through GraphQL.

## Public Tables (GraphQL-exposed, RLS-protected)

### notifications
The notification inbox. One row per notification event. Supports single-recipient (`owner_id`), multi-recipient (`recipient_ids` array), and broadcast (`scope_entity_id`) targeting. Includes `category`/`kind` event classification, `priority`, deep-link fields (`resource_type`/`resource_id`/`action_url`), CTA `actions`, and `idempotency_key` for dedup. Optional digest columns (`group_key`, `digest_bucket`, `deliver_after`) are gated by `has_digest_metadata`.

**RLS:** `AuthzComposite` — users see notifications where they're the owner, in the recipient list, or a member of the scoped entity.

### notification_read_state
Per-user interaction state. Sparse — one row per (notification, user), written lazily on first interaction. Tracks `seen_at`, `read_at`, `dismissed_at`, `snoozed_until`, and per-user `delivery_channels`.

**RLS:** `AuthzDirectOwner` — users can only see/modify their own read state.

### notification_preferences `[has_preferences]`
Per-user channel preferences by `category` and optional `topic`. Boolean toggles for each channel (`channel_email`, `channel_push`, `channel_in_app`, `channel_sms`, `channel_webhook`), plus `is_muted`, `digest_frequency`, and quiet hours (`quiet_hours_start`/`end`/`tz`).

**RLS:** `AuthzDirectOwner` — users manage their own preferences.

### notification_channels `[has_channels]`
Registered device and push notification endpoints per user. Each row is one delivery target — a push subscription URL, device token, webhook URL, or phone number. Tracks `is_active`, `failed_count` (for auto-deactivation), `last_error`/`last_error_at`, and `expires_at` (push subscription expiry).

**RLS:** `AuthzDirectOwner` — users manage their own channels.

Delivery logs and suppression management are not exposed through application GraphQL. Use the supported backend service tooling described in [Deliverability](./deliverability.md).
