# Codex Task — Phase 5 Documentation Remediation Round 3
## Resolve Re-Review Findings H1–H5 and M1–M5

The independent Phase 5 documentation review was re-run from scratch after
Round 2.

Fresh review result:

```text
Blocker: 0
High:    5
Medium:  5
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL ten fresh findings together.

This is DOCUMENTATION ONLY.

Do NOT implement Phase 5 runtime/test harness code.

Do NOT add Playwright.

Do NOT add fixtures/resources/profiles/manifests/goldens/scripts/CI changes.

Do NOT modify `.gitignore`.

Do NOT modify production source, tests, package manifests, lockfile, database or
migrations.

After this remediation, re-run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from the beginning.

Implementation may begin only if the independent fresh review returns:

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
12. current root/workspace manifests only to verify versions/tooling
13. current CI workflows only to verify current state
14. `.gitignore`
15. current `apps/web` Next configuration files

Do not load unrelated future implementation areas.

---

# 2. Incoming Fresh Findings

Resolve exactly:

```text
H1 — profile fingerprint / registry selection incomplete
H2 — prepared harness / exact server contract incomplete
H3 — registry-backed safe identifier grammar missing
H4 — Resource Manifest V1 / manifest hash incomplete
H5 — Chromium raster launch/context contract incomplete

M1 — prepared-build failure code still ambiguous
M2 — failure taxonomy not operation-exhaustive
M3 — font coverage hash / exact CSS shorthand incomplete
M4 — unsupported-profile inspect behavior inconsistent
M5 — committed golden PNG signature behavior unspecified
```

Do not close the independent review result in this task.

---

# H1 — EXACT PROFILE ENTRY, FINGERPRINT, HASH GRAMMAR & SELECTION

# 3. Registry Entry Shape

Replace any loosely modeled profile schema with:

```ts
interface ImageValidationProfileRegistryV1 {
  readonly version: 1;
  readonly profiles:
    readonly ImageValidationProfileEntryV1[];
}

interface ImageValidationProfileEntryV1 {
  readonly profileId: string;
  readonly profileFingerprintSha256: string;

  readonly identity:
    | ImageValidationLinuxProfileIdentityV1
    | ImageValidationWindowsProfileIdentityV1;
}
```

There are NO other profile-entry fields in V1.

Unknown keys:

```text
profile_manifest_failure
```

---

# 4. Common Identity Fields

Conceptual common identity:

```ts
interface ImageValidationProfileIdentityCommonV1 {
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

  readonly rasterContractId:
    "pw-chromium-headless-v1";
}
```

---

# 5. Linux Identity

Exact Linux identity:

```ts
interface ImageValidationLinuxProfileIdentityV1
  extends ImageValidationProfileIdentityCommonV1 {
  readonly platform: "linux";

  readonly linuxContainerImage:
    Readonly<{
      repository: string;
      digest: string;
    }>;
}
```

No `tag` is part of canonical identity.

If a human-readable tag is mentioned in documentation, it is diagnostic only
and MUST NOT enter the registry V1 profile identity.

Forbidden:

```text
windowsIdentity
```

---

# 6. Windows Identity

Exact Windows identity:

```ts
interface ImageValidationWindowsProfileIdentityV1
  extends ImageValidationProfileIdentityCommonV1 {
  readonly platform: "win32";

  readonly windowsIdentity:
    Readonly<{
      release: string;
      version: string;
      build: string;
    }>;
}
```

Forbidden:

```text
linuxContainerImage
```

---

# 7. `profileId` Is NOT A Fingerprint Input

The ONLY fingerprint input is:

```text
entry.identity
```

Do NOT include:

```text
profileId
profileFingerprintSha256
```

in the fingerprint input.

---

# 8. Canonical Profile Identity Serialization

Define one recursive canonical JSON serializer for profile identity:

```text
strings:
  exact JSON string encoding of the original string

numbers:
  JSON finite-number representation

booleans:
  JSON true/false

objects:
  keys lexicographically ascending by Unicode code-unit order
  only schema-permitted keys

arrays:
  preserve existing canonical order

undefined:
  forbidden

null:
  forbidden unless a schema explicitly permits null
```

Profile identities contain no nullable fields.

Serialize with:

```text
JSON.stringify(canonicalizedIdentity)
```

equivalent compact JSON:

```text
no insignificant whitespace
no BOM
no trailing LF
UTF-8 bytes
```

---

# 9. Fingerprint

Exactly:

```text
profileFingerprintSha256 =
SHA-256(canonical identity UTF-8 bytes)
```

Representation:

```text
^[a-f0-9]{64}$
```

Then:

```text
profileId =
identity.platform
+ "-x64-"
+ profileFingerprintSha256.slice(0, 12)
```

Examples:

```text
linux-x64-0123456789ab
win32-x64-0123456789ab
```

Committed:

```text
profileFingerprintSha256
profileId
```

must equal their recomputed values.

Otherwise:

```text
profile_manifest_failure
```

---

# 10. SHA Grammar

Every bare SHA-256 hex field MUST match:

```text
^[a-f0-9]{64}$
```

This includes at minimum:

```text
profileFingerprintSha256
resourceManifestSha256
resource file sha256
golden file sha256
requiredCodePointsSha256
prepared source identity
prepared build identity if present
```

Uppercase hex is invalid.

---

# 11. OCI Digest Grammar

Linux image digest MUST match exactly:

```text
^sha256:[a-f0-9]{64}$
```

Repository string:

```text
non-empty
contains no whitespace/control characters
```

The launcher uses:

```text
<repository>@<digest>
```

No tag-only execution.

---

# 12. `osIdentity` Grammar

`osIdentity` for both platforms MUST match:

```text
^sha256:[a-f0-9]{64}$
```

Linux derivation remains from the exact immutable Linux identity object frozen
in Round 2.

Windows derivation remains from the exact Windows identity object frozen in
Round 2.

---

# 13. Windows Probe Strings Are NEVER Normalized

Identity input uses EXACT raw returned values from:

```text
os.release()
os.version()
```

after only validating:

```text
typeof === "string"
length >= 1
no NUL
```

Do NOT:

```text
trim
case-fold
Unicode-normalize
replace whitespace
sanitize
canonicalize human text
```

before identity hashing or exact registry comparison.

`build` is the exact third dot-separated component from raw `os.release()` and
must match:

```text
^[0-9]+$
```

Diagnostic display may sanitize/control-limit the string separately.

Diagnostic sanitization MUST NOT alter identity.

---

# 14. Registry Uniqueness

Registry validation MUST reject:

```text
duplicate profileId
duplicate profileFingerprintSha256
duplicate canonical identity
```

All are:

```text
profile_manifest_failure
```

---

# 15. Runtime Profile Selection — Exact One

For the current runtime:

1. derive the current canonical identity,
2. derive full fingerprint,
3. derive expected profileId,
4. find registry entry satisfying ALL:
   ```text
   profileFingerprintSha256 exact
   profileId exact
   identity deep-equal canonical value
   ```
5. result count MUST be exactly 1.

```text
0 matches
→ unsupported_environment

>1 matches
→ profile_manifest_failure
```

Do not select by:

```text
prefix
platform only
nearest version
profileId alone
first match
```

---

# 16. Linux Handoff Selection

Linux launcher-supplied:

```text
APP_PROMO_IMAGE_VALIDATION_PROFILE_ID
APP_PROMO_IMAGE_VALIDATION_OCI_DIGEST
```

must match the exactly selected committed entry.

Digest mismatch:

```text
unsupported_environment
```

Duplicate registry ambiguity is still:

```text
profile_manifest_failure
```

---

# 17. Raster Contract Is Fingerprinted

Because browser launch/context options can affect rasterization, profile identity
contains:

```text
rasterContractId = "pw-chromium-headless-v1"
```

Changing the canonical launch/context contract requires:

```text
new rasterContractId
→ new profile fingerprint
→ new profileId
→ reviewed profile/golden update
```

Do not reuse `pw-chromium-headless-v1` after semantic launch/context changes.

---

# H2 — EXACT PREPARED NEXT HARNESS / SERVER CONTRACT

# 18. Prepared Output Model

Canonical Phase 5 web harness is:

```text
standard Next.js production `.next` build
created by `next build`
served by `next start`
```

Do NOT use:

```text
next dev
standalone custom Node server
custom webpack dev server
another HTTP framework
```

for the canonical validation path.

---

# 19. Prepare Command

Root command remains:

```text
pnpm image:validate:prepare
```

Its private Node orchestration MUST run, semantically:

```text
cwd = canonicalRepoRoot/apps/web

pnpm exec next build
```

with required environment overlay:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
APP_PROMO_IMAGE_VALIDATION_BUILD=1
TZ=UTC
```

Do not use shell-specific inline-env syntax as the implementation contract.

The private Node launcher passes these values in `child_process` environment.

---

# 20. Exact Next Configuration Input

During THIS remediation, inspect the current `apps/web` repository and write the
EXACT existing Next configuration file path into the canonical architecture doc.

Rules:

```text
if exactly one supported Next config exists:
  record its exact repo-relative path

if none exists:
  explicitly state "no Next config file is present"

if multiple competing Next config files exist:
  remediation FAILS
  report blocker
```

Do NOT leave:

```text
next.config.*
```

as an active canonical wildcard after this task.

---

# 21. Source Identity Scope

Freeze `repositorySourceIdentitySha256` as a content hash over a canonical file
inventory.

Source inventory includes ALL regular files under these trees:

```text
apps/web/app/
packages/browser-live-preview/src/
packages/scene-renderer/src/
packages/template-engine/src/
packages/template-schema/src/
```

Plus these fixed files:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
tsconfig.base.json
turbo.json
apps/web/package.json
apps/web/tsconfig.json
packages/browser-live-preview/package.json
packages/scene-renderer/package.json
packages/template-engine/package.json
packages/template-schema/package.json
```

Plus the EXACT Next config file discovered in Section 20 if one exists.

No generated directories.

No `node_modules`.

No `.next`.

No `.artifacts`.

No tests/docs/resources/goldens in this source-identity hash.

Resource identity is bound separately by `resourceManifestSha256`.

---

# 22. Source Inventory Entry

For each included regular file:

```ts
interface PreparedSourceIdentityEntryV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

Rules:

```text
path:
  repository-relative
  POSIX `/`
  no leading slash
  exact case from repository path

byteLength:
  integer >= 0

sha256:
  lowercase 64-hex raw-file SHA-256
```

---

# 23. Source Inventory Ordering / Hash

Sort entries by:

```text
path ascending by Unicode code-unit order
```

Unique path required.

Canonical identity bytes:

```text
UTF-8 compact JSON of the sorted entry array
using the same canonical object-key serializer as H1
no trailing LF
```

Then:

```text
repositorySourceIdentitySha256 =
SHA-256(canonical bytes)
```

---

# 24. Prepared Metadata Path

Exact:

```text
apps/web/.next/app-promo-image-validation/prepared.json
```

---

# 25. Prepared Metadata V1

Freeze:

```ts
interface ImageValidationPreparedBuildMetadataV1 {
  readonly version: 1;
  readonly validationBuild: true;

  readonly route:
    "/dev/image-output-validation";

  readonly readinessRoute:
    "/dev/image-output-validation/ready";

  readonly repositorySourceIdentitySha256: string;

  readonly nodeVersion: string;
  readonly nextVersion: string;

  readonly nextBuildId: string;
}
```

No optional fields.

Unknown keys rejected.

No timestamp.

No absolute path.

---

# 26. Prepared Metadata Write

`image:validate:prepare` writes `prepared.json` ONLY after:

```text
next build succeeds
`.next/BUILD_ID` exists and is a regular safe file
current source identity is computed
```

`nextBuildId` is the exact content of `.next/BUILD_ID` after validation and
trailing line-ending removal only.

No other normalization.

---

# 27. Prepared Build Verification Before Validate

Before server start, `image:validate` verifies:

```text
prepared.json exists
schema exact
validationBuild === true
route exact
readinessRoute exact
repositorySourceIdentitySha256 grammar valid
current recomputed source identity exact match
nodeVersion exact current process.version
nextVersion exact installed Next package version
.next/BUILD_ID safe-read
BUILD_ID exact metadata match
```

Any failure:

```text
prepared_build_failure
```

This is the ONLY code for unprepared/stale/mismatched prepared build.

This resolves M1.

---

# 28. Exact Server Command

Canonical server child:

```text
cwd =
  canonicalRepoRoot/apps/web

command semantics =
  pnpm exec next start
    --hostname 127.0.0.1
    --port 43175
```

Do not use:

```text
next dev
random port
0.0.0.0
existing developer server
```

---

# 29. Required Server Environment

Server child receives the harness process environment plus this REQUIRED
overlay:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
APP_PROMO_IMAGE_VALIDATION_BUILD=1
TZ=UTC
PORT=43175
HOSTNAME=127.0.0.1
```

Canonical correctness depends only on the listed values for Phase-5-specific
behavior.

The validation route MUST NOT read arbitrary environment variables to influence
pixels.

---

# 30. Validation Build Flag

The validation page and readiness route are enabled only when the build was
prepared with:

```text
APP_PROMO_IMAGE_VALIDATION_BUILD=1
```

Normal product build without the flag:

```text
/dev/image-output-validation
/dev/image-output-validation/ready
→ notFound / 404
```

The validation server is always a prepared build; no runtime bypass of a normal
production build is allowed.

---

# 31. Exact Readiness Endpoint

Freeze:

```text
GET http://127.0.0.1:43175/dev/image-output-validation/ready
```

Requirements:

```text
redirects disabled
HTTP status exactly 200
Content-Type starts with:
  application/json
```

Exact UTF-8 response body bytes:

```text
{"ready":true,"version":1}\n
```

Any different body/status/path/origin:

```text
server_readiness_failure
```

---

# 32. Readiness Route Ownership

Task 2 creates:

```text
apps/web/app/dev/image-output-validation/ready/route.ts
```

or the exact App Router equivalent if current repository conventions require the
same path.

It is validation-build-only.

It performs no browser/global access.

It performs no filesystem write.

---

# 33. Server Startup Sequence Remains Frozen

Retain the Round 2 sequence:

```text
root/bootstrap/profile/resources/prepared-build
→ browser-install verification
→ OS-temp run root
→ spawn Next child as sole port binder
→ readiness endpoint
→ browser launch
→ context
→ network interception
→ page
→ navigation
→ bridge version
→ validations
```

No pre-port probe.

---

# H3 — ONE SAFE IDENTIFIER / RELATIVE-PATH GRAMMAR

# 34. Canonical Identifier Grammar

All registry IDs use EXACT grammar:

```text
length: 1..128 ASCII characters

regex:
^[a-z0-9][a-z0-9._-]{0,127}$
```

This applies to:

```text
profileId
fixtureId
resourceId
```

Additional rejection:

```text
identifier ends with "."
identifier equals "." or ".."
```

Spaces are impossible by regex.

---

# 35. Windows Reserved Stem Rejection

For every identifier/path segment:

```text
stem =
substring before first "."
```

Reject case-insensitively:

```text
con
prn
aux
nul
com1
com2
com3
com4
com5
com6
com7
com8
com9
lpt1
lpt2
lpt3
lpt4
lpt5
lpt6
lpt7
lpt8
lpt9
```

Because the canonical grammar is lowercase, implementation may compare
lowercase directly.

---

# 36. Characters Implicitly Forbidden

The identifier regex therefore forbids:

```text
/
\
:
%
*
?
"
<
>
|
[
]
{
}
NUL
control characters
whitespace
glob syntax
```

Do NOT percent-decode identifiers.

---

# 37. Resource Relative Path

`relativePath` is NOT one identifier.

It is a POSIX-slash-separated sequence of safe segments:

```text
segment "/" segment ...
```

Rules:

```text
no leading slash
no trailing slash
no empty segment
no "."
no ".."
no backslash
each segment passes Sections 34–35
```

Maximum:

```text
path UTF-8 length <= 512 bytes
```

---

# 38. License Relative Path

If `licenseFile` is non-null, it follows the same relative-path grammar and must
resolve under:

```text
test/image-output-validation/resources/
```

No external license path.

---

# 39. Derived Golden Filename

Exactly:

```text
<fixtureId>--t<timeMs>.png
```

No caller override.

Because `timeMs` is nonnegative integer and fixtureId is safe, the filename is
safe.

Still validate final filename against the path policy.

---

# 40. Artifact Filename

Inspect suffixes only:

```text
<fixtureId>--t<timeMs>.actual.png
<fixtureId>--t<timeMs>.expected.png
<fixtureId>--t<timeMs>.diff.png
<fixtureId>--t<timeMs>.json
```

No other caller-provided filename.

---

# H4 — EXACT RESOURCE MANIFEST V1 / CANONICAL HASH

# 41. Resource Manifest Root

Exact path remains:

```text
test/image-output-validation/resources/manifest.json
```

Freeze:

```ts
interface ImageValidationResourceManifestV1 {
  readonly version: 1;
  readonly resources:
    readonly ImageValidationResourceEntryV1[];
}
```

No unknown top-level keys.

---

# 42. Common Resource Fields

Every entry:

```ts
interface ImageValidationResourceEntryCommonV1 {
  readonly resourceId: string;
  readonly relativePath: string;

  readonly sha256: string;
  readonly byteLength: number;

  readonly mimeType: string;

  readonly provenance: string;
  readonly licenseId: string;
  readonly licenseFile: string | null;
}
```

Requirements:

```text
resourceId safe identifier
relativePath safe relative path
sha256 lowercase 64-hex
byteLength integer >= 0
provenance non-empty
licenseId non-empty
licenseFile null or safe relative path
```

Identity strings are preserved exactly after type/non-empty validation.

---

# 43. Image Resource Entry

```ts
interface ImageValidationImageResourceV1
  extends ImageValidationResourceEntryCommonV1 {
  readonly kind: "image";
  readonly mimeType: "image/png";
}
```

No `font` field.

---

# 44. Device Resource Entry

```ts
interface ImageValidationDeviceResourceV1
  extends ImageValidationResourceEntryCommonV1 {
  readonly kind: "device";
  readonly mimeType: "image/png";
}
```

No `font` field.

---

# 45. Font Metadata V1

Freeze the previously undefined type:

```ts
interface ImageValidationFontMetadataV1 {
  readonly family:
    "AppPromoPhase5ValidationV1";

  readonly style: "normal";
  readonly weight: "400";
  readonly stretch: "normal";

  readonly requiredCodePoints:
    readonly string[];

  readonly requiredCodePointsSha256: string;
  readonly coverageProof: string;
}
```

No unknown keys.

---

# 46. Font Resource Entry

```ts
interface ImageValidationFontResourceV1
  extends ImageValidationResourceEntryCommonV1 {
  readonly kind: "font";
  readonly mimeType: "font/woff2";

  readonly font:
    ImageValidationFontMetadataV1;
}
```

Image/device entries MUST NOT contain `font`.

Font MUST contain it.

---

# 47. Resource Entry Union

```ts
type ImageValidationResourceEntryV1 =
  | ImageValidationImageResourceV1
  | ImageValidationDeviceResourceV1
  | ImageValidationFontResourceV1;
```

No other V1 kind.

No video resource in the exact pixel-golden resource manifest.

---

# 48. Resource Uniqueness

Reject:

```text
duplicate resourceId
duplicate normalized relativePath
```

Also reject a resource file path that aliases a `licenseFile` path when the
schema expects them to be distinct roles.

Failure:

```text
resource_integrity_failure
```

---

# 49. Resource Ordering

`resources` MUST be sorted:

```text
resourceId ascending by Unicode code-unit order
```

The restricted ASCII ID grammar makes this deterministic.

Unsorted committed manifest:

```text
resource_integrity_failure
```

Read-only validation does not rewrite.

---

# 50. Required Code-Point Ordering

Within font metadata:

```text
requiredCodePoints
```

must already be:

```text
unique
numeric Unicode scalar ascending
```

with exact uppercase grammar:

```text
^U\+[0-9A-F]{4,6}$
```

Reject surrogate scalar values and values above U+10FFFF.

---

# 51. Canonical Resource Manifest Serialization

The `resourceManifestSha256` is NOT raw checkout-file bytes.

Algorithm:

1. parse JSON,
2. reject unknown keys/schema errors,
3. validate canonical resource ordering,
4. validate required-code-point ordering,
5. recursively canonicalize object keys lexicographically,
6. preserve already-canonical arrays,
7. serialize compact JSON with:
   ```text
   JSON.stringify(canonicalValue)
   ```
8. encode UTF-8:
   ```text
   no BOM
   no trailing LF
   ```
9. SHA-256 bytes,
10. lowercase 64-hex.

This exact digest is:

```text
resourceManifestSha256
```

used by profile fingerprints and golden manifests.

---

# 52. Manifest File Formatting Is Not The Hash Contract

The checked-in `manifest.json` MAY use repository-standard pretty JSON for
reviewability.

Hashing always uses the canonical parsed-data serialization from Section 51.

Therefore Git line-ending/pretty-print differences cannot change
`resourceManifestSha256`.

---

# 53. Resource File Hash

Individual resource `sha256` still covers:

```text
raw resource file bytes
```

not canonicalized data.

---

# H5 — EXACT CHROMIUM LAUNCH / CONTEXT RASTER CONTRACT

# 54. Raster Contract Version

Freeze:

```text
rasterContractId =
"pw-chromium-headless-v1"
```

It is in the profile identity.

Changing any semantic launch/context option below REQUIRES a new raster contract
ID.

---

# 55. Browser Executable

Use ONLY Playwright's bundled Chromium resolved by:

```text
chromium.executablePath()
```

and installed by the frozen Playwright Chromium install process.

Do NOT use:

```text
system Chrome
Edge
custom executablePath
channel="chrome"
channel="msedge"
```

---

# 56. Headless Mode Selection

Canonical:

```text
chromium.launch
headless = true
channel omitted
```

This uses Playwright's bundled default headless Chromium/headless-shell path for
the exact pinned Playwright version.

Do NOT opt into another branded/channel headless mode.

---

# 57. Custom Chromium Args

Canonical custom args list is EXACTLY:

```ts
[]
```

No additional custom Chromium arguments.

Specifically do NOT pass:

```text
--enable-gpu
--disable-gpu
--use-gl=...
--use-angle=...
--force-device-scale-factor=...
--font-render-hinting=...
```

Phase 5 relies on the pinned bundled Chromium's default headless raster path.

This avoids cross-version custom-flag behavior becoming an untracked profile
dimension.

---

# 58. Launch Options

Freeze the semantic launch options:

```ts
{
  headless: true,
  chromiumSandbox: false,
  ignoreDefaultArgs: false,
  args: [],
  timeout: BROWSER_LAUNCH_TIMEOUT_MS
}
```

Additionally:

```text
channel omitted
executablePath omitted
slowMo omitted/0
proxy omitted
```

Browser runtime temp environment follows the canonical OS-temp run-root policy.

Do not use persistent context.

---

# 59. Browser Launch Timeout

Add/freeze:

```text
BROWSER_LAUNCH_TIMEOUT_MS = 15_000
BROWSER_CONTEXT_TIMEOUT_MS = 10_000
PAGE_SETUP_TIMEOUT_MS = 10_000
```

These are safety ceilings, not performance budgets.

---

# 60. Browser Context Options

Freeze exact semantic context options:

```ts
{
  acceptDownloads: false,
  bypassCSP: false,

  colorScheme: "light",
  contrast: "no-preference",
  reducedMotion: "no-preference",

  deviceScaleFactor: 1,

  hasTouch: false,
  isMobile: false,
  javaScriptEnabled: true,

  locale: "en-US",
  timezoneId: "UTC",

  offline: false,
  permissions: [],

  serviceWorkers: "block",

  viewport: {
    width: 1280,
    height: 720
  },

  screen: {
    width: 1280,
    height: 720
  }
}
```

Do NOT set a custom user-agent.

The pinned Chromium version determines UA.

Do NOT set geolocation.

Do NOT record video/tracing/HAR during authoritative validation.

---

# 61. Context Option Defaults Must Not Be Implicit Where Frozen

The options in Section 60 MUST be passed explicitly where Playwright exposes
them.

Fields intentionally omitted are frozen as:

```text
baseURL omitted
extraHTTPHeaders omitted
httpCredentials omitted
proxy omitted
storageState omitted
userAgent omitted
geolocation omitted
recordVideo omitted
```

No implementation may choose them ad hoc.

---

# 62. Raster Contract / Profile Coupling

Profile identity plus exact browser version plus `rasterContractId` is the
authoritative declaration of raster environment.

Do NOT claim:

```text
cross-browser pixel identity
cross-profile pixel identity
```

Linux/Windows remain separate.

---

# M1 — PREPARED BUILD FAILURE CODE

# 63. Add One Exact Failure Code

Add internal code:

```text
prepared_build_failure
```

This code is used for ALL validation of prepared harness metadata/build identity
before server spawn.

Remove active wording that allows:

```text
server_readiness_failure
or another future code
```

for this class.

---

# 64. Prepared Build Failures

Map ALL to:

```text
prepared_build_failure
```

including:

```text
prepared.json missing
prepared.json unreadable after safe filesystem read succeeded semantically but
JSON/schema invalid
validationBuild != true
route mismatch
readinessRoute mismatch
source identity mismatch
Node version mismatch
Next version mismatch
BUILD_ID missing
BUILD_ID mismatch
normal product build supplied instead of validation build
prepared validation route omitted from the built route tree when detectable
```

Raw filesystem inability to safely open/read the metadata remains:

```text
filesystem_path_failure
or
filesystem_read_failure
```

according to the filesystem layer.

Once bytes are safely read, prepared-build semantic invalidity is
`prepared_build_failure`.

---

# M2 — EXHAUSTIVE OPERATION → CODE / STAGE TABLE

# 65. One Primary Mapping

Add one authoritative table covering EVERY Phase 5 harness operation.

No operation may have two possible primary codes after precedence is applied.

At minimum freeze the following.

---

# 66. Repository / Bootstrap Operations

| Operation | Primary failure |
|---|---|
| repository root discovery fails | `filesystem_path_failure` |
| sentinel missing/wrong type/redirected | `filesystem_path_failure` |
| bootstrap metadata path redirected/wrong type | `filesystem_path_failure` |
| bootstrap file read I/O fails | `filesystem_read_failure` |

---

# 67. Profile Registry Operations

| Operation | Primary failure |
|---|---|
| profiles JSON syntax invalid | `profile_manifest_failure` |
| profiles schema/unknown key invalid | `profile_manifest_failure` |
| hash/digest grammar invalid | `profile_manifest_failure` |
| derived profileId/fingerprint mismatch | `profile_manifest_failure` |
| duplicate ID/fingerprint/identity | `profile_manifest_failure` |
| >1 exact runtime match | `profile_manifest_failure` |
| 0 exact runtime matches | `unsupported_environment` |
| Linux launcher digest/profile handoff mismatch | `unsupported_environment` |
| Windows exact runtime identity has no profile | `unsupported_environment` |

---

# 68. Resource Manifest / Resource Operations

| Operation | Primary failure |
|---|---|
| resource manifest JSON/schema/order invalid | `resource_integrity_failure` |
| resource ID/path duplicate | `resource_integrity_failure` |
| resource manifest canonical hash invalid/mismatch | `resource_integrity_failure` |
| resource file missing after safe path resolution | `resource_integrity_failure` |
| resource byteLength mismatch | `resource_integrity_failure` |
| resource raw SHA mismatch | `resource_integrity_failure` |
| provenance/license fields invalid | `resource_integrity_failure` |
| font metadata/codepoint/coverage proof invalid | `resource_integrity_failure` |
| font runtime load/check/Task4 prepareFont failure | `browser_resource_failure` |
| image/device Task4 preparation failure | `browser_resource_failure` |

Raw unsafe path/read I/O keeps filesystem-layer codes.

---

# 69. Prepared Harness Operations

| Operation | Primary failure |
|---|---|
| prepared semantic metadata invalid/stale | `prepared_build_failure` |
| fixed server port bind reports EADDRINUSE | `server_port_in_use` |
| server child exits before readiness otherwise | `server_start_failure` |
| server alive but readiness contract not met by deadline | `server_readiness_failure` |
| readiness wrong status/body/path/redirect | `server_readiness_failure` |

---

# 70. Browser Installation / Startup Operations

| Operation | Primary failure |
|---|---|
| Playwright package/browser executable/revision verification fails | `browser_installation_failure` |
| chromium launch throws/fails/times out | `browser_launch_failure` |
| browser context creation fails/times out | `browser_context_failure` |
| interception/init-script/page bootstrap fails/times out | `page_setup_failure` |
| navigation timeout/wrong origin/path/redirect/HTTP failure | `navigation_failure` |
| bridge missing/version mismatch | `page_setup_failure` |

---

# 71. Capture Pipeline Operations

| Operation | Primary failure |
|---|---|
| Engine compile fails | `compile_failure` |
| resolve fails | `resolve_failure` |
| renderer fails | `renderer_failure` |
| browser resource provider/taint/font/media resource fails | `browser_resource_failure` |
| committed document/time/receipt is stale/mismatched | `stale_frame_failure` |
| frame commit deadline exceeded | `operation_timeout`, stage `frame_commit` |
| `getImageData` non-resource browser failure | `capability_failure` |
| `toBlob` throws/null/encoder operation fails | `encode_failure` |
| encode deadline exceeded | `operation_timeout`, stage `encode` |
| actual Blob MIME != `image/png` | `mime_mismatch` |
| actual PNG signature invalid | `png_signature_mismatch` |
| actual PNG decode fails | `decode_failure` |
| decode deadline exceeded | `operation_timeout`, stage `decode` |
| decoded actual dimensions mismatch receipt | `dimension_mismatch` |
| alpha sentinel mismatch | `alpha_mismatch` |
| preEncode RGBA != decoded actual RGBA | `encode_decode_pixel_mismatch` |
| decoded actual != decoded golden | `pixel_golden_mismatch` |

---

# 72. Golden Operations

| Operation | Primary failure |
|---|---|
| golden manifest safe read I/O fails | `filesystem_read_failure` |
| golden manifest JSON/schema/order/binding invalid | `golden_manifest_failure` |
| required golden entry/file missing | `golden_missing` |
| golden raw SHA mismatches manifest | `golden_manifest_failure` |
| golden PNG signature invalid | `golden_manifest_failure` |
| golden PNG decode fails | `golden_manifest_failure` |
| golden decoded dimensions disagree with manifest | `golden_manifest_failure` |

This resolves M5.

`png_signature_mismatch` is reserved for the newly encoded ACTUAL PNG only.

---

# 73. Filesystem Write Operations

| Operation | Primary failure |
|---|---|
| traversal/reparse/symlink/volume/type/containment violation | `filesystem_path_failure` |
| safe read I/O fails | `filesystem_read_failure` |
| temp create/write/fsync/rename/update/inspect write fails | `filesystem_write_failure` |

---

# 74. Cleanup Operations

Canonical precedence:

```text
primary failure exists
→ primary remains

no primary + any cleanup failure/timeout
→ cleanup_failure
```

Cleanup stage is recorded as safe secondary metadata.

---

# 75. Command Total Timeout

If the global:

```text
COMMAND_TOTAL_TIMEOUT_MS
```

expires and no more specific frozen timeout owner has already produced a primary
failure:

```text
operation_timeout
stage = command_total
```

A specific stage failure that occurred first wins.

---

# M3 — FONT COVERAGE HASH / EXACT CSS CHECK

# 76. Required Code-Point Serialization

`requiredCodePoints` remains:

```text
unique
uppercase U+XXXX..U+XXXXXX
numeric scalar ascending
```

Canonical bytes for its hash:

```text
UTF-8(
  requiredCodePoints.join("\n")
  + "\n"
)
```

There IS a final LF.

No BOM.

No CRLF.

Then:

```text
requiredCodePointsSha256 =
SHA-256(canonical bytes)
```

lowercase 64-hex.

---

# 77. Coverage Proof

Exactly:

```text
"reviewed-cmap:"
+ fontResourceSha256
+ ":"
+ requiredCodePointsSha256
```

No additional whitespace.

No uppercase SHA.

---

# 78. Exact Font Fixture Family / Descriptors

Freeze:

```text
family = "AppPromoPhase5ValidationV1"
style = "normal"
weight = "400"
stretch = "normal"
```

The selected WOFF2 face must correspond to this exact descriptor set.

---

# 79. Exact `document.fonts.check` Shorthand

Use EXACT CSS font shorthand:

```text
normal 400 16px "AppPromoPhase5ValidationV1"
```

No fallback family is appended.

The omitted shorthand dimensions use CSS defaults:

```text
font-variant = normal
font-stretch = normal
line-height = normal
```

`stretch = normal` is separately required by the FontFace manifest descriptor.

---

# 80. Runtime Font Check

Exactly:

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

after:

```text
FontFace.load()
document.fonts.add(face)
document.fonts.ready
```

and before capture.

---

# 81. Fixture Descriptor Match

Task 3 must inspect the actual TemplateV1/Scene Engine text-layer fields
available in the current frozen contract.

The deterministic fixture MUST explicitly set every exposed font-selection
dimension so it resolves to:

```text
family AppPromoPhase5ValidationV1
weight 400
style normal if exposed
stretch normal if exposed
```

If style/stretch are NOT exposed by the current Template/Renderer contract:

```text
do not invent new schema fields
document them as browser/FontFace normal defaults for this fixture
```

Any exposed descriptor mismatch:

```text
browser_resource_failure
```

---

# 82. Glyph Coverage Failure

Any mismatch in:

```text
requiredCodePoints
requiredCodePointsSha256
coverageProof
font resource SHA
descriptor
document.fonts.check
Task4 prepareFont
```

is:

```text
browser_resource_failure
```

during fixture execution or:

```text
resource_integrity_failure
```

during pre-browser manifest/resource preflight, according to M2 table.

Golden comparison does not run.

---

# M4 — UNSUPPORTED PROFILE INSPECT POLICY

# 83. Inspect Requires Exact Canonical Profile

Freeze:

```text
image:validate
image:validate:update
image:validate:inspect
```

ALL require exactly one committed matching runtime profile.

There is NO profileless inspect mode in Phase 5 V1.

---

# 84. Unsupported Environment

For all three commands:

```text
0 matching runtime profiles
→ unsupported_environment
```

Behavior:

```text
no browser launch
no server launch
no `.artifacts` write
no golden read/write beyond metadata needed for preflight
```

---

# 85. Why Inspect Is Not Profileless

Inspect artifacts include:

```text
actual
expected
diff
```

and therefore only make sense against a canonical expected profile.

Phase 5 V1 does not create exploratory pixel artifacts for unknown platforms.

A future diagnostic mode would require documentation review.

---

# 86. Inspect Artifact Root

Remains:

```text
.artifacts/image-output-validation/<profileId>/
```

Because exact profile is mandatory.

No:

```text
unknown/
profileless/
local/
```

fallback directory.

---

# M5 — COMMITTED GOLDEN PNG BYTE VALIDATION

# 87. Golden Validation Order

For each committed expected golden:

```text
1. safe filesystem path/leaf validation
2. safe read raw bytes
3. raw-byte SHA-256 equals manifest entry
4. PNG signature bytes exact
5. decode PNG
6. decoded width/height equals golden manifest
7. use decoded RGBA as expected oracle
```

---

# 88. Golden Failure Mapping

Freeze:

```text
golden SHA mismatch
→ golden_manifest_failure

golden PNG signature mismatch
→ golden_manifest_failure

golden PNG decode failure
→ golden_manifest_failure

golden decoded dimensions != manifest
→ golden_manifest_failure
```

Do NOT use:

```text
png_signature_mismatch
decode_failure
dimension_mismatch
```

for COMMITTED golden corruption.

Those codes describe actual output/runtime pipeline failures where frozen.

---

# 89. Actual PNG Mapping Remains Distinct

Newly encoded actual:

```text
wrong MIME
→ mime_mismatch

bad PNG signature
→ png_signature_mismatch

valid signature but decode fails
→ decode_failure

decoded dimensions mismatch receipt
→ dimension_mismatch
```

No ambiguity.

---

# CROSS-DOCUMENT SYNCHRONIZATION

# 90. Architecture Document

Update:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

with ALL H1–H5 and M1–M5 decisions.

This remains the primary Phase 5 technical authority.

---

# 91. Phase 5 Plan

Synchronize Task 2–5 acceptance criteria.

Task 2 MUST own/test:

```text
profile identity exact schema/fingerprint/selection
prepared source identity
prepared metadata
exact Next build/start/readiness contract
identifier grammar implementation used by early registry parsing
exact Chromium launch/context raster contract
prepared_build_failure
startup failure mappings
```

Task 3 MUST own/test:

```text
exact Resource Manifest V1
manifest canonical hash
font metadata/hash/shorthand
fixtures/resources
```

Task 4 MUST own/test:

```text
Golden Manifest V1
golden raw SHA/signature/decode integrity
inspect exact-profile rule
safe writer/commands
initial golden generation
```

Task 5 MUST harden:

```text
all exhaustive operation mappings
Linux CI profile
cross-profile diagnostics
launch/context fingerprint enforcement
prepared-build immutability
cleanup
```

No circular prerequisite.

---

# 92. Documentation Review File

Preserve latest incoming independent result:

```text
Blocker: 0
High: 5
Medium: 5
Low: 0
```

Mark only:

```text
Round 3 remediation applied
independent re-review NOT YET RUN
implementation gate CLOSED
```

Do NOT mark the findings independently closed.

---

# 93. CURRENT_STATE

After successful Round 3 application:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 0
High 5
Medium 5
Low 0

Documentation remediation Round 3 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 94. docs/index

Keep canonical Phase 5 docs AVAILABLE.

No implementation status change.

Index this task only if task-file indexing is current repository convention.

---

# 95. No Implementation Changes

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
CI workflows
database
migrations
```

Documentation/task/status only.

---

# PRE-SUBMISSION EXHAUSTIVE SELF-AUDIT

# 96. H1 Audit

Verify exact answer for:

```text
profile entry schema
identity-only fingerprint object
profileId excluded
fingerprint field excluded
canonical JSON bytes
64-hex grammar
OCI digest grammar
raw Windows identity strings
osIdentity grammar
registry duplicates
exact-one-match
rasterContractId coupling
```

---

# 97. H2 Audit

Verify:

```text
standard .next build
next build
next start
prepare cwd
server cwd
required env
exact Next config path/no-config statement
source inventory
source inventory hash
prepared metadata exact path/schema
BUILD_ID binding
readiness exact endpoint/status/body
prepared_build_failure exact
```

No Task 2 choice remains.

---

# 98. H3 Audit

Verify one safe grammar applies consistently to:

```text
profileId
fixtureId
resourceId
resource path segments
license path segments
golden filename
artifact filename
```

No Windows reserved-name ambiguity.

---

# 99. H4 Audit

Verify:

```text
Resource Manifest V1 exact union
font metadata exact
unknown keys
resource ordering
resource uniqueness
path uniqueness
codepoint ordering
canonical serialization
manifest hash
raw resource hash
```

---

# 100. H5 Audit

Verify exact:

```text
rasterContractId
bundled Chromium
headless true
no channel
no executablePath
no custom args
launch options
context options
viewport
screen
deviceScaleFactor
locale
timezone
reducedMotion
serviceWorkers
no tracing/video
```

No "software rendering" wording may imply an extra undocumented flag.

Active docs should say:

```text
pinned bundled headless Chromium default raster path under rasterContractId
```

rather than leaving GPU/SwiftShader switches open.

---

# 101. M1 Audit

Search all docs for unprepared-build behavior.

Exactly one semantic code:

```text
prepared_build_failure
```

after safe-read bytes exist.

---

# 102. M2 Audit

Every Phase 5 operation must be represented in the operation→primary-code table.

Audit at minimum:

```text
repo root
bootstrap read
profile parse
profile selection
resource parse
resource verification
prepared metadata
browser install
server bind/start/readiness
browser launch
context
interception/page
navigation
bridge
compile
resolve
renderer
resource
stale frame
getImageData
encode
actual MIME/signature/decode/dimension
alpha
roundtrip pixel
golden read/schema/SHA/signature/decode/dimension
pixel compare
filesystem write
cleanup
command timeout
```

No duplicate primary mapping.

---

# 103. M3 Audit

Verify exact bytes/string for:

```text
requiredCodePointsSha256
coverageProof
family
style
weight
stretch
document.fonts.check shorthand
fixture text
```

No unspecified CSS shorthand generation.

---

# 104. M4 Audit

Search active Phase 5 docs for:

```text
inspect on unsupported profile
profileless inspect
unknown Windows inspect allowed
```

Remove/replace all.

All validation commands require exact profile.

---

# 105. M5 Audit

Search active docs for committed golden signature/decode behavior.

Exactly:

```text
golden corruption
→ golden_manifest_failure
```

Actual output codes remain separate.

---

# 106. Round 1 + Round 2 Regression Audit

Re-check all earlier remediation decisions remain valid, including:

```text
Linux launcher attestation
Windows Node probe
repo-root discovery
bootstrap allowlist
final-leaf safety
prebuilt/read-only split
OS-temp runtime state
Task2–5 dependency order
sole port binder/startup order
pre-encode alpha oracle
Golden Manifest V1
timeout precedence
font coverage proof
validate/update/inspect separation
atomic writer
Task4 .gitignore requirement
```

---

# 107. Web-Standards / Tooling Verification

Verify current public documentation for the chosen tooling model:

```text
Playwright bundled Chromium launch semantics
Playwright browser context fixed viewport/deviceScaleFactor/locale/timezone
Next `next build`
Next `next start --hostname --port`
```

Use authoritative sources if web access is available.

Do NOT copy large external text into project docs.

Do NOT alter frozen decisions based on a blog/community post when primary docs
are available.

---

# 108. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

Run repository-native docs consistency checks.

---

# 109. Independent Re-Review

After remediation:

DO NOT start Task 2.

Run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from scratch.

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

Round 3 is complete only if:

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
[ ] M5 fully addressed
[ ] profile fingerprint object exact
[ ] profileId excluded from fingerprint
[ ] profile uniqueness/exact-one-match exact
[ ] raw Windows identity policy exact
[ ] SHA/digest grammars exact
[ ] raster contract fingerprinted
[ ] Next build model exact
[ ] server command/cwd/env exact
[ ] actual Next config status frozen
[ ] source identity algorithm exact
[ ] prepared metadata exact
[ ] readiness exact
[ ] safe ID/path grammar exact
[ ] resource manifest union exact
[ ] resource canonical hash exact
[ ] Chromium launch args/options exact
[ ] context options exact
[ ] prepared_build_failure exact
[ ] operation taxonomy exhaustive
[ ] codepoint hash exact
[ ] CSS shorthand exact
[ ] unsupported inspect forbidden
[ ] golden signature mapping exact
[ ] Round1/2 decisions preserved
[ ] review remains uncertified
[ ] implementation gate remains CLOSED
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
Medium: 5
Low: 0
```

## H1 — Profile Fingerprint / Selection

Report exact entry/identity schema, canonical bytes, hash grammar, uniqueness and
exact-one-match.

## H2 — Prepared Harness / Server Contract

Report prepared output, commands, cwd/env, exact Next config status,
source-identity algorithm, metadata and readiness contract.

## H3 — Safe Identifier Grammar

Report exact regex, Windows reserved-name rule and relative-path application.

## H4 — Resource Manifest V1

Report union schema, font metadata, sorting, uniqueness and canonical hash.

## H5 — Chromium Raster Contract

Report rasterContractId, bundled browser, launch args/options and context
options.

## M1 — Prepared Build Failure

Confirm one exact `prepared_build_failure` mapping.

## M2 — Exhaustive Failure Mapping

Confirm every Phase 5 operation has one primary code/stage.

## M3 — Font Hash / CSS Check

Report requiredCodePoints serialization, hash, coverageProof and exact
`document.fonts.check` shorthand.

## M4 — Unsupported Inspect

Confirm inspect requires an exact committed profile and has no profileless mode.

## M5 — Golden PNG Validation

Report golden SHA/signature/decode/dimension order and
`golden_manifest_failure` mapping.

## Round 1 / Round 2 Regression Check

## Cross-Document / Task Ownership

## Tooling Verification

Report authoritative Playwright/Next verification if performed.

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

For successful Round 3 application:

```text
No known Round 3 remediation omission; independent review has not yet
re-certified the documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 3 applied. Re-run the independent documentation review. Do not begin implementation.**
