# Local/Test Image Output Validation Architecture

## Status

AVAILABLE — self-contained canonical Phase 5 normative V1 contract. The independent review recorded
exact final unresolved counts `Blocker 0 / High 0 / Medium 0 / Low 0`. Phase 5 is COMPLETE AND
CLOSED: Task 2 is COMPLETE AND LIVE-CERTIFIED from the user-host Windows PowerShell + Docker
Desktop authority; Task 3 is COMPLETE AND LIVE-CERTIFIED from the same authority; and Task 4 is
COMPLETE AND LIVE-CERTIFIED from the same authority. Task 4's four mandatory-preflight
documentation blockers and seven pre-live audit blockers remain resolved in this ACTIVE V1. The
live sequence passed prepare, profile-probe, update, both matching inspect runs, the controlled
shadow-projection mismatch proof, and final validate. It produced the exact eight-PNG canonical
profile plus manifest, preserved all frozen identities, and left zero owned containers,
run-unique images, or host run roots. Task 5 is COMPLETE AND LIVE-CERTIFIED; Task 6 is COMPLETE.
The final fail-fast user-host Docker/Chromium certification passed, and hosted GitHub Actions run
`36426191848` (run number 8) passed all authoritative steps on final implementation commit
`eba3f5852aa34b4fe60f0db0649994ad9e061259`. Z2 is SATISFIED. The earlier interactive pre-push
failure and its false later `PASS` markers remain historical, non-certifying evidence only.

## 1. Purpose and boundary

Phase 5 proves, only in repository-owned local/test tooling, that the completed Template Engine,
Scene Renderer, and Browser Live Preview stack can render a requested logical-time frame to a
dedicated logical-size Canvas and produce a valid deterministic PNG. It creates no user-facing or
public export API, job, queue, worker, storage, billing, credit, Template Studio, JPG/WebP/MP4, or
production-render path. Phase 3 deterministic Canvas command traces remain mandatory.

Canonical order:

```text
Browser Live Preview
→ Local/Test Image Output Validation
→ Template Studio
→ Production Render Infrastructure
```

## 2. Exact validation and command flows

Every runtime command shares this safety pipeline through decoded actual RGBA:

```text
bootstrap/profile/resource/prepared-build preflight
→ server readiness
→ Chromium/context/interception/page/navigation/bridge
→ fixture/document setup
→ compile → resolve exact time → renderer success → render scope settlement
→ current committed-frame receipt validation
→ pre-encode Canvas RGBA capture
→ PNG encode with toBlob("image/png")
→ Blob MIME validation → PNG signature validation → same-realm PNG decode
→ dimensions validation → semantic alpha sentinel validation
→ pre-encode RGBA == decoded actual RGBA
```

Only then do the commands diverge:

```text
validate:
  safe-read exact manifest and golden
  → raw SHA/signature/decode/dimensions
  → decoded actual RGBA == decoded golden RGBA
  → success

inspect:
  validate/decode the existing expected golden
  → compare/diff every required tuple in canonical order
  → stage actual/expected/diagnostic JSON for every tuple and diff PNG only for mismatch
  → transfer one trustworthy all-tuple result
  → write the verified artifacts only under the profile artifact root
  → return the deterministic first mismatch as primary when any tuple differs

update:
  render and validate every registry-required fixture/time
  → retain every new PNG, decoded RGBA and complete manifest in memory
  → preflight the absent-or-exact-valid previous committed set
  → transactional committed-golden update
```

Validate and inspect require existing committed expected data. A missing manifest or golden is
`golden_missing`; pixel inequality is `pixel_golden_mismatch`. Validate writes nowhere. Inspect
never mutates committed goldens or manifests. Update does **not** require an existing golden or
pixel equality, so the same update path creates the first complete golden set.

`getImageData` runs on the exact dedicated logical-size Canvas after committed-frame proof and
before `toBlob`. No renderer call may occur between `preEncodeRgba` capture and `toBlob` initiation.
A stale revision/time/receipt, pending resource, retained last-good frame, or failed render is never
capturable. Encoded PNG bytes are integrity-bound artifacts, not the pixel-equality oracle.

PNG is the only Phase 5 output format. The target starts transparent; there is no implicit
background flattening. Dimensions are exactly the resolved Scene Graph/renderer-receipt logical
width and height, without CSS size or DPR multiplication. Capture time is explicit finite `timeMs`,
never RAF, playback, wall-clock, or accumulated delta time.

## 3. Ownership and public boundary

The private Node harness owns environment/profile verification, prepared-server and browser
lifecycle, registered file reads, allowed command writes, cleanup, and sanitized exit diagnostics.
The private browser page owns its same-realm Canvas, committed-frame bridge, `toBlob`, same-realm
decode, RGBA reads, sentinels, and in-memory comparisons. Existing public controllers and render
APIs are reused; their logic is not duplicated.

No package-root export is added to Template Engine, Scene Renderer, or Browser Live Preview. The
private App Router route is `/dev/image-output-validation`. It is compiled active only when
`APP_PROMO_IMAGE_VALIDATION_BUILD=1`; with the flag absent, normal production builds call
server-side `notFound()` before creating fixtures, controllers, resources, or client state. The
flag is build/test infrastructure and is never a client control.

## 4. Normative V1 immutable validation-image contract

This section and Sections 5–11 are the complete active Phase 5 V1 authority. Task 2–5
implementation must not consult remediation rounds, completion reports, or historical text. Any rule
not present in these active sections is not a Phase 5 V1 requirement.

### 4.1 Trust boundary and exact command contexts

Every command follows this exact boundary:

```text
host safe-read and sanitized deterministic context construction
→ docker buildx build from the immutable Playwright base
→ derived-image ID, platform, architecture, and label verification
→ docker run by exact derived-image ID with --network none and --read-only
→ command operation
→ verified output exchange only for update/inspect
→ owned container, run-unique tag, and host-run-root cleanup
```

The original repository directory is never a Docker build context or runtime mount. The host
discovers the canonical repository root under Section 7, safe-reads only authorized regular files,
    and constructs a private `<host-run-root>/context/`. No `--secret`, `--ssh`, registry token,
credential file, host install/build output, or additional build context is permitted. Phase 5 V1
therefore requires the frozen dependency graph to be available from public registries.

`scripts/image-validation/source-files.json` is the exact, non-recursive source/tooling allowlist:

```ts
interface ImageValidationSourceFilesManifestV1 {
  readonly version: 1;
  readonly files: readonly string[];
}
```

There are no optional or unknown fields. `files` is nonempty, unique, and sorted by ascending
Unicode code-unit path order. Entries are exact-case repository-relative POSIX paths. They may be
below only `apps/web/`, `packages/template-schema/`, `packages/template-engine/`,
`packages/scene-renderer/`, `packages/browser-live-preview/`, or
`scripts/image-validation/`, or equal `package.json`, `pnpm-lock.yaml`,
`pnpm-workspace.yaml`, `tsconfig.base.json`, or `turbo.json`.
`scripts/image-validation/Validation.Dockerfile` and
`scripts/image-validation/runtime.mjs` must be listed. Selection is never recursive.

Absolute/backslash paths, empty/dot segments, `.git`, `node_modules`, `.next`, `dist`,
`coverage`, `.turbo`, and `.artifacts` are forbidden. All `.env*`, `.npmrc`, `.netrc`,
credential/service-account files, private-key basenames, and
`.pem/.key/.p12/.pfx/.jks/.keystore` files are forbidden even if listed. An unlisted local file is
invisible and is not an error.

The following is the single exact command-context matrix. Environment Bootstrap V1 is a common
physical input in all five sanitized contexts; there is no command that omits it.

| Input | `prepare` | `profile-probe` | `validate` | `update` | `inspect` |
| --- | ---: | ---: | ---: | ---: | ---: |
| source/tooling allowlist | yes | yes | yes | yes | yes |
| Environment Bootstrap V1 | yes | yes | yes | yes | yes |
| `profiles.json` | no | no | yes | yes | yes |
| resource manifest + referenced resources/licenses | no | no | yes | yes | yes |
| fixture registry + referenced template/runtime files | no | no | yes | yes | yes |
| active-profile Golden Manifest + expected PNGs | no | no | yes | no | yes |

Every context also contains Source Identity V1, Build Context Manifest V1, and the listed
Dockerfile. Prepare and profile-probe have no validation input beyond the common bootstrap. No
additional command-dependent validation input exists in Phase 5 V1. Runtime never mounts any of
these inputs. Every command's Build Context Manifest binds the hash of the bootstrap file that is
physically present in that context.

### 4.2 Environment Bootstrap V1

Phase 5 V1 constants are already selected and are not Task 2 choices:

```text
playwrightVersion = "1.63.0"
playwrightImageTag = "v1.63.0-noble"
playwrightImageDigest = "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"
playwrightBaseImageReference = "mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27"
linuxAmd64ManifestDigest = "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7"
linuxAmd64ConfigDigest = "sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35"
targetPlatform = "linux/amd64"
rasterContractId = "pw-1.63.0-noble-amd64-v1"
```

The exact bootstrap path is
`test/image-output-validation/environment-bootstrap.json`:

```ts
interface ImageValidationEnvironmentBootstrapV1 {
  readonly version: 1;
  readonly platform: "linux";
  readonly arch: "x64";
  readonly linuxContainerImage: Readonly<{
    readonly repository: "mcr.microsoft.com/playwright";
    readonly tag: "v1.63.0-noble";
    readonly digest: "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27";
  }>;
  readonly playwrightVersion: "1.63.0";
  readonly linuxAmd64ManifestDigest: "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7";
  readonly linuxAmd64ConfigDigest: "sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35";
  readonly locale: "en-US";
  readonly timezone: "UTC";
  readonly deviceScaleFactor: 1;
  readonly rasterContractId: "pw-1.63.0-noble-amd64-v1";
}
```

There are no optional or unknown fields. The exact immutable base reference is
`mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27`,
the selected Linux/amd64 OCI manifest digest is
`sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7`,
and its OCI config digest is
`sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35`.
The target platform is `linux/amd64`, and callers have no override. The index, platform manifest,
and config are three distinct cryptographically linked identities and are never treated as
interchangeable. A successful exact platform-bound immutable pull is mandatory; the same compound
tag/index-digest reference is then locally inspected. Its `.Id` must be exactly one member of the
closed set containing the index, manifest, and config digests. `environmentBootstrapSha256`
is lowercase SHA-256 over compact UTF-8 JSON after exact
schema validation and recursive Unicode-code-unit object-key sorting, with arrays preserved, no
BOM, and no final LF. The corrected canonical bootstrap hash is
`54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf`. The bootstrap is independent
of `profiles.json`. Normal commands require the
selected profile's OCI, Playwright, locale, timezone, DPR, and raster fields to match it exactly.

### 4.3 Repository Source Identity V1

The host generates this exact object from the `source-files.json` visible set:

```ts
interface ImageValidationSourceIdentityFileV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}

interface ImageValidationRepositorySourceIdentityV1 {
  readonly version: 1;
  readonly files: readonly ImageValidationSourceIdentityFileV1[];
  readonly repositorySourceIdentitySha256: string;
}
```

`files` contains the source manifest itself plus every listed raw source file, is unique, and is
sorted by ascending Unicode code-unit order over normalized POSIX paths. Each length is a
nonnegative integer and each file hash is lowercase
raw-byte SHA-256. There are no optional or unknown fields.

The source-identity hash input is exactly `{version:1,files}` and excludes
`repositorySourceIdentitySha256`. It uses recursively key-sorted compact UTF-8 JSON, preserves the
array order, and has no BOM or final LF. The exact context path is
`__phase5/source-identity.json`; the exact image path is
`/workspace/repo/.image-validation/source-identity.json`. The host verifies it before final context
enumeration, the Docker build verifies it before dependency installation, and the runtime
entrypoint verifies it before Next, Chromium, or fixture work.

### 4.4 Build Context Manifest V1 and sanitized directory context

The exact context-manifest path is `__phase5/build-context.json`:

```ts
interface ImageValidationBuildContextFileV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}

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
  readonly files: readonly ImageValidationBuildContextFileV1[];
  readonly buildContextSha256: string;
}

type ImageValidationBuildContextManifestV1 =
  | Readonly<
      ImageValidationBuildContextManifestBaseV1 & {
        readonly command: "prepare" | "profile-probe";
        readonly profile: null;
      }
    >
  | Readonly<
      ImageValidationBuildContextManifestBaseV1 & {
        readonly command: "validate" | "update" | "inspect";
        readonly profile: Readonly<{
          profileId: string;
          profileFingerprintSha256: string;
          resourceManifestSha256: string;
          fixtureRegistrySha256: string;
        }>;
      }
    >;
```

There are no optional or unknown fields. `files` is unique and sorted by ascending Unicode
code-unit order over normalized POSIX relative paths. The manifest file itself is excluded from
`files`. Define the two disjoint exact sets:

```text
contextFileSet =
  { "__phase5/build-context.json" }
  UNION ImageValidationBuildContextManifestV1.files[].path

contextDirectorySet =
  { "." }
  UNION every strict parent directory of every contextFileSet path
```

Every member of `contextFileSet` is a non-redirected regular file; no directory appears in
`files[]`. Every member of `contextDirectorySet` is a directory expressed with normalized POSIX
separators. No other filesystem object is allowed. Consequently an unreferenced empty directory,
extra directory, extra file, symlink, hardlink, reparse entry, device, FIFO, or socket is forbidden.
`buildContextSha256` hashes every other semantic manifest field using the same canonical JSON rules
and excludes itself; directory metadata does not enter the hash.

The host verifies the manifest before invoking Docker. Docker verifies it immediately after `COPY` and
before the network-enabled install. Runtime verifies its hash against the baked Prepared Runtime V1;
the host alone binds the same hash to image/container labels.

The host creates the run-owned `<host-run-root>/context/`, safe-reads each approved source file,
exclusive-creates every exact destination, writes the original bytes, re-reads and verifies length
and SHA-256, then recursively enumerates the completed directory without following links. It builds
separate `observedFiles` and `observedDirectories` sets using normalized POSIX relative paths and
requires `observedFiles == contextFileSet` and `observedDirectories == contextDirectorySet` before
Docker is invoked. A mismatch is `filesystem_write_failure` at `build_context`. Docker receives
this sanitized directory; the original repository is never a context or mount.

On a POSIX host every context regular file is chmod `0644` and every directory `0755`. Host file
mode, uid/gid, mtime, directory metadata, Docker cache state, and Docker transport bytes are not
manifest fields and do not enter `buildContextSha256`. Immediately after `COPY` and before any
source use, a `RUN --network=none` step normalizes all source/tooling regular files to `0644` and
directories to `0755` inside Linux. Scripts are invoked explicitly with Node or pnpm, never through
an executable bit. Thus equal paths and bytes have equal semantic context identity on Windows and
POSIX; V1 has no canonical tar-byte or tar-serialization contract.

### 4.5 Exact Docker build invocation, platform, and labels

The only canonical build family is `docker buildx build`. The launcher constructs argv directly,
without a shell, and passes the verified sanitized directory as the context:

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
--label=com.app-promo.image-validation.raster-contract=pw-1.63.0-noble-amd64-v1
--label=com.app-promo.image-validation.base-image=mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
--label=com.app-promo.image-validation.target-platform=linux/amd64
<normal-command labels when applicable>
<absolute-host-run-root>/context
```

`runId` is exactly 32 lowercase hexadecimal characters. Its local tag is
`app-promo-image-validation:<runId>`. Before build, `docker image inspect <runUniqueTag>` must
report not found; an existing tag is `unsupported_environment` at `derived_image` and is never
overwritten.

The iidfile path is exactly `<host-run-root>/derived-image.id`. Its content is exactly
`^sha256:[a-f0-9]{64}$` after removal of at most one final LF; this becomes `derivedImageId`.
`--load` is mandatory so the single-platform result is available to local `docker image inspect`
and `docker run` regardless of the buildx driver.

Normal `validate`, `update`, and `inspect` images additionally have exactly:

```text
com.app-promo.image-validation.profile-id=<activeProfileId>
com.app-promo.image-validation.profile-fingerprint-sha256=<profileFingerprintSha256>
com.app-promo.image-validation.resource-manifest-sha256=<resourceManifestSha256>
com.app-promo.image-validation.fixture-registry-sha256=<fixtureRegistrySha256>
```

Those four labels are absent from `prepare` and `profile-probe`. The subject is `prepare` for
prepare, `profile-probe` for probe, and the active profile ID for normal commands. Unknown image
labels below `com.app-promo.image-validation.*` are rejected.

Before every derived-image build, the host distinguishes the immutable OCI index, selected
Linux/amd64 manifest, and selected config identities. It executes this exact direct-argv pull; a
mutable tag-only pull or omitted platform is forbidden:

```text
docker
image
pull
--platform=linux/amd64
mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

Only after that pull succeeds, it performs this exact direct-argv local-object inspection of the
same immutable compound reference:

```text
docker image inspect mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
```

This inspection is permitted only after the preceding immutable pull succeeds; a pre-existing
local object never bypasses a failed pull. The command must return exactly one selected object with
`.Os == "linux"`, `.Architecture == "amd64"`, and `.Id` in this closed set:

```text
sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7
sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35
```

The first value is the frozen OCI index digest and the `.Id` observed on Docker Desktop 4.92 / Engine
29.8; the second is the frozen Linux/amd64 OCI manifest digest; the third is its frozen OCI config
digest and the `.Id` observed on the hosted overlay2 store. No fourth representation is accepted.
Pull failure, post-pull compound-reference inspect failure, a missing selected object, or any field
mismatch is
`unsupported_environment` at `base_image`; there is no fallback to another version, tag, platform,
or locally related Playwright object. There is no mutable-tag-only correctness gate. Local inspect
alone is never authority and is never attempted after pull failure.
`.RepoDigests` is diagnostic-only because Docker stores may
expose the OCI index or platform-child representation differently; it is not a Phase 5 correctness
authority and no exact `.RepoDigests` string is required.

The Dockerfile `FROM` remains the immutable index reference and the build remains
`--platform=linux/amd64`; neither platform manifest nor config digest replaces `FROM`. Unrelated pre-existing
Playwright images are neither accepted nor cleaned up. After build,
`docker image inspect <derivedImageId>` must prove `.Id == derivedImageId`, `.Os == "linux"`,
`.Architecture == "amd64"`, and every required label value. Unsupported linux/amd64 build/load
capability is `unsupported_environment` at `docker_build`. A mismatch after a successful supported
build is `prepared_build_failure` at `derived_image`, and the image is not run.

### 4.6 Exact dependency and build-network boundary

The Dockerfile begins with `# syntax=docker/dockerfile:1`. The immutable base resolution may use
builder networking. Exactly one application `RUN` uses `--network=default`: the dependency
bootstrap/install step. Its semantic operations are limited to activating the root
`packageManager` value `pnpm@11.19.0` through Corepack, verifying `pnpm --version` equals
`11.19.0`, any frozen-store configuration required by that install, and
`pnpm install --frozen-lockfile`.

That network-enabled `RUN` performs no workspace build, Next build, browser launch, pixel work, or
fixture rendering. It never runs `pnpm update`, `npm install`, `latest` resolution,
`playwright install`, or any browser download. Task 2 is authorized to add exactly the direct root
devDependency `playwright@1.63.0` without caret, tilde, or `latest`; it must not add
`@playwright/test`, direct `playwright-core`, Puppeteer, Sharp, or Canvas. The official image supplies
Chromium and system dependencies but not the project npm dependency. Task 2 does not select an
environment version.

Every later Dockerfile `RUN` explicitly uses `--network=none`, including post-install verification,
the four package builds, the validation-flagged Next build, Prepared Runtime generation, and any
Task 2 build-time test. The exact build order is:

```text
pnpm --filter @app-promo/template-schema build
pnpm --filter @app-promo/template-engine build
pnpm --filter @app-promo/scene-renderer build
pnpm --filter @app-promo/browser-live-preview build
pnpm --dir apps/web exec next build
```

The Next-build `RUN` receives `APP_PROMO_IMAGE_VALIDATION_BUILD=1`. No `NEXT_PUBLIC_*` value,
proxy variable, `NODE_OPTIONS`, secret, or host path is supplied. A post-install networkless failure
because bytes are absent is `prepared_build_failure` at `docker_build`; networking is never
re-enabled. Task 5 proves exactly one application `RUN --network=default` and explicit
`RUN --network=none` on every later `RUN`.

### 4.7 Prepared Runtime V1

The exact image path is
`/workspace/repo/.image-validation/prepared-runtime.json`:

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
  readonly baseImageReference: "mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27";
  readonly nodeVersion: string;
  readonly pnpmVersion: "11.19.0";
  readonly nextVersion: string;
  readonly playwrightVersion: "1.63.0";
  readonly nextBuildId: string;
}

type ImageValidationPreparedRuntimeV1 =
  | Readonly<
      ImageValidationPreparedRuntimeBaseV1 & {
        readonly command: "prepare" | "profile-probe";
        readonly profile: null;
      }
    >
  | Readonly<
      ImageValidationPreparedRuntimeBaseV1 & {
        readonly command: "validate" | "update" | "inspect";
        readonly profile: Readonly<{
          profileId: string;
          profileFingerprintSha256: string;
          resourceManifestSha256: string;
          fixtureRegistrySha256: string;
        }>;
      }
    >;
```

There are no optional or unknown fields. Docker generates it after the Next build as recursively
key-sorted compact UTF-8 JSON without BOM or final LF. Runtime validates the three baked control
files only: `/workspace/repo/.image-validation/source-identity.json`,
`/workspace/repo/.image-validation/build-context.json`, and
`/workspace/repo/.image-validation/prepared-runtime.json`. It verifies their schemas, hashes,
bindings, versions, profile fields, and Next `BUILD_ID` before starting Next, Chromium, or fixture
work. Runtime never reads Docker labels or other Docker metadata. Failure is
`prepared_build_failure` at `prepared_runtime`.

Prepared Metadata V3, `prepared.json`, `serverEnvironmentSha256`,
`nextArtifactIdentitySha256`, runtime source/input projection hashes, and pre/post `.next` tree
hashing are not V1 requirements.

### 4.8 Exact runtime entrypoint, environment, and isolation

The Dockerfile exact workdir and exec-form entrypoint are:

```dockerfile
WORKDIR /workspace/repo
ENTRYPOINT ["node", "/workspace/repo/scripts/image-validation/runtime.mjs"]
```

No shell entrypoint or arbitrary runtime command is accepted. Runtime launches by
`derivedImageId`, not by tag. The run-unique tag exists only for cleanup ownership.

Phase 5 V1 intentionally retains the official Playwright image's default browser user: `root`,
UID `0`, GID `0`. The derived Dockerfile must not contain a `USER` instruction that changes that
identity, and `docker run` must not pass `--user` or `-u`. At entrypoint startup and before creating
`/tmp/home`, Linux `process.getuid()` and `process.getgid()` must both exist and return `0`; otherwise
the command fails as `unsupported_environment` at `runtime_identity`. The trusted, network-none
validation route is the only visited content, and Chromium continues to use
`chromiumSandbox: false`; Phase 5 V1 has no `pwuser`, seccomp-sandbox, or alternate-UID branch.

Every runtime uses `--init`, `--network=none`, `--read-only`, `--shm-size=1gb`, and exactly
`--tmpfs=/tmp:rw,nosuid,nodev,size=512m`. No `--ipc=host` or other writable mount is permitted.
Only update/inspect additionally bind `<host-run-root>/exchange` read-write to
`/workspace/exchange`. Prepare, profile-probe, and validate have no exchange or other host mount.
The probe is stdout-only. Docker `none` leaves loopback, so Next and Chromium communicate only
through `127.0.0.1:43175`.

No `--env-file` or host environment passthrough is allowed. The immutable base image operational
environment is distinct from Phase 5 semantic values and from incidental Docker entrypoint values.
The derived image preserves and the entrypoint verifies, before Next or browser work:

```text
LANG=C.UTF-8
LC_ALL=C.UTF-8
PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
```

A mismatch is `unsupported_environment` at `prepared_runtime`. The entrypoint process may also
contain incidental Docker/base variables such as Docker's `HOSTNAME`; raster and fixture logic must
not read them. The exact Phase 5 semantic values are:

```text
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
APP_PROMO_IMAGE_VALIDATION_BUILD=1
TZ=UTC
CI=1
```

No host-provided `NEXT_PUBLIC_*`, proxy, `NODE_OPTIONS`, secret, or host-path value is accepted.
`runtimeBasePath = process.env.PATH` is immutable-base operational configuration: the entrypoint
requires a nonempty string containing no NUL and passes it unchanged as child `PATH`. It is not a
caller value or profile field; V1 defines no separately guessed canonical PATH value.

Before Next or Chromium, `/tmp/home` must not exist. The entrypoint creates it as a `root:root`
directory with mode `0700`, then verifies by lstat/stat and realpath that it is not a symlink or
reparse redirection, resolves exactly to `/tmp/home`, has UID `0`, GID `0`, and grants no group or
other permissions. Failure is `filesystem_path_failure` at `prepared_runtime`. There is no
alternate ownership branch.

The Playwright controller is the entrypoint Node process. It retains
`PLAYWRIGHT_BROWSERS_PATH=/ms-playwright` while calling `chromium.executablePath()` and
`chromium.launch()`. The explicit Chromium `launch({env})` object contains exactly
`PATH=runtimeBasePath`, `HOME=/tmp/home`, `TMPDIR=/tmp`, `LANG=C.UTF-8`, `LC_ALL=C.UTF-8`, and
`TZ=UTC`. It does not contain `PLAYWRIGHT_BROWSERS_PATH`, Node/Next/App/CI/hostname/proxy keys, or
any other entrypoint variable; browser discovery occurs in the controller before child launch.

The installed package at `/workspace/repo/apps/web/node_modules/next/package.json` is authoritative
and must have `name == "next"`, `version == "16.3.5"`, and
`bin.next == "./dist/bin/next"`. The entrypoint resolves the package root and `bin.next` by
realpath, then requires the CLI target to be a regular file contained by that exact package root.
It spawns Next from `/workspace/repo/apps/web` directly through Node with this exact argv:

```text
process.execPath
<verified-next-package-root>/dist/bin/next
start
--hostname
127.0.0.1
--port
43175
```

The explicit Next child environment is exactly `PATH=runtimeBasePath`, `HOME=/tmp/home`,
`TMPDIR=/tmp`, `LANG=C.UTF-8`, `LC_ALL=C.UTF-8`, `NODE_ENV=production`, `NEXT_TELEMETRY_DISABLED=1`,
`APP_PROMO_IMAGE_VALIDATION_BUILD=1`, `TZ=UTC`, `CI=1`, `PORT=43175`, and
`HOSTNAME=127.0.0.1`. No other `APP_*`, `NEXT_*`, `NEXT_PUBLIC_*`, `NODE_OPTIONS`, or proxy key
is present; no `PLAYWRIGHT_BROWSERS_PATH`, `PNPM_*`, `npm_*`, or `npm_config_*` key is present.
Docker's incidental `HOSTNAME` is not forwarded. Build-time commands may use the
repository-standard pnpm toolchain, but runtime server launch must not invoke pnpm.

The validation and readiness routes check only
`process.env.APP_PROMO_IMAGE_VALIDATION_BUILD === "1"` server-side before creating controller,
resource, Canvas, or browser-only state. False/absent returns `notFound`/404. The derived validation
image supplies the key to both `next build` and the runtime Next child. Ordinary product builds and
runtime do not set it.

Readiness is a redirect-disabled
`GET http://127.0.0.1:43175/dev/image-output-validation/ready` with status 200,
`Content-Type` beginning `application/json`, and exact UTF-8 body
`{"ready":true,"version":1}\n`. No browser validation request starts before readiness succeeds.
Request interception is installed before page creation/navigation and permits only the exact
loopback origin and unavoidable browser-internal non-network URLs. External HTTP(S) attempt is
`browser_resource_failure` at `external_request`.

### 4.9 Exact container ownership and concurrency-safe cleanup

`runId` is cryptographically random and matches `^[a-f0-9]{32}$`. The host base is
`path.join(os.tmpdir(), "app-promo-image-validation")`; the run root is the previously nonexistent
`<base>/<runId>`. POSIX creates it with mode `0700`. Windows uses exclusive creation and proves by
realpath/reparse inspection that the result remains under canonical `os.tmpdir()`. The exact
container name is `app-promo-image-validation-<runId>` and the exact cidfile is
`<run-root>/container.cid`; the cidfile must not pre-exist. `docker run --rm` is forbidden.

The host verifies the complete derived-image label set before launch. At `docker run`, it adds
only these container-only labels:

```text
com.app-promo.image-validation.run-id=<runId>
com.app-promo.image-validation.derived-image-id=<derivedImageId>
```

The final container `com.app-promo.image-validation.*` label set is exactly the inherited
derived-image Phase 5 label set plus `run-id` and `derived-image-id`; no other Phase 5-prefixed key
is allowed. For each inherited key,
`container.Config.Labels[key] == image.Config.Labels[key] == hostExpected[key]`. After CID
availability, the host must prove the cidfile ID, exact name, `.Image == derivedImageId`,
`.Config.Image == derivedImageId`, and that complete label-set equality before cleanup authority
exists. Docker metadata verification belongs only to the host launcher: runtime receives no Docker
socket, label environment, or metadata API.

Host cleanup constants are exactly `CONTAINER_STOP_TIMEOUT_SECONDS=5`,
`CONTAINER_STATE_POLL_INTERVAL_MS=100`, `CONTAINER_STATE_POLL_TIMEOUT_MS=5000`, and
`HOST_RUN_ROOT_CLEANUP_TIMEOUT_MS=5000`. Existing command-process deadlines still bound every
Docker invocation; `CLOSE_STEP_TIMEOUT_MS` applies only to non-overlapping in-container close steps.

After a normal foreground exit, the host inspects the verified CID, requires `Running=false`, runs
`docker container rm <cid>`, and polls inspect every 100 ms until not-found, failing after 5 seconds.
On timeout or cancellation, and only after the same ownership proof, it runs
`docker container stop --time 5 <cid>`, then polls state. If still running after stop returns, it
runs `docker container kill <cid>` and polls until stopped or not-found for at most 5 seconds. If
stopped and still present it runs `docker container rm <cid>` and polls until not-found for at most
5 seconds. Ownership failure means no stop, kill, or remove action. Pattern cleanup, force-removal
shortcuts, vague waits, and global prune are forbidden.

Phase 5 never cleans up with `docker image rm <derivedImageId>`. Before build the run-unique tag
must not exist. Before cleanup, `docker image inspect <runUniqueTag>` must resolve to
`derivedImageId`. Cleanup then attempts only
`docker image rm app-promo-image-validation:<runId>` without `--force`. Other tags or containers
referencing the same content-addressed image object are untouched. The run owns only its tag,
verified container, and host run root; a pre-existing identical image object is acceptable.
Tag cleanup begins only after the container is confirmed absent. Tag-resolution mismatch prevents
removal and yields `cleanup_failure` at `image_cleanup` when no earlier primary exists, otherwise a
secondary cleanup diagnostic. Global prune is forbidden.

Host-run-root cleanup begins only after container cleanup and run-tag cleanup were attempted and
any update/inspect writeback or rollback completed. The host revalidates the canonical host-base
realpath, lexical containment, `runRoot` basename equality to `runId`, lstat directory type, absence
of symlink/reparse redirection, and exact realpath equality to the owned run root. It then recursively
removes only `hostRunRoot` and must finish within 5 seconds. It never removes `os.tmpdir()` or the
host base, which may remain empty. With no earlier primary, failure is `cleanup_failure` at
`host_run_root`; otherwise it is a sanitized secondary diagnostic and the earlier primary survives.

### 4.10 Active update and inspect transfer contracts

Only update and inspect use this exchange layout:

```text
/workspace/exchange/result.json
/workspace/exchange/result.sha256
/workspace/exchange/payload/...
```

No other top-level exchange entry is allowed. `result.json` uses recursively key-sorted compact
UTF-8 JSON with preserved canonical array order, no BOM, and no final LF. `result.sha256` is exactly
the lowercase SHA-256 of raw `result.json` bytes followed by one LF.

```ts
interface ImageValidationTransferFileV1 {
  readonly relativePath: string;
  readonly byteLength: number;
  readonly sha256: string;
}

interface ImageValidationUpdateTransferResultV1 {
  readonly schemaVersion: 1;
  readonly command: "update";
  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;
  readonly files: readonly ImageValidationTransferFileV1[];
}

interface ImageValidationInspectDiagnosticV1 {
  readonly schemaVersion: 1;
  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly fixtureId: string;
  readonly timeMs: number;
  readonly width: number;
  readonly height: number;
  readonly outcome: "match" | "pixel_mismatch";
  readonly mismatchPixelCount: number;
  readonly actualSha256: string;
  readonly expectedSha256: string;
  readonly diffSha256: string | null;
}

interface ImageValidationPixelMismatchSummaryV1 {
  readonly fixtureId: string;
  readonly timeMs: number;
  readonly mismatchPixelCount: number;
}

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
        primaryFailure: Readonly<{
          code: "pixel_golden_mismatch";
          stage: "pixel_compare";
          fixtureId: string;
          timeMs: number;
        }>;
        mismatches: readonly ImageValidationPixelMismatchSummaryV1[];
      }>;
  readonly files: readonly ImageValidationTransferFileV1[];
}
```

All schemas reject optional/unknown fields. Transfer paths are safe normalized POSIX relative paths
under `payload/`; lengths are nonnegative integers; hashes are lowercase 64-hex. `files` is unique
and already sorted by `relativePath` using `compareCanonicalPathV1`; the host rejects an unsorted
array as `filesystem_write_failure` at `host_writeback` before destination mutation and never sorts
malformed input into acceptance.

Every canonical ordered path list in Phase 5 V1 uses ascending Unicode code-unit order over
normalized POSIX path strings. The conceptual comparator is exactly:

```ts
function compareCanonicalPathV1(a: string, b: string): -1 | 0 | 1 {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
```

Inputs are validated before comparison and are not lowercased, case-folded, or Unicode-normalized.
`localeCompare`, `Intl.Collator`, OS filename order, filesystem enumeration order, case-insensitive
Windows ordering, and culture-sensitive sorting are forbidden. This comparator applies to Source
Identity files, Build Context Manifest files, path-ordered resource and fixture data, Golden
Manifest path tie-breakers, Update/Inspect transfer files, and path-bearing mismatch summaries.

Update payload equals exactly
`goldens/<profileId>/manifest.json` plus one
`goldens/<profileId>/<fixtureId>--t<timeMs>.png` for every canonical tuple. Before any destination
mutation the host verifies result hash, schema/bindings/order, payload exact-set/length/hash,
Golden Manifest schema/bindings/tuple set, staged filename equality, and every PNG hash/signature;
only then may Section 9's transaction begin. The host then strips the literal leading `goldens/`,
requires the remainder to start with `<activeProfileId>/`, joins it only under
`<canonicalRepoRoot>/test/image-output-validation/goldens/`, performs canonical containment and
final-leaf checks, and only then begins the transaction. No transfer metadata may name another
destination.

Inspect processes tuples by fixture ID then numeric time. Each successfully compared tuple stages
exactly `.actual.png`, `.expected.png`, and `.json`; a pixel mismatch additionally stages exactly
`.diff.png` from the bridge response. Diagnostic JSON uses the common canonical bytes. Match
requires zero differing pixels and `diffSha256=null`; mismatch requires at least one and a non-null
diff SHA. A pixel is counted once if any RGBA channel differs. Diff pixels are transparent black for
equality and opaque magenta `[255,0,255,255]` for inequality, at exact tuple dimensions, encoded
through the canonical PNG path in the browser realm.

Therefore a matching tuple has exactly three artifact files and a mismatching tuple has exactly four;
no matching tuple has a diff PNG and no unexplained optional artifact is permitted.

The only inspect artifact relative paths are:

```text
artifacts/<profileId>/<fixtureId>--t<timeMs>.actual.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.expected.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.diff.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.json
```

The host maps `payload/artifacts/<profileId>/...` to
`.artifacts/image-output-validation/<profileId>/...`. `actualSha256` hashes the raw actual PNG
bytes, `expectedSha256` hashes the raw committed expected PNG bytes, and `diffSha256` hashes the raw
diff PNG bytes. None hashes RGBA or base64 text. Each PNG transfer-file SHA must equal the matching
diagnostic SHA.

Mismatch summaries are unique and sorted by fixture ID using ascending Unicode code-unit comparison,
then numeric time; `mismatchCount` equals array
length and `primaryFailure` names the first entry. Match has zero/empty/null. Inspect `files` equals
the three base files for every tuple plus exactly one diff file for every mismatch. A non-pixel
pipeline failure stops the command and produces no trustworthy transfer.

An untrusted transfer is `filesystem_write_failure` at `host_writeback` and carries no trusted
mismatch. Trusted match plus write-back failure selects that filesystem failure. Trusted mismatch
keeps first canonical `pixel_golden_mismatch` primary; write-back failure is secondary.

Inspect write-back is a complete replacement of
`.artifacts/image-output-validation/<activeProfileId>/`, not a per-file merge. Before mutation, the
host proves the artifact-root ancestry and final leaf are safe. The destination profile directory
may be absent or an existing real directory. An existing directory may contain only regular files
whose names are one of the exact required tuple filenames with `.actual.png`, `.expected.png`,
`.diff.png`, or `.json`; subdirectories, symlinks/reparse points, unknown tuples, alternate
extensions, editor files, and other entries are rejected before deletion. Unsafe paths map to
`filesystem_path_failure / host_writeback`; a safe but unowned entry maps to
`filesystem_write_failure / host_writeback`.

Only after the complete exchange is verified, the host constructs and verifies the complete new
artifact set in the same-filesystem transaction directory
`.artifacts/image-output-validation/.inspect-stage-<runId>`. Its sibling backup is
`.inspect-backup-<runId>`. Both names are launcher-derived, must not pre-exist, and must pass the
normal final-leaf checks. If the destination is absent, commit is the single rename of stage to the
active profile ID. If it exists, commit is exactly: rename destination to backup; rename stage to
destination; remove backup only after installation. Consequently, a prior mismatch-only diff is
removed when the new result matches.

A failure before the old destination rename leaves it unchanged and removes only the owned stage.
A failure after old-to-backup but before installation restores backup and removes the owned stage.
If backup removal fails after installation, rollback renames the new destination back to owned
stage, restores backup, then removes stage. The primary remains
`filesystem_write_failure / host_writeback`; rollback/cleanup failure is a sanitized secondary.
Inspect never recursively deletes an unsafe/unrecognized structure. Success proves the destination
equals the verified new exact set and that neither transaction directory remains.

The repository-root ignore rule owned by Task 4 is exactly:

```gitignore
.artifacts/image-output-validation/
```

It does not ignore `.artifacts/` generally or any path under
`test/image-output-validation/goldens/`; canonical goldens remain tracked.

Validate, update, and inspect use machine-readable stdout only and failure diagnostics only on
stderr. JSON is recursively key-sorted compact UTF-8 without BOM and with exactly one final LF; no
ANSI, progress text, absolute path, stack, binary/base64 payload, environment dump, or extra blank
line is permitted. On an ordinary failure stdout is empty. Stderr contains the primary canonical
`{code,message,stage}` JSON line followed by one same-shaped line per secondary failure in
deterministic occurrence order; exit is nonzero.

```ts
interface ImageValidationValidateSuccessOutputV1 {
  readonly schemaVersion: 1;
  readonly command: "validate";
  readonly profileId: string;
  readonly outcome: "match";
  readonly validatedTupleCount: number;
}
interface ImageValidationUpdateSuccessOutputV1 {
  readonly schemaVersion: 1;
  readonly command: "update";
  readonly profileId: string;
  readonly entryCount: number;
  readonly createdCount: number;
  readonly replacedCount: number;
  readonly unchangedByteCount: number;
  readonly removedObsoleteCount: number;
  readonly manifestChanged: boolean;
}
interface ImageValidationInspectSummaryOutputV1 {
  readonly schemaVersion: 1;
  readonly command: "inspect";
  readonly profileId: string;
  readonly outcome: "match" | "pixel_mismatch";
  readonly tupleCount: number;
  readonly mismatchCount: number;
  readonly artifactFileCount: number;
}
```

Validate success has `outcome="match"`, `validatedTupleCount=8`, empty stderr, and exit zero.
Update success is emitted only after host transaction success: `entryCount=8`, nonnegative counts,
`createdCount + replacedCount + unchangedByteCount = entryCount`, and `manifestChanged` compares
old/new canonical manifest bytes (true without a prior manifest). Inspect match has `tupleCount=8`,
zero mismatches, 24 artifacts, empty stderr, and exit zero. A trusted pixel mismatch whose artifact
write-back succeeds emits its summary on stdout, then the primary
`pixel_golden_mismatch / pixel_compare` line on stderr, and exits nonzero. Its artifact count is
`3 * tupleCount + mismatchCount`. If write-back also fails, stdout is empty and the pixel mismatch
remains primary with `filesystem_write_failure / host_writeback` secondary. Every other inspect
failure has empty stdout. Profile-probe retains its separate pre-existing stdout contract.

### 4.11 Profile-probe stdout-only attestation

Profile-probe has no exchange mount, `result.json`, hash file, transfer stage, or repository write.
On success, `pnpm image:validate:profile-probe -- --json` writes exactly the canonical compact JSON
bytes of `ImageValidationEnvironmentAttestationV1` plus one LF to stdout. It writes no other stdout
bytes; sanitized human diagnostics may use stderr. The host validates exact schema, recomputed
bootstrap hash, OCI/Playwright/browser/raster agreement, and the single-value-plus-LF framing before
Task 3 may consume it. No `profile_probe_transfer` failure stage exists.

### 4.12 Exact command runtime-output summary

Section 4.1 is the sole command-context input matrix. Runtime outputs are:

| Command | Runtime output |
| --- | --- |
| `prepare` | no exchange; mandatory bounded network-none smoke |
| `profile-probe` | canonical attestation stdout only |
| `validate` | no exchange and no repository write |
| `update` | complete Update Transfer V1 replacement |
| `inspect` | Diagnostic JSON V1 + Inspect Result V3 artifacts |

Every command independently builds and verifies one derived image, runs by exact image ID under the
same isolation, and cleans only its owned container/tag/run root. Prepare and probe work before a
final profile. Validate/update/inspect require exactly one matching active profile.

Prepare always performs this exact smoke sequence: (1) host verifies the derived image; (2) run the
owned container; (3) runtime verifies the three baked control files; (4) create and verify
`/tmp/home`; (5) start Next; (6) pass readiness; (7) launch Chromium; (8) create the canonical
context; (9) install loopback-only interception; (10) create a page; (11) navigate to the validation
route; (12) verify final origin/path and Browser Bridge version/`execute`; (13) initialize no fixture;
(14) stop issuing browser work; (15) require tracked async-operation count zero; (16) require
expected resource-finalizer count zero; (17) establish quiescence; (18) close page; (19) close
context; (20) close browser; (21) stop Next; (22) runtime exit zero; (23) verified container cleanup;
(24) run-tag cleanup; and (25) host-run-root cleanup. Prepare reads no profile, resource, fixture, or
golden input. Universal successful browser cleanup is: stop new commands, dispose a controller if
created, wait for resource quiescence, close page, close context, close browser, then stop server.

### 4.13 Explicitly superseded contracts

Runtime source/bootstrap/profile/resource/fixture/golden/validation mounts, anonymous build
work-volumes, network-enabled `docker run` preparation, bridge-network creation, network-lock
request/acknowledgement, `docker network disconnect`, reconnect/cleanup machinery, Prepared
Metadata V3, `prepared.json`, server-environment hash, `.next` tree identities, runtime source copy,
and image-ID deletion are not Phase 5 V1 requirements.

Official basis: Docker build contexts
<https://docs.docker.com/build/concepts/context/>, buildx platform/load/iidfile
<https://docs.docker.com/reference/cli/docker/buildx/build/>, per-instruction network
<https://docs.docker.com/reference/dockerfile/#run---network>, image inspection
<https://docs.docker.com/reference/cli/docker/image/inspect/>, digest/platform pull
<https://docs.docker.com/reference/cli/docker/image/pull/>, registry index inspection
<https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/>, image IDs
<https://docs.docker.com/reference/cli/docker/image/ls/>, tag removal
<https://docs.docker.com/reference/cli/docker/image/rm/>, runtime isolation
<https://docs.docker.com/reference/cli/docker/container/run/>, object labels
<https://docs.docker.com/engine/manage-resources/labels/>, container stop/kill/remove
<https://docs.docker.com/reference/cli/docker/container/stop/>,
<https://docs.docker.com/reference/cli/docker/container/kill/>,
<https://docs.docker.com/reference/cli/docker/container/rm/>, none networking
<https://docs.docker.com/engine/network/drivers/none/>, Next CLI/environment/self-hosting
<https://nextjs.org/docs/app/api-reference/cli/next>,
<https://nextjs.org/docs/pages/guides/environment-variables>,
<https://nextjs.org/docs/app/guides/self-hosting>, and Playwright Docker/browser APIs
<https://playwright.dev/docs/docker>,
<https://playwright.dev/docs/api/class-browsertype>,
<https://playwright.dev/docs/api/class-browser>, and
<https://playwright.dev/docs/api/class-page>. Playwright issue
<https://github.com/microsoft/playwright/issues/31316> records the real-world Turborepo failure in
which strict environment filtering removed `PLAYWRIGHT_BROWSERS_PATH` and prevented official-image
browser discovery; this is supporting operational evidence for preserving the variable.

## 5. Active browser, PNG, Canvas, and lifecycle contract

The browser is the Chromium shipped in the pinned v1.63.0 Noble base. The exact root package is
`playwright@1.63.0`; `chromium.executablePath()` must
exist, its raw SHA-256 must match the selected final profile for normal commands, and
`browser.version()` must match Stage B. System Chrome/Edge, alternate channels, custom executable,
persistent contexts, Puppeteer, browser downloads, and native Canvas/codec packages are forbidden.

The active launch is headless Chromium with no proxy, custom args, channel, executable path,
slow-motion, or persistent context. The fresh context is fixed to locale `en-US`, timezone `UTC`,
DPR 1, light/no-preference color/contrast/motion, 1280×720 viewport/screen, JavaScript enabled,
downloads disabled, no permissions, and blocked service workers. These browser viewport dimensions
do not determine output dimensions.

```ts
chromium.launch({
  headless: true,
  chromiumSandbox: false,
  ignoreDefaultArgs: false,
  args: [],
  env: {
    PATH: runtimeBasePath,
    HOME: "/tmp/home",
    TMPDIR: "/tmp",
    TZ: "UTC",
    LANG: "C.UTF-8",
    LC_ALL: "C.UTF-8",
  },
  timeout: BROWSER_LAUNCH_TIMEOUT_MS,
});
```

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
  viewport: { width: 1280, height: 720 },
  screen: { width: 1280, height: 720 },
}
```

`channel`, `executablePath`, proxy, credentials, storage state, custom user agent, geolocation,
recording, tracing, and HAR are omitted. The executable is still obtained only through
`chromium.executablePath()` for identity verification, not supplied as an override.

Runtime starts the already-built Next server from the derived image at `127.0.0.1:43175`; there is
no runtime build/install. Readiness is exact HTTP 200 JSON bytes
`{"ready":true,"version":1}\n` at `/dev/image-output-validation/ready`, no redirect. Request
interception is installed before page creation and permits only the exact loopback origin plus
browser-internal non-network URLs. The private bridge accepts only the exact initialize, render, and
dispose unions in Section 5.1. It accepts no arbitrary URL, path, filename, or executable input.

Cleanup stops new commands, unsubscribes, disposes the Task 5 controller once, awaits all tracked
late async operations and Task 4 finalizer acknowledgements, enforces
`RESOURCE_QUIESCENCE_TIMEOUT_MS`, then closes page/context/browser and stops the owned server.
Quiescence failure triggers hard realm teardown and cleanup precedence; successful page close is
forbidden before quiescence. Existing primary errors remain primary; otherwise cleanup failure is
`cleanup_failure`. Absolute paths, commands, stacks, binary bytes, secrets, and private URLs never
enter diagnostics.

The fixed safety ceilings (not performance budgets) are:

```text
SERVER_START_TIMEOUT_MS = 30_000
BROWSER_LAUNCH_TIMEOUT_MS = 15_000
BROWSER_CONTEXT_TIMEOUT_MS = 10_000
PAGE_SETUP_TIMEOUT_MS = 10_000
NAVIGATION_TIMEOUT_MS = 15_000
FRAME_COMMIT_TIMEOUT_MS = 15_000
ENCODE_TIMEOUT_MS = 10_000
DECODE_TIMEOUT_MS = 10_000
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15_000
CLOSE_STEP_TIMEOUT_MS = 5_000
SERVER_GRACEFUL_STOP_TIMEOUT_MS = 5_000
COMMAND_TOTAL_TIMEOUT_MS = 10 * 60_000
```

### 5.1 Private Browser Bridge V1

The validation page exposes exactly `window.__APP_PROMO_IMAGE_VALIDATION_V1__` only at
`/dev/image-output-validation` while the validation-build gate is active. It is private test
infrastructure, is absent from product routes and package-root exports, and has exactly:

```ts
interface ImageValidationBrowserBridgeV1 {
  readonly version: 1;
  execute(
    request: ImageValidationBridgeRequestV1,
  ): Promise<ImageValidationBridgeResponseV1>;
}

interface ImageValidationBridgeResourceV1 {
  readonly resourceId: string;
  readonly bytesBase64: string;
}

interface ImageValidationBridgeInitializeV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly op: "initialize_fixture";
  readonly fixtureId: string;
  readonly templateJson: string;
  readonly runtimeJson: string;
  readonly resourceManifestJson: string;
  readonly resources: readonly ImageValidationBridgeResourceV1[];
}

interface ImageValidationBridgeInitializeSuccessV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: true;
  readonly op: "initialize_fixture";
  readonly generation: number;
  readonly fixtureId: string;
  readonly totalDurationMs: number;
}

interface ImageValidationBridgeRenderFrameBaseV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly op: "render_frame";
  readonly generation: number;
  readonly fixtureId: string;
  readonly timeMs: number;
}

type ImageValidationBridgeRenderFrameV1 =
  | Readonly<
      ImageValidationBridgeRenderFrameBaseV1 & {
        readonly comparison: Readonly<{ kind: "none" }>;
      }
    >
  | Readonly<
      ImageValidationBridgeRenderFrameBaseV1 & {
        readonly comparison: Readonly<{
          kind: "golden";
          expectedPngBase64: string;
          returnDiffPng: boolean;
        }>;
      }
    >;

type ImageValidationBridgeComparisonResultV1 =
  | Readonly<{ kind: "none" }>
  | Readonly<{
      kind: "match";
      mismatchPixelCount: 0;
      diffPngBase64: null;
    }>
  | Readonly<{
      kind: "pixel_mismatch";
      mismatchPixelCount: number;
      diffPngBase64: string | null;
    }>;

interface ImageValidationBridgeRenderFrameSuccessV2 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: true;
  readonly op: "render_frame";
  readonly generation: number;
  readonly fixtureId: string;
  readonly timeMs: number;
  readonly receipt: Readonly<{
    sceneGraphVersion: "1.1";
    renderedTimeMs: number;
    width: number;
    height: number;
  }>;
  readonly pngBase64: string;
  readonly preEncodeRgbaBase64: string;
  readonly comparison: ImageValidationBridgeComparisonResultV1;
}

interface ImageValidationBridgeDisposeFixtureV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly op: "dispose_fixture";
  readonly generation: number;
  readonly fixtureId: string;
}

interface ImageValidationBridgeDisposeFixtureSuccessV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: true;
  readonly op: "dispose_fixture";
  readonly generation: number;
  readonly fixtureId: string;
  readonly quiescent: true;
}

interface ImageValidationBridgeErrorV1 {
  readonly version: 1;
  readonly requestId: string;
  readonly ok: false;
  readonly op: "initialize_fixture" | "render_frame" | "dispose_fixture";
  readonly generation: number | null;
  readonly error: Readonly<{
    code: ImageValidationFailureCodeV1;
    stage: ImageValidationFailureStageV1;
    message: string;
  }>;
}

type ImageValidationBridgeRequestV1 =
  | ImageValidationBridgeInitializeV1
  | ImageValidationBridgeRenderFrameV1
  | ImageValidationBridgeDisposeFixtureV1;

type ImageValidationBridgeResponseV1 =
  | ImageValidationBridgeInitializeSuccessV1
  | ImageValidationBridgeRenderFrameSuccessV2
  | ImageValidationBridgeDisposeFixtureSuccessV1
  | ImageValidationBridgeErrorV1;
```

Every schema rejects optional/unknown fields. Node generates a unique `requestId` matching
`^[a-f0-9]{32}$`. Initialization allocates a monotonically increasing positive safe-integer
`generation`; render and dispose must use the current generation and fixture ID. One page permits
at most one `execute` request in flight. Fixture replacement is exactly dispose-to-quiescence and
then initialize; there is no hot swap.

Verified raw resource bytes, actual PNG bytes, and pre-encode RGBA bytes cross `page.evaluate` only
as standard padded RFC 4648 base64 strings with no whitespace. There is no ArrayBuffer ownership
transfer, SharedArrayBuffer, object URL, network URL, or filesystem path. Decoded
`preEncodeRgbaBase64` length is exactly `receipt.width * receipt.height * 4`. Node validates every
response's version, request ID, operation, generation, fixture ID, receipt, base64 grammar, and
decoded lengths. Receipt time/dimensions must equal the committed Task 5/renderer frame.

Command mapping is exact: update sends `comparison.kind="none"`; validate sends
`kind="golden", returnDiffPng=false`; inspect sends `kind="golden", returnDiffPng=true`. Before a
golden bridge call, Node safe-reads the committed expected PNG, verifies its Golden Manifest SHA,
PNG signature, and manifest dimensions, then base64-encodes those exact original bytes without
re-encoding. In the browser realm the bridge validates base64, decodes expected PNG through the
same canonical decode path as actual PNG, checks intrinsic dimensions before drawing, compares
decoded actual and expected RGBA, and computes `mismatchPixelCount`. Node performs no second pixel
oracle. A match has count zero and null diff; a mismatch has count at least one. Validate returns a
null diff; inspect deterministically encodes and returns the canonical magenta/transparent diff PNG.
For inspect, actual bytes are `pngBase64`, expected bytes are the original committed expected PNG,
and diff bytes are `comparison.diffPngBase64`; Diagnostic JSON is built only after full response
validation.

Initialize errors have `generation=null`; render and dispose errors echo the exact request
generation. No other generation rule is valid.

Initialization creates same-realm Canvas adapters, prepares and registers the exact resources, and
constructs the Task 5 controller only after mappings succeed. Dispose success is returned only
after controller disposal, resource-session cleanup, all mapping-finalizer acknowledgements, and
tracked late operations settle; it therefore reports `quiescent: true`.

If the Node timeout wins, the request ID is abandoned permanently. A late response cannot become
semantic success, while page-side settlement/finalization remains tracked until quiescence or hard
realm teardown. Wrong or stale generation returns `ok:false`, `controller_state_failure` at
`browser_bridge`, and performs no render/resource mutation. Missing/wrong bridge version is
`page_setup_failure` at `browser_bridge`; wire/request/response contradiction is
`controller_state_failure` at `browser_bridge`. Bridge errors contain no stack, absolute path,
private URL, resource bytes, or secret.

### 5.2 Exact same-realm decode and alpha proof

Actual and golden PNG bytes use one private page-realm function,
`decodePngToRgbaV1(pngBytes, expectedWidth, expectedHeight)`. It creates
`new Blob([pngBytes], {type: "image/png"})` and calls exactly:

```ts
createImageBitmap(blob, {
  premultiplyAlpha: "none",
  colorSpaceConversion: "none",
});
```

The call is bounded by `DECODE_TIMEOUT_MS`. Before Canvas creation or drawing it compares
`bitmap.width` and `bitmap.height` with the expected dimensions. An actual mismatch is
`dimension_mismatch`; a committed-golden mismatch is `golden_manifest_failure`; neither path draws
or reads pixels. Only after equality succeeds does it create a scratch Canvas with
`canvas.width = bitmap.width` and `canvas.height = bitmap.height` and obtain
`getContext("2d", {alpha: true, willReadFrequently: true})`. It does not request `display-p3`, another
color space, `desynchronized`, an object URL, or network. The exact sequence is `clearRect`,
`globalAlpha = 1`, `globalCompositeOperation = "copy"`, `filter = "none"`,
`drawImage(bitmap, 0, 0)`, `globalCompositeOperation = "source-over"`, then
`getImageData(0, 0, bitmap.width, bitmap.height)`. Destination scaling arguments are forbidden.
The bitmap is always closed in `finally`; the scratch Canvas/context are not cached. Every browser
async operation registers its settlement/cleanup continuation before racing a timeout. A timed-out
`createImageBitmap` remains tracked: a late bitmap is immediately closed exactly once and a late
rejection records settlement. A late `toBlob` callback discards its Blob without object URL or
write; a late `Blob.arrayBuffer()` result discards its ArrayBuffer. In all cases the already-selected
primary failure remains authoritative and the operation signals the quiescence tracker. Actual
decode failure or timeout is respectively `decode_failure` or `operation_timeout` at `decode`;
committed-golden decode failure or timeout is `golden_manifest_failure`. This use of
`ImageBitmap.close()` follows its documented graphical-resource release contract:
<https://developer.mozilla.org/en-US/docs/Web/API/ImageBitmap/close>.

Pre-encode RGBA comes from the renderer target context's
`getImageData(0, 0, logicalWidth, logicalHeight)` after committed-frame proof and before `toBlob`.
For `static-core`, 64×64 at time 0, both pre-encode and decoded actual arrays independently assert
pixels `(4,4)=[0,0,0,0]`, `(12,4)=[255,0,0,128]`, and `(20,4)=[0,255,0,255]`. These coordinates are
inside constant-color geometry away from antialiased edges; mismatch is `alpha_mismatch` before
golden comparison.

### 5.3 Exact Browser Live Preview composition

Authoritative still capture uses Task 4/5 public APIs directly, never Task 6 playback, Task 7 host,
or Task 8 React integration. Exact public symbols are
`createDocumentBrowserResourceEnvironmentV1`, `createBrowserPreviewResourceSessionV1`,
`BrowserPreviewResourceSessionV1`, `createBrowserLivePreviewControllerV1`,
`CreateBrowserLivePreviewControllerInputV1`, `BrowserLivePreviewControllerV1`,
`BrowserLivePreviewRenderSnapshotV1`, `BrowserLivePreviewRenderedFrameV1`, and the methods
`requestRenderAtTime`, `getSnapshot`, `subscribe`, and `dispose`.

For each fixture, create `createDocumentBrowserResourceEnvironmentV1` with `document`, the same
realm's `URL.createObjectURL`/`revokeObjectURL`, and the same realm's `FontFace` constructor, then
create one fresh `createBrowserPreviewResourceSessionV1`. Verified bytes enter that browser realm
directly through the private Playwright bridge, never an arbitrary HTTP path, external URL, or
Node-side drawable.

The validation page creates exactly one caller-owned `HTMLCanvasElement` per Task 5 controller with
the same `Document` realm. It then uses only the existing public adapter chain with the current
source-defined signatures:

```ts
createDocumentCanvasEnvironmentV1(documentLike: {
  createElement(tagName: "canvas"): HTMLCanvasElement;
}): BrowserPreviewCanvasEnvironmentV1;
createBrowserDisplayCanvasTargetV1(
  canvas: HTMLCanvasElement,
): BrowserPreviewHostResultV1<SceneRendererCanvasSurfaceV1>;
createBrowserCanvasSurfaceFactoryV1(
  environment: BrowserPreviewCanvasEnvironmentV1,
): SceneRendererSurfaceFactoryV1;
createBrowserLivePreviewControllerV1(
  input: CreateBrowserLivePreviewControllerInputV1,
): BrowserLivePreviewControllerV1;

const canvasEnvironment = createDocumentCanvasEnvironmentV1(document);
const displayTargetResult = createBrowserDisplayCanvasTargetV1(validationCanvas);
const surfaceFactory = createBrowserCanvasSurfaceFactoryV1(canvasEnvironment);
```

`displayTargetResult` must be the successful `BrowserPreviewHostResultV1` value before controller
construction. The exact display target and surface factory are passed to Task 5; Phase 5 creates no
parallel target, scratch-surface, DPR/backing-size, or presentation/viewport implementation. The
dedicated Canvas may remain detached because the public adapter does not require attachment. Any
throw, unsuccessful target result, or required Canvas/2D capability failure before Task 5 controller
creation is `capability_failure` at `canvas_adapter`, with no renderer invocation. Once the
controller exists, a renderer-domain diagnostic remains `renderer_failure`.

The exact current renderer resource shapes are:

```ts
interface PreparedImageV1 {
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
  mediaType: "image";
}
interface PreparedDeviceScreenGeometryV1 {
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
  cornerRadiusRatio: number;
}
interface PreparedDeviceAssetV1 {
  frameDrawable: PreparedImageV1;
  screen: PreparedDeviceScreenGeometryV1;
}

interface BrowserPreviewReadyImageHandleV1 {
  state: "ready";
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  encodedBytes: number;
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
  finalize?(): void;
}
interface BrowserPreviewNotReadyImageHandleV1 {
  state: "not_ready";
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  encodedBytes: number;
}
type BrowserPreviewAuthorizedImageSourceV1 = {
  kind: "authorized_image";
  handle: BrowserPreviewReadyImageHandleV1 | BrowserPreviewNotReadyImageHandleV1;
};
interface BrowserPreviewLocalFontSourceV1 {
  kind: "local_font";
  blob: Blob;
  format: "woff2" | "woff" | "ttf" | "otf";
  cssFamily: string;
}
interface BrowserPreviewTrustedDeviceSourceV1 {
  kind: "trusted_device";
  asset: PreparedDeviceAssetV1;
  finalize?(): void;
}
```

These names and fields are copied from the current public Browser Live Preview source contract;
Phase 5 selects the exact ready PNG/WOFF2 variants shown below.

Image/device Resource Manifest entries carry positive integer `width` and `height`, included in
`resourceManifestSha256`. For `image-phase5-v1`, create an in-memory PNG Blob, call same-realm
`createImageBitmap` with `premultiplyAlpha:"none"` and `colorSpaceConversion:"none"`, assert the
manifest intrinsic dimensions before use, construct the exact `PreparedImageV1` with
`originClean:true`, and pass this exact current public image source shape to `setImageMapping`:

```ts
{
  kind: "authorized_image",
  handle: {
    state: "ready",
    mimeType: "image/png",
    encodedBytes: verifiedImagePngBytes.byteLength,
    drawable: imageBitmap,
    intrinsicWidth: manifestWidth,
    intrinsicHeight: manifestHeight,
    originClean: true,
    finalize: imageBitmapFinalizer,
  },
}
```

`encodedBytes` is the verified encoded PNG file byte length, never decoded RGBA size, bitmap memory,
Canvas area, or Blob overhead. The idempotent `finalize` closes only that bitmap exactly once and
emits its quiescence acknowledgement.

For `device-phase5-v1`, prepare its frame identically, construct `PreparedDeviceAssetV1` with the
exact five geometry ratios, and pass this exact current public source shape to `setDeviceMapping`:

```ts
{
  kind: "trusted_device",
  asset: preparedDeviceAsset,
  finalize: deviceFrameBitmapFinalizer,
}
```

The trusted-device public wrapper has no encoded-byte field. Its manifest still binds the verified
device-frame PNG byte length, while its finalizer closes the one device-frame bitmap. Screen content
has its own independent image mapping and is not double-counted in the device wrapper.
`media-device` registers `image-phase5-v1` as that screen content. No video or audio mapping exists.

Font preparation passes the verified WOFF2 bytes to `setFontMapping` through this exact current
public local-font source shape:

```ts
{
  kind: "local_font",
  blob: verifiedFontWoff2Blob,
  format: "woff2",
  cssFamily: "AppPromoPhase5ValidationV1",
}
```

This public wrapper has no MIME, `encodedBytes`, or `finalize` field. Task 4 derives encoded-byte
accounting from `blob.size`; the same-realm environment executes `FontFace.load()`,
`document.fonts.add()`, readiness and exact shorthand/text checks, produces the current
`{cssFamily,ready:true}` `PreparedFontV1`, and owns release including
`document.fonts.delete(face)`. The harness decorates the Phase-5-owned environment's returned font
`release()` with the same exactly-once acknowledgement guard before giving the environment to the
session; it does not add a field to the font source or change the public API. Phase 5 does not
invent fields absent from the public contract.

Registration is deterministic: fonts by resource ID, images by resource ID, then devices by
resource ID; only fixture-required resources and device dependencies are registered. Every mapping
result is required to be `{ok:true}` before controller construction. The exact mapping failure
union is `unavailable | type_mismatch | unsafe_resource`; every failure maps to
`browser_resource_failure` and no controller is created.

Then construct the Task 5 controller with exact input fields `template`, `runtimeContext`, `target`,
`surfaceFactory`, and that pre-seeded `resourceSession`. This ordering is mandatory because
construction immediately enqueues the canonical time-0 render. The controller owns the transferred
session and its `dispose()` disposes it; the harness never separately disposes the transferred
session. Fixture change disposes/unsubscribes the old controller and creates a new pre-seeded
session/controller. Times are requested sequentially in registry order.

| Resource object | Creator | Mapping owner | Borrow owner | Finalizer owner | Finalization point |
| --- | --- | --- | --- | --- | --- |
| image `ImageBitmap` | Phase 5 same-realm preparation | Task 4 image entry | Task 4 render scope | Task 4 session via ready-handle `finalize` | after controller disposes session and outstanding scopes settle |
| device-frame `ImageBitmap` | Phase 5 same-realm preparation | Task 4 device entry | Task 4 render scope | Task 4 session via trusted-device `finalize` | after controller disposes session and outstanding scopes settle |
| `PreparedImageV1` wrapper | Phase 5 preparation | Task 4 image/device entry | Task 4 render scope | no independent finalizer | retired with owning entry |
| `PreparedDeviceAssetV1` wrapper | Phase 5 preparation | Task 4 device entry | Task 4 render scope | no independent finalizer | retired with owning entry |
| loaded `FontFace` | Task 4 same-realm environment | Task 4 font entry | Task 4 render scope | Task 4 session through environment release | after controller disposes session and outstanding scopes settle |
| Task 4 session | Phase 5 harness | Task 5 controller after transfer | Task 4 scopes | Task 5 controller | controller `dispose()`, exactly once |
| Task 5 controller | Phase 5 harness | Phase 5 harness | none | Phase 5 harness | unsubscribe, then controller `dispose()`, exactly once |

Until mapping succeeds, Phase 5 retains a LIFO finalizer for a newly created bitmap. Every supplied
mapping finalizer has an idempotent exactly-once guard and acknowledgement counter. Successful
mapping transfers that finalizer to the session, records one expected acknowledgement, and removes
it from the Phase 5 stack. Phase 5 never manually finalizes a successfully transferred live
resource, including after timeout, because that could race a Task 4 borrow. Failure before mapping
transfer runs only retained finalizers in reverse order and disposes the untransferred session.

The private page bridge tracks every encode, blob-read, and decode operation by an internal
operation ID and kind with state `active | timed_out | settled`. Resource quiescence exists only
when no operation is active/timed out and every successfully transferred Phase-5 finalizer
obligation—image/device source callbacks and decorated font-environment release—has emitted its
exactly-once acknowledgement. After normal completion or failure, cleanup stops commands,
unsubscribes, calls controller `dispose()` exactly once, and waits up to
`RESOURCE_QUIESCENCE_TIMEOUT_MS`; synchronous return from `dispose()` is not proof of quiescence.
After quiescence, remaining pre-transfer Phase-5-owned finalizers run in reverse order, counters are
verified, and only then may a successful command close the page. A timeout preserves an earlier
primary failure and adds a secondary cleanup diagnostic; without an earlier failure it is
`cleanup_failure` at `resource_quiescence`. Page/context/browser are still hard-closed for terminal
containment, but the command fails and never claims cooperative exactly-once finalization.

A capture waits until `BrowserLivePreviewRenderSnapshotV1` proves `status === "ready"`, the current
`documentRevision` is the fixture revision, `intendedTimeMs` equals the requested time,
`lastRenderedFrame.documentRevision` equals that revision, `lastRenderedFrame.timeMs` and
`lastRenderedFrame.receipt.renderedTimeMs` equal the request, and receipt `width`/`height` equal the
fixture. A synchronous `{ok:false}` command result and a later `status === "error"` snapshot use the
same exhaustive mapping: `engine_compile → compile_failure`, `engine_resolve → resolve_failure`,
`renderer → renderer_failure`, `browser_resource → browser_resource_failure`,
`capability → capability_failure`, and `controller_input | disposed → controller_state_failure`.
`disposed` before intentional cleanup is a lifecycle failure; idempotent repeated disposal during
cleanup is not. Contradictory ready state is `stale_frame_failure`; deadline expiry is
`operation_timeout` at `frame_commit`. Finally stop commands, unsubscribe, call controller
`dispose()` exactly once, await the bounded resource-quiescence barrier, run remaining pre-transfer
finalizers, verify acknowledgements, and only then permit successful page closure.

## 6. Canonical environment profiles

The private bootstrap-only machine handoff is
`pnpm image:validate:profile-probe -- --json`. It reads only the exact
sanitized probe build context defined in Section 4; it does not require profiles, resources,
fixtures, or goldens. The host builds and verifies an exact derived probe image, then starts it with
`--network none`, `--read-only`, the frozen tmpfs/shared-memory bounds, and no source/input mount.

The probe requires Linux/x64, records `process.version`, requires the installed Playwright package
version to equal literal `1.63.0`, hashes the raw file returned by
`chromium.executablePath()`, launches Chromium with the `pw-1.63.0-noble-amd64-v1` contract,
records `browser.version()`, derives `osIdentity` from the immutable OCI repository/tag/digest, and
copies the exact locale, timezone, scale, and raster fields. It serializes this attestation directly
to the stdout-only channel defined in Section 4.11:

```ts
interface ImageValidationEnvironmentAttestationV1 {
  readonly version: 1;
  readonly platform: "linux";
  readonly arch: "x64";
  readonly osIdentity: string;
  readonly linuxContainerImage: Readonly<{
    repository: "mcr.microsoft.com/playwright";
    tag: "v1.63.0-noble";
    digest: "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27";
  }>;
  readonly playwrightVersion: "1.63.0";
  readonly chromiumExecutableSha256: string;
  readonly chromiumVersion: string;
  readonly nodeVersion: string;
  readonly locale: "en-US";
  readonly timezone: "UTC";
  readonly deviceScaleFactor: 1;
  readonly rasterContractId: "pw-1.63.0-noble-amd64-v1";
  readonly environmentBootstrapSha256: string;
}
```

There are no optional or unknown fields. The bootstrap hash uses Section 4.2's canonical
parsed-JSON algorithm. The probe never writes the repository, exchange, `.artifacts`, profiles,
resources, fixtures, or goldens. Task 2 owns the command/bootstrap/stdout capability. Task 3
creates the resource and fixture manifests, captures and validates the exact JSON stdout from the
approved probe, and builds the final profile identity from every
attestation field except `environmentBootstrapSha256`, plus exact `resourceManifestSha256` and
`fixtureRegistrySha256`; it then applies the canonical fingerprint/profile-ID rules below. The
attestation alone is ephemeral evidence, not a final profile, and is never auto-committed or read
from a repository artifact.

The probe uses only Playwright's documented `chromium.executablePath()` and `browser.version()`
APIs: <https://playwright.dev/docs/api/class-browsertype> and
<https://playwright.dev/docs/api/class-browser>. Browser binaries come only from the exact official
Playwright image; no browser installation/download command is allowed.

The exact registry at `test/image-output-validation/profiles.json` is:

```ts
interface ImageValidationProfileRegistryV1 {
  readonly version: 1;
  readonly activeProfileId: string;
  readonly profiles: readonly ImageValidationLinuxProfileEntryV1[];
}
interface ImageValidationLinuxProfileEntryV1 {
  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly identity: ImageValidationLinuxProfileIdentityV1;
}
interface ImageValidationLinuxProfileIdentityV1 {
  readonly platform: "linux";
  readonly arch: "x64";
  readonly osIdentity: string;
  readonly linuxContainerImage: Readonly<{
    repository: "mcr.microsoft.com/playwright";
    tag: "v1.63.0-noble";
    digest: "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27";
  }>;
  readonly playwrightVersion: "1.63.0";
  readonly chromiumExecutableSha256: string;
  readonly chromiumVersion: string;
  readonly nodeVersion: string;
  readonly locale: "en-US";
  readonly timezone: "UTC";
  readonly deviceScaleFactor: 1;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;
  readonly rasterContractId: "pw-1.63.0-noble-amd64-v1";
}
```

There are no other fields, optional platform variants, or unknown keys. Phase 5 V1 accepts only
`platform: "linux"`, `arch: "x64"`; a `win32` entry is `profile_manifest_failure`. There is no
native Windows exact-pixel profile, `windowsIdentity`, or `chromiumRevision`. The literal Noble tag
is part of identity and fingerprinting together with the immutable digest.

The recursive canonical JSON serializer preserves original JSON string encoding semantics, finite
JSON numbers and booleans; sorts schema-permitted object keys ascending by Unicode code-unit order;
and preserves already-canonical array order. `undefined` is forbidden and `null` is allowed only
where the schema says so. Output is compact `JSON.stringify(canonicalValue)`-equivalent UTF-8 with
no BOM, insignificant whitespace, or trailing LF.

The only fingerprint input is `entry.identity`; neither `profileId` nor
`profileFingerprintSha256` participates. `profileFingerprintSha256` is SHA-256 of canonical identity
bytes and matches `^[a-f0-9]{64}$`. `profileId` is
`"linux-x64-" + profileFingerprintSha256.slice(0,12)` and must satisfy Section 7.
Committed values must recompute exactly.

All bare SHA-256 fields—including profile/resource/file/golden/code-point/prepared identities—match
`^[a-f0-9]{64}$`; `osIdentity` and OCI digest match `^sha256:[a-f0-9]{64}$`. Linux repository is
nonempty and contains no whitespace/control character.

`osIdentity` is the prefixed SHA-256 of canonical JSON over exactly
`{arch:"x64",digest,platform:"linux",repository,tag}`. A Linux process cannot self-infer registry
digest. Local commands and CI use Section 4's exact sanitized-context builder, derived-image
verification, network-none runtime, command-specific exchange rule, and cleanup contract. For
normal commands, the selected profile and OCI digest come only from baked Prepared Runtime V1,
matching image labels, and exact command input; no dynamic profile/digest environment variable
exists. Podman, tag-only launch, native Windows fallback, direct read-write repository mount, and
native CI-container shortcuts are outside V1. Unavailable executable/daemon/digest launch is
`unsupported_environment` at stage `oci_launcher`.

Registry validation rejects duplicate profile ID, fingerprint, or canonical identity as
`profile_manifest_failure`. `activeProfileId` is a safe identifier and must name exactly one entry;
missing or duplicate is `profile_manifest_failure`. There is no runtime best-match, nearest,
platform scan, prefix match, or first-match selection.

Verification is two-stage. Before browser launch, Stage A validates registry uniqueness, selected
ID, recomputed identity fingerprint/ID, platform/arch, launcher profile/digest handoff,
`osIdentity`, exact Playwright version, existence and raw SHA-256 of the file returned by
`chromium.executablePath()`, Node, locale, timezone, DPR, resource and fixture registry hashes, and
raster contract. After launch, Stage B requires exact `browser.version()` equality. Malformed or
duplicate committed data is `profile_manifest_failure`; runtime mismatch is
`unsupported_environment`. No golden manifest/PNG read, comparison, update, or inspect artifact
write may occur before Stage B succeeds.

## 7. Repository root and filesystem security

Every `profileId`, `fixtureId`, and `resourceId` is 1–128 ASCII characters matching
`^[a-z0-9][a-z0-9._-]{0,127}$`, and additionally must not equal `.`/`..` or end with `.`. For every
identifier/path segment, the lowercase stem before the first dot must not be `con`, `prn`, `aux`,
`nul`, `com1`–`com9`, or `lpt1`–`lpt9`. The regex forbids separators, colon, percent, glob/control
characters and whitespace; identifiers are never percent-decoded.

A resource/license relative path is one or more such segments separated only by POSIX `/`, has no
leading/trailing slash, empty segment, dot segment, or backslash, and its UTF-8 length is at most
512 bytes. `licenseFile`, when non-null, resolves under
`test/image-output-validation/resources/`. Golden filename is exactly
`<fixtureId>--t<timeMs>.png`. Inspect filenames are exactly
`<fixtureId>--t<timeMs>.actual.png`, `.expected.png`, `.diff.png`, or `.json`; no caller filename is
accepted. Every derived final filename is still validated by the path policy.

The host repository root is never `process.cwd()` and has no CLI/environment override. Starting
from the committed host-launcher module location, walk upward and choose the first directory
containing all four regular-file sentinels: `pnpm-workspace.yaml`, `package.json`, `AGENTS.md`, and
`docs/index.md`. `canonicalRepoRoot = fs.realpath(candidate)`. Each sentinel final leaf is
`lstat`-checked as a non-symlink regular file, realpathed, and required to equal its exact lexical
path under that root. The container does not repeat sentinel discovery because those host-only
sentinels are intentionally excluded; after build-context verification its canonical worktree is
the fixed `/workspace/repo` image path, never a caller path or `process.cwd()` inference.

Before registries authorize dynamic files, only these fixed literal bootstrap files may be read by
the host for the applicable command:

```text
scripts/image-validation/source-files.json
test/image-output-validation/environment-bootstrap.json
test/image-output-validation/profiles.json
test/image-output-validation/resources/manifest.json
test/image-output-validation/fixtures/registry.json
```

Together with the sentinels for discovery, these are the entire bootstrap allowlist. Prepare and
profile-probe read only the first two; normal commands add the final three. They are hard-coded and never
supplied by CLI, environment, template, fixture, manifest, or query string.
Before reading one, validate every existing parent, then `lstat` the final leaf, reject symbolic
links, require a regular file, realpath it, and require exact equality with the expected path.

For every existing profile, resource, golden manifest, golden PNG, artifact, and temporary target,
the final leaf itself is validated with `lstat`, no symlink/reparse redirect, exact expected type,
exact realpath, containment, and same canonical Windows volume. A file target cannot be a directory,
FIFO, socket, or device. Existing targets are validated before replacement; there is no
unlink-and-recreate fallback.

Every path comes from a committed registry and the grammar above. Every existing path
component is checked for containment and symlink/junction/reparse redirection. Missing owned
directories are created one component at a time and revalidated. Windows comparison normalizes
separators, is case-insensitive, rejects UNC/network shares, and requires one local volume; POSIX
comparison is segment- and case-sensitive.

Allowed writes use an unpredictable exclusive sibling temp, complete write plus close/fsync where
supported, full parent/final-target revalidation, and same-directory atomic rename. Rename/replace
failure has no copy/unlink fallback. Update alone may replace exact registry-owned golden files;
inspect alone may write fixed-suffix artifacts. Task 4 must add and test the exact repository-root
`.gitignore` line `.artifacts/image-output-validation/` before inspect writes are enabled; canonical
goldens are not ignored.

Profile-probe has zero repository or exchange writes and therefore no Task 4 writer or `.gitignore`
prerequisite. Its canonical attestation exists only on stdout and in Task 3's consuming process
memory. No command before Task 4 writes `.artifacts/image-output-validation/`.

All three commands—validate, update, and inspect—require exactly one committed matching runtime
profile. There is no profileless inspect mode. A valid registry with zero exact runtime matches
returns `unsupported_environment / profile_bootstrap` before server/browser launch or
artifact/golden output; inspect uses only
`.artifacts/image-output-validation/<profileId>/`. No `unknown`, `profileless`, or `local` fallback
directory exists.

## 8. Resources, fixtures, and font fallback rejection

The six fixture classes are `static-core`, `text-font`, `media-device`, `group-responsive`,
`animated`, and `transition`. They use only SHA-256/byte-length/MIME/provenance/license-bound local
PNG, Device, and WOFF2 resources. Real video decode, remote URLs, system fonts, SVG/HTML, private
media, and mutable services are excluded.

The exact registry at `test/image-output-validation/resources/manifest.json` is:

```ts
interface ImageValidationResourceManifestV1 {
  readonly version: 1;
  readonly resources: readonly ImageValidationResourceEntryV1[];
}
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
interface ImageValidationImageResourceV1
  extends ImageValidationResourceEntryCommonV1 {
  readonly kind: "image";
  readonly mimeType: "image/png";
  readonly width: number;
  readonly height: number;
}
interface ImageValidationDeviceResourceV1
  extends ImageValidationResourceEntryCommonV1 {
  readonly kind: "device";
  readonly mimeType: "image/png";
  readonly width: number;
  readonly height: number;
  readonly screen: Readonly<{
    readonly xRatio: 0.1;
    readonly yRatio: 0.1;
    readonly widthRatio: 0.8;
    readonly heightRatio: 0.8;
    readonly cornerRadiusRatio: 0.05;
  }>;
}
interface ImageValidationFontMetadataV1 {
  readonly family: "AppPromoPhase5ValidationV1";
  readonly style: "normal";
  readonly weight: "400";
  readonly stretch: "normal";
  readonly requiredCodePoints: readonly string[];
  readonly requiredCodePointsSha256: string;
  readonly coverageProof: string;
}
interface ImageValidationFontResourceV1
  extends ImageValidationResourceEntryCommonV1 {
  readonly kind: "font";
  readonly mimeType: "font/woff2";
  readonly font: ImageValidationFontMetadataV1;
}
type ImageValidationResourceEntryV1 =
  | ImageValidationImageResourceV1
  | ImageValidationDeviceResourceV1
  | ImageValidationFontResourceV1;
```

Top-level, entry, font, and device-screen unknown keys are rejected. Image/device entries have no
`font`, require positive safe-integer intrinsic `width`/`height`, and those fields participate in
the canonical manifest hash; font entries require `font` and do not have dimensions. There is no
video kind. ID/path follow Section 7, SHA is lowercase 64-hex, byteLength is a nonnegative integer,
and provenance/license ID are nonempty exact strings.
Duplicate resource IDs or normalized relative paths, and a resource path aliasing a license path
that must be a distinct role, are `resource_integrity_failure`. Entries are already sorted by
resource ID ascending Unicode code-unit order; read-only validation rejects rather than rewrites an
unsorted manifest.

`resourceManifestSha256` is not raw checkout bytes. Parse and validate exact schema, ordering and
required code points; recursively sort object keys using Section 6; preserve canonical arrays;
serialize compact `JSON.stringify`-equivalent UTF-8 with no BOM/trailing LF; then SHA-256 to
lowercase 64-hex. Pretty-print/line endings do not affect it. Individual resource SHA covers raw
resource bytes. Before browser launch, selected resources are safe-read and verified for path,
regular-file type, size, raw SHA, MIME/extension, provenance and license metadata.

The deterministic text is exactly `Phase5 AaZz 0123456789`. Task 3 derives its unique Unicode
scalar inventory, sorts numerically, and encodes each as uppercase `U+XXXX`–`U+XXXXXX` matching
`^U\+[0-9A-F]{4,6}$`; surrogate values and values above U+10FFFF are rejected. Canonical code-point
hash bytes are UTF-8 of `requiredCodePoints.join("\n") + "\n"`, with final LF, no BOM and no CRLF.
`requiredCodePointsSha256` is its lowercase SHA-256. Coverage proof is exactly
`reviewed-cmap:<fontResourceSha256>:<requiredCodePointsSha256>`, produced by an approved one-time,
repository-owned inspection recorded in Task 3's completion report. Phase 5 adds no direct font
parser. If trustworthy proof cannot be produced, Task 3 stops for documentation amendment.

The fixture resolves family `AppPromoPhase5ValidationV1`, weight `400`, and style/stretch `normal`
where exposed. It does not invent schema fields; unexposed style/stretch use browser/FontFace normal
defaults. Before capture, verified WOFF2 bytes construct the exact face; `load()` succeeds; status
is loaded; the face is added; `document.fonts.ready` resolves; and exactly
`document.fonts.check('normal 400 16px "AppPromoPhase5ValidationV1"',
'Phase5 AaZz 0123456789')` returns true. CSS variant, stretch and line-height omitted by that
shorthand use normal defaults; manifest stretch is separately normal. Phase 4 provider
`prepareFont` also succeeds for the exact authorized resource. The
SHA-pinned resource, reviewed code-point proof, unique family, descriptor match, browser check, and
provider preparation jointly reject fallback. Phase 5 does not claim generic glyph-origin
introspection. Any missing glyph/proof/descriptor/check/preparation fails
`browser_resource_failure` at runtime (or `resource_integrity_failure` during preflight);
comparison and update do not run.

Semantic alpha sentinels independently prove exact transparent `0,0,0,0`, partial-alpha
`255,0,0,128`, and opaque `0,255,0,255` pixels in both pre-encode and decoded actual arrays before
full comparisons.

The authoritative fixture registry is exactly
`test/image-output-validation/fixtures/registry.json`:

```ts
interface ImageValidationFixtureRegistryV1 {
  readonly version: 1;
  readonly fixtures: readonly ImageValidationFixtureEntryV1[];
}
interface ImageValidationFixtureEntryV1 {
  readonly fixtureId: string;
  readonly templatePath: string;
  readonly runtimePath: string;
  readonly templateSha256: string;
  readonly runtimeSha256: string;
  readonly expectedWidth: number;
  readonly expectedHeight: number;
  readonly timesMs: readonly number[];
  readonly resourceIds: readonly string[];
  readonly fixtureClass:
    | "static-core"
    | "text-font"
    | "media-device"
    | "group-responsive"
    | "animated"
    | "transition";
}
```

Unknown keys are rejected. Fixture IDs use Section 7's identifier grammar. Template/runtime paths
are exact safe paths below `test/image-output-validation/fixtures/`; each uses respectively
`<fixtureId>.template.json` and `<fixtureId>.runtime.json`. Their raw-file SHA-256 fields are
lowercase 64-hex and verified before browser launch. Fixtures are unique and sorted by ID using
ascending Unicode code-unit comparison; `timesMs` is nonempty, unique, finite nonnegative integer
and numeric ascending; `resourceIds` is unique and ascending by Unicode code-unit order. A mismatch
is `resource_integrity_failure`.

V1 contains exactly:

| fixtureId | fixtureClass | size | timesMs | resourceIds |
| --- | --- | ---: | --- | --- |
| `static-core` | `static-core` | 64×64 | `[0]` | `[]` |
| `text-font` | `text-font` | 320×80 | `[0]` | `["font-phase5-v1"]` |
| `media-device` | `media-device` | 256×256 | `[0]` | `["device-phase5-v1","image-phase5-v1"]` |
| `group-responsive` | `group-responsive` | 256×256 | `[0]` | `[]` |
| `animated` | `animated` | 128×128 | `[0,500,1000]` | `[]` |
| `transition` | `transition` | 128×128 | `[500]` | `[]` |

The required golden set is the registry cross-product of every entry and every declared time, not
the golden manifest. There is no optional seventh fixture. Missing required tuples are
`golden_missing`; extra manifest tuples are `golden_manifest_failure`.

Runtime JSON uses current `TemplateRuntimeContextV1`: `inputValues`, `themeOverrides`, and
`fontSelections` are present objects; optional `aspectVariantId` and `durationVariantId` are
represented by omission, never `null`. Defaults are empty objects and omitted optionals unless the
fixture says otherwise. `text-font` declares font input `validation-font` and uses exactly
`fontSelections: {"validation-font":{"source":"catalog","fontId":"font-phase5-v1","version":"1.0.0"}}`;
the Task 4 mapping identity is that exact current public `ResolvedFontRefV1`. `group-responsive`
explicitly selects aspect variant `square`. `animated` has compiled duration 1000 ms and a deterministic non-text geometric
animation. `transition` has exactly two scenes and freezes scene/transition durations so 500 ms is
inside the transition interval. No fixture uses wall clock or RAF.

`media-device` uses exactly `image-phase5-v1` and `device-phase5-v1`; it has no video. Its exact
current public mapping identities are image
`{source:"templateAsset",dependencyId:"image-phase5",resourceId:"image-phase5-v1",version:"1.0.0",mediaType:"image"}`
and device `{dependencyId:"device-phase5",resourceId:"device-phase5-v1",version:"1.0.0"}`. Its Task 4
prepared device asset uses current public `PreparedDeviceScreenGeometryV1` fields and these exact
values: `xRatio: 0.1`, `yRatio: 0.1`, `widthRatio: 0.8`, `heightRatio: 0.8`, and
`cornerRadiusRatio: 0.05`. The deterministic image resource is the screen content. The Resource
Manifest `resources` array contains exactly the three render-resource entries required by the
matrix; their referenced license files exist separately below the resource root and are not
resource entries. No unused render-resource entry is allowed.

`fixtureRegistrySha256` uses the same parsed exact-schema, recursively key-sorted, array-preserving,
compact UTF-8 canonical JSON algorithm as `resourceManifestSha256`. It is part of the selected
profile identity and Golden Manifest V1; any fixture definition change therefore changes the
profile/golden binding.

## 9. Golden Manifest V1

Each profile directory has one UTF-8 JSON manifest without BOM/comments and with no optional or
unknown fields:

```ts
interface ImageValidationGoldenManifestV1 {
  readonly version: 1;
  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;
  readonly entries: readonly ImageValidationGoldenEntryV1[];
}
interface ImageValidationGoldenEntryV1 {
  readonly fixtureId: string;
  readonly timeMs: number;
  readonly width: number;
  readonly height: number;
  readonly fileName: string;
  readonly sha256: string;
}
```

`timeMs` is a finite integer from `0` through the fixture's compiled duration. Filename is derived
as `<fixtureId>--t<timeMs>.png`; it is never caller-selected. `(fixtureId,timeMs)` and `fileName`
are unique. Entries are stored and validated by fixture ID ascending Unicode code-unit order over
the restricted ASCII grammar, then numeric time ascending. Width/height are positive integers and
match fixture and receipt logical dimensions.

`sha256` is lowercase 64-hex over raw golden PNG bytes and is checked before decode. Manifest
profile ID, computed fingerprint, current resource-manifest hash, and current fixture-registry hash
must match exactly. Every registry-required fixture/time has exactly one entry and file; a missing one is `golden_missing`, while an
extra entry or schema/order/hash/binding failure is `golden_manifest_failure`. Canonical writes sort
object keys, preserve the canonical entry order, use two-space indentation, and end with LF.

Every committed expected golden is validated in this exact order: safe path and final-leaf
validation; safe raw-byte read; raw-byte SHA-256 comparison with the manifest entry; exact PNG
signature comparison against `89 50 4E 47 0D 0A 1A 0A`; PNG decode; decoded width/height comparison
with the manifest; then decoded RGBA use as the expected oracle. A golden raw-SHA mismatch, bad PNG
signature, decode failure, or decoded-dimension mismatch is always `golden_manifest_failure`.
`png_signature_mismatch`, `decode_failure`, and `dimension_mismatch` are reserved for the newly
encoded actual PNG path. Unsafe paths and raw read I/O retain their filesystem-layer codes.

The exact manifest path is
`test/image-output-validation/goldens/<profileId>/manifest.json`. A successfully committed profile
directory contains `manifest.json` plus exactly the PNG filenames referenced by its entries: no
subdirectory, extra file, orphan PNG/JSON, editor backup, `.DS_Store`, or `Thumbs.db`. Validate and
inspect enumerate first and map every extra/unrecognized entry to `golden_manifest_failure`.
Update likewise refuses a dirty directory and never deletes an unknown entry. Only a PNG owned by
the previous valid manifest can become obsolete after a reviewed fixture-set change.

Initial goldens may be created only in Task 4, after the tested safe writer exists, through the same
`pnpm image:validate:update` path used later. Manual/ad-hoc creation is invalid. The update build
context contains no old golden manifest or PNG and rendering never
depends on previous golden presence, validity, or equality. It renders and safety-validates **all**
required tuples, builds all PNG bytes and the complete manifest in memory, and transfers the full
replacement set. Only after trusted transfer validation does the host-side transaction inspect the
destination: it accepts an absent profile directory or a directory exactly matching a valid
previous committed set, and it performs no repository write before that validation.

Before mutation it records each existing target's presence/original bytes and this exact directory
state in a run-owned rollback journal:

```ts
interface UpdateDirectoryJournalV1 {
  readonly goldenRootExisted: boolean;
  readonly profileDirectoryExisted: boolean;
  readonly createdDirectories: readonly string[];
  readonly createdTemporaryFiles: readonly string[];
}
```

The journal is not memory-only. Every original byte sequence needed for restoration is persisted
and read-back verified before repository mutation under the exact host-only path
`<host-run-root>/task4-update-rollback/originals/<zero-padded-index>.bin`. The corresponding internal
record contains only launcher-generated `relativePath`, `backupRelativePath`, `byteLength`, and raw
`sha256`; it never accepts a caller backup path. An in-memory mirror may assist execution, but the
verified OS-temp copy is rollback authority. The rollback root is outside the repository, container,
exchange, and golden tree and is removed only by ordinary owned host-run-root cleanup.

Journal paths are validated internal relative paths, never caller input. A missing directory is
added only after successful creation and revalidation. Every same-directory temporary sibling is
registered before write and removed from that list after successful rename. Update atomically
writes/replaces every required PNG, atomically writes `manifest.json` last, and only after manifest
success removes obsolete old-manifest-owned PNGs.

The transaction/rollback boundary begins before creation of any repository directory or temporary
sibling. Before that boundary may mutate the repository, an existing profile is accepted only after
exact manifest schema/canonical bytes/bindings/tuple coverage, flat exact directory contents, every
referenced safe regular PNG, raw SHA-256, and PNG signature all pass. A referenced missing manifest
or PNG is `golden_missing / profile_bootstrap`; present corrupt manifest/PNG identity is
`golden_manifest_failure` at the exhaustive-matrix stage; unsafe redirection remains the filesystem
path domain. Update never repairs a dirty prior set.

Failure before/during manifest commit restores original files, removes transaction-created final
files and remaining owned temporary siblings, then processes `createdDirectories` deepest-first.
Each directory is revalidated, required to have been created by this transaction, required to be
empty, and removed non-recursively; pre-existing directories are never removed. Thus a failed
first generation restores an absent profile directory, and removes the golden root too when it was
transaction-created and is empty. An unexpected non-empty directory is not recursively deleted and
is reported only as a secondary sanitized rollback diagnostic. The primary result remains
`filesystem_write_failure`. Failure deleting obsolete files after manifest commit also rolls the
transaction back to the exact prior committed set and returns `filesystem_write_failure`; rollback
failures remain sanitized secondary diagnostics. Update reports only sanitized profile ID, entry,
created/replaced/unchanged-byte/removed counts and manifest-changed yes/no; it writes no inspect
artifact and performs no Git action.

Inspect Result V3 mismatch summaries are an ordered unique subset of the verified canonical eight
fixture/time tuples. Unknown fixture/time pairs, duplicates, and noncanonical order are invalid.
The trusted staged exact set is derived from those semantics: actual, expected, and Diagnostic JSON
for every tuple, plus a diff only for each mismatch. Host summary cardinality is derived from that
verified set as `3 * tupleCount + mismatchCount`; no caller-declared count is trusted independently.

The only live mismatch certification seam is the private test
`scripts/image-validation/test/task4-live-mismatch.test.mjs`, gated by
`APP_PROMO_TASK4_LIVE_MISMATCH=1`; it is not a CLI command. It snapshots every committed golden hash,
builds the ordinary private validation projection, replaces only projected `animated@500` expected
bytes with projected `animated@0` donor bytes, changes only that projected manifest SHA, and
recomputes ordinary projection hashes. It then runs the same derived image, network-none/read-only
runtime, Browser Bridge, comparison, exchange verification, inspect writer, and cleanup path.
Success means exactly one `animated@500` mismatch, 25 artifacts, a matching diff SHA, unchanged
repository golden hashes, then a normal inspect match with 24 artifacts/no diff and a normal
validate pass. No committed golden is mutated or restored by this proof.

There is one authoritative golden root,
`test/image-output-validation/goldens/`, belonging to the selected digest-pinned Linux OCI profile.
After initial creation it contains exactly the single `<activeProfileId>/` directory and nothing
else. Before profile validation, validate and inspect safely enumerate the root; a second, inactive,
or old profile directory, regular file, symlink/reparse entry, or any unknown entry is
`golden_manifest_failure`. Initial update permits an absent root. Subsequent update permits only an
absent root for first-generation creation or a root containing exactly the active profile
directory; it rejects siblings and never garbage-collects them. Changing profile identity requires
an explicit reviewed profile/golden migration that removes or migrates the old directory before an
ordinary update. Windows hosts generate/validate the same single set only through the pinned Linux
profile; there is no native Windows golden set in V1.

## 10. Failure taxonomy and precedence

Tooling errors are private and never alter lower-layer/public errors. These are the only active
failure code and stage vocabularies:

```ts
type ImageValidationFailureCodeV1 =
  | "unsupported_environment"
  | "prepared_build_failure"
  | "profile_manifest_failure"
  | "resource_integrity_failure"
  | "golden_manifest_failure"
  | "golden_missing"
  | "filesystem_path_failure"
  | "filesystem_read_failure"
  | "filesystem_write_failure"
  | "browser_installation_failure"
  | "browser_launch_failure"
  | "browser_context_failure"
  | "page_setup_failure"
  | "server_port_in_use"
  | "server_start_failure"
  | "server_readiness_failure"
  | "navigation_failure"
  | "compile_failure"
  | "resolve_failure"
  | "renderer_failure"
  | "browser_resource_failure"
  | "stale_frame_failure"
  | "controller_state_failure"
  | "capability_failure"
  | "encode_failure"
  | "decode_failure"
  | "encode_decode_pixel_mismatch"
  | "mime_mismatch"
  | "png_signature_mismatch"
  | "dimension_mismatch"
  | "alpha_mismatch"
  | "pixel_golden_mismatch"
  | "operation_timeout"
  | "cleanup_failure";

type ImageValidationFailureStageV1 =
  | "build_context"
  | "base_image"
  | "docker_build"
  | "derived_image"
  | "prepared_runtime"
  | "runtime_identity"
  | "oci_launcher"
  | "container_identity"
  | "container_cleanup"
  | "image_cleanup"
  | "host_run_root"
  | "dependency_install"
  | "dependency_build"
  | "next_build"
  | "profile_bootstrap"
  | "resource_bootstrap"
  | "fixture_bootstrap"
  | "profile_probe"
  | "canvas_adapter"
  | "browser_installation"
  | "browser_launch"
  | "browser_context"
  | "page_setup"
  | "browser_bridge"
  | "network_interception"
  | "external_request"
  | "server_spawn"
  | "server_start"
  | "server_readiness"
  | "navigation"
  | "compile"
  | "resolve"
  | "renderer"
  | "browser_resource"
  | "frame_commit"
  | "encode"
  | "actual_blob_read"
  | "decode"
  | "pixel_compare"
  | "host_writeback"
  | "filesystem"
  | "resource_quiescence"
  | "command_total";
```

The following is the **one authoritative and exhaustive operation-to-primary-failure matrix**.
No other active table maps an operation to a primary code or stage.

| Operation | Command/phase scope | Primary code | Stage | Precedence note |
| --- | --- | --- | --- | --- |
| host base/run-root safety | all/host bootstrap | `filesystem_path_failure` | `filesystem` | Unsafe containment, reparse, type, or existing run root wins before creation. |
| Environment Bootstrap V1 parse and identity | all/host bootstrap | `unsupported_environment` | `profile_bootstrap` | Missing, malformed, or hash-mismatched bootstrap fails before Docker launch. |
| source-files manifest discovery and exact set | all/context | `filesystem_path_failure` | `build_context` | Missing/unsafe/unlisted/forbidden-secret path fails before hashing. |
| source/control file safe read | all/context | `filesystem_read_failure` | `build_context` | Applies only after path safety succeeds; explicitly excludes Playwright browser executable verification. |
| context copy and directory creation | all/context | `filesystem_write_failure` | `build_context` | Write/readback failure; semantic mismatch is the next row. |
| sanitized context final file/directory enumeration and manifest verification | all/context | `filesystem_write_failure` | `build_context` | `observedFiles` or `observedDirectories` differs from its exact set, or length/SHA/Linux mode normalization fails; no transport-byte identity exists. |
| Docker executable or daemon | all/host | `unsupported_environment` | `oci_launcher` | Fails before base-image pull. |
| exact immutable index/platform pull | all/base preflight | `unsupported_environment` | `base_image` | Pull failure; mutable tag or omitted platform has no fallback. |
| selected Linux/amd64 object presence | all/base preflight | `unsupported_environment` | `base_image` | After and only after a successful immutable platform-bound pull, inspection of the same compound tag/index-digest reference must return exactly one object. |
| expected object `.Id` membership | all/base preflight | `unsupported_environment` | `base_image` | Must equal the frozen OCI index, Linux/amd64 manifest, or config digest; no fourth representation is accepted. |
| expected object `.Os` equality | all/base preflight | `unsupported_environment` | `base_image` | Must equal `linux`. |
| expected object `.Architecture` equality | all/base preflight | `unsupported_environment` | `base_image` | Must equal `amd64`. |
| immutable index reference Linux/amd64 resolution | all/base preflight | `unsupported_environment` | `base_image` | The exact platform pull followed by compound-reference inspect must resolve to the closed frozen local-ID set; `.RepoDigests` is not authority. |
| dependency install | all/build | `prepared_build_failure` | `dependency_install` | Frozen-lockfile install spawn, timeout, or nonzero exit. |
| workspace dependency build | all/build | `prepared_build_failure` | `dependency_build` | Spawn, timeout, nonzero exit, or missing declared dist entry. |
| validation Next build | all/build | `prepared_build_failure` | `next_build` | Exact validation flag and build output are required. |
| Docker builder/platform/load capability | all/build | `unsupported_environment` | `docker_build` | Builder cannot produce/load `linux/amd64`. |
| Docker build execution | all/build | `prepared_build_failure` | `docker_build` | Spawn, timeout, nonzero, or forbidden post-install network. |
| iidfile parse and local image resolution | all/post-build | `prepared_build_failure` | `derived_image` | Includes missing/invalid iidfile or unavailable exact image ID. |
| derived image OS/architecture and image labels | all/post-build | `prepared_build_failure` | `derived_image` | Host-only inspect must exactly match expected values. |
| docker run process spawn | all/launch | `unsupported_environment` | `oci_launcher` | Spawn failure occurs before a trustworthy CID exists. |
| runtime launch isolation and exact image ID | all/launch | `unsupported_environment` | `oci_launcher` | Any forbidden mount or missing network/read-only/tmpfs/shm bound fails. |
| cidfile creation and parse | all/launch | `unsupported_environment` | `container_identity` | Pre-existing, missing, or invalid cidfile is never guessed around. |
| container CID/name/image/full-label ownership | all/launch and cleanup | `unsupported_environment` | `container_identity` | No mutation occurs unless host ownership proof succeeds. |
| baked control-file/schema/hash/BUILD_ID verification | all/runtime | `prepared_build_failure` | `prepared_runtime` | Runtime checks only the three baked files. |
| runtime root UID/GID identity | all/runtime | `unsupported_environment` | `runtime_identity` | `getuid()` and `getgid()` must exist and both equal `0` before `/tmp/home`. |
| base operational ENV and runtime PATH verification | all/runtime | `unsupported_environment` | `prepared_runtime` | Exact `LANG`, `LC_ALL`, `PLAYWRIGHT_BROWSERS_PATH`, and nonempty NUL-free `PATH` before Next/browser work. |
| runtime `/tmp/home` creation/containment/ownership | all/runtime | `filesystem_path_failure` | `prepared_runtime` | Must begin absent, become root:root mode-0700, and realpath exactly to `/tmp/home`. |
| profile registry syntax/schema/identity/uniqueness | validate/update/inspect | `profile_manifest_failure` | `profile_bootstrap` | Registry corruption, invalid derivation, duplicate/ambiguous identity, or bootstrap metadata contradiction. |
| valid registry with zero exact runtime matches | validate/update/inspect | `unsupported_environment` | `profile_bootstrap` | The registry is valid; the observed runtime is unsupported. |
| resource manifest and byte integrity | validate/update/inspect | `resource_integrity_failure` | `resource_bootstrap` | Covers absent/invalid manifest, path, size, SHA, provenance, and font inventory. |
| fixture registry and exact-six integrity | validate/update/inspect | `resource_integrity_failure` | `fixture_bootstrap` | Covers registry/template/runtime/resource binding and canonical tuple set. |
| profile-probe executable verification | profile-probe | `browser_installation_failure` | `profile_probe` | Sole owner of `executablePath()` throw, empty/invalid path, missing/non-regular/unreadable file, and raw executable SHA read failure. |
| profile-probe Chromium launch | profile-probe | `browser_launch_failure` | `profile_probe` | Used after successful executable verification; generic browser-launch row excludes probe. |
| profile-probe browser version/attestation | profile-probe | `unsupported_environment` | `profile_probe` | Missing/invalid/mismatched `browser.version()` or noncanonical stdout attestation. |
| Playwright package/browser executable verification | prepare/validate/update/inspect | `browser_installation_failure` | `browser_installation` | Includes package-version mismatch, executable path/read/hash failure, or attempted download; excludes profile-probe. |
| Chromium launch | prepare/validate/update/inspect | `browser_launch_failure` | `browser_launch` | Launch failure or its dedicated deadline; excludes profile-probe. |
| browser context creation | all smoke/capture | `browser_context_failure` | `browser_context` | Context failure or its dedicated deadline. |
| page/init-script creation | all smoke/capture | `page_setup_failure` | `page_setup` | Page creation/setup failure before bridge discovery. |
| loopback-only interception installation | all smoke/capture | `page_setup_failure` | `network_interception` | Must precede page navigation. |
| intercepted external HTTP(S) request | all smoke/capture | `browser_resource_failure` | `external_request` | Exact loopback origin is the sole network target. |
| Next direct-Node child spawn | all smoke/capture | `server_start_failure` | `server_spawn` | Spawn error before a usable child exists. |
| Next fixed-port bind | all smoke/capture | `server_port_in_use` | `server_start` | Exact `EADDRINUSE` owner; no retry port. |
| Next early exit | all smoke/capture | `server_start_failure` | `server_start` | Used only after successful spawn and before readiness. |
| readiness response/deadline | all smoke/capture | `server_readiness_failure` | `server_readiness` | Wrong status/body/type/path/redirect or dedicated deadline. |
| validation-route navigation | all smoke/capture | `navigation_failure` | `navigation` | Wrong final origin/path/HTTP result or dedicated deadline. |
| Browser Bridge discovery/version | all smoke/capture | `page_setup_failure` | `browser_bridge` | Bridge absent, wrong version, or discovery deadline. |
| bridge wire/request/response validation | all capture | `controller_state_failure` | `browser_bridge` | Includes request ID, op, generation, fixture, receipt, comparison, or base64 contradiction. |
| Canvas adapter chain and required 2D capability | all capture | `capability_failure` | `canvas_adapter` | Uses only the frozen public adapter factories. |
| resource mapping/preparation/finalizer setup | all capture | `browser_resource_failure` | `browser_resource` | Includes provider unavailable/not-ready/type/unsafe, decode, taint, font, image, and device failure. |
| fixture initialize/controller construction | all capture | `controller_state_failure` | `browser_bridge` | Initialization state contradiction; domain errors below retain their owners. |
| Task 5 compile diagnostic | all capture | `compile_failure` | `compile` | Maps exact sync/async `engine_compile` domain. |
| Task 5 resolve diagnostic | all capture | `resolve_failure` | `resolve` | Maps exact sync/async `engine_resolve` domain. |
| renderer diagnostic | all capture | `renderer_failure` | `renderer` | Maps exact sync/async renderer domain. |
| Task 5 capability diagnostic | all capture | `capability_failure` | `canvas_adapter` | Maps exact capability domain. |
| Task 5 controller-input/disposed contradiction | all capture | `controller_state_failure` | `browser_bridge` | Disposed before commanded cleanup is not success. |
| committed-frame identity | all capture | `stale_frame_failure` | `frame_commit` | Wrong document/time/receipt is stale work. |
| frame-commit deadline | all capture | `operation_timeout` | `frame_commit` | Dedicated timeout; later work cannot replace it. |
| pre-encode RGBA capture | all capture | `capability_failure` | `frame_commit` | Non-resource `getImageData` failure. |
| PNG encode/toBlob | all capture | `encode_failure` | `encode` | Throw/null/encoder failure; encode deadline maps to `operation_timeout` at this stage. |
| actual Blob byte extraction | all capture | `encode_failure` | `actual_blob_read` | Rejection/read failure; its deadline is `operation_timeout` at `encode`. |
| actual Blob MIME | all capture | `mime_mismatch` | `decode` | Checked before signature/decode. |
| actual PNG signature | all capture | `png_signature_mismatch` | `decode` | Checked before actual decode. |
| actual PNG same-realm decode | all capture | `decode_failure` | `decode` | Decode throw; dedicated deadline is `operation_timeout` at this stage. |
| decoded actual intrinsic dimensions | all capture | `dimension_mismatch` | `decode` | Checked before draw. |
| pre-encode versus decoded actual RGBA | all capture | `encode_decode_pixel_mismatch` | `pixel_compare` | Full exact array equality. |
| alpha sentinel proof | all capture | `alpha_mismatch` | `pixel_compare` | Runs before expected-golden comparison. |
| expected golden manifest safe absence | validate/inspect | `golden_missing` | `profile_bootstrap` | Exact missing manifest/file only. |
| expected golden safe-read I/O | validate/inspect | `filesystem_read_failure` | `filesystem` | Path safety already proven. |
| expected golden manifest/SHA/signature/dimensions/decode | validate/inspect | `golden_manifest_failure` | `decode` | Includes same-realm decode throw/deadline; no pixel result is trusted. |
| actual-versus-expected RGBA compare | validate/inspect | `pixel_golden_mismatch` | `pixel_compare` | Count >=1; first canonical tuple is primary. |
| deterministic inspect diff encode | inspect | `encode_failure` | `encode` | Runs only for mismatch with `returnDiffPng=true`. |
| update transfer schema/hash/exact payload | update | `filesystem_write_failure` | `host_writeback` | Untrusted transfer prevents destination mutation. |
| inspect transfer schema/hash/exact payload | inspect | `filesystem_write_failure` | `host_writeback` | Untrusted transfer carries no trusted mismatch. |
| destination containment and final-leaf proof | update/inspect | `filesystem_path_failure` | `host_writeback` | Must pass before any write. |
| inspect existing destination exact ownership | inspect | `filesystem_write_failure` | `host_writeback` | A safe but unexpected file or directory is refused before mutation. |
| atomic host writeback | update/inspect | `filesystem_write_failure` | `host_writeback` | Trusted mismatch remains primary; this becomes secondary for that case. |
| first-golden/update rollback | update | `filesystem_write_failure` | `host_writeback` | Rollback failure is secondary when an earlier primary exists. |
| resource-finalizer quiescence | all runtime commands | `cleanup_failure` | `resource_quiescence` | Sole failure only; otherwise secondary cleanup metadata. |
| page/context/browser/server cleanup | all runtime commands | `cleanup_failure` | `container_cleanup` | Sole failure only; preserve any earlier primary. |
| verified container stop/kill/rm | all/host cleanup | `cleanup_failure` | `container_cleanup` | Only the verified CID may be mutated. |
| run-unique image-tag removal | all/host cleanup | `cleanup_failure` | `image_cleanup` | Never remove by image ID and never force/prune. |
| verified host-run-root removal | all/host cleanup | `cleanup_failure` | `host_run_root` | Only the revalidated owned run root; sole failure becomes primary, otherwise secondary. |
| command-total deadline | all | `operation_timeout` | `command_total` | Applies only if no dedicated owner already selected a primary. |

`set(matrix.primaryCode) == ImageValidationFailureCodeV1` and
`set(matrix.stage) == ImageValidationFailureStageV1`. The only secondary-only diagnostics are the
explicit cleanup, rollback, and trusted-mismatch writeback cases noted in the matrix; they use the
same closed unions. A primary failure always survives a later cleanup/quiescence failure.

After `toBlob`, validation order is non-null result, Blob type exactly `image/png`, exact first eight
bytes `89 50 4E 47 0D 0A 1A 0A`, and then decode. Prepare uses the same result envelope only for the
matrix operations it performs and always runs the mandatory smoke in Section 4.12. It never reads
the final profile, resource manifest, fixture registry, Golden Manifest, or pixel oracle.
Profile-probe adds its explicit probe operations but still consumes none of those inputs. Normal
validate/update/inspect add their command-specific inputs and golden behavior. No command emits
production export errors, arbitrary codes, or free-text stages.

## 11. Commands, CI, and completion

```text
pnpm image:validate:prepare # build/verify ephemeral prepare image
pnpm image:validate:profile-probe -- --json # verified ephemeral attestation on stdout
pnpm image:validate         # repository read-only exact-profile gate
pnpm image:validate:update  # local exact-profile golden update; forbidden in CI
pnpm image:validate:inspect # non-authoritative developer artifacts
```

All five commands—prepare, profile-probe, validate, update, and inspect—use Section 4's one
authoritative command-specific build-context matrix. Every command creates an exact context, builds
and verifies a derived image, and runs it by image ID with network none and a read-only root. Validate, update, and inspect require the
one committed active Linux OCI profile to pass both verification stages; profile-probe intentionally
bootstraps before that final profile exists. Install and package/Next build occur only during Docker
build; runtime performs only server/browser/harness work. An unsupported or mismatched
environment cannot validate, update, or inspect; failure occurs before golden access or
`.artifacts` output. There is no profileless or unknown-platform inspect mode.

Prepare uses subject sentinel `prepare`; profile-probe uses `profile-probe`; normal commands use the
verified active profile ID. Every command binds the exact requested command, context hash,
bootstrap hash, and subject in Prepared Runtime V1 plus the host-verified image labels inherited by
the container; `docker run` contributes only the two container-only ownership labels. Dynamic
runtime environment is not an ownership source. Inputs are image content;
no command uses a source, bootstrap, profile, resource, fixture, golden, or validation-input runtime
mount. Only update/inspect use the private exchange output mount.

The authoritative Linux CI job calls the same repository launcher. It builds from the exact
sanitized directory context and immutable official Playwright base digest, then launches the verified
derived image with the frozen network/read-only boundaries. The pinned 1.63.0 official image browser is
used without download. Mutable runner labels and tag-only images are not raster identity. Windows developers
use that launcher and exact OCI digest. Unknown or mismatched profiles cannot validate, update, or
inspect and are never auto-created.

### 11.1 Task 2–5 dependency and ownership

Task 2 owns the source-files manifest, literal Environment Bootstrap V1, Dockerfile, exact root
`playwright@1.63.0` dependency/lockfile change, sanitized directory context with Linux
`0644`/`0755` normalization, Source Identity V1, Build Context Manifest V1,
buildx platform/load/iidfile/tag flow,
derived-image proof, inherited/container-only label proof, exact run-root/CID lifecycle, host-only
Docker metadata verification, Prepared Runtime V1, private entrypoint, direct Node launch of the
verified Next CLI, base operational environment verification, `/tmp/home`, explicit browser/Next
child environments, validation route/readiness, comparison-aware Private
Browser Bridge V1 with closed code/stage unions, mandatory prepare smoke, Canvas/controller capture
foundation, prepare/profile-probe, and quiescence foundation.
It consumes no final profile, resource manifest, fixture registry, Golden Manifest, or committed
golden and owns no final profile, fixture/resource catalog, golden, or repository writer.
The common-bootstrap matrix, base-image identities/preflight, root runtime identity, exact context
file/directory sets, and canonical transfer-path comparator leave Task 2 no implementation-significant
choice in any of the five pre-implementation review areas.

Task 3 starts only after Task 2 and owns Resource Manifest V1 plus resources/licenses, the exact-six
Fixture Registry V1 plus fixture files, resource preparation/finalizer proof, alpha and encode/
decode oracle fixtures, probe-attestation consumption, and final `profiles.json`. It combines the
verified stdout attestation with `resourceManifestSha256` and `fixtureRegistrySha256`; it writes no
golden.

Task 4 starts only after Tasks 2–3 and owns validate/update/inspect orchestration, Golden Manifest
V1, Update Transfer Result V1, Diagnostic JSON V1, Inspect Result V3, exchange verification, safe
atomic host writer, update rollback/orphan policy, `.gitignore` acceptance, initial goldens through
ordinary update, and inspect artifacts. It supplies exact committed PNG bytes to the bridge,
consumes the bridge comparison/diff result without a Node-side pixel oracle, and owns the exact
inspect artifact paths and raw-PNG hash semantics. It is the sole Phase 5 runtime repository writer.

Task 5 starts only after Tasks 2–4 and owns CI plus determinism, security, lifecycle, tamper,
bounded-growth, the single exhaustive failure matrix, context semantic identity/isolation, per-`RUN`
network, platform/load, runtime isolation, inherited-label/run-root/CID cleanup concurrency,
direct-Next-launch, Bridge golden-comparison/timeout/stale-work, resource-quiescence, regression,
exact pin/base-environment preservation, context file-mode independence, conditional inspect
cardinality, prepare quiescence ordering, cleanup timing, disjoint profile-probe mappings, update
prefix mapping, and public-boundary hardening. It creates no second launcher, writer, bridge, oracle,
or runtime.

The Task 5 implementation extends the existing `.github/workflows/ci.yml` quality job rather than
creating a parallel workflow. It runs frozen-lockfile installation, the Docker-free focused
hardening suite, prepare, two canonically equal profile probes, read-only validate, the private
external-request rejection proof, and exact owned-residue checks; it never runs update or uses a
mutable browser identity. The private failure-envelope parser accepts only canonical compact JSON
with the closed code/stage unions. The one authoritative runtime serializer emits the exact lexical
key order `code,message,stage`, UTF-8 without BOM, and one final LF; the strict parser does not accept
permuted keys, CRLF, prose, or extra lines. CI captures both profile probes as raw files and uses
`cmp --silent` before separately checking the canonical one-line framing; it never normalizes or
reserializes those bytes. Intercepted external HTTP(S) selects
`browser_resource_failure / external_request`. Late `toBlob`, `Blob.arrayBuffer()`, and
`createImageBitmap` settlement remains tracked and cannot publish a second result; a late bitmap is
closed exactly once. A newly decoded image/device bitmap remains Bridge-owned until its mapping
registration succeeds, then its idempotent finalizer transfers to the resource session; failed
registration closes the retained bitmap exactly once. If controller construction succeeds but later
initialization fails, controller disposal remains the first cleanup owner and quiescence/finalizer
acknowledgement completes before the failure returns. These are private hardening changes and add no
product/public API or writer. The user-host Docker/Chromium certification passed prepare, two raw
profile probes with byte-identical canonical stdout, committed-golden validate, and the real
external-request rejection path as `browser_resource_failure / external_request`. Before/after
snapshots proved the exact eight PNGs plus manifest unchanged; cleanup proved zero owned
containers, run-unique images, and host run-root residue. Task 5 uses completion policy Z2: this
user-host evidence is satisfied, and actual hosted-CI run `36426191848` passed on final
implementation commit `eba3f5852aa34b4fe60f0db0649994ad9e061259`. Z2 is satisfied and Task 5 is
COMPLETE AND LIVE-CERTIFIED.

Phase 5 closes only after the authoritative profile, Linux CI, all lower-layer regressions, command and
filesystem security, cleanup/redaction, dependency/import/public-export boundaries, and a final
audit pass. The independent documentation gate passed at `0/0/0/0`; Task 2 is COMPLETE AND
LIVE-CERTIFIED, Task 3 is COMPLETE AND LIVE-CERTIFIED, Task 4 is COMPLETE AND LIVE-CERTIFIED, Task
5 is COMPLETE AND LIVE-CERTIFIED, and Task 6 is COMPLETE. The final independent A–AF audit passed
at `0/0/0/0`; Phase 5 is COMPLETE AND CLOSED. No next phase started automatically.
