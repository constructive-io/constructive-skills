# Auth Settings Reference

Authentication and session settings available through provisioning.

**SDK gap:** Set these options at provisioning through the auth preset or `sessions_module`; there is no `db.appSettingsAuth` ORM model. Use the auth operations in [auth-flow.md](./auth-flow.md) and `auth.userSettingsSecurity` for per-user MFA settings.

---

## MFA / 2FA Framework

These settings control multi-factor authentication:

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `require_mfa` | boolean | `false` | Require all users to set up MFA |
| `allow_totp_mfa` | boolean | `true` | Allow TOTP authenticator app MFA |
| `allow_email_mfa` | boolean | `true` | Allow email code MFA |
| `allow_sms_mfa` | boolean | `false` | Allow SMS code MFA |
| `allow_backup_codes` | boolean | `true` | Allow backup code generation |
| `step_up_window` | interval | `30 minutes` | How long a step-up verification remains valid |
| `mfa_challenge_expiry` | interval | `5 minutes` | How long an MFA challenge token remains valid after password verification |



---

## Anonymous Sessions

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `allow_anonymous_sessions` | boolean | `true` | Enable anonymous sessions (useful for CSRF protection and shopping carts) |

Anonymous sessions create a session record with `user_id = NULL` and `is_anonymous = true`. They are commonly used for CSRF token issuance before login and shopping cart persistence.


---

## CAPTCHA / reCAPTCHA

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `enable_captcha` | boolean | `false` | Require CAPTCHA on sign-up and password-reset |
| `captcha_site_key` | text | `null` | Public reCAPTCHA site key |

The secret key should be stored as a `simple_secret` (not in `app_settings_auth`).


---

## Cookie-Based Authentication

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `enable_cookie_auth` | boolean | `false` | Enable HTTP cookie-based authentication |
| `cookie_secure` | boolean | `true` | Secure flag (HTTPS only) |
| `cookie_samesite` | text | `'lax'` | SameSite attribute: `strict`, `lax`, or `none` |
| `cookie_domain` | text | `null` | Cookie domain scope (e.g. `.example.com`); NULL = request origin |
| `cookie_httponly` | boolean | `true` | HttpOnly flag (no JS access) |
| `cookie_max_age` | interval | `2 weeks` | Cookie Max-Age |
| `cookie_path` | text | `'/'` | Cookie path scope |

When `enable_cookie_auth = true`, the server sets a session cookie on sign-in instead of returning a bearer token in the response body. Requires `require_csrf_for_auth = true` for security.


---

## Session Management

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `session_idle_timeout` | interval | `null` | Idle timeout — sessions unused for this duration expire; NULL = no idle expiry |
| `max_sessions_per_user` | integer | `null` | Max concurrent sessions per user; NULL = unlimited |
| `allow_multiple_sessions` | boolean | `true` | Whether users can have multiple active sessions |
| `default_session_duration` | interval | `2 weeks` | Session expiration for standard logins |
| `remember_me_duration` | interval | `30 days` | Extended session duration for remember-me logins |
| `default_credential_duration` | interval | `1 hour` | Default bearer token credential expiration |


---

## Cross-Origin Token

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `allow_cross_origin_token` | boolean | `true` | Enable cross-origin session handoff tokens |

When enabled, the `request_cross_origin_token` / `sign_in_cross_origin` flow allows transferring a session from one domain to another (e.g. `app.example.com` → `admin.example.com`).


---

## rate_limit_meters_module

Billing-aware rate limit meters, distinct from the basic `rate_limits_module`. `rate_limit_meters_module` is a separate module included in the `full` preset; `sessions_module` does not provision it.

It supports plan-based sliding-window limits and per-entity or per-actor overrides.

**SDK gap:** The ORM exposes module metadata through `rateLimitMetersModule`, but does not support configuring per-plan window limits.

---

## user_credentials_module

This capability supports password sign-in, password changes, and password resets. It is included in `auth:hardened`, `b2b:storage`, and `full`. Use the public auth operations rather than accessing credential storage.
