# Codex Task — Phase 5 Task 2
## Immutable Validation Image & Browser Capture Foundation

Phase 5 documentation review is CLEAN:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0

Implementation Gate: OPEN
```

Phase 4 remains:

```text
COMPLETE AND CLOSED
```

Phase 5 implementation may now begin.

This task implements ONLY Phase 5 Task 2.

Do NOT start Task 3, Task 4, Task 5, Template Studio, or Production Render Infrastructure.

---

# 1. Goal

Implement the environment/bootstrap/container/browser foundation required by
Phase 5 Local/Test Image Output Validation.

Task 2 must provide a clean-checkout path for:

```text
sanitized host build context
→ exact pinned Playwright derived image
→ mandatory prepare smoke
→ stdout-only profile probe
→ private browser validation route
→ private Browser Bridge V1
→ existing Browser Live Preview controller / Canvas foundation
```

Task 2 does NOT own:

```text
final profiles.json
final resource manifest/resources
exact-six fixture registry/content
goldens
Golden Manifest
validate command
update command
inspect command
inspect artifacts
golden write-back
Phase 5 CI hardening
```

Those remain Task 3–5.

---

# 2. Canonical Sources

Before changing code, read and obey:

```text
AGENTS.md
ARCHITECTURE.md
docs/index.md
docs/product/PRODUCT_SPEC.md
docs/plans/CURRENT_STATE.md

docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md

docs/architecture/LIVE_PREVIEW.md
docs/architecture/SCENE_RENDERER.md
docs/architecture/SCENE_ENGINE.md

docs/plans/PHASE_4_COMPLETION_AUDIT.md
```

Also inspect real current source/public contracts for:

```text
createDocumentCanvasEnvironmentV1
createBrowserDisplayCanvasTargetV1
createBrowserCanvasSurfaceFactoryV1
createBrowserPreviewResourceSessionV1
createBrowserLivePreviewControllerV1

BrowserPreviewReadyImageHandleV1
authorized_image
local_font
trusted_device

SceneRendererRenderReceiptV1
sceneGraphVersion: "1.1"
```

Do NOT invent a parallel Canvas, renderer, resource-session, controller or
public API.

---

# 3. Frozen Environment

Use EXACTLY:

```text
playwrightVersion = "1.63.0"

playwrightImageTag = "v1.63.0-noble"

playwrightImageIndexDigest =
"sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"

playwrightLinuxAmd64ManifestDigest =
"sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7"

playwrightLinuxAmd64ConfigDigest =
"sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35"

playwrightBaseImageReference =
"mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"

targetPlatform = "linux/amd64"

rasterContractId = "pw-1.63.0-noble-amd64-v1"

locale = "en-US"
timezone = "UTC"
deviceScaleFactor = 1
```

Task 2 MUST NOT choose another version/digest/platform.

---

# 4. Allowed Dependency Change

Task 2 may add EXACTLY one new root direct devDependency:

```text
playwright = "1.63.0"
```

Exact version only.

No:

```text
^
~
latest
@playwright/test
puppeteer
sharp
canvas
```

unless the canonical docs are first amended and independently reviewed.

Update:

```text
package.json
pnpm-lock.yaml
```

only as required by this exact dependency.

Do NOT run browser installation commands:

```text
playwright install
playwright install chromium
```

The official pinned image owns browser binaries.

---

# 5. Expected Task-2 Owned Files

Use repository conventions, but Task 2 is expected to own implementation under:

```text
scripts/image-validation/
test/image-output-validation/
apps/web/
```

Canonical Task-2 artifacts include at minimum:

```text
scripts/image-validation/source-files.json
scripts/image-validation/Validation.Dockerfile
scripts/image-validation/runtime.mjs

test/image-output-validation/environment-bootstrap.json
```

and private validation web route/foundation under the existing web app.

If current repository conventions require TypeScript source + generated output
instead of a `.mjs` source file, follow the repository convention while
preserving the exact runtime semantics.

Do NOT create Task 3/4 owned manifests/assets merely to make Task 2 easier.

---

# 6. Root Package Scripts

Add the Phase 5 Task-2 commands defined by the canonical docs.

At minimum:

```text
image:validate:prepare
image:validate:profile-probe
```

If internal helper commands are required, keep them private/internal and
documented.

Do NOT add yet:

```text
image:validate
image:validate:update
image:validate:inspect
```

unless the canonical Phase 5 plan explicitly assigns command shells to Task 2.
If shells are added, they MUST fail closed as not-yet-implemented and MUST NOT
simulate Task 4 behavior.

Prefer not adding them in Task 2.

---

# 7. Environment Bootstrap V1

Create:

```text
test/image-output-validation/environment-bootstrap.json
```

with the exact frozen values from the ACTIVE NORMATIVE V1 contract.

It must be:

```text
UTF-8
no BOM
schema exact
unknown keys rejected by consumer
```

Use the canonical environment-bootstrap hashing algorithm already frozen in the
docs.

Task 2 tests must prove:

```text
same parsed semantic JSON
→ same environmentBootstrapSha256

BOM
unknown key
wrong literal
wrong version
wrong digest
wrong platform
wrong rasterContractId
→ rejected
```

---

# 8. Source Files Manifest

Create:

```text
scripts/image-validation/source-files.json
```

as the explicit source/tooling allowlist required by the canonical docs.

Rules:

```text
no recursive auto-include
no .env
no .git
no node_modules
no dist/.next host outputs
no arbitrary untracked local files
no credentials
no npmrc/user registry secrets
```

Every listed file must pass the frozen:

```text
safe relative path
secret deny
lstat/realpath
symlink/reparse
regular-file
hash/length
```

rules.

Task 2 MUST build this from the actual clean-checkout files required to:

```text
install dependencies
build the selected workspaces
build apps/web
run the validation route/runtime
run prepare/profile-probe
```

No unrelated workspace should be exposed merely for convenience.

---

# 9. Command Context Matrix

Implement EXACTLY:

| Input | prepare | profile-probe | validate | update | inspect |
|---|---:|---:|---:|---:|---:|
| source/tooling allowlist | yes | yes | yes | yes | yes |
| Environment Bootstrap V1 | yes | yes | yes | yes | yes |
| profiles.json | no | no | yes | yes | yes |
| resource manifest + resources/licenses | no | no | yes | yes | yes |
| fixture registry + referenced template/runtime files | no | no | yes | yes | yes |
| active-profile golden manifest + expected PNGs | no | no | yes | no | yes |

Task 2 IMPLEMENTS context construction only for:

```text
prepare
profile-probe
```

but shared code/types must be compatible with the complete frozen matrix.

Do NOT implement Task 3/4 data loaders yet.

---

# 10. Sanitized Build Context

Use:

```text
<host-run-root>/context/
```

The REAL repository directory must never be given directly to Docker as build
context.

Task 2 must:

```text
1. create run-owned context root
2. safe-read exact approved source/tooling files
3. copy exact bytes
4. copy Environment Bootstrap V1
5. generate source identity
6. generate Build Context Manifest V1
7. verify copied byteLength/SHA
8. enumerate final regular files/directories
9. require exact file/directory set
10. only then call Docker
```

No tar-byte authority.

---

# 11. Context Exact Sets

Implement separately:

```text
contextFileSet
contextDirectorySet
```

`contextFileSet`:

```text
__phase5/build-context.json
+
Build Context Manifest files[].path
```

Every member is a regular file.

`contextDirectorySet`:

```text
"."
+
all strict parent directories of every file path
```

No extra:

```text
file
empty directory
directory
symlink
hardlink
reparse target
special filesystem object
```

Observed files/directories must exactly equal the expected sets.

---

# 12. Canonical Path Comparator

Create one shared implementation for canonical path ordering:

```ts
if (a < b) return -1;
if (a > b) return 1;
return 0;
```

Inputs are normalized POSIX path strings.

Never use:

```text
localeCompare
Intl.Collator
filesystem order
OS-native order
Windows case-insensitive ordering
case folding
Unicode normalization
```

Use this comparator everywhere Task 2 owns ordered path lists.

---

# 13. Repository Source Identity V1

Implement the exact schema/path/hash rules from ACTIVE NORMATIVE V1.

Build-context path:

```text
__phase5/source-identity.json
```

Derived image path:

```text
/workspace/repo/.image-validation/source-identity.json
```

Hash semantics:

```text
canonical parsed semantic JSON
raw file bytes hashed per entry
manifest hash excludes its own hash field
```

Do not bind host timestamps/modes into semantic source identity.

---

# 14. Build Context Manifest V1

Implement exact schema and command discriminants.

Build-context path:

```text
__phase5/build-context.json
```

Derived-image path:

```text
/workspace/repo/.image-validation/build-context.json
```

For Task 2:

```text
prepare       → profile = null
profile-probe → profile = null
```

`environmentBootstrapSha256` must correspond to the physically present
bootstrap file.

Hash semantics must match canonical docs exactly.

---

# 15. Host Run Root

Use:

```text
path.join(
  os.tmpdir(),
  "app-promo-image-validation"
)
```

Run ID:

```text
32 lowercase hex
cryptographically secure
```

Run root:

```text
<base>/<runId>
```

Must not pre-exist.

Apply the frozen Windows/POSIX containment/reparse/ownership rules.

Task 2 tests must cover:

```text
pre-existing run root
symlink/reparse attack
path escape
wrong runId grammar
cleanup after success
cleanup after failure
```

---

# 16. Base Image Preflight

Before derived build, execute the frozen exact preflight.

Exact pull semantics:

```text
docker image pull
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Then inspect the same immutable compound reference:

```text
docker image inspect mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Require:

```text
.Id in the closed set {
  sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27,
  sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7,
  sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
}
.Os == "linux"
.Architecture == "amd64"
```

The first accepted ID is the frozen OCI index digest, the second is the frozen Linux/amd64 manifest
digest, and the third is its frozen config digest. No `--platform` inspect option, digest-only
inspect, fallback, or fourth ID is accepted.

`.RepoDigests` is diagnostic-only.

Failure:

```text
unsupported_environment / base_image
```

No fallback version/platform/image.

---

# 17. Docker Build

Canonical family:

```text
docker buildx build
```

Require:

```text
--platform=linux/amd64
--load
--iidfile=<run-root>/derived-image.id
--tag=app-promo-image-validation:<runId>
--file=<sanitized-context-path-to-Validation.Dockerfile>
<host-run-root>/context
```

Construct argv directly.

No shell command interpolation.

No real repository path as context.

---

# 18. Build Network Policy

Validation.Dockerfile must make the network boundary explicit.

Exactly ONE application dependency-install RUN may use:

```text
RUN --network=default
```

It performs only the exact repository package-manager activation/install
operations needed for:

```text
pnpm install --frozen-lockfile
```

Every later RUN must explicitly use:

```text
RUN --network=none
```

including:

```text
integrity verification
workspace builds
Next build
control-file generation/verification
```

No browser download.

---

# 19. Workspace Build Order

Use actual repository scripts and exact order:

```text
@app-promo/template-schema
→ @app-promo/template-engine
→ @app-promo/scene-renderer
→ @app-promo/browser-live-preview
→ apps/web / Next build
```

Do not rely on host build outputs.

Use repository `pnpm@11.19.0` exactly.

---

# 20. Validation Build Gate

The validation-only web route must exist only behind the canonical server-side
gate:

```text
process.env.APP_PROMO_IMAGE_VALIDATION_BUILD === "1"
```

Derived image:

```text
next build:
APP_PROMO_IMAGE_VALIDATION_BUILD=1

runtime:
APP_PROMO_IMAGE_VALIDATION_BUILD=1
```

Ordinary product production build/runtime without that value must return 404 /
not-found for the validation route.

Do NOT expose a public package API.

---

# 21. Validation Routes

Implement private development/test routes:

```text
/dev/image-output-validation
/dev/image-output-validation/ready
```

Readiness exact body:

```json
{"ready":true,"version":1}
```

with exact final LF as specified by docs.

No redirects.

No network-loaded assets.

---

# 22. Prepared Runtime V1

Create after successful Next build:

```text
/workspace/repo/.image-validation/prepared-runtime.json
```

Use the exact discriminated schema.

Task 2 commands:

```text
prepare       → profile = null
profile-probe → profile = null
```

Record exact:

```text
command
subject
targetPlatform
buildContextSha256
repositorySourceIdentitySha256
environmentBootstrapSha256
baseImageReference
nodeVersion
pnpmVersion
nextVersion
playwrightVersion
nextBuildId
```

Canonical compact JSON only.

No `.next` tree re-hash contract.

---

# 23. Image Labels

Apply the exact frozen derived-image Phase 5 labels.

Prepare/probe MUST NOT contain the normal-command profile labels.

After build, inspect `derivedImageId` and require:

```text
.Id exact
.Os == linux
.Architecture == amd64
all Phase 5 image labels exact
no unknown Phase5-prefixed image label
```

Failure:

```text
prepared_build_failure / derived_image
```

---

# 24. Run-Unique Image Tag

Use:

```text
app-promo-image-validation:<runId>
```

Require absent before build.

Cleanup owns ONLY that tag.

Never:

```text
docker image rm <derivedImageId>
docker image prune
--force
```

---

# 25. Runtime User

V1 is EXACTLY:

```text
root
UID 0
GID 0
```

Do not add Dockerfile `USER`.

Do not use:

```text
docker run --user
docker run -u
```

Runtime entrypoint verifies:

```text
process.getuid() === 0
process.getgid() === 0
```

Failure:

```text
unsupported_environment / runtime_identity
```

Keep:

```text
chromiumSandbox: false
```

---

# 26. Runtime Isolation

Runtime exact requirements:

```text
--network=none
--read-only
--shm-size=1gb
--tmpfs=/tmp:rw,nosuid,nodev,size=512m
--init
```

No:

```text
host repository mount
source mount
bootstrap mount
validation-input mount
Docker socket
browser cache mount
```

Prepare/profile-probe have no exchange mount.

---

# 27. Base Operational Environment

Preserve/verify:

```text
LANG=C.UTF-8
LC_ALL=C.UTF-8
PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
```

`runtimeBasePath`:

```text
process.env.PATH
```

must be a non-empty NUL-free string.

Do not invent a canonical PATH constant.

---

# 28. /tmp/home

Before server/browser work:

```text
/tmp/home
```

must not exist.

Create as:

```text
root:root
0700
```

Verify:

```text
directory
not symlink
realpath exact
uid 0
gid 0
mode 0700
```

---

# 29. Next Runtime Launch

Do NOT use:

```text
pnpm exec next start
```

Verify installed locked Next package metadata.

Current canonical repository version:

```text
Next 16.3.5
```

Resolve its actual package `bin.next` safely.

Launch:

```text
process.execPath
nextCli
start
--hostname
127.0.0.1
--port
43175
```

CWD:

```text
/workspace/repo/apps/web
```

Use exact sanitized Next child environment from the canonical docs.

---

# 30. Browser Launch

Use exact Playwright:

```text
playwright 1.63.0
```

from installed project dependency.

Before launch:

```text
chromium.executablePath()
```

must resolve to an existing readable regular browser executable from:

```text
/ms-playwright
```

according to the official-image model.

Use the exact browser launch/context options frozen in the docs.

Do not use system Chromium.

Do not download Chromium.

---

# 31. Browser Request Isolation

Even though runtime is:

```text
--network none
```

install browser request interception.

Permit only canonical loopback validation origin.

Reject external HTTP/HTTPS requests using the frozen:

```text
browser_resource_failure / external_request
```

mapping.

---

# 32. Existing Canvas Foundation

Inside the browser validation page use exactly:

```text
createDocumentCanvasEnvironmentV1
→ createBrowserDisplayCanvasTargetV1
→ createBrowserCanvasSurfaceFactoryV1
→ createBrowserLivePreviewControllerV1
```

Do not:

```text
construct a parallel Canvas renderer
recompute bindings
recompute animation
recompute responsive variants
call renderer internals directly as a replacement for Task 5 controller
```

---

# 33. Private Browser Bridge

Implement:

```text
window.__APP_PROMO_IMAGE_VALIDATION_V1__
```

ONLY on the validation route.

Contract:

```text
version = 1
execute(request)
```

Use the ACTIVE NORMATIVE V1 exact request/response unions.

Include:

```text
initialize_fixture
render_frame
dispose_fixture
```

and the frozen:

```text
comparison.kind = none | golden
expectedPngBase64
returnDiffPng
same-realm expected decode
same-realm actual/expected RGBA compare
mismatchPixelCount
optional diffPngBase64
```

No public export.

---

# 34. Task 2 Bridge Scope

Task 2 implements the GENERIC bridge foundation.

It must not create Task 3's final exact-six fixtures/resources.

Tests may use Task-2-local minimal synthetic inputs only where needed to prove
bridge mechanics.

Such test-only inputs MUST NOT become the canonical Phase 5 fixture registry.

---

# 35. Same-Realm PNG Foundation

Implement the generic capture/oracle mechanics frozen in docs:

```text
committed frame
→ getImageData pre-encode RGBA
→ canvas.toBlob("image/png")
→ blob/MIME/signature validation
→ createImageBitmap same realm
   premultiplyAlpha="none"
   colorSpaceConversion="none"
→ intrinsic dimensions
→ scratch canvas
→ decoded getImageData
→ pre-encode vs decoded RGBA equality
```

Task 2 owns the foundation.

Task 4 will later own final validate/update/inspect golden orchestration.

---

# 36. Resource Foundation

Implement the generic Task-2 browser resource foundation required to map future
verified Task 3 resource bytes into the existing Browser Live Preview resource
session.

Do not create final resources.

Use exact public source shapes from the repository.

Do not widen:

```text
authorized_image
local_font
trusted_device
```

contracts.

No arbitrary URL/network resource.

---

# 37. Resource Ownership / Finalizers

Preserve canonical ownership:

```text
before successful mapping:
Task 2 harness owns temporary resource

after successful mapping:
Browser Preview resource session owns it

finalization:
exactly-once wrapper acknowledgement
```

No double finalization.

No leak on rejected/stale/timeout result.

---

# 38. Async / Quiescence Tracker

Implement generic tracking for:

```text
toBlob
blob.arrayBuffer
createImageBitmap
other explicitly frozen browser capture operations
```

Retain:

```text
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15000
```

Successful teardown order:

```text
stop new work
→ controller dispose if created
→ resource/finalizer quiescence
→ page close
→ context close
→ browser close
→ server stop
```

Late ImageBitmap:

```text
close()
```

Late encoded result:

```text
discard
```

No semantic success after request timeout.

---

# 39. Mandatory Prepare Command

`pnpm image:validate:prepare` MUST:

```text
1. discover canonical repo root
2. create run root
3. validate Environment Bootstrap
4. base-image preflight
5. create sanitized prepare context
6. build derived image
7. verify derived image
8. launch owned runtime container
9. verify baked runtime control files
10. verify root UID/GID
11. create /tmp/home
12. start Next
13. exact readiness
14. launch Chromium
15. create context
16. install request interception
17. create page
18. navigate exact validation route
19. verify final origin/path
20. verify bridge version=1
21. verify execute function
22. initialize NO fixture
23. prove zero tracked async/resource-finalizer work
24. close page/context/browser
25. stop Next
26. exit 0
27. host removes owned container
28. host removes owned run tag
29. host removes owned run root
```

If the canonical doc contains a more detailed equivalent sequence, follow it
exactly; do not weaken it.

---

# 40. Profile Probe

`pnpm image:validate:profile-probe -- --json`

must:

```text
use the same pinned build/runtime foundation
require no profiles.json
require no Task 3 resource/fixture manifest
mount no exchange directory
write no repository file
```

Successful stdout EXACT:

```text
canonical compact ImageValidationEnvironmentAttestationV1 JSON
+
one LF
```

Human diagnostics only to stderr.

`--json` mode:

```text
no ANSI stdout
no extra stdout
```

---

# 41. Profile-Probe Attestation

Use exact schema from ACTIVE NORMATIVE V1.

Must attest at minimum the frozen/observed fields required by Task 3:

```text
environmentBootstrapSha256
platform/os identity
Node version
Playwright version
Chromium executable SHA-256
browser.version()
locale/timezone/DPR
rasterContractId
base image identity as defined by docs
```

Do not include Task 3:

```text
resourceManifestSha256
fixtureRegistrySha256
final profileFingerprintSha256
```

Those are Task 3 responsibilities.

---

# 42. Profile-Probe Executable Failure Ownership

Exactly:

```text
executable path throw/empty/invalid/missing/nonregular/unreadable/hash-read fail
→ browser_installation_failure / profile_probe

browser launch fail
→ browser_launch_failure / profile_probe

browser.version() invalid/mismatch
→ unsupported_environment / profile_probe
```

No overlapping filesystem row.

---

# 43. CID / Container Ownership

Use exact:

```text
container name =
app-promo-image-validation-<runId>

cidfile =
<run-root>/container.cid
```

No `--rm`.

Host verifies:

```text
CID
name
derived image ID
inherited image labels
run-id
derived-image-id
no extra Phase5 labels
```

before mutation/cleanup.

---

# 44. Cleanup Constants

Implement exact:

```text
CONTAINER_STOP_TIMEOUT_SECONDS = 5
CONTAINER_STATE_POLL_INTERVAL_MS = 100
CONTAINER_STATE_POLL_TIMEOUT_MS = 5000
HOST_RUN_ROOT_CLEANUP_TIMEOUT_MS = 5000
```

Use canonical primary/secondary cleanup precedence.

No global prune.

---

# 45. Failure Taxonomy

Implement Task-2 operations against the ONE ACTIVE exhaustive matrix.

Do NOT create another local error taxonomy.

Use existing closed:

```text
ImageValidationFailureCodeV1
ImageValidationFailureStageV1
```

Task-2 relevant stages include:

```text
base_image
build_context
docker_build
derived_image
prepared_runtime
runtime_identity
oci_launcher
container_cleanup
image_cleanup
host_run_root
profile_probe
browser_installation
browser_launch
browser_context
page_setup
browser_bridge
server_spawn
server_start
server_readiness
navigation
canvas_adapter
browser_resource
frame_commit
encode
actual_blob_read
decode
resource_quiescence
command_total
```

Use the canonical matrix as authority.

---

# 46. Timeouts

Use ONLY the frozen constants from ACTIVE NORMATIVE V1.

Do NOT invent new timeouts.

If implementation discovers a genuinely required missing timeout:

```text
STOP TASK
report documentation blocker
do not choose a value
```

---

# 47. Tests — Host Foundation

Add focused unit/integration tests for at minimum:

```text
repo-root discovery
runId grammar
safe run-root creation
source-files manifest validation
secret deny rules
symlink/reparse rejection
contextFileSet/contextDirectorySet
extra file rejection
extra directory rejection
path comparator
source identity canonical hash
build-context canonical hash
environment-bootstrap canonical hash
command-context membership
```

---

# 48. Tests — Docker Command Construction

Without requiring Docker for every unit test, test exact argv construction for:

```text
base pull
base inspect
buildx build
docker run
container inspect
stop
kill
rm
image-tag rm
```

Assert:

```text
linux/amd64
exact immutable base ref
exact expected image ID
no --user
network none runtime
read-only
tmpfs/shm
no repository mount
no source/input mounts
```

---

# 49. Tests — Dockerfile Contract

Test source/template contract proving:

```text
exact pinned FROM
no browser installation command
one allowed network-default install RUN
all later RUNs network none
WORKDIR exact
ENTRYPOINT exact
no USER switch
```

Do not add a new heavy Dockerfile parser dependency just for this test.

---

# 50. Tests — Web Route / Bridge

Add tests for:

```text
route hidden when APP_PROMO_IMAGE_VALIDATION_BUILD != 1
readiness exact response when enabled
bridge version
execute shape
requestId validation
generation validation
serial request behavior
stale generation
same-realm PNG roundtrip
comparison kind=none
comparison kind=golden
match
mismatch
diff only when requested
sceneGraphVersion "1.1"
```

Use existing browser/DOM testing conventions where possible.

---

# 51. Tests — Resource / Quiescence

Add tests covering:

```text
mapping ownership transfer
rejected mapping cleanup
exactly-once finalizer ack
late toBlob
late arrayBuffer
late createImageBitmap close
timeout abandons semantic success
quiescence before page close
```

Do not require final Task-3 resource files.

---

# 52. Tests — Profile Probe

Test:

```text
stdout exactly one JSON line
final LF
stderr diagnostics separate
no ANSI stdout
schema exact
unknown keys rejected by consumer
executable failure mapping
launch failure mapping
version mismatch mapping
no repository write
no exchange mount
```

---

# 53. Real Docker Validation

If Docker/buildx is available on the host, run the real Task-2 environment gates.

At minimum:

```text
pnpm image:validate:prepare
pnpm image:validate:profile-probe -- --json
```

Capture results in the completion report.

If Docker/buildx is NOT available:

```text
do not fake success
do not weaken tests
report unsupported_environment limitation
```

Task 2 completion is NOT allowed to claim the Docker execution gate passed when
it was not executed.

However, repository tests for deterministic launcher/contract construction may
still pass.

The final Task-2 completion decision must follow the acceptance criteria in the
canonical Phase 5 plan for environments where Docker is unavailable.

---

# 54. Security

Task 2 must demonstrate:

```text
real repository never Docker context
unlisted local file invisible
.env denied
credentials denied
no build secrets
no SSH forwarding
no Docker socket runtime mount
runtime network none
browser external request blocked
host path containment
container cleanup ownership proof
run-tag-only image cleanup
```

---

# 55. No Task 3 Scope

DO NOT create:

```text
profiles.json
resource manifest
canonical image/font/device resources
fixture registry
six canonical fixture template/runtime files
```

Task-2 test doubles are allowed only under test scope and must be clearly
non-canonical.

---

# 56. No Task 4 Scope

DO NOT create:

```text
golden manifests
golden PNGs
validate/update/inspect production commands
inspect artifacts
Diagnostic JSON final writer
Update Transfer writer
Golden writer/rollback implementation
```

Generic Browser Bridge golden-comparison mechanics ARE Task 2 foundation, but
host golden orchestration is Task 4.

---

# 57. No Production Render Scope

Do NOT implement:

```text
RenderJob
queue
worker
credits
storage export
FFmpeg
Headless Chromium production export
Store Validator
production PNG/JPG/WebP export
video
```

Phase 5 remains local/test validation only.

---

# 58. Documentation Updates After Successful Task 2

Only after Task 2 implementation and all applicable gates pass:

update:

```text
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/CURRENT_STATE.md
docs/index.md
```

State must become:

```text
Phase 5 — Implementation in progress

Task 2 — COMPLETE
Task 3 — NOT STARTED
Task 4 — NOT STARTED
Task 5 — NOT STARTED
Task 6 — NOT STARTED
```

Next action:

```text
review Task 2 completion report
then prepare/start Task 3 only after approval
```

Do NOT mark Phase 5 complete.

Do NOT open Template Studio.

---

# 59. Required Repository Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm security:secrets
```

Run canonical Scene Renderer visual regression gate.

Run any new Task-2 focused test command.

If package scripts are added, verify them from a clean package-manager state
consistent with repository policy.

---

# 60. Lockfile / Dependency Audit

Because Task 2 adds `playwright@1.63.0`:

verify:

```text
package.json exact direct devDependency
pnpm-lock.yaml updated only as expected
no unintended new direct dependency
no browser binary committed
no install artifact committed
dependency security audit passes according to repo policy
```

---

# 61. Git / Scope Audit

Before completion:

```text
git diff --check
```

Review changed files.

Reject task completion if unrelated Phase 3/4/5 later-task or product changes
appear.

Explicitly verify:

```text
no final profiles
no final resources
no fixture registry
no goldens
no production export
no database changes
```

---

# 62. Acceptance Criteria

Task 2 is complete only if ALL are true:

```text
[ ] exact playwright@1.63.0 dependency
[ ] exact environment bootstrap
[ ] exact source-files allowlist
[ ] safe repo-root / host-run-root handling
[ ] context files/directories exact
[ ] canonical comparator exact
[ ] source identity exact
[ ] build context manifest exact
[ ] bootstrap present in prepare/probe context
[ ] exact base-image preflight
[ ] exact linux/amd64 expected ID
[ ] RepoDigests non-authoritative
[ ] sanitized directory context
[ ] real repo not Docker context
[ ] Docker buildx command exact
[ ] install-only build network
[ ] no Playwright browser install
[ ] workspace build order exact
[ ] validation route private/gated
[ ] readiness exact
[ ] Prepared Runtime V1 exact
[ ] image labels exact
[ ] runtime root 0:0 exact
[ ] /tmp/home exact
[ ] runtime network none
[ ] runtime read-only
[ ] direct Node Next CLI
[ ] base ENV exact
[ ] browser executable source exact
[ ] request interception exact
[ ] existing Canvas chain used
[ ] private Browser Bridge V1 implemented
[ ] same-realm PNG roundtrip foundation
[ ] comparison-aware render bridge implemented
[ ] generic resource foundation implemented
[ ] finalizer ownership exact
[ ] async/quiescence tracker exact
[ ] mandatory prepare command implemented
[ ] stdout-only profile-probe implemented
[ ] profile-probe failure ownership exact
[ ] CID ownership exact
[ ] cleanup timing exact
[ ] no Task 3 canonical resources/profiles/fixtures
[ ] no Task 4 goldens/writers/orchestration
[ ] no production render scope
[ ] focused tests pass
[ ] repository gates pass
[ ] dependency/lockfile audit clean
[ ] docs/status synchronized only after success
```

If any implementation-significant ambiguity is discovered:

```text
STOP
do not guess
report the exact blocker
do not mark Task 2 complete
```

---

# 63. Completion Report

Report EXACTLY:

## Files Changed

Group by:

```text
Dependencies
Image-validation host tooling
Docker/runtime
Web validation route
Browser Bridge / capture foundation
Tests
Documentation/status
```

## Canonical Contract Verification

Confirm no implementation-significant decision was invented.

## Dependency Change

Report exact:

```text
playwright@1.63.0
```

and lockfile impact.

## Environment Bootstrap

Report frozen values and computed canonical hash.

## Source / Build Context

Report:

```text
source-files count
repositorySourceIdentitySha256
buildContextSha256 for prepare
buildContextSha256 for profile-probe
context file/directory exact-set tests
```

## Base Image Preflight

Report:

```text
index reference
expected linux/amd64 image ID
actual observed ID if Docker available
Os
Architecture
```

## Docker Build / Derived Image

Report exact command semantics, image ID and label verification.

If Docker unavailable, say exactly:

```text
NOT EXECUTED — Docker/buildx unavailable on this host.
```

## Runtime Isolation

Report:

```text
root UID/GID
network mode
read-only rootfs
tmpfs
shm
no forbidden mounts
```

## Web Validation Route

Report gate/readiness behavior.

## Browser Bridge

Report implemented operations and same-realm PNG mechanics.

## Canvas / Resource Foundation

Confirm exact existing public factories/session/controller are used.

## Quiescence / Lifecycle

Report late-operation/finalizer tests.

## Prepare Command

Report result.

## Profile Probe

Report stdout behavior and sample schema fields without dumping machine-specific
absolute paths.

## Tests

Report new Task-2 test files/counts and pass totals.

## Repository Gates

Report:

```text
format
lint
typecheck
test
build
visual regression
secrets
dependency audit
git diff --check
```

## Scope Audit

State explicitly:

```text
No final profiles, canonical resources, exact-six fixture registry, goldens,
golden manifests, validate/update/inspect host orchestration, production render
pipeline, database or migration work was implemented.
```

## Phase Status

If and only if all acceptance criteria pass:

```text
Phase 5 — Implementation in progress
Task 2 — COMPLETE
Task 3 — NOT STARTED
Implementation review required before Task 3.
```

If any required criterion fails:

```text
Task 2 — INCOMPLETE
Do not start Task 3.
```

## Known Issues

List real remaining issues only.

## Final Decision

Successful:

**Phase 5 Task 2 — Immutable Validation Image & Browser Capture Foundation implemented. Review this completion report before starting Task 3.**

Unsuccessful:

**Phase 5 Task 2 remains incomplete. Do not start Task 3.**
