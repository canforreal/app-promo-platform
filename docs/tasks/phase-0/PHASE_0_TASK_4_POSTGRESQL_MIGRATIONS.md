# Codex Task — Phase 0 / Task 4
## PostgreSQL Connection & Migration Foundation

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `docs/architecture/DATABASE.md`
6. `docs/security/SECURITY.md`
7. `docs/operations/BACKUP_RESTORE.md`
8. `ARCHITECTURE.md`

Read additional documentation only if this task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 4: PostgreSQL Connection and Migration Foundation**

This task establishes the database infrastructure required by later phases.

Do not model product domains yet.

Do not create speculative V1 tables.

---

# Required Outcomes

By the end of this task, the repository must have:

- validated PostgreSQL configuration
- reusable database connection/pool foundation
- database health-check support
- versioned migration runner
- migration history tracking
- migration status command
- safe repeated migration execution
- clear migration failure behavior
- isolated database test strategy
- database foundation tests
- documentation updates

Do not implement final business schemas.

---

# 1. Database Technology

Use:

```text
PostgreSQL
```

Select a maintained, TypeScript-friendly PostgreSQL client or query layer.

Requirements:

- connection pooling
- parameterized queries
- transaction support
- testability
- maintained package
- no unnecessary heavy ORM requirement

Do not select an ORM only to generate speculative product models.

If a lightweight PostgreSQL driver is sufficient for Phase 0, prefer the simpler choice.

Document the selected dependency and reason.

---

# 2. Database Configuration

Extend the validated Task 2 server configuration with database settings.

At minimum support:

```text
DATABASE_URL
```

or an equivalent clearly documented configuration model.

Requirements:

- server-only
- validated
- never exposed to browser bundles
- local/test/staging/production compatible
- clear startup error when required

Do not hard-code database credentials.

---

# 3. Environment Behavior

Database configuration must respect:

```text
local
test
staging
production
```

Production must never silently fall back to a local development database.

Tests must not silently reuse a production-like `DATABASE_URL`.

Add explicit safeguards.

---

# 4. Test Database Safety

Add a test-safety check that prevents automated tests from targeting production.

Use a robust rule.

Possible signals may include:

- `APP_ENV=test`
- dedicated test database URL
- explicit database naming convention
- separate test config

Do not rely on one weak string check if a safer combination is practical.

A mistaken production target during tests must fail fast.

---

# 5. Connection Pool

Create a reusable database connection/pool module.

Requirements:

- one controlled pool per process
- explicit configuration
- graceful shutdown support
- useful internal errors
- safe structured logging

Do not create a new connection per HTTP request.

---

# 6. API Integration

Integrate the database pool into the API bootstrap cleanly.

The API must:

- initialize database connectivity in a controlled way
- close the pool during shutdown
- fail startup clearly when database initialization is required and unavailable

Do not tightly couple route modules to global mutable connection state.

---

# 7. Worker Readiness

The worker will need database access later.

Prepare reusable database infrastructure so the worker can consume the same database package/module later.

Do not add actual worker database behavior unless needed only to prove the shared foundation is reusable.

Do not begin queue logic.

---

# 8. Database Package / Location

Choose a clear home for shared database foundation.

Examples could include:

```text
packages/shared/database
```

or a dedicated narrowly scoped package if architecturally cleaner.

Do not put database connection code inside random API routes.

Avoid creating a broad "infrastructure" dumping ground.

Document the chosen boundary.

---

# 9. Database Health Check

Extend the API health system so database readiness can be checked safely.

Use a lightweight query.

Example concept:

```sql
SELECT 1
```

Requirements:

- no secrets in response
- no connection string exposure
- clear healthy/unhealthy state
- internal error logs retain correlation context where appropriate

Decide whether `/health` remains shallow and a separate readiness check is more appropriate.

If introducing separate endpoints, keep naming simple and document them.

---

# 10. Health Endpoint Semantics

Do not misrepresent application readiness.

If the API requires database connectivity to function, readiness must reflect database state.

A lightweight liveness check may remain independent if architecturally useful.

Document the distinction if both exist.

---

# 11. Migration System

Create a versioned migration system.

Requirements:

- ordered migration IDs
- deterministic execution
- migration history tracking
- pending migration detection
- status inspection
- stop on failure
- safe repeated execution

Do not manually edit the database as part of normal schema evolution.

---

# 12. Migration File Convention

Use a predictable migration file naming convention.

Example:

```text
0001_foundation.sql
0002_example_future.sql
```

Exact format may differ.

Requirements:

- sortable
- unique
- readable
- stable once applied

Do not rename already-applied migrations casually.

---

# 13. Migration History Table

Create the minimal migration-history table required by the migration runner.

Suggested logical contents:

```text
migration_id
applied_at
checksum or equivalent optional integrity metadata
```

Do not add unrelated product fields.

This table is a Phase 0 infrastructure table.

---

# 14. Migration Atomicity

Where PostgreSQL allows it safely, apply a migration transactionally.

If a migration contains operations that cannot run in a transaction, the migration system must detect/document the exception rather than pretending atomicity.

For Phase 0, keep the foundation migration transaction-safe.

---

# 15. Migration Failure

If a migration fails:

- stop immediately
- do not continue to later migrations
- do not mark failed migration as applied
- surface a useful error
- preserve database consistency as much as possible

Add a test proving this behavior.

---

# 16. Safe Re-Execution

Running migrations twice should not reapply already-applied migrations.

Add a test proving repeated execution is safe.

---

# 17. Migration Status Command

Add a predictable developer/operations command.

Example:

```text
pnpm db:status
```

It should report:

- applied migrations
- pending migrations
- latest state

Do not print database passwords or raw connection secrets.

---

# 18. Migration Run Command

Add a predictable command such as:

```text
pnpm db:migrate
```

The exact name may differ if clearly documented.

Use root scripts where practical.

---

# 19. Optional Development Reset

Do NOT add a destructive production-capable reset command casually.

If a local/test reset utility is added, it must:

- refuse production
- be clearly named as destructive
- require explicit environment safety checks

A reset utility is optional in this task.

---

# 20. Rollback Strategy

Do not pretend every migration can automatically roll back.

Document the Phase 0 policy:

- reversible migrations may support rollback
- otherwise use forward-fix or restore/recovery strategy
- destructive migrations later require explicit recovery planning

A full rollback engine is not required for Task 4 unless naturally supported by the selected approach.

---

# 21. Backup Compatibility

Ensure migration and connection design is compatible with:

`docs/operations/BACKUP_RESTORE.md`

Do not implement production backup automation in this task.

Do not store migration state outside PostgreSQL in a way that makes DB restore inconsistent.

---

# 22. Foundation Migration

Create only the minimal foundation migration(s) required for the migration system itself.

Do not create:

- users
- projects
- templates
- media
- billing
- credits
- render jobs
- support
- analytics
- legal records

Those belong to later phases.

If the migration history table is managed automatically by the runner, no additional product migration may be needed.

---

# 23. Query Safety

Use parameterized queries.

Do not concatenate untrusted values into SQL.

Even though this task has no user-facing DB queries yet, establish safe helper conventions.

---

# 24. Transaction Helper

Provide a clean way for later modules to run transactions.

Conceptual requirement:

```text
withTransaction(async tx => {
  ...
})
```

Exact API is implementation-specific.

Do not implement billing/render transaction logic yet.

Only establish a reusable transaction foundation.

---

# 25. Database Errors

Normalize database infrastructure errors internally.

Do not send raw PostgreSQL errors to API clients.

Existing Task 3 safe error handling must remain intact.

Unexpected DB failures should:

- be logged internally
- produce safe external error behavior
- retain correlation ID

---

# 26. Graceful Shutdown

Extend API shutdown to close the PostgreSQL pool.

Shutdown should remain idempotent.

Do not leak connections on SIGINT/SIGTERM.

Add smoke/test verification where practical.

---

# 27. Pool Configuration

Use sensible defaults.

Avoid excessive pool sizes.

Allow configuration later if real production need appears.

Do not expose dozens of speculative pool tuning variables in Phase 0.

---

# 28. Database Logging

Do not log full SQL queries with sensitive future parameters by default.

Log safe operational events such as:

- connection initialized
- migration started/completed
- migration failed
- database health failed

Do not print `DATABASE_URL`.

---

# 29. `.env.example`

Update `.env.example` with a placeholder database URL.

Example style:

```text
DATABASE_URL=postgresql://user:password@localhost:5432/app_promo_local
```

This is a placeholder only.

Do not use a real password.

Clearly document separate test database expectations.

---

# 30. README

Update the root README with minimal database setup guidance.

Include:

- PostgreSQL prerequisite
- local database expectation
- test database expectation
- migration command
- migration status command

Do not turn README into full database documentation.

Link to `docs/architecture/DATABASE.md`.

---

# 31. Database Foundation Tests

Add focused tests.

At minimum verify:

1. valid database configuration parses
2. missing/invalid database configuration fails where required
3. test environment refuses unsafe production target
4. pool can connect to the test database
5. lightweight health query succeeds
6. migration runner applies pending migration
7. second migration run does not reapply
8. failed migration is not marked successful
9. migration sequence stops after failure
10. migration status reports applied/pending correctly
11. graceful shutdown closes pool if testable

Use an isolated test database.

---

# 32. Test Isolation

Database tests must not pollute a normal developer database.

Use one of:

- dedicated test database
- isolated temporary schema
- another clearly safe strategy

The strategy must be documented.

Do not rely on manual cleanup by the developer.

---

# 33. Failed Migration Test

Create a test-only migration scenario or harness.

It must prove:

- a failing migration stops execution
- later migration does not run
- failed migration is not recorded as applied

Do not leave broken migration files in the real production migration directory.

Use fixtures/test harness separation.

---

# 34. Checksum / Migration Integrity

Evaluate whether migration checksums are useful.

If implemented:

- record checksum at apply time
- detect unexpected modification of already-applied migration

Do not over-engineer if the selected migration library already provides safe equivalent behavior.

Document the choice.

---

# 35. Root Scripts

Add clear scripts where appropriate.

Examples:

```text
pnpm db:migrate
pnpm db:status
pnpm db:test
```

Exact names may differ.

Keep them discoverable and documented.

---

# 36. CI Consideration

Do not require production database access in ordinary CI.

If database integration tests require PostgreSQL:

- document the requirement
- configure a safe test service/container strategy if practical
- otherwise keep CI changes minimal and explicit

Do not silently skip required DB tests in CI once the test infrastructure is available.

---

# 37. Scope Restrictions

Do NOT implement:

- user schema
- auth tables
- OAuth
- session schema
- project schema
- media schema
- template schema persistence
- render-job schema
- credit ledger
- billing tables
- payment provider
- StorageProvider
- LocalDiskStorage
- queue
- Template Schema product logic
- Scene Engine
- FFmpeg
- Store Validator
- public UI

Do not begin Task 5.

---

# 38. Verification

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run the database migration/status commands against a safe local/test PostgreSQL instance.

Verify:

- connection works
- health/readiness behavior is correct
- migration applies
- second run is safe
- migration failure test behaves correctly
- production-target protection works

If local PostgreSQL is unavailable, do not fake passing integration tests.

Report the limitation exactly.

---

# 39. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

- selected PostgreSQL library/tooling
- database package/module boundary
- migration system
- migration commands
- test isolation strategy
- tests run
- known issues

The next recommended task should be:

> Phase 0 — Task 5: Provider Foundations — StorageProvider, LocalDiskStorage, MailProvider and PaymentProvider Interfaces

unless a blocker exists.

Do not mark Phase 0 complete.

---

# 40. Completion Report

At the end report:

## Changed
Important files/modules changed.

## Dependencies
Database/migration dependencies added and why.

## Database
- config model
- pool boundary
- migration runner
- history table
- commands
- test isolation

## Migrations
List actual migration files created.

## Tests / Verification
Exact commands run and results.

## Known Issues
Any missing local PostgreSQL requirement or limitation.

## Documentation
Confirm README and `CURRENT_STATE.md` updates.

## Next Recommended Task
State Task 5 only.

Do not start it automatically.

---

# Final Principle

This task should establish a small, reliable PostgreSQL foundation.

The goal is not to model the product yet.

Prefer:

- explicit migrations
- safe environment separation
- transactional foundations
- test isolation
- predictable failure behavior

over speculative schema generation.
