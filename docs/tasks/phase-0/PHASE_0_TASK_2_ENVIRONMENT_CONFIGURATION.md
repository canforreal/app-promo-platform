# Codex Task — Phase 0 / Task 2
## Environment Configuration, Validation & Repository Safety

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `docs/security/SECURITY.md`
6. `ARCHITECTURE.md`

Read additional documentation only if the current task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 2: Environment Configuration and Validation**

Do not begin database, provider, rendering, authentication, billing or product-feature implementation.

---

# Pre-Task Repository Safety

The previous task reported that this folder is not yet a Git repository.

If the repository is still not initialized:

1. run `git init`,
2. use `main` as the local default branch if practical,
3. verify `.gitignore` before staging anything.

Do NOT:

- create a remote,
- push to GitHub/GitLab,
- configure credentials,
- publish the repository,
- create a commit unless explicitly required by the environment.

The goal is only to establish local repository metadata for future CI/version-control work.

If Git is unavailable, report it as a known limitation and continue with the rest of this task where possible.

---

# Required Work

Create the shared environment/configuration foundation for:

- `apps/web`
- `apps/api`
- `apps/worker`

The implementation must support these environments:

```text
local
test
staging
production
```

The configuration system must clearly separate:

- browser-safe public configuration,
- server-only private configuration,
- secrets.

The applications must fail early and clearly when required configuration is invalid.

---

# Configuration Principles

The project must not read arbitrary `process.env` values throughout the codebase.

Create a centralized, typed, validated configuration boundary.

Preferred pattern:

```text
Environment Variables
        ↓
Validation
        ↓
Typed Config
        ↓
Application Bootstrap
```

Do not scatter direct environment parsing across unrelated modules.

---

# Runtime Validation

Use a maintained, lightweight TypeScript-compatible validation approach.

The exact library may be selected during implementation.

Requirements:

- strict runtime validation,
- clear startup errors,
- typed output,
- support for optional/default values,
- support for environment-specific requirements.

Do not add multiple competing schema-validation libraries.

If the repository already contains a suitable dependency from Task 1, reuse it where appropriate.

---

# Environment Identifier

Define and validate the application environment.

Accepted values:

```text
local
test
staging
production
```

Do not silently accept arbitrary values.

If no environment is provided during local development, a documented safe local default may be used.

Production must never silently fall back to `local`.

---

# Public vs Private Environment

Create an explicit separation between:

## Public / Browser-Safe

Only values intentionally safe for browser exposure.

Examples may include:

```text
public app URL
public brand/config identifier
public analytics placeholder later
```

Do not add future variables unless this task actually needs them.

## Private / Server-Only

Examples:

```text
database URL later
SMTP password later
OAuth secrets later
payment credentials later
encryption keys later
```

Server-only values must not be imported into browser bundles.

---

# Web Application Configuration

For `apps/web`:

Create a minimal typed web configuration layer.

Requirements:

- only approved public variables may be used by browser code,
- server-only environment variables must remain server-only,
- configuration access should be centralized,
- invalid required public configuration should fail clearly.

Do not add:

- database configuration,
- SMTP configuration,
- payment configuration,
- OAuth secrets.

Those belong to later tasks.

---

# API Configuration

For `apps/api`:

Create a typed server configuration layer.

Phase 0 Task 2 may include only foundation values such as:

- environment,
- host,
- port,
- log level,
- allowed CORS origins,
- correlation/request configuration if needed.

Do not add PostgreSQL connection logic yet.

A future `DATABASE_URL` schema may be introduced during the dedicated database task.

Do not implement database placeholders that are required at startup before the database task exists.

---

# Worker Configuration

For `apps/worker`:

Create a typed server configuration layer.

Phase 0 values may include:

- environment,
- log level,
- worker identifier/name if useful,
- shutdown timeout or similarly foundational lifecycle values.

Do not add:

- queue connection,
- rendering config,
- FFmpeg config,
- storage implementation,
- database logic.

Those belong to later tasks.

---

# Port Configuration

API port configuration must be validated.

Requirements:

- valid integer,
- valid TCP port range,
- clear error on invalid input.

Use a safe development default only where appropriate.

Production configuration should remain explicit.

---

# Host Configuration

API host/listen-address configuration should be explicit.

Use a safe documented local default.

Do not expose internal services publicly by default merely for convenience.

Production host behavior must be configurable.

---

# Log Level

Create a validated log-level configuration.

Use a controlled allowlist such as:

```text
fatal
error
warn
info
debug
trace
silent
```

Exact supported values may match the selected logging implementation.

Do not accept arbitrary strings silently.

---

# CORS Origin Configuration

Prepare a centralized CORS-origin configuration.

Requirements:

- support one or more explicit origins,
- environment-driven,
- no unrestricted authenticated production CORS,
- normalize/validate origin values,
- empty/missing behavior must be explicit.

For local development, documented localhost origins may be allowed.

Do NOT use:

```text
*
```

for private/authenticated APIs in production.

This task may prepare configuration even if full API CORS middleware hardening is finalized in a later task.

If CORS middleware already exists from Task 1, connect it to this validated configuration.

---

# `.env.example`

Create or update the root:

```text
.env.example
```

It must contain placeholders only.

Include only environment values currently supported by this task.

Do not add fake production secrets.

Do not include realistic-looking secret values.

Example style:

```text
APP_ENV=local
API_HOST=127.0.0.1
API_PORT=3001
LOG_LEVEL=info
CORS_ORIGINS=http://localhost:3000
```

Exact variable names may differ if documented and consistent.

---

# Local Environment Files

Ensure local secret/config files remain ignored.

At minimum verify `.gitignore` excludes appropriate files such as:

```text
.env
.env.local
.env.*.local
```

Do not ignore `.env.example`.

Be careful not to ignore future committed non-secret config files unintentionally.

---

# Test Environment

Tests must have a predictable environment configuration.

Requirements:

- explicit `test` environment,
- no accidental production defaults,
- test config must not require production secrets,
- test process must not silently use a developer's production-like environment.

Add tests proving unsafe/invalid environment values fail.

---

# Production Safety

Add explicit safeguards so production configuration cannot silently use unsafe development defaults for sensitive behavior.

At this task's scope, this mainly applies to:

- environment identity,
- host/port assumptions,
- CORS,
- public/server config separation.

Do not implement future secret-provider logic yet.

---

# Environment Error UX for Developers

Configuration failures should be clear and actionable.

Example:

```text
Invalid environment configuration:
- API_PORT must be a valid integer between 1 and 65535
- APP_ENV must be one of local, test, staging, production
```

Do not print secret values in validation errors.

---

# Centralized Access

Applications should import validated config from a stable module rather than reading `process.env` everywhere.

Example conceptual structure:

```text
apps/api/src/config/
apps/worker/src/config/
apps/web/src/config/
```

or a carefully designed shared package if browser/server boundaries remain safe.

Do not create a shared config package that risks bundling private server values into the web client.

---

# Security Requirements

Follow `docs/security/SECURITY.md`.

Specifically verify:

- no real secrets committed,
- `.env.example` placeholders only,
- private variables not exposed to browser,
- validation errors do not print secret values,
- CORS configuration is explicit,
- production cannot silently inherit unsafe local defaults.

---

# Tests

Add focused tests for configuration behavior.

At minimum test relevant cases such as:

1. valid local config succeeds,
2. invalid environment name fails,
3. invalid port fails,
4. invalid log level fails,
5. malformed CORS origin configuration fails or is safely rejected,
6. required production configuration fails when missing if applicable,
7. browser/public configuration does not expose known private config keys.

Do not write excessive tests for trivial library behavior.

---

# Scope Restrictions

Do NOT implement in this task:

- PostgreSQL connection
- `DATABASE_URL` usage in application bootstrap
- migration runner
- StorageProvider implementation
- LocalDiskStorage
- MailProvider
- PaymentProvider
- SMTP
- authentication
- sessions
- Google/GitHub OAuth
- Template Schema
- Scene Engine
- rendering
- queue
- FFmpeg
- billing
- iyzico
- credits
- final public UI

Do not combine Task 3 work into this task.

---

# Verification

When implementation is complete, run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also perform targeted configuration smoke tests if needed.

If `pnpm dev` is used, verify applications can boot with valid local configuration.

Verify at least one invalid configuration fails intentionally.

Do not claim a command passed unless it was actually run.

---

# Documentation Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

with the actual repository state.

Record:

- configuration foundation completed,
- important environment variable names introduced,
- tests run,
- known limitations.

The next recommended task should be:

> Phase 0 — Task 3: API Foundation Hardening — Structured Logging, Correlation IDs, Error Handling, CORS and Security Headers

unless a blocker is discovered.

Do not mark Phase 0 complete.

---

# Completion Report

At the end report:

## Changed

Important files/modules created or modified.

## Environment Variables

List the variable names introduced and whether they are public or server-only.

Do not print secret values.

## Tests / Verification

List exact commands run and results.

## Git

Report whether local Git initialization was completed.

Do not push or configure a remote.

## Known Issues

List current failures or limitations.

## Documentation

Confirm whether `CURRENT_STATE.md` was updated.

## Next Recommended Task

State the next logical task.

Do not start Task 3 automatically.
