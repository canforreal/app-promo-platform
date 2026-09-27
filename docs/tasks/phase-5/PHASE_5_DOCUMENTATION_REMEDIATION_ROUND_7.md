# Codex Task — Phase 5 Documentation Remediation Round 7
## Resolve B1, H1–H3, M1–M3 With Exact Bootstrap / Projection / Ownership Contracts

Fresh independent review result:

```text
Blocker: 1
High:    3
Medium:  3
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL seven fresh findings together.

This is DOCUMENTATION ONLY.

Do NOT begin Phase 5 implementation.

Do NOT add Playwright.

Do NOT add scripts, fixtures, resources, profiles, manifests, goldens or CI
changes.

Do NOT modify `.gitignore`, package manifests, lockfile, production source,
tests, database or migrations.

After this remediation, re-run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from the beginning.

Implementation may begin only if the fresh independent review returns:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 1. Primary-Source Verification Required

Before editing, verify the relevant current platform behavior against primary
documentation.

Required sources:

```text
Docker container run / --cidfile:
https://docs.docker.com/reference/cli/docker/container/run/

Docker inspect:
https://docs.docker.com/reference/cli/docker/inspect/

Docker image inspect:
https://docs.docker.com/reference/cli/docker/image/inspect/

Docker CLI formatting:
https://docs.docker.com/engine/cli/formatting/

Docker image digests:
https://docs.docker.com/reference/cli/docker/image/ls/

Playwright BrowserType:
https://playwright.dev/docs/api/class-browsertype

Playwright Browser:
https://playwright.dev/docs/api/class-browser

Playwright browsers:
https://playwright.dev/docs/browsers
```

Verified design basis:

```text
- Docker can launch by immutable repository@sha256:digest.
- `docker image inspect` exposes the local resolved image ID.
- `docker inspect --format` can extract exact object fields.
- Docker inspect formatting supports `.Image`.
- `--cidfile` is intended for automation ownership.
- Playwright exposes bundled browser executablePath().
- Playwright Browser exposes browser.version().
```

Do not rely on undocumented Playwright browser-revision internals.

---

# 2. Required Repository Reading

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
12. `packages/browser-live-preview/src/index.ts`
13. Task 3 Canvas adapter implementation/source:
    - `createDocumentCanvasEnvironmentV1`
    - `createBrowserDisplayCanvasTargetV1`
    - `createBrowserCanvasSurfaceFactoryV1`
14. Task 4 resource contracts/session/environment
15. Task 5 controller public contract/source
16. root/package manifests
17. `apps/web` build/runtime config
18. current CI workflows
19. `.gitignore`

Do not load unrelated future implementation areas.

---

# 3. Incoming Findings To Resolve

Resolve exactly:

```text
B1 — validation data is not delivered into the container

H1 — source projection still admits local secret files
H2 — Docker image ownership proof is not exact
H3 — no canonical first-profile bootstrap/probe flow

M1 — `.env` rejection has conflicting failure codes
M2 — Canvas target/surface adapter construction is not frozen
M3 — inspect mismatch artifact transfer / failure precedence is ambiguous
```

---

# PART A — TWO SEPARATE READ-ONLY INPUT PROJECTIONS

# 4. Source Projection And Validation Projection Are Distinct

Phase 5 now has TWO independently manifest-bound host projections:

```text
A. source projection
B. validation-input projection
```

They are mounted read-only at different container paths.

Do NOT mix their identity schemes.

---

# 5. Source Projection Purpose

Source projection contains ONLY code/build/tooling files needed to:

```text
install
build the four workspace packages
build the validation web route
run private Phase 5 tooling
```

It contains NO:

```text
profiles
fixture catalog
validation resources
goldens
host secrets
arbitrary local files
```

---

# 6. Validation-Input Projection Purpose

Validation-input projection contains ONLY canonical Phase 5 data needed by the
requested command:

```text
bootstrap environment spec
final profile registry when applicable
resource manifest + referenced resource/license files
fixture registry + referenced template/runtime files
active-profile goldens when applicable
```

It contains NO product source code.

---

# H1 — EXACT SOURCE-FILE MANIFEST, NO DIRECTORY SWEEP

# 7. Supersede Recursive "All Regular Files" Source Projection

REMOVE the active rule that scans recursive roots and automatically includes all
non-excluded regular files.

That model can include local secrets with otherwise innocuous filenames.

Phase 5 V1 source projection is now driven by an EXACT committed path manifest.

---

# 8. Source-File Manifest Path

Freeze future Task 2 path:

```text
scripts/image-validation/source-files.json
```

Task 2 creates it.

It is a private tooling manifest, not a product manifest.

---

# 9. Source-File Manifest Schema

Freeze:

```ts
interface ImageValidationSourceFilesManifestV1 {
  readonly version: 1;
  readonly files: readonly string[];
}
```

No optional fields.

Unknown keys rejected.

---

# 10. Source-File Manifest Path Rules

Every `files[]` entry:

```text
repository-relative
POSIX slash
no leading slash
no trailing slash
no empty segment
no "." / ".."
exact repository case
```

Every path MUST resolve under one of:

```text
apps/web/
packages/template-schema/
packages/template-engine/
packages/scene-renderer/
packages/browser-live-preview/
scripts/image-validation/
```

or equal one of these fixed root files:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
tsconfig.base.json
turbo.json
```

No other root is permitted.

---

# 11. Source Manifest Sorting / Uniqueness

`files` MUST be:

```text
non-empty
unique
lexicographic ascending by Unicode code-unit order
```

Unsorted/duplicate:

```text
prepared_build_failure
stage = source_projection
```

---

# 12. Source Secret-Deny Policy

Even if explicitly listed in `source-files.json`, reject any path whose basename
or extension matches the following V1 deny set.

Exact basename rules, case-insensitive:

```text
.env
.env.local
.env.production
.env.production.local
.env.development
.env.development.local
.env.test
.env.test.local

.npmrc
.netrc
.git-credentials

id_rsa
id_dsa
id_ecdsa
id_ed25519
```

Exact extension rules, case-insensitive:

```text
.pem
.key
.p12
.pfx
.jks
.keystore
```

Credential JSON basename patterns, case-insensitive:

```text
credentials.json
credentials.*.json
service-account.json
service-account.*.json
service_account.json
service_account.*.json
```

Also reject any path segment equal to:

```text
.git
node_modules
.next
dist
coverage
.turbo
.artifacts
```

This is a defense-in-depth check.

---

# 13. Unlisted Local Files Are Invisible, Not Errors

A regular local file under `apps/web` or a package that is NOT listed in
`source-files.json`:

```text
is not projected
is not hashed
is not visible in the container
```

It does NOT fail merely because it exists.

This is the primary defense against untracked local secrets.

If a newly added legitimate build input is missing from the manifest, the
projection build must fail until the manifest is intentionally updated.

---

# 14. Source Manifest Update Workflow

Task 2 may provide a PRIVATE developer helper that proposes a new
`source-files.json`.

However:

```text
proposal generation MUST NOT silently overwrite the committed manifest
ordinary validation MUST NOT auto-add files
```

Manifest changes are normal reviewed repository changes.

Do not depend on Git HEAD/tracked-state because the current repository workflow
may not have a usable HEAD.

---

# 15. Source Projection Exact Equality

Host source projection contains:

```text
source-files.json itself
+
exactly every path listed by source-files.json
```

No other file.

`repositorySourceIdentitySha256` covers exactly this visible set, including the
source-files manifest itself.

The source manifest does NOT list itself; it is a fixed bootstrap file that is
added by rule.

Therefore canonical visible set is:

```text
{ scripts/image-validation/source-files.json }
UNION
sourceFilesManifest.files
```

No ambiguity.

---

# 16. Source Projection Manifest

Retain the Round 6 projection manifest, but its file entries MUST now equal the
Section 15 set exactly.

Container-side enumeration verifies:

```text
visible source set
==
projection manifest set
==
repositorySourceIdentitySha256 set
```

---

# M1 — ONE `.env` FAILURE RULE

# 17. Remove The Old Prepared-Build `.env` Rule

Supersede any active text that maps `.env*` presence somewhere on the host to:

```text
prepared_build_failure
```

Unlisted host `.env*` files are invisible and harmless.

---

# 18. Canonical Forbidden-Source Failure

If `source-files.json` explicitly lists a file forbidden by Section 12:

```text
filesystem_path_failure
stage = source_projection
```

This is the ONLY Phase 5 `.env`/secret-path rejection mapping.

No second code.

---

# B1 — VALIDATION-INPUT PROJECTION

# 19. Validation Bootstrap Spec

Introduce a small committed bootstrap file that exists before the first final
profile can be created.

Future Task 2 path:

```text
test/image-output-validation/environment-bootstrap.json
```

Task 2 creates it.

It is NOT the final profile registry.

---

# 20. Environment Bootstrap Schema

Freeze:

```ts
interface ImageValidationEnvironmentBootstrapV1 {
  readonly version: 1;

  readonly platform: "linux";
  readonly arch: "x64";

  readonly linuxContainerImage:
    Readonly<{
      repository: string;
      digest: string;
    }>;

  readonly playwrightVersion: string;

  readonly locale: "en-US";
  readonly timezone: "UTC";
  readonly deviceScaleFactor: 1;

  readonly rasterContractId:
    "pw-chromium-headless-v1";
}
```

No optional fields.

Unknown keys rejected.

Digest:

```text
^sha256:[a-f0-9]{64}$
```

Repository must be the exact canonical fully-qualified repository string chosen
for the pinned image.

---

# 21. Host Pre-Launch Bootstrap

Before Docker starts, host safe-reads:

```text
environment-bootstrap.json
```

using host path/final-leaf rules.

This file is the authoritative source for:

```text
OCI repository
OCI digest
expected exact Playwright version
raster contract
fixed locale/timezone/DPR
```

It is sufficient to launch the FIRST profile probe even when:

```text
profiles.json
```

does not yet exist.

---

# 22. Normal Command Profile Bootstrap

For normal:

```text
validate
update
inspect
```

host additionally safe-reads:

```text
test/image-output-validation/profiles.json
```

BEFORE Docker launch.

Host verifies:

```text
registry schema
activeProfileId
active profile OCI repository/digest
playwrightVersion
rasterContractId
locale/timezone/deviceScaleFactor
```

all match the environment bootstrap.

Mismatch:

```text
profile_manifest_failure
stage = profile_bootstrap
```

Then:

```text
activeProfileId
OCI digest
```

used in Docker argv are taken from the validated final registry/bootstrap
agreement.

---

# 23. Validation-Input Projection Path

Host private run root contains:

```text
<host-run-root>/validation-input/
```

Container mount:

```text
READ-ONLY:
<host-run-root>/validation-input
→ /workspace/validation-input
```

No direct mount of:

```text
test/image-output-validation/
```

from the real repository.

---

# 24. Validation-Input Projection Manifest

Host creates outside the projected data tree:

```text
<host-run-root>/control/validation-input.json
```

Exact schema:

```ts
interface ImageValidationInputProjectionV1 {
  readonly version: 1;

  readonly command:
    | "profile-probe"
    | "validate"
    | "update"
    | "inspect";

  readonly activeProfileId: string | null;

  readonly files:
    readonly ImageValidationInputProjectionEntryV1[];

  readonly validationInputProjectionSha256: string;
}

interface ImageValidationInputProjectionEntryV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

No optional fields.

Unknown keys rejected.

---

# 25. Validation Projection Hash

`validationInputProjectionSha256` hashes canonical compact JSON of:

```text
version
command
activeProfileId
files
```

excluding:

```text
validationInputProjectionSha256
```

Rules:

```text
UTF-8
no BOM
no trailing LF
object keys lexicographic
files sorted path ascending
lowercase SHA-256
```

---

# 26. Fixed Validation Bootstrap Files

For ALL commands projection includes:

```text
test/image-output-validation/environment-bootstrap.json
```

For normal `validate/update/inspect` it also includes:

```text
test/image-output-validation/profiles.json
test/image-output-validation/resources/manifest.json
test/image-output-validation/fixtures/registry.json
```

`profile-probe` does NOT require final profiles/resources/fixtures.

---

# 27. Resource Projection Set

For normal commands, after safe parsing resource manifest, add EXACTLY:

```text
resource manifest
every resource file referenced by resource entries
every non-null licenseFile referenced by resource entries
```

No other file under resources directory.

---

# 28. Fixture Projection Set

After safe parsing fixture registry, add EXACTLY:

```text
fixture registry
every referenced templatePath
every referenced runtimePath
```

No other fixture file.

---

# 29. Golden Projection Set — Validate

For:

```text
validate
```

add exactly:

```text
goldens/<activeProfileId>/manifest.json
every PNG referenced by that manifest
```

Host first verifies active golden root policy before copying.

No sibling/inactive profile data.

---

# 30. Golden Projection Set — Inspect

For:

```text
inspect
```

same exact expected-golden input set as validate.

---

# 31. Golden Projection Set — Update

For:

```text
update
```

do NOT project committed golden PNGs or old golden manifest into the container.

Update does not depend on old-pixel equality.

The HOST write-back transaction remains responsible for validating the current
host golden root state before applying the staged replacement.

This eliminates old-golden input from update runtime.

---

# 32. Validation Projection File Rules

All projected files:

```text
host ancestry/final-leaf safe
regular file
not symlink/reparse
exact expected relative path
raw byteLength/SHA recorded
```

Container recursively enumerates `/workspace/validation-input` and requires:

```text
visible validation-input set
==
validation-input projection manifest set
```

Then recomputes every hash.

Failure:

```text
resource_integrity_failure
stage = validation_input_projection
```

unless path safety itself fails:

```text
filesystem_path_failure
```

---

# 33. Docker Mount Additions

Exact Docker input mounts now include:

```text
READ-ONLY source projection:
/workspace/input

READ-ONLY source projection manifest:
/workspace/control/projection.json

READ-ONLY validation-input projection:
/workspace/validation-input

READ-ONLY validation-input projection manifest:
/workspace/control/validation-input.json

READ-WRITE exchange:
/workspace/exchange

anonymous work volume:
/workspace/work
```

Original repository remains unmounted.

---

# 34. Container Bootstrap Paths

Inside authoritative tooling, canonical validation data root is:

```text
/workspace/validation-input/test/image-output-validation/
```

Container MUST NOT try to read canonical inputs from:

```text
/workspace/work/repo/test/image-output-validation/
```

unless Task 2 intentionally copies the verified validation-input projection into
a fixed internal read-only-equivalent staging location.

Preferred V1:

```text
read directly from /workspace/validation-input
```

Do not create a second mutable canonical copy.

---

# H3 — EXACT FIRST-PROFILE PROBE / ATTESTATION FLOW

# 35. New Bootstrap-Only Command

Freeze private root command:

```text
pnpm image:validate:profile-probe
```

This is local/test infrastructure only.

It does NOT:

```text
validate goldens
update goldens
inspect goldens
export product media
create public package API
```

---

# 36. Profile Probe Input

Host profile-probe reads only:

```text
environment-bootstrap.json
source-files.json
source projection
```

No `profiles.json` required.

No resources/fixtures/goldens required.

---

# 37. Profile Probe Container Lifecycle

Use the SAME:

```text
pinned OCI digest
source projection
CID ownership
dedicated network
install/build/browser preparation
network disconnect
zero-attached-network proof
rasterContractId
Chromium launch options
```

as normal authoritative validation.

Do not invent a second probe environment.

---

# 38. Profile Probe Measurements

After network lockdown:

```text
process.platform must equal "linux"
process.arch must equal "x64"

Node:
process.version

Playwright:
installed package version must equal bootstrap.playwrightVersion

Chromium executable:
chromium.executablePath()
safe-read raw executable bytes
SHA-256 lowercase 64-hex

Browser:
launch with exact pw-chromium-headless-v1 contract
browser.version()

osIdentity:
derive using the already-frozen immutable OCI repository/digest identity

locale/timezone/deviceScaleFactor/rasterContractId:
copy exact bootstrap values
```

Use only documented Playwright APIs for:

```text
executablePath()
browser.version()
```

---

# 39. Profile Environment Attestation

Probe writes staged non-authoritative result:

```text
.artifacts/image-output-validation/profile-probe/
```

through normal host exchange validation.

Exact payload file:

```text
environment-attestation.json
```

---

# 40. Environment Attestation Schema

Freeze:

```ts
interface ImageValidationEnvironmentAttestationV1 {
  readonly version: 1;

  readonly platform: "linux";
  readonly arch: "x64";

  readonly osIdentity: string;

  readonly linuxContainerImage:
    Readonly<{
      repository: string;
      digest: string;
    }>;

  readonly playwrightVersion: string;

  readonly chromiumExecutableSha256: string;
  readonly chromiumVersion: string;

  readonly nodeVersion: string;

  readonly locale: "en-US";
  readonly timezone: "UTC";
  readonly deviceScaleFactor: 1;

  readonly rasterContractId:
    "pw-chromium-headless-v1";

  readonly environmentBootstrapSha256: string;
}
```

No optional fields.

Unknown keys rejected.

---

# 41. Attestation Is Not A Final Profile

The final Phase 5 profile additionally binds:

```text
resourceManifestSha256
fixtureRegistrySha256
```

which do not belong to environment probe.

Therefore task ownership becomes:

```text
Task 2:
  implement profile-probe
  create/freeze environment bootstrap
  produce/review environment attestation capability

Task 3:
  create resource + fixture manifests
  run exact probe in approved environment
  combine verified attestation
    + resourceManifestSha256
    + fixtureRegistrySha256
  create final profiles.json
```

This is dependency-safe.

---

# 42. Final Profile Creation Algorithm

Task 3 creates profile identity from EXACT:

```text
environment attestation fields:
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

plus:
  resourceManifestSha256
  fixtureRegistrySha256
```

Then canonical profile fingerprint/profileId rules from earlier rounds apply.

No ad-hoc values.

---

# 43. Probe Does Not Auto-Commit Profile

`profile-probe` writes only a non-authoritative reviewed artifact.

It MUST NOT automatically modify:

```text
profiles.json
resource manifest
fixture registry
goldens
```

Task 3 explicitly consumes verified values into reviewed repository files.

---

# H2 — EXACT DOCKER IMAGE OWNERSHIP PROOF

# 44. Canonical Launch Reference

Define:

```text
launchReference =
bootstrap.linuxContainerImage.repository
+ "@"
+ bootstrap.linuxContainerImage.digest
```

Example shape:

```text
registry.example/name@sha256:<64hex>
```

---

# 45. Pre-Launch Local Image Resolution

Before `docker run`, host executes semantically:

```text
docker image inspect
  --format "{{.Id}}"
  <launchReference>
```

Capture:

```text
expectedImageId
```

Require:

```text
^sha256:[a-f0-9]{64}$
```

Failure to resolve exact digest image:

```text
unsupported_environment
stage = oci_launcher
```

---

# 46. RepoDigest Check

Also inspect:

```text
docker image inspect
  --format "{{json .RepoDigests}}"
  <launchReference>
```

Parse as JSON array.

Require exact canonical launch reference is present.

If absent:

```text
unsupported_environment
stage = oci_launcher
```

Do not launch by a different local tag.

---

# 47. Container Inspect Fields

After CID ownership proof, extract from exact CID:

```text
.Id
.Image
.Config.Image
.Name
.Config.Labels
```

using `docker container inspect --format` or full JSON parse.

---

# 48. Required Container Image Equality

Require ALL:

```text
container .Id
==
cidfile CID

container .Image
==
expectedImageId

container .Config.Image
==
launchReference

container .Name
==
"/" + expectedContainerName

labels.run-id
==
runId

labels.profile-id
==
expected profile ID
  OR bootstrap-probe sentinel ID for profile-probe
```

Normal commands use active profile ID.

Profile probe uses exact sentinel:

```text
profile-probe
```

as the profile-id label value.

---

# 49. Cleanup Authorization

Phase 5 may stop/remove a container ONLY after Section 48 passes.

If ANY ownership/image field mismatches:

```text
unsupported_environment
stage = oci_launcher
```

and Phase 5 MUST NOT issue stop/remove against that CID through the verified
ownership cleanup path.

Report that manual operator inspection may be required.

This is fail-safe cleanup authorization.

---

# 50. Why Both Image Checks Exist

```text
.Config.Image
```

proves Docker was asked to launch the pinned immutable reference.

```text
.Image
```

proves the container resolved to the exact pre-inspected local image ID.

Both are required.

---

# M2 — EXACT CANVAS ADAPTER CONSTRUCTION

# 51. No Parallel Canvas Adapter

Phase 5 MUST use the existing public Browser Live Preview Task 3 adapters.

Do NOT create an alternative:

```text
Canvas target implementation
surface factory implementation
DPR/backing helper stack
```

for authoritative validation.

---

# 52. Required Public Adapter Chain

The canonical same-realm chain is:

```text
createDocumentCanvasEnvironmentV1
→ createBrowserDisplayCanvasTargetV1
→ createBrowserCanvasSurfaceFactoryV1
→ Task 5 controller construction
```

During THIS documentation remediation:

1. inspect exact exported TypeScript signatures,
2. copy exact input/result shapes into the architecture doc where needed,
3. freeze exact call argument ownership/order,
4. do NOT guess conceptual parameters.

---

# 53. Dedicated Validation Canvas

Create exactly one dedicated:

```text
HTMLCanvasElement
```

per Task 5 controller.

It is caller-owned by the private validation page.

It is NOT:

```text
the React dev-preview Canvas
a screenshot of DOM chrome
a CSS-scaled presentation Canvas
```

It may remain detached if existing public adapters support detached Canvas.

If public target requires DOM attachment:

```text
attach in a validation-only hidden/non-transforming container
```

and document exact requirement from source.

Do not invent attachment if unnecessary.

---

# 54. Environment Construction

Use the exact current signature of:

```text
createDocumentCanvasEnvironmentV1
```

with the SAME `Document` realm that created the validation Canvas.

No cross-realm document/window object.

---

# 55. Display Target Construction

Use:

```text
createBrowserDisplayCanvasTargetV1
```

with the exact current source-defined inputs.

Backing dimensions remain controlled by Task 5/renderer receipt semantics.

No DPR multiplication.

No Task 7 contain/viewport presentation.

---

# 56. Surface Factory Construction

Use:

```text
createBrowserCanvasSurfaceFactoryV1
```

with the exact current source-defined Canvas environment.

Detached scratch surfaces remain Task 3 adapter-owned.

Phase 5 does not create scratch Canvas semantics independently.

---

# 57. Adapter Setup Failure Mapping

Add closed stage:

```text
canvas_adapter
```

Any failure BEFORE Task 5 controller creation caused by:

```text
document Canvas environment creation
display target construction
surface factory construction
required Canvas/2D capability access
```

maps:

```text
capability_failure
stage = canvas_adapter
```

No renderer invocation.

---

# 58. Post-Controller Renderer Failure

Once Task 5 controller exists:

```text
renderer diagnostic domain
→ renderer_failure
```

Do not remap ordinary renderer failure to canvas_adapter.

---

# M3 — INSPECT MISMATCH TRANSFER PROTOCOL

# 59. Separate Transport Success From Validation Match

For `inspect`, container process success means:

```text
the inspect operation completed sufficiently to produce a trustworthy transfer
result
```

It does NOT mean pixels matched.

Pixel match/mismatch is represented INSIDE the signed/hashed transfer result.

---

# 60. Inspect Result V2

Supersede inspect transfer result V1 with:

```ts
interface ImageValidationInspectTransferResultV2 {
  readonly schemaVersion: 2;
  readonly command: "inspect";

  readonly runId: string;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;

  readonly outcome:
    | Readonly<{
        kind: "match";
        primaryFailure: null;
      }>
    | Readonly<{
        kind: "pixel_mismatch";
        primaryFailure:
          Readonly<{
            code: "pixel_golden_mismatch";
            stage: "pixel_compare";
            fixtureId: string;
            timeMs: number;
          }>;
      }>;

  readonly files:
    readonly ImageValidationTransferFileV1[];
}
```

No optional fields.

Unknown keys rejected.

---

# 61. Inspect Artifact Requirement

For BOTH:

```text
match
pixel_mismatch
```

inspect may stage the normal deterministic diagnostic set:

```text
actual PNG
expected PNG copy
diff PNG
diagnostic JSON
```

according to the already-frozen allowed artifact filenames.

For `pixel_mismatch`, these artifacts are specifically required.

---

# 62. Container Exit For Trustworthy Inspect Result

If inspect reaches either:

```text
match
pixel_mismatch
```

AND successfully writes valid:

```text
result.json
result.sha256
payload/
```

the CONTAINER process exits:

```text
0
```

because transport/result production succeeded.

The HOST launcher then interprets `outcome`.

Do NOT use a special nonzero container exit code for expected pixel mismatch.

---

# 63. Non-Transferable Inspect Failures

If inspect fails earlier due to:

```text
compile
resolve
renderer
resource
encode
decode
golden corruption
capability
controller state
quiescence
```

and a trustworthy V2 inspect result/payload was not fully produced:

```text
container exits nonzero
host performs NO inspect artifact write-back
```

The ordinary primary failure is returned.

---

# 64. Host Validation Before Semantic Outcome

For container exit `0`, host first validates:

```text
result.sha256
result.json schema
run/profile/hash bindings
payload exact set
payload hashes
allowed inspect paths
```

If transfer validation fails:

```text
filesystem_write_failure
stage = host_writeback
```

This is primary because the claimed semantic outcome is not trusted yet.

Do not surface untrusted `pixel_golden_mismatch`.

---

# 65. Host Writeback — Match

For trusted:

```text
outcome.kind = "match"
```

If artifact write-back succeeds:

```text
inspect command succeeds
```

If artifact write-back fails:

```text
filesystem_write_failure
stage = host_writeback
```

is primary.

---

# 66. Host Writeback — Pixel Mismatch

For trusted:

```text
outcome.kind = "pixel_mismatch"
```

the semantic primary failure is now established:

```text
pixel_golden_mismatch
stage = pixel_compare
```

Host THEN attempts inspect artifact write-back.

---

# 67. Mismatch + Successful Artifact Writeback

If write-back succeeds:

```text
final command failure =
pixel_golden_mismatch
```

with artifacts available.

---

# 68. Mismatch + Artifact Writeback Failure

If transfer was already trusted and semantic mismatch established, but artifact
destination write-back fails:

```text
primary =
pixel_golden_mismatch

secondary diagnostic =
filesystem_write_failure
stage = host_writeback
```

Do NOT replace the pixel mismatch primary.

The CLI/report states that diagnostic artifacts could not be fully persisted.

---

# 69. Inspect Diagnostic JSON

The staged inspect diagnostic JSON must contain:

```text
schemaVersion
profileId
fixtureId
timeMs
outcome
actualSha256
expectedSha256
diffSha256
```

No absolute path.

No stack trace.

Exact schema may be frozen in Task 4, but the fields above are REQUIRED and no
caller-controlled path field is permitted.

If Task 4 needs additional safe scalar fields, documentation review is required
before broadening this contract.

---

# 70. Pixel Compare Stage

Add closed stage:

```text
pixel_compare
```

for:

```text
pixel_golden_mismatch
```

if not already present.

---

# VALIDATION INPUT / TRANSFER SECURITY SYNCHRONIZATION

# 71. Host Update Still Writes Only Through Exchange

Even though update validation input excludes old goldens, update output remains:

```text
container exchange payload
→ host validates
→ host golden transaction
```

Container never has a read-write golden mount.

---

# 72. Host Inspect Reads Expected Through Projection, Writes Artifacts Through Exchange

Inspect input:

```text
goldens in read-only validation projection
```

Inspect output:

```text
exchange payload only
```

Then host maps artifacts to:

```text
.artifacts/image-output-validation/<profileId>/
```

No direct artifact mount.

---

# 73. Validate Has No Exchange Payload

Validate may use exchange/control only for launcher/network coordination.

It MUST NOT emit:

```text
result.json
payload/
artifact write-back
```

for ordinary pass/fail validation.

Final result may be returned through process protocol/sanitized stdout or the
already-frozen internal command result channel.

Do not create a repository output.

---

# PROFILE TASK OWNERSHIP UPDATE

# 74. Task 2 Ownership

Task 2 owns:

```text
environment-bootstrap.json
source-files.json
source projection
validation-input projection infrastructure
profile-probe command
environment attestation schema/result
exact Docker image pre/post ownership proof
Canvas adapter construction
existing launcher/network/quiescence foundation
```

Task 2 does NOT create final `profiles.json` unless resource/fixture hashes
already exist, which they do not at the Task 2 boundary.

---

# 75. Task 3 Ownership

Task 3 owns:

```text
resource manifest/resources
fixture registry/fixtures
resourceManifestSha256
fixtureRegistrySha256
run/review exact profile probe
construct final profiles.json from:
  verified environment attestation
  + resourceManifestSha256
  + fixtureRegistrySha256
```

Then Task 3 validates normal launcher Stage A against the final registry.

No ad-hoc environment probe.

---

# 76. Task 4 Ownership

Task 4 owns:

```text
Golden Manifest
validate/update/inspect commands
Inspect Result V2
inspect artifacts
transfer/writeback
golden writer/rollback
initial goldens
```

---

# 77. Task 5 Ownership

Task 5 hardens:

```text
source-files manifest secret exclusion
validation-input exact-set tamper checks
Docker image-ID ownership checks
profile-probe reproducibility
Canvas adapter failure paths
inspect mismatch/writeback precedence
```

---

# FAILURE TAXONOMY ADDITIONS / RECONCILIATION

# 78. Source Secret Manifest Entry

Exact:

```text
source-files.json lists forbidden secret/env path
→ filesystem_path_failure
  stage = source_projection
```

Remove contradictory `.env` mappings.

---

# 79. Validation Input Projection

Add stage:

```text
validation_input_projection
```

Mappings:

```text
validation projection path unsafe
→ filesystem_path_failure

required validation input semantically missing/malformed
→ its canonical domain:
   profiles → profile_manifest_failure
   resource manifest/resource → resource_integrity_failure
   fixture registry/files → resource_integrity_failure
   validate/inspect expected golden → golden_missing/golden_manifest_failure

projection copy/write/readback mismatch
→ filesystem_write_failure
  stage = validation_input_projection

container projected-set/hash mismatch
→ resource_integrity_failure
  stage = validation_input_projection
```

---

# 80. Environment Bootstrap Failures

Safe path but missing/malformed:

```text
environment-bootstrap.json
→ unsupported_environment
  stage = profile_bootstrap
```

Unsafe path:

```text
filesystem_path_failure
```

---

# 81. Profile Probe Failures

Add stage:

```text
profile_probe
```

Mappings:

```text
executablePath unavailable
→ browser_installation_failure
  stage = profile_probe

Chromium executable hash read fails
→ filesystem_read_failure
  stage = profile_probe

Chromium launch fails
→ browser_launch_failure
  stage = profile_probe

browser.version unavailable/invalid
→ unsupported_environment
  stage = profile_probe

attestation transfer invalid
→ filesystem_write_failure
  stage = host_writeback
```

---

# 82. Docker Image Ownership

Exact mismatch:

```text
RepoDigests does not contain launchReference
expectedImageId invalid
container .Image != expectedImageId
container .Config.Image != launchReference
→ unsupported_environment
  stage = oci_launcher
```

No cleanup authorization on an unverified container.

---

# 83. Canvas Adapter Failures

Exact:

```text
createDocumentCanvasEnvironmentV1 setup failure
createBrowserDisplayCanvasTargetV1 setup failure
createBrowserCanvasSurfaceFactoryV1 setup failure
→ capability_failure
  stage = canvas_adapter
```

Use actual result/throw semantics from source.

---

# 84. Inspect Transfer Precedence

Add explicit precedence rows:

```text
untrusted/invalid inspect transfer
→ filesystem_write_failure / host_writeback
  semantic mismatch not trusted

trusted match + writeback failure
→ filesystem_write_failure / host_writeback

trusted pixel mismatch + writeback success
→ pixel_golden_mismatch / pixel_compare

trusted pixel mismatch + writeback failure
→ primary pixel_golden_mismatch / pixel_compare
→ secondary filesystem_write_failure / host_writeback
```

---

# CROSS-DOCUMENT SYNCHRONIZATION

# 85. Architecture

Update:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

as primary technical authority.

Remove stale active wording that conflicts with:

```text
recursive automatic source inclusion
validation data being expected inside source projection
final profile existing before resource/fixture hashes
ambiguous Docker image proof
parallel/custom Canvas target implementation
nonzero mismatch container exit required for inspect
contradictory .env failure code
```

---

# 86. Phase 5 Plan

Synchronize Task 2–5 with Sections 74–77.

Task order remains:

```text
Task 2
Task 3
Task 4
Task 5
Task 6
```

No additional phase.

---

# 87. Documentation Review Status

Preserve latest incoming result:

```text
Blocker: 1
High: 3
Medium: 3
Low: 0
```

Mark only:

```text
Round 7 remediation applied
independent re-review NOT YET RUN
implementation gate CLOSED
```

Do not mark findings independently closed.

---

# 88. CURRENT_STATE

After successful remediation:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 1
High 3
Medium 3
Low 0

Documentation remediation Round 7 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 89. docs/index

Keep Phase 5 canonical docs AVAILABLE.

No implementation status change.

Index Round 7 only if task indexing is current repository convention.

---

# 90. No Implementation Changes

Do NOT modify:

```text
packages/*
apps/*
tests
fixtures
scripts
resource binaries
golden binaries
profile/resource/golden/fixture manifests
environment-bootstrap.json
source-files.json
.gitignore
package manifests
lockfiles
CI workflows
database
migrations
```

Documentation/task/status only.

---

# PRE-SUBMISSION EXHAUSTIVE SELF-AUDIT

# 91. B1 Audit

Verify exact answer exists for:

```text
where environment-bootstrap comes from
where profiles.json comes from
how host obtains OCI digest before Docker
how source projection is mounted
how validation-input projection is mounted
how resource files reach container
how fixture files reach container
how validate/inspect goldens reach container
why update does not need old goldens in container
how container re-verifies validation input
```

No validation input may be magically assumed present.

---

# 92. H1 Audit

Verify source projection is based ONLY on:

```text
fixed source-files.json path list
+
the manifest itself
```

No recursive auto-include behavior remains.

Verify unlisted local files are invisible.

Verify deny policy exact.

---

# 93. H2 Audit

Verify exact:

```text
launchReference
docker image inspect .Id
RepoDigests contains launchReference
expectedImageId grammar
container .Id
container .Image
container .Config.Image
container name
labels
cleanup authorization
```

No phrase like "equivalent immutable image identity" remains without exact
field equality.

---

# 94. H3 Audit

Verify:

```text
environment-bootstrap exact schema
profile-probe exact command
probe uses same OCI/network/raster contract
executablePath public API
executable SHA
browser.version public API
attestation schema
probe never edits final profile
Task3 combines attestation + resource/fixture hashes
```

No chicken-and-egg profile requirement remains.

---

# 95. M1 Audit

Search all active docs for `.env`.

Exactly one relevant projection failure mapping:

```text
filesystem_path_failure / source_projection
```

for a forbidden path listed in source-files manifest.

---

# 96. M2 Audit

Verify actual source signatures are copied for:

```text
createDocumentCanvasEnvironmentV1
createBrowserDisplayCanvasTargetV1
createBrowserCanvasSurfaceFactoryV1
```

and exact same-realm construction order is frozen.

No custom Phase 5 Canvas adapter.

---

# 97. M3 Audit

Verify:

```text
inspect mismatch can still transfer artifacts
container exit 0 means trustworthy transfer, not pixel match
host validates transfer before trusting mismatch
trusted mismatch remains primary if artifact writeback fails
untrusted transfer cannot claim mismatch
```

---

# 98. Prior-Round Regression Audit

Preserve all non-superseded earlier decisions:

```text
single Linux OCI authoritative raster environment
sanitized source visibility
CID/network isolation
Prepared Metadata V3
same-realm PNG decode
intrinsic-size-before-draw
resource quiescence
exact six fixtures
Task4 wrapper ownership
golden update rollback
golden root cleanliness
PNG/alpha/RGBA oracle
production-export separation
```

Intentional Round 7 supersessions:

```text
recursive source projection
validation inputs implicitly unavailable
profile required before first probe
ambiguous Docker image ownership wording
ambiguous Canvas adapter construction
inspect mismatch transport ambiguity
```

---

# 99. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
git diff --check
```

Run repository-native documentation checks.

---

# 100. Independent Re-Review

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

Round 7 is complete only if:

```text
[ ] B1 fully addressed
[ ] H1 fully addressed
[ ] H2 fully addressed
[ ] H3 fully addressed
[ ] M1 fully addressed
[ ] M2 fully addressed
[ ] M3 fully addressed
[ ] source-files manifest exact
[ ] unlisted local secrets invisible
[ ] validation-input projection exact
[ ] resources reach container
[ ] fixtures reach container
[ ] validate/inspect goldens reach container
[ ] update does not require old golden input
[ ] environment bootstrap exact
[ ] final profile chicken-and-egg removed
[ ] probe command exact
[ ] attestation exact
[ ] Docker image pre/post proof exact
[ ] cleanup authorization exact
[ ] .env failure mapping singular
[ ] existing Canvas adapters mandatory
[ ] canvas adapter failure mapping exact
[ ] inspect mismatch transfer exact
[ ] mismatch/writeback precedence exact
[ ] no implementation changes
[ ] prior decisions preserved
[ ] review remains uncertified
[ ] gate remains CLOSED
[ ] documentation gates pass
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Incoming Re-Review Findings

State:

```text
Blocker: 1
High: 3
Medium: 3
Low: 0
```

## Primary-Source Verification

Report Docker/Playwright facts verified from official docs.

## B1 — Validation Input Projection

Report bootstrap/profile/resource/fixture/golden projection rules and exact
container mount/read model.

## H1 — Source Projection / Secret Isolation

Report exact source-files manifest, deny rules, unlisted-file behavior and
projection/source-identity equality.

## H2 — Docker Image Ownership

Report launchReference, pre-launch image ID/RepoDigest checks, post-launch
container inspect field equalities and cleanup authorization.

## H3 — Initial Profile Probe

Report environment bootstrap, profile-probe lifecycle, attestation schema and
Task 3 final-profile derivation.

## M1 — `.env` Failure Mapping

Confirm one exact failure mapping remains.

## M2 — Canvas Adapter Construction

Report exact public adapter signatures/order and setup failure mapping.

## M3 — Inspect Mismatch Transfer

Report Inspect Result V2, transport semantics, host trust/writeback order and
primary/secondary failure precedence.

## Prior-Round Regression Check

## Cross-Document / Task Ownership

## Code / Dependencies

State exactly:

```text
No production code, tests, fixtures, scripts, resource binaries, golden
binaries, profile/resource/golden/fixture manifests, environment-bootstrap,
source-files manifest, .gitignore, package manifests, lockfiles, CI workflows,
database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful Round 7 application:

```text
No known Round 7 remediation omission; independent review has not yet
re-certified the documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 7 applied. Re-run the independent documentation review. Do not begin implementation.**
