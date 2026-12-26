
# Constructive Billing (SDK-Level Guide)

The billing system provides metered usage tracking, credit management, and quota enforcement. It is split into two independent modules that compose together:

| Module | Purpose |
|---|---|
| `billing_module` | Meters, balances, ledger, credits, usage tracking, universal credits |
| `billing_provider_module` | External provider bridge (Stripe, Paddle), webhook dedup |

Related skills:
- **`constructive-security`**: Authorization policy types used by billing RLS
- **`constructive-security`**: How to provision RLS and grants via SDK
- **`constructive-platform`**: Blueprint provisioning overview

---

## Billing Overview

Define meters, grant credits, and record usage through the SDK. Billing applies quotas, keeps balances and ledger entries current, and can optionally integrate with an external payment provider.

---

## Concepts

### Meters

A meter defines **what** you track. Each meter is a billable dimension (API calls, storage, seats, etc.).

Key properties:
- **slug**: unique identifier (`llm_input_tokens`, `tts_characters`, `storage_gb`, `universal`)
- **unit**: what "1" means for this meter (`tokens`, `characters`, `seconds`, `pages`, `images`, `requests`, etc.)
- **credit_cost**: universal credits consumed per unit (NULL = no fallback to universal pool)
- **period_interval**: reset cadence (`'1 month'`, `'1 year'`, NULL = never resets)
- **rollover_cap**: max unused units carried forward on reset (NULL = unlimited rollover)

### Balances

One row per (entity, meter). Tracks current state without needing to aggregate the ledger. Recording usage updates the balance atomically.

Key fields: `current_usage`, `effective_limit`, `purchased_credits`, `period_start`, `period_credits`, `rollover_credits`, `next_expires_at`.

### Credits

Grant credits via the ORM. A successful grant updates the balance and appears in the ledger. Three credit types control reset behavior:

| Type | On period reset | Example |
|---|---|---|
| `permanent` | Survives indefinitely | One-time purchase, promo code |
| `period` | Zeroed completely | "1000 API calls/month included with Pro" |
| `rollover` | Unused portion carries forward (capped) | "Unused credits roll over, max 500" |

Credits can also have an `expires_at` timestamp. Expired credits are automatically removed on next access (lazy enforcement).

### Universal Credits

A fallback credit pool shared across meters. A meter opts in by setting `credit_cost > 0`. When a meter's own quota is exceeded, the system automatically deducts `credit_cost * quantity` from the `universal` meter's balance, subject to the payer's [overflow settings](#overflow-and-monthly-spend-limit).

The universal meter is just a regular meter with slug `'universal'` — it has its own balance, credits, and period settings.

---

## Blueprint Provisioning

### billing_module

Enable billing in your blueprint's modules list:

```ts
modules: ['billing_module']
```

This enables meter definitions, per-entity balances, a ledger, credit grants, usage recording, and quota checks.

### billing_provider_module

Optional bridge to external payment providers:

```ts
modules: ['billing_module', 'billing_provider_module']
```

This enables external customer and product mappings, subscription tracking, and webhook deduplication.

---

## Setting Up Meters (via ORM)

After provisioning, configure meters by creating rows via the ORM:

```ts
// Monthly API quota
await db.meter.create({
  data: {
    slug: 'api_calls',
    displayName: 'API Calls',
    meterType: 'quota',
    periodInterval: '1 month',
  },
});

// Storage (never resets)
await db.meter.create({
  data: {
    slug: 'storage_gb',
    displayName: 'Storage (GB)',
    meterType: 'quota',
  },
});

// Universal credit pool (monthly reset)
await db.meter.create({
  data: {
    slug: 'universal',
    displayName: 'Universal Credits',
    meterType: 'credit_pool',
    periodInterval: '1 month',
  },
});

// API calls fall back to universal credits (2 credits per call)
await db.meter.update({
  where: { slug: 'api_calls' },
  data: { creditCost: 2 },
});

// Monthly tokens with rollover (max 500 carry forward)
await db.meter.create({
  data: {
    slug: 'tokens',
    displayName: 'Tokens',
    meterType: 'quota',
    periodInterval: '1 month',
    rolloverCap: 500,
  },
});
```

---

## Granting Credits (via ORM)

Create a credit grant through the ORM. You do not need to update the balance or ledger separately.

```ts
// Monthly plan grant (resets each period)
await db.meterCredit.create({
  data: {
    meterId: meterId,
    entityId: entityId,
    amount: 1000,
    creditType: 'period',
    reason: 'plan:pro_monthly',
  },
});

// One-time permanent purchase
await db.meterCredit.create({
  data: {
    meterId: meterId,
    entityId: entityId,
    amount: 500,
    creditType: 'permanent',
    reason: 'purchase:invoice_123',
  },
});

// Rollover bonus credits
await db.meterCredit.create({
  data: {
    meterId: meterId,
    entityId: entityId,
    amount: 200,
    creditType: 'rollover',
  },
});

// Promo credits that expire at year end
await db.meterCredit.create({
  data: {
    meterId: meterId,
    entityId: entityId,
    amount: 500,
    creditType: 'permanent',
    expiresAt: '2026-12-31T00:00:00Z',
    reason: 'promo:WELCOME2026',
  },
});
```

---

## Recording Usage

Call `recordUsage` from a cloud function or custom GraphQL mutation with service-role access:

```ts
const result = await client.recordUsage({
  slug: 'api_calls',
  entityId: entityId,
  quantity: 10,
  metadata: { requestId: 'abc123' },
});
// Returns: boolean (true = allowed, false = over quota or meter not found)
```

`recordUsage` records allowed usage and refuses an unknown meter or an amount beyond available capacity. It respects credit expiration, period boundaries, and the configured universal credit fallback.

### Quantity
`quantity` defaults to 0 — callers must specify explicitly.

---

## Checking Quotas

`checkBillingQuota` checks available capacity without recording usage or changing balances:

```ts
const hasCapacity = await client.checkBillingQuota({
  slug: 'api_calls',
  entityId: entityId,
  quantity: 10,
});
// Returns: boolean (true = has capacity, false = would exceed quota)
```

A quota check considers expired credits, the current billing period, and any enabled universal fallback. The result does not reserve capacity for a later write.

---

## Period Reset (Detail)

Periods define billing cycles per meter. Each meter independently decides its reset cadence.

### Configuration

| `period_interval` value | Behavior |
|---|---|
| `'1 month'` | Monthly reset cycle |
| `'1 year'` | Annual reset cycle |
| `'7 days'` | Weekly reset cycle |
| `NULL` | No reset — credits accumulate forever (accrual mode) |

### Period Reset Timeline

```
Period 1                    Period 2                    Period 3
├────────────────────────┤├────────────────────────┤├──────────
│ period_start            │ period_start            │ period_start
│                         │                         │
│ usage accumulates...    │ usage accumulates...    │ ...
│ ─────────────>          │ ─────────────>          │
│                         │                         │
│ AT PERIOD BOUNDARY:     │                         │
│ 1. current_usage → 0   │                         │
│ 2. period credits → 0  │                         │
│ 3. rollover calculated │                         │
│ 4. period_start = now() │                         │
```

### What resets vs what doesn't

```
                     Period reset
                         │
 ┌───────────────────────┼───────────────────────┐
 │     ZEROED            │     SURVIVES           │
 ├───────────────────────┼───────────────────────┤
 │ current_usage → 0     │ permanent credits      │
 │ period_credits → 0    │ plan_limit             │
 │                       │ rollover (up to cap)   │
 └───────────────────────┴───────────────────────┘
```

---

## Credit Expiration (Detail)

Credits can have an `expires_at` timestamp. Expiration is enforced lazily — expired credits are cleaned up on the next call to `record_usage`.

Expired credits no longer count toward available capacity, including when a new period starts. Expired credits do not roll over.

---

## Rollover Credits (Detail)

Rollover credits carry unused capacity forward across period resets, up to a configurable cap.

Carry-forward is limited by the unused capacity, the available rollover credits, and the configured cap. A `null` cap imposes no additional limit.

### Rollover Example

```
Month 1: rollover_credits = 1000, rollover_cap = 500, used 700 of 1500 limit
  unused = 1500 - 700 = 800
  rollover = MIN(800, 1000, 500) = 500  ← capped at rollover_cap
  → 500 credits carry to Month 2

Month 2: rollover_credits = 500, used 0 of 1200 limit
  unused = 1200 - 0 = 1200
  rollover = MIN(1200, 500, 500) = 500  ← full rollover carries again
  → 500 credits carry to Month 3

Month 3: rollover_credits = 500, used 1200 of 1200 limit
  unused = 1200 - 1200 = 0
  rollover = MIN(0, 500, 500) = 0       ← nothing unused to roll over
  → 0 credits carry to Month 4
```

---

## Universal Credits Waterfall (Detail)

When a meter's own quota is exceeded, the system can fall back to a shared universal credit pool.

Universal fallback requires a positive `credit_cost` and enough universal credits to pay for the requested quantity. If local quota is insufficient and the shared pool cannot cover the request, the request is refused.

### Waterfall Diagram

```
  record_usage('api_calls', entity, 10)
         │
         ▼
  ┌──────────────────────┐
  │ api_calls balance     │
  │ usage: 950 / limit: 1000 │
  │ 950 + 10 = 960 ≤ 1000│
  │ → ALLOW (own quota)   │
  └──────────────────────┘

  record_usage('api_calls', entity, 100)
         │
         ▼
  ┌──────────────────────┐
  │ api_calls balance     │
  │ usage: 960 / limit: 1000 │
  │ 960 + 100 = 1060 > 1000 │
  │ → OVER LIMIT          │
  │ credit_cost = 2       │
  └──────────┬───────────┘
             │ cost = 2 * 100 = 200
             ▼
  ┌──────────────────────┐
  │ universal balance     │
  │ usage: 300 / limit: 500 │
  │ 300 + 200 = 500 ≤ 500│
  │ → ALLOW (via universal)│
  └──────────────────────┘

  record_usage('api_calls', entity, 50)
         │
         ▼
  ┌──────────────────────┐
  │ api_calls balance     │
  │ usage: 1060 / limit: 1000│
  │ 1060 + 50 = 1110 > 1000│
  │ → OVER LIMIT          │
  │ credit_cost = 2       │
  └──────────┬───────────┘
             │ cost = 2 * 50 = 100
             ▼
  ┌──────────────────────┐
  │ universal balance     │
  │ usage: 500 / limit: 500 │
  │ 500 + 100 = 600 > 500│
  │ → REJECT (exhausted)  │
  └──────────────────────┘
```

---

## Overflow and Monthly Spend Limit

Each payer controls whether over-quota usage may draw from the universal pool, and how many universal credits that overflow may consume per UTC calendar month. The settings live on the payer's `universal` balance. The mutation and query below are served by the `usage` GraphQL API.

| Mode | `allowOverflow` | `monthlySpendLimit` |
|---|---|---|
| Off | `false` | `null`, or keep the previous limit |
| Limited | `true` | Non-negative credit amount (`"0"` blocks all overflow that costs credits) |
| Unlimited | `true` | `null` |

The default is Unlimited. Unlimited only removes the monthly cap: the universal balance and other quota checks still apply.

- The limit counts **universal credits**, not money.
- A request that would push the month's overflow above the limit is refused as a whole; reaching the limit exactly is allowed. `checkBillingQuota` applies the same settings.
- The settings do not affect included usage, charges covered by a non-universal [category pool](./category-meter.md), usage recorded directly on the `universal` meter, checkout purchases, or the Stripe invoice.
- The month is independent of any meter's `periodInterval`. Changing the mode or limit does not reset the amount used.
- Reversing an overflow charge made in the current month releases that amount.

### Updating the settings

The caller must be authenticated and be either the payer or hold `admin_account` for the payer organization. Send both settings each time.

```graphql
mutation SetOverflow($payerId: UUID!, $allowOverflow: Boolean!, $monthlySpendLimit: BigFloat) {
  setBillingOverflow(input: {
    entityId: $payerId
    allowOverflow: $allowOverflow
    monthlySpendLimit: $monthlySpendLimit
  }) {
    result
  }
}
```

```json
{ "payerId": "<payer-uuid>", "allowOverflow": true, "monthlySpendLimit": "250.5" }
```

`result` is `false` when the payer has no `universal` balance yet; the mutation does not create one.

### Reading the settings

`billingBalances` is provided by `billing_provider_module` and only returns rows the caller can access.

```graphql
query OverflowSettings($payerId: UUID!) {
  billingBalances(
    first: 1
    where: { entityId: { equalTo: $payerId }, meterSlug: { equalTo: "universal" } }
  ) {
    nodes {
      allowOverflow
      monthlySpendLimit
      monthlySpendUsed
      spendPeriodStart
    }
  }
}
```

`monthlySpendUsed` belongs to the month in `spendPeriodStart`. Show it only when that is the start of the current UTC month; otherwise show zero.

---

## Billing Provider Bridge

The `billing_provider_module` maps external payment events to internal billing operations.

### Webhook Processing

Call `processBillingEvent` with the provider's stable event ID before applying webhook effects:

```ts
const isNewEvent = await client.processBillingEvent({
  provider: 'stripe',
  idempotencyKey: stripeEvent.id,
  payload: stripeEvent,
});

if (isNewEvent) {
  // Process the event: grant credits, update subscriptions, etc.
}
```

The call returns `true` for a new event and `false` for a duplicate. Only apply the webhook's billing effects for a new event.

### Provider Tables

| Table | Purpose |
|---|---|
| `billing_customers` | Maps `(provider, entity_id)` to external customer IDs |
| `billing_products` | Maps `(provider, resource_id)` to external product IDs |
| `billing_subscriptions` | Subscription lifecycle (status, period boundaries, metadata) |
| `billing_events` | Tracks provider events for deduplication |

### Provider Integration Flow

```
  Stripe/Paddle webhook
         │
         ▼
  ┌─────────────────────┐
  │ Cloud Function       │
  │ (Knative worker)     │
  └──────────┬──────────┘
             │
             ▼
  ┌─────────────────────┐
  │ processBillingEvent │  ← Dedup check
  │ (idempotency_key)   │
  └──────────┬──────────┘
         ┌───┴───┐
         │       │
      new     duplicate
         │       │
         ▼       ▼
  Process event  Skip
  (grant credits,
   update sub,
   etc.)
```

---

## Ledger Entry Types

All state changes are recorded in the append-only `ledger` table for full audit trail:

| Entry Type | When | Delta |
|---|---|---|
| `increment` | `record_usage` records consumption | +quantity |
| `credit_purchase` | Credit inserted via `meter_credits` | +amount |
| `reset` | Period reset zeroes usage | -old_usage |
| `rollover` | Unused credits carry forward | +rollover_amount |
| `expired` | Expired credits removed | -expired_total |
| `credit_deduction` | Universal credits consumed via waterfall | +cost (on universal meter) |
| `adjustment` | Manual admin adjustment | +/- amount |

### Ledger Timeline Example

```
Time  Entry Type        Delta   Usage After  Notes
─────────────────────────────────────────────────────────
T1    credit_purchase   +1000   0            Period credits granted
T2    increment         +50     50           API calls recorded
T3    increment         +200    250          More API calls
T4    expired           -100    250          Promo credits expired
T5    reset             -250    0            Monthly period boundary
T6    rollover          +300    0            Unused credits carried forward
T7    increment         +10     10           New period begins
T8    credit_deduction  +20     10           Universal credits used (on universal meter)
```

---

## SDK Usage Patterns

> **Note:** Full SDK types require codegen regeneration after provisioning the billing module. The ORM patterns below show the expected shape based on the table structure.

### Reading balances

```ts
const balance = await db.balance.findFirst({
  where: {
    entityId: entityId,
    meterSlug: 'api_calls',
  },
  select: {
    currentUsage: true,
    effectiveLimit: true,
    purchasedCredits: true,
    periodStart: true,
    periodCredits: true,
    rolloverCredits: true,
    nextExpiresAt: true,
  },
});
```

### Reading ledger history

```ts
const entries = await db.ledger.findMany({
  where: { entityId: entityId, meterSlug: 'api_calls' },
  orderBy: { createdAt: 'DESC' },
  take: 50,
  select: {
    delta: true,
    usageAfter: true,
    entryType: true,
    ledgerClass: true,
    metadata: true,
    createdAt: true,
  },
});
```

---

## Common Patterns

### Monthly SaaS with overage billing
1. Create an `api_calls` meter with `periodInterval: '1 month'` and `creditCost: 1`
2. Create a `universal` meter with `periodInterval: '1 month'`
3. Grant `period` credits on the API calls meter (monthly plan allowance)
4. Grant `period` credits on the universal meter (overage budget)
5. When the monthly allowance is used up, overages automatically draw from universal credits

### Promotional credits with expiration
- Grant `permanent` credits with an `expiresAt` date and a `reason` (e.g. `'promo:SUMMER2026'`)
- Credits are usable immediately and auto-removed after expiration on next access
- No cron needed — lazy enforcement handles cleanup

### Rollover credits (use it or carry it)
1. Create a meter with `periodInterval: '1 month'` and `rolloverCap: 500`
2. Grant `rollover` credits on that meter
3. Each month, unused credits carry forward up to the cap
4. Rollover credits that themselves go unused in the next period are re-evaluated against the cap

### Feature gating via quota check
1. Create a meter with no period (permanent capacity)
2. Grant 1 `permanent` credit to enable the feature
3. Use `check_billing_quota` in RLS policies or application code as a boolean gate
4. The STABLE function property ensures safe use in RLS without per-row side effects

### Per-entity credit configuration
A single meter can have all three credit types simultaneously:
- **period** credits: monthly plan allowance (zeroed on reset)
- **permanent** credits: one-time purchases that never expire
- **rollover** credits: bonus credits where unused portion carries forward

The admin chooses the credit type when granting — the system handles the rest.

---

## Concurrent Usage

Concurrent usage requests cannot spend the same available capacity twice. A read-only quota check does not guarantee that a later usage request will fit.
