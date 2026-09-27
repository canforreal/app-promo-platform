# Codex Task — Phase 5 Documentation Remediation Round 1
## Resolve Independent Review Findings H1–H3, M1–M4, L1

Phase 5 planning exists, but the independent documentation review returned:

```text
Blocker: 0
High:    3
Medium:  4
Low:     1
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL eight findings together.

This is DOCUMENTATION ONLY.

Do NOT implement Phase 5 runtime/test harness code.

Do NOT add Playwright yet.

Do NOT add fixtures/resources/goldens yet.

Do NOT modify package manifests, lockfile, production source, tests, database or
migrations.

After this remediation is complete, re-run the SAME independent review from the
beginning:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

Implementation may start only if the fresh review returns:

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
12. current root/workspace manifests only to verify currently installed tooling
13. current CI workflow files only to verify current runner state
14. `.gitignore`

Do not load unrelated future implementation areas.

---

# 2. Source Review Findings

Resolve exactly:

```text
H1 — golden environment profiles not fully reproducible
H2 — symlink/reparse/path containment algorithm underspecified
H3 — browser/server lifecycle, installation, timeout and cleanup contract missing

M1 — alpha validation circular against golden
M2 — image:validate "read-only" semantics contradictory
M3 — resource/font integrity manifest contract missing
M4 — failure taxonomy not exhaustive

L1 — .artifacts currently not ignored despite documentation wording
```

Do not drop, merge away, or reclassify a finding without resolving its substance.

---

# H1 — REPRODUCIBLE GOLDEN ENVIRONMENT PROFILES

# 3. Replace Generic Profile Identity

The following are NOT sufficient profile identities:

```text
ubuntu-24.04
win32-x64
```

They may remain human-readable labels only.

Golden identity must use a committed immutable environment fingerprint.

---

# 4. Canonical Profile Registry

Freeze a future implementation-owned registry path:

```text
test/image-output-validation/profiles.json
```

This file does NOT exist yet in this documentation task.

Task 2 will create it.

Canonical schema semantics:

```ts
interface ImageValidationProfileRegistryV1 {
  readonly version: 1;
  readonly profiles:
    readonly ImageValidationProfileV1[];
}

interface ImageValidationProfileV1 {
  readonly profileId: string;

  readonly platform:
    | "linux"
    | "win32";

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

  readonly linuxContainerImage?:
    Readonly<{
      repository: string;
      tag: string;
      digest: string;
    }>;

  readonly windowsIdentity?:
    Readonly<{
      release: string;
      version: string;
      build: string;
    }>;
}
```

Use JSON-safe equivalent schema in canonical docs.

Do not expose this as a runtime public package type.

---

# 5. Profile ID

`profileId` MUST encode platform and an immutable fingerprint.

Canonical shape:

```text
linux-x64-<fingerprint12>
win32-x64-<fingerprint12>
```

Where:

```text
fingerprint12
=
first 12 lowercase hex characters of
SHA-256(canonical JSON of all profile identity fields except profileId)
```

Canonical JSON rules must be frozen:

```text
UTF-8
object keys lexicographically sorted
arrays preserve order
no insignificant whitespace
LF-independent because JSON is serialized by the harness
```

Do NOT reuse a profile ID if any fingerprint field changes.

---

# 6. Linux Golden Environment

The Linux authoritative golden profile is NOT identified by a mutable GitHub
runner label.

Canonical environment:

```text
OCI container
```

based on the official Playwright Linux image matching the exact Playwright
package version and Ubuntu/Noble family.

The committed profile registry MUST contain:

```text
repository
tag
sha256 OCI image digest
```

The digest, not the human-readable tag, is authoritative.

Task 2 MUST resolve and commit the exact digest before Linux goldens can be
created.

If no exact digest is committed:

```text
Linux golden generation/validation is unsupported_environment
```

Do not fall back to bare `ubuntu-latest` or `ubuntu-24.04` as the raster oracle.

---

# 7. Linux CI

Linux CI validation MUST run in the committed OCI image digest.

GitHub-hosted runner identity outside the container is NOT part of the raster
profile.

The CI job MAY still use an Ubuntu host to start the container, but raster
authority comes from:

```text
pinned container digest
+ exact Playwright package
+ exact Chromium revision
+ exact resource manifest
+ fixed locale/timezone/deviceScaleFactor
```

---

# 8. Windows Golden Environment

Windows remains a separate local/test canonical profile.

Its fingerprint MUST include exact:

```text
process platform = win32
arch = x64
os.release()
os.version()
Windows build identifier obtained by the approved Task 2 environment probe
exact Playwright version
exact Chromium revision/version
Node version
resource manifest hash
locale/timezone/deviceScaleFactor
```

A generic:

```text
win32-x64
```

profile is forbidden.

---

# 9. Windows Reproducibility Rule

A Windows golden may be validated/updated ONLY when the current machine exactly
matches one committed Windows profile fingerprint.

If no committed exact profile matches:

```text
unsupported_environment
```

The harness MUST NOT:

```text
silently create a new Windows profile
reuse nearest profile
reuse a profile from another Windows build
```

Adding a new Windows environment profile requires an explicit reviewed
`profiles.json` change.

---

# 10. Golden Roots

Canonical:

```text
test/image-output-validation/goldens/<profileId>/
```

Each profile directory contains its own golden manifest.

Do NOT keep generic roots named only:

```text
linux-x64
win32-x64
```

---

# 11. Golden Profile Manifest

Freeze per-profile manifest:

```text
test/image-output-validation/goldens/<profileId>/manifest.json
```

It MUST record:

```text
schemaVersion
profileId
full environment fingerprint
resourceManifestSha256
fixture/golden entries
golden PNG SHA-256 values
```

The manifest fingerprint MUST exactly match the profile registry entry.

Mismatch:

```text
golden_manifest_failure
```

Do not continue validation.

---

# 12. Approved Golden Update Flow

`image:validate:update` may update ONLY a currently committed exact profile.

It MUST refuse:

```text
unknown profile
profile fingerprint mismatch
CI=true
resource manifest mismatch
browser revision mismatch
container/build mismatch
```

No automatic profile creation.

---

# 13. Linux Golden Update

Approved Linux update flow:

```text
developer starts/runs the exact committed OCI image digest locally
pnpm install --frozen-lockfile
canonical Playwright browser installation/verification
pnpm image:validate:update
```

The command runs OUTSIDE ordinary CI.

CI MUST reject golden update.

Task 2/4 may provide a helper script for entering the exact container, but it
must not change the fingerprint rules.

---

# 14. Windows Golden Update

Approved Windows update flow:

```text
run on a machine matching the exact committed Windows profile fingerprint
pnpm install --frozen-lockfile
canonical Playwright browser installation/verification
pnpm image:validate:update
```

Unknown Windows build:

```text
refuse
```

---

# 15. Profile Mismatch Behavior

Any of these:

```text
OS identity mismatch
container digest mismatch
Windows build mismatch
Node mismatch
Playwright mismatch
Chromium revision/version mismatch
resource manifest mismatch
locale mismatch
timezone mismatch
deviceScaleFactor mismatch
```

produce:

```text
unsupported_environment
```

BEFORE golden comparison.

No fallback profile.

---

# H2 — FILESYSTEM / SYMLINK / REPARSE / TOCTOU CONTRACT

# 16. Canonical Repository Root

The Node harness obtains:

```text
canonicalRepoRoot = fs.realpath(repositoryRoot)
```

exactly once during startup.

Requirements:

```text
absolute
local filesystem path
not UNC/network share for Phase 5 validation
```

On Windows, UNC/network-volume execution is:

```text
unsupported_environment
```

---

# 17. Canonical Owned Roots

The only filesystem roots the harness may own are:

```text
test/image-output-validation/goldens/
test/image-output-validation/resources/
.artifacts/image-output-validation/
```

No caller-provided root.

No environment-variable root override in V1.

---

# 18. Registry-Owned Relative Paths Only

Every writable or readable validation target must originate from a committed
registry entry:

```text
profile registry
resource manifest
golden manifest
fixture registry
```

Do NOT accept caller-controlled arbitrary relative paths.

---

# 19. Safe Identifier Grammar

Profile IDs, fixture IDs and registry-owned filename stems use a strict
ASCII allowlist:

```text
^[a-z0-9][a-z0-9._-]{0,127}$
```

Additionally reject:

```text
"."
".."
path separators
colon
NUL
glob metacharacters
Windows reserved device names
trailing dot
trailing space
```

No percent-decoding path input.

---

# 20. Existing-Component Walk

Before any filesystem read/write under a canonical root:

walk every EXISTING path component from `canonicalRepoRoot` to the target's
nearest existing parent.

For each component:

```text
lstat
realpath
```

Requirements:

```text
component must not be a symbolic link
component must not redirect through a junction/reparse-like path
resolved component must remain under canonicalRepoRoot
```

---

# 21. Cross-Platform Reparse Rule

Because Node does not expose every Windows reparse tag uniformly, the canonical
portable rejection rule is:

For each existing lexical prefix:

```text
resolvedPrefix = realpath(prefix)
expectedPrefix =
  canonicalRepoRoot + validated lexical relative prefix
```

Compare using platform rules:

```text
POSIX:
byte/path-segment-sensitive normalized comparison

Windows:
same volume required
case-insensitive path comparison
normalized separators
```

If resolvedPrefix differs from expectedPrefix:

```text
filesystem_path_failure
```

This rejects symlink/junction redirection, including redirection that remains
inside the repository.

No redirected component is allowed.

---

# 22. Windows Volume Rule

On Windows:

```text
canonical repo root
artifact root
target parent
temp file
final file
```

MUST remain on the same local volume.

Different volume:

```text
filesystem_path_failure
```

No cross-volume rename/copy fallback.

---

# 23. Missing Target / Parent Rule

For a nonexistent target:

1. locate the nearest existing parent,
2. validate all existing ancestors using Sections 20–22,
3. create missing directories ONE COMPONENT AT A TIME using registry-owned
   names,
4. after each creation:
   - `lstat`
   - `realpath`
   - containment/redirection re-check,
5. reject on any mismatch.

No recursive create followed by blind trust.

---

# 24. Root Initialization

The harness may create only the canonical missing owned directories.

It MUST NOT create:

```text
arbitrary caller directories
parents outside canonicalRepoRoot
new volume roots
```

After creation, canonical root realpath is re-verified.

---

# 25. Atomic File Write

Writable commands use:

```text
same-directory temporary file
```

Canonical sequence:

```text
1. validate target registry ownership
2. validate parent ancestry
3. create unpredictable temp filename in FINAL parent with exclusive create
4. write full bytes
5. fsync/close temp handle where supported
6. re-run parent ancestry + realpath + volume validation
7. revalidate final target ownership
8. rename temp → final using same-directory fs.rename
9. if rename/replace fails:
     fail
     do NOT fallback to copy + unlink
10. cleanup temp in finally
```

Same-directory rename is required.

---

# 26. Existing Golden Replacement

Only:

```text
image:validate:update
```

may replace committed golden/manifest targets.

Replacement is permitted ONLY when the final path is an exact registry-owned
golden/manifest target.

No delete-by-prefix.

No recursive cleanup of arbitrary directory contents.

---

# 27. Validate Read-Only Path

`image:validate` opens only committed registry-owned:

```text
profiles
resource manifest/resources
golden manifest/golden PNG
```

It performs the same ancestry/redirection checks.

No path accepted from template/user content.

---

# 28. Inspect Artifacts

`image:validate:inspect` may write only under:

```text
.artifacts/image-output-validation/<profileId>/
```

using the same safe writer.

Artifact filenames come only from validated registry fixture IDs and fixed
suffixes:

```text
.actual.png
.expected.png
.diff.png
.json
```

---

# 29. TOCTOU Policy

Phase 5 local/test validation does NOT claim resistance against a malicious
administrator concurrently replacing repository directories at kernel level.

It DOES require:

```text
pre-write ancestry validation
same-directory exclusive temp
pre-rename ancestry revalidation
no-follow/redirection-by-policy
same-volume atomic rename
registry-owned targets only
```

Any detected change:

```text
filesystem_path_failure
```

This is the canonical local/test threat boundary.

Do not overclaim filesystem sandboxing.

---

# H3 — PLAYWRIGHT / SERVER / TIMEOUT / CLEANUP CONTRACT

# 30. Exact Playwright Dependency Rule

After documentation review reaches `0/0/0/0`, Task 2 may add exactly:

```text
playwright
```

as an EXACT-VERSION root devDependency.

No caret.

No tilde.

No `@latest`.

No separate direct dependency on:

```text
playwright-core
puppeteer
sharp
canvas
```

unless a later independent documentation amendment explicitly approves it.

---

# 31. Browser Installation Command

Canonical browser installation after `pnpm install --frozen-lockfile`:

Local Linux/Windows:

```text
PLAYWRIGHT_BROWSERS_PATH=0 pnpm exec playwright install chromium
```

Windows PowerShell implementation may set the same environment variable using
PowerShell syntax before running the equivalent command.

Linux CI pinned container:

```text
PLAYWRIGHT_BROWSERS_PATH=0 pnpm exec playwright install chromium
```

The pinned container provides OS dependencies.

Do NOT use a different Chromium channel.

Do NOT use system Chrome.

---

# 32. Browser Cache Policy

Canonical CI:

```text
no cross-run Playwright browser binary cache is authoritative
```

CI installs the exact Chromium revision from the exact Playwright package each
run.

An optimization cache MAY be introduced later, but Phase 5 correctness MUST NOT
depend on it.

If a cache is later used, the key MUST include:

```text
profileId
pnpm-lock.yaml SHA-256
exact Playwright version
exact Chromium revision
```

and restore MUST still verify executable existence + browser revision before
use.

Cache mismatch:

```text
discard/reinstall
```

No silent acceptance.

---

# 33. Browser Verification

Before validation:

```text
playwright package version
expected Chromium revision
actual launched browser version
actual profile fingerprint
```

must match the committed profile registry.

Mismatch:

```text
unsupported_environment
```

---

# 34. Validation Server Address

Canonical validation server:

```text
host = 127.0.0.1
port = 43175
scheme = http
route = /dev/image-output-validation
```

Bind ONLY loopback.

No `0.0.0.0`.

---

# 35. Port Collision

Before spawn/start:

probe/bind canonical port.

If already occupied:

```text
server_port_in_use
```

Do NOT:

```text
select a random port
reuse an unknown existing process
kill the occupying process
```

Deterministic fixed port is part of harness behavior.

---

# 36. Server Mode

Task 2 planning must freeze which existing app command serves the dedicated
validation route.

The canonical intent is:

```text
local/test-only web server
NODE_ENV / route policy compatible with /dev/image-output-validation
```

Do NOT use a production render worker.

Do NOT expose the route in non-validation production execution.

The route's exact server command MUST be documented in Task 2 before code is
accepted.

---

# 37. Server Readiness

Readiness is NOT:

```text
"process spawned"
```

Canonical readiness:

```text
HTTP GET to exact loopback validation route
returns expected validation-page readiness marker
```

No redirects accepted.

Expected final URL pathname MUST be exactly:

```text
/dev/image-output-validation
```

---

# 38. Timeout Constants

These are SAFETY CEILINGS, NOT performance budgets.

Freeze:

```text
SERVER_START_TIMEOUT_MS = 30_000
NAVIGATION_TIMEOUT_MS = 15_000
FRAME_COMMIT_TIMEOUT_MS = 15_000
ENCODE_TIMEOUT_MS = 10_000
DECODE_TIMEOUT_MS = 10_000
CLOSE_STEP_TIMEOUT_MS = 5_000
SERVER_GRACEFUL_STOP_TIMEOUT_MS = 5_000
COMMAND_TOTAL_TIMEOUT_MS = 10 * 60_000
```

Do not interpret these as expected performance.

A timeout is a harness failure even if the process later completes.

---

# 39. Navigation

Canonical:

```text
page.goto(exact loopback validation URL)
```

Requirements:

```text
redirects forbidden
final origin = exact loopback origin
final pathname = exact route
HTTP success required
readiness marker required
```

Unexpected redirect/origin/path:

```text
navigation_failure
```

Timeout:

```text
operation_timeout
stage = navigation
```

---

# 40. Private Validation Bridge

The validation page exposes a PRIVATE, DEV/TEST-ONLY page bridge.

It is NOT exported from a package root.

Conceptual name:

```text
window.__APP_PROMO_IMAGE_VALIDATION_V1__
```

It may exist only on the dedicated validation route.

The bridge exposes one structured validation operation that accepts a
REGISTRY-OWNED fixture/time request.

No arbitrary template JSON from URL/query.

No arbitrary filesystem path.

No production export API.

---

# 41. Committed Frame Contract

The bridge Promise may resolve a capturable frame ONLY after:

```text
current fixture compiled
exact time resolved
renderer Promise succeeded
Task 4 render scope settled
Task 5 snapshot reports current document revision ready
lastRenderedFrame exists
receipt time/dimensions match request
generation is not stale
```

No capture based only on DOM paint timing.

---

# 42. Encoding

After committed-frame proof:

```text
HTMLCanvasElement.toBlob(callback, "image/png")
```

with timeout.

Failure if:

```text
callback returns null
exception
timeout
wrong MIME
```

Encoding remains in browser page/harness.

---

# 43. Cleanup Order

Every command uses a top-level `try/finally`.

Canonical cleanup order:

```text
1. stop issuing new validation operations
2. page.close()
3. context.close()
4. browser.close()
5. request validation server graceful stop
6. wait up to SERVER_GRACEFUL_STOP_TIMEOUT_MS
7. if still alive:
     force terminate ONLY the harness-owned server process
8. cleanup harness-owned temporary files
```

Each close step is bounded by:

```text
CLOSE_STEP_TIMEOUT_MS
```

---

# 44. Cleanup Ownership

The harness may terminate ONLY processes it started and owns.

It MUST NOT kill:

```text
process found on occupied port
unrelated browser
developer's existing dev server
```

Port collision therefore fails before reuse.

---

# 45. Cleanup Failure Precedence

Canonical:

```text
primary validation failure wins
```

Cleanup failures are recorded as sanitized secondary diagnostics.

They do NOT replace an existing primary failure.

If there was NO primary failure and cleanup fails:

```text
cleanup_failure
```

becomes the command failure.

No raw process command lines/absolute paths in diagnostics.

---

# 46. Browser / Server Leak Rule

After command termination, regardless of success/failure:

```text
no harness-owned page
no harness-owned context
no harness-owned browser
no harness-owned server process
```

may remain intentionally alive.

Task 5 hardening must stress this.

---

# M1 — INDEPENDENT PNG ALPHA / ENCODER INTEGRITY ORACLE

# 47. Two Separate Pixel Comparisons

Phase 5 uses TWO independent RGBA checks.

## Check A — encoder round-trip integrity

Before PNG encoding:

```text
preEncodeRgba =
canvas.getContext("2d").getImageData(
  0,
  0,
  logicalWidth,
  logicalHeight
)
```

After encoding + same-realm decode:

```text
decodedActualRgba
```

Require:

```text
preEncodeRgba.data
EXACTLY EQUALS
decodedActualRgba.data
```

This validates PNG encode/decode preservation independently from goldens.

## Check B — render golden oracle

Require:

```text
decodedActualRgba
EXACTLY EQUALS
decodedGoldenRgba
```

for the matching exact profile.

---

# 48. Encoder Check Failure

If Check A fails:

```text
encode_decode_pixel_mismatch
```

Do NOT classify it as a golden mismatch.

This catches systematic encoder/alpha changes even if goldens were regenerated.

---

# 49. Alpha Sentinel Fixture

At least one deterministic fixture MUST contain known semantic sentinel pixels
at documented coordinates:

```text
transparent:
RGBA = 0,0,0,0

partial alpha:
RGBA = 255,0,0,128

opaque:
RGBA = 0,255,0,255
```

or exact equivalent values frozen in the fixture spec.

The fixture design must ensure those coordinates are not affected by text
rasterization or antialiasing.

---

# 50. Alpha Sentinel Assertions

For the alpha fixture:

validate BOTH:

```text
preEncode Canvas RGBA sentinel values
decoded actual PNG RGBA sentinel values
```

against fixture-owned semantic constants.

Then run full-array Check A and Check B.

Thus alpha correctness does NOT depend solely on the golden PNG.

---

# 51. Canvas Origin Clean

`getImageData` and `toBlob` require canonical origin-clean behavior.

A security/taint exception:

```text
browser_resource_failure
or
encode_failure
```

according to the exhaustive mapping table.

No CORS/network workaround.

---

# M2 — READ-ONLY COMMAND SEMANTICS

# 52. `image:validate` Is Truly Filesystem Read-Only

Canonical:

```text
pnpm image:validate
```

MUST NOT write:

```text
goldens
golden manifests
artifacts
actual PNGs
expected PNG copies
diff PNGs
inspection JSON
```

on success OR failure.

It may:

```text
read committed resources/goldens/manifests
hold bytes/images in memory
print sanitized diagnostics
exit nonzero
```

That is the exact meaning of read-only.

---

# 53. Failure Artifacts Belong Only To Inspect

Canonical:

```text
pnpm image:validate:inspect
```

is the only normal diagnostic command allowed to write non-authoritative:

```text
.actual.png
.expected.png
.diff.png
.json
```

under `.artifacts`.

---

# 54. Golden Writes Belong Only To Update

Canonical:

```text
pnpm image:validate:update
```

may write only:

```text
registry-owned golden PNGs
profile golden manifest
```

under the current exact profile.

It does NOT write inspect artifacts unless explicitly documented as a separate
optional inspect step.

---

# 55. CI

Canonical CI runs ONLY:

```text
pnpm image:validate
```

for validation.

It does not run:

```text
image:validate:update
image:validate:inspect
```

as a required gate.

---

# M3 — RESOURCE MANIFEST / FONT INTEGRITY

# 56. Resource Manifest Path

Freeze:

```text
test/image-output-validation/resources/manifest.json
```

Task 3 will create it.

---

# 57. Resource Manifest Schema

Canonical semantics:

```ts
interface ImageValidationResourceManifestV1 {
  readonly version: 1;
  readonly resources:
    readonly ImageValidationResourceEntryV1[];
}

interface ImageValidationResourceEntryV1 {
  readonly resourceId: string;

  readonly kind:
    | "image"
    | "device"
    | "font";

  readonly relativePath: string;

  readonly sha256: string;
  readonly byteLength: number;
  readonly mimeType: string;

  readonly provenance: string;
  readonly licenseId: string;
  readonly licenseFile: string | null;

  readonly font:
    | null
    | Readonly<{
        family: string;
        style: string;
        weight: string;
        stretch: string;
      }>;
}
```

No video resource is required for the exact pixel-golden fixture set.

If later added, review docs first.

---

# 58. Resource Path Rules

`relativePath` is:

```text
relative to:
test/image-output-validation/resources/
```

and validated by the H2 filesystem/path policy.

No URL.

No absolute path.

No parent traversal.

---

# 59. Hash Algorithm

Exactly:

```text
SHA-256
lowercase hex
```

Hash covers raw file bytes.

---

# 60. Resource Verification Time

Before:

```text
server launch
browser launch
fixture execution
golden validation
golden update
```

the Node harness validates EVERY resource referenced by selected fixtures:

```text
manifest entry exists
file exists
path safe
byteLength exact
SHA-256 exact
MIME/extension policy exact
license/provenance fields present
```

Any mismatch:

```text
resource_integrity_failure
```

No browser is launched.

---

# 61. Resource Manifest Hash

The canonical SHA-256 of the normalized resource manifest is part of the
environment profile fingerprint.

Changing any resource entry therefore invalidates profile matching until
reviewed goldens/profile metadata are synchronized.

---

# 62. Font Resource Rules

The deterministic text fixture uses exactly one checked-in, redistributable
WOFF2 resource.

Its manifest entry MUST contain:

```text
kind = font
mimeType = font/woff2
unique validation-only family name
style
weight
stretch
license/provenance
```

No system font.

---

# 63. Font Registration

Browser harness:

```text
construct FontFace from verified WOFF2 bytes
using exact manifest family/descriptors
await FontFace.load()
verify status = loaded
add exact face to document.fonts
await document.fonts.ready
```

The fixture references ONLY the unique validation family.

---

# 64. Font Fallback Rejection

Font readiness must also pass through the existing Browser Resource Provider
font preparation path.

If the exact authorized local font cannot be prepared:

```text
browser_resource_failure
```

Do NOT:

```text
substitute system font
change family
drop descriptor
continue with fallback
```

The validation family name must be unique enough that no intentional system
font mapping exists.

---

# 65. Font Golden Update Gate

`image:validate:update` refuses if:

```text
font SHA mismatch
font byteLength mismatch
manifest mismatch
font load failure
Task 4 prepareFont failure
```

No golden update may bless a fallback font.

---

# M4 — EXHAUSTIVE INTERNAL FAILURE TAXONOMY

# 66. Internal Failure Shape

Freeze private validation-tooling result shape conceptually:

```ts
interface ImageValidationFailureV1 {
  readonly code:
    ImageValidationFailureCodeV1;

  readonly stage: string;
  readonly fixtureId: string | null;
  readonly profileId: string | null;
  readonly message: string;
}
```

Optional sanitized secondary cleanup diagnostics MAY exist internally.

Do NOT expose raw `Error`.

This is NOT a package-root public API.

---

# 67. Exact Failure Codes

Freeze the internal code union:

```text
unsupported_environment
resource_integrity_failure

browser_installation_failure
browser_launch_failure
browser_context_failure
page_setup_failure

server_port_in_use
server_start_failure
server_readiness_failure
navigation_failure
operation_timeout

compile_failure
resolve_failure
renderer_failure
browser_resource_failure
stale_frame_failure

encode_failure
decode_failure
encode_decode_pixel_mismatch

mime_mismatch
dimension_mismatch
alpha_mismatch
pixel_golden_mismatch

profile_manifest_failure
golden_manifest_failure
golden_missing

filesystem_path_failure
filesystem_read_failure
filesystem_write_failure

capability_failure
cleanup_failure
```

Do not reuse production RenderJob states.

---

# 68. Operation Mapping Table

Canonical mapping:

| Operation | Failure code |
|---|---|
| current platform/profile not registered | `unsupported_environment` |
| environment fingerprint mismatch | `unsupported_environment` |
| Linux container digest mismatch | `unsupported_environment` |
| Windows build mismatch | `unsupported_environment` |
| resource missing/hash/size/license metadata invalid | `resource_integrity_failure` |
| Playwright browser expected but missing/install verification fails | `browser_installation_failure` |
| `chromium.launch` fails | `browser_launch_failure` |
| context creation fails | `browser_context_failure` |
| page/bridge bootstrap fails | `page_setup_failure` |
| fixed port already occupied | `server_port_in_use` |
| harness-owned server spawn exits/fails | `server_start_failure` |
| readiness marker invalid/unavailable before timeout | `server_readiness_failure` |
| redirect/wrong origin/wrong route/HTTP navigation failure | `navigation_failure` |
| bounded operation exceeds timeout | `operation_timeout` |
| Template Engine compile result fails | `compile_failure` |
| resolve fails | `resolve_failure` |
| renderer fails | `renderer_failure` |
| Task 4/browser resource provider fails or Canvas becomes non-origin-clean | `browser_resource_failure` |
| current revision/time/receipt does not match requested committed frame | `stale_frame_failure` |
| `toBlob` null/throws/wrong encoder behavior | `encode_failure` |
| PNG decode fails | `decode_failure` |
| pre-encode RGBA != decoded actual RGBA | `encode_decode_pixel_mismatch` |
| MIME mismatch | `mime_mismatch` |
| logical dimensions mismatch | `dimension_mismatch` |
| semantic alpha sentinel mismatch | `alpha_mismatch` |
| decoded actual != decoded golden | `pixel_golden_mismatch` |
| profile registry/profile fingerprint schema invalid | `profile_manifest_failure` |
| golden manifest invalid/profile mismatch/hash entry invalid | `golden_manifest_failure` |
| required golden file absent | `golden_missing` |
| traversal/symlink/reparse/volume/containment violation | `filesystem_path_failure` |
| safe file read fails | `filesystem_read_failure` |
| approved atomic write/update/inspect write fails | `filesystem_write_failure` |
| required runtime/browser capability absent | `capability_failure` |
| cleanup is sole failure | `cleanup_failure` |

No operation may be left implementation-defined.

---

# 69. Timeout Stage

`operation_timeout` MUST include a safe fixed `stage` value from:

```text
server_start
navigation
frame_commit
encode
decode
page_close
context_close
browser_close
server_stop
command_total
```

Do not include raw URLs/paths/process command lines.

---

# 70. Cleanup Precedence

Freeze:

```text
primary failure exists
→ primary code remains authoritative
→ cleanup failures recorded as secondary sanitized diagnostics

no primary failure + cleanup failure
→ cleanup_failure
```

Multiple cleanup failures do not create a new public taxonomy.

---

# 71. Manifest Precedence

Before browser/server launch, validate in this order:

```text
profile registry
resource manifest
selected profile
golden manifest for read-only validate
required golden presence
resource hashes
```

First failure in this deterministic preflight order is authoritative.

Update mode:

```text
golden manifest/golden presence may be created/replaced,
but profile + resource integrity must already pass.
```

---

# L1 — `.artifacts` IGNORE STATUS

# 72. Correct Current Documentation Wording

Current repository does NOT yet ignore:

```text
.artifacts/image-output-validation/
```

Therefore canonical docs MUST NOT say it is already ignored.

During this remediation change wording to:

```text
Task 4 MUST add the Phase 5 artifact root to `.gitignore`
before enabling any inspect artifact writes.
```

---

# 73. Task 4 Acceptance Criterion

Add explicit Task 4 requirement:

```text
.gitignore contains:
.artifacts/image-output-validation/
```

or a broader existing ignore pattern that demonstrably covers it.

Task 4 tests/gates must verify the root is ignored.

Do NOT edit `.gitignore` in this documentation remediation.

---

# 74. Artifact Write Gate

Until Task 4 adds the ignore rule:

```text
image:validate:inspect is not implementation-complete
```

Task 2/3 must not independently begin writing `.artifacts` output.

---

# CROSS-DOCUMENT SYNCHRONIZATION

# 75. Architecture Doc

Update:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

with ALL H1–H3 / M1–M4 / L1 decisions.

This remains the primary canonical Phase 5 technical contract.

---

# 76. Phase 5 Plan

Update:

```text
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Task acceptance criteria must reflect:

```text
Task 2:
- exact Playwright dependency
- exact browser install
- exact environment profile registry
- pinned Linux OCI digest
- exact Windows environment probe
- fixed server/timeout/cleanup lifecycle
- private committed-frame bridge

Task 3:
- resource manifest
- WOFF2 integrity/provenance
- pre-encode RGBA oracle
- alpha sentinels
- golden manifest/profile matching

Task 4:
- safe filesystem algorithm
- true read-only validate
- update vs inspect writes
- `.gitignore`
- atomic same-directory writes
- traversal/symlink/reparse/volume controls

Task 5:
- pinned Linux CI profile
- CI browser installation
- unsupported-profile diagnostics
- exhaustive failure taxonomy hardening
- cleanup/leak hardening
```

Adjust exact ownership if the existing Phase 5 task split has a better
dependency location, but every requirement must have exactly one primary task
owner.

No duplicate owner.

---

# 77. Documentation Review File

Do NOT mark the review clean.

Update only if repository convention requires noting:

```text
latest review result:
0 Blocker / 3 High / 4 Medium / 1 Low

remediation pending / applied but not yet re-reviewed
```

The review must be re-run independently after this task.

Do NOT pre-fill a passing result.

---

# 78. CURRENT_STATE

After successful remediation:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 0
High 3
Medium 4
Low 1

Documentation remediation Round 1 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

Do not say the findings are closed until independent review confirms them.

---

# 79. docs/index

Keep Phase 5 canonical docs AVAILABLE.

Do not mark implementation tasks complete.

Add the remediation task only if task-file indexing is repository convention.

---

# 80. ARCHITECTURE / PRODUCT_SPEC

Change only if necessary to maintain the already-frozen:

```text
local/test PNG validation
≠
production export
```

Do not broaden scope.

---

# PRE-SUBMISSION SELF-AUDIT

# 81. Finding-by-Finding Audit

Before completion, verify each original finding is explicitly addressed:

```text
H1:
immutable profile identity
Linux digest
Windows exact build
profile IDs
golden generation/update flow
profile mismatch

H2:
real root
component walk
reparse/symlink rejection
nonexistent parent
Windows case/volume
atomic same-dir write
pre-rename revalidation
registry-owned target
TOCTOU boundary

H3:
exact dependency/install
cache policy
fixed server/port collision
readiness
navigation
timeouts
committed-frame bridge
cleanup order
cleanup precedence
leak rule

M1:
pre-encode RGBA
actual decode RGBA
semantic alpha sentinels
golden comparison separate

M2:
validate writes nothing
inspect writes artifacts
update writes goldens only

M3:
resource manifest
SHA-256
byte length
provenance/license
font descriptors
font readiness/fallback rejection
manifest hash in profile

M4:
exhaustive codes
operation map
timeout stages
cleanup precedence
manifest preflight order

L1:
current ignore statement corrected
Task 4 `.gitignore` requirement
```

No checkbox may remain ambiguous.

---

# 82. Cross-Contract Audit

Verify these combinations are coherent:

```text
profile fingerprint
↔ resource manifest hash

golden manifest
↔ profile registry

Linux OCI digest
↔ CI environment

Windows profile
↔ local update eligibility

read-only validate
↔ no failure artifact write

inspect
↔ .artifacts-only write

update
↔ golden-only write

encoder RGBA round trip
↔ golden RGBA oracle

filesystem safe writer
↔ update + inspect only

cleanup precedence
↔ failure taxonomy
```

---

# 83. No New Implementation Assumption Left To Task 2

Task 2 must NOT still have to choose:

```text
profile identity semantics
browser install command
port
timeout policy
cleanup order
readiness definition
redirect policy
golden update profile matching
```

Task 3 must NOT still have to choose:

```text
resource manifest schema
hash algorithm
font fallback policy
alpha oracle
golden RGBA relationship
```

Task 4 must NOT still have to choose:

```text
path grammar
containment algorithm
symlink/reparse policy
atomic write pattern
validate/inspect/update write semantics
.gitignore responsibility
```

If any remain:

```text
remediation incomplete
```

---

# 84. No Source Changes

This task MUST NOT modify:

```text
packages/* source
apps/* source
tests
fixtures
resource binaries
golden binaries
.gitignore
package.json
pnpm-lock.yaml
CI workflow source
database
migrations
```

Documentation/task/status only.

CI workflow will be changed by the appropriate implementation task after the
review gate opens.

---

# 85. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

Run any repository-native documentation consistency script.

No production test/build required for this documentation-only task unless
repository policy mandates it.

---

# 86. Independent Re-Review Requirement

After this remediation completes, DO NOT start Task 2.

Run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from the beginning.

The reviewer must NOT use this remediation completion report as proof.

Implementation gate opens only at:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# Completion Gate

This remediation is complete only if:

```text
[ ] H1 fully addressed
[ ] H2 fully addressed
[ ] H3 fully addressed
[ ] M1 fully addressed
[ ] M2 fully addressed
[ ] M3 fully addressed
[ ] M4 fully addressed
[ ] L1 fully addressed
[ ] Linux profile no longer depends on mutable runner label
[ ] Windows exact build is fingerprinted
[ ] profile ID changes when environment changes
[ ] profile registry schema exact
[ ] golden manifest profile binding exact
[ ] update flow exact for Linux
[ ] update flow exact for Windows
[ ] unknown environment refuses
[ ] path containment algorithm exact
[ ] reparse/symlink redirect rejected
[ ] Windows volume/case policy exact
[ ] missing parent algorithm exact
[ ] same-directory atomic write exact
[ ] TOCTOU boundary honest
[ ] Playwright exact dependency/install frozen
[ ] CI cache correctness not relied upon
[ ] fixed loopback server/port frozen
[ ] port collision behavior frozen
[ ] readiness frozen
[ ] redirects forbidden
[ ] timeout constants frozen
[ ] cleanup order frozen
[ ] cleanup precedence frozen
[ ] committed-frame bridge frozen
[ ] pre-encode RGBA oracle frozen
[ ] alpha sentinels frozen
[ ] validate fully writes nothing
[ ] inspect artifact-only writes
[ ] update golden-only writes
[ ] resource manifest exact
[ ] SHA-256 exact
[ ] provenance/license exact
[ ] WOFF2 font rules exact
[ ] fallback rejection exact
[ ] failure code union exact
[ ] operation mapping exhaustive
[ ] timeout stage mapping exact
[ ] `.artifacts` current-status wording corrected
[ ] Task4 `.gitignore` acceptance added
[ ] Phase5 plan synchronized
[ ] CURRENT_STATE gate still CLOSED
[ ] review not marked clean
[ ] no source/test/fixture/binary/manifest/lockfile/gitignore/CI changes
[ ] documentation gates pass
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Original Review Findings

Repeat the incoming review counts:

```text
Blocker: 0
High: 3
Medium: 4
Low: 1
```

## H1 — Environment Profiles

Report Linux/Windows fingerprint/profile/update behavior.

## H2 — Filesystem Security

Report realpath, ancestry, reparse/symlink, volume/case, atomic write and TOCTOU
rules.

## H3 — Browser / Server Lifecycle

Report exact Playwright install, cache policy, fixed server address, readiness,
timeouts, bridge and cleanup.

## M1 — Alpha / Encoder Oracle

Report pre-encode vs decoded actual and decoded actual vs golden checks plus
alpha sentinels.

## M2 — Read-Only Semantics

Report exact write ownership of validate/update/inspect.

## M3 — Resource / Font Integrity

Report manifest schema, SHA-256 timing, provenance and fallback rejection.

## M4 — Failure Taxonomy

Report exhaustive failure groups, timeout stages and cleanup precedence.

## L1 — Artifact Ignore Status

Report corrected current wording and Task 4 `.gitignore` requirement.

## Cross-Document Consistency

Report architecture/plan/review/current-state synchronization.

## Code / Dependencies

State exactly:

```text
No production code, tests, fixtures, resource binaries, golden binaries,
manifests, lockfiles, .gitignore, CI workflow, database or migrations were
changed.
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
No known remediation omission; independent review has not yet re-certified the
documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 1 applied. Re-run the independent documentation review. Do not begin implementation.**
