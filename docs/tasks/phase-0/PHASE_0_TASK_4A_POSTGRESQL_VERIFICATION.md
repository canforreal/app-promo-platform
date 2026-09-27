# Codex Task — Phase 0 / Task 4A
## Real PostgreSQL Verification & Task 4 Closure

Follow the documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `docs/architecture/DATABASE.md`
6. `docs/security/SECURITY.md`
7. `docs/operations/BACKUP_RESTORE.md`

This is a verification/closure task for Phase 0 Task 4.

Do not begin Task 5.

---

# Purpose

Task 4 implemented the PostgreSQL connection and migration foundation, but real PostgreSQL integration verification previously failed because no PostgreSQL server was available.

A local PostgreSQL server should now be available.

The expected databases are:

```text
app_promo_local
app_promo_test
```

Do not create product/domain tables manually.

---

# 1. Inspect Current Configuration

Before changing anything:

- inspect the existing environment/config implementation,
- inspect `.env.example`,
- inspect README database instructions,
- inspect current database scripts,
- inspect `CURRENT_STATE.md`.

Determine exactly how local and test database URLs are expected to be provided.

Do not invent a parallel environment-loading mechanism.

---

# 2. Local Secret Safety

If the user still needs to supply a real local PostgreSQL password/URL:

- use an ignored local environment file already supported by the repository,
- never write the real value to `.env.example`,
- never commit the real password,
- never print the full password/URL in the final report.

If configuration is missing, report the exact variable/file needed.

Do not weaken secret handling.

---

# 3. Confirm PostgreSQL Availability

Verify that PostgreSQL is reachable locally.

Use safe diagnostics.

Do not modify Windows firewall or expose PostgreSQL externally.

Do not install unrelated infrastructure.

---

# 4. Verify Development Database

Verify safe connectivity to:

```text
app_promo_local
```

Confirm:

- pool can connect,
- lightweight health query succeeds,
- API readiness behavior reflects database availability.

Do not create product-domain tables.

---

# 5. Verify Test Database Safety

Verify tests use:

```text
APP_ENV=test
```

and a database ending with:

```text
_test
```

Expected database:

```text
app_promo_test
```

Confirm that a production-like database target is still rejected before connection.

Do not bypass or weaken the test-safety guard just to make tests pass.

---

# 6. Run Database Test Command

Run:

```text
pnpm db:test
```

This must execute against the safe test database.

If it fails, diagnose the actual implementation/config issue.

Do not claim success unless it actually passes.

---

# 7. Migration Status

Run:

```text
pnpm db:status
```

Verify the output is useful and does not expose credentials.

---

# 8. Migration Execution

Run:

```text
pnpm db:migrate
```

Verify:

- migration-history infrastructure works,
- migration execution completes safely,
- no speculative product/domain migration is introduced.

If there are no product migrations, that is acceptable.

---

# 9. Repeated Migration Safety

Run the migration command again.

Verify:

- already-applied migration state is handled safely,
- migration history is not duplicated,
- no failure occurs simply because the command is repeated.

---

# 10. Failed Migration Behavior

Execute the existing test-only failed-migration harness/fixtures.

Verify:

- execution stops after failure,
- failed migration is not marked applied,
- later fixture migration does not run,
- production migration directory is not polluted with intentionally broken migrations.

---

# 11. Checksum / Integrity Behavior

If migration checksum integrity was implemented in Task 4, verify the associated tests pass.

Do not manually alter a real applied production-style migration merely for testing.

Use existing test fixtures.

---

# 12. API Readiness

Verify the API's documented liveness/readiness semantics.

Expected principle:

```text
/health
```

remains safe and appropriate for liveness.

Database-dependent readiness should accurately reflect PostgreSQL state.

Use the actual implementation/documentation rather than assuming endpoint names if they differ.

---

# 13. Graceful Shutdown

Verify the PostgreSQL pool closes during API shutdown.

Use tests or a controlled smoke test.

Do not leave hanging Node processes or DB connections.

---

# 14. Full Repository Verification

After real PostgreSQL validation, run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

All must pass before Task 4 is considered complete.

---

# 15. Changes

This should primarily be a verification task.

Only change code when verification discovers a real defect.

If code changes are necessary:

- make the smallest safe fix,
- add/update regression tests,
- rerun the full verification.

Do not refactor unrelated modules.

---

# 16. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

If and only if real PostgreSQL verification passes, record Task 4 as completed.

Record:

- real PostgreSQL verification completed,
- database/test database names without passwords,
- commands run,
- migration status,
- known limitations.

The next recommended task becomes:

> Phase 0 — Task 5: Provider Foundations — StorageProvider, LocalDiskStorage, MailProvider and PaymentProvider Interfaces

Do not start Task 5.

---

# Completion Report

Report:

## PostgreSQL
- reachable or not
- development database verified
- test database verified

## Configuration
List variable names/files used without printing secret values.

## Database Commands
Exact results for:
- `pnpm db:test`
- `pnpm db:status`
- `pnpm db:migrate`
- second migration run

## Safety
Confirm:
- unsafe production-like test target is rejected
- real password is not committed
- `.env.example` contains placeholders only

## API Readiness
Report liveness/readiness verification.

## Full Verification
Report:
- format
- lint
- typecheck
- tests
- build

## Changed
List any fixes made.

## Known Issues
List remaining blockers, if any.

## Documentation
Confirm `CURRENT_STATE.md` update.

## Final Decision

Use exactly one:

**Task 4 verification passed. Phase 0 Task 5 may begin.**

or

**Task 4 verification failed. Phase 0 Task 5 must not begin.**

Do not begin Task 5 automatically.
