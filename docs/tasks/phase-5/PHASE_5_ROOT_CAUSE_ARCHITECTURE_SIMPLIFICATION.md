# Codex Task — Phase 5 Root-Cause Architecture Simplification
## Replace the Long-Lived Networked Container Model With a Sanitized Build Context + Immutable Runtime Image

The repeated Phase 5 documentation reviews have exposed the same systemic
problem from different angles.

The problem is no longer an isolated missing field.

The current design attempts to combine:

```text
host file selection
host path security
networked dependency preparation
workspace builds
Next build
Playwright environment probing
runtime server
runtime Chromium
golden validation
artifact transfer
host write-back
```

inside one long-lived container lifecycle with multiple mounts and a
network-disconnect transition.

That design creates too many implementation-significant states and repeatedly
re-opens ambiguity around:

```text
what files are visible
what is hashed
what is mounted
what command sees which inputs
when network is available
which process owns cleanup
how profile probing works
how prepared-build identity is proven
```

This task fixes the ROOT CAUSE by simplifying the architecture.

---

# 1. Status

Phase 4 remains:

```text
COMPLETE AND CLOSED
```

Phase 5 remains:

```text
Documentation / Planning
Implementation NOT STARTED
Implementation gate CLOSED
```

Latest applied remediation:

```text
Round 8
```

This task intentionally supersedes parts of the Round 5–8 container
orchestration model.

Do NOT begin Task 2 implementation.

---

# 2. Task Type

This is DOCUMENTATION ONLY.

Do NOT modify:

```text
packages/*
apps/*
tests
scripts
fixtures
resource binaries
golden binaries
profile/resource/golden/fixture manifests
environment-bootstrap.json
source-files.json
Dockerfile
.dockerignore
.gitignore
package manifests
pnpm-lock.yaml
CI workflows
database
migrations
```

Only canonical documentation/task/status files may change.

---

# 3. Primary Sources To Verify

Use current official documentation.

Required sources:

```text
Docker build context:
https://docs.docker.com/build/concepts/context/

Dockerfile:
https://docs.docker.com/reference/dockerfile

Docker build:
https://docs.docker.com/reference/cli/docker/image/build/

Docker buildx build:
https://docs.docker.com/reference/cli/docker/buildx/build/

Docker run:
https://docs.docker.com/reference/cli/docker/container/run/

Docker none network:
https://docs.docker.com/engine/network/drivers/none/

Docker tmpfs:
https://docs.docker.com/engine/storage/tmpfs/

Playwright Docker:
https://playwright.dev/docs/docker

Playwright browsers:
https://playwright.dev/docs/browsers

Playwright BrowserType:
https://playwright.dev/docs/api/class-browsertype

Playwright Browser:
https://playwright.dev/docs/api/class-browser
```

Verify at minimum:

```text
- Docker build accepts a local/tar build context.
- Build context is the only local filesystem set available to COPY/ADD.
- docker build / buildx supports --iidfile.
- runtime `--network none` leaves loopback available.
- docker run supports --read-only.
- docker run supports tmpfs and shm-size.
- the official Playwright image contains Playwright browsers + OS dependencies
  but NOT the Playwright npm package.
- Playwright package version must match the Docker image/browser version.
- `chromium.executablePath()` and `browser.version()` are public APIs.
```

Do not use blog/community behavior when primary documentation exists.

---

# 4. Required Repository Reading

Read:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`
7. `docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`
8. `docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md`
9. `docs/plans/PHASE_4_COMPLETION_AUDIT.md`
10. `docs/architecture/LIVE_PREVIEW.md`
11. `docs/architecture/SCENE_RENDERER.md`
12. root `package.json`
13. `pnpm-lock.yaml`
14. package manifests/build scripts for:
    - template-schema
    - template-engine
    - scene-renderer
    - browser-live-preview
    - web
15. public Browser Live Preview source contracts needed by Phase 5
16. current CI workflows
17. `.gitignore`

---

# 5. Root Cause Decision

The following model is SUPERSEDED:

```text
docker run one long-lived container
→ network enabled
→ install/build
→ host/container network-lock handshake
→ docker network disconnect
→ continue same container
→ runtime render
```

Also superseded:

```text
runtime read-only source projection mount
runtime validation-input projection mount
runtime projection-control mounts
network-lock request/ack files
network reconnect prohibition machinery
container work-volume source copy
Prepared Metadata V3 as primary proof of immutable runtime build bytes
```

These contracts were useful during analysis but created unnecessary complexity.

The replacement is:

```text
HOST
→ construct exact sanitized build context
→ docker BUILD derived validation image
   (network may be used only by build steps)
→ obtain exact derived image ID
→ docker RUN exact image ID with --network none
   (no source/input mounts)
→ Next + Chromium communicate only over loopback
→ optional exchange output mount
→ destroy runtime container
→ remove ephemeral derived image
```

This is the canonical Phase 5 V1 model.

---

# 6. Why This Is Simpler

Build-time and runtime concerns are separated.

## Build phase

May perform:

```text
pnpm install --frozen-lockfile
four workspace dependency builds
Next build
Playwright npm package availability verification
validation input COPY into the image
```

The build context contains ONLY approved/hash-bound files.

## Runtime phase

Starts with:

```text
--network none
```

from the FIRST runtime instruction.

Therefore runtime does NOT need:

```text
network disconnect
network lock request
network lock acknowledgement
runtime network inspection transition
source mounts
validation-input mounts
```

Docker officially documents that `--network none` leaves loopback available,
which is sufficient for:

```text
Next server ↔ Chromium
```

inside the same runtime container.

---

# 7. Official Playwright Image Use

Canonical base:

```text
official Playwright Noble image
pinned by immutable repository@sha256:digest
```

The bootstrap also records the matching exact Playwright package version.

The derived image installs the exact Playwright npm package through the normal
frozen pnpm dependency graph.

Do NOT run:

```text
playwright install chromium
```

inside Phase 5 when using the matching official Playwright image.

The official image already contains the browser binaries and browser system
dependencies.

This avoids downloading browser binaries during each validation build.

Task 2 must verify:

```text
installed Playwright package version
==
bootstrap.playwrightVersion

and

chromium.executablePath()
resolves to an existing browser executable provided by the image
```

If package/image versions do not match:

```text
unsupported_environment
```

Do not silently install another Chromium.

---

# 8. Exact Build Context Principle

The Docker daemon/builder MUST NOT receive the real repository directory as
build context.

Host first creates a private sanitized build-context directory or deterministic
tar archive under:

```text
<host-run-root>/build-context/
```

or equivalent launcher-owned temporary storage.

The Docker build context contains ONLY files approved by the command-specific
context manifest.

No:

```text
.git
arbitrary untracked files
developer .env
.npmrc
credentials
unrelated workspace
host node_modules
host dist
host .next
```

---

# 9. `source-files.json` Remains The Source-Code Allowlist

Retain:

```text
scripts/image-validation/source-files.json
```

as the exact source/tooling file allowlist.

The source portion of every command build context contains:

```text
source-files.json
+
exactly its listed files
```

with the already-frozen:

```text
safe paths
secret deny policy
host lstat/realpath/reparse rules
hash verification
```

No recursive auto-include.

---

# 10. Validation Data Is Added To The BUILD CONTEXT, Not Runtime Mounts

Command-specific validation data is selected on the HOST, safely copied into
the temporary build context, hashed, and then baked into the ephemeral derived
image.

Runtime has NO validation-input bind mount.

---

# 11. Environment Bootstrap

Retain:

```text
test/image-output-validation/environment-bootstrap.json
```

Host safe-reads it before build.

It defines:

```text
base Playwright image repository
base Playwright image digest
Playwright package version
platform/arch
locale/timezone/DPR
rasterContractId
```

Its canonical parsed-JSON SHA algorithm from Round 8 remains authoritative.

---

# 12. Command-Specific Build Contexts

Exactly five modes:

```text
prepare
profile-probe
validate
update
inspect
```

---

# 13. `prepare` Build Context

Contains:

```text
source/tooling allowlist
environment-bootstrap.json
generated validation Dockerfile
generated build-context manifest
```

Does NOT contain:

```text
profiles.json
resource manifest
fixture registry
goldens
```

Purpose:

```text
prove clean install/build/Next preparation and exact base environment
```

No runtime pixel validation.

---

# 14. `profile-probe` Build Context

Contains:

```text
same source/tooling allowlist
environment-bootstrap.json
generated Dockerfile
build-context manifest
```

No:

```text
profiles.json
resources
fixtures
goldens
```

After build, run the derived image with:

```text
--network none
```

and execute the profile probe.

The probe attestation still returns through verified stdout / temporary
exchange, never repository artifacts.

---

# 15. `validate` Build Context

Contains:

```text
source/tooling
environment bootstrap
profiles.json
resource manifest
referenced resource/license files
fixture registry
referenced template/runtime files
active-profile golden manifest
active-profile referenced golden PNGs
generated Dockerfile
build-context manifest
```

No sibling profile goldens.

---

# 16. `inspect` Build Context

Same canonical inputs as validate.

Runtime may emit inspect output through the exchange mount.

---

# 17. `update` Build Context

Contains:

```text
source/tooling
environment bootstrap
profiles.json
resource manifest/resources
fixture registry/fixture files
generated Dockerfile
build-context manifest
```

Does NOT contain old goldens.

This preserves the already-frozen rule:

```text
update does not require existing-pixel equality
```

Host still validates the current destination golden state before applying
staged output.

---

# 18. Build Context Manifest V1

Freeze:

```ts
interface ImageValidationBuildContextManifestV1 {
  readonly version: 1;

  readonly command:
    | "prepare"
    | "profile-probe"
    | "validate"
    | "update"
    | "inspect";

  readonly files:
    readonly ImageValidationBuildContextFileV1[];

  readonly buildContextSha256: string;
}

interface ImageValidationBuildContextFileV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

No optional fields.

Unknown keys rejected.

---

# 19. Build Context Hash

Hash input excludes:

```text
buildContextSha256
```

and contains:

```text
version
command
files
```

Files sorted path ascending.

Canonical compact JSON rules remain consistent with other Phase 5 canonical
hashes:

```text
UTF-8
no BOM
no final LF
recursive object-key sorting
array order preserved
lowercase SHA-256
```

---

# 20. Context Set Equality

Before Docker build:

```text
recursive actual build-context file set
==
manifest.files set
+
manifest file itself
```

No extra file.

No symlink/reparse/non-regular entry.

---

# 21. Tar Context Is Preferred

Canonical host transport to Docker builder:

```text
deterministic tar build context through stdin
```

Docker officially supports tar build contexts through stdin.

This avoids even a temporary Docker bind of the context.

Task 2 may implement the context as:

```text
tar bytes generated from the verified host context
→ docker build ... -
```

The tar entry set must equal the Build Context Manifest set.

---

# 22. Deterministic Tar Rules

Freeze:

```text
POSIX path names
entries sorted by path
regular files only
uid = 0
gid = 0
uname = ""
gname = ""
mtime = 0
file mode:
  0644 normal file
  0755 only for exact executable tooling entry explicitly declared executable
no pax user metadata
no absolute path
no `..`
```

The tar bytes themselves are NOT a product artifact.

Task 2 may test tar determinism.

---

# 23. Generated Dockerfile

Task 2 owns one repository tooling template:

```text
scripts/image-validation/Validation.Dockerfile
```

It is included in `source-files.json`.

The Dockerfile uses the exact pinned base image via a build arg or generated
FROM input validated against bootstrap.

Preferred canonical pattern:

```dockerfile
ARG BASE_IMAGE
FROM ${BASE_IMAGE}

WORKDIR /workspace/repo

COPY context/ /workspace/repo/
```

If BuildKit/base-ARG behavior requires a different exact syntax, Task 2 must
use the primary Dockerfile documentation and keep the immutable
repository@sha256:digest value host-controlled and verified.

---

# 24. No Build Secrets

The Docker build receives NO:

```text
--secret
--ssh
developer .npmrc
registry token
credential file
```

Phase 5 V1 assumes the lockfile dependencies are available from public
registries.

If this becomes false:

```text
documentation amendment + independent review required
```

---

# 25. Exact Dependency Install

Inside build:

```text
pnpm install --frozen-lockfile
```

using the repository's exact package-manager version from canonical root config.

During this documentation task, inspect the actual root package manager
declaration and record the exact mechanism:

```text
packageManager field / Corepack / existing repo convention
```

Do not leave package-manager version ambiguous.

---

# 26. Exact Workspace Build Order

Retain:

```text
template-schema
→ template-engine
→ scene-renderer
→ browser-live-preview
→ Next web build
```

using actual repository build scripts.

Do not rely on host `dist`.

---

# 27. Derived Image Labels

The build sets exact labels:

```text
com.app-promo.image-validation.command
com.app-promo.image-validation.build-context-sha256
com.app-promo.image-validation.bootstrap-sha256
com.app-promo.image-validation.raster-contract
com.app-promo.image-validation.base-image
```

Normal validate/update/inspect images also label:

```text
com.app-promo.image-validation.profile-id
com.app-promo.image-validation.profile-fingerprint
com.app-promo.image-validation.resource-manifest-sha256
com.app-promo.image-validation.fixture-registry-sha256
```

Prepare/profile-probe use subject sentinels as previously frozen.

---

# 28. Build Image ID

Host builds using Docker's documented image-ID file:

```text
--iidfile <host-run-root>/derived-image.id
```

Require exact:

```text
^sha256:[a-f0-9]{64}$
```

The derived image ID becomes the ONLY runtime image reference.

Do NOT runtime-launch by mutable tag.

---

# 29. Base Image Verification

Before build:

```text
bootstrap repository@digest
```

is validated using the already-frozen:

```text
docker image inspect ID
RepoDigests contains exact launch reference
```

rules.

The Dockerfile `FROM` must use that exact immutable base reference.

---

# 30. Derived Image Inspection

After build, inspect the exact derived image ID and require labels from Section
27 equal host-computed values.

Mismatch:

```text
prepared_build_failure
stage = derived_image
```

Add stage:

```text
derived_image
```

---

# 31. Runtime Has No Source/Input Mounts

This is mandatory.

`docker run` for the derived image MUST NOT mount:

```text
source projection
validation-input projection
bootstrap
profiles
resources
fixtures
goldens
host repository
node_modules
browser cache
```

All read-only inputs are already inside the immutable derived image.

---

# 32. Runtime Network Is `none` From Start

Exact:

```text
docker run --network none
```

Docker documents that the none network leaves:

```text
loopback
127.0.0.1
```

available.

Therefore:

```text
Next 127.0.0.1:43175
↔
Chromium
```

continues to work.

There is NO:

```text
ephemeral bridge
network create
network-lock request
docker network disconnect
network-locked acknowledgement
network reconnect policy
network cleanup
```

in the new canonical runtime.

REMOVE those active contracts.

---

# 33. Runtime Root Filesystem

Run with:

```text
--read-only
```

The derived image contents are immutable during runtime.

Writable runtime state is limited to explicit temporary mounts.

---

# 34. Runtime Temporary Writes

Provide explicit tmpfs mounts only where required by actual Next/Chromium
runtime.

At minimum freeze:

```text
/tmp
```

as tmpfs.

During this documentation task, verify whether the pinned Playwright/Chromium
runtime requires another writable location.

Do NOT invent broad writable filesystem access.

---

# 35. Shared Memory

Use an explicit:

```text
--shm-size
```

value rather than host IPC sharing unless primary Playwright documentation and
actual environment prove another requirement.

Freeze one exact value after review of current browser workload.

Recommended starting contract:

```text
--shm-size=1gb
```

If docs choose this, state it exactly.

No:

```text
--ipc=host
```

unless independently justified and reviewed, because exact-pixel validation does
not need host IPC exposure merely for convenience.

---

# 36. Runtime Output Mount

Only update/inspect need host output.

Exact RW bind:

```text
<host-run-root>/exchange/
→ /workspace/exchange
```

Validate:

```text
no repository/artifact output payload
```

Profile-probe may use temporary exchange OR exact JSON stdout as already frozen.

Prepare has no repository output.

---

# 37. Runtime Container Ownership

Retain:

```text
runId
--cidfile
exact name
exact labels
command subject
```

But runtime image equality is now simpler:

```text
container .Image == derivedImageId
container .Config.Image == derivedImageId
```

because docker run is invoked with exact derived image ID.

No RepoDigest ambiguity exists for the DERIVED runtime image.

---

# 38. Runtime Command Labels

Require exact labels:

```text
run ID
command
profile subject
build context SHA
```

and normal-profile hashes where applicable.

Cleanup only after exact CID/name/labels/image ID ownership proof.

---

# 39. Runtime Server

Runtime image already contains:

```text
node_modules
built workspace packages
prepared .next build
validation inputs
```

Therefore runtime does NOT:

```text
pnpm install
build packages
next build
playwright install
```

It only starts:

```text
Next server
Chromium
validation harness
```

---

# 40. Prepared Metadata Simplification

Prepared Metadata V3 is no longer needed as the PRIMARY anti-tamper boundary.

The immutable derived image ID + labels + build-context hash now prove the exact
runtime filesystem image.

Therefore supersede V3 with a smaller internal:

```ts
interface ImageValidationPreparedRuntimeV1 {
  readonly version: 1;

  readonly command:
    "prepare"
    | "profile-probe"
    | "validate"
    | "update"
    | "inspect";

  readonly buildContextSha256: string;
  readonly repositorySourceIdentitySha256: string;
  readonly environmentBootstrapSha256: string;

  readonly nextBuildId: string;
  readonly nodeVersion: string;
  readonly nextVersion: string;
}
```

Normal commands also record:

```text
profileId
profileFingerprintSha256
resourceManifestSha256
fixtureRegistrySha256
```

either in a command-specific extension or image labels.

Do NOT duplicate fields without one source of truth.

---

# 41. Prepared Runtime Purpose

The prepared-runtime file is an INTERNAL consistency record inside the derived
image.

It does NOT try to hash the `.next` tree again after image creation.

Docker derived image ID already binds the image filesystem.

Therefore REMOVE the previous:

```text
nextArtifactIdentitySha256
pre/post runtime `.next` inventory comparison
```

unless an independent review finds a concrete reason to retain it.

This removes another recurring ambiguity.

---

# 42. `prepare` Meaning After Simplification

`pnpm image:validate:prepare`:

```text
construct exact prepare build context
build derived image
verify image labels / package builds / Next build / browser compatibility
optionally run a short --network none smoke command
remove derived image
return pass/fail
```

It does NOT persist `.next` to host.

It does NOT create final profile/resources/fixtures.

---

# 43. `profile-probe` Meaning

```text
build exact probe image
→ run image with --network none
→ chromium.executablePath() SHA
→ browser.version()
→ attestation
→ return canonical JSON stdout
→ remove container/image
```

No repository write.

---

# 44. `validate` Meaning

```text
build exact validate image containing all expected inputs
→ run with --network none + read-only rootfs
→ validate all tuples
→ no repository write
→ remove runtime container/image
```

---

# 45. `update` Meaning

```text
build exact update image without old goldens
→ run --network none
→ stage new complete golden result into exchange
→ host verifies transfer
→ host safe transactional writeback
→ remove container/image
```

---

# 46. `inspect` Meaning

```text
build exact inspect image with expected goldens
→ run --network none
→ process all tuples
→ Inspect Result V3
→ host verifies transfer
→ host artifact writeback
→ semantic mismatch precedence as already frozen
→ remove container/image
```

---

# 47. Source / Validation Identity

Retain:

```text
repositorySourceIdentitySha256
environmentBootstrapSha256
resourceManifestSha256
fixtureRegistrySha256
profileFingerprintSha256
```

Add:

```text
buildContextSha256
```

as the top-level command context binding.

Build context manifest proves the exact set entering the image.

---

# 48. No Runtime Projection Hashes

REMOVE active runtime need for:

```text
source projection manifest mount
validation-input projection manifest mount
container-side mount enumeration
```

Those checks move to HOST build-context creation and BUILD-time internal
verification.

---

# 49. Build-Time Internal Verification

The Dockerfile/build tooling must verify:

```text
Build Context Manifest
source-files manifest
environment bootstrap
normal command profile/resource/fixture/golden inputs
```

before running expensive build steps where dependency-safe.

Any internal mismatch fails the Docker build.

---

# 50. Build Failure Taxonomy

Map:

```text
build-context creation/path/hash failure
→ filesystem_path_failure or filesystem_write_failure
  stage = build_context

docker build spawn/nonzero/timeout
→ prepared_build_failure
  stage = docker_build

derived image ID missing/invalid
→ prepared_build_failure
  stage = derived_image

derived image label mismatch
→ prepared_build_failure
  stage = derived_image
```

Add safe stages:

```text
build_context
docker_build
derived_image
```

---

# 51. Remove Obsolete Network Failure Taxonomy

REMOVE active runtime codes/stages for:

```text
oci_network_lockdown
network-lock request
network disconnect
network acknowledgement
network cleanup
```

because runtime starts networkless.

Browser request interception remains defense-in-depth.

Unexpected external HTTP/HTTPS attempt still:

```text
browser_resource_failure
stage = external_request
```

even though Docker networking is none.

---

# 52. Build Network Boundary

Docker BUILD may have network access for:

```text
pnpm install
```

and only other explicitly required build-time package-manager operations.

Because build context contains no secrets and no runtime user data, this is the
only network-enabled phase.

Do not run browser pixel validation during build.

---

# 53. Dependency Determinism

Build uses:

```text
pnpm install --frozen-lockfile
```

and exact package manager version.

The frozen lockfile/integrity metadata is authoritative for npm package bytes.

No package update command.

No `latest`.

No unpinned Playwright package.

---

# 54. Browser Determinism

Use the browser shipped by the exact pinned Playwright base image.

Require:

```text
Playwright npm package version matches bootstrap
base image identity matches bootstrap digest
chromium.executablePath() exists
executable SHA matches final profile during normal commands
browser.version() matches final profile Stage B
```

No browser download during validation build/runtime.

---

# 55. Image Lifecycle

Derived image is ephemeral tooling state.

After command completion/failure:

```text
remove runtime container
remove derived image by exact derivedImageId
cleanup host run root
```

Image cleanup failure follows cleanup precedence.

Do NOT prune Docker globally.

---

# 56. Build Cache

Docker/BuildKit cache may be used as a PERFORMANCE optimization.

It is NOT an authority for correctness.

Correctness is bound by:

```text
exact build context hash
exact base digest
exact lockfile
exact derived image ID
runtime profile verification
```

Do not require `--no-cache` for every run unless a later performance/security
audit proves necessary.

---

# 57. `--pull`

Because base image is addressed by immutable digest:

```text
host must verify/pull the exact digest if missing
```

Do not use a mutable tag.

Whether Docker uses `--pull` is not a raster identity dimension when the exact
digest is fixed.

Document one deterministic launcher behavior.

---

# 58. Final Profile Bootstrap

Retain Round 8 dependency-safe flow:

```text
Task 2:
environment bootstrap
profile-probe capability

Task 3:
resource manifest
fixture registry
probe stdout attestation
→ final profiles.json
```

The new derived-image architecture makes probe runtime identical to later
runtime isolation:

```text
--network none
same Playwright base
same raster contract
```

---

# 59. Inspect Multi-Mismatch

Retain Round 8:

```text
Diagnostic JSON V1
four artifacts per tuple
all required tuples
Inspect Result V3
all mismatches sorted
first canonical mismatch primary
trusted mismatch survives artifact-write secondary failure
```

Do not regress it.

---

# 60. Resource Quiescence

Retain:

```text
late async operation tracking
Task4 finalizer acknowledgements
RESOURCE_QUIESCENCE_TIMEOUT_MS
controller dispose
quiescence before successful page close
hard realm teardown on failure
```

No change.

---

# 61. Canvas Adapter Chain

Retain exact public:

```text
createDocumentCanvasEnvironmentV1
→ createBrowserDisplayCanvasTargetV1
→ createBrowserCanvasSurfaceFactoryV1
→ createBrowserLivePreviewControllerV1
```

No custom parallel Canvas stack.

---

# 62. Golden Writer

Retain:

```text
Task 4 sole runtime repository writer
```

for:

```text
goldens
golden manifests
inspect artifacts
```

Profile probe remains stdout-only.

---

# 63. Task Ownership — Task 2

Task 2 owns:

```text
source-files.json
environment-bootstrap.json
Validation.Dockerfile
sanitized build-context builder
Build Context Manifest V1
deterministic tar context
Docker build / iidfile
derived-image verification
prepare command
profile-probe command
network-none runtime launcher
CID ownership
Canvas/resource/controller foundation
quiescence foundation
```

No final profile catalog.

No golden writer.

---

# 64. Task Ownership — Task 3

Task 3 owns:

```text
resource manifest/resources
fixture registry/fixtures
probe invocation
profiles.json
fixture/resource mappings
font/image/device deterministic resources
```

---

# 65. Task Ownership — Task 4

Task 4 owns:

```text
validate/update/inspect final orchestration
Golden Manifest
Inspect Result V3
diagnostic artifacts
exchange transfer
host safe writer
rollback
.gitignore
initial goldens
```

---

# 66. Task Ownership — Task 5

Task 5 hardens:

```text
build-context secret isolation
tar tamper/traversal tests
base/derived image ownership
runtime network-none proof
read-only runtime
tmpfs boundaries
runtime external-request rejection
profile reproducibility
quiescence
transfer tamper
image/container cleanup
CI
```

---

# 67. Phase 5 Plan Task Names

Keep task numbering 0–6.

Synchronize active names if needed:

```text
Task 2 — Immutable Validation Image & Browser Capture Foundation

Task 3 — Deterministic Resources, Fixtures & Environment Profile

Task 4 — Golden Oracle, Validation Commands & Safe Host Write-Back

Task 5 — CI, Security, Determinism & Lifecycle Hardening
```

Task 6 remains final audit/closure.

Do NOT start implementation.

---

# 68. Cross-Document Supersession List

Explicitly mark the following earlier contracts SUPERSEDED:

```text
runtime source-projection mount
runtime validation-input-projection mount
runtime bootstrap mount
anonymous /workspace/work build volume
network-enabled docker run preparation
dedicated runtime bridge network
network-lock request
docker network disconnect transition
network-locked acknowledgement
runtime network cleanup
container-side source copy from mounts
Prepared Metadata V3 `.next` artifact hashing
pre/post `.next` mutation hash gate
```

Do not leave them simultaneously active elsewhere.

---

# 69. Contracts That Remain Active

Retain:

```text
PNG-only Phase 5
production-export separation
single authoritative Linux OCI raster environment
exact source-files allowlist
secret deny rules
safe host path/final-leaf checks
environment bootstrap
profile probe
final profile fingerprint
resource/fixture manifests
exact six fixtures
PNG same-realm decode
intrinsic-size-before-draw
alpha sentinels
full RGBA golden oracle
Task4 exact mapping wrapper ownership
resource quiescence
safe host writeback
golden transaction/rollback
golden-root cleanliness
failure taxonomy
Inspect Result V3
```

---

# 70. Independent Pre-Review Audit

Before completion, perform a NEW independent architecture audit, not just a
marker search.

Answer explicitly:

```text
A. Can every command be executed from a clean checkout?
B. Does Docker builder receive any unapproved local file?
C. Does runtime container have any network interface except loopback?
D. Does runtime have any source/input host mount?
E. Can runtime mutate its image filesystem?
F. Can update/inspect write outside exchange?
G. Can profile probe work before profiles.json exists?
H. Can Task 3 create profiles without Task 4?
I. Can validate/inspect see the exact required expected goldens?
J. Can update operate without old goldens?
K. Is runtime image identity exact?
L. Does any obsolete Round 5–8 network/mount contract remain active?
M. Is every failure operation mapped exactly once?
N. Is every Task 2 prerequisite owned by Task 2 or earlier?
```

Any `no` / unresolved answer:

```text
task incomplete
```

---

# 71. CURRENT_STATE

After documentation simplification:

```text
Phase 5 — Documentation / Planning

Root-cause architecture simplification applied.

Implementation gate remains CLOSED.

Next action:
run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning against the simplified
architecture.
```

Do not claim review passed.

---

# 72. Review Document

Do NOT preserve old findings as active requirements when their underlying model
was superseded.

Historical sections may remain clearly historical.

The ACTIVE review checklist must evaluate the NEW derived-image architecture.

---

# 73. docs/index

Keep canonical Phase 5 docs AVAILABLE.

No implementation status change.

Index this task only if repository convention indexes task files.

---

# 74. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

Run repository-native docs checks.

---

# 75. No Implementation

Again, do NOT modify:

```text
production source
tests
scripts
Dockerfile
source-files.json
environment-bootstrap.json
fixtures/resources/goldens
manifests
package manifests
pnpm-lock.yaml
.gitignore
CI
database
migrations
```

Documentation/status only.

---

# Completion Gate

This task is complete only if:

```text
[ ] root cause explained in canonical docs
[ ] long-lived network-transition runtime model superseded
[ ] build and runtime phases clearly separated
[ ] sanitized build context exact
[ ] source-files allowlist retained
[ ] validation inputs command-specific and baked into image
[ ] Docker builder never receives original repo context
[ ] deterministic tar context frozen
[ ] base image exact digest
[ ] Playwright package/image version rule exact
[ ] no browser install in Phase 5 official-image flow
[ ] iidfile derived image identity exact
[ ] runtime launched by exact derived image ID
[ ] runtime --network none from start
[ ] runtime loopback-only contract exact
[ ] runtime --read-only exact
[ ] runtime writable tmpfs boundaries exact
[ ] no runtime source/input mounts
[ ] only exchange RW output mount where needed
[ ] prepare semantics exact
[ ] profile-probe semantics exact
[ ] validate semantics exact
[ ] update semantics exact
[ ] inspect semantics exact
[ ] Prepared Metadata V3 superseded cleanly
[ ] obsolete network-lock/disconnect contracts removed
[ ] failure taxonomy synchronized
[ ] Task 2–5 ownership synchronized
[ ] all Round 8 non-superseded oracle/resource/golden rules preserved
[ ] independent architecture self-audit all answers pass
[ ] implementation gate CLOSED
[ ] no implementation files changed
[ ] docs gates pass
```

---

# Completion Report

Report EXACTLY:

## Documents Changed

## Root Cause

Explain why the long-lived install/build/runtime container model caused the
repeated documentation failures.

## Primary-Source Verification

Report Docker/Playwright facts confirmed from official docs.

## Superseded Architecture

List the removed runtime mount/network-transition contracts.

## New Build-Time Model

Report sanitized context, command-specific inputs, tar context, install/build,
base image and derived image identity.

## New Runtime Model

Report exact image-ID launch, `--network none`, loopback, read-only rootfs,
tmpfs/shm and output mount rules.

## Playwright Browser Model

Confirm official image browser ownership and exact package/image version
matching.

## Command Matrix

Report prepare/profile-probe/validate/update/inspect input/build/runtime/output
behavior.

## Profile Bootstrap

Report environment-bootstrap → profile probe → Task 3 final profile chain.

## Retained Oracle / Resource Contracts

Confirm exact-six fixtures, PNG RGBA oracle, Canvas adapter chain, Task4 resource
ownership and quiescence remain intact.

## Failure Taxonomy

Report removed obsolete stages and added build-context/docker-build/derived-image
stages.

## Task Ownership

Report Task 2–5 exact ownership after simplification.

## Independent Architecture Self-Audit

Report answers A–N.

## Code / Dependencies

State exactly:

```text
No production code, tests, scripts, Dockerfile, fixtures, resources, goldens,
profile/resource/golden/fixture manifests, environment-bootstrap, source-files
manifest, .gitignore, package manifests, lockfiles, CI workflows, database or
migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run against the simplified
architecture.
```

## Known Issues

For successful documentation application:

```text
No known architecture-simplification omission; independent review has not yet
re-certified Phase 5.
```

## Final Decision

Use exactly:

**Phase 5 root-cause architecture simplification applied. Re-run the independent documentation review. Do not begin implementation.**
