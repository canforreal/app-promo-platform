# Codex Task — Phase 5 Documentation Remediation Round 2
## Resolve Re-Review Findings H1–H5 and M1–M4

The independent Phase 5 documentation review was re-run from the beginning after
Round 1.

Fresh review result:

```text
Blocker: 0
High:    5
Medium:  4
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL nine fresh findings together.

This is DOCUMENTATION ONLY.

Do NOT implement Phase 5 runtime/test harness code.

Do NOT add Playwright.

Do NOT add fixtures, resources, profiles, manifests, goldens, scripts or CI
changes.

Do NOT modify `.gitignore`.

Do NOT modify production source, tests, package manifests, lockfile, database or
migrations.

After this remediation, re-run the SAME independent review from the beginning:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

Implementation may start only if the independent review returns:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 1. Required Reading Order

Read exactly:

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
12. current root/workspace manifests only to verify existing tools
13. current CI workflow files only to verify current state
14. `.gitignore`

Do not load unrelated future implementation areas.

---

# 2. Incoming Fresh Review Findings

Resolve exactly:

```text
H1 — runtime environment fingerprint verification incomplete
H2 — filesystem final leaf + repository-root bootstrap incomplete
H3 — literal read-only validate conflicts with Next/Chromium ephemeral writes
H4 — Task 3 creates goldens before canonical writer exists
H5 — fixed-port ownership/startup sequence is race-prone

M1 — top-level validation flow orders pre-encode RGBA incorrectly
M2 — golden manifest exact schema absent
M3 — failure taxonomy ambiguity: readiness timeout + PNG signature
M4 — glyph-level font fallback rejection incomplete
```

Do not mark the review clean in this remediation.

---

# H1 — RUNTIME ENVIRONMENT ATTESTATION + DISCRIMINATED PROFILES

# 3. Replace Optional Platform Fields With A Discriminated Union

The canonical profile registry must define two distinct profile shapes.

Conceptually:

```ts
interface ImageValidationProfileRegistryV1 {
  readonly version: 1;
  readonly profiles:
    readonly ImageValidationProfileV1[];
}

type ImageValidationProfileV1 =
  | ImageValidationLinuxProfileV1
  | ImageValidationWindowsProfileV1;
```

Common fields:

```ts
interface ImageValidationProfileCommonV1 {
  readonly profileId: string;
  readonly arch: "x64";

  readonly osIdentity: string;

  readonly playwrightVersion: string;
  readonly chromiumRevision: string;
  readonly chromiumVersion: string;
  readonly nodeVersion: string;

  readonly locale: "en-US";
  readonly timezone: "UTC";
  readonly deviceScaleFactor: 1;

  readonly resourceManifestSha256: string;
}
```

Linux:

```ts
interface ImageValidationLinuxProfileV1
  extends ImageValidationProfileCommonV1 {
  readonly platform: "linux";

  readonly linuxContainerImage:
    Readonly<{
      repository: string;
      tag: string;
      digest: `sha256:${string}`;
    }>;
}
```

Windows:

```ts
interface ImageValidationWindowsProfileV1
  extends ImageValidationProfileCommonV1 {
  readonly platform: "win32";

  readonly windowsIdentity:
    Readonly<{
      release: string;
      version: string;
      build: string;
    }>;
}
```

Rules:

```text
linux profile:
  linuxContainerImage REQUIRED
  windowsIdentity FORBIDDEN

win32 profile:
  windowsIdentity REQUIRED
  linuxContainerImage FORBIDDEN
```

Forbidden fields MUST be omitted.

They MUST NOT appear as:

```text
null
undefined serialized to another representation
empty object
```

---

# 4. Canonical JSON Field Presence

Profile fingerprinting uses the discriminated schema.

Canonical JSON serializes ONLY fields permitted by the selected profile
variant.

Therefore:

```text
omitted platform-forbidden field
≠
field:null
```

`null` is invalid for every required/forbidden platform identity field.

Unknown extra keys:

```text
profile_manifest_failure
```

Do not ignore them during fingerprint verification.

---

# 5. Linux `osIdentity`

Linux OS identity is derived exactly from immutable OCI identity.

Canonical OS-identity input object:

```json
{
  "arch": "x64",
  "digest": "sha256:<64 lowercase hex>",
  "platform": "linux",
  "repository": "<exact repository>"
}
```

Canonicalize with the existing Phase 5 sorted-key canonical JSON algorithm.

Then:

```text
osIdentity =
"sha256:" + SHA-256(canonical UTF-8 JSON)
```

The mutable human-readable container tag does NOT enter `osIdentity`.

The full profile fingerprint may still record the tag for diagnostics.

---

# 6. Windows Runtime Probe

Task 2 uses ONLY Node standard APIs for the canonical Windows identity probe:

```text
process.platform
process.arch
os.release()
os.version()
```

No PowerShell/CIM/WMI dependency is required for canonical identity.

Requirements:

```text
process.platform === "win32"
process.arch === "x64"
```

Freeze:

```text
release = os.release()
version = os.version()
```

Both must be:

```text
non-empty
finite-length sanitized strings
```

Build derivation:

```text
releaseParts = release.split(".")
build = releaseParts[2]
```

Requirements:

```text
releaseParts.length >= 3
build matches /^[0-9]+$/
```

Otherwise:

```text
unsupported_environment
```

---

# 7. Windows `osIdentity`

Canonical Windows OS-identity input object:

```json
{
  "arch": "x64",
  "build": "<derived build>",
  "platform": "win32",
  "release": "<os.release()>",
  "version": "<os.version()>"
}
```

Then:

```text
osIdentity =
"sha256:" + SHA-256(canonical UTF-8 JSON)
```

The committed `windowsIdentity` fields MUST equal the current probe exactly.

---

# 8. Linux Runtime Digest Cannot Be Self-Inferred

The browser harness inside a Linux container MUST NOT pretend it can infer the
registry digest from ordinary in-container OS APIs.

Canonical trust boundary:

```text
digest proof is supplied by the Phase 5-owned launcher/CI orchestration
that starts the container BY DIGEST.
```

Task 2 must implement one approved launcher handoff.

---

# 9. Linux Launcher Attestation

Freeze environment handoff names:

```text
APP_PROMO_IMAGE_VALIDATION_PROFILE_ID
APP_PROMO_IMAGE_VALIDATION_OCI_DIGEST
```

The launcher:

1. reads the committed Linux profile,
2. verifies the image reference is:
   ```text
   <repository>@sha256:<digest>
   ```
3. launches the container using that DIGEST reference, never tag-only,
4. injects the exact profile ID and digest into the container,
5. does not allow caller override of either value.

The in-container harness requires both handoff values.

Missing/mismatch:

```text
unsupported_environment
```

---

# 10. Linux Local Golden Update Launcher

Linux golden update MUST use a repository-owned launcher command/script that:

```text
reads profiles.json
selects one committed Linux profile
runs the OCI image by repository@digest
injects profileId + digest
mounts repository only in the documented local/test mode
runs the update workflow
```

The developer does NOT manually type an arbitrary digest/profile environment
override.

Exact script name may be frozen in Task 2 according to repository script naming,
but the launcher semantics above are canonical now.

---

# 11. Linux CI Attestation

CI workflow MUST refer to the exact committed:

```text
repository@sha256:digest
```

for the authoritative Linux validation environment.

CI also injects:

```text
APP_PROMO_IMAGE_VALIDATION_PROFILE_ID
APP_PROMO_IMAGE_VALIDATION_OCI_DIGEST
```

from committed configuration.

The harness verifies handoff/profile match.

Do not rely on:

```text
ubuntu-latest
ubuntu-24.04
container tag only
```

as the raster identity.

---

# 12. Handoff Threat Boundary

The launcher handoff is a local/test infrastructure assertion, not remote
attestation.

Phase 5 does NOT claim protection from a malicious administrator deliberately
spoofing the launcher environment.

It DOES prevent ordinary accidental profile mismatch.

Document this honestly.

---

# 13. Profile Fingerprint

Profile fingerprint canonical JSON includes:

```text
platform
arch
osIdentity
platform-specific identity object
playwrightVersion
chromiumRevision
chromiumVersion
nodeVersion
locale
timezone
deviceScaleFactor
resourceManifestSha256
```

Linux tag is included only if the schema keeps it as a recorded field; the
authoritative digest is mandatory.

Changing any fingerprint field changes `profileId`.

---

# H2 — TRUSTED REPOSITORY ROOT + BOOTSTRAP + FINAL LEAF VALIDATION

# 14. Repository Root Is NOT `process.cwd()`

The Node validation harness MUST NOT trust caller working directory as the
repository root.

Canonical discovery starts from the committed harness module's own location.

Conceptually:

```text
moduleFile =
  fileURLToPath(import.meta.url)
  or CommonJS-equivalent module filename

candidate =
  dirname(moduleFile)

walk parents upward
```

---

# 15. Repository Sentinel Tuple

The first ancestor containing ALL exact sentinel paths is the candidate repo
root:

```text
pnpm-workspace.yaml
package.json
AGENTS.md
docs/index.md
```

Each sentinel must exist as a regular file.

The candidate root itself must be a directory.

Then:

```text
canonicalRepoRoot = fs.realpath(candidate)
```

No environment variable or CLI option may override repo root in Phase 5 V1.

---

# 16. Sentinel Leaf Validation

For each repository sentinel:

```text
lstat
reject symbolic link
require regular file
realpath
require exact lexical-expected path under canonicalRepoRoot
```

Apply platform comparison rules from Round 1.

A redirected sentinel:

```text
filesystem_path_failure
```

---

# 17. Bootstrap Metadata Allowlist

Before profile/resource registries can authorize dynamic registry-owned files,
the harness may read ONLY these fixed bootstrap metadata paths:

```text
test/image-output-validation/profiles.json
test/image-output-validation/resources/manifest.json
```

Additionally the repository sentinel files from Section 15 may be read only for
root discovery/verification.

No other validation metadata path is bootstrap-allowed.

---

# 18. Bootstrap Paths Are Literals

Bootstrap metadata paths are hard-coded repository-relative literals in the
private Node harness.

They are NOT read from:

```text
CLI
environment variable
template
fixture
manifest
query string
```

---

# 19. Bootstrap File Validation

Before reading either bootstrap metadata file:

1. validate every existing parent component,
2. `lstat` final leaf,
3. reject symbolic link,
4. require final leaf is a regular file,
5. `realpath` final leaf,
6. require realpath EXACTLY equals canonical expected lexical path under
   `canonicalRepoRoot`.

Mismatch:

```text
filesystem_path_failure
```

---

# 20. Every Existing Final Leaf Must Be Validated

For EVERY existing Phase 5 file read/write target, including:

```text
profiles.json
resource manifest
resource binary
golden manifest
golden PNG
artifact file if replacing
temporary file after creation
```

the final leaf itself is part of validation.

Existing file requirements:

```text
lstat
not symlink
regular file where a file is expected
realpath exact equality
same canonical volume on Windows
```

Do not stop validation at the parent.

---

# 21. Expected File vs Directory Type

Canonical:

```text
manifest/resource/golden/temp/artifact leaf
→ regular file

owned root/profile/artifact directory
→ directory
```

Unexpected type:

```text
filesystem_path_failure
```

No FIFO/socket/device/directory-as-file acceptance.

---

# 22. Existing Final Target During Update

Before replacing a golden/manifest target:

```text
validate existing final leaf exactly as Section 20
```

If absent:

follow safe nonexistent-target creation policy.

If present but redirected/non-regular:

```text
filesystem_path_failure
```

No unlink-then-recreate workaround.

---

# H3 — PREBUILT HARNESS + PRECISE READ-ONLY BOUNDARY

# 23. Correct Meaning Of `image:validate` Read-Only

The canonical phrase is:

```text
validation-input/output read-only
```

NOT:

```text
the entire operating-system filesystem receives zero writes
```

`image:validate` MUST NOT mutate:

```text
repository source files
profiles.json
resource manifest/resources
golden manifests
golden PNGs
.artifacts/
package manifests
lockfile
CI files
```

---

# 24. Prebuilt Validation Web Harness

`image:validate` MUST NOT run:

```text
next dev
next build
```

itself.

Those operations can write repository-local `.next`.

Instead validation uses a PREBUILT web harness.

---

# 25. New Preparation Command

Freeze a preparation command:

```text
pnpm image:validate:prepare
```

Purpose:

```text
build the dedicated validation web harness BEFORE read-only validation
```

This command is NOT the oracle.

It does not compare goldens.

It may create the ordinary web build output required by Next.

---

# 26. Prepare / Validate Separation

Canonical local workflow:

```text
pnpm install --frozen-lockfile
pnpm image:validate:prepare
pnpm image:validate
```

Canonical CI workflow:

```text
install
browser install/verify
image:validate:prepare
image:validate
```

`image:validate` itself does not run a compiler/dev server.

---

# 27. Validation Route Enablement In Prepared Build

The dedicated Phase 5 route:

```text
/dev/image-output-validation
```

is enabled ONLY when the build is prepared with the private validation-build
flag:

```text
APP_PROMO_IMAGE_VALIDATION_BUILD=1
```

Normal product production build:

```text
flag absent
→ route remains notFound/inert
```

The flag is build/test infrastructure, not product configuration.

Do not expose it to client controls.

---

# 28. Prepared Build Identity

`image:validate:prepare` writes a small PRIVATE preparation metadata file inside
the prepared build output, not in Phase 5 golden/resource roots.

It records:

```text
schemaVersion
validationBuild = true
repository source identity available to the harness
Node version
Next version
build completion marker
```

Exact implementation location is Task 2-owned.

`image:validate` refuses an unprepared/ordinary build:

```text
server_readiness_failure
```

or the more precise prepared-harness failure code if added by the exhaustive
taxonomy.

Do not silently rebuild.

---

# 29. Repository `.next` Boundary

The `.next` tree is a PREPARATION/BUILD artifact.

It is NOT:

```text
golden
resource
Phase 5 validation artifact
```

`image:validate` treats the prepared `.next` tree as immutable input.

Task 5 CI may prepare it in the job before validation.

---

# 30. Validate Must Not Mutate Prepared `.next`

The Phase 5 validation route MUST NOT use:

```text
Next image optimization
server actions that write cache
incremental regeneration
runtime code generation
```

Task 2 must add a regression check that the relevant prepared validation build
tree does not change during `image:validate`.

Use a deterministic before/after file-inventory/hash check for the validation
route's owned build subset if practical.

Unexpected mutation:

```text
filesystem_write_failure
```

Do not require hashing unrelated build timestamps if Next legitimately changes
non-content metadata; freeze the exact check in Task 2 tests.

---

# 31. Browser Ephemeral State

Chromium runtime/user-data/download/cache state MUST be directed to a
harness-owned OS temporary root.

Canonical root:

```text
<os.tmpdir()>/app-promo-image-validation/<run-id>/
```

where `run-id` is harness-generated and not caller-controlled.

---

# 32. Server Ephemeral State

Harness-owned:

```text
server stdout/stderr capture
PID metadata
temporary readiness state
```

must be in memory or under the same OS-temp run root.

Do not write server logs into repository.

---

# 33. OS-Temp Cleanup

The OS-temp run root is:

```text
bounded
harness-owned
cleanup-owned
non-authoritative
```

Top-level `finally` recursively removes ONLY that exact harness-owned run root
after browser/server shutdown.

Cleanup follows H2 safe ownership semantics appropriate to OS temp ownership.

No repository artifact semantics are implied.

---

# 34. Validation Write Matrix

Freeze:

| Location | prepare | validate | update | inspect |
|---|---:|---:|---:|---:|
| source/docs | no | no | no | no |
| resources | no | no | no | no |
| profiles | no | no | no | no |
| committed goldens | no | no | yes | no |
| `.artifacts/image-output-validation` | no | no | no | yes |
| prepared `.next` build | yes | no | no | no |
| harness OS-temp run root | optional | yes | yes | yes |

`optional` under prepare means only if implementation needs temporary build
staging.

This table is canonical.

---

# 35. Read-Only Wording Everywhere

Replace active wording:

```text
image:validate writes no filesystem data
```

with:

```text
image:validate does not mutate repository validation inputs/outputs or prepared
build artifacts; unavoidable browser/server runtime state is confined to the
harness-owned OS-temp run root and removed during cleanup.
```

Do not leave contradictory old wording.

---

# H4 — TASK ORDER / GOLDEN WRITER OWNERSHIP

# 36. Correct Dependency Order

Task 3 MUST NOT create committed goldens.

Golden creation requires the canonical safe writer/update command.

Therefore freeze the Phase 5 implementation task order as:

```text
Task 0 — Scope Recovery, Canonical Contract & Documentation Freeze

Task 1 — Independent Documentation Review & Implementation Gate

Task 2 — Pinned Headless Chromium Harness, Environment Profiles & PNG Capture
         Foundation

Task 3 — Deterministic Resources, Fixtures & Encoder/Alpha Oracle

Task 4 — Safe Filesystem Writer, Golden Oracle & Validation Commands

Task 5 — CI Integration, Cross-Profile Diagnostics & Hardening

Task 6 — Final Audit & Phase Closure
```

Task numbers remain 0–6.

---

# 37. Task 2 Ownership

Task 2 owns:

```text
exact Playwright devDependency
browser install/verification
profile registry implementation
runtime profile probe/handoff
prebuilt validation route/harness
prepare command
server lifecycle
browser/context/page lifecycle
private committed-frame bridge
PNG capture/encode/decode foundation
in-memory RGBA extraction primitives
NO committed fixture goldens
NO update writer
```

Task 2 may create minimal non-golden smoke fixture data only if required to
prove capture foundation, but canonical fixture/resource catalog belongs to
Task 3.

---

# 38. Task 3 Ownership

Task 3 owns:

```text
resource manifest
deterministic resources
font WOFF2 resource/provenance/coverage contract
six fixture classes
fixture registry
alpha sentinel fixture
pre-encode vs decoded-actual oracle
golden comparison logic against an injected expected RGBA/PNG source
NO committed golden writing
NO filesystem update command
```

Task 3 tests may use in-memory expected pixel arrays where necessary.

---

# 39. Task 4 Ownership

Task 4 FIRST implements/tests:

```text
safe repository filesystem reader/writer
path containment
final-leaf validation
atomic writer
golden manifest parser/writer
golden update command
read-only validate command
inspect artifact command
.gitignore requirement
```

ONLY AFTER the canonical update writer passes its own tests may Task 4 invoke:

```text
pnpm image:validate:update
```

to create the INITIAL committed profile goldens/manifests.

No ad-hoc script is allowed to create initial goldens.

---

# 40. Initial Golden Provenance

Initial goldens are valid only if created by:

```text
the same canonical image:validate:update code path
```

that future updates use.

Golden manifest records the exact profile/resource/fixture information.

Manual file copying does not create a valid canonical golden set.

---

# 41. Task 5 Ownership

Task 5 owns:

```text
pinned Linux CI container by digest
Windows profile diagnostics
prepare + validate CI flow
unsupported-profile behavior
cross-profile failure diagnostics
cleanup/leak stress
failure taxonomy hardening
read-only prepared-build mutation checks
```

Task 5 does NOT introduce a second golden writer.

---

# H5 — RACE-FREE FIXED-PORT SERVER OWNERSHIP + STARTUP ORDER

# 42. Remove Probe/Bind Preflight

Delete active canonical instructions that say:

```text
probe or bind port before server spawn
```

There is NO release-between-probe-and-bind sequence.

---

# 43. Sole Port Binder

The harness-owned Next server child is the ONLY process that attempts to bind:

```text
127.0.0.1:43175
```

for one validation run.

The harness does not pre-bind the socket.

---

# 44. Port Collision Classification

Canonical server spawn captures:

```text
child exit
stderr/stdout
readiness
```

If the child exits before readiness and reports the canonical Node/Next bind
failure:

```text
EADDRINUSE
```

for:

```text
127.0.0.1:43175
```

classify:

```text
server_port_in_use
```

The implementation must use the child-owned bind result as authority.

Do not probe and then guess.

---

# 45. Unknown Early Server Exit

Child exits before readiness for a reason other than canonical fixed-port
collision:

```text
server_start_failure
```

Sanitize output.

Do not expose absolute paths or full process command lines.

---

# 46. Existing Unknown Process On Port

The harness NEVER connects to or reuses an existing process as its validation
server.

If the spawned server cannot bind because another process owns the port:

```text
server_port_in_use
```

The harness MUST NOT kill the existing process.

---

# 47. Exact Startup Sequence

Freeze this exact sequence:

```text
1. discover/validate canonical repository root
2. validate bootstrap profile/resource metadata
3. resolve exact current profile
4. validate resource integrity
5. verify prepared validation web build
6. verify exact Playwright/Chromium availability
7. create harness-owned OS-temp run root
8. spawn harness-owned Next server:
     host = 127.0.0.1
     port = 43175
9. wait for:
     a. early child bind/start failure
     OR
     b. exact readiness marker
10. only after readiness:
     launch exact Chromium
11. create browser context
12. install network interception / loopback-only policy
13. create page
14. install any required page bootstrap/init script
15. navigate to exact route
16. verify no redirect/wrong origin/path
17. verify private bridge version
18. run fixture validation requests
```

Network interception MUST be installed BEFORE page navigation.

---

# 48. Why Browser Starts After Server Readiness

This ordering prevents:

```text
unused leaked browser when server cannot start
navigation race before readiness
interception installed too late
```

Do not launch browser before server readiness.

---

# 49. Readiness Request Is Harness-Owned Node HTTP

Server readiness may be checked by the Node harness directly against:

```text
http://127.0.0.1:43175/dev/image-output-validation
```

with:

```text
redirect following disabled
bounded timeout
exact readiness marker
```

This is not browser navigation and does not weaken browser interception rules.

---

# 50. Readiness Timeout Classification

The dedicated readiness loop/window ends at:

```text
SERVER_START_TIMEOUT_MS
```

If server stays alive but readiness marker is never obtained:

```text
server_readiness_failure
```

NOT generic `operation_timeout`.

This also resolves M3 precedence.

---

# 51. Browser Network Interception

After context creation and BEFORE page creation/navigation, install a policy
that permits only:

```text
exact 127.0.0.1:43175 validation origin
browser-internal non-network URLs required by Playwright where unavoidable
```

Any unexpected external HTTP/HTTPS request:

```text
abort
browser_resource_failure
```

No loopback wildcard.

---

# M1 — TOP-LEVEL VALIDATION FLOW ORDER

# 52. Replace Canonical Validation Flow

The top-level canonical flow MUST be exactly:

```text
profile/resource/prepared-build preflight
→ server readiness
→ Chromium/context/interception/page/navigation/bridge
→ fixture/document setup
→ compile
→ resolve exact time
→ renderer success
→ render scope settlement
→ current committed-frame receipt validation
→ PRE-ENCODE Canvas RGBA capture
→ PNG encode with toBlob("image/png")
→ PNG signature/MIME validation
→ same-realm PNG decode
→ dimensions validation
→ semantic alpha sentinel validation
→ pre-encode RGBA == decoded actual RGBA
→ decoded actual RGBA == decoded profile golden RGBA
→ result
→ finally cleanup
```

No active document may show PNG encoding before the pre-encode RGBA capture.

---

# 53. Pre-Encode Capture Moment

`getImageData` must run:

```text
after committed-frame proof
before toBlob
```

on the exact dedicated logical-size Canvas.

No renderer call may occur between:

```text
preEncodeRgba capture
and
toBlob initiation
```

for that validation request.

---

# M2 — EXACT GOLDEN MANIFEST SCHEMA

# 54. Canonical Golden Manifest

Freeze:

```ts
interface ImageValidationGoldenManifestV1 {
  readonly version: 1;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;

  readonly entries:
    readonly ImageValidationGoldenEntryV1[];
}
```

Entry:

```ts
interface ImageValidationGoldenEntryV1 {
  readonly fixtureId: string;
  readonly timeMs: number;

  readonly width: number;
  readonly height: number;

  readonly fileName: string;
  readonly sha256: string;
}
```

No optional fields in V1.

No unknown keys.

---

# 55. Golden Time Domain

Canonical golden capture `timeMs` values are:

```text
finite
integer
>= 0
<= fixture compiled totalDurationMs
```

Phase 5 golden fixtures intentionally use integer-millisecond capture points.

This does NOT change Engine support for fractional logical time.

---

# 56. Golden Filename Derivation

Golden PNG filename is derived, never arbitrary:

```text
<fixtureId>--t<timeMs>.png
```

Examples:

```text
static-core--t0.png
animated--t500.png
transition--t1000.png
```

`fixtureId` already obeys the safe identifier grammar.

No path separator.

No caller filename.

---

# 57. Entry Uniqueness

Unique key:

```text
(fixtureId, timeMs)
```

Requirements:

```text
no duplicate key
no duplicate fileName
```

Failure:

```text
golden_manifest_failure
```

---

# 58. Entry Ordering

Manifest entries MUST be stored/validated in canonical order:

```text
1. fixtureId lexicographic ascending by Unicode code-unit order over the
   restricted ASCII fixture grammar
2. timeMs numeric ascending
```

If committed manifest is not already in canonical order:

```text
golden_manifest_failure
```

Read-only validation does not reorder/write it.

Update writes canonical order.

---

# 59. Dimensions

Entry:

```text
width
height
```

must be positive integers and equal the canonical fixture/render receipt logical
dimensions for the entry.

Mismatch:

```text
golden_manifest_failure
```

during manifest/fixture preflight if determinable before render, otherwise
`dimension_mismatch` at actual validation.

---

# 60. Golden SHA

`sha256`:

```text
lowercase 64 hex
```

covers raw golden PNG bytes.

Before decode:

```text
safe-read file
verify PNG file SHA-256
```

Mismatch:

```text
golden_manifest_failure
```

not pixel mismatch.

---

# 61. Profile Binding

Manifest:

```text
profileId
profileFingerprintSha256
resourceManifestSha256
```

must exactly match:

```text
selected profile
computed selected-profile fingerprint
current verified resource manifest
```

Any mismatch:

```text
golden_manifest_failure
```

---

# 62. Golden Presence

Every selected fixture/time registry entry required by the validation suite must
have exactly one manifest entry and one corresponding golden PNG.

Missing:

```text
golden_missing
```

Extra unknown manifest entries:

```text
golden_manifest_failure
```

Task 4 update owns deliberate suite changes.

---

# 63. Golden Manifest JSON

UTF-8 JSON.

No BOM.

No comments.

Unknown keys rejected.

Canonical write serialization:

```text
sorted object keys
entries already canonical sorted
2-space indentation
final LF
```

Manifest bytes themselves are not the pixel oracle.

---

# M3 — FAILURE PRECEDENCE + PNG SIGNATURE

# 64. Specialized Timeout Precedence

Generic:

```text
operation_timeout
```

is used ONLY where a more specific operation failure code has not been frozen.

Freeze:

```text
server readiness timeout
→ server_readiness_failure

navigation timeout
→ navigation_failure

browser launch timeout
→ browser_launch_failure

page/context setup timeout
→ page_setup_failure or browser_context_failure according to operation owner

frame commit timeout
→ operation_timeout / stage=frame_commit

encode timeout
→ operation_timeout / stage=encode

decode timeout
→ operation_timeout / stage=decode

cleanup close/stop timeout
→ cleanup failure semantics
```

Do not emit two primary codes for one failure.

---

# 65. Server Start vs Readiness

Freeze:

```text
child fails/exits before it can serve
→ server_start_failure
  except exact EADDRINUSE
  → server_port_in_use

child remains alive but expected readiness is not obtained by deadline
→ server_readiness_failure
```

No generic timeout for either case.

---

# 66. PNG Signature Failure Code

Add exact internal failure code:

```text
png_signature_mismatch
```

Validation checks first 8 bytes exactly:

```text
89 50 4E 47 0D 0A 1A 0A
```

If incorrect:

```text
png_signature_mismatch
```

Do NOT map signature mismatch to:

```text
mime_mismatch
decode_failure
```

---

# 67. MIME vs Signature

Canonical order:

```text
toBlob result non-null
→ Blob.type exactly "image/png"
→ PNG signature bytes exact
→ decode
```

Failures:

```text
wrong Blob.type
→ mime_mismatch

correct MIME but bad signature
→ png_signature_mismatch

signature valid but decode fails
→ decode_failure
```

---

# M4 — GLYPH INVENTORY / FALLBACK REJECTION

# 68. Fixed Text Fixture String

Freeze one exact text string for the deterministic font fixture:

```text
Phase5 AaZz 0123456789
```

No locale-derived content.

No punctuation outside the exact string unless documentation later changes via
review.

---

# 69. Required Code Point Inventory

Task 3 derives the UNIQUE sorted Unicode scalar inventory from the exact fixture
string and commits it in the fixture/resource metadata.

For the frozen string, the required inventory includes only the exact scalars
present in that string.

Do not rely on broad "Latin coverage".

---

# 70. Font Coverage Manifest Binding

The font resource entry must add:

```ts
readonly font:
  | null
  | Readonly<{
      family: string;
      style: string;
      weight: string;
      stretch: string;
      requiredCodePoints:
        readonly string[];
      coverageProof: string;
    }>;
```

`requiredCodePoints` encoding:

```text
uppercase U+XXXX / U+XXXXX / U+XXXXXX
canonical numeric ascending order
unique
```

Example:

```text
U+0020
U+0030
...
```

---

# 71. Coverage Proof

Because Phase 5 adds no direct font-parser dependency, coverage proof is tied to
the exact SHA-pinned WOFF2 resource and reviewed fixture metadata.

Freeze:

```text
coverageProof =
"reviewed-cmap:<fontSha256>:<requiredCodePointsSha256>"
```

Task 3 must produce this value using an approved one-time/repository-owned
inspection step documented in the Task 3 completion report.

The final runtime does NOT pretend `FontFace.load()` alone proves glyph coverage.

If Task 3 cannot produce a trustworthy coverage proof using existing/approved
tooling:

```text
Task 3 must stop
documentation review/amendment required
```

Do not silently continue.

---

# 72. Fixture Descriptor Equality

The deterministic text layer MUST use exact:

```text
font family
fontWeight
fontStyle
fontStretch if the Template/Renderer contract exposes it
```

matching the resource manifest descriptor.

If Template/Renderer does not expose one descriptor dimension:

document that it is fixed at the renderer/browser default and choose a font face
whose manifest descriptor matches that default.

No mismatch.

---

# 73. Runtime Font Checks

Before pixel capture:

```text
FontFace constructed from SHA-verified WOFF2 bytes
FontFace.load() succeeds
status = loaded
exact face added to document.fonts
document.fonts.ready resolves
document.fonts.check(exact CSS font shorthand, exact fixture string) = true
Task 4 prepareFont succeeds for exact authorized resource
```

Any failure:

```text
browser_resource_failure
```

---

# 74. Fallback Detection Strategy

Runtime font readiness is combined with:

```text
exact SHA-pinned resource
reviewed required-code-point coverage proof
unique validation-only family name
exact descriptor match
document.fonts.check
Task 4 prepareFont
```

This combination is the Phase 5 V1 fallback-rejection contract.

Phase 5 does NOT claim generic browser glyph-origin introspection beyond this
frozen deterministic fixture.

---

# 75. Missing Glyph / Coverage Failure

If:

```text
required code point absent from reviewed coverage metadata
coverage proof mismatch
descriptor mismatch
document.fonts.check false
prepareFont fails
```

then:

```text
browser_resource_failure
```

Golden comparison MUST NOT run.

Golden update MUST refuse.

---

# CROSS-DOCUMENT TASK OWNERSHIP

# 76. Task 2 Acceptance Criteria

Update Phase 5 plan so Task 2 owns and must test:

```text
discriminated profile registry
Linux launcher handoff/digest verification
Windows exact Node probe
repo-root discovery/sentinels/bootstrap reads
exact Playwright install
prepared validation build + prepare command
fixed server child bind model
startup sequence
readiness
timeouts
browser/context/interception/page lifecycle
private bridge
committed-frame proof
PNG encode/decode foundation
OS-temp browser state
cleanup
NO goldens
```

---

# 77. Task 3 Acceptance Criteria

Task 3 owns:

```text
resource manifest/resources
fixture registry
six fixture classes
font resource/provenance
fixed text/glyph inventory
coverage proof
alpha sentinel
pre-encode RGBA capture
decoded-actual RGBA
encoder round-trip oracle
in-memory golden comparison capability
NO committed golden writes
```

---

# 78. Task 4 Acceptance Criteria

Task 4 owns, in this exact dependency order:

```text
safe filesystem reader/writer
final-leaf validation
atomic writer
golden manifest V1
validate/update/inspect commands
.gitignore
initial canonical golden generation ONLY through update command
```

Task 4 cannot mark complete before initial goldens were produced by the tested
canonical writer for required committed profiles that are available under the
approved environment policy.

If one required platform golden cannot be generated in the execution
environment, Task 4 completion rules must follow the Phase 5 cross-profile
policy rather than fabricating it.

Freeze that policy explicitly in the plan.

---

# 79. Task 5 Acceptance Criteria

Task 5 owns:

```text
Linux digest-pinned CI
browser install
prepare + validate
cross-profile diagnostics
prepared build immutability hardening
resource/profile/golden preflight hardening
cleanup/leak stress
failure-taxonomy exhaustive tests
unsupported-environment behavior
```

No second writer.

---

# 80. Review Document Status

`PHASE_5_DOCUMENTATION_REVIEW.md` must preserve the fresh incoming result:

```text
Blocker 0
High 5
Medium 4
Low 0
```

Mark:

```text
Round 2 remediation applied
independent re-review NOT YET RUN
implementation gate CLOSED
```

Do NOT mark findings closed in the independent-review result section.

---

# 81. CURRENT_STATE

After successful Round 2 documentation remediation:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 0
High 5
Medium 4
Low 0

Documentation remediation Round 2 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 82. docs/index

Keep the canonical Phase 5 docs AVAILABLE.

Index the Round 2 task only if task indexing is repository convention.

No implementation status change.

---

# 83. No Implementation Changes

Do NOT modify:

```text
packages/*
apps/*
tests
fixtures
resource binaries
golden binaries
profile/resource/golden manifests
.gitignore
package.json
pnpm-lock.yaml
CI workflow
database
migrations
```

Documentation/task/status only.

---

# PRE-SUBMISSION EXHAUSTIVE SELF-AUDIT

# 84. H1 Audit

Verify one exact answer exists for:

```text
Linux platform schema
Windows platform schema
forbidden optional fields
null vs omitted
Linux osIdentity derivation
Windows osIdentity derivation
Windows probe APIs
Windows build derivation
Linux launcher digest handoff
Linux local update launcher
Linux CI digest handoff
profile fingerprint inputs
unknown profile behavior
```

---

# 85. H2 Audit

Verify:

```text
repo root not cwd
module-location discovery
sentinel tuple
sentinel final-leaf validation
bootstrap metadata allowlist
bootstrap final-leaf validation
every existing final leaf lstat/realpath/type
directory-vs-file type
existing golden replacement validation
```

plus all Round 1 ancestry/volume/atomic rules.

---

# 86. H3 Audit

Verify:

```text
image:validate no next dev/build
prepare command exists
validation-build flag
prepared build immutable during validate
browser ephemeral state OS temp
server runtime state OS temp/in-memory
cleanup removes run root
write matrix exact
read-only wording consistent
```

No active sentence may still claim validate causes literally zero OS filesystem
writes.

---

# 87. H4 Audit

Verify no plan/task still requires:

```text
Task 3 committed golden creation
Task 3 golden writer
```

Initial golden creation must be Task 4 after writer tests.

---

# 88. H5 Audit

Verify:

```text
no port pre-bind/probe
Next child sole binder
EADDRINUSE classification
unknown child exit
no process reuse/kill
startup sequence exact
server ready before browser launch
interception before page/navigation
```

---

# 89. M1 Audit

Search all Phase 5 active docs for validation flow ordering.

Every canonical high-level flow must show:

```text
committed frame
→ pre-encode RGBA
→ encode
→ signature/MIME
→ decode
→ compare
```

No contradictory order.

---

# 90. M2 Audit

Verify golden manifest defines:

```text
exact schema
no optional V1 fields
unknown key rejection
integer timeMs
filename derivation
unique key
sorting
dimensions
SHA
profile/resource binding
missing/extra behavior
serialization
```

---

# 91. M3 Audit

Verify:

```text
server readiness timeout not generic
navigation timeout not generic
PNG MIME mismatch distinct
PNG signature mismatch distinct
decode failure distinct
```

No one event has two possible primary codes.

---

# 92. M4 Audit

Verify:

```text
fixed fixture text
required codepoint inventory
coverage proof
font descriptor equality
FontFace.load
document.fonts.ready
document.fonts.check
Task4 prepareFont
failure code
golden update refusal
```

No active docs claim `FontFace.load()` alone proves glyph coverage.

---

# 93. Round 1 Regression Audit

Re-check every Round 1 original area remains intact:

```text
immutable environment profile intent
path containment
atomic writer
timeouts/cleanup
pre-encode alpha oracle
validate/update/inspect separation
resource SHA/provenance
failure taxonomy
Task4 .gitignore requirement
```

Round 2 must not regress them.

---

# 94. Cross-Document Ownership Audit

Every requirement must have exactly one primary implementation owner:

```text
Task 2
Task 3
Task 4
Task 5
```

No circular dependency.

No later task needed to implement a prerequisite of an earlier task.

---

# 95. Documentation Gates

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

# 96. Independent Re-Review

After remediation completes:

DO NOT start Task 2.

Run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from the beginning.

The reviewer must not use this completion report as proof.

Implementation gate opens only at:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# Completion Gate

Round 2 remediation is complete only if:

```text
[ ] H1 fully addressed
[ ] H2 fully addressed
[ ] H3 fully addressed
[ ] H4 fully addressed
[ ] H5 fully addressed
[ ] M1 fully addressed
[ ] M2 fully addressed
[ ] M3 fully addressed
[ ] M4 fully addressed
[ ] discriminated profile union exact
[ ] null/omitted canonical behavior exact
[ ] Linux launcher handoff exact
[ ] Windows Node probe exact
[ ] repo-root discovery exact
[ ] bootstrap allowlist exact
[ ] final-leaf validation exact
[ ] prepared harness split exact
[ ] OS-temp runtime state exact
[ ] validate write boundary exact
[ ] task order no writer cycle
[ ] fixed-port startup race removed
[ ] top-level RGBA order corrected
[ ] golden manifest V1 exact
[ ] specialized timeout precedence exact
[ ] png_signature_mismatch exact
[ ] glyph inventory exact
[ ] font coverage proof exact
[ ] descriptor equality exact
[ ] Round1 contracts preserved
[ ] task ownership dependency-safe
[ ] review remains uncertified
[ ] gate remains CLOSED
[ ] no source/test/binary/manifest/lockfile/gitignore/CI changes
[ ] docs gates pass
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Incoming Re-Review Findings

State:

```text
Blocker: 0
High: 5
Medium: 4
Low: 0
```

## H1 — Runtime Environment Verification

Report discriminated profiles, Linux launcher attestation, Windows probe,
osIdentity and fingerprint rules.

## H2 — Repository Root / Final Leaf Security

Report root discovery, sentinels, bootstrap allowlist and final-leaf checks.

## H3 — Prepared Harness / Read-Only Boundary

Report prepare command, build/runtime write matrix, OS-temp ownership and
validate immutability.

## H4 — Task Dependency Order

Report corrected Task 2–5 ownership and initial golden creation owner.

## H5 — Server Startup / Port Ownership

Report sole binder, collision classification and exact startup sequence.

## M1 — Canonical Validation Flow

Report corrected pre-encode ordering.

## M2 — Golden Manifest V1

Report exact schema, sorting, uniqueness, filename and profile/resource binding.

## M3 — Failure Precedence / PNG Signature

Report specialized timeout mapping and PNG MIME/signature/decode distinction.

## M4 — Font Glyph / Fallback Contract

Report fixed text inventory, coverage proof, descriptor equality and runtime
checks.

## Round 1 Regression Check

Confirm no Round 1 fix regressed.

## Cross-Document / Task Ownership

## Code / Dependencies

State exactly:

```text
No production code, tests, fixtures, resource binaries, golden binaries,
profile/resource/golden manifests, .gitignore, package manifests, lockfiles, CI
workflow, database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful remediation application:

```text
No known Round 2 remediation omission; independent review has not yet
re-certified the documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 2 applied. Re-run the independent documentation review. Do not begin implementation.**
