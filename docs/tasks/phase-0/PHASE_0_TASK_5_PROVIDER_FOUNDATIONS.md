# Codex Task — Phase 0 / Task 5
## Provider Foundations — StorageProvider, LocalDiskStorage, MailProvider & PaymentProvider

Follow the project documentation reading order exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_0_FOUNDATION.md`
5. `docs/architecture/PROVIDERS.md`
6. `docs/security/SECURITY.md`
7. `docs/operations/BACKUP_RESTORE.md`
8. `ARCHITECTURE.md`

Read additional documentation only if this task genuinely requires it.

Do not load unrelated product documentation unnecessarily.

---

# Current Task

Implement only:

**Phase 0 — Task 5: Provider Foundations**

This task establishes provider boundaries and the mandatory LocalDiskStorage implementation.

Do not implement provider-dependent product features.

Do not begin billing, SMTP delivery, iyzico, object storage or rendering.

---

# Required Outcomes

By the end of this task, the repository must have:

- a stable `StorageProvider` interface
- a secure `LocalDiskStorage` implementation
- isolated storage tests
- path traversal protection
- configured persistent storage root
- configured temporary storage root
- separation between private/public logical storage namespaces where appropriate
- `MailProvider` interface
- `PaymentProvider` interface
- fake/test provider implementations where useful
- provider composition/bootstrap pattern
- updated environment validation
- updated documentation
- all repository checks passing

---

# 1. Provider Package Boundaries

Use the existing package layout.

Primary package:

```text
packages/storage
```

Storage-specific implementation belongs here.

Mail and Payment provider interfaces should live in the most appropriate existing domain package without creating unnecessary new packages.

Likely locations:

```text
packages/shared or a narrowly scoped provider module
packages/billing for PaymentProvider if architecturally appropriate
```

Before choosing the location:

- inspect the current workspace
- follow `ARCHITECTURE.md`
- avoid creating a generic infrastructure dumping ground
- avoid circular dependencies

Document the final ownership in `CURRENT_STATE.md`.

---

# 2. StorageProvider Contract

Create a small stable interface based on actual documented requirements.

It should support the minimum necessary operations for later product features.

Conceptual capabilities may include:

```text
put()
get()
delete()
exists()
copy()
move()
getMetadata()
createReadAccess()
```

Do not add methods speculatively if they are not yet needed.

The interface must not expose raw local filesystem paths to business code.

Use logical storage keys.

---

# 3. Logical Storage Keys

Storage operations must use logical keys rather than unrestricted user-supplied paths.

Examples:

```text
users/{userId}/projects/{projectId}/media/{mediaId}
templates/{templateId}/{version}/preview.webp
renders/{renderId}/output.mp4
```

This task does not need real user/project entities yet.

Use test fixtures/placeholder logical keys only.

Storage keys must:

- use normalized separators
- reject absolute paths
- reject traversal segments
- reject empty/invalid keys
- remain inside configured storage root

Do not allow:

```text
../../secret.env
C:\Windows\...
/etc/passwd
```

or equivalent escape attempts.

---

# 4. LocalDiskStorage

Implement:

```text
LocalDiskStorage
```

It is mandatory in Phase 0.

Requirements:

- root directory comes from validated environment/config
- all paths are resolved under the approved root
- directories are created safely
- binary data can be written/read
- existence can be checked
- files can be deleted
- metadata can be read where required
- errors are normalized
- no path traversal
- no unrestricted direct filesystem exposure

Use asynchronous filesystem APIs.

Do not use synchronous filesystem operations in normal runtime paths unless justified.

---

# 5. Persistent vs Temporary Storage

Phase 0 must define two separate roots:

```text
persistent storage root
temporary storage root
```

These must be configuration-driven.

Example conceptual variables:

```text
STORAGE_ROOT
TEMP_STORAGE_ROOT
```

Exact names may differ if consistent.

Persistent root is for durable LocalDiskStorage data.

Temporary root is for:

- processing files
- future render frames
- transient conversion output
- test/scratch operations

Do not mix temporary and persistent files.

---

# 6. Environment Configuration

Extend the existing typed server configuration.

Add the minimum required server-only variables.

Examples:

```text
STORAGE_ROOT
TEMP_STORAGE_ROOT
```

Requirements:

- validated
- server-only
- not exposed to browser bundle
- safe local defaults may exist only if documented
- production should use explicit paths
- roots must not overlap unsafely if the implementation can detect it

Do not add S3/R2 credentials yet.

---

# 7. `.env.example`

Update `.env.example` with placeholder paths only.

Example:

```text
STORAGE_ROOT=./var/storage
TEMP_STORAGE_ROOT=./var/tmp
```

Use paths appropriate for the current repository conventions.

Do not place real machine secrets or user-specific absolute paths in `.env.example`.

---

# 8. `.gitignore`

Ensure runtime storage directories and temporary files are ignored.

Examples may include:

```text
var/storage/
var/tmp/
```

or the selected equivalents.

Do not ignore source-controlled template fixtures or test fixtures accidentally.

---

# 9. Storage Namespaces

Prepare a simple namespace convention.

Document at least the conceptual separation for future use:

```text
private/
public/
working/
renders/
temporary/
```

Do not build a complex namespace registry if it is not required.

Private must remain the default assumption.

---

# 10. Public vs Private Storage

Do not make uploaded/user-style storage publicly web-served by default.

Phase 0 should not expose a static route over the entire storage root.

If any read-access helper is implemented, it must remain authorization-ready.

Do not create permanent public URLs for arbitrary LocalDiskStorage files.

---

# 11. Safe Read Access

If `createReadAccess()` or equivalent is implemented during this task, keep it provider-neutral and minimal.

For LocalDiskStorage, it may return an internal handle/descriptor rather than a public URL.

Do not invent signed-URL behavior that does not exist locally.

A public/download route belongs to a later product/API task.

---

# 12. File Writing

`put()` should support binary content safely.

Possible accepted inputs:

- Buffer
- Uint8Array
- stream if justified

Choose the smallest useful contract.

Do not accept arbitrary source filesystem paths from user input.

---

# 13. Atomic / Safe Writes

Where practical, avoid leaving corrupt partial persistent files.

A safe pattern may be:

```text
write temporary file
→ flush/close
→ move/rename into final persistent key
```

Do not over-engineer if the implementation platform already provides safe atomic behavior for the chosen operation.

Document the behavior.

---

# 14. File Permissions

Use safe default permissions appropriate for local server files.

Do not intentionally make private storage world-writable.

Cross-platform Windows/Linux compatibility should be considered.

Avoid hard-coding Unix-only assumptions in core logic.

---

# 15. Storage Errors

Normalize storage errors into a small internal error model.

Examples:

- not found
- invalid key
- write failed
- delete failed
- root unavailable

Do not expose full absolute server paths in public-facing error messages.

Detailed paths may appear only in safe internal logs if needed.

---

# 16. Storage Logging

Log safe operational events only where useful.

Do not log full private file contents.

Do not log user media bytes.

Avoid logging absolute paths if not necessary.

Use correlation/context when storage operations later occur inside requests/jobs.

---

# 17. Temporary Storage

Provide a minimal helper/service for temporary storage lifecycle if architecturally appropriate.

Requirements:

- controlled temp root
- unique temporary names
- cleanup capability
- no path traversal
- no use of user-controlled filenames directly

Do not build render processing yet.

---

# 18. Test Isolation

LocalDiskStorage tests must use isolated temporary directories.

Requirements:

- create a unique temp root per test/suite
- never use configured real application storage
- cleanup after test completion
- work on Windows

Do not rely on a developer manually deleting test data.

---

# 19. Mandatory Storage Tests

At minimum test:

1. write binary file
2. read binary file
3. exists true/false
4. delete existing file
5. delete/not-found behavior
6. nested safe directory creation
7. invalid empty key rejected
8. absolute path rejected
9. `../` traversal rejected
10. encoded/mixed-separator traversal rejected where relevant
11. Windows-style traversal rejected
12. root boundary cannot be escaped
13. isolated test cleanup

Add copy/move tests only if those methods are implemented.

---

# 20. Path Traversal Tests

Include explicit malicious examples.

Examples:

```text
../secret
../../secret
..\secret
C:\Windows\system.ini
/absolute/path
private/../../../secret
```

Also consider normalized separator edge cases.

Do not claim traversal protection without tests.

---

# 21. Symlink / Junction Consideration

Local storage boundary escape through symlinks/junctions should be considered.

Phase 0 does not require a highly complex sandbox if the storage root is application-controlled and users cannot create filesystem links directly.

However:

- document the trust assumption
- do not follow user-created arbitrary symlinks intentionally
- use realpath/boundary checks if implementation requires it

Do not add unsafe recursive filesystem behavior.

---

# 22. Storage Root Startup Validation

On application/provider initialization, validate the configured storage roots.

Requirements:

- path exists or can be created
- writable where needed
- persistent/temp roots are usable
- clear startup error if unusable

Do not silently fall back to an arbitrary directory in production.

---

# 23. Health Readiness

Do not automatically make `/ready` depend on storage unless the documented runtime requires storage readiness at API startup.

Evaluate the cleanest design.

At minimum provide an internal storage health/check capability for later health aggregation.

Do not expose filesystem paths in health responses.

---

# 24. StorageProvider Fake

Create a lightweight fake/in-memory provider if useful for unit tests.

Requirements:

- provider contract-compatible
- deterministic
- no production usage
- no unnecessary feature differences

Do not replace LocalDiskStorage integration tests with only a fake.

---

# 25. MailProvider Interface

Create a provider-neutral MailProvider interface.

Phase 0 does NOT require SMTP integration.

The interface should support future transactional mail needs.

Conceptual shape:

```text
send({
  to,
  subject,
  template,
  data
})
```

or an equivalent type-safe contract.

Do not expose raw SMTP concepts to business services.

---

# 26. Mail Address Types

Use safe, validated types for:

- recipient address
- subject/template identifier

Do not implement full email-template engine now.

Do not send actual email in Task 5.

---

# 27. FakeMailProvider

Create a fake/test MailProvider if useful.

It should:

- capture outgoing messages in memory
- support assertions
- never send network traffic

Do not add SMTP credentials.

---

# 28. PaymentProvider Interface

Create the provider-neutral PaymentProvider interface.

This is foundation only.

Do not implement iyzico.

Design only the minimum future capabilities required by documented billing architecture.

Likely conceptual operations may include:

```text
createPayment
verifyPayment
createSubscription
cancelSubscription
refund
verifyWebhook
getPaymentStatus
```

Do not add methods that are not justified by the existing product spec.

---

# 29. Payment Types

Provider-facing payment DTOs should not become product-domain models.

Use normalized internal provider request/result types.

Do not store raw card details.

Do not design browser card collection in this task.

---

# 30. FakePaymentProvider

Create a safe fake/test implementation if useful for future tests.

Requirements:

- deterministic
- no real network calls
- no fake production credentials
- explicit test/development-only usage

Do not implement simulated full billing behavior beyond the provider contract.

---

# 31. Provider Composition

Provider instances should be created at application composition/bootstrap boundaries.

Do not instantiate providers inside arbitrary domain functions.

Prepare a clean pattern such as:

```text
createProviders(config)
```

or equivalent.

Do not create a full dependency injection framework unless necessary.

---

# 32. Driver Configuration

Do not introduce all future provider driver env variables unless needed.

For Phase 0, storage driver may be explicitly:

```text
local
```

or LocalDiskStorage may be the only V1 foundation implementation.

Mail/Payment concrete driver selection can remain deferred until those adapters exist.

Avoid configuration that suggests SMTP/iyzico are already operational.

---

# 33. Provider Exports

Package exports should be deliberate.

Do not expose internal adapter implementation details unnecessarily.

Consumers should preferably depend on:

- interface
- normalized types
- factory/composition boundary

rather than implementation internals.

---

# 34. Browser Boundary

Storage/Mail/Payment providers are server-side infrastructure.

Do not make server provider packages importable into browser bundles by accident.

Use package exports/module boundaries appropriately.

Add a build or source check if useful.

---

# 35. Security Review

Follow `docs/security/SECURITY.md`.

Verify:

- storage traversal protection
- roots are server-only
- no secret values introduced
- private storage is not web-exposed
- fake providers cannot accidentally activate in production
- errors do not expose sensitive paths

---

# 36. Backup Compatibility

Follow `docs/operations/BACKUP_RESTORE.md`.

LocalDiskStorage must have a stable persistent root so later backup tooling can identify what must be backed up.

Temporary root must remain distinguishable and safely excludable from backup.

Document the selected directories in README/architecture notes as needed.

Do not implement backup automation yet.

---

# 37. README

Update root README with minimal provider/storage development information.

Include:

- storage root variables
- persistent vs temp distinction
- local directories are not production backup
- no SMTP/payment adapter exists yet

Link to:

```text
docs/architecture/PROVIDERS.md
```

Keep README concise.

---

# 38. Scope Restrictions

Do NOT implement:

- SMTP adapter
- production email sending
- iyzico
- Stripe
- payment flows
- subscription logic
- billing logic
- credit ledger
- S3/R2
- signed URLs
- upload API
- user media domain
- image processing
- video processing
- queue
- render worker jobs
- Template Schema
- Scene Engine
- auth
- public file routes

Do not start Task 6.

---

# 39. Dependencies

Prefer Node built-in filesystem APIs for LocalDiskStorage.

Do not add a storage library unless it is truly needed.

Avoid paid dependencies.

MailProvider and PaymentProvider interfaces should not require provider SDKs.

Do not install iyzico/Stripe/SMTP libraries in this task.

---

# 40. Verification

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run targeted LocalDiskStorage tests.

Perform a controlled local smoke check proving:

- persistent root can be initialized
- temp root can be initialized
- a test object can be written/read/deleted
- traversal is rejected

Do not use real user files.

---

# 41. Git Safety

Verify runtime storage/temp directories are ignored.

Verify no secrets or test binaries are accidentally staged/tracked.

Do not commit or push unless explicitly instructed outside this task.

---

# 42. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

- StorageProvider contract
- LocalDiskStorage implementation
- selected persistent/temp roots
- MailProvider interface
- PaymentProvider interface
- fake providers if created
- tests run
- known limitations

The next recommended task should be:

> Phase 0 — Task 6: Worker Foundation Hardening and Queue/Scheduler Abstraction

unless a blocker exists.

Do not mark Phase 0 complete.

---

# 43. Completion Report

At the end report:

## Changed
Important files/modules changed.

## Storage
- interface
- LocalDiskStorage behavior
- persistent root
- temp root
- traversal protection

Do not print sensitive absolute paths if unnecessary.

## Providers
- MailProvider interface
- PaymentProvider interface
- fake/test providers

## Dependencies
List new dependencies and why.

## Tests / Verification
Exact commands and results.

## Security
Confirm traversal tests and Git/env safety.

## Known Issues
Any limitations.

## Documentation
Confirm README and `CURRENT_STATE.md` updates.

## Next Recommended Task
State Task 6 only.

Do not begin it automatically.

---

# Final Principle

This task creates replaceable infrastructure boundaries.

The result should prove:

```text
Business Code
    ↓
Provider Interface
    ↓
Concrete Adapter
```

without implementing later product features.

LocalDiskStorage must be real, secure and tested.

MailProvider and PaymentProvider must remain interface foundations only.
