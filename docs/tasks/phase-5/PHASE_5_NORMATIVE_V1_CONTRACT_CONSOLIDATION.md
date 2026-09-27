# Codex Task — Phase 5 Normative V1 Contract Consolidation
## Close B1, H1–H4, M1–M4 and Eliminate Fragmented / Historical Contract Dependencies

The independent review of the simplified Phase 5 architecture returned:

```text
Blocker: 1
High:    4
Medium:  4
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

The simplified derived-image architecture is directionally correct.

The ROOT CAUSE of the remaining findings is now different from the earlier
Rounds:

```text
the active Phase 5 contract is still fragmented across:
- new simplified normative sections,
- older "already-frozen" references,
- historical/non-normative appendices,
- conceptual placeholders.
```

This causes a reviewer or implementer to reconstruct the real contract from
multiple generations of documentation.

That is no longer acceptable.

This task MUST consolidate the COMPLETE Phase 5 V1 implementation-significant
contract into ONE SELF-CONTAINED NORMATIVE ACTIVE SPEC.

No active normative rule may depend on a historical appendix.

This is DOCUMENTATION ONLY.

Do NOT begin Phase 5 implementation.

Do NOT modify production source, tests, scripts, Dockerfile, fixtures,
resources, goldens, manifests, package manifests, lockfile, `.gitignore`, CI,
database or migrations.

---

# 1. Mandatory Primary-Source Verification

Verify the current official documentation before editing.

Required primary sources:

```text
Docker build context:
https://docs.docker.com/build/concepts/context/

Docker buildx build:
https://docs.docker.com/reference/cli/docker/buildx/build/

Dockerfile RUN --network:
https://docs.docker.com/reference/dockerfile/#run---network

Docker image inspect:
https://docs.docker.com/reference/cli/docker/image/inspect/

Docker image rm:
https://docs.docker.com/reference/cli/docker/image/rm/

Docker container run:
https://docs.docker.com/reference/cli/docker/container/run/

Docker inspect:
https://docs.docker.com/reference/cli/docker/inspect/

Docker labels:
https://docs.docker.com/engine/manage-resources/labels/

Docker none network:
https://docs.docker.com/engine/network/drivers/none/

Next.js CLI:
https://nextjs.org/docs/app/api-reference/cli/next

Next.js environment variables:
https://nextjs.org/docs/pages/guides/environment-variables

Next.js self-hosting:
https://nextjs.org/docs/app/guides/self-hosting

Playwright Docker:
https://playwright.dev/docs/docker

Playwright BrowserType:
https://playwright.dev/docs/api/class-browsertype

Playwright Page:
https://playwright.dev/docs/api/class-page
```

Verify and record at minimum:

```text
Docker:
- build platform is explicit with --platform
- buildx --load exports single-platform output into local Docker image store
- --iidfile records the build image ID
- image inspect exposes Os / Architecture / labels
- Dockerfile RUN supports per-instruction --network=default|none
- image rm by tag removes that tag; multiple tags protect shared image identity
- docker run --network none leaves loopback
- docker run supports --read-only, tmpfs, shm-size, cidfile and labels

Next:
- next start requires next build first
- next start supports --hostname and --port
- NEXT_PUBLIC_* values are frozen at next build
- runtime server variables can be read server-side

Playwright:
- official Docker image contains browsers and OS deps, not the npm package
- project Playwright version must match the image version
- BrowserType.launch supports explicit env
- BrowserType.executablePath() is public
- Browser.version() is public
- page.evaluate returns serializable data
```

Do not use a blog/community article when primary docs cover the same point.

---

# 2. Required Repository Reading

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
14. exact manifests/build scripts for:
    - template-schema
    - template-engine
    - scene-renderer
    - browser-live-preview
    - web
15. actual Browser Live Preview source contracts needed by Phase 5
16. current CI workflows
17. `.gitignore`

---

# 3. Incoming Findings To Close

Close exactly:

```text
B1 — profile-probe transfer still contradictory

H1 — linux/amd64 build + local image-store output not exact
H2 — build-time network access not instruction-bounded
H3 — runtime entrypoint/environment/validation-route activation incomplete
H4 — active update/inspect transfer contract incomplete

M1 — canonical control/hash file schemas/paths incomplete
M2 — image/container label names + runtime command env names incomplete
M3 — derived-image cleanup not concurrency-safe
M4 — private browser bridge wire contract incomplete
```

---

# 4. Normative Consolidation Rule

Rewrite the ACTIVE normative part of:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

so that a Task 2–5 implementer can read ONLY the active normative section and
implement Phase 5 without consulting:

```text
historical review reports
Round 1–8 remediation text
superseded appendices
completion reports
"already frozen elsewhere" prose
```

Historical material MAY remain after a clear divider:

```text
# Historical / Non-Normative Appendix
```

But:

```text
NOTHING below that heading may be required to implement V1.
```

If a rule is still required, COPY its complete exact current definition into
the active normative section.

---

# PART A — EXACT DOCKER BUILD CONTRACT

# 5. Authoritative Build Tool

Freeze ONE build command family:

```text
docker buildx build
```

Do NOT permit ordinary `docker build` as an equivalent canonical path.

Reason:

```text
Phase 5 requires an explicit --load contract independent of the active buildx
driver.
```

---

# 6. Exact Target Platform

Every Phase 5 derived-image build MUST specify:

```text
--platform=linux/amd64
```

No daemon-native default.

If the active builder cannot produce/load linux/amd64:

```text
unsupported_environment
stage = docker_build
```

---

# 7. Single-Platform Local-Store Output

Every derived-image build MUST specify:

```text
--load
```

For this single-platform build, the result MUST be available in the local Docker
image store for:

```text
docker image inspect
docker run
```

Do not rely on driver-default output semantics.

---

# 8. Exact Run-Unique Local Tag

Generate:

```text
runId = 32 lowercase hex
```

Local derived-image tag:

```text
app-promo-image-validation:<runId>
```

Before build:

```text
docker image inspect <runUniqueTag>
```

MUST report not found.

If the run-unique tag already exists:

```text
unsupported_environment
stage = derived_image
```

Do not overwrite/reuse it.

---

# 9. Exact IID File

Host path:

```text
<host-run-root>/derived-image.id
```

Build uses:

```text
--iidfile=<host-run-root>/derived-image.id
```

After success, exact trimmed content:

```text
^sha256:[a-f0-9]{64}$
```

This is:

```text
derivedImageId
```

---

# 10. Exact Canonical Build Invocation

The launcher constructs argv DIRECTLY, no shell interpolation.

Canonical semantic argv:

```text
docker
buildx
build
--platform=linux/amd64
--load
--iidfile=<absolute-host-run-root>/derived-image.id
--tag=app-promo-image-validation:<runId>
--file=scripts/image-validation/Validation.Dockerfile

--label=com.app-promo.image-validation.schema=1
--label=com.app-promo.image-validation.command=<command>
--label=com.app-promo.image-validation.subject=<subject>
--label=com.app-promo.image-validation.build-context-sha256=<buildContextSha256>
--label=com.app-promo.image-validation.repository-source-sha256=<repositorySourceIdentitySha256>
--label=com.app-promo.image-validation.bootstrap-sha256=<environmentBootstrapSha256>
--label=com.app-promo.image-validation.raster-contract=pw-chromium-headless-v1
--label=com.app-promo.image-validation.base-image=<exactRepositoryAtDigest>
--label=com.app-promo.image-validation.target-platform=linux/amd64

<normal command labels when applicable>

-
```

The final:

```text
-
```

means deterministic tar build context is read from STDIN.

The launcher writes EXACT verified tar bytes to buildx stdin.

No repository path is passed as build context.

---

# 11. Normal-Command Image Labels

For:

```text
validate
update
inspect
```

add exactly:

```text
com.app-promo.image-validation.profile-id=<activeProfileId>
com.app-promo.image-validation.profile-fingerprint-sha256=<profileFingerprintSha256>
com.app-promo.image-validation.resource-manifest-sha256=<resourceManifestSha256>
com.app-promo.image-validation.fixture-registry-sha256=<fixtureRegistrySha256>
```

For:

```text
prepare
profile-probe
```

these four labels MUST be absent.

---

# 12. Subject Values

Exact:

```text
prepare
→ prepare

profile-probe
→ profile-probe

validate/update/inspect
→ activeProfileId
```

Image label:

```text
com.app-promo.image-validation.subject
```

uses this value.

---

# 13. Build Platform Verification

After build:

```text
docker image inspect <derivedImageId>
```

must prove EXACT:

```text
.Id == derivedImageId
.Os == "linux"
.Architecture == "amd64"
all required image labels exact
```

Mismatch:

```text
prepared_build_failure
stage = derived_image
```

Do not run the image.

---

# PART B — BUILD NETWORK BOUNDARY

# 14. Dockerfile Syntax

Freeze:

```dockerfile
# syntax=docker/dockerfile:1
```

or a more specific reviewed Dockerfile frontend version only if current Docker
requirements demand it.

The V1 contract relies on:

```text
RUN --network=...
```

---

# 15. Base Image Resolution

The exact:

```text
repository@sha256:digest
```

from Environment Bootstrap is used as Dockerfile `FROM`.

Pull/resolve of this immutable base may use Docker builder network.

This occurs before application RUN semantics.

---

# 16. Only One Network-Enabled Application RUN

The ONLY Phase 5 Dockerfile `RUN` permitted with:

```text
--network=default
```

is the dependency-bootstrap/install RUN.

Its permitted operations are EXACTLY:

```text
Corepack/pnpm activation required by the repo
pnpm configuration required for the frozen store
pnpm install --frozen-lockfile
```

No:

```text
workspace build
Next build
browser launch
pixel validation
fixture rendering
```

inside this network-enabled RUN.

---

# 17. Dependency Install RUN

Freeze semantic content according to the actual repository package-manager
contract.

Current canonical repository evidence indicates:

```text
pnpm@11.19.0
```

The documentation MUST inspect the root manifest and record the exact source of
this version.

Canonical semantic sequence:

```text
RUN --network=default:
  activate exact repo pnpm version
  pnpm install --frozen-lockfile
```

Do not use:

```text
pnpm update
npm install
latest
unpinned Playwright
playwright install
```

---

# 18. Every Later RUN Is Networkless

EVERY Dockerfile `RUN` after dependency install MUST explicitly use:

```text
RUN --network=none ...
```

This includes:

```text
post-install integrity verification
template-schema build
template-engine build
scene-renderer build
browser-live-preview build
Next build
prepared-runtime/control-file generation/verification
any build-time test used by Task 2
```

No omitted `--network` is allowed after install.

---

# 19. Build Network Failure Mapping

If a post-install networkless step fails because required bytes are absent:

```text
prepared_build_failure
stage = docker_build
```

Do NOT reconnect the build step.

This proves all required build dependencies were captured by frozen install.

---

# 20. Task 5 Build-Network Acceptance

Task 5 MUST include a source/contract test proving:

```text
exactly one application RUN uses --network=default
all later RUN instructions explicitly use --network=none
```

No heuristic grep only if a proper Dockerfile parser/controlled template test is
available with existing dependencies.

Do not add a parser dependency solely for this unless required.

---

# PART C — EXACT RUNTIME ENTRYPOINT / ENV / ROUTE ACTIVATION

# 21. Runtime Has One Private Entrypoint

Derived image ENTRYPOINT:

```text
node
/workspace/repo/scripts/image-validation/runtime.mjs
```

Exact Dockerfile exec form:

```dockerfile
ENTRYPOINT ["node", "/workspace/repo/scripts/image-validation/runtime.mjs"]
```

No shell entrypoint.

No arbitrary user command.

---

# 22. Runtime Control File

Exact path inside derived image:

```text
/workspace/repo/.image-validation/prepared-runtime.json
```

The entrypoint MUST read/verify it before:

```text
Next spawn
Chromium launch
fixture work
```

Exact schema is frozen in Part E.

---

# 23. Container Workdir

Exact:

```text
/workspace/repo
```

Dockerfile:

```dockerfile
WORKDIR /workspace/repo
```

Runtime entrypoint still uses explicit child cwd for Next.

---

# 24. Docker Run Image Reference

Runtime launches by:

```text
derivedImageId
```

NOT by tag.

The run-unique tag exists only for concurrency-safe cleanup ownership.

---

# 25. Runtime Docker Network / FS

Exact runtime requirements:

```text
--network=none
--read-only
--shm-size=1gb
```

Writable tmpfs:

```text
--tmpfs=/tmp:rw,nosuid,nodev,size=512m
```

Do NOT freeze `noexec` on `/tmp` unless the official Playwright/Chromium image
has been demonstrated to work under that restriction.

Task 5 may harden mount flags after real browser execution proves compatibility.

No other writable mount except allowed exchange for update/inspect.

---

# 26. Exchange Mount

Only:

```text
update
inspect
```

receive:

```text
<host-run-root>/exchange
→ /workspace/exchange
read-write
```

No exchange mount for:

```text
prepare
profile-probe
validate
```

Profile-probe is stdout-only.

---

# 27. No Host Environment Passthrough

`docker run` MUST NOT use:

```text
--env-file
-e NAME
--env NAME
```

to copy host environment variables.

Runtime semantic configuration is baked into the derived image/control file.

---

# 28. Dockerfile Runtime ENV

Freeze only these semantic ENV keys:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
APP_PROMO_IMAGE_VALIDATION_BUILD=1
TZ=UTC
CI=1
```

Do NOT bake:

```text
NEXT_PUBLIC_*
proxy variables
NODE_OPTIONS
user secrets
host paths
```

---

# 29. Browser Process ENV

Playwright `chromium.launch()` supports an explicit `env`.

Freeze browser launch `env` to an explicit object derived only from:

```text
PATH
HOME=/tmp/home
TMPDIR=/tmp
TZ=UTC
LANG=C.UTF-8
LC_ALL=C.UTF-8
```

During Task 2 verify exact base-image PATH required for the bundled executable.

Do NOT forward the runtime process's full environment.

If the official image requires another environment variable for Chromium
execution, documentation amendment + independent review is required before
broadening the list.

---

# 30. Next Child ENV

Private runtime entrypoint spawns Next with an explicit env object.

Required semantic keys:

```text
PATH=<base image canonical PATH>
HOME=/tmp/home
TMPDIR=/tmp
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
APP_PROMO_IMAGE_VALIDATION_BUILD=1
TZ=UTC
CI=1
PORT=43175
HOSTNAME=127.0.0.1
```

No other:

```text
APP_*
NEXT_*
NEXT_PUBLIC_*
NODE_OPTIONS
HTTP_PROXY
HTTPS_PROXY
ALL_PROXY
NO_PROXY
```

unless explicitly listed above.

---

# 31. Exact Next Spawn

Child cwd:

```text
/workspace/repo/apps/web
```

Exact semantic argv:

```text
pnpm
exec
next
start
--hostname
127.0.0.1
--port
43175
```

The implementation may spawn the exact pnpm executable resolved from the
frozen install.

No:

```text
next dev
custom server
random port
0.0.0.0
```

---

# 32. Validation Route Activation

The validation route and readiness route use ONE active server-side gate:

```text
process.env.APP_PROMO_IMAGE_VALIDATION_BUILD === "1"
```

If false/absent:

```text
notFound / 404
```

This is checked before validation-controller/browser-only work.

Derived Phase 5 image always uses:

```text
APP_PROMO_IMAGE_VALIDATION_BUILD=1
```

for BOTH:

```text
next build
next start runtime child
```

Ordinary product production build/runtime does NOT set this key and therefore
the route remains inaccessible.

---

# 33. Build-Time Public Environment

Current Phase 5 validation build requires:

```text
NEXT_PUBLIC_* = none
```

unless direct repository inspection proves otherwise.

Because `NEXT_PUBLIC_*` is build-inlined by Next, any future requirement MUST be
added to the build-context identity and reviewed.

---

# 34. Readiness Contract

Retain exact:

```text
GET http://127.0.0.1:43175/dev/image-output-validation/ready
```

with:

```text
redirects disabled
status = 200
Content-Type application/json...
exact body:
{"ready":true,"version":1}\n
```

No server/browser validation request before readiness passes.

---

# PART D — ACTIVE TRANSFER CONTRACTS

# 35. No Normative Appendix Dependency

Define ALL schemas below in the ACTIVE normative section.

Do NOT write:

```text
"uses the previously frozen transfer contract"
"see Round 6"
"see historical appendix"
```

---

# 36. Transfer File V1

Freeze:

```ts
interface ImageValidationTransferFileV1 {
  readonly relativePath: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

Rules:

```text
relativePath:
  safe POSIX relative path under the command payload root

byteLength:
  integer >= 0

sha256:
  ^[a-f0-9]{64}$
```

---

# 37. Common Transfer Container Layout

For update/inspect runtime only:

```text
/workspace/exchange/result.json
/workspace/exchange/result.sha256
/workspace/exchange/payload/...
```

No other top-level exchange entry.

---

# 38. Result JSON Canonical Bytes

For BOTH update and inspect:

```text
recursive object-key lexical sorting
arrays preserve required canonical order
compact JSON
UTF-8
no BOM
no trailing LF
```

`result.sha256` exact bytes:

```text
<64 lowercase hex>\n
```

Hash covers raw `result.json` bytes.

---

# 39. Update Transfer Result V1

Freeze in ACTIVE authority:

```ts
interface ImageValidationUpdateTransferResultV1 {
  readonly schemaVersion: 1;
  readonly command: "update";

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;

  readonly files:
    readonly ImageValidationTransferFileV1[];
}
```

No optional fields.

Unknown keys rejected.

---

# 40. Update Payload Exact Set

Payload paths MUST equal exactly:

```text
goldens/<profileId>/manifest.json
+
one:
goldens/<profileId>/<fixtureId>--t<timeMs>.png
for every required fixture/time tuple
```

No extra file.

No missing file.

No subdirectory other than:

```text
goldens/<profileId>/
```

---

# 41. Update Host Verification Order

Before any host destination mutation:

```text
1. result.sha256
2. result.json raw hash
3. exact schema
4. profile/resource/fixture bindings
5. files sort/uniqueness
6. payload recursive enumeration == files exact set
7. raw hash/byteLength for every payload file
8. Golden Manifest parse/schema/bindings
9. Golden Manifest required tuple set
10. manifest filenames == staged PNG exact set
11. PNG raw SHA/signature checks
12. only then host golden transaction
```

No destination mutation before step 12.

---

# 42. Diagnostic JSON V1

Freeze in ACTIVE authority:

```ts
interface ImageValidationInspectDiagnosticV1 {
  readonly schemaVersion: 1;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;

  readonly fixtureId: string;
  readonly timeMs: number;

  readonly width: number;
  readonly height: number;

  readonly outcome:
    | "match"
    | "pixel_mismatch";

  readonly mismatchPixelCount: number;

  readonly actualSha256: string;
  readonly expectedSha256: string;
  readonly diffSha256: string;
}
```

No optional fields.

Unknown keys rejected.

Canonical compact JSON rules from Section 38.

---

# 43. Inspect Per-Tuple Artifact Set

For every required tuple:

```text
<fixtureId>--t<timeMs>.actual.png
<fixtureId>--t<timeMs>.expected.png
<fixtureId>--t<timeMs>.diff.png
<fixtureId>--t<timeMs>.json
```

All tuples processed in:

```text
fixtureId ascending
then timeMs ascending
```

unless a NON-PIXEL pipeline failure terminates the command.

---

# 44. Diagnostic Invariants

Match:

```text
mismatchPixelCount = 0
```

Mismatch:

```text
mismatchPixelCount >= 1
```

Mismatch pixel count:

```text
count pixel once if any RGBA channel differs
```

---

# 45. Diff PNG

For each pixel:

```text
RGBA equal
→ [0,0,0,0]

any RGBA channel differs
→ [255,0,255,255]
```

Exact tuple dimensions.

Encode using canonical Phase 5 PNG encoder.

---

# 46. Inspect Mismatch Summary V1

Freeze:

```ts
interface ImageValidationPixelMismatchSummaryV1 {
  readonly fixtureId: string;
  readonly timeMs: number;
  readonly mismatchPixelCount: number;
}
```

---

# 47. Inspect Transfer Result V3

Freeze in ACTIVE authority:

```ts
interface ImageValidationInspectTransferResultV3 {
  readonly schemaVersion: 3;
  readonly command: "inspect";

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;

  readonly outcome:
    | Readonly<{
        kind: "match";
        mismatchCount: 0;
        primaryFailure: null;
        mismatches: readonly [];
      }>
    | Readonly<{
        kind: "pixel_mismatch";
        mismatchCount: number;
        primaryFailure:
          Readonly<{
            code: "pixel_golden_mismatch";
            stage: "pixel_compare";
            fixtureId: string;
            timeMs: number;
          }>;
        mismatches:
          readonly ImageValidationPixelMismatchSummaryV1[];
      }>;

  readonly files:
    readonly ImageValidationTransferFileV1[];
}
```

No optional fields.

Unknown keys rejected.

---

# 48. Inspect Mismatch Ordering

Mismatch summaries sorted:

```text
fixtureId ascending
timeMs ascending
```

`mismatchCount == mismatches.length`.

Primary mismatch:

```text
mismatches[0]
```

always.

---

# 49. Inspect Host Precedence

Retain exact:

```text
untrusted transfer
→ filesystem_write_failure / host_writeback
→ do NOT trust pixel mismatch

trusted match + artifact writeback failure
→ filesystem_write_failure / host_writeback primary

trusted mismatch + writeback success
→ pixel_golden_mismatch / pixel_compare primary

trusted mismatch + artifact writeback failure
→ pixel_golden_mismatch remains primary
→ filesystem_write_failure / host_writeback secondary
```

---

# 50. Profile Probe Is Stdout Only

ACTIVE authority MUST contain NO:

```text
profile-probe exchange result.json
profile-probe transfer hash file
profile_probe_transfer stage
```

Probe runtime has NO exchange mount.

Successful stdout exact:

```text
canonical compact JSON bytes of
ImageValidationEnvironmentAttestationV1
+
one LF
```

stderr may contain sanitized human diagnostics.

---

# PART E — CANONICAL CONTROL FILES / HASHES

# 51. Repository Source Identity V1

Exact generated control schema:

```ts
interface ImageValidationRepositorySourceIdentityV1 {
  readonly version: 1;

  readonly files:
    readonly ImageValidationSourceIdentityFileV1[];

  readonly repositorySourceIdentitySha256: string;
}

interface ImageValidationSourceIdentityFileV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

`files` sorted path ascending.

No optional fields.

Unknown keys rejected.

---

# 52. Repository Source Identity Hash

Hash input:

```text
{
  "version": 1,
  "files": [...]
}
```

Does NOT contain:

```text
repositorySourceIdentitySha256
```

Canonical compact UTF-8 JSON:

```text
no BOM
no final LF
recursive object-key sorting
```

SHA-256 lowercase hex.

---

# 53. Repository Source Identity Path

Inside deterministic build context:

```text
__phase5/source-identity.json
```

Inside derived image:

```text
/workspace/repo/.image-validation/source-identity.json
```

Producer:

```text
host build-context builder
```

Verification:

```text
host before tar finalization
Docker build before dependency install
runtime entrypoint before server/browser
```

---

# 54. Build Context Manifest V1

Exact:

```ts
interface ImageValidationBuildContextManifestBaseV1 {
  readonly version: 1;

  readonly command:
    | "prepare"
    | "profile-probe"
    | "validate"
    | "update"
    | "inspect";

  readonly repositorySourceIdentitySha256: string;
  readonly environmentBootstrapSha256: string;

  readonly files:
    readonly ImageValidationBuildContextFileV1[];

  readonly buildContextSha256: string;
}
```

Use an exact discriminated union:

```ts
type ImageValidationBuildContextManifestV1 =
  | Readonly<
      ImageValidationBuildContextManifestBaseV1 & {
        readonly command:
          | "prepare"
          | "profile-probe";
        readonly profile: null;
      }
    >
  | Readonly<
      ImageValidationBuildContextManifestBaseV1 & {
        readonly command:
          | "validate"
          | "update"
          | "inspect";
        readonly profile:
          Readonly<{
            profileId: string;
            profileFingerprintSha256: string;
            resourceManifestSha256: string;
            fixtureRegistrySha256: string;
          }>;
      }
    >;
```

No optional fields.

Unknown keys rejected.

---

# 55. Build Context Manifest Path

Inside deterministic build context:

```text
__phase5/build-context.json
```

The manifest itself is NOT included in its `files` array.

Actual context set:

```text
manifest file
+
exact files[] set
```

---

# 56. Build Context Hash

Hash input excludes:

```text
buildContextSha256
```

and includes every other semantic manifest field.

Same canonical compact UTF-8 JSON rules.

Producer:

```text
host build-context builder
```

Verification:

```text
host before tar
Docker build immediately after COPY and before network-enabled install
runtime entrypoint against baked Prepared Runtime + image labels
```

---

# 57. Prepared Runtime V1

Exact image path:

```text
/workspace/repo/.image-validation/prepared-runtime.json
```

Common:

```ts
interface ImageValidationPreparedRuntimeBaseV1 {
  readonly version: 1;

  readonly command:
    | "prepare"
    | "profile-probe"
    | "validate"
    | "update"
    | "inspect";

  readonly subject: string;

  readonly targetPlatform: "linux/amd64";

  readonly buildContextSha256: string;
  readonly repositorySourceIdentitySha256: string;
  readonly environmentBootstrapSha256: string;

  readonly baseImageReference: string;

  readonly nodeVersion: string;
  readonly pnpmVersion: "11.19.0";
  readonly nextVersion: string;
  readonly playwrightVersion: string;

  readonly nextBuildId: string;
}
```

Use exact discriminated union:

```ts
type ImageValidationPreparedRuntimeV1 =
  | Readonly<
      ImageValidationPreparedRuntimeBaseV1 & {
        readonly command:
          | "prepare"
          | "profile-probe";
        readonly profile: null;
      }
    >
  | Readonly<
      ImageValidationPreparedRuntimeBaseV1 & {
        readonly command:
          | "validate"
          | "update"
          | "inspect";
        readonly profile:
          Readonly<{
            profileId: string;
            profileFingerprintSha256: string;
            resourceManifestSha256: string;
            fixtureRegistrySha256: string;
          }>;
      }
    >;
```

No optional fields.

Unknown keys rejected.

---

# 58. Prepared Runtime Canonical Bytes

Write exact:

```text
canonical compact UTF-8 JSON
no BOM
no final LF
```

Producer:

```text
Docker build after Next build
```

Runtime entrypoint verifies:

```text
schema
command
subject
targetPlatform
hash bindings
versions
Next BUILD_ID
image labels
```

BEFORE starting Next/Chromium.

---

# PART F — EXACT LABEL / SUBJECT / COMMAND TABLE

# 59. Image Label Keys

Freeze EXACT names:

```text
com.app-promo.image-validation.schema
com.app-promo.image-validation.command
com.app-promo.image-validation.subject
com.app-promo.image-validation.build-context-sha256
com.app-promo.image-validation.repository-source-sha256
com.app-promo.image-validation.bootstrap-sha256
com.app-promo.image-validation.raster-contract
com.app-promo.image-validation.base-image
com.app-promo.image-validation.target-platform

com.app-promo.image-validation.profile-id
com.app-promo.image-validation.profile-fingerprint-sha256
com.app-promo.image-validation.resource-manifest-sha256
com.app-promo.image-validation.fixture-registry-sha256
```

The last four exist ONLY on:

```text
validate
update
inspect
```

Unknown image labels under:

```text
com.app-promo.image-validation.*
```

are rejected.

---

# 60. Container Label Keys

At `docker run`, add EXACT:

```text
com.app-promo.image-validation.run-id=<runId>
com.app-promo.image-validation.command=<command>
com.app-promo.image-validation.subject=<subject>
com.app-promo.image-validation.build-context-sha256=<buildContextSha256>
com.app-promo.image-validation.derived-image-id=<derivedImageId>
```

No other Phase 5 container label.

---

# 61. Runtime Dynamic Environment

There is NO runId/command/profile configuration passed through environment.

Those values come from:

```text
Prepared Runtime V1
image labels
container labels for host ownership
```

Container runtime process environment is NOT an ownership source.

---

# 62. Subject Table

Exact:

| command | subject |
|---|---|
| `prepare` | `prepare` |
| `profile-probe` | `profile-probe` |
| `validate` | active profile ID |
| `update` | active profile ID |
| `inspect` | active profile ID |

---

# 63. Container Ownership Verification

After CID is available, inspect exact CID and require:

```text
.Id == cidfile ID
.Image == derivedImageId
.Config.Image == derivedImageId
.Name == "/" + containerName

container labels:
run-id exact
command exact
subject exact
build-context-sha256 exact
derived-image-id exact
```

Only then Phase 5 owns cleanup authority.

---

# PART G — CONCURRENCY-SAFE IMAGE CLEANUP

# 64. Never Remove Derived Image By ID

Phase 5 MUST NOT cleanup via:

```text
docker image rm <derivedImageId>
```

because multiple concurrent runs can resolve to the same content-addressed image
ID.

---

# 65. Cleanup Only The Run-Unique Tag

Build owns exactly:

```text
app-promo-image-validation:<runId>
```

Cleanup attempts only:

```text
docker image rm app-promo-image-validation:<runId>
```

without:

```text
--force
```

Docker documents that removing a tag from a multiply-tagged image only removes
that tag.

This is concurrency-safe ownership.

---

# 66. Run-Unique Tag Verification

Before removal:

```text
docker image inspect <runUniqueTag>
```

must prove:

```text
.Id == derivedImageId
```

If tag resolves elsewhere:

```text
cleanup is NOT attempted
cleanup_failure / derived_image
```

when no prior primary failure, otherwise secondary cleanup diagnostic.

---

# 67. Shared Image Object

If another run's tag or running container still references the same image
object:

```text
that other reference is not touched
```

If removal of the run's own tag fails:

```text
cleanup_failure
```

according to normal precedence.

Do not force-remove.

---

# 68. Pre-Existing Image Object

It is acceptable for the content-addressed derived image object to have existed
before this run due build cache / identical previous build.

The run owns:

```text
its unique tag
its runtime container
its host run root
```

It does NOT claim exclusive ownership of the image object.

---

# PART H — PRIVATE BROWSER BRIDGE V1

# 69. Exact Global Name

Validation page defines exactly:

```text
window.__APP_PROMO_IMAGE_VALIDATION_V1__
```

Only on:

```text
/dev/image-output-validation
```

when the validation-build gate is active.

No product route.

No package-root export.

---

# 70. Bridge Interface

Freeze:

```ts
interface ImageValidationBrowserBridgeV1 {
  readonly version: 1;

  execute(
    request: ImageValidationBridgeRequestV1
  ): Promise<ImageValidationBridgeResponseV1>;
}
```

Harness requires exactly:

```text
version
execute
```

---

# 71. Request ID

Every request has:

```text
requestId
```

grammar:

```text
^[a-f0-9]{32}$
```

generated by Node harness.

---

# 72. Generation

Fixture initialization creates monotonically increasing:

```text
generation
```

positive safe integer.

All render/dispose requests use the exact current generation.

---

# 73. Resource Wire Payload

Raw verified resource bytes cross the Playwright `page.evaluate` boundary as
STANDARD BASE64 strings.

No:

```text
ArrayBuffer transfer ownership
SharedArrayBuffer
object URL
network URL
filesystem path
```

Freeze:

```ts
interface ImageValidationBridgeResourceV1 {
  readonly resourceId: string;
  readonly bytesBase64: string;
}
```

Standard RFC-4648 alphabet with padding.

No whitespace.

---

# 74. Initialize Fixture Request

Freeze:

```ts
interface ImageValidationBridgeInitializeV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly op: "initialize_fixture";

  readonly fixtureId: string;

  readonly templateJson: string;
  readonly runtimeJson: string;
  readonly resourceManifestJson: string;

  readonly resources:
    readonly ImageValidationBridgeResourceV1[];
}
```

No URL/path field.

---

# 75. Initialize Success

Freeze:

```ts
interface ImageValidationBridgeInitializeSuccessV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: true;
  readonly op: "initialize_fixture";

  readonly generation: number;
  readonly fixtureId: string;
  readonly totalDurationMs: number;
}
```

The bridge:

```text
creates same-realm Canvas adapters
prepares/registers resources
constructs Task 5 controller only after mappings are ready
```

---

# 76. Render Request

Freeze:

```ts
interface ImageValidationBridgeRenderFrameV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly op: "render_frame";

  readonly generation: number;
  readonly fixtureId: string;
  readonly timeMs: number;
}
```

---

# 77. Render Success

Freeze:

```ts
interface ImageValidationBridgeRenderFrameSuccessV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: true;
  readonly op: "render_frame";

  readonly generation: number;
  readonly fixtureId: string;
  readonly timeMs: number;

  readonly receipt:
    Readonly<{
      sceneGraphVersion: string;
      renderedTimeMs: number;
      width: number;
      height: number;
    }>;

  readonly pngBase64: string;
  readonly preEncodeRgbaBase64: string;
}
```

`receipt` must equal current Task 5/renderer receipt semantics.

`preEncodeRgbaBase64` decoded byte length:

```text
width * height * 4
```

---

# 78. Dispose Request

Freeze:

```ts
interface ImageValidationBridgeDisposeFixtureV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly op: "dispose_fixture";

  readonly generation: number;
  readonly fixtureId: string;
}
```

---

# 79. Dispose Success

Freeze:

```ts
interface ImageValidationBridgeDisposeFixtureSuccessV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: true;
  readonly op: "dispose_fixture";

  readonly generation: number;
  readonly fixtureId: string;

  readonly quiescent: true;
}
```

Only after:

```text
controller disposed
resource-session cleanup observed
mapping finalizer acknowledgements observed
tracked late operations settled
```

---

# 80. Bridge Error

Freeze:

```ts
interface ImageValidationBridgeErrorV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: false;

  readonly op:
    | "initialize_fixture"
    | "render_frame"
    | "dispose_fixture";

  readonly generation: number | null;

  readonly error:
    Readonly<{
      code: string;
      stage: string;
      message: string;
    }>;
}
```

No stack, absolute path or URL.

---

# 81. Request / Response Unions

Freeze:

```ts
type ImageValidationBridgeRequestV1 =
  | ImageValidationBridgeInitializeV1
  | ImageValidationBridgeRenderFrameV1
  | ImageValidationBridgeDisposeFixtureV1;

type ImageValidationBridgeResponseV1 =
  | ImageValidationBridgeInitializeSuccessV1
  | ImageValidationBridgeRenderFrameSuccessV1
  | ImageValidationBridgeDisposeFixtureSuccessV1
  | ImageValidationBridgeErrorV1;
```

---

# 82. Serial Execution

One page:

```text
at most one execute request in flight
```

No concurrent render calls.

---

# 83. Timeout / Late Response

If Node timeout wins:

```text
requestId is abandoned
late response cannot become semantic success
page-side retained cleanup still settles
```

No late resource ownership leak.

---

# 84. Stale Generation

Wrong generation:

```text
ok:false
controller_state_failure
stage = browser_bridge
```

No render/resource mutation.

---

# 85. Fixture Replacement

Exactly:

```text
dispose current fixture to quiescence
→ initialize next fixture
```

No hot swap.

---

# 86. Node Wire Validation

Validate every response:

```text
version
requestId
op
generation
fixtureId
receipt
base64 grammar
decoded byte lengths
```

Contradiction:

```text
controller_state_failure
stage = browser_bridge
```

---

# PART I — FAILURE TAXONOMY DELTA

# 87. Build Platform Failure

```text
builder cannot produce/load linux/amd64
derived image Os/Architecture mismatch
→ unsupported_environment
  stage = docker_build
```

Build failure after platform support exists:

```text
prepared_build_failure
stage = docker_build
```

---

# 88. Build Network Contract Failure

Impermissible network-enabled post-install RUN:

```text
prepared_build_failure
stage = docker_build
```

---

# 89. Runtime Control Failure

Prepared Runtime:

```text
missing
schema invalid
label/hash/version/command mismatch
→ prepared_build_failure
  stage = prepared_runtime
```

Add:

```text
prepared_runtime
```

---

# 90. Image Cleanup

Run-tag cleanup failure:

```text
cleanup_failure
stage = derived_image
```

when no primary failure.

Otherwise secondary cleanup diagnostic.

---

# 91. Browser Bridge

```text
bridge missing/version wrong
→ page_setup_failure / browser_bridge

wire schema/requestId/op/generation contradiction
→ controller_state_failure / browser_bridge

dispose cannot reach quiescent before deadline
→ cleanup_failure / resource_quiescence
```

Existing primary-failure precedence remains.

---

# PART J — COMMAND MATRIX

# 92. Prepare

Context:

```text
source/tooling
environment bootstrap
control manifests
```

Build:

```text
linux/amd64
install network enabled only for install
later RUNs network none
```

Runtime smoke:

```text
exact derived image ID
--network none
--read-only
no exchange
subject prepare
```

No profile/resources/fixtures/goldens.

---

# 93. Profile Probe

Same foundational context.

Runtime:

```text
--network none
--read-only
no exchange
subject profile-probe
stdout-only attestation
```

---

# 94. Validate

Context includes:

```text
source
bootstrap
profiles
resources
fixtures
active expected goldens
```

Runtime:

```text
--network none
--read-only
no exchange
active profile subject
```

---

# 95. Update

Context includes:

```text
source
bootstrap
profiles
resources
fixtures
NO old goldens
```

Runtime:

```text
--network none
--read-only
exchange RW
Update Transfer V1
```

---

# 96. Inspect

Context includes:

```text
source
bootstrap
profiles
resources
fixtures
active expected goldens
```

Runtime:

```text
--network none
--read-only
exchange RW
Diagnostic JSON V1
Inspect Result V3
```

---

# PART K — TASK OWNERSHIP

# 97. Task 2

Owns:

```text
source-files manifest
environment bootstrap
Validation.Dockerfile
sanitized context/tar
source identity
build-context manifest
buildx platform/load/iidfile
run-unique image tag
derived-image verification
Prepared Runtime V1
runtime entrypoint
sanitized Next/browser env
route/readiness
Browser Bridge V1
Canvas/controller capture foundation
prepare
profile-probe
quiescence foundation
```

No final profile/resources/fixtures/goldens.

---

# 98. Task 3

Owns:

```text
resource manifest/resources
exact-six fixtures
fixture registry
probe attestation consumption
profiles.json
exact resource mappings
```

---

# 99. Task 4

Owns:

```text
Golden Manifest
Update Transfer V1
Inspect Diagnostic JSON V1
Inspect Result V3
validate/update/inspect
diff/PNG artifacts
exchange verification
safe host writer
rollback
.gitignore
initial goldens
```

---

# 100. Task 5

Owns hardening:

```text
linux/amd64
buildx --load/local-store behavior
per-RUN network contract
runtime env sanitization
route gate
control-file canonical bytes
label exactness
concurrent tag cleanup
Browser Bridge wire
late response/quiescence
transfer tamper
network-none/read-only runtime
secret context isolation
CI
```

---

# PART L — REVIEW / STATUS

# 101. Phase 5 Plan

Synchronize plan with this self-contained normative contract.

No task criteria may depend on historical appendix.

---

# 102. Review Checklist

Add explicit checks for:

```text
linux/amd64 + --load
per-RUN network
entrypoint/env
route gate
Update Transfer V1
Diagnostic JSON V1
Source Identity V1
Build Context Manifest V1
Prepared Runtime V1
label keys
tag-only cleanup
Browser Bridge V1
```

---

# 103. CURRENT_STATE

After successful documentation application:

```text
Phase 5 — Documentation / Planning

Normative V1 contract consolidation applied.

Implementation gate remains CLOSED.

Next action:
run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning against the consolidated
normative V1 contract.
```

---

# 104. No Implementation Changes

Do NOT modify:

```text
production source
tests
scripts
Dockerfile
source-files.json
environment-bootstrap.json
fixtures
resources
goldens
profile/resource/golden/fixture manifests
.gitignore
package manifests
pnpm-lock.yaml
CI
database
migrations
```

Documentation/status only.

---

# 105. Documentation Gates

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

# 106. New Pre-Submission Architecture Audit

Before completion answer ALL:

```text
A. Is active normative V1 implementable without historical appendix?
B. Is exact Docker build command fully specified?
C. Is linux/amd64 guaranteed?
D. Is derived image definitely in local image store?
E. Can only dependency install access build network?
F. Is runtime entrypoint exact?
G. Is Next runtime env exact?
H. Is validation route activation exact?
I. Are update and inspect transfer schemas self-contained in active authority?
J. Are source/build/prepared control files exact?
K. Are all image/container label names exact?
L. Is concurrent derived-image cleanup safe?
M. Is Browser Bridge V1 wire protocol exact?
N. Is profile-probe truly stdout-only?
O. Can Task 2 be implemented without Task 3/4 decisions?
P. Is every active failure mapped exactly once?
Q. Is every superseded rule clearly non-normative?
```

Any unresolved/no:

```text
task incomplete
```

---

# Completion Gate

This task is complete only if:

```text
[ ] B1 closed
[ ] H1 closed
[ ] H2 closed
[ ] H3 closed
[ ] H4 closed
[ ] M1 closed
[ ] M2 closed
[ ] M3 closed
[ ] M4 closed
[ ] one self-contained active normative contract
[ ] no implementation dependency on historical appendix
[ ] buildx exact
[ ] --platform linux/amd64 exact
[ ] --load exact
[ ] --iidfile exact
[ ] run-unique tag exact
[ ] image Os/Architecture checks exact
[ ] only install RUN network default
[ ] all later RUN network none
[ ] runtime entrypoint exact
[ ] runtime env exact
[ ] browser env exact
[ ] next start exact
[ ] route activation exact
[ ] Update Transfer V1 active
[ ] Diagnostic JSON V1 active
[ ] Inspect Result V3 active
[ ] source identity path/schema/hash exact
[ ] build context path/schema/hash exact
[ ] prepared runtime path/schema/bytes exact
[ ] image label keys exact
[ ] container label keys exact
[ ] cleanup tag-only exact
[ ] no image-ID removal
[ ] Browser Bridge V1 exact
[ ] bridge bytes ownership exact
[ ] bridge timeout/stale behavior exact
[ ] failure taxonomy synchronized
[ ] Task 2–5 ownership synchronized
[ ] review checklist synchronized
[ ] A–Q all pass
[ ] implementation gate CLOSED
[ ] no implementation files changed
[ ] documentation gates pass
```

---

# Completion Report

Report EXACTLY:

## Documents Changed

## Root Cause

Explain the fragmented-normative-contract problem.

## Primary-Source Verification

Report Docker / Next / Playwright facts confirmed.

## Normative Consolidation

Confirm implementation no longer depends on historical appendices.

## Docker Build Contract

Report buildx command, linux/amd64, --load, iidfile, tag and inspect checks.

## Build Network Contract

Report dependency-install-only network and all later `RUN --network=none`.

## Runtime Entry / Environment / Route

Report entrypoint, workdir, runtime flags, browser env, Next env/argv and route
activation.

## Active Transfer Contracts

Report Update Transfer V1, Diagnostic JSON V1 and Inspect Result V3.

## Control Files / Hashes

Report Source Identity V1, Build Context Manifest V1, Prepared Runtime V1 paths,
schemas and canonical bytes.

## Labels / Ownership

Report exact image/container label keys and subject table.

## Concurrent Image Cleanup

Confirm run-unique-tag-only cleanup and no image-ID removal.

## Browser Bridge V1

Report global name, request/response unions, base64 data ownership,
receipt/RGBA/PNG response and timeout/stale behavior.

## Failure Taxonomy

## Task Ownership

## Architecture Audit A–Q

Report every answer.

## Code / Dependencies

State exactly:

```text
No production code, tests, scripts, Dockerfile, source-files manifest,
environment-bootstrap, fixtures, resources, goldens, profile/resource/golden/
fixture manifests, .gitignore, package manifests, lockfiles, CI workflows,
database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run against the
consolidated normative V1 contract.
```

## Known Issues

For successful application:

```text
No known normative-contract consolidation omission; independent review has not
yet re-certified Phase 5.
```

## Final Decision

Use exactly:

**Phase 5 normative V1 contract consolidation applied. Re-run the independent documentation review. Do not begin implementation.**
