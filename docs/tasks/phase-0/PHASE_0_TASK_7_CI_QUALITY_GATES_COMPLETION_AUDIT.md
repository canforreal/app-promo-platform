# Codex Task — Phase 0 / Task 7
## CI Foundation, Repository Quality Gates & Phase 0 Completion Audit

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `docs/security/SECURITY.md`
6. `docs/architecture/DATABASE.md`
7. `docs/architecture/PROVIDERS.md`
8. `docs/operations/BACKUP_RESTORE.md`
9. `ARCHITECTURE.md`

Read additional documentation only if this task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 7: CI Foundation, Repository Quality Gates and Phase 0 Completion Audit**

This is the final Phase 0 task.

Do not implement Phase 1 Template Schema.

Do not begin Scene Engine, rendering, auth, billing, Template Studio or any product feature.

---

# Primary Goal

Phase 0 must end with a repository that is:

- reproducibly installable
- consistently formatted
- lint-clean
- type-safe
- testable
- buildable
- database-testable
- queue-testable
- secret-safe at foundation level
- CI-ready
- documentation-consistent
- auditable against the Phase 0 verification checklist

At the end of this task, Codex must decide whether Phase 0 can be formally marked complete.

---

# 1. Inspect Existing Repository Before Changing Anything

First inspect the current repository state.

Verify the actual presence and behavior of:

- root workspace scripts
- web app
- API app
- worker app
- all workspace packages
- environment validation
- PostgreSQL package
- migration runner
- LocalDiskStorage
- MailProvider interface
- PaymentProvider interface
- queue package
- worker runtime
- scheduler foundation
- tests
- README
- documentation

Do not assume previous task reports are correct without checking the repository.

Do not rewrite working systems merely for stylistic preference.

---

# 2. Git Repository Check

Verify:

- local Git repository exists
- branch is `main` or documented equivalent
- no secrets are tracked
- runtime directories are ignored
- local `.env` files are ignored
- `.env.example` remains trackable
- database password files outside repository are not tracked
- temporary/render/storage artifacts are not tracked

Do not:

- configure a remote
- push
- create credentials
- publish repository

A commit is not required.

---

# 3. CI Foundation

Create a minimal but real CI workflow suitable for the current repository.

Preferred location:

```text
.github/workflows/ci.yml
```

or an equivalent conventional workflow file.

Use GitHub Actions syntax unless the repository already documents another CI platform.

Do not require a GitHub remote to exist locally for the workflow file to be valid.

---

# 4. CI Trigger Scope

Configure CI for at least:

- pull requests
- pushes to the primary branch

Do not create production deployment workflows.

Do not create release publishing.

This is quality validation only.

---

# 5. CI Runtime

Use a current supported Node.js version compatible with the repository.

Use pnpm through the recommended maintained setup approach.

Use dependency caching where safe and simple.

Do not add complex custom cache logic unnecessarily.

---

# 6. Frozen Dependency Installation

CI must use the committed pnpm lockfile.

Use:

```text
pnpm install --frozen-lockfile
```

CI should fail if the lockfile and package manifests are inconsistent.

Do not regenerate the lockfile silently inside CI.

---

# 7. PostgreSQL CI Service

Database and queue integration tests require PostgreSQL.

Configure a PostgreSQL service/container in CI.

Requirements:

- dedicated test credentials
- dedicated test database
- database name ends in `_test`
- no production credentials
- health check/wait strategy
- localhost-only within CI job context
- disposable per workflow execution

Example conceptual database:

```text
app_promo_ci_test
```

Do not use `app_promo_local`.

Do not use any real user or production database.

---

# 8. CI Environment Variables

Configure only non-secret test values required by the current repository.

Examples may include:

```text
APP_ENV=test
DATABASE_URL=...
API_HOST=127.0.0.1
API_PORT=...
LOG_LEVEL=...
CORS_ORIGINS=...
WORKER_NAME=...
STORAGE_ROOT=...
TEMP_STORAGE_ROOT=...
```

Use safe ephemeral paths and credentials.

Do not put production secrets into workflow YAML.

Do not add future provider secrets.

---

# 9. CI Storage Isolation

Storage tests in CI must use disposable workspace/temp directories.

Ensure:

- persistent test storage is isolated
- temp storage is isolated
- path traversal tests remain active
- test files are cleaned or discarded with the runner

Do not use repository source directories as runtime storage.

---

# 10. CI Required Checks

CI must run the relevant repository checks.

At minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run:

```text
pnpm db:test
pnpm db:status
pnpm db:migrate
pnpm queue:test
```

or equivalent commands if the current repository uses different documented names.

Do not silently skip integration tests.

---

# 11. Migration Idempotency in CI

CI should verify migration behavior safely.

At minimum:

1. run migration
2. run migration again
3. ensure second run succeeds without reapplying already-applied migrations
4. verify migration status is clean

Do not mutate migration files during CI.

---

# 12. Queue Integration in CI

Run real queue integration tests against the disposable CI PostgreSQL instance.

Verify the existing integration suite runs.

Do not replace PostgreSQL queue tests with mocks in CI.

---

# 13. API Foundation Tests in CI

Ensure the existing API tests run in CI, including current coverage for:

- request IDs
- error envelope
- CORS
- security headers
- lifecycle behavior

Do not create a second separate test command unless required.

---

# 14. Worker Foundation Tests in CI

Ensure the existing worker/queue tests run.

CI does not need to run a long-lived worker indefinitely.

Use:

- test suite
- short smoke process
- controlled start/stop

only if necessary.

Do not create flaky long-running CI jobs.

---

# 15. Build Verification

CI must build all relevant workspaces.

The build must not require:

- production secrets
- payment credentials
- SMTP credentials
- future product configuration

If build currently requires unnecessary runtime-only secrets, fix the boundary rather than injecting fake production secrets.

---

# 16. Formatting Gate

Formatting must be non-mutating in CI.

Use:

```text
pnpm format:check
```

Do not run auto-format as the CI quality check.

Developers may use `pnpm format` locally.

---

# 17. Lint Gate

`pnpm lint` must be blocking.

Do not downgrade errors to warnings merely to make CI pass.

Existing documented ESLint upstream deprecation warning may remain informational if it does not fail the command.

---

# 18. Typecheck Gate

`pnpm typecheck` must be blocking.

All current workspaces must pass.

Do not exclude problematic workspace packages without documented reason.

---

# 19. Test Gate

`pnpm test` must be blocking.

Do not use:

- `--passWithNoTests`
- blanket test skips
- disabled integration suites

to obtain artificial success.

Existing legitimate test-only conditionals are acceptable if documented.

---

# 20. Secret Safety Gate

Phase 0 requires foundation secret safety.

Implement a lightweight CI secret-safety check.

At minimum verify:

- tracked `.env` secrets are absent
- `.env.example` contains placeholders only
- obvious private keys/tokens are not committed
- known server-only environment variable names are not accidentally hard-coded with real-looking secrets

Use a maintained secret scanner if practical and low-risk.

If adding a dedicated scanner would create unnecessary platform complexity, implement a documented foundation check and leave advanced scanning for production-hardening.

Do not claim enterprise-grade secret detection if only a lightweight check exists.

---

# 21. Dependency Safety Check

Evaluate a lightweight dependency audit step.

Possible:

```text
pnpm audit
```

or an equivalent maintained command.

Do not automatically upgrade dependencies in CI.

If audit reports vulnerabilities:

- report them
- classify severity
- do not silently ignore critical issues
- do not make Phase 0 completion depend on low-quality false positives without review

Document the chosen behavior.

---

# 22. CI Permissions

Use least-privilege workflow permissions.

The CI workflow should not request write permissions it does not need.

No deployment tokens.

No package publishing permission.

No repository-content writes required.

---

# 23. No Production Deployment

This task must not create:

- production deploy workflow
- staging deploy workflow
- release publishing
- Docker production image publishing
- package publishing
- infrastructure provisioning

Deployment belongs to later phases.

---

# 24. README CI Section

Update README minimally with:

- local quality commands
- database prerequisite
- queue integration test prerequisite
- CI summary
- documentation entry point

Do not copy workflow YAML into README.

---

# 25. Phase 0 Completion Audit

After CI foundation is implemented, audit the repository against:

```text
docs/plans/PHASE_0_FOUNDATION.md
```

especially the final Phase 0 verification checklist.

Do not rely only on CI.

Check each item individually against the real repository.

---

# 26. Mandatory Audit Categories

The Phase 0 audit must cover at least:

## Workspace

- pnpm workspace
- Turborepo
- app/package recognition

## Applications

- web starts
- API starts
- worker starts

## Configuration

- typed validation
- public/private separation
- environment separation

## API Foundation

- health/liveness
- readiness
- structured logging
- request IDs
- safe errors
- CORS
- security headers
- graceful shutdown

## Database

- PostgreSQL connectivity
- migration runner
- migration status
- idempotency
- failure behavior
- test DB protection

## Storage

- StorageProvider
- LocalDiskStorage
- persistent/temp separation
- traversal protection
- isolated tests

## Providers

- MailProvider interface
- PaymentProvider interface

## Queue / Worker

- queue abstraction
- migration
- concurrent claim safety
- retry
- cancellation
- stale recovery
- scheduler duplicate prevention
- graceful worker shutdown

## Repository Quality

- format
- lint
- typecheck
- tests
- build
- README
- `.gitignore`
- `.env.example`

## Documentation

- CURRENT_STATE reflects reality
- architecture docs reflect real implementation
- no Phase 1 implementation leaked into Phase 0

---

# 27. Detect Premature Product Work

Explicitly inspect for accidental implementation of:

- Template Schema product logic
- Scene Engine product logic
- Template Studio
- Template Factory
- render pipeline
- FFmpeg
- auth product system
- OAuth
- billing
- credits
- iyzico
- Store Validator
- marketing site

If any exists unintentionally, report it.

Do not delete valid foundation abstractions merely because their future package placeholders exist.

Placeholder packages are expected.

---

# 28. Full Local Verification

Run the full local quality suite.

At minimum:

```text
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm db:test
pnpm db:status
pnpm db:migrate
pnpm queue:test
```

Run migrations a second time to prove idempotency.

Use:

- `app_promo_test` for integration tests
- safe local development DB only where documented

Do not use production.

---

# 29. Runtime Smoke Verification

Perform controlled smoke tests for:

- web HTTP response
- API health/liveness
- API readiness with PostgreSQL
- worker startup
- worker clean shutdown

Do not leave processes running after verification.

---

# 30. Storage Smoke Verification

Perform a controlled LocalDiskStorage smoke test with non-user dummy data.

Verify:

- initialization
- write
- read
- delete
- traversal rejection

Clean up after.

---

# 31. Security Foundation Audit

Verify Phase 0 security requirements in `SECURITY.md`.

At minimum:

- no real secrets committed
- env files ignored
- `.env.example` placeholders only
- browser build excludes known server-only config
- API errors hide stacks
- request IDs exist
- CORS restricted
- storage traversal protected
- tests cannot target production DB
- logs avoid known secret fields
- security headers present

Do not claim full production security hardening.

This is Phase 0 foundation only.

---

# 32. Backup Architecture Audit

Verify Phase 0 obligations from:

```text
docs/operations/BACKUP_RESTORE.md
```

At this phase confirm only that:

- persistent DB/storage boundaries are clear
- temp storage is distinguishable
- migration system is backup-compatible
- README/docs do not imply local data is a production backup

Do NOT implement production backup automation.

---

# 33. Documentation Consistency Audit

Re-run a focused documentation consistency review.

Check current implementation against:

- `AGENTS.md`
- `ARCHITECTURE.md`
- `PHASE_0_FOUNDATION.md`
- `DATABASE.md`
- `PROVIDERS.md`
- `SECURITY.md`
- `BACKUP_RESTORE.md`

Classify any remaining issue:

- Blocker
- High
- Medium
- Low

Do not invent future features.

---

# 34. CI Workflow Syntax Validation

Validate the CI workflow syntax as much as possible locally.

If GitHub Actions cannot actually execute locally, inspect configuration carefully and use available tooling where practical.

Do not claim the remote CI run passed if no remote run occurred.

Distinguish:

```text
CI workflow created and locally validated
```

from:

```text
CI run passed on GitHub
```

Only claim the latter if it actually happened.

---

# 35. CI PostgreSQL Service Documentation

Document the CI PostgreSQL test database details without secrets.

Include:

- DB name convention
- test-only nature
- migration/test use

Do not document credentials beyond disposable CI placeholders.

---

# 36. No Remote Requirement

A GitHub remote is not required to complete Phase 0 locally.

Do not create a remote automatically.

The workflow may exist before the repository is pushed.

Report that remote CI execution remains unverified until the user later pushes the repository, if applicable.

This is not a blocker if local checks and workflow validation are sound.

---

# 37. ESLint Warning

The known ESLint 9 upstream deprecation warning is not a Phase 0 blocker if:

- lint command passes
- peer dependencies remain valid
- the warning does not indicate a current vulnerability

Record it as a known low-priority maintenance issue.

Do not upgrade to an incompatible ESLint major merely to remove the warning.

---

# 38. pgpass Warning

The documented future `pg` 9 `pgpass` deprecation warning is not a Phase 0 blocker if:

- current `pg` version works
- DB tests pass
- no current security defect exists

Record it as future maintenance.

Do not redesign credential handling solely for a future major version during Task 7.

---

# 39. Fixes Discovered During Audit

If the audit finds a real Phase 0 defect:

- make the smallest safe fix
- add/update regression test
- rerun affected checks
- rerun the full final suite

Do not expand product scope.

If a major architectural contradiction is found, stop and report instead of silently redesigning.

---

# 40. Phase 0 Final Decision

At the end of the audit, use exactly one decision:

```text
PHASE 0 COMPLETE
```

or:

```text
PHASE 0 NOT COMPLETE
```

Phase 0 may be marked complete only if:

- no Blocker remains
- no High issue remains
- all mandatory local verification commands pass
- real PostgreSQL integration tests pass
- LocalDiskStorage tests pass
- queue integration tests pass
- build/lint/typecheck/test pass
- required documentation is current

Medium/Low issues may remain only if they are explicitly non-blocking and documented.

---

# 41. CURRENT_STATE Update

If Phase 0 passes, update:

```text
docs/plans/CURRENT_STATE.md
```

to:

```text
Current Phase:
Phase 0 — Complete

Next Phase:
Phase 1 — Template Schema v1 Documentation & Implementation Preparation
```

Do not begin Phase 1 implementation.

Also record:

- CI workflow added
- final local verification results
- migration status
- queue migration status
- known non-blocking issues
- next required documentation files

---

# 42. Next Required Documents

If Phase 0 completes, the next work is documentation preparation before Phase 1.

According to `docs/index.md`, Phase 1 must not begin until at least:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

exist and are reviewed.

The next recommended task after Phase 0 completion must therefore be:

> Prepare and review the Phase 1 Template Schema documentation package.

Do not implement Template Schema automatically.

---

# 43. Final Completion Report

Report exactly these sections:

## CI
- workflow file
- triggers
- Node/pnpm setup
- PostgreSQL service
- checks run
- whether remote CI execution was actually performed

## Phase 0 Checklist
Summarize:
- passed items
- any remaining Medium/Low items
- any Blocker/High items

## Local Verification
Provide exact results for:
- install
- format
- lint
- typecheck
- test
- build
- db:test
- db:status
- db:migrate first run
- db:migrate second run
- queue:test
- runtime smoke tests
- storage smoke test

## Security
Summarize foundation checks.

## Database
List current migration state.

## Queue
List current queue migration/state.

## Git / Secrets
Confirm no secrets are tracked.

## Changed
List files changed in Task 7.

## Known Issues
List only real remaining issues.

## Documentation
Confirm `CURRENT_STATE.md` status.

## Final Decision
Use exactly one:

**PHASE 0 COMPLETE**

or

**PHASE 0 NOT COMPLETE**

If complete, end with:

> Next: Prepare Phase 1 Template Schema documentation. Do not begin implementation yet.

Do not start Phase 1 automatically.

---

# Final Principle

Task 7 is not a feature task.

Its job is to prove that the engineering foundation created during Phase 0 is real, reproducible and safe enough to build the product core on top of.

Do not mark Phase 0 complete because previous task reports looked successful.

Verify the repository itself.
