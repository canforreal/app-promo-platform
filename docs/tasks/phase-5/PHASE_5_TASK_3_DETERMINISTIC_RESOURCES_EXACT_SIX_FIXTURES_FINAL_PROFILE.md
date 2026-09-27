# Codex Task — Phase 5 Task 3
## Deterministic Resources, Exact-Six Fixtures & Final Environment Profile

Phase 5 Task 2 is now:

```text
COMPLETE AND LIVE-CERTIFIED
```

Verified repository baseline:

```text
commit: f847a82
branch: main
working tree: clean
```

Phase 5 remains:

```text
IMPLEMENTATION IN PROGRESS
```

Task 3 is the ONLY implementation scope of this task.

Do NOT start Task 4, Task 5, Template Studio, or Production Render Infrastructure.

---

# 1. Goal

Implement the final deterministic validation inputs owned by Phase 5 Task 3:

```text
resource manifest + canonical resources
exact-six fixture registry + exact-six fixture template/runtime files
resourceManifestSha256
fixtureRegistrySha256
verified Task-2 profile-probe attestation consumption
final test/image-output-validation/profiles.json
normal launcher Stage-A profile/bootstrap validation against final registry
```

Task 3 must establish a fully deterministic, source-controlled validation input
catalog for Task 4.

Task 3 MUST NOT create committed goldens or implement final
validate/update/inspect orchestration.

---

# 2. Mandatory preflight — read before editing

Read and obey the CURRENT ACTIVE NORMATIVE sections of:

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

docs/tasks/phase-5/PHASE_5_TASK_2_IMMUTABLE_VALIDATION_IMAGE_BROWSER_CAPTURE_FOUNDATION.md
docs/tasks/phase-5/PHASE_5_TASK_2_BASE_IMAGE_PREFLIGHT_COMPATIBILITY_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_2_EARLY_FAILURE_RUN_ROOT_CLEANUP_FIX.md
docs/tasks/phase-5/PHASE_5_TASK_2_LIVE_CERTIFICATION_CLOSURE.md
```

Historical remediation appendices may explain origin, but they are NOT allowed to
override the current ACTIVE NORMATIVE V1 contract.

Before implementation, inspect the actual current public contracts for:

```text
TemplateV1
parseTemplateV1()
validateTemplateV1()

Template Engine runtime input contract
compile/resolve public entry points actually used by Browser Live Preview

Scene Graph V1.1

createBrowserPreviewResourceSessionV1
createBrowserLivePreviewControllerV1

BrowserPreviewReadyImageHandleV1
authorized_image
local_font
trusted_device

PreparedImageV1
PreparedDeviceAssetV1
PreparedDeviceScreenGeometryV1

current font-selection mechanism
current aspect-variant mechanism
current animation mechanism
current transition mechanism
```

Do NOT invent schema fields, runtime fields, resource-provider APIs, or a
parallel renderer/controller.

---

# 3. HARD STOP rule for contradictions

Task 3 is allowed to implement only already-frozen semantics.

If CURRENT source/public contracts do not support a frozen Task-3 requirement,
or if ACTIVE canonical documents disagree on an implementation-significant
detail, STOP before implementation.

Examples:

```text
current TemplateV1 cannot represent required deterministic fixture
runtime optional-field representation differs across ACTIVE docs
current device geometry fields differ from ACTIVE canonical geometry
current font selection cannot bind font-phase5-v1
profile fingerprint field list is contradictory
resource manifest schema differs between ACTIVE architecture and plan
fixture registry schema differs between ACTIVE architecture and plan
```

On such a finding:

```text
do not choose a preferred interpretation
do not add compatibility aliases
do not create a new public API
do not modify lower-layer architecture silently
report exact files/lines/contracts
Task 3 remains NOT STARTED / INCOMPLETE
```

---

# 4. Frozen Task 2 environment — do not change

Task 3 MUST consume the existing live-certified environment.

Do NOT change:

```text
playwrightVersion = "1.63.0"

linuxContainerImage.repository =
"mcr.microsoft.com/playwright"

linuxContainerImage.tag =
"v1.63.0-noble"

linuxContainerImage.digest =
"sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"

targetPlatform =
"linux/amd64"

rasterContractId =
"pw-1.63.0-noble-amd64-v1"

locale = "en-US"
timezone = "UTC"
deviceScaleFactor = 1
```

Do NOT change Task 2's:

```text
environment-bootstrap.json
Dockerfile model
Playwright dependency version
base-image preflight model
runtime UID/GID model
network-none model
browser/server lifecycle model
cleanup state machine
Browser Bridge wire contract
```

except if a genuine Task-3 integration bug requires a minimal extension already
authorized by ACTIVE docs.

Any such Task-2 file modification must be explicitly justified in the report.

---

# 5. Live-certified environment attestation to consume

The approved user-host Task-2 profile probe returned:

```json
{
  "arch": "x64",
  "chromiumExecutableSha256": "8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e",
  "chromiumVersion": "153.0.8010.12",
  "deviceScaleFactor": 1,
  "environmentBootstrapSha256": "62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4",
  "linuxContainerImage": {
    "digest": "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
    "repository": "mcr.microsoft.com/playwright",
    "tag": "v1.63.0-noble"
  },
  "locale": "en-US",
  "nodeVersion": "v24.20.0",
  "osIdentity": "sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef",
  "platform": "linux",
  "playwrightVersion": "1.63.0",
  "rasterContractId": "pw-1.63.0-noble-amd64-v1",
  "timezone": "UTC",
  "version": 1
}
```

Task 3 MUST NOT invent or substitute environment values.

Before committing `profiles.json`, re-run the exact probe in the approved
user-host Docker environment if available:

```text
pnpm image:validate:profile-probe -- --json
```

If Codex sandbox cannot access Docker:

```text
do not downgrade the prior live-certified evidence
do not fabricate a new attestation
mark user-host re-probe as required only if Task 3 changes an input that could
affect environment attestation
```

The Task-2 attestation does NOT yet contain:

```text
resourceManifestSha256
fixtureRegistrySha256
```

Task 3 owns binding those into the final profile.

---

# 6. Resource manifest root

Create:

```text
test/image-output-validation/resources/manifest.json
```

Use the exact ACTIVE V1 Resource Manifest schema.

At minimum the current canonical model requires:

```text
version = 1

resources:
  exact deterministic entries required by the six V1 fixtures
```

The render resource set must contain exactly:

```text
font-phase5-v1
image-phase5-v1
device-phase5-v1
```

plus only their explicitly referenced license files.

No unused render resource entry.

No video resource.

No network resource.

No URL resource.

No system font dependency.

---

# 7. Resource manifest common integrity

For every resource entry enforce current canonical fields/rules, including:

```text
resourceId
kind
relativePath
sha256
byteLength
mimeType
provenance
licenseId
licenseFile
```

Use:

```text
SHA-256 of raw resource bytes
lowercase 64-hex
```

Entries MUST be sorted by:

```text
resourceId ascending using the canonical Unicode code-unit comparator
```

Reject:

```text
duplicate resourceId
duplicate normalized relativePath
unsafe path
absolute path
parent traversal
symlink/reparse redirection
unknown manifest keys
unsorted manifest
wrong byteLength
wrong SHA
wrong MIME
```

Use the exact safe identifier and relative-path grammar already frozen in the
ACTIVE architecture.

Do not introduce a new path grammar.

---

# 8. Deterministic font resource

Resource:

```text
font-phase5-v1
```

MUST be:

```text
kind = font
mimeType = font/woff2
```

Use a checked-in redistributable WOFF2 whose provenance/license permits
repository inclusion.

Required frozen descriptor:

```text
family  = "AppPromoPhase5ValidationV1"
style   = "normal"
weight  = "400"
stretch = "normal"
```

Frozen text:

```text
Phase5 AaZz 0123456789
```

Derive the UNIQUE Unicode scalar inventory from this exact string.

`requiredCodePoints`:

```text
unique
numeric Unicode scalar ascending
uppercase U+XXXX..U+XXXXXX form
```

Canonical bytes for its SHA:

```text
UTF-8(
  requiredCodePoints.join("\n")
  + "\n"
)
```

Final LF required.

Then:

```text
requiredCodePointsSha256 =
SHA-256(canonical bytes)
```

Coverage proof:

```text
"reviewed-cmap:"
+ fontResourceSha256
+ ":"
+ requiredCodePointsSha256
```

Task 3 must produce the coverage proof through a trustworthy one-time or
repository-owned inspection method using already-approved tooling.

Do NOT claim `FontFace.load()` proves glyph coverage.

If trustworthy cmap coverage cannot be demonstrated without adding an
unreviewed dependency:

```text
STOP
Task 3 incomplete
documentation/tooling decision required
```

Do NOT add a font parser dependency silently.

---

# 9. Font runtime rejection of fallback

The Browser-side deterministic resource setup must use the already-frozen
resource path:

```text
verified WOFF2 bytes
→ FontFace with exact descriptors
→ await face.load()
→ document.fonts.add(face)
→ await document.fonts.ready
```

Then exactly:

```ts
document.fonts.check(
  'normal 400 16px "AppPromoPhase5ValidationV1"',
  "Phase5 AaZz 0123456789"
)
```

must return:

```text
true
```

No fallback family appended.

No system-font substitution.

Then bind through the actual existing Browser Preview resource/session contract.

Respect the current finalizer ownership model.

Do not double-delete a FontFace or double-finalize a transferred resource.

---

# 10. Deterministic image resource

Resource:

```text
image-phase5-v1
```

MUST be a checked-in deterministic PNG.

Requirements:

```text
kind = image
mimeType = image/png
fixed intrinsic width/height exactly as ACTIVE Resource Manifest V1 requires
raw SHA-256 pinned
byteLength pinned
provenance/license pinned
no metadata dependence on host clock
no network
```

Generate/create the PNG deterministically using repository-owned tooling or
commit fixed reviewed bytes.

Do not use random values, timestamps, locale-dependent text, or system fonts.

Before browser mapping:

```text
verified PNG bytes
→ Blob(type="image/png")
→ exact same-realm decode primitive required by current public contract
→ intrinsic size exact verification
→ PreparedImageV1
```

Use existing Browser Bridge/Resource Session contracts.

---

# 11. Deterministic device resource

Resource:

```text
device-phase5-v1
```

MUST be a checked-in deterministic PNG frame.

Requirements:

```text
kind = device
mimeType = image/png
raw SHA-256 pinned
byteLength pinned
provenance/license pinned
fixed intrinsic width/height
```

Construct the exact current:

```text
PreparedDeviceAssetV1
```

using:

```text
prepared frame image
+
the exact already-frozen PreparedDeviceScreenGeometryV1 values
+
the current required public fields
```

DO NOT invent screen geometry.

DO NOT rename or normalize public geometry fields.

Read the exact ACTIVE canonical geometry and exact current public type first.

If they differ:

```text
STOP
report contradiction
```

For `media-device`, deterministic screen content is:

```text
image-phase5-v1
```

No video.

No audio.

---

# 12. Resource registration order

Within a fixture, prepare only required resources plus device dependencies.

Deterministic order:

```text
1. fonts by resourceId ascending
2. images by resourceId ascending
3. devices by resourceId ascending
```

No opportunistic global resource catalog preparation.

Use current mapping methods and error contracts.

Failures during verified-byte preparation/mapping must use the already-frozen
failure taxonomy.

Do not invent new error codes.

---

# 13. Resource finalization / quiescence

Preserve Task 2 Browser Bridge async tracking and the ACTIVE resource lifetime
contract.

Required principles:

```text
before successful mapping transfer:
  Phase 5 owns the prepared resource

after successful transfer:
  resource/session ownership follows existing public contract

on pre-controller failure:
  finalize only Phase-5-owned resources

after controller/session disposal:
  wait for required finalizer acknowledgements / quiescence

no double finalization
no early ImageBitmap.close()
no closing a resource still borrowed by resource session
```

Do not weaken:

```text
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15000
```

or the existing cleanup precedence.

---

# 14. Fixture registry

Create exactly:

```text
test/image-output-validation/fixtures/registry.json
```

Use exact ACTIVE V1 fixture registry schema.

Each entry must include all currently frozen fields, including at least:

```text
fixtureId
fixtureClass
templatePath
runtimePath
templateSha256
runtimeSha256
expectedWidth
expectedHeight
timesMs
resourceIds
```

No unknown keys.

Registry entries sorted by:

```text
fixtureId ascending
```

`resourceIds` sorted ascending.

`timesMs` numeric ascending, unique.

Raw template/runtime hashes are lowercase SHA-256.

---

# 15. EXACT six fixtures — no seventh

Create exactly these six canonical fixture IDs:

| fixtureId | fixtureClass | logical size | timesMs | resourceIds |
|---|---|---:|---|---|
| `static-core` | `static-core` | 64×64 | `[0]` | `[]` |
| `text-font` | `text-font` | 320×80 | `[0]` | `["font-phase5-v1"]` |
| `media-device` | `media-device` | 256×256 | `[0]` | `["device-phase5-v1","image-phase5-v1"]` |
| `group-responsive` | `group-responsive` | 256×256 | `[0]` | `[]` |
| `animated` | `animated` | 128×128 | `[0,500,1000]` | `[]` |
| `transition` | `transition` | 128×128 | `[500]` | `[]` |

No optional seventh fixture.

Do not rename any ID.

Changing this matrix is documentation-review scope and is forbidden in this
task.

---

# 16. Exact fixture files

For every fixture commit exactly:

```text
test/image-output-validation/fixtures/<fixtureId>.template.json
test/image-output-validation/fixtures/<fixtureId>.runtime.json
```

Registry paths must point exactly to those files.

No executable fixture module.

No generated-at-runtime template.

No fixture obtained from remote storage.

Each template must parse/validate through the CURRENT Template Schema.

Each runtime JSON must conform to the CURRENT public Template Engine runtime
input contract.

Do not encode fields that do not exist.

For optional runtime fields, use exactly the omission/null representation frozen
in ACTIVE canonical docs/current public contract.

---

# 17. `static-core`

Exact:

```text
64 × 64
timeMs = 0
resources = []
```

Owns the alpha-sentinel geometry.

It MUST produce constant-color axis-aligned regions such that these pixel
coordinates are strictly inside non-antialiased areas:

```text
transparent
x=4
y=4
RGBA=[0,0,0,0]

partial alpha
x=12
y=4
RGBA=[255,0,0,128]

opaque
x=20
y=4
RGBA=[0,255,0,255]
```

No text/media/effect may overlap the sentinel coordinates.

Do not derive these expected values from a golden.

Task 3 tests must verify fixture semantic geometry and rendered pre-encode /
decoded-actual sentinel capability through the existing Browser Bridge
foundation where Task-3 scope permits.

No golden file is committed.

---

# 18. `text-font`

Exact:

```text
320 × 80
timeMs = 0
resourceIds = ["font-phase5-v1"]
text = "Phase5 AaZz 0123456789"
```

The template/runtime must select exactly:

```text
AppPromoPhase5ValidationV1
weight 400
style normal if exposed by current schema
stretch normal if exposed by current schema
```

If style/stretch are not exposed:

```text
do not invent fields
use the canonical browser/FontFace normal defaults
```

The resource must resolve through the current public dependency/font-selection
mechanism.

No system fallback.

---

# 19. `media-device`

Exact:

```text
256 × 256
timeMs = 0
resourceIds =
["device-phase5-v1","image-phase5-v1"]
```

Must exercise:

```text
device frame mapping
deterministic image mapping
deterministic image as device screen content
```

No video decode.

No audio.

Use exact current Device layer and resource contracts.

---

# 20. `group-responsive`

Exact:

```text
256 × 256
timeMs = 0
resources = []
aspect variant ID = "square"
```

The template must contain a deterministic group/responsive case through the
CURRENT Template Schema variant contract.

Runtime JSON must explicitly select:

```text
square
```

through the current public runtime field.

Do not invent a variant override API.

---

# 21. `animated`

Exact:

```text
128 × 128
compiled total duration = 1000 ms
capture times = [0,500,1000]
resources = []
```

Must use a deterministic NON-TEXT geometric animation using already-supported
animation properties.

Requirements:

```text
0 valid
500 valid
1000 exact endpoint valid
```

No:

```text
requestAnimationFrame
Date.now
performance.now
wall clock
randomness
```

Render state must depend only on the resolved timeline time.

---

# 22. `transition`

Exact:

```text
128 × 128
timeMs = 500
resources = []
exactly two scenes
```

Use one deterministic already-supported transition.

`500 ms` MUST lie inside the transition interval, not merely on an unrelated
static scene interval.

Record in tests/report the exact:

```text
scene 1 duration
scene 2 duration
transition type
transition duration
transition interval
```

using the actual current Scene Engine transition contract.

No wall clock.

---

# 23. Fixture integrity preflight

Before browser launch for any future normal validation command, the Task-3
foundation must make it possible to verify:

```text
registry schema
exact six fixture IDs
template/runtime paths safe
files regular and non-redirected
templateSha256 exact
runtimeSha256 exact
TemplateV1 parse/validation succeeds
runtime input validation succeeds
required resource IDs exist exactly once
resource IDs match fixture requirements
no unused render resource
```

Use existing failure taxonomy/stages from ACTIVE docs.

Do not invent a new fixture-integrity error code if the canonical contract maps
fixture integrity through `resource_integrity_failure`.

---

# 24. Canonical hashes

Compute:

```text
resourceManifestSha256
fixtureRegistrySha256
```

using the exact canonical parsed-data compact-JSON hashing algorithm already
frozen in ACTIVE V1.

Do NOT hash:

```text
host filesystem metadata
mtime
Windows line-ending transformations
directory enumeration order
pretty-printed JSON bytes
```

unless ACTIVE V1 explicitly says the raw file bytes are the hash input for that
specific hash.

Resource binary/template/runtime SHA fields themselves remain raw-file hashes.

Add tests with independently recomputed expected values.

---

# 25. Final profile registry

Create:

```text
test/image-output-validation/profiles.json
```

Use exact CURRENT ACTIVE V1 schema.

There is exactly ONE authoritative Phase-5 V1 raster profile.

Final profile identity must be constructed from the verified environment
attestation plus:

```text
resourceManifestSha256
fixtureRegistrySha256
```

Environment identity inputs include the already-frozen/current fields:

```text
platform
arch
osIdentity
linuxContainerImage
playwrightVersion
chromiumExecutableSha256
chromiumVersion
nodeVersion
locale
timezone
deviceScaleFactor
rasterContractId
resourceManifestSha256
fixtureRegistrySha256
```

Do not add a Windows raster profile.

Do not create a native-host fallback profile.

Do not include historical fields that ACTIVE V1 removed.

---

# 26. Profile fingerprint / profileId

Use ONLY the exact ACTIVE canonical algorithm.

Expected structural rule remains:

```text
canonical profile identity data
→ canonical compact JSON
→ SHA-256 lowercase
→ profileFingerprintSha256
→ active profileId using canonical Linux x64 naming rule
```

Do not hand-type the fingerprint.

Do not hand-type `profileId` independently of the recomputed fingerprint.

Tests must recompute both from committed parsed data.

If the ACTIVE docs' final profile schema/fingerprint algorithm differs from an
older remediation document:

```text
ACTIVE NORMATIVE V1 wins
```

If ACTIVE documents themselves disagree:

```text
STOP
```

---

# 27. Profile/bootstrap agreement

Extend the Task-2 normal-command bootstrap path only as already authorized by
ACTIVE V1 so that future:

```text
validate
update
inspect
```

can verify before browser work:

```text
profiles.json schema
activeProfileId exact
active profile exists exactly once
environment bootstrap agreement
OCI repository/digest exact
Playwright version exact
rasterContractId exact
locale/timezone/DPR exact
resourceManifestSha256 exact
fixtureRegistrySha256 exact
osIdentity exact where applicable
Node/Chromium/executable identity exact according to Stage A/B ownership
```

Do NOT implement final Task-4 commands themselves.

Task 3 may implement only the profile/resource/fixture bootstrap and
verification helpers needed by its ownership.

---

# 28. Probe consumption

Task 3 must consume probe output as:

```text
ephemeral reviewed evidence
```

not as an automatically trusted repository write.

Do NOT make `profile-probe` mutate:

```text
profiles.json
resource manifest
fixture registry
goldens
```

If Task 3 adds an implementation helper to construct reviewed profile JSON from
supplied verified attestation, it must:

```text
accept only exact schema
reject unknown keys
recompute environmentBootstrapSha256 agreement
recompute resource/fixture hashes
recompute profile fingerprint/profileId
produce deterministic bytes
```

Do not accept arbitrary caller environment values.

---

# 29. Task 3 resource/fixture execution test

Add a focused Task-3 execution test through the existing Browser Bridge /
controller foundation proving at minimum:

```text
all six fixtures load through real current contracts
all requested times are accepted
resource preparation/mapping succeeds where required
font exact check succeeds
static alpha sentinel expected values are observable
media-device uses image + device resources
group-responsive selects square
animated accepts exact endpoint 1000
transition renders at 500 inside transition interval
no network resource fetch is needed
cleanup/quiescence succeeds
```

This test must NOT require committed golden PNGs.

It may compare semantic invariants / dimensions / receipts / sentinel data /
deterministic repeated-capture equality as allowed by current Task-3 canonical
scope.

Do not implement Task-4 golden oracle/writer.

---

# 30. Determinism tests

At minimum prove:

```text
resource manifest parser rejects unknown keys
resource ordering enforced
resource duplicate IDs rejected
resource raw SHA/byteLength mismatch rejected

font requiredCodePoints exact and sorted
requiredCodePointsSha256 exact
coverageProof exact

fixture registry exact six
seventh fixture rejected
missing fixture rejected
fixture ordering enforced
times sorted/unique
resourceIds sorted/unique
template/runtime SHA mismatch rejected

resourceManifestSha256 reproducible
fixtureRegistrySha256 reproducible

profile fingerprint reproducible
profileId reproducible
profile/resource/fixture hash binding exact

same fixture + same time + same resources
→ deterministic semantic/capture result under pinned profile foundation
```

Do not use snapshot baselines in place of explicit contract assertions.

---

# 31. Security

Task 3 production/private validation tooling MUST NOT introduce:

```text
eval
Function
dynamic code execution from fixture JSON
remote URLs
network downloads
caller-controlled absolute paths
parent traversal
glob-based resource discovery
system font fallback
unbounded recursive directory trust
random filenames derived from fixture input
```

Use existing safe path/final-leaf/reparse protections.

Resource/template/runtime files are registry-owned exact paths.

---

# 32. Dependency policy

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

Do not add:

```text
font parser package
image manipulation package
sharp
canvas
@playwright/test
puppeteer
```

If an already-installed/repository-owned tool cannot establish required font
coverage:

```text
STOP
```

Do not silently add a dependency.

---

# 33. Expected Task-3 file areas

Expected new/changed areas may include:

```text
test/image-output-validation/resources/**
test/image-output-validation/fixtures/**
test/image-output-validation/profiles.json

scripts/image-validation/**
scripts/image-validation/test/**

docs/plans/CURRENT_STATE.md
docs/index.md
```

Only change ACTIVE architecture/Phase-5 plan documentation if implementation
uncovers a genuine already-frozen fact that merely needs status synchronization.

Do NOT casually edit architecture semantics.

---

# 34. No Task-4 ownership

Task 3 MUST NOT create or implement:

```text
test/image-output-validation/goldens/**
Golden Manifest
committed golden PNGs
image:validate final command
image:validate:update final command
image:validate:inspect final command
Update Transfer V1
Inspect Result V3
.actual.png
.expected.png
.diff.png
diagnostic JSON writer
host golden safe writer
golden transaction / rollback
.artifacts write path
Task-4 .gitignore change
```

Task 3 may use already-existing internal capture capability only to prove its
resources/fixtures are executable.

No committed oracle bytes.

---

# 35. No Phase-5 later scope

Do NOT implement:

```text
Task 5 CI hardening
production export/render pipeline
FFmpeg production pipeline
Template Studio
billing
auth
database
migrations
queue/worker
mobile client
3D
```

---

# 36. Source allowlist / sanitized context

Task 3 adds source-controlled validation inputs.

Update the Task-2 source/context manifest machinery ONLY as required by the
ACTIVE command-context matrix.

Be precise:

```text
prepare/profile-probe:
  still do not consume final profiles/resources/fixtures as validation input
  unless ACTIVE V1 explicitly places them in their command context

normal future validate/update/inspect contexts:
  profiles + resources + fixtures are exact inputs
```

Do not accidentally make resource binaries part of unrestricted repository
source projection if ACTIVE V1 requires them through validation input.

Preserve:

```text
real repository never used directly as Docker build context
sanitized context exact-set rules
no extra directories/files
```

---

# 37. Current Task-2 regression baseline

Do not regress:

```text
pnpm image:validate:prepare
pnpm image:validate:profile-probe -- --json
```

User-host live profile must remain compatible with:

```text
platform linux
arch x64
Playwright 1.63.0
Chromium 153.0.8010.12
Chromium executable SHA
8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e
Node v24.20.0
locale en-US
timezone UTC
DPR 1
raster pw-1.63.0-noble-amd64-v1
osIdentity
sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef
```

If Task 3 unexpectedly changes the environment attestation:

```text
STOP
do not silently update profiles.json to bless the change
report exact reason
```

---

# 38. Required focused tests

Create/update focused tests covering at minimum:

```text
Resource Manifest V1 schema/integrity/hash
safe resource paths
font metadata / glyph inventory / coverage proof
device/image metadata
resource ordering and uniqueness

Fixture Registry V1 schema/integrity/hash
exact-six fixture matrix
template/runtime raw SHA binding
fixture path exactness
fixture semantic validation

Profile Registry V1
attestation schema consumption
environment bootstrap agreement
resource/fixture hash binding
profile fingerprint/profileId derivation
unknown/malformed profile rejection

Browser/resource execution:
font
image
device
alpha sentinel
group variant
animation endpoint
transition midpoint
quiescence
```

Report exact file/test counts.

---

# 39. Repository gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm security:secrets
```

Run repository dependency audit.

Run canonical Scene Renderer visual regression.

Run all Task-2 focused tests.

Run all Task-3 focused tests.

Run:

```text
git diff --check
```

No skipped failures.

---

# 40. Live gate

After static/repository gates pass, Task 3 requires real user-host Docker
validation.

At minimum run on the approved Windows PowerShell + Docker Desktop host:

```text
pnpm image:validate:prepare
pnpm image:validate:profile-probe -- --json
```

Then run the Task-3-owned resource/fixture/profile smoke command/test if the
ACTIVE plan defines one.

If no public Task-3 smoke script is frozen:

```text
do not invent a public command
run the exact focused integration test through the repository test runner
```

Confirm after live execution:

```text
no app-promo-image-validation container remains
no run-unique validation image tag remains
no new host run root remains
```

Codex sandbox inability to access Docker is not authoritative for the user-host
live gate.

---

# 41. Documentation/status update

Only after ALL non-live Task-3 gates pass, update status to reflect:

```text
Phase 5 Task 2 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Task 4 — NOT STARTED
```

Only after required user-host Task-3 live validation also passes may status be:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Phase 5 Task 4 — NOT STARTED
```

Do NOT mark Phase 5 complete.

If Codex cannot run the user-host live gate, leave Task 3 pending live
certification and say so.

---

# 42. docs/index.md

Update only according to repository convention.

Ensure Task-3 task/status is discoverable if task files are indexed.

Do not duplicate entries.

`docs/index.md` and `CURRENT_STATE.md` must agree.

---

# 43. Pre-submission self-audit

Before reporting completion verify:

```text
[ ] baseline f847a82 was clean before Task 3
[ ] Task 2 remains complete/live-certified
[ ] ACTIVE normative docs used, historical contradictions ignored
[ ] no implementation-significant ambiguity silently resolved
[ ] exactly three render resources
[ ] exactly six fixtures
[ ] no seventh fixture
[ ] no video
[ ] exact font family/text/descriptors
[ ] glyph inventory + hash + coverage proof exact
[ ] static-core sentinel geometry exact
[ ] media-device exact resource mapping
[ ] square aspect variant exact
[ ] animated duration/times exact
[ ] transition has exactly two scenes and 500 ms is inside transition
[ ] resource manifest raw file integrity exact
[ ] fixture raw file integrity exact
[ ] resourceManifestSha256 deterministic
[ ] fixtureRegistrySha256 deterministic
[ ] final profile built from verified Task-2 attestation + both hashes
[ ] profileId/fingerprint recomputed, not hand-written independently
[ ] one authoritative Linux profile only
[ ] no Windows raster profile
[ ] no golden PNG/manifests
[ ] no Task-4 writer/orchestration
[ ] no new dependency unless task stopped for review
[ ] package.json/lockfile unchanged
[ ] Task-2 prepare/probe regressions green
[ ] Scene Renderer visual regression green
[ ] repository gates green
[ ] CURRENT_STATE/docs.index consistent
[ ] Task 4 remains NOT STARTED
```

---

# 44. Completion gate

Task 3 implementation is complete only if:

```text
[ ] preflight found no blocker
[ ] resource manifest created
[ ] exactly three render resources created and integrity-bound
[ ] font coverage proof trustworthy
[ ] fixture registry created
[ ] exact six template/runtime pairs created
[ ] all fixture JSON passes real current schema/runtime contracts
[ ] all required hashes exact
[ ] final profiles.json created
[ ] profile binds environment + resources + fixtures
[ ] Stage-A profile/bootstrap checks implemented as Task-3-owned
[ ] focused resource/fixture/profile tests pass
[ ] Task-2 regressions pass
[ ] repository gates pass
[ ] no Task-4 output created
```

Live-certified Task 3 additionally requires:

```text
[ ] user-host Docker prepare passes
[ ] user-host profile-probe passes unchanged
[ ] Task-3 fixture/resource/profile live smoke passes
[ ] cleanup external verification passes
```

---

# 45. Completion Report

Report exactly these sections:

## Files Changed

List all production/private tooling, test-data, resource, fixture, profile, test,
and documentation files changed.

## Preflight Audit

Confirm:

```text
baseline commit
working-tree cleanliness
ACTIVE canonical sources reviewed
public contracts inspected
no blocking contradiction found
```

If contradiction found, stop report here with exact details.

## Resource Manifest

Report:

```text
manifest path
resource count
resource IDs
per-resource kind/path/byteLength/SHA
license/provenance
resourceManifestSha256
```

Do not paste binary contents.

## Font Coverage

Report:

```text
family/descriptors
exact fixture text
requiredCodePoints
requiredCodePointsSha256
font SHA
coverageProof
inspection method
runtime document.fonts.check result
```

## Fixture Registry

Report:

```text
registry path
fixtureRegistrySha256
exact six entries
template/runtime SHA values
```

## Fixture Semantics

For each of six fixtures report exact:

```text
size
times
resources
schema/runtime behavior
```

Additionally:

```text
static sentinel values
group-responsive square selection
animated compiled 1000-ms duration
transition scene durations/type/duration/interval
```

## Final Profile

Report:

```text
activeProfileId
profileFingerprintSha256
environmentBootstrapSha256
resourceManifestSha256
fixtureRegistrySha256
all final identity fields
```

Explain that values came from verified Task-2 attestation + deterministic
Task-3 hashes.

## Browser / Resource Integration

Report font/image/device mapping and quiescence results.

## Focused Tests

Report exact test-file and test counts.

## Task 2 Regression

Report prepare/probe/static tests status.

## Repository Gates

Report:

```text
format
lint
typecheck
test
build
Scene Renderer visual regression
secret scan
dependency audit
git diff --check
```

## Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
no new dependency
```

## Live Validation

Use one:

```text
PASS — user-host Docker validation completed
```

or:

```text
LIVE USER-HOST VALIDATION REQUIRED
```

Never claim sandbox Docker failure invalidates already-verified user-host Task-2
environment.

## Scope Audit

Confirm no:

```text
goldens
Golden Manifest
Task-4 validate/update/inspect
writer/rollback
Task 5
Template Studio
production render
DB/migrations
```

## Documentation Status

Report CURRENT_STATE/docs.index final status.

## Task 3 Certification

If implementation gates pass but live host gate is pending:

```text
Phase 5 Task 3 — IMPLEMENTED, LIVE CERTIFICATION PENDING
Do not start Task 4.
```

If all required user-host live gates pass:

```text
Phase 5 Task 3 — COMPLETE AND LIVE-CERTIFIED
Task 4 — NOT STARTED
```

If anything fails:

```text
Phase 5 Task 3 — INCOMPLETE
Do not start Task 4.
```

## Final Decision

Use exactly one:

**Phase 5 Task 3 implementation is complete but live certification is pending. Do not start Task 4.**

or

**Phase 5 Task 3 is complete and live-certified. Review this report before starting Task 4.**

or

**Phase 5 Task 3 is incomplete. Do not start Task 4.**
