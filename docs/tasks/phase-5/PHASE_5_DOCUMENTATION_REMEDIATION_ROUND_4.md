# Codex Task — Phase 5 Documentation Remediation Round 4
## Resolve Independent Re-Review Findings B1–B2, H1–H6, M1–M3, L1

The independent Phase 5 documentation review was re-run from scratch after
Round 3.

Fresh review result:

```text
Blocker: 2
High:    6
Medium:  3
Low:     1
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL twelve fresh findings together.

This is DOCUMENTATION ONLY.

Do NOT implement Phase 5 runtime/test harness code.

Do NOT add Playwright.

Do NOT add fixtures/resources/profiles/manifests/goldens/scripts.

Do NOT modify `.gitignore`, package manifests, lockfile, CI workflows,
production source, tests, database or migrations.

After this remediation is applied, re-run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

from the beginning.

Implementation may begin only after an independent fresh review returns:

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
12. `packages/browser-live-preview/src/index.ts`
13. actual Task 4/5 public resource/render-controller source contracts
14. actual `PreparedDeviceScreenGeometryV1` public contract
15. `apps/web/app/layout.tsx`
16. `apps/web/src/config/public.ts`
17. `apps/web/package.json`
18. all relevant package manifests:
    - template-schema
    - template-engine
    - scene-renderer
    - browser-live-preview
19. root manifest/workspace files
20. current CI workflows
21. `.gitignore`

Do not load unrelated future implementation areas.

---

# 2. Incoming Findings

Resolve exactly:

```text
B1 — clean checkout cannot produce prepared web build
B2 — update command cannot create initial golden set

H1 — source identity misses true Next build inputs / inherited environment
H2 — prepared metadata does not bind actual `.next` artifact bytes
H3 — profile selection requires unavailable pre-launch browser identity
H4 — exact decoded-RGBA oracle algorithm missing
H5 — fixture/golden coverage is self-defining
H6 — native Windows profile does not guarantee exact raster environment

M1 — operation-to-failure mapping still incomplete
M2 — golden manifest exact path/orphan policy missing
M3 — exact Browser Live Preview layer/resource-before-render sequence missing

L1 — unsupported-profile summary wording omits inspect
```

Do not mark the independent review clean during this task.

---

# 3. Architectural Simplification — One Authoritative Raster Profile In V1

To eliminate the unresolved Windows hardware/raster ambiguity, Phase 5 V1 uses
ONE authoritative exact-RGBA raster environment:

```text
digest-pinned Linux OCI profile
```

There is NO native Windows exact-pixel golden profile in Phase 5 V1.

This supersedes earlier documentation that described separate native Linux and
Windows golden roots.

Windows developers run the SAME digest-pinned Linux OCI validation profile
through the repository-owned launcher.

This changes only local/test validation infrastructure.

It does NOT change:

```text
product platform support
Browser Live Preview browser support
production export scope
Windows development support for the main application
```

---

# H6 / PROFILE MODEL — AUTHORITATIVE LINUX PROFILE ONLY

# 4. Profile Registry V1

Freeze:

```ts
interface ImageValidationProfileRegistryV1 {
  readonly version: 1;
  readonly activeProfileId: string;
  readonly profiles:
    readonly ImageValidationLinuxProfileEntryV1[];
}
```

Phase 5 V1 registry accepts only:

```text
platform = "linux"
arch = "x64"
```

Any `win32` profile entry is:

```text
profile_manifest_failure
```

in V1.

---

# 5. Profile Entry

Freeze:

```ts
interface ImageValidationLinuxProfileEntryV1 {
  readonly profileId: string;
  readonly profileFingerprintSha256: string;

  readonly identity:
    ImageValidationLinuxProfileIdentityV1;
}
```

Identity:

```ts
interface ImageValidationLinuxProfileIdentityV1 {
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

  readonly resourceManifestSha256: string;

  readonly rasterContractId:
    "pw-chromium-headless-v1";
}
```

REMOVE from active V1 profile identity:

```text
chromiumRevision
windowsIdentity
```

Do not use undocumented Playwright package internals to discover a revision.

---

# 6. Browser Identity Uses Public/Observable Data

Canonical Chromium identity is:

```text
exact Playwright package version
+
SHA-256 of chromium.executablePath() file bytes
+
browser.version() after launch
+
rasterContractId
```

No Chromium revision accessor is required.

`chromiumExecutableSha256`:

```text
lowercase 64-hex
raw executable file bytes
```

---

# 7. Two-Stage Profile Verification

Profile verification is explicitly TWO-STAGE.

## Stage A — before launch

The launcher selects exactly:

```text
registry.activeProfileId
```

and passes:

```text
APP_PROMO_IMAGE_VALIDATION_PROFILE_ID
APP_PROMO_IMAGE_VALIDATION_OCI_DIGEST
```

Inside the container, before browser launch verify:

```text
active profile exists exactly once
profileId derivation/fingerprint schema valid
platform/arch exact
OCI digest handoff exact
osIdentity exact
Playwright version exact
Chromium executable file exists
Chromium executable SHA exact
Node version exact
locale/timezone/deviceScaleFactor contract exact
resourceManifestSha256 exact
rasterContractId exact
```

Any mismatch:

```text
unsupported_environment
```

except malformed/duplicate committed registry data:

```text
profile_manifest_failure
```

## Stage B — after launch

After Chromium launches:

```text
browser.version()
```

MUST exactly equal committed:

```text
identity.chromiumVersion
```

Mismatch:

```text
unsupported_environment
```

Only after Stage B succeeds is the profile fully authenticated for:

```text
golden manifest read
golden comparison
update
inspect
```

---

# 8. `activeProfileId`

Requirements:

```text
safe identifier
exactly one profile entry has this profileId
```

Missing/duplicate:

```text
profile_manifest_failure
```

No runtime "best matching" profile selection.

No nearest profile.

No platform scan.

---

# 9. Windows Host Workflow

On Windows host:

```text
pnpm image:validate
pnpm image:validate:update
pnpm image:validate:inspect
```

use the repository-owned OCI launcher and execute the authoritative Linux
profile.

Native Windows Chromium pixel validation is NOT part of Phase 5 V1.

If the required OCI runtime is unavailable on a local host:

```text
unsupported_environment
```

before validation begins.

Do not create a native Windows fallback profile.

---

# 10. OCI Runtime

For local developer launcher semantics, freeze the supported external OCI CLI:

```text
docker
```

The private launcher may invoke:

```text
docker run
```

against:

```text
<repository>@sha256:<digest>
```

No tag-only launch.

No Podman fallback in V1.

CI may use the same image digest through native CI container configuration
rather than a nested Docker invocation.

This external runtime is NOT an npm dependency.

---

# 11. Documentation Migration

Remove active canonical wording that requires:

```text
Windows golden profile
win32-x64 golden root
Windows native exact RGBA oracle
Windows golden update
```

Historical review sections may mention that such a design was considered and
superseded.

Canonical V1 exact-RGBA goldens are Linux-profile-only.

---

# B1 — CLEAN-CHECKOUT DEPENDENCY BUILD + PREPARED BUILD IDENTITY

# 12. Exact Dependency Build Order

Before the Next validation build, `image:validate:prepare` MUST build the four
workspace dependencies whose package entrypoints target generated `dist/`.

From canonical repository root, in this exact order:

```text
pnpm --filter @app-promo/template-schema build
pnpm --filter @app-promo/template-engine build
pnpm --filter @app-promo/scene-renderer build
pnpm --filter @app-promo/browser-live-preview build
```

Then build web harness:

```text
cwd = <repo>/apps/web
pnpm exec next build
```

with the frozen validation-build environment.

Do not rely on pre-existing `dist`.

Do not rely on a prior repository-wide build.

---

# 13. Required Dist Outputs

After each dependency build, safe-read and require the package's declared
runtime/types entrypoints to exist as regular non-redirected files.

At minimum verify against each package's actual `package.json`:

```text
main/module/import runtime entry as applicable
types declaration entry
```

Do NOT hard-code filenames that contradict actual manifests.

This documentation remediation MUST inspect the four manifests and write the
actual declared entry paths into the canonical architecture document.

If a package manifest points to a generated entry not produced by its build:

```text
remediation is incomplete
```

---

# 14. Dependency Build Identity

Freeze:

```text
dependencyBuildIdentitySha256
```

as SHA-256 of a canonical inventory over ALL regular files under the declared
generated output root(s) of the four packages after build.

The remediation MUST inspect each package's actual build output root and record
the exact roots.

Expected common case:

```text
packages/<name>/dist/
```

but docs must record actual paths from repository.

---

# 15. Dependency Artifact Inventory

Each inventory entry:

```ts
interface ValidationBuildArtifactEntryV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

Path:

```text
repository-relative
POSIX slash
exact case
```

SHA:

```text
raw-file SHA-256 lowercase 64-hex
```

Entries sorted path ascending.

Identity bytes:

```text
compact canonical JSON array
UTF-8
no BOM
no trailing LF
```

---

# H1 — COMPLETE SOURCE INPUT / ENVIRONMENT IDENTITY

# 16. Source Inventory Is An Over-Approximation By Design

To ensure transitive web build inputs are not missed, source identity includes
ALL regular files under:

```text
apps/web/
packages/template-schema/
packages/template-engine/
packages/scene-renderer/
packages/browser-live-preview/
```

EXCLUDING only these generated/non-source trees wherever applicable:

```text
node_modules/
.next/
dist/
coverage/
.turbo/
.artifacts/
```

Also exclude:

```text
test output/temp directories that are generated and documented as such
```

Do NOT exclude `apps/web/src/`.

Do NOT exclude tests merely because they are not expected to be imported; the
over-approximation is intentional and deterministic.

---

# 17. Root Build Inputs

Also include fixed root files:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
tsconfig.base.json
turbo.json
```

If exact Next config does not exist under `apps/web`, record:

```text
Next config: none
```

and include no synthetic config entry.

---

# 18. `.env*` Policy

Canonical Phase 5 prepared build MUST NOT read repository `.env*` files.

Before dependency/web build, reject any regular file under:

```text
apps/web/
```

whose basename matches:

```text
.env
.env.local
.env.production
.env.production.local
.env.development
.env.development.local
.env.test
.env.test.local
```

If any exists:

```text
prepared_build_failure
```

`.env.example` is allowed and included by the source inventory if present.

No dotenv fallback.

---

# 19. Child Build Environment Is Allowlisted

Dependency builds and Next build do NOT inherit arbitrary parent environment.

Private launcher constructs child env from:

OS execution allowlist:

```text
PATH
PATHEXT
SystemRoot
WINDIR
ComSpec
HOME
USERPROFILE
TEMP
TMP
TMPDIR
PNPM_HOME
```

Only keys present on the current OS are forwarded.

Then add the canonical build overlay:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
APP_PROMO_IMAGE_VALIDATION_BUILD=1
TZ=UTC
CI=1
```

---

# 20. `NEXT_PUBLIC_*` / `NODE_OPTIONS`

By default the child environment MUST NOT inherit:

```text
NODE_OPTIONS
NEXT_PUBLIC_*
NEXT_*
```

except exact explicitly frozen overlay keys.

During this remediation, inspect:

```text
apps/web/src/config/public.ts
```

and freeze literal values for every public env key REQUIRED for a successful
validation build.

Requirements:

```text
- every such key must be listed by exact name
- every value must be a literal canonical value
- no caller override
- no inheritance from parent shell
```

If the current web source can build with those keys absent:

canonical docs MUST explicitly state:

```text
required validation-build NEXT_PUBLIC_* values: none
```

Do NOT complete this remediation with a conceptual placeholder.

---

# 21. Build Environment Identity

Freeze:

```text
buildEnvironmentSha256
```

as SHA-256 of canonical compact JSON containing ONLY the explicit
Phase-5-relevant build overlay/public values.

Do NOT hash OS execution variables such as PATH/TEMP.

This identity is stored in prepared metadata.

---

# H2 — BIND THE ACTUAL `.next` ARTIFACT BYTES

# 22. Prepared `.next` Artifact Inventory

After successful Next build and BEFORE writing prepared metadata, compute:

```text
nextArtifactIdentitySha256
```

over all regular files under:

```text
apps/web/.next/
```

EXCLUDING exactly:

```text
.next/cache/**
.next/trace
.next/trace/**
.next/diagnostics/**
.next/dev/**
.next/app-promo-image-validation/prepared.json
```

No other exclusions.

If an excluded path does not exist, that is fine.

Any regular file outside exclusions is included automatically.

---

# 23. Artifact Entry

Use the same:

```text
path
byteLength
sha256
```

entry schema and canonical ordering/serialization as dependency artifact
identity.

---

# 24. Prepared Metadata V2

Supersede V1 prepared metadata with:

```ts
interface ImageValidationPreparedBuildMetadataV2 {
  readonly version: 2;
  readonly validationBuild: true;

  readonly route:
    "/dev/image-output-validation";

  readonly readinessRoute:
    "/dev/image-output-validation/ready";

  readonly repositorySourceIdentitySha256: string;
  readonly dependencyBuildIdentitySha256: string;
  readonly buildEnvironmentSha256: string;
  readonly nextArtifactIdentitySha256: string;

  readonly nodeVersion: string;
  readonly nextVersion: string;

  readonly nextBuildId: string;
}
```

No optional fields.

Unknown keys rejected.

Task 2 implements only V2.

No V1 backward compatibility is needed because implementation has not started.

---

# 25. Prepared Metadata Write Ordering

Prepare sequence:

```text
dependency builds
→ source/build-env identities
→ Next build
→ BUILD_ID validation
→ dependency artifact identity
→ `.next` artifact identity excluding prepared.json
→ write prepared.json V2 atomically
```

`prepared.json` is not included in its own `.next` artifact digest.

---

# 26. Validate Recomputes All Identities

Before server spawn, `image:validate`, `update`, and `inspect` recompute:

```text
repositorySourceIdentitySha256
dependencyBuildIdentitySha256
buildEnvironmentSha256
nextArtifactIdentitySha256
BUILD_ID
Node version
Next version
```

and require exact metadata equality.

Mismatch:

```text
prepared_build_failure
```

No stale prepared build acceptance.

---

# 27. Prepared Build Immutability During Command

Capture:

```text
nextArtifactIdentitySha256
```

before server spawn.

After server/browser shutdown but before successful command return, recompute it.

Difference:

```text
prepared_build_failure
```

for validate/update/inspect.

Because mutable runtime cache paths are excluded, an authoritative validation
route must not mutate included prepared artifacts.

---

# B2 — SEPARATE VALIDATE / UPDATE / INSPECT FLOWS

# 28. Common Render Safety Pipeline

All commands share this pipeline through decoded ACTUAL RGBA:

```text
bootstrap/profile/resource/prepared-build preflight
→ server/browser setup
→ exact fixture/time committed frame
→ pre-encode Canvas RGBA
→ PNG encode
→ actual MIME/signature
→ same-realm actual decode
→ actual dimensions
→ semantic alpha sentinels where applicable
→ pre-encode RGBA == decoded actual RGBA
```

Only after this point do command flows diverge.

---

# 29. `image:validate` Flow

Read-only validate requires existing committed expected data:

```text
common render safety pipeline
→ safe-read exact golden manifest
→ safe-read exact golden PNG
→ golden raw SHA
→ golden PNG signature
→ golden decode
→ golden dimensions
→ decoded actual RGBA == decoded golden RGBA
→ success
```

Missing manifest/golden:

```text
golden_missing
```

Mismatch:

```text
pixel_golden_mismatch
```

No writes to committed or artifact roots.

---

# 30. `image:validate:inspect` Flow

Inspect ALSO requires existing valid expected golden data.

Flow:

```text
common render safety pipeline
→ validate/decode existing expected golden
→ compute compare/diff in memory
→ write non-authoritative:
   actual
   expected copy
   diff
   diagnostic JSON
  under exact profile artifact root
→ return pass/fail comparison result
```

Inspect never mutates committed goldens/manifests.

Unsupported profile:

```text
unsupported_environment
no artifact write
```

---

# 31. `image:validate:update` Does NOT Require Existing Golden Equality

Update flow:

```text
common render safety pipeline
→ render/validate EVERY required fixture/time entry
→ hold all new PNG bytes + decoded RGBA + manifest data in memory
→ require every fixture/time safety/oracle check passes
→ build complete new Golden Manifest V1 in memory
→ only then enter filesystem commit transaction
```

It does NOT require:

```text
existing golden present
existing pixel equality
```

Missing existing golden is valid for update.

---

# 32. Existing State Preflight For Update

Before commit, safely inspect profile golden directory.

Allowed states:

```text
A. profile directory absent
B. profile directory exists and exactly matches a valid previous committed
   golden set
```

Reject:

```text
malformed existing manifest
unsafe path
symlink/reparse
unexpected extra file
unknown subdirectory
orphan PNG
```

as:

```text
golden_manifest_failure
```

or filesystem-layer failure where appropriate.

Update does not "repair" arbitrary dirty directories.

---

# 33. Golden Directory Exact Contents

Committed profile directory exact allowed contents:

```text
manifest.json
+
exactly one PNG for every manifest entry
```

No other regular file.

No subdirectory.

No orphan PNG.

Any extra:

```text
golden_manifest_failure
```

This resolves M2 orphan policy.

---

# 34. Exact Manifest Path

Freeze:

```text
test/image-output-validation/goldens/<profileId>/manifest.json
```

No alternative filename.

---

# 35. Update Transaction — Render First, Write Last

No repository golden write occurs until:

```text
ALL required fixture/time outputs have rendered and passed:
MIME
signature
decode
dimensions
alpha
encoder roundtrip
resource checks
```

This prevents a render failure from creating a partial new set.

---

# 36. Update Rollback Journal

Before changing existing committed targets, update loads the current valid
golden set bytes into an OS-temp rollback journal owned by the current run.

For each target:

```text
record:
  existed?
  original bytes if existed
```

The rollback journal is NOT written into the repository.

---

# 37. Update Commit Order

Commit new state:

```text
1. atomically write/replace every expected golden PNG using the canonical safe
   writer
2. atomically write/replace `manifest.json` LAST
3. only after manifest success, remove obsolete old manifest-owned PNG files
   that are not part of the new exact set
```

Because the Phase 5 fixture matrix is frozen, obsolete files should normally
not exist; policy remains defined for reviewed future fixture-set change.

---

# 38. Update Failure Before Manifest Commit

If any PNG write fails before manifest replacement:

```text
rollback every already changed target from OS-temp journal
delete every newly-created target from this transaction
leave old manifest unchanged
return filesystem_write_failure
```

If rollback itself fails:

```text
filesystem_write_failure remains primary
secondary cleanup/rollback diagnostic recorded
command MUST NOT report success
```

---

# 39. Update Failure During Manifest Commit

If manifest atomic replacement fails:

```text
rollback all PNG target changes
restore prior manifest if it was changed by a partial platform-specific failure
return filesystem_write_failure
```

Canonical writer must treat rename success/failure deterministically.

---

# 40. Update Failure After Manifest Commit

The only allowed post-manifest mutation is deletion of obsolete
OLD-MANIFEST-OWNED PNGs.

If such deletion fails:

```text
filesystem_write_failure
```

and the command reports failure.

The new manifest/new required PNG set remains authoritative, but the directory
may contain an orphan until manually restored.

Because ordinary validation rejects extras, the next validate will also fail
with:

```text
golden_manifest_failure
```

This local/test edge is documented honestly.

Task 4 hardening must regression-test it.

---

# 41. Update Success Review Output

On success, update prints sanitized summary:

```text
profileId
number of entries
created count
replaced count
unchanged-byte count
removed obsolete count
manifest changed yes/no
```

No absolute paths.

No binary dump.

No automatic Git operation.

Review of changed goldens remains a developer responsibility.

---

# 42. Update Does Not Write Inspect Artifacts

`image:validate:update` writes only canonical committed golden targets.

No `.artifacts` output unless developer separately runs inspect.

---

# H3 — BROWSER IDENTITY / PROFILE FINALIZATION

# 43. Remove `chromiumRevision` Everywhere Active

Search active Phase 5 docs.

There must be NO active requirement for an undocumented Chromium revision
accessor.

Use:

```text
Playwright version
Chromium executable SHA-256
browser.version()
rasterContractId
```

only.

Historical review text may mention the superseded issue.

---

# 44. Golden Access Happens After Stage-B Profile Verification

Do not read profile golden manifest/PNG until:

```text
Chromium launched
browser.version() exact
profile fully verified
```

Resource/bootstrap/profile registry preflight may occur before launch.

This resolves the circular pre-launch version issue.

---

# H4 — EXACT SAME-REALM PNG DECODE / RGBA READBACK

# 45. One Decode Function For Actual And Golden

Freeze one browser-page private function conceptually:

```ts
decodePngToRgbaV1(
  pngBytes: Uint8Array,
  expectedWidth: number,
  expectedHeight: number
): Promise<Readonly<{
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
}>>
```

Actual and golden PNG bytes MUST use this same function in the same browser page
realm.

No separate decode implementation.

---

# 46. Decode Blob

Construct:

```ts
new Blob(
  [pngBytes],
  { type: "image/png" }
)
```

No object URL.

No network.

---

# 47. Decode API

Use exactly:

```ts
createImageBitmap(
  blob,
  {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none"
  }
)
```

Timeout bounded by:

```text
DECODE_TIMEOUT_MS
```

Failure:

```text
actual → decode_failure
golden → golden_manifest_failure
```

according to command ownership.

---

# 48. Decode Canvas

After bitmap creation:

```text
const canvas =
  document.createElement("canvas");

canvas.width = expectedWidth;
canvas.height = expectedHeight;
```

This is a PRIVATE decode scratch Canvas, not the renderer target.

Obtain exactly:

```ts
canvas.getContext(
  "2d",
  {
    alpha: true,
    willReadFrequently: true
  }
)
```

Default canvas color space is used consistently within the pinned profile.

Do NOT request:

```text
display-p3
custom colorSpace
desynchronized
```

---

# 49. Draw / Readback Sequence

Exactly:

```text
ctx.clearRect(0, 0, width, height)
ctx.globalAlpha = 1
ctx.globalCompositeOperation = "copy"
ctx.filter = "none"
ctx.drawImage(bitmap, 0, 0, width, height)
ctx.globalCompositeOperation = "source-over"

imageData =
  ctx.getImageData(
    0,
    0,
    width,
    height
  )
```

Do NOT use scaled destination dimensions other than the expected exact PNG
dimensions.

---

# 50. Bitmap Lifecycle

Always:

```text
bitmap.close()
```

in `finally` after readback.

Scratch Canvas/context become unreachable after function return.

No object URL to revoke.

No cache.

---

# 51. Pre-Encode Canvas Readback

The renderer target pre-encode RGBA uses:

```text
targetContext.getImageData(
  0,
  0,
  logicalWidth,
  logicalHeight
)
```

after committed-frame proof and before `toBlob`.

Do not create another render.

---

# 52. Alpha Sentinel Fixture

Canonical fixture:

```text
fixtureId = "static-core"
logical size = 64 × 64
capture time = 0
```

It contains no text/media/effects at sentinel coordinates.

Semantic sentinel coordinates:

```text
transparent:
  x=4, y=4
  expected RGBA = [0, 0, 0, 0]

partial alpha:
  x=12, y=4
  expected RGBA = [255, 0, 0, 128]

opaque:
  x=20, y=4
  expected RGBA = [0, 255, 0, 255]
```

Fixture geometry MUST place these coordinates strictly inside axis-aligned
constant-color regions, away from antialiased edges.

---

# 53. Sentinel Assertions

For `static-core` at `timeMs=0`, assert sentinel values against:

```text
preEncodeRgba
decodedActualRgba
```

independently.

Golden data is NOT used to derive sentinel expected values.

Failure:

```text
alpha_mismatch
```

before golden pixel comparison.

---

# 54. Decode Scope

Phase 5 does NOT promise cross-browser decode equivalence.

It promises exact decode behavior only inside the pinned authoritative Linux
profile.

---

# H5 — EXACT FIXTURE REGISTRY AND REQUIRED COVERAGE

# 55. Fixture Registry Path

Freeze:

```text
test/image-output-validation/fixtures/registry.json
```

Task 3 creates it.

---

# 56. Fixture Registry Schema

Freeze:

```ts
interface ImageValidationFixtureRegistryV1 {
  readonly version: 1;
  readonly fixtures:
    readonly ImageValidationFixtureEntryV1[];
}

interface ImageValidationFixtureEntryV1 {
  readonly fixtureId: string;

  readonly templatePath: string;
  readonly runtimePath: string;

  readonly expectedWidth: number;
  readonly expectedHeight: number;

  readonly timesMs:
    readonly number[];

  readonly resourceIds:
    readonly string[];

  readonly fixtureClass:
    | "static-core"
    | "text-font"
    | "media-device"
    | "group-responsive"
    | "animated"
    | "transition";
}
```

No unknown keys.

---

# 57. Fixture Registry Rules

```text
fixtureId:
  safe identifier

templatePath/runtimePath:
  safe repo-relative paths
  under:
  test/image-output-validation/fixtures/

expectedWidth/expectedHeight:
  positive integers

timesMs:
  non-empty
  finite nonnegative integers
  unique
  numeric ascending

resourceIds:
  unique
  safe identifiers
  lexicographic ascending

fixtures:
  sorted fixtureId ascending
  unique fixtureId
```

---

# 58. Required Fixture Matrix

V1 registry MUST contain exactly these six entries:

| fixtureId | class | size | timesMs | required resource IDs |
|---|---|---:|---|---|
| `static-core` | static-core | 64×64 | `[0]` | `[]` |
| `text-font` | text-font | 320×80 | `[0]` | `["font-phase5-v1"]` |
| `media-device` | media-device | 256×256 | `[0]` | `["device-phase5-v1","image-phase5-v1"]` |
| `group-responsive` | group-responsive | 256×256 | `[0]` | `[]` |
| `animated` | animated | 128×128 | `[0,500,1000]` | `[]` |
| `transition` | transition | 128×128 | `[500]` | `[]` |

No optional seventh fixture in V1.

Changing this matrix requires documentation review.

---

# 59. Golden Coverage Source Of Truth

The required golden set is derived from:

```text
fixture registry × each entry.timesMs
```

NOT from the golden manifest.

Therefore the golden manifest cannot legitimize missing coverage.

For every required tuple:

```text
(fixtureId, timeMs)
```

there must be exactly one golden manifest entry during validate/inspect.

Missing:

```text
golden_missing
```

Extra manifest tuple:

```text
golden_manifest_failure
```

---

# 60. Template / Runtime Paths Are Exact Inputs

Task 3 commits:

```text
test/image-output-validation/fixtures/<fixtureId>.template.json
test/image-output-validation/fixtures/<fixtureId>.runtime.json
```

and registry paths MUST use exactly those filenames.

No executable fixture module.

No generated-at-runtime template.

---

# 61. Runtime JSON Contract

Each runtime JSON represents only current public Template Engine runtime input
fields.

Task 3 must freeze explicit values.

Canonical defaults for fixtures unless specified below:

```text
inputValues = {}
themeOverrides = {}
fontSelections = {}
aspectVariantId = absent/null according to actual public runtime JSON contract
durationVariantId = absent/null according to actual public runtime JSON contract
```

This remediation MUST inspect the exact public runtime contract and write into
the architecture doc whether optional absent values are represented by omission
or explicit null.

Do NOT leave this to Task 3.

---

# 62. `text-font` Runtime

Must resolve the exact validation font resource:

```text
font-phase5-v1
```

through the current public font-selection/resource dependency mechanism.

Task 3 must use the exact current TemplateV1 + runtime public fields.

Do not invent a new font override field.

---

# 63. `group-responsive`

Must include one deterministic aspect variant selected explicitly by its runtime
JSON.

Freeze canonical variant ID:

```text
square
```

The resulting logical output is:

```text
256 × 256
```

Task 3 must encode this through the current Template Schema variant contract.

---

# 64. `animated`

Compiled total duration MUST be:

```text
1000 ms
```

and required captures are:

```text
0
500
1000
```

Exact endpoint 1000 is valid.

Fixture must contain a deterministic non-text geometric animation using current
supported animation properties.

No wall-clock/RAF.

---

# 65. `transition`

Must contain exactly two scenes with a deterministic supported transition such
that:

```text
timeMs = 500
```

is inside the transition interval.

Task 3 documentation/tests must record the exact scene durations/transition
timing used.

No wall-clock.

---

# 66. `static-core`

Owns the alpha sentinel geometry from H4.

No resource dependency.

---

# 67. `media-device`

Uses exactly:

```text
image-phase5-v1
device-phase5-v1
```

No video decode.

The device screen content uses the deterministic image resource.

---

# 68. Device Resource Metadata Must Include Geometry

Extend the Phase 5 Device resource manifest entry with exact metadata matching
the ACTUAL current public:

```text
PreparedDeviceScreenGeometryV1
```

During THIS remediation:

1. inspect the public type,
2. copy the exact public field names into
   `LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`,
3. freeze one exact numeric geometry value for every required field,
4. state that the Task 4 prepared device object uses exactly those values.

Do NOT leave this as:

```text
"screen geometry as required"
```

If the current public device type cannot represent a deterministic image screen
without new API:

```text
remediation FAILS
```

Do not invent a new public contract.

---

# 69. Fixture Resource Mapping

Every fixture resource ID MUST resolve to exactly one Resource Manifest entry.

Unreferenced resources are allowed only if another exact V1 fixture uses them.

For the frozen V1 matrix, resource manifest MUST contain exactly the resources
needed by the six fixtures plus their license files.

No unused render resource entry.

---

# 70. Fixture Template/Runtime Integrity

Add fixture-level SHA binding.

Registry entry also records:

```ts
readonly templateSha256: string;
readonly runtimeSha256: string;
```

Both lowercase 64-hex raw-file hashes.

These fields are part of fixture registry V1.

Task 3 verifies before browser launch.

Mismatch:

```text
resource_integrity_failure
```

unless Phase 5 introduces a dedicated fixture-integrity code through an
independent docs review; do NOT add one in this remediation.

---

# 71. Fixture Registry Hash

Freeze:

```text
fixtureRegistrySha256
```

using the same canonical parsed-data compact JSON hashing strategy as resource
manifest.

Add:

```text
fixtureRegistrySha256
```

to authoritative profile identity and Golden Manifest V1.

Therefore fixture definition changes require a new profile/golden binding.

Profile identity must be updated accordingly.

---

# 72. Profile Identity Addition

Authoritative Linux profile identity now contains:

```text
fixtureRegistrySha256
```

in addition to:

```text
resourceManifestSha256
```

Changing fixtures changes profile fingerprint/profileId.

Synchronize H1 profile schema.

---

# 73. Golden Manifest Binding Addition

Golden Manifest V1 must contain:

```text
fixtureRegistrySha256
```

and require exact match to current verified registry.

---

# M3 — EXACT BROWSER LIVE PREVIEW LAYER / RESOURCE ORDER

# 74. Canonical Phase 5 Runtime Layer

Phase 5 still-image capture uses the completed TASK 5 render controller directly.

It MUST NOT create/use:

```text
Task 6 playback controller
Task 7 host controller
Task 8 React integration
```

for authoritative PNG validation.

Reason:

```text
still capture requires exact explicit logical time,
not playback/quality/viewport presentation policy.
```

Phase 5 still proves the Browser Live Preview render-controller stack while
excluding unrelated higher-level scheduling/presentation.

---

# 75. Exact Public Symbols

During THIS remediation inspect:

```text
packages/browser-live-preview/src/index.ts
```

and write into the architecture doc the EXACT current public symbol names for:

```text
Task 4 resource session factory/type used by Task 5
Task 5 render-controller factory
Task 5 construction input
Task 5 request-render-at-time command
Task 5 getSnapshot
Task 5 subscribe
Task 5 dispose
Task 5 rendered-frame/receipt snapshot type
```

Do NOT leave conceptual names.

If the needed construction order is impossible through current public APIs:

```text
remediation FAILS
```

Do not invent new public API in documentation.

---

# 76. Resource Registration Before Controller Creation

Authoritative order:

```text
1. create Task 4 browser resource environment/session using current public API
2. register ALL fixture-required image/font/device mappings
3. verify registrations succeed
4. construct Task 5 controller using the exact public ownership-transfer/
   construction contract
5. Task 5 may perform its canonical initial time-0 render only AFTER resources
   are registered
```

This prevents the initial auto-render from racing missing mappings.

The remediation MUST confirm actual Task 5 construction API supports this
sequence.

If Task 5 internally creates an unseedable resource session before its initial
render:

```text
this is a real public-contract blocker
remediation must report it
```

Do not hide it.

---

# 77. Fixture Change

For another fixture in the same validation page/session:

canonical simplest V1 ownership is:

```text
dispose current Task 5 controller
settle/dispose its owned session according to public contract
create a fresh pre-seeded session/controller for the next fixture
```

UNLESS the actual public API provides a canonical safe resource-registry update
that remains compatible with Task 5 ownership.

Do not invent resource hot-swap at the Phase 5 orchestration layer.

During this remediation, inspect public ownership rules and freeze ONE exact
model.

---

# 78. Exact Time Request

For each required fixture/time:

```text
controller.requestRenderAtTime(timeMs)
```

using the ACTUAL public method name.

If synchronous result:

```text
ok:false
→ map to the authoritative Task 5 diagnostic domain/failure taxonomy
```

If accepted:

wait through subscription/snapshot state.

---

# 79. Committed Snapshot Match

Capture is allowed only when Task 5 current snapshot proves:

```text
status = ready
current document revision matches fixture controller revision
intendedTimeMs == requested timeMs
lastRenderedFrame != null
lastRenderedFrame.documentRevision == current revision
lastRenderedFrame.timeMs == requested timeMs
receipt.renderedTimeMs == requested timeMs
receipt.width == fixture expectedWidth
receipt.height == fixture expectedHeight
```

Use ACTUAL public snapshot field names copied into docs during remediation.

Timeout:

```text
operation_timeout
stage=frame_commit
```

Any contradictory ready snapshot:

```text
stale_frame_failure
```

---

# 80. Sequential Requests Per Fixture

Within one Task 5 controller for a fixture:

required times are requested in registry order.

Wait for exact committed snapshot before next time.

No concurrent frame capture requests.

This avoids Phase 5 introducing a second concurrency model.

---

# 81. Cleanup

After final requested time or any failure:

```text
unsubscribe
dispose Task 5 controller exactly once
allow its existing nested cleanup semantics
```

Do not dispose Task 4 session separately if ownership was transferred to Task 5.

Follow the ACTUAL public ownership contract frozen during this remediation.

---

# M1 — REMAINING FAILURE MAPPINGS

# 82. Add Prepare Failure Stages

Extend internal stage vocabulary:

```text
dependency_build
next_build
prepared_metadata_write
actual_blob_read
server_spawn
```

Use only where relevant.

---

# 83. Dependency Build Failure

Any of the four canonical workspace dependency build child processes:

```text
spawn throws
nonzero exit
timeout
required declared dist entry absent after build
```

maps:

```text
prepared_build_failure
stage = dependency_build
```

This is preparation-time failure.

---

# 84. Next Build Failure

`pnpm exec next build`:

```text
spawn throws
nonzero exit
timeout
```

maps:

```text
prepared_build_failure
stage = next_build
```

---

# 85. Prepared Metadata Write Failure

Failure to atomically write:

```text
prepared.json
```

maps:

```text
filesystem_write_failure
stage = prepared_metadata_write
```

A successfully read but semantically bad prepared metadata remains:

```text
prepared_build_failure
```

during validation.

---

# 86. Actual Blob Byte Extraction

After `toBlob` success:

```text
Blob.arrayBuffer()
```

(or the exact browser-page byte extraction mechanism frozen in Task 2) failure
maps:

```text
encode_failure
stage = actual_blob_read
```

Timeout remains:

```text
operation_timeout
stage = encode
```

if covered by the encode deadline.

---

# 87. Missing Golden Manifest File

Safe path resolves but exact:

```text
test/image-output-validation/goldens/<profileId>/manifest.json
```

does not exist:

```text
golden_missing
```

Unreadable existing file:

```text
filesystem_read_failure
```

Malformed existing file:

```text
golden_manifest_failure
```

---

# 88. Server Spawn Before Child Exists

If `child_process.spawn` itself throws/errors before a usable child process is
created:

```text
server_start_failure
stage = server_spawn
```

If child exists then bind reports EADDRINUSE:

```text
server_port_in_use
```

---

# 89. Preparation Command Failure Taxonomy

Document that:

```text
image:validate:prepare
```

uses the same internal Phase 5 failure result format.

It may produce:

```text
prepared_build_failure
filesystem_path_failure
filesystem_read_failure
filesystem_write_failure
unsupported_environment
resource_integrity_failure
```

as applicable.

It does NOT use production export errors.

---

# M2 — GOLDEN DIRECTORY / ORPHAN POLICY

# 90. Exact Golden Manifest Filename

Exactly:

```text
manifest.json
```

at:

```text
test/image-output-validation/goldens/<profileId>/manifest.json
```

No other JSON manifest name.

---

# 91. Exact Profile Directory Contents

After a SUCCESSFUL committed update, profile directory contains:

```text
manifest.json
+
exactly the PNG filenames referenced by manifest entries
```

No subdirectories.

No extra files.

---

# 92. Validate / Inspect Extra Entry Policy

Before comparison, enumerate the profile directory safely.

Any:

```text
extra regular file
extra PNG
extra JSON
subdirectory
unrecognized filesystem entry
```

maps:

```text
golden_manifest_failure
```

Do not ignore `.DS_Store`, `Thumbs.db`, temp files or editor backups.

Canonical golden directory must be clean.

---

# 93. Update Extra Entry Policy

Update ALSO refuses a dirty profile directory containing an entry not owned by
the prior valid manifest.

It does not automatically delete unknown files.

Result:

```text
golden_manifest_failure
```

This prevents the writer from deleting files it did not own.

---

# 94. Manifest-Owned Obsolete PNG

Only a PNG referenced by the PREVIOUS valid manifest may be classified as
obsolete and removed after a successful reviewed fixture-set change.

No prefix/glob cleanup.

---

# L1 — WORDING SYNCHRONIZATION

# 95. Unsupported Profile Summary

Search all active Phase 5 docs.

Canonical statement everywhere:

```text
An unsupported or mismatched environment cannot validate, update, or inspect.
```

No summary may omit `inspect`.

Historical finding text may remain if explicitly historical.

---

# FAILURE TAXONOMY / NEW PROFILE MODEL SYNCHRONIZATION

# 96. Remove Native Windows Profile Failure Paths

Because authoritative native Windows profiles are removed from V1, remove
active failure-table rows referring to:

```text
Windows exact native profile selection
Windows golden update
Windows inspect
```

Host OS may be Windows, but validation executes the Linux OCI profile.

Docker/OCI launcher unavailable:

```text
unsupported_environment
```

---

# 97. OCI Launcher Failure Mapping

Local launcher:

```text
docker executable missing
docker daemon unavailable
pinned image digest cannot be launched
```

maps:

```text
unsupported_environment
```

unless failure is a safe filesystem read/path issue before launcher execution.

Do not add a product-facing Docker error taxonomy.

Sanitized stage may be:

```text
oci_launcher
```

Add it if stage vocabulary is exhaustive.

---

# 98. Profile Binding Fields

Synchronize:

```text
profile identity
Golden Manifest V1
prepared validation metadata where relevant
```

with:

```text
resourceManifestSha256
fixtureRegistrySha256
rasterContractId
Chromium executable SHA
browser version
```

No stale `chromiumRevision`.

---

# 99. Golden Manifest V1 Addition

Ensure manifest exact fields are now:

```text
version
profileId
profileFingerprintSha256
resourceManifestSha256
fixtureRegistrySha256
entries
```

No stale schema missing fixture registry binding.

---

# CROSS-DOCUMENT TASK OWNERSHIP

# 100. Task 2 Primary Ownership

Task 2 must own:

```text
exact dependency build chain
dist verification
source identity
dependencyBuildIdentity
buildEnvironmentIdentity
nextArtifactIdentity
prepared metadata V2
Linux OCI profile launcher/handoff
Playwright install/verify
Chromium executable SHA
two-stage profile verification
exact browser launch/context
validation route/readiness
Task4 resource-session + Task5 render-controller orchestration foundation
exact decode primitive
server/browser cleanup
NO canonical fixture/resource set
NO committed goldens
```

---

# 101. Task 3 Primary Ownership

Task 3 owns:

```text
fixture registry V1
six exact fixtures
template/runtime JSONs
fixture hashes
fixtureRegistrySha256
resource manifest/resources
font resource
device geometry metadata
alpha sentinel
full decode/oracle fixture tests
NO committed golden writing
```

---

# 102. Task 4 Primary Ownership

Task 4 owns:

```text
safe filesystem reader/writer
Golden Manifest V1
validate/update/inspect commands
distinct command flows
update rollback transaction
golden directory exact-content policy
.gitignore
initial goldens via canonical update
```

No ad-hoc writer.

---

# 103. Task 5 Primary Ownership

Task 5 owns:

```text
digest-pinned Linux CI
prepare + validate CI
Docker/local launcher hardening
prepared build immutability
resource/fixture/profile/golden preflight stress
cleanup/leak stress
operation taxonomy exhaustive regression
unsupported-environment diagnostics
```

No native Windows golden lane in V1.

---

# 104. Independent Review File Status

Preserve latest incoming independent result:

```text
Blocker: 2
High: 6
Medium: 3
Low: 1
```

Mark:

```text
Round 4 remediation applied
independent re-review NOT YET RUN
implementation gate CLOSED
```

Do NOT mark findings independently closed.

---

# 105. CURRENT_STATE

After successful Round 4 application:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 2
High 6
Medium 3
Low 1

Documentation remediation Round 4 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 106. docs/index

Keep Phase 5 canonical docs AVAILABLE.

No implementation status change.

Index Round 4 task only if task indexing is repository convention.

---

# 107. No Implementation Changes

Do NOT modify:

```text
packages/*
apps/*
tests
fixtures
resource binaries
golden binaries
profile/resource/golden/fixture manifests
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

# 108. B1 Audit

Verify exact:

```text
four-package dependency build order
actual manifest-declared entry verification
actual generated output roots
dependency artifact identity
clean-checkout support
```

No reliance on preexisting dist.

---

# 109. B2 Audit

Verify separate exact flows for:

```text
validate
inspect
update
```

and:

```text
initial golden creation
missing golden during update
existing mismatch during update
render-all-before-write
rollback
manifest-last
dirty profile rejection
success summary
```

No update depends on old pixel equality.

---

# 110. H1 Audit

Verify:

```text
apps/web/src included
full relevant source over-approximation
.env rejection
parent env not inherited arbitrarily
NEXT_PUBLIC_* exact canonical values or explicit none
NODE_OPTIONS cleared
build env hash
```

No placeholder.

---

# 111. H2 Audit

Verify prepared metadata V2 binds:

```text
source
dependency dist
build env
actual .next artifacts
BUILD_ID
Node
Next
```

and validate checks before and after run.

---

# 112. H3 Audit

Verify no active:

```text
chromiumRevision
undocumented revision API
```

and two-stage version verification is exact.

---

# 113. H4 Audit

Verify exact:

```text
createImageBitmap
options
scratch Canvas
2D context options
draw sequence
getImageData
bitmap.close
same function actual/golden
sentinel fixture/coordinates
```

---

# 114. H5 Audit

Verify:

```text
fixture registry path/schema
exact six entries
exact dimensions
exact times
resource IDs
template/runtime paths
fixture hashes
fixture registry hash
required golden set source
device public geometry exact fields/values
```

No self-defining golden coverage.

---

# 115. H6 Audit

Verify active docs clearly state:

```text
one authoritative Linux OCI pixel profile
Windows host uses that OCI profile
no native Windows exact-pixel profile V1
```

No stale Windows golden roots.

---

# 116. M1 Audit

Verify missing mappings added for:

```text
dependency build
next build
prepared metadata write
Blob byte extraction
missing golden manifest
server spawn-before-child
OCI launcher
```

---

# 117. M2 Audit

Verify:

```text
manifest exact path
directory exact contents
validate extras
inspect extras
update extras
obsolete ownership
```

---

# 118. M3 Audit

Verify docs contain ACTUAL public symbol names and a feasible:

```text
resource registration before Task5 creation
```

sequence.

If actual APIs cannot support it:

Round 4 MUST FAIL rather than inventing an API.

---

# 119. L1 Audit

All active unsupported-environment summaries include:

```text
validate, update, or inspect
```

---

# 120. Round 1–3 Regression Audit

Re-check prior canonical decisions not superseded by Round 4:

```text
path security
atomic writer
read-only boundary
OS-temp lifecycle
fixed port
timeout/cleanup
alpha roundtrip
resource hash/provenance
font coverage
safe identifier grammar
failure taxonomy
Task4 .gitignore
prepared harness
Chromium launch/context
```

Where Round 4 intentionally supersedes:

```text
native Windows profile
chromiumRevision
prepared metadata V1
```

ensure no stale active authority remains.

---

# 121. Documentation Gates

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

# 122. Independent Re-Review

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

Round 4 is complete only if:

```text
[ ] B1 fully addressed
[ ] B2 fully addressed
[ ] H1 fully addressed
[ ] H2 fully addressed
[ ] H3 fully addressed
[ ] H4 fully addressed
[ ] H5 fully addressed
[ ] H6 fully addressed
[ ] M1 fully addressed
[ ] M2 fully addressed
[ ] M3 fully addressed
[ ] L1 fully addressed
[ ] clean-checkout dependency build exact
[ ] actual dist entry paths recorded
[ ] source inventory complete
[ ] env allowlist exact
[ ] required NEXT_PUBLIC values exact or explicit none
[ ] dependency artifact hash exact
[ ] `.next` artifact hash exact
[ ] prepared metadata V2 exact
[ ] validate/update/inspect flows separate
[ ] update first-golden path exact
[ ] update rollback exact
[ ] golden dir exact-content policy exact
[ ] no chromiumRevision
[ ] executable SHA + browser.version exact
[ ] single Linux OCI profile exact
[ ] Windows host OCI workflow exact
[ ] actual/golden decode algorithm exact
[ ] alpha sentinels exact
[ ] fixture registry exact
[ ] fixture matrix exact
[ ] fixture hash binding exact
[ ] device geometry exact public fields/values
[ ] Task5 exact public factory/method/snapshot names recorded
[ ] resources registered before Task5 initial render
[ ] failure mapping additions exact
[ ] unsupported summary exact
[ ] Round1–3 non-superseded decisions preserved
[ ] review remains uncertified
[ ] gate remains CLOSED
[ ] no production/test/binary/manifest/lockfile/gitignore/CI changes
[ ] docs gates pass
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Incoming Review Findings

State:

```text
Blocker: 2
High: 6
Medium: 3
Low: 1
```

## B1 — Clean Checkout / Dependency Build

Report exact build sequence, dist verification and dependency artifact identity.

## B2 — Validate / Update / Inspect

Report three separate flows, initial golden creation, transaction/rollback and
directory cleanliness policy.

## H1 — Source / Build Environment Identity

Report full source inventory, env allowlist, exact public env values and build
environment hash.

## H2 — `.next` Artifact Binding

Report artifact inventory/exclusions, V2 prepared metadata and pre/post
verification.

## H3 — Browser Identity / Profile Finalization

Report removal of revision dependency, executable SHA, browser.version and
two-stage verification.

## H4 — Decoded RGBA Oracle

Report exact decode API/options, scratch Canvas/readback/disposal and sentinel
coordinates.

## H5 — Fixture Coverage

Report registry schema, six exact fixtures, dimensions/times/resources,
fixture hashes and device geometry.

## H6 — Authoritative Raster Environment

Confirm native Windows exact-pixel profiles were removed from V1 and Windows
hosts use the pinned Linux OCI profile.

## M1 — Remaining Failure Mapping

## M2 — Golden Directory / Orphan Policy

## M3 — Exact Browser Live Preview Layer

Report exact public symbols and resource-before-controller sequence verified
from source.

## L1 — Unsupported Profile Wording

## Round 1–3 Regression Check

## Cross-Document / Task Ownership

## Code / Dependencies

State exactly:

```text
No production code, tests, fixtures, resource binaries, golden binaries,
profile/resource/golden/fixture manifests, .gitignore, package manifests,
lockfiles, CI workflows, database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful Round 4 application:

```text
No known Round 4 remediation omission; independent review has not yet
re-certified the documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 4 applied. Re-run the independent documentation review. Do not begin implementation.**
