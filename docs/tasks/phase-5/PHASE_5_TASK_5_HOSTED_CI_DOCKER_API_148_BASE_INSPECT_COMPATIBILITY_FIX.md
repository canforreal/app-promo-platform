# Codex Task — Phase 5 Task 5 Hosted CI Docker API 1.48 Base-Image Inspect Compatibility Fix
## Preserve exact frozen image identity while removing the API-1.49-only inspect flag

## Purpose

Hosted CI attempt #4 progressed through all normal repository gates and failed
only when Phase 5 `prepare` reached base-image preflight.

The GitHub-hosted runner uses Docker Engine API `1.48`.

The current canonical base-image inspection command uses:

```text
docker image inspect --platform=linux/amd64 <immutable-reference>
```

Docker documents `docker image inspect --platform` as requiring Engine API
`1.49+`.

This task removes that API-1.49-only dependency WITHOUT weakening the frozen
linux/amd64 image identity contract.

Do NOT start Task 6.
Do NOT change the frozen Playwright version, index digest, selected image/config
ID, raster contract, fixture/resource/profile identity, or golden bytes.
Do NOT add a fallback image/tag/platform.
Do NOT inspect the expected config ID as the correctness target.
Do NOT add dependencies.
Do NOT commit automatically.

---

# 1. Authoritative hosted CI attempt #4 evidence

Repository:

```text
canforreal/app-promo-platform
```

Hosted run:

```text
run id = 36412630813
run number = 4
commit = c2425e28f8d0a61349389b16bfd5aed3ba5bb018
status = completed
conclusion = failure
```

The following all PASSED:

```text
workflow startup
PostgreSQL service initialization
checkout
Node/pnpm setup
runner-local storage setup
frozen dependency install
dependency audit
format
lint
typecheck
unit/foundation tests
Phase 5 deterministic hardening tests
full workspace build
secret safety
storage smoke
PostgreSQL integration
migration apply
migration repeat-safety
migration status
queue integration
```

This confirms the prior fixes.

Failure occurred at:

```text
Prepare pinned Phase 5 validation image
```

with canonical output:

```json
{"code":"unsupported_environment","message":"The frozen linux/amd64 Playwright base image could not be verified.","stage":"base_image"}
```

All later Phase 5 hosted steps were skipped.

---

# 2. GitHub runner Docker evidence

Hosted job startup logs report:

```text
Runner Image: ubuntu-24.04
Runner Image Version: 20260920.314.1

Docker daemon API version: 1.48
Docker client API version: 1.48
```

The GitHub-hosted runner therefore cannot use an Engine API feature that requires
1.49+.

---

# 3. Docker API compatibility evidence

Official Docker CLI documentation states:

```text
docker image inspect --platform
API 1.49+
```

The current implementation constructs exactly:

```text
docker
image
inspect
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

The `--platform` flag on `docker image inspect` is therefore incompatible with
the hosted runner's API 1.48.

By contrast, the already-required pull remains:

```text
docker
image
pull
--platform=linux/amd64
<immutable-reference>
```

and Docker's pull `--platform` support predates this hosted runner API.

---

# 4. Security / identity decision

The canonical base-image proof remains TWO parts:

```text
1. Pull the exact immutable OCI reference for linux/amd64.
2. Inspect that exact immutable reference and require the exact selected
   image/config identity.
```

The selected object MUST still satisfy all of:

```text
.Id ==
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

.Os == "linux"

.Architecture == "amd64"
```

`.RepoDigests` remains diagnostic-only.

The compatibility change MUST NOT:

```text
accept another image ID
accept another tag
accept another digest
accept another platform
use RepoDigests as authority
inspect expected-config-id as the correctness target
fall back when the immutable reference fails
```

Therefore removing `--platform` from the inspect command does NOT remove platform
verification: the selected image is already constrained by the exact
`pull --platform=linux/amd64`, then independently constrained again by exact
`.Id`, `.Os`, and `.Architecture`.

---

# 5. Exact implementation change

Update:

```text
scripts/image-validation/docker.mjs
```

Keep `pullArgsV1()` EXACTLY platform-bound:

```js
export function pullArgsV1() {
  return [
    "image",
    "pull",
    `--platform=${TARGET_PLATFORM}`,
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ];
}
```

Change `baseInspectArgsV1()` from:

```js
export function baseInspectArgsV1() {
  return [
    "image",
    "inspect",
    `--platform=${TARGET_PLATFORM}`,
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ];
}
```

to exactly:

```js
export function baseInspectArgsV1() {
  return [
    "image",
    "inspect",
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ];
}
```

Do NOT change:

```text
assertImageInspectionV1
EXPECTED_LINUX_AMD64_IMAGE_ID
PLAYWRIGHT_BASE_IMAGE_REFERENCE
TARGET_PLATFORM
verifyBaseImageV1 failure mapping
```

unless a test demonstrates a real contradiction. If so, STOP and report it
rather than weakening identity semantics.

---

# 6. Canonical architecture documentation update

Current architecture and plan explicitly freeze the API-1.49-only command.

Update at minimum:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Replace the old authoritative inspect command:

```text
docker image inspect --platform=linux/amd64 <immutable-index-reference>
```

with:

```text
docker image inspect <immutable-index-reference>
```

Preserve the exact preceding pull:

```text
docker image pull --platform=linux/amd64 <immutable-index-reference>
```

Document WHY:

```text
- hosted GitHub runner currently exposes Docker API 1.48
- image-inspect --platform requires API 1.49+
- platform selection remains authoritative at immutable pull time
- exact selected image/config ID + Os + Architecture remain mandatory
- this is a compatibility correction, not identity relaxation
```

Remove wording that makes "platform-specific inspect support" itself a required
environment capability.

Replace it with wording equivalent to:

```text
pull failure, immutable-reference inspect failure, missing selected object, or
exact ID/OS/architecture mismatch
→ unsupported_environment / base_image
```

Do NOT change the frozen identities.

---

# 7. Failure-matrix consistency

Audit canonical failure tables and prose for references such as:

```text
platform-aware inspect
platform-specific inspect
missing platform-specific inspect support
```

Update ONLY where those statements make API-1.49 inspect support normative.

Keep:

```text
unsupported_environment / base_image
```

as the canonical failure domain.

Do NOT invent a new failure code/stage.

---

# 8. Regression tests

Update:

```text
scripts/image-validation/test/docker-contract.test.mjs
```

The direct argv test must now require:

```js
expect(baseInspectArgsV1()).toEqual([
  "image",
  "inspect",
  expect.stringContaining("@sha256:"),
]);
```

and MUST explicitly prove:

```text
pullArgsV1 contains --platform=linux/amd64
baseInspectArgsV1 does NOT contain --platform
baseInspectArgsV1 still targets the immutable @sha256 reference
```

Preserve the exact `verifyBaseImageV1` call sequence:

```text
docker version
docker image pull --platform=linux/amd64 <immutable-ref>
docker image inspect <immutable-ref>
```

Preserve the test proving that the expected config ID is NOT used as a
standalone inspect target:

```text
successCalls.flat().not.toContain(expectedBaseId)
```

Preserve exact ID/OS/architecture mismatch rejection.

---

# 9. Task 5 hardening regression

Extend:

```text
scripts/image-validation/test/task5-hardening.test.mjs
```

or another existing appropriate deterministic test so the repository cannot
silently reintroduce the API-1.49-only base inspect flag.

Prove:

```text
pull = platform-bound
base inspect = immutable-ref bound
base inspect argv contains no --platform
exact selected image ID remains frozen
```

Do NOT add shell-based Docker execution to ordinary unit tests.

---

# 10. Hosted evidence recording

Update relevant status documentation to record:

```text
Attempt #1:
failed before job scheduling

Attempt #2:
startup fixed; failed clean-checkout typecheck

Attempt #3:
typecheck fixed; failed POSIX symlink assertion

Attempt #4:
startup PASS
typecheck PASS
unit/foundation PASS
Task 5 hardening PASS
build PASS
security/storage/db/migrations/queue PASS
failed at Phase 5 prepare / base_image

Hosted runner Docker daemon/client API = 1.48
Current image-inspect --platform contract requires API 1.49+
```

Task 5 remains certification-pending.

---

# 11. Scope

Expected implementation files:

```text
scripts/image-validation/docker.mjs
scripts/image-validation/test/docker-contract.test.mjs
scripts/image-validation/test/task5-hardening.test.mjs
```

Expected docs/status files as needed:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
docs/index.md
```

plus this task document:

```text
docs/tasks/phase-5/PHASE_5_TASK_5_HOSTED_CI_DOCKER_API_148_BASE_INSPECT_COMPATIBILITY_FIX.md
```

Do NOT change:

```text
.github/workflows/ci.yml
turbo.json
apps/**
packages/**
scripts/image-validation/context.mjs
scripts/image-validation/host.mjs
scripts/image-validation/runtime*.mjs
test/image-output-validation/**
package.json
pnpm-lock.yaml
.gitignore
database
migrations
Task 6 files
```

If a forbidden file appears necessary:

```text
STOP
report exact reason
```

---

# 12. Frozen identities

Reconfirm unchanged:

```text
playwrightVersion =
1.63.0

image tag =
v1.63.0-noble

OCI index digest =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

expected linux/amd64 image/config ID =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

rasterContractId =
pw-1.63.0-noble-amd64-v1

resourceManifestSha256 =
e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede

fixtureRegistrySha256 =
4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970

profileFingerprintSha256 =
726837e5b87a94acb94357ef82efd39932c9985732a95237b069862bdd6b2acf

activeProfileId =
linux-x64-726837e5b87a

environmentBootstrapSha256 =
62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4
```

Eight PNG goldens + Golden Manifest remain byte-identical.

---

# 13. Local gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Run focused:

```text
docker-contract.test.mjs
task5-hardening.test.mjs
```

If Docker is accessible in the Codex execution environment, additionally run:

```text
pnpm image:validate:prepare
```

and report the result.

If Docker is not accessible:

```text
state that clearly
do not claim a Docker live proof
```

Do NOT modify goldens.

---

# 14. Documentation consistency gates

Check:

```text
CURRENT_STATE Task 5 status
Phase 5 plan
canonical architecture
Task 5 task document
docs/index targets if modified
```

Ensure no remaining normative statement requires:

```text
docker image inspect --platform=linux/amd64
```

for base-image preflight.

Historical evidence may retain the old command when clearly marked as historical
attempt context, but ACTIVE V1 must use the compatible contract.

---

# 15. Status

Keep:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED

Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 user-host Docker/Chromium live certification — PASSED
Task 5 hosted CI certification — PENDING

Task 6 — NOT STARTED
```

Do NOT mark Task 5 complete.

---

# 16. Next hosted action

After review:

```text
commit compatibility fix
push main
inspect hosted CI attempt #5
```

The next actual hosted run must pass:

```text
prepare
raw profile probe x2
validate
external-request proof
cleanup
```

in addition to all earlier gates.

Do NOT rerun the old commit; the compatibility change requires a new commit.

---

# 17. Completion report

Return exactly these sections.

## Files Changed

## Hosted CI Attempt #4 Evidence

Report:

```text
run id = 36412630813
commit = c2425e2
all repository gates through queue integration = PASS
failure step = Prepare pinned Phase 5 validation image
failure = unsupported_environment / base_image
```

## Docker API Evidence

Report:

```text
hosted daemon API = 1.48
hosted client API = 1.48
docker image inspect --platform requirement = API 1.49+
```

## Root Cause

State:

```text
The canonical base-image preflight required an API-1.49-only
`docker image inspect --platform` operation, while the actual GitHub-hosted
runner exposes Docker API 1.48.
```

## Compatibility Fix

Report exact new sequence:

```text
docker image pull --platform=linux/amd64 <immutable-ref>
docker image inspect <immutable-ref>
exact .Id/.Os/.Architecture assertion
```

## Identity Safety

Confirm no frozen identity was relaxed or changed.

## Regression Tests

## Local Gates

## Docker Live Proof

Use PASS only if actually executed.

## Documentation Consistency

## Frozen Identity

## Dependencies

State:

```text
new external dependencies: none
package.json: unchanged
pnpm-lock.yaml: unchanged
```

## Documentation Status

Use:

```text
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 user-host Docker/Chromium live certification — PASSED
Task 5 hosted CI certification — PENDING
Phase 5 Task 6 — NOT STARTED
```

## Scope Audit

## Next Action

Use exactly:

**Commit the Docker API 1.48 base-image inspect compatibility fix, push `main`, and inspect hosted CI attempt #5. Do not start Task 6.**

## Final Decision

Use exactly:

**Hosted CI attempt #4 confirmed all prior fixes and exposed an API-level base-image inspect incompatibility. The compatibility fix must preserve exact frozen image identity and is ready for hosted CI attempt #5 after review.**
