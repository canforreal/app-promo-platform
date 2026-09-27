# PHASE_0_FOUNDATION.md

# Phase 0 — Engineering Foundation

## 1. Purpose

Phase 0 establishes the engineering foundation of the repository.

The goal is not to implement product features yet.

The goal is to create a stable, testable and maintainable base for later phases.

Phase 0 must be completed before Template Schema implementation begins.

---

# 2. Phase 0 Success Criteria

Phase 0 is complete when:

* the monorepo is initialized,
* all core applications can start,
* TypeScript configuration is shared and working,
* linting and formatting work,
* test infrastructure works,
* environment validation works,
* PostgreSQL connection foundation works,
* migration infrastructure works,
* API health endpoint works,
* worker process can start,
* provider abstractions have basic foundations where required,
* CI can run the basic quality checks,
* documentation reflects the real repository state.

No major V1 product feature needs to exist yet.

---

# 3. Required Repository Structure

Create or prepare the following high-level structure:

```text id="g4a80k"
/apps
  /web
  /api
  /worker

/packages
  /template-schema
  /template-engine
  /scene-renderer
  /template-factory
  /component-library
  /device-library
  /store-validator
  /auth
  /billing
  /storage
  /queue
  /shared
  /testing

/docs
```

Not every package needs implementation during Phase 0.

Packages may initially contain only the minimum structure necessary for workspace recognition.

Do not prematurely implement their product logic.

---

# 4. Package Manager

Use:

```text id="h0ndbh"
pnpm
```

Use workspace support.

Expected root files may include:

```text id="um7ea6"
package.json
pnpm-workspace.yaml
turbo.json
tsconfig.base.json
```

Do not use multiple package managers in the same repository.

Do not commit npm/yarn lockfiles if pnpm is the selected package manager.

---

# 5. Monorepo Tooling

Use Turborepo or equivalent documented workspace orchestration.

Initial tasks should support:

* build,
* dev,
* lint,
* typecheck,
* test.

Example conceptual commands:

```text id="13mwm6"
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
```

Root scripts should orchestrate workspace tasks.

---

# 6. TypeScript

Use TypeScript across:

* web,
* API,
* worker,
* shared packages.

Create a common base TypeScript configuration.

Application/package configs may extend the shared config.

Enable strict TypeScript behavior unless a documented incompatibility requires otherwise.

Avoid broad use of:

```text id="fc13q8"
any
```

Use explicit types or unknown with validation where appropriate.

---

# 7. Web Application Foundation

Create:

```text id="9q3nnk"
/apps/web
```

Use:

* Next.js,
* React,
* TypeScript.

Phase 0 web responsibilities are minimal.

Required:

* application starts successfully,
* basic root page exists,
* environment handling works,
* shared lint/typecheck/test commands work.

Do not implement:

* landing page,
* pricing,
* Template Studio,
* user dashboard,
* billing UI,
* template marketplace/discovery.

A simple development placeholder is enough.

---

# 8. API Application Foundation

Create:

```text id="f0v9ek"
/apps/api
```

Use:

* Node.js,
* TypeScript,
* Fastify.

Phase 0 API should establish:

* application bootstrap,
* environment validation,
* request logging,
* correlation/request ID,
* centralized error handling,
* health endpoint,
* database connection foundation,
* graceful shutdown.

Example health endpoint:

```text id="4ef2cu"
GET /health
```

The endpoint should return an appropriate status without exposing secrets.

---

# 9. Worker Application Foundation

Create:

```text id="qlj6ke"
/apps/worker
```

Worker should:

* boot successfully,
* validate environment,
* initialize logging,
* support graceful shutdown,
* have a placeholder worker lifecycle.

Do not implement video rendering yet.

Do not implement FFmpeg processing yet unless required only to verify an installed dependency and explicitly documented.

Phase 0 worker only proves that a separate asynchronous service can exist.

---

# 10. Shared Package

Create:

```text id="pdqd0j"
/packages/shared
```

Shared package may contain cross-application primitives such as:

* common types,
* safe utilities,
* environment-independent constants,
* standardized result/error types.

Do not turn `shared` into a dumping ground.

Domain-specific logic should stay in domain packages.

---

# 11. Testing Package

Create:

```text id="1jsnkc"
/packages/testing
```

This package may contain reusable testing helpers.

Possible examples:

* test environment setup,
* database test helpers later,
* fixture utilities,
* shared assertions.

Keep Phase 0 minimal.

---

# 12. Storage Package Foundation

Create:

```text id="zmsvl0"
/packages/storage
```

Define the initial StorageProvider contract.

Do not implement unrelated media logic yet.

The contract should be suitable for both:

* local disk,
* future object storage.

V1 implementation:

```text id="vv9c6y"
LocalDiskStorage
```

Initial implementation should be minimal and testable.

All future persistent file operations should be able to go through this abstraction.

---

# 13. Queue Package Foundation

Create:

```text id="3nm6fr"
/packages/queue
```

Phase 0 does not require the complete rendering queue.

Prepare only the architectural foundation.

The queue abstraction should eventually support:

* enqueue,
* retry,
* scheduled jobs,
* status,
* cancellation,
* stale job handling.

Do not implement render-specific workflows yet.

---

# 14. Provider Boundaries

Phase 0 must establish the following provider foundations:

## Required

* `StorageProvider` interface
* `LocalDiskStorage` implementation
* `MailProvider` interface
* `PaymentProvider` interface

## Not Required During Phase 0

The following concrete integrations are not required yet:

* SMTP production integration,
* iyzico integration,
* Stripe integration,
* subscription processing,
* production email templates,
* billing workflows.

The purpose of Phase 0 is to establish stable provider boundaries, not to implement later commercial features.

Provider interfaces must remain testable through fake/mock implementations where appropriate.

---

# 15. Environment Structure

Support separate configuration for:

```text id="hh1mcc"
local
staging
production
test
```

Do not commit production secrets.

Prepare:

```text id="3lmte6"
.env.example
```

with placeholder names only.

Never include real:

* DB passwords,
* SMTP passwords,
* API keys,
* OAuth secrets,
* payment secrets.

---

# 16. Environment Validation

Application startup should validate required environment values.

Use a typed validation approach.

The application should fail early if required configuration is invalid.

Example:

```text id="wopnrq"
DATABASE_URL missing
```

should produce a clear configuration error.

Do not silently substitute unsafe production defaults.

---

# 17. Public vs Server Environment

Clearly separate:

* values safe to expose to browser,
* private server-only values.

Do not accidentally bundle:

* DB credentials,
* SMTP password,
* OAuth client secret,
* encryption keys

into browser JavaScript.

---

# 18. PostgreSQL Foundation

Prepare PostgreSQL integration.

Phase 0 requires:

* connection configuration,
* connection health checking,
* development/test setup strategy,
* migration integration.

Do not create every future product table yet.

Only create tables strictly necessary for foundation if required.

---

# 19. Migration System

Create a versioned migration system.

Requirements:

* migrations have ordered identifiers,
* already-applied migrations are tracked,
* migrations can be executed predictably,
* migration status can be inspected,
* failures are reported clearly.

Prepare a documented recovery/rollback strategy.

Do not rely on manually editing the production database.

---

# 20. Migration Safety

Migration tooling should support future safety checks.

At minimum:

* detect migration failure,
* stop subsequent migration execution after failure,
* provide useful error output,
* avoid silently marking failed migrations as successful.

High-risk rollback automation is not required in Phase 0, but the architecture must not prevent it later.

---

# 21. Database Development Rules

Do not use production database credentials in local development.

Prepare a clear local/test database strategy.

Document expected environment variables.

Tests must never accidentally connect to production.

---

# 22. API Error Format

Prepare a standardized API error structure.

Conceptual example:

```text id="xmfjiv"
{
  "error": {
    "code": "SOME_ERROR_CODE",
    "message": "Safe user-facing message",
    "correlationId": "..."
  }
}
```

Do not expose stack traces to external clients.

Internal errors may be logged safely.

---

# 23. Correlation IDs

API requests should receive a correlation/request ID.

The ID should help connect:

* client-visible error,
* API logs,
* future worker jobs where appropriate.

Do not use sensitive user data as correlation IDs.

---

# 24. Logging

Prepare structured application logging.

Separate logging behavior by environment where appropriate.

Never log:

* passwords,
* access tokens,
* secrets,
* payment credentials.

Avoid logging complete private user payloads.

---

# 25. Graceful Shutdown

API and worker processes must handle shutdown safely.

On shutdown:

* stop accepting new work,
* close database connections,
* release resources.

Future worker jobs should be designed around safe termination.

---

# 26. Linting

Create shared lint rules.

Lint should run from repository root.

Expected:

```text id="gzj2bf"
pnpm lint
```

Lint should cover relevant workspaces.

Do not ignore large categories of errors merely to obtain a green build.

---

# 27. Formatting

Use a consistent formatter.

Expected root command:

```text id="vdl0an"
pnpm format
```

or equivalent.

Formatting configuration must be committed.

---

# 28. Type Checking

Provide root typecheck command.

Example:

```text id="bskfzw"
pnpm typecheck
```

All current Phase 0 workspaces should pass.

---

# 29. Unit Testing

Set up a TypeScript-compatible unit testing framework.

Use one consistent testing approach unless different frameworks are technically necessary.

Provide root command:

```text id="wtlgh5"
pnpm test
```

At least basic foundation tests should exist so the testing pipeline is proven functional.

---

# 30. API Tests

Add at least one API-level test for the foundation.

Minimum:

* health endpoint.

Verify:

* correct HTTP status,
* safe response structure.

---

# 31. Storage Tests

`LocalDiskStorage` is mandatory during Phase 0.

Phase 0 must include automated tests for LocalDiskStorage.

Tests must use an isolated temporary directory and must never write into real application or production storage.

At minimum verify:

* write,
* read,
* exists,
* delete,
* safe directory creation,
* path traversal rejection,
* cleanup.

A Phase 0 implementation without passing LocalDiskStorage tests is incomplete.

---

# 32. Environment Tests

Add tests for configuration validation where practical.

Examples:

* required environment variable missing,
* invalid port,
* invalid environment value.

---

# 33. CI Foundation

Create a minimal CI workflow.

On pull request / relevant branch, run:

* install,
* lint,
* typecheck,
* test,
* build where practical.

Do not add deployment to production yet.

---

# 34. Secret Safety

Add at least basic repository rules to reduce secret leakage.

At minimum:

* `.env` ignored,
* `.env.example` tracked,
* sensitive local files ignored.

A dedicated secret scanner may be introduced during security hardening, but Phase 0 should not encourage insecure practices.

---

# 35. Git Ignore

Prepare `.gitignore` for:

* node_modules,
* build output,
* local env files,
* logs,
* temporary storage,
* local database artifacts where applicable,
* render temporary files.

Do not ignore source or migration files.

---

# 36. Development Scripts

Root developer experience should be simple.

Expected commands should include equivalents of:

```text id="3zlzgn"
pnpm install

pnpm dev

pnpm lint

pnpm typecheck

pnpm test

pnpm build
```

Database/migration commands should also have predictable names.

---

# 37. README

Create or update root `README.md`.

At Phase 0 it should include:

* project purpose,
* prerequisites,
* installation,
* environment setup,
* development commands,
* database basics,
* documentation entry point.

Do not duplicate the complete Product Spec inside README.

Link to `/docs/index.md`.

---

# 38. Documentation

Phase 0 implementation must remain consistent with all Phase 0 source-of-truth documents marked as `AVAILABLE`.

Required Phase 0 documents are:

* `/AGENTS.md`
* `/ARCHITECTURE.md`
* `/docs/index.md`
* `/docs/product/PRODUCT_SPEC.md`
* `/docs/plans/PHASE_0_FOUNDATION.md`
* `/docs/plans/CURRENT_STATE.md`
* `/docs/architecture/DATABASE.md`
* `/docs/architecture/PROVIDERS.md`
* `/docs/security/SECURITY.md`
* `/docs/operations/BACKUP_RESTORE.md`

Before implementing Phase 0 work, Codex must follow the standard documentation reading order:

```text
AGENTS.md
    ↓
docs/index.md
    ↓
docs/plans/CURRENT_STATE.md
    ↓
task-specific Phase 0 documents
```

Any unavoidable deviation from documented architecture must be explicitly reported and documented before being treated as permanent architecture.

Do not silently override one Phase 0 source-of-truth document with implementation assumptions.


---

# 39. CURRENT_STATE

At the end of every meaningful Phase 0 task, update:

```text id="kow9bk"
/docs/plans/CURRENT_STATE.md
```

Keep it concise.

Required headings:

* Current Phase
* Completed
* In Progress
* Database / Migrations
* Tests
* Known Issues
* Next Recommended Task

---

# 40. Phase 0 Explicit Non-Goals

Do NOT implement the following during Phase 0:

* complete authentication,
* Google login,
* GitHub login,
* Template Studio,
* Template Factory,
* Scene Engine,
* Template Schema product implementation,
* video rendering,
* FFmpeg pipeline,
* payment flow,
* iyzico,
* credit ledger,
* subscriptions,
* Store Validator,
* recommendation system,
* public showcase,
* marketing landing page,
* pricing UI,
* admin feature modules,
* advanced analytics.

Only foundations that those systems will later depend on may be prepared.

---

# 41. Avoid Premature Database Modeling

Do not create dozens of speculative product tables during Phase 0.

Detailed product tables should be added when their domain phase begins.

Foundation should prove:

* database works,
* migrations work,
* tests work.

---

# 42. Avoid Premature Authentication

Do not spend Phase 0 implementing the entire authentication system.

Only create the minimum architectural placeholders if necessary.

Full authentication belongs to a later dedicated phase.

---

# 43. Avoid Premature UI

Do not build the final marketing site.

Do not spend time polishing animations, sections or pricing cards.

A basic placeholder web page is sufficient.

Product UI comes after the technical core is validated.

---

# 44. Avoid Premature Rendering

Do not implement full video rendering.

Do not implement final image rendering.

Do not install large rendering infrastructure without a current Phase 0 requirement.

Rendering belongs to later phases.

---

# 45. Dependency Review

Before adding a dependency during Phase 0:

1. determine why it is necessary,
2. confirm there is not already an equivalent,
3. check maintenance status,
4. consider licensing,
5. avoid unnecessary infrastructure.

Keep foundation dependencies controlled.

---

# 46. Initial Technology Direction

Unless repository constraints require a justified change, Phase 0 should prepare for:

### Web

Next.js
React
TypeScript

### API

Node.js
Fastify
TypeScript

### Worker

Node.js
TypeScript

### Database

PostgreSQL

### Workspace

pnpm

### Monorepo orchestration

Turborepo

Exact library versions should use stable supported releases available at implementation time.

---

# 47. Phase 0 Verification Checklist

Before declaring Phase 0 complete, verify:

```text
[ ] pnpm install succeeds

[ ] monorepo workspace resolves correctly

[ ] web app starts

[ ] API starts

[ ] worker starts

[ ] GET /health succeeds

[ ] PostgreSQL connection can be validated

[ ] migration runner works

[ ] migration status works

[ ] repeated migration execution behaves safely

[ ] failed migration is not silently accepted

[ ] test database cannot accidentally target production

[ ] environment validation works

[ ] public/server environment values are separated

[ ] StorageProvider contract exists

[ ] LocalDiskStorage implementation exists

[ ] persistent storage root is configuration-driven

[ ] temporary storage is separated from persistent storage

[ ] LocalDiskStorage write test passes

[ ] LocalDiskStorage read test passes

[ ] LocalDiskStorage exists/delete tests pass

[ ] LocalDiskStorage path traversal protection test passes

[ ] LocalDiskStorage tests use isolated temporary directories

[ ] MailProvider interface exists

[ ] PaymentProvider interface exists

[ ] safe structured logging exists

[ ] correlation/request IDs exist

[ ] centralized API error handling exists

[ ] private stack traces are not exposed through API responses

[ ] CORS foundation is restricted/configurable

[ ] basic security-header foundation exists where applicable

[ ] lint passes

[ ] typecheck passes

[ ] unit tests pass

[ ] API foundation tests pass

[ ] build passes

[ ] .env files are ignored

[ ] .env.example contains placeholders only

[ ] real secrets are not committed

[ ] README points to /docs/index.md

[ ] README explains local development data is not a production backup

[ ] CURRENT_STATE.md is updated

[ ] no major V1 product feature was prematurely implemented
```

---

# 48. Phase 0 Completion Report

When Codex finishes Phase 0, it must report:

## Changed

Important created/modified files.

## Architecture

Any important deviations or decisions.

## Database

Connection and migration status.

## Tests

Exact commands run and results.

## Known Issues

Anything preventing Phase 1.

## Documentation

Documents updated.

## Next Recommended Task

Should normally be:

> Begin Phase 1 — Template Schema v1.

Do not claim Phase 0 complete if required checks remain failing.

---

# 49. Final Phase 0 Principle

Phase 0 should create a strong engineering base without trying to build the entire product.

The desired outcome is:

> a boring, predictable, secure and testable repository foundation.

A small reliable foundation is better than a large partially implemented product.
