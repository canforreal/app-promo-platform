# Codex Task — Phase 5 Task 2 Early-Failure Host Run-Root Cleanup Fix

## Purpose

Live validation proved that successful prepare/profile-probe runs clean up their
owned Docker containers and run-unique image tags.

However, one stale host run root remains from an earlier failed Task 2 run:

```text
<os.tmpdir>/app-promo-image-validation/14889c91529dbb511ea86e64c6518ecc
```

Its observed contents contain the sanitized `context/` tree only. No owned
container is present and no run-unique image tag is present.

This strongly identifies an EARLY-FAILURE cleanup gap:

```text
run root created
→ sanitized context created
→ failure occurs before/around OCI/base-image/container startup
→ command returns primary failure
→ host run root is not removed
```

This task fixes ONLY that cleanup defect.

Do not redesign Phase 5.
Do not start Task 3.

---

# 1. Canonical contract

The ACTIVE NORMATIVE V1 contract already requires:

```text
all owned host run roots are cleanup-owned by the launcher

success:
  owned run root removed

failure:
  owned run root cleanup still attempted

if a primary failure already exists:
  primary failure remains primary
  run-root cleanup failure becomes a sanitized secondary diagnostic

if no primary failure exists:
  run-root cleanup failure
  → cleanup_failure / host_run_root
```

Implementation must now match that existing contract.

No new architecture decision is required.

---

# 2. Root cause to verify in code

Inspect at minimum:

```text
scripts/image-validation/host.mjs
scripts/image-validation/cli.mjs
scripts/image-validation/context.mjs
scripts/image-validation/docker.mjs
scripts/image-validation/filesystem.mjs
```

Find the current ownership/lifecycle boundary for:

```text
create host run root
create sanitized context
Docker availability/preflight
base-image pull/inspect
derived build
container lifecycle
image-tag cleanup
run-root cleanup
```

The likely defect is that:

```text
host-run-root cleanup is registered or executed only after Docker/container
ownership reaches a later lifecycle stage
```

instead of being guaranteed immediately after the run root becomes owned.

Confirm from source before changing code.

---

# 3. Required lifecycle structure

As soon as Task 2 successfully creates and verifies:

```text
<hostRunBase>/<runId>
```

the current invocation owns that exact run root.

From that point onward, the entire command body MUST be protected by a top-level
cleanup/finalization boundary equivalent to:

```text
primaryFailure = null

try:
  create/verify context
  environment/bootstrap validation
  Docker availability
  base-image preflight
  derived-image build
  container runtime
  command-specific work
catch:
  preserve the canonical primary failure
finally:
  cleanup any owned container if one was created
  cleanup owned run-unique image tag if one was created
  cleanup owned host run root ALWAYS
```

Do not literally force this pseudocode shape if existing code has a stronger
structured lifecycle abstraction, but semantic behavior must be identical.

---

# 4. Cleanup must be resource-state aware

Early failure may occur before any Docker object exists.

Therefore cleanup MUST tolerate:

```text
run root exists
container not created
cidfile absent
derived image not built
run tag absent
```

and still remove the owned run root.

Do NOT fabricate Docker cleanup attempts when those resources were never
created.

---

# 5. Host run-root ownership proof

Before recursive removal, retain the frozen checks:

```text
hostRunBase realpath verified
hostRunRoot lexical containment under hostRunBase
run-root leaf name == current 32-lowercase-hex runId
lstat says directory
not symlink
not reparse redirection
realpath equals the expected owned run root
```

Remove ONLY the exact current owned run root.

Never:

```text
delete hostRunBase recursively
delete sibling run roots
delete by wildcard
delete all 32-hex folders
delete os.tmpdir()
```

---

# 6. Primary/secondary failure precedence

Example:

```text
Docker unavailable
→ primary:
  unsupported_environment / oci_launcher

run-root cleanup succeeds
→ returned failure remains:
  unsupported_environment / oci_launcher
```

If run-root cleanup ALSO fails:

```text
primary remains:
unsupported_environment / oci_launcher

secondary sanitized diagnostic:
cleanup_failure / host_run_root
```

Do not replace the true original failure.

If the command's work succeeded but run-root cleanup alone fails:

```text
cleanup_failure / host_run_root
```

is primary.

---

# 7. Failure paths that MUST clean run root

Add focused coverage for at least:

```text
A. failure immediately after run-root creation
B. sanitized-context construction failure
C. Docker CLI unavailable
D. Docker daemon unavailable
E. immutable base pull failure
F. platform-aware base inspect failure
G. base identity mismatch
H. derived image build failure before container creation
I. container launch failure
J. normal success
```

For A–J, after invocation settles:

```text
owned hostRunRoot must not exist
```

unless the test intentionally injects run-root deletion failure.

---

# 8. Injected cleanup failure test

Add a deterministic test hook/fake filesystem case where:

```text
primary operation fails
AND
run-root deletion fails
```

Assert:

```text
original primary code/stage retained
cleanup_failure / host_run_root recorded only as secondary
```

Also test:

```text
operation succeeds
run-root deletion fails
→ cleanup_failure / host_run_root is primary
```

Do not expose test-only behavior in production CLI.

---

# 9. No successful-run regression

Retain already-live-proven behavior:

```text
prepare success
→ no owned container
→ no run tag
→ no current owned run root

profile-probe success
→ no owned container
→ no run tag
→ no current owned run root
```

Do not change browser, Playwright, Canvas, image identity, routing, or profile
attestation logic.

---

# 10. Stale historical root

The existing stale root predates this fix.

The implementation MUST NOT add a global startup sweeper that deletes arbitrary
old-looking run directories.

After the code fix is validated, the user may manually delete the known stale
root:

```text
14889c91529dbb511ea86e64c6518ecc
```

only after confirming it is the already-observed stale Task 2 context.

Do not make global stale-directory scavenging part of Task 2 V1.

---

# 11. Tests

Run Task 2 focused tests and add explicit assertions for early-failure cleanup.

At minimum, test results must demonstrate:

```text
run-root cleanup on Docker CLI unavailable
run-root cleanup on base_image failure
run-root cleanup on build failure
run-root cleanup on launch failure
success cleanup
primary/secondary precedence
no sibling deletion
no hostRunBase deletion
```

---

# 12. Live validation

After code/tests pass, use the REAL user PowerShell/Docker Desktop environment
for live certification.

Codex sandbox Docker availability is NOT the live authority.

The user-side live commands are:

```text
pnpm image:validate:prepare
pnpm image:validate:profile-probe -- --json
```

Then externally verify:

```powershell
docker ps -a --filter "name=app-promo-image-validation" --format "{{.ID}} {{.Names}} {{.Status}}"

docker image ls --filter "reference=app-promo-image-validation:*" --format "{{.ID}} {{.Repository}}:{{.Tag}}"

Get-ChildItem "$env:TEMP\app-promo-image-validation" -Force -ErrorAction SilentlyContinue
```

For a clean certification run, no NEW invocation-owned run root may remain.

---

# 13. Repository gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm security:secrets
```

Run canonical Scene Renderer visual regression.

Run Task 2 focused tests.

Run:

```text
git diff --check
```

---

# 14. Scope

Do NOT implement:

```text
Task 3 profiles/resources/fixtures
Task 4 goldens/validate/update/inspect orchestration
Task 5 CI hardening
production rendering
database/migrations
global stale-run scavenger
```

---

# Completion decision

The fix is complete only if:

```text
[ ] root cause confirmed in existing lifecycle code
[ ] owned run-root cleanup registered immediately after ownership
[ ] all pre-container failures cleanup run root
[ ] success still cleans run root
[ ] no fake Docker cleanup before ownership
[ ] primary failure precedence preserved
[ ] cleanup failure secondary behavior tested
[ ] sibling/base directories protected
[ ] focused tests pass
[ ] repository gates pass
[ ] user-side live prepare passes
[ ] user-side live profile-probe passes
[ ] no NEW run root remains after live commands
```

Task 2 remains incomplete until live cleanup is re-certified.

---

# Completion Report

Report:

## Files Changed

## Root Cause

State the exact lifecycle path that failed to guarantee host-run-root cleanup.

## Cleanup Ownership Fix

## Failure Precedence

## Focused Tests

## Repository Gates

## Live Validation Status

If Codex cannot access the user's Docker Desktop, state:

```text
LIVE USER-HOST VALIDATION REQUIRED
```

Do not report the task live-certified from sandbox-only evidence.

## Scope Audit

## Task 2 Certification

Before user-host live recheck:

```text
Phase 5 Task 2 — IMPLEMENTATION FIX APPLIED, LIVE CLEANUP RE-CERTIFICATION PENDING
```

After user-host live recheck passes:

```text
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
```

## Final Decision

Before live recheck:

**Phase 5 Task 2 early-failure run-root cleanup fix applied. User-host live cleanup re-certification is required before Task 3.**

After live recheck:

**Phase 5 Task 2 is complete and live-certified. Review this report before starting Task 3.**
