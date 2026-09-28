# Codex Task — Phase 5 Task 5 Frozen Base-Image Identity Model Correction
## Evidence-backed final correction after hosted diagnostic run #7

## Purpose

Hosted diagnostic run #7 produced the missing authoritative evidence.

The root cause is now known:

```text
The Phase 5 contract conflated the linux/amd64 OCI manifest digest with the
local Docker image/config ID.
```

Do NOT guess further.

Implement the identity model proven by the hosted runner and OCI structure,
remove the temporary diagnostic job/tooling, and prepare the final code for
BOTH:

```text
1. user-host Docker Desktop focused re-check
2. hosted GitHub Actions certification
```

Do NOT start Task 6.
Do NOT commit automatically.
Do NOT update/regenerate PNG goldens.
Do NOT add dependencies.
Do NOT change Playwright version/tag/index digest.
Do NOT change raster output semantics.

---

# 1. Authoritative diagnostic run

Repository:

```text
canforreal/app-promo-platform
```

Hosted run:

```text
run id = 36418746646
run number = 7
commit = 896fbda2a8a3eb93b644ef4d52aba0b4a0529dd4
workflow conclusion = failure
```

The overall workflow being red is expected because the authoritative `quality`
job still used the known-broken base preflight.

The important evidence is the dedicated job:

```text
Phase 5 base-image diagnostic
```

The diagnostic job ran on its own GitHub-hosted VM and produced direct Docker
and registry evidence.

---

# 2. Exact diagnostic evidence

## Docker engine/store

```text
clientVersion = 28.0.4
clientApiVersion = 1.48
serverVersion = 28.0.4
serverApiVersion = 1.48
storageDriver = overlay2
architecture = x86_64
osType = linux
containerdSnapshotter = false
```

This hosted runner therefore uses the classic/overlay2 image-store path for this
measurement.

## Pre-pull state

```text
matching Playwright image present = false
```

Therefore the result was not caused by a stale pre-existing Playwright image.

## Immutable pull

The exact canonical pull succeeded:

```text
docker image pull
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Observed:

```text
exitCode = 0
```

Therefore:

```text
registry access = PASS
index digest = valid
platform-specific pull = PASS
```

## Post-pull local inventory

Hosted runner reported:

```text
repository =
mcr.microsoft.com/playwright

tag =
<none>

digest =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

local image Id =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

## Compound immutable reference inspect

This succeeded:

```text
docker image inspect
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Returned:

```text
.Id =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35

.Os = linux
.Architecture = amd64

RepoDigests includes =
mcr.microsoft.com/playwright@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

## Repository@index inspect

This ALSO succeeded and returned the same local `.Id`:

```text
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

Therefore attempt #5's compound-reference addressability hypothesis was false.

## Historical expected ID direct inspect

This failed:

```text
docker image inspect
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Hosted Docker response:

```text
No such image
```

## Registry OCI index

Raw registry inspection showed:

```text
OCI index digest =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

selected linux/amd64 manifest digest =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

selected descriptor mediaType =
application/vnd.oci.image.manifest.v1+json
```

## Selected linux/amd64 child manifest

Raw child-manifest inspection showed:

```text
manifest digest =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

manifest mediaType =
application/vnd.oci.image.manifest.v1+json

config digest =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35

config mediaType =
application/vnd.oci.image.config.v1+json
```

Diagnostic classification:

```text
registry_frozen_identity_mismatch
```

That classification means the repository's frozen **semantic labeling** was
wrong, not that Microsoft changed the pinned index.

---

# 3. Correct three-level identity model

ACTIVE V1 must distinguish three immutable identities.

## A. Multi-platform OCI index digest

```text
PLAYWRIGHT_IMAGE_DIGEST =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Meaning:

```text
multi-platform OCI index
```

## B. linux/amd64 platform manifest digest

```text
PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
```

Meaning:

```text
linux/amd64 OCI image manifest
```

## C. linux/amd64 configuration digest

```text
PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

Meaning:

```text
OCI image configuration digest
```

On the hosted classic/overlay2 store, local Docker `.Id` was the CONFIG digest.

A Docker implementation/image-store may expose the selected image through a
different valid local `.Id` representation. The base preflight must therefore
not pretend that the manifest digest and config digest are the same semantic
object.

---

# 4. External standards basis

Use the OCI specification semantics:

```text
image index
→ points to platform-specific image manifest

image manifest
→ points to config descriptor and layers

config descriptor
→ contains its own distinct digest
```

The OCI Image Manifest specification explicitly defines `config` as a REQUIRED
descriptor referenced by the manifest.

Docker documentation also distinguishes registry image digest from local Image
ID.

IMPORTANT:

The Microsoft Artifact Registry product UI may display the `-amd64` artifact in
a way that is semantically ambiguous. Do NOT use UI labeling to override the raw
OCI evidence captured by:

```text
docker buildx imagetools inspect --raw
```

For this correction, the hosted raw index + raw child manifest are the
authoritative evidence.

---

# 5. Production base-image preflight design

The production sequence must be exactly:

```text
1. docker version

2. docker image pull
   --platform=linux/amd64
   <exact immutable tag@index-digest reference>

3. docker image inspect
   <same exact immutable tag@index-digest reference>

4. require exactly one selected object

5. require:
   .Os == "linux"
   .Architecture == "amd64"

6. require local .Id belongs to the CLOSED frozen representation set:
   {
     linux/amd64 manifest digest,
     linux/amd64 config digest
   }
```

No `docker image inspect --platform` is allowed because hosted API is 1.48.

Do NOT inspect only the config digest.

Do NOT inspect only the manifest digest.

Do NOT use mutable tag-only inspection.

Do NOT use RepoDigests as sole correctness authority.

Do NOT introduce a fallback pull.

Do NOT skip the exact immutable pull.

---

# 6. Why the closed two-ID set is safe

Acceptance of the two `.Id` forms is NOT an arbitrary relaxation.

Both values are cryptographically bound to the SAME frozen OCI chain:

```text
index eff16...
  → linux/amd64 manifest bc6...
    → config 2c1...
```

The exact immutable index + platform pull must succeed BEFORE local inspection.

Therefore a pre-existing image ID by itself cannot satisfy the preflight.

The closed set exists only to tolerate Docker image-store representation
differences.

Any `.Id` outside these two frozen values MUST fail.

---

# 7. Keep derived-image identity strict

Do NOT weaken derived-image verification.

The existing exact derived-image check must remain singular:

```text
derived image .Id == derivedImageId
```

If `assertImageInspectionV1(...)` is shared between base and derived images,
split the logic.

Preferred structure:

```text
assertBaseImageInspectionV1(...)
```

for the frozen base-image representation set, while:

```text
assertImageInspectionV1(...)
```

continues exact singular-ID checking for derived images.

Do not make the generic derived assertion accept multiple IDs.

---

# 8. Constants correction

Update:

```text
scripts/image-validation/constants.mjs
```

Introduce explicit frozen constants:

```js
PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST
PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST
```

with the exact values above.

Remove production reliance on the misleading singular concept:

```text
EXPECTED_LINUX_AMD64_IMAGE_ID
```

Do not retain it as the base-image correctness authority.

If a temporary compatibility alias is absolutely required by a migration test,
it MUST NOT be used by production base verification and MUST be clearly marked
legacy. Prefer removing the ambiguity completely.

---

# 9. Environment Bootstrap V1 schema correction

The current bootstrap incorrectly contains:

```text
expectedLinuxAmd64ImageId = bc6...
```

This embeds the same semantic conflation.

Because Phase 5 is NOT closed yet, correct the ACTIVE V1 bootstrap schema now.

Replace that singular field with exact fields:

```text
linuxAmd64ManifestDigest
linuxAmd64ConfigDigest
```

Expected values:

```text
linuxAmd64ManifestDigest =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

linuxAmd64ConfigDigest =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

Keep:

```text
version = 1
```

This is a pre-closure correction of V1, not a new Phase 5 schema version.

Update exact-key parsing and reject the stale singular key.

Expected corrected canonical bootstrap SHA-256 is:

```text
54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf
```

Codex MUST recompute this independently using the repository canonical JSON
function.

If independently computed value differs:

```text
STOP
report the discrepancy
```

Do not copy the value blindly.

---

# 10. Profile/golden identity impact

The environment bootstrap changes, but the actual raster environment does NOT.

Current profile identity is constructed from:

```text
platform
arch
osIdentity
linuxContainerImage
playwrightVersion
Chromium executable SHA
Chromium version
Node version
locale
timezone
DPR
resource manifest SHA
fixture registry SHA
raster contract ID
```

It does NOT include `environmentBootstrapSha256`.

`osIdentity` is derived from:

```text
platform
arch
repository
tag
index digest
```

not from the local `.Id`.

Therefore the expected outcome is:

```text
profileFingerprintSha256 unchanged
activeProfileId unchanged
8 PNG bytes unchanged
Golden Manifest unchanged
resourceManifestSha256 unchanged
fixtureRegistrySha256 unchanged
osIdentity unchanged
```

Only:

```text
environmentBootstrapSha256
```

is expected to change.

Do NOT assume this silently.

Prove it with before/after byte/hash checks.

If profile fingerprint, profile ID, PNG or Golden Manifest changes:

```text
STOP
do not regenerate
report the unexpected mutation
```

---

# 11. Exact expected stable values after correction

These remain:

```text
playwrightVersion =
1.63.0

image tag =
v1.63.0-noble

OCI index digest =
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27

linux/amd64 manifest digest =
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7

linux/amd64 config digest =
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35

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

osIdentity =
sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef
```

Expected corrected bootstrap SHA:

```text
54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf
```

again subject to independent recomputation.

---

# 12. Production files to inspect/update

At minimum:

```text
scripts/image-validation/constants.mjs
scripts/image-validation/docker.mjs
scripts/image-validation/host.mjs
scripts/image-validation/contracts.mjs
test/image-output-validation/environment-bootstrap.json
```

Also repo-wide search for:

```text
EXPECTED_LINUX_AMD64_IMAGE_ID
expectedLinuxAmd64ImageId
bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4
```

Classify every occurrence before editing it as one of:

```text
ACTIVE manifest identity
ACTIVE config/image identity
ACTIVE stale bootstrap hash
historical evidence
unrelated test fixture
```

Do NOT bulk-replace blindly.

Historical CI records must preserve the values that were true at the time.

---

# 13. Required regression coverage

Update/add deterministic tests proving:

## Immutable pull

```text
exact tag@index reference
--platform=linux/amd64
no fallback
```

## Base inspect argv

```text
docker image inspect <exact immutable tag@index reference>
no --platform
```

## Classic-store representation

This hosted evidence must pass:

```text
.Id = config digest 2c1...
.Os = linux
.Architecture = amd64
```

## Platform-manifest representation

This valid frozen representation must also pass:

```text
.Id = manifest digest bc6...
.Os = linux
.Architecture = amd64
```

## Closed set

A third arbitrary `.Id` MUST fail.

## OS/architecture

Wrong OS MUST fail.

Wrong architecture MUST fail.

## Pull anti-bypass

If exact immutable pull fails:

```text
inspect is never accepted as proof
base preflight fails
```

## Derived image

Derived-image exact-ID tests MUST still prove singular equality.

## Bootstrap

Prove:

```text
new exact keys accepted
old expectedLinuxAmd64ImageId key rejected
wrong manifest digest rejected
wrong config digest rejected
canonical bootstrap SHA exact
```

---

# 14. Temporary diagnostic cleanup

The dedicated diagnostic job has completed its purpose.

Remove from:

```text
.github/workflows/ci.yml
```

the entire:

```text
phase5-base-image-diagnostic
```

job.

Delete temporary tooling:

```text
scripts/image-validation/diagnose-base-image.mjs
scripts/image-validation/test/diagnose-base-image.test.mjs
```

Do not leave the diagnostic job running on every future push.

The normal authoritative `quality` job must otherwise remain unchanged.

After removal, workflow should again contain only the intended normal CI job(s).

---

# 15. Canonical documentation correction

Inspect/update at minimum:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-5/PHASE_5_TASK_5_CI_SECURITY_DETERMINISM_LIFECYCLE_HARDENING.md
```

Also update any ACTIVE Task 2/3/4/5 documentation that still describes:

```text
bc6... as image/config .Id
bc6... as config digest
single stable local Docker .Id across stores
compound reference not locally inspectable
```

Correct ACTIVE V1 wording to the three-level model.

Historical attempt records may retain historical wrong assumptions ONLY if they
are clearly labeled as historical observations that were later disproven by
diagnostic run #7.

---

# 16. Explicit correction of prior hypotheses

Canonical status history must state:

```text
Attempt #4 hypothesis:
API-1.49-only inspect flag incompatibility was real and was corrected.

Attempt #5 hypothesis:
compound tag@index local addressability was suspected.

Attempt #7 diagnostic result:
compound tag@index inspection actually succeeds on the hosted classic store.

Final root cause:
bc6... is the linux/amd64 MANIFEST digest.
2c1... is the selected image CONFIG digest and hosted local Docker .Id.
The repository conflated these identities.
```

Do not continue to describe attempt #5's hypothesis as established fact.

---

# 17. Dependency / lockfile freeze

Must remain:

```text
new external dependencies = none
package.json = unchanged
pnpm-lock.yaml = unchanged
```

---

# 18. Golden immutability gate

Before implementation snapshot:

```text
test/image-output-validation/profiles.json
test/image-output-validation/goldens/linux-x64-726837e5b87a/*.png
test/image-output-validation/goldens/linux-x64-726837e5b87a/manifest.json
```

After implementation compare byte-for-byte.

Required:

```text
profiles.json = unchanged
8 PNG = unchanged
Golden Manifest = unchanged
```

If any differ:

```text
STOP
do not regenerate
```

The bootstrap JSON is expected to change and is excluded from this immutable set.

---

# 19. Local non-Docker gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm image:validate:test
git diff --check
```

Run focused base-image/contract tests.

Expected all non-Docker tests PASS.

Diagnostic-specific test count may fall because temporary diagnostic tests are
deleted. Do not treat that expected deletion as a regression.

---

# 20. Pre-push user-host live gate

IMPORTANT:

Do NOT recommend commit/push immediately after Codex finishes.

Because this correction is specifically about cross-image-store behavior, the
final worktree must be tested on the user's Docker Desktop BEFORE the next hosted
CI push.

Codex should NOT attempt this unless its environment has real Docker access.

Completion report must end with:

```text
READY FOR USER-HOST PRE-PUSH LIVE CHECK
```

not:

```text
READY TO PUSH
```

The human review step will run:

```text
prepare
two raw profile probes
raw-byte equality
validate
cleanup
golden immutability
```

on the uncommitted final worktree.

Only if that passes will we commit and push the hosted certification run.

---

# 21. Status

Keep:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE AND LIVE-CERTIFIED
Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — COMPLETE AND LIVE-CERTIFIED

Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 hosted CI certification — PENDING
Task 6 — NOT STARTED
```

User-host historical certification remains recorded as historical evidence, but
final corrected base-preflight semantics require the focused pre-push re-check.

---

# 22. Scope safety

Do NOT change:

```text
apps/**
packages/**
database/**
migrations/**
turbo.json
package.json
pnpm-lock.yaml
PNG goldens
Golden Manifest
profiles.json
Task 6 implementation
```

`test/image-output-validation/environment-bootstrap.json` IS expected to change.

If another production subsystem appears necessary:

```text
STOP
report exact reason
```

---

# 23. Completion report

Return exactly these sections.

## Files Changed

## Hosted Diagnostic Evidence

Report:

```text
run id = 36418746646
commit = 896fbda
immutable pull = PASS
compound ref inspect = PASS
repository digest inspect = PASS
hosted storage driver = overlay2
hosted local .Id = 2c1...
linux/amd64 manifest digest = bc6...
linux/amd64 config digest = 2c1...
diagnostic classification = registry_frozen_identity_mismatch
```

## Proven Root Cause

State exactly:

```text
The repository conflated the linux/amd64 OCI manifest digest with the local
image/config identity. The frozen registry index is valid; the semantic identity
model was wrong.
```

## Corrected Identity Model

Report index / manifest / config separately.

## Base Preflight Implementation

Report the exact final argv sequence and the closed accepted `.Id` set.

## Derived Image Safety

Confirm singular derived-image identity remains strict.

## Environment Bootstrap

Report:

```text
old singular key removed
manifest digest field added
config digest field added
canonical bootstrap SHA independently recomputed
```

## Profile / Golden Immutability

Report byte-for-byte result.

## Diagnostic Cleanup

Report:

```text
temporary CI diagnostic job removed
temporary diagnostic script removed
temporary diagnostic tests removed
quality job otherwise unchanged
```

## Regression Tests

## Local Non-Docker Gates

## Dependencies

Use:

```text
new external dependencies = none
package.json = unchanged
pnpm-lock.yaml = unchanged
```

## Documentation Consistency

## Scope Audit

## Documentation Status

Use:

```text
Phase 5 Task 5 — IMPLEMENTED, CERTIFICATION PENDING
Task 5 hosted CI certification — PENDING
Phase 5 Task 6 — NOT STARTED
```

## Next Action

Use exactly:

**Run the focused user-host Docker Desktop pre-push live check on this uncommitted final worktree. Do not commit or push yet. Do not start Task 6.**

## Final Decision

Use exactly:

**The root cause is now evidence-backed and the identity model has been corrected. The worktree is READY FOR USER-HOST PRE-PUSH LIVE CHECK, not yet ready for hosted certification push.**
