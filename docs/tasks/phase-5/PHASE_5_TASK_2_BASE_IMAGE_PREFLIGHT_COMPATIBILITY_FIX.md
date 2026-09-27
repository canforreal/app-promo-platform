# Codex Task — Phase 5 Task 2 Base-Image Preflight Compatibility Fix

## Purpose

A real Docker Desktop 4.92 / Docker Engine 29.8 / containerd-image-store run
exposed one concrete incompatibility in the Task 2 base-image preflight.

Observed live behavior:

```text
docker image pull --platform=linux/amd64 <immutable-index-reference>
→ succeeds

docker image inspect <expected-linux-amd64-config-id>
→ fails with "No such image"

docker image inspect --platform=linux/amd64 <immutable-index-reference>
→ succeeds and returns:
   .Id           = expected linux/amd64 config/image ID
   .Os           = linux
   .Architecture = amd64
```

Therefore the current requirement to inspect the platform config digest as a
standalone local image reference is invalid for the containerd image store used
by current Docker Desktop.

This task fixes ONLY that mismatch.

Do not redesign Phase 5.
Do not start Task 3.

---

# 1. Primary-source rule

Use current Docker documentation as authority:

- `docker image inspect IMAGE` accepts an image reference.
- `docker image inspect --platform=linux/amd64 IMAGE` selects a platform of a
  multi-platform image.
- Docker Desktop / modern Docker Engine uses the containerd image store and
  supports multi-platform image indices locally.
- A platform member's returned `.Id` may be a content/config identity without
  that digest being directly addressable as an independent image reference.

Do not require `docker image inspect <configDigest>` as a correctness gate.

---

# 2. Frozen identities remain unchanged

Keep:

```text
playwrightVersion =
1.63.0

immutable index reference =
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

target platform =
linux/amd64

expected selected platform .Id =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

No version, digest, platform, or raster-contract change.

---

# 3. Correct authoritative preflight

The base-image preflight MUST be exactly:

## Step A — pull immutable reference for exact platform

Semantically:

```text
docker
image
pull
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Require exit success.

## Step B — inspect the immutable reference with exact platform

Semantically:

```text
docker
image
inspect
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Require exactly one selected object.

Require:

```text
.Id
==
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

.Os
==
linux

.Architecture
==
amd64
```

This single platform-aware inspect is the authoritative local identity proof.

---

# 4. Remove invalid direct-config-digest inspect

REMOVE from active docs, code and tests any mandatory execution of:

```text
docker image inspect
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

as a standalone image reference.

Do not replace it with another local alias/tag merely to make that command work.

The expected digest remains a REQUIRED EXPECTED VALUE compared against the
`.Id` returned from Step B.

---

# 5. RepoDigests remains diagnostic-only

Do not make `.RepoDigests` authoritative.

The correctness proof remains:

```text
immutable index reference
+
explicit linux/amd64 selection
+
selected object's .Id exact equality
+
selected object's Os/Architecture equality
```

---

# 6. Failure mapping

Use:

```text
pull spawn/nonzero
→ unsupported_environment / base_image

platform-aware immutable-reference inspect spawn/nonzero
→ unsupported_environment / base_image

selected .Id mismatch
→ unsupported_environment / base_image

selected .Os mismatch
→ unsupported_environment / base_image

selected .Architecture mismatch
→ unsupported_environment / base_image
```

Do not map this expected compatibility case through generic:

```text
oci_launcher
```

If the Docker CLI itself is absent/unreachable, the existing launcher-level
environment failure may remain `unsupported_environment / oci_launcher` as
already frozen.

But after Docker availability is established, base-image preflight failures
belong to `base_image`.

---

# 7. Code to inspect

At minimum inspect and patch as required:

```text
scripts/image-validation/docker.mjs
scripts/image-validation/host.mjs
scripts/image-validation/cli.mjs
scripts/image-validation/constants.mjs
scripts/image-validation/contracts.mjs
scripts/image-validation/test/docker-contract.test.mjs
```

Do not change unrelated Task 2 behavior.

---

# 8. Canonical documentation amendment

Update only the relevant active normative sections in:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
docs/plans/CURRENT_STATE.md
```

The amendment must explicitly state:

```text
the linux/amd64 config/image digest is an expected selected-object `.Id`;
it is not required to be independently addressable by `docker image inspect
<digest>` under the containerd image store.
```

Do not reopen any other documentation decision.

---

# 9. Tests

Update/add focused tests proving:

```text
[ ] pull argv includes exact --platform
[ ] inspect argv targets immutable reference, not raw expected config ID
[ ] inspect argv includes --platform=linux/amd64
[ ] returned .Id must equal frozen expected config ID
[ ] returned .Os must equal linux
[ ] returned .Architecture must equal amd64
[ ] direct raw-config-ID inspect is not invoked
[ ] RepoDigests is not an acceptance criterion
[ ] pull failure maps to base_image
[ ] platform-aware inspect failure maps to base_image
[ ] identity mismatch maps to base_image
```

---

# 10. Live validation after fix

Docker is now available on the host.

After focused tests pass, run:

```text
pnpm image:validate:prepare
```

If successful, run:

```text
pnpm image:validate:profile-probe -- --json
```

Do not stop at static tests.

The Task 2 live certification gate still requires the real container/browser
path.

---

# 11. Repository gates

After any code/doc changes run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm security:secrets
```

Run the canonical Scene Renderer visual-regression gate and Task 2 focused tests.

Run:

```text
git diff --check
```

---

# 12. Scope

Do NOT implement:

```text
Task 3 profiles/resources/fixtures
Task 4 goldens/validate/update/inspect orchestration
Task 5 CI hardening
production render pipeline
database/migrations
```

---

# Completion decision

This fix is successful only if:

```text
[ ] invalid raw config-ID inspect removed
[ ] platform-aware immutable-reference inspect is authoritative
[ ] expected .Id comparison retained
[ ] Os/Architecture checks retained
[ ] failure mapping corrected
[ ] docs synchronized
[ ] focused tests pass
[ ] repository gates pass
[ ] pnpm image:validate:prepare passes LIVE
[ ] pnpm image:validate:profile-probe -- --json passes LIVE
```

If the live run finds another real Task 2 defect:

```text
Task 2 remains INCOMPLETE.
Do not start Task 3.
Report the exact next failing operation.
```

---

# Completion Report

Report:

## Files Changed

## Root Cause

State that current Docker containerd image store can resolve the immutable
multi-platform reference with `--platform` and return the expected `.Id`, while
the selected config digest is not necessarily an independently addressable
local image reference.

## Base Image Preflight

Include:

```text
pull result
immutable-reference platform inspect result
observed .Id
observed .Os
observed .Architecture
```

## Failure Mapping

## Focused Tests

## Prepare Live Run

## Profile Probe Live Run

## Repository Gates

## Scope Audit

## Task 2 Certification

Successful only if both live commands pass:

```text
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
```

Otherwise:

```text
Phase 5 Task 2 — INCOMPLETE
Do not start Task 3.
```

## Final Decision

Successful:

**Phase 5 Task 2 base-image compatibility fix and live certification passed. Review this report before starting Task 3.**

Unsuccessful:

**Phase 5 Task 2 remains incomplete after the base-image compatibility fix. Do not start Task 3.**
