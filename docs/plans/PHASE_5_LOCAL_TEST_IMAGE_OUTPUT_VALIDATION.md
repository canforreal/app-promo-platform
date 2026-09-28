# Phase 5 — Local/Test Image Output Validation Plan

## Status

COMPLETE AND CLOSED — TASKS 2–5 COMPLETE AND LIVE-CERTIFIED; TASK 6 COMPLETE

Phase 4 Browser Live Preview is COMPLETE AND CLOSED. The independent Phase 5 documentation review
passed at `Blocker 0 / High 0 / Medium 0 / Low 0` and opened the implementation gate. Task 2 is
COMPLETE AND LIVE-CERTIFIED from the user-host Windows PowerShell + Docker Desktop authority. Task 3
is COMPLETE AND LIVE-CERTIFIED from the same authority. Task 4 is COMPLETE AND LIVE-CERTIFIED from
the same authority; its four mandatory-preflight documentation blockers and seven pre-live audit
blockers remain resolved. Task 5 is COMPLETE AND LIVE-CERTIFIED; Task 6 is COMPLETE. The final
independent Task 6 audit passed at `Blocker 0 / High 0 / Medium 0 / Low 0`, so Phase 5 is COMPLETE
AND CLOSED. Task 5 final
user-host Docker/Chromium certification — PASSED. Task 5 hosted GitHub Actions certification —
PASSED in run `36426191848` (run number 8) on final implementation commit
`eba3f5852aa34b4fe60f0db0649994ad9e061259`; Z2 is SATISFIED.

Canonical contract:
[`LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`](../architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md).

## 1. Objective and boundary

Prove in repository-owned local/test tooling that the completed Template Engine, Scene Renderer,
and Browser Live Preview stack can render explicit logical-time frames, encode PNG through browser
Canvas, decode it, and pass deterministic structural/alpha/exact-RGBA validation.

```text
Template Schema → Template Engine → Scene Renderer → Browser Live Preview
→ Local/Test Image Output Validation → Template Studio → Production Render Infrastructure
```

Phase 5 adds no user-facing/public export API, queue, worker, storage, credits, JPG/WebP/video,
Template Studio, or production rendering. PNGs/goldens are local/test evidence only.

## 2. Root-cause simplification

Rounds 5–8 made one long-lived container install/build while networked, prove a host/container
network-lock handshake, disconnect it, then continue from mutable mounted projections and Prepared
Metadata V3 `.next` hashes. That made the boundary depend on mount matrices, transition timing,
request/ack files, build/runtime mutation, and duplicated identity proofs. This complexity repeatedly
generated contradictory requirements.

The active model is:

```text
sanitized command directory with semantic manifest identity
→ Docker build from exact Playwright 1.63.0 Noble base digest
→ exact derived image ID and labels
→ docker run by image ID with --network none + --read-only
→ optional safe output exchange
→ exact owned cleanup
```

Runtime source/validation/bootstrap mounts, the anonymous build volume, bridge network,
network-lock/disconnect/acknowledgement, Prepared Metadata V3, and `.next` pre/post hash gates are
superseded and non-authoritative.

## 3. Frozen decisions

- PNG only; dedicated logical-size Canvas, DPR 1, alpha preserved, explicit `timeMs`.
- Oracle: committed frame → pre-encode RGBA → encode/signature/decode → exact round trip → alpha
  sentinels → exact profile-golden decoded RGBA.
- One authoritative Linux/x64 OCI raster profile is used from Linux CI and Windows Docker hosts.
- Base is exactly `mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27`
  for `linux/amd64`; raster contract is `pw-1.63.0-noble-amd64-v1`.
- The OCI index digest, Linux/amd64 manifest digest, and Linux/amd64 config digest are distinct:
  `eff16c...` is the index, `bc6ab0...` is the manifest, and `2c1f4e...` is the config and hosted
  overlay2 local `.Id`. Exact platform pull plus post-pull inspection of the same immutable
  tag/index-digest reference is authoritative. The selected object must have exact Linux/amd64
  OS/architecture and `.Id` in the closed `{eff16c... index, bc6ab0... manifest, 2c1f4e... config}` set;
  `.RepoDigests` remains diagnostic-only.
- Exact direct root devDependency is `playwright@1.63.0`; Task 2 chooses no environment version.
- The image-supplied Chromium is used; no browser install/download occurs.
- Root `pnpm@11.19.0` is activated by Corepack and verified before frozen install.
- `source-files.json` is the exact non-recursive source/tooling allowlist.
- Every sanitized context physically contains Environment Bootstrap V1.
- Docker builder receives only `<host-run-root>/context/`, whose exact bytes/path set is bound by
  Build Context Manifest V1, never the repository checkout. Host modes are non-semantic; Linux
  normalizes regular files to `0644` and directories to `0755` before source use.
- Build-context regular files and their strictly derived parent directories are separate exact
  sets; extra files and extra/empty directories are forbidden.
- Command validation inputs are baked into the derived image, not runtime-mounted.
- Exactly one Dockerfile application `RUN` may use `--network=default`, solely for exact Corepack/
  pnpm activation and `pnpm install --frozen-lockfile`; every later `RUN` explicitly uses
  `--network=none`.
- Runtime is exact image ID, `--network none`, `--read-only`, tmpfs `/tmp`, `--shm-size=1gb`.
- Runtime has no source/input/bootstrap/repository/cache mount. Only update/inspect mount the private
  exchange; profile-probe is canonical-JSON stdout-only.
- The image preserves `LANG=C.UTF-8`, `LC_ALL=C.UTF-8`, and
  `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright`; entrypoint `PATH` is immutable-base operational state,
  while Next and Chromium receive explicit child allowlists. Runtime identity is the official-image
  default `root`/UID 0/GID 0, no Dockerfile or `docker run --user` override is permitted, and
  `/tmp/home` is verified root:root mode `0700`.
- Prepared Runtime V1 is internal consistency metadata; derived image ID binds filesystem bytes.
- Docker image labels are host-verified and inherited; `docker run` adds only `run-id` and
  `derived-image-id`. Runtime verifies baked control files, never Docker metadata.
- The host owns an exact random run root, name, cidfile, verified stop/kill/rm lifecycle, and
  run-tag-only image cleanup.
- Next `16.3.5` is started with `process.execPath` and the verified installed
  `./dist/bin/next`; runtime never uses `pnpm exec next start`.
- Validate and inspect send exact committed golden PNG bytes through the comparison-aware Browser
  Bridge; expected/actual RGBA comparison and inspect diff encoding remain in the same browser realm.
- Prepare always runs the mandatory network-none runtime/browser/bridge-discovery smoke.
- Phase 3 command traces and lower-layer public contracts remain unchanged.
- Task 4 is the sole runtime repository writer for goldens/manifests/inspect artifacts.

## 4. Exact command-context matrix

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

Repository Source Identity V1 is stored at `__phase5/source-identity.json` in the context and
`/workspace/repo/.image-validation/source-identity.json` in the image. Build Context Manifest V1 is
stored at `__phase5/build-context.json`; it binds command, sorted paths, lengths, hashes, and
`buildContextSha256`. Prepared Runtime V1 is stored at
`/workspace/repo/.image-validation/prepared-runtime.json`. Section 4 of the canonical architecture
defines their exact schemas, canonical compact-JSON-plus-LF bytes, and hash exclusions. Actual-set
equality is mandatory; Docker transport bytes and host file metadata are not identity inputs.
Its exact file set and strictly derived directory set are verified independently. Every canonical
path list, including Update/Inspect transfer `files[]`, uses ascending Unicode code-unit comparison
over normalized POSIX paths; locale-, OS-, or filesystem-order sorting is forbidden.

Build order is exact:

```text
template-schema → template-engine → scene-renderer → browser-live-preview
→ validation-flagged Next production build
```

The launcher invokes only `docker buildx build --platform=linux/amd64 --load`, writes
`--iidfile=<host-run-root>/derived-image.id`, assigns the preverified run-unique tag
`app-promo-image-validation:<runId>`, supplies the exact image labels, and passes the sanitized
`<host-run-root>/context` directory. Derived ID is exact
`sha256:<64 lowercase hex>` and image inspect must prove
`.Os == "linux"`, `.Architecture == "amd64"`, and every required label. Runtime ownership is exact
CID/name plus `.Image`/`.Config.Image` equality to the derived ID, the complete inherited image
Phase 5 label set, and only the added `run-id`/`derived-image-id` container labels. Cleanup mutates
only the verified CID and removes only the verified run-unique tag without force; it never removes
by image ID or prunes shared state.

Before build, direct argv runs exactly
`docker image pull --platform=linux/amd64 <immutable-index-reference>`, then runs exactly one
post-pull `docker image inspect <same-immutable-tag@index-reference>`. The inspect is reached only
after the immutable pull succeeds; a pre-existing local object cannot bypass pull failure. The
selected object must resolve to `.Os == "linux"`, `.Architecture == "amd64"`, and `.Id` equal to
the frozen index digest `eff16c...`, Linux/amd64 manifest digest `bc6ab0...`, or config digest
`2c1f4e...`—no fourth representation. `.RepoDigests` is diagnostic-only. Pull failure, post-pull compound-reference
inspect failure, absence, or identity mismatch is
`unsupported_environment / base_image`.
Local inspect alone is not authority; there is no fallback and no mutable-tag-only correctness gate.
Runtime inherits exact root UID/GID `0:0`; Dockerfile `USER` changes and `docker run --user`/`-u`
are forbidden. Entrypoint verifies UID/GID before creating root:root mode-0700 `/tmp/home`; identity
mismatch is `unsupported_environment / runtime_identity`.

## 5. Retained oracle/resource/writer contracts

The simplification does not change:

- exact six fixtures: `static-core`, `text-font`, `media-device`, `group-responsive`, `animated`,
  and `transition`;
- Resource Manifest V1, Fixture Registry V1, profile fingerprint, and Golden Manifest V1 hashes;
- WOFF2/PNG/trusted-device preparation, font coverage/fallback rejection, and exact wrappers;
- same-realm actual/expected PNG decode, intrinsic-size-before-draw, alpha sentinels, full RGBA
  equality, mismatch count, and deterministic inspect diff PNG;
- the existing public Canvas adapter/controller chain;
- late async tracking, finalizer acknowledgements, and resource quiescence before page close;
- safe writer, update rollback, final-leaf/reparse/volume security, active-profile golden root;
- Diagnostic JSON V1, three base artifacts per tuple plus a mismatch-only bridge diff, Inspect
  Result V3, all-mismatch ordering, and mismatch/write-back precedence;
- Update Transfer Result V1, Diagnostic JSON V1, and Inspect Result V3 exact active schemas,
  canonical `result.json`/`result.sha256` bytes, payload exact-set verification, and safe paths;
- Private Browser Bridge V1 exact global, comparison-discriminated request/response unions, base64
  byte ownership, literal Scene Graph `"1.1"` receipt, closed error code/stage types,
  generation/request IDs, timeout/late-result handling, and stale-generation rejection;
- redaction and production-export separation.

## 6. Phase tasks and ownership

### Task 0 — Scope Recovery, Canonical Contract & Documentation Freeze

**Complete.** Established Phase 5 scope and the independent review gate.

### Task 1 — Independent Documentation Review & Implementation Gate

**Complete.** The independent source-of-truth review recorded final unresolved counts of
`Blocker 0 / High 0 / Medium 0 / Low 0` and opened the implementation gate.

### Task 2 — Immutable Validation Image & Browser Capture Foundation

**Complete and live-certified.** The cross-store compatibility model requires a successful
platform-bound immutable pull followed by inspection of the same compound immutable reference and
closed index/manifest/config `.Id` membership plus exact OS/architecture proof. Local inspection alone is never authority. On the user-host Windows PowerShell +
Docker Desktop authority, `pnpm image:validate:prepare` passed, then
`pnpm image:validate:profile-probe -- --json` passed and matched the frozen
`pw-1.63.0-noble-amd64-v1` raster environment contract.

Owns `source-files.json`, literal pinned bootstrap, Dockerfile, exact `playwright@1.63.0`
dependency/lockfile change, sanitized directory context builder, Source Identity V1, Build Context
Manifest V1, separate exact file/directory sets, canonical path comparator, Linux-normalized modes,
base operational ENV verification, exact index/platform pull and closed index/manifest/config
local-ID proof, root `0:0` runtime identity, root-owned `/tmp/home`, exact buildx
platform/load/iidfile/tag flow, per-`RUN` network boundary, derived-image proof,
Prepared Runtime V1, private runtime entrypoint, sanitized Next/browser environment, validation
route/readiness, direct Node/verified Next CLI launch, comparison-aware Private Browser Bridge V1,
mandatory prepare smoke, prepare/probe, network-none/read-only launcher, inherited-label proof,
exact timed run-root/CID/tag cleanup, host-only Docker metadata verification, existing Canvas adapters,
Task 4 resource + Task 5 controller foundation, same-realm decode, closed bridge error unions,
late-result tracking, and quiescence foundation. It owns no final profile catalog or golden writer.

Post-run verification found no owned validation container, no run-unique validation image tag, and
no new host run root. Early-failure cleanup paths are covered by the recorded 8 focused test files
and 42 passing tests. One stale run root from a pre-fix failed invocation was inspected, confirmed
as historical sanitized-context residue, and manually removed after the cleanup fix was applied and
successful runs were re-certified.

### Task 3 — Deterministic Resources, Fixtures & Environment Profile

**Complete and live-certified.**

Owns resource manifest/resources/licenses; exact-six fixture registry/files; image/font/device
preparation/mapping/finalizer proof; alpha and encode/decode oracle tests; and final profile. It
verifies Task 2 probe stdout and combines attestation with resource/fixture hashes into
`profiles.json`. It writes no golden.

The Task 3 live browser/resource proof is an opt-in repository-test-runner path, not a sixth
canonical command. It reuses the pinned Task 2 derived-image and cleanup contracts, supplies only the
exact source-controlled validation inputs through a temporary sanitized context, and leaves normal
`image:validate:test`, `prepare`, and `profile-probe` semantics unchanged. The user-host execution
passed prepare, profile probe, and the pinned Docker/Chromium live smoke at 10/10 across all eight
fixture/time tuples.

The initial user-host run reached the real Browser Bridge and identified a fixture-only anchor
error in `static-core`. Its partial and opaque rectangles now use explicit top-left anchors while
the frozen sentinel coordinates, RGBA values, renderer, and Browser Bridge contract remain
unchanged. Canonical regeneration produced fixture registry hash
`4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970` and active profile
`linux-x64-726837e5b87a`; resource manifest identity is unchanged. A subsequent live attempt exposed
and closed the catalog-font exact-identity mapping gap without changing fixture, resource, profile,
Engine, Renderer, or public resource-session semantics. The final live run passed exact sentinels,
font readiness, image/device mapping, dimensions, deterministic repeats, six quiescent disposals,
and zero external requests. Cleanup left zero owned containers, run-unique images, or host run roots.

### Task 4 — Golden Oracle, Validation Commands & Safe Host Write-Back

Owns final validate/update/inspect orchestration and input selection; Golden Manifest V1; committed
golden validation; Update Transfer Result V1; Inspect Result V3/Diagnostic JSON V1; conditional
three/four-file artifact cardinality; exact update payload-to-repository mapping; exchange
validation; safe atomic writer; update transaction/rollback; `.gitignore` acceptance; golden-root
policy; and initial goldens via ordinary update. It supplies expected PNG bytes to the bridge,
consumes its comparison/diff result without a Node-side pixel oracle, and owns exact inspect paths
and raw-PNG SHA semantics. It is the sole runtime repository writer.

Task 4 acceptance additionally freezes these implementation-significant rules. A malformed,
invalid, or ambiguous profile registry is `profile_manifest_failure / profile_bootstrap`; a valid
registry with zero exact runtime matches is `unsupported_environment / profile_bootstrap`. Inspect
performs a same-filesystem complete replacement of the active artifact profile using the
run-owned `.inspect-stage-<runId>` and `.inspect-backup-<runId>` siblings, with verified old
contents, exact swap/rollback behavior, and stale-diff removal on mismatch-to-match. Task 4 adds the
exact repository-root ignore line `.artifacts/image-output-validation/` and does not ignore
canonical goldens. Validate/update/inspect use the canonical compact-JSON-plus-LF success and
failure framing defined by the architecture. Diagnostic JSON V1 has `diffSha256=null` on match;
inspect artifacts total `3 * tupleCount + mismatchCount`.

Pre-live remediation freezes the remaining writer details: rollback originals are persisted and
read-back verified beneath `<host-run-root>/task4-update-rollback/`; rollback ownership begins before
repository directory creation and tracks every created directory and same-directory temporary file;
an existing committed set passes exact manifest/directory/PNG SHA/signature integrity before any
mutation. Inspect mismatch tuples are an ordered unique subset of the canonical eight tuples and its
artifact set/cardinality is derived rather than trusted. Missing referenced PNGs map to
`golden_missing / profile_bootstrap`. Raw CLI framing and deterministic transaction fault injection
are acceptance tests. The sole controlled live mismatch proof is the env-gated, test-only shadow
projection in `scripts/image-validation/test/task4-live-mismatch.test.mjs`: projected
`animated@500` uses projected `animated@0` bytes while committed goldens remain byte-identical.

Task 4 user-host live certification passed prepare and profile-probe, created the canonical
`linux-x64-726837e5b87a` set of eight PNGs plus `manifest.json`, validated all eight tuples, and
produced 24 match artifacts with zero diffs in both the initial and post-mismatch normal inspect
runs. The opt-in shadow-projection controlled-mismatch test passed, final normal validate passed,
and cleanup left zero owned containers, run-unique images, or host run roots. The frozen resource,
fixture, profile, active-profile, and bootstrap identities were unchanged.

### Task 5 — CI, Security, Determinism & Lifecycle Hardening

Owns context secret isolation and tamper/traversal; base/derived image ownership; runtime
network-none/read-only/tmpfs/no-input-mount proof; external-request rejection; profile
reproducibility; transfer tamper; quiescence/finalizer/late-result stress; safe cleanup; bounded
growth; the single exhaustive failure matrix; semantic-context/mode, exact pin/base-ENV,
label-inheritance, run-root/CID,
mandatory-smoke, direct-Next-launch, and bridge-comparison regressions; Linux CI; and regressions.
No second writer/runtime.

Task 5 extends the existing `.github/workflows/ci.yml` quality job with the Docker-free focused
hardening suite, pinned prepare, two byte-equal profile probes, committed-golden validate, a private
live external-request rejection proof, and owned-residue checks. Private tooling now rejects
noncanonical or open-ended container failure envelopes. Runtime failures use one canonical
`code,message,stage` lexical-key serializer with one final LF and a strict non-normalizing parser.
CI writes the two profile-probe outputs to raw files, compares them with `cmp --silent`, and only
then validates framing. The Bridge retains image/device bitmap ownership until mapping succeeds,
transfers the exactly-once finalizer only on success, and disposes a locally-owned controller first
if later initialization fails. It records an intercepted external HTTP(S) request as
`browser_resource_failure / external_request` and settles late `toBlob`,
`Blob.arrayBuffer()`, and `createImageBitmap` work before successful quiescence. Deterministic tests
cover source/secret isolation, context tamper, exact image/container ownership, runtime arguments,
foreign cleanup refusal, failure-matrix symmetry, CI policy, frozen goldens, and late-result cleanup.
No dependency, public API, writer, profile, resource, fixture, or golden semantic changed. The real
user-host Docker/Chromium sequence passed prepare, two raw-byte-identical profile probes, validate,
and the private external-request hardening proof. The exact eight-PNG-plus-manifest golden set was
unchanged, and cleanup reported zero owned containers, run-unique images, and host run-root residue.
Under completion policy Z2, Task 5 required one actual hosted-CI PASS. That requirement is satisfied
by run `36426191848` on final implementation commit
`eba3f5852aa34b4fe60f0db0649994ad9e061259`.

The user-host evidence recorded Docker Engine `29.8.0`, Docker Desktop `4.92.0`, and Buildx
`v0.37.1` as host observations only; the frozen derived-image/profile contract remains raster
authority. `prepare` exited `0`; two real probe stdout buffers were byte-identical canonical JSON
with one LF and no normalization; validate exited `0` with `outcome=match`, profile
`linux-x64-726837e5b87a`, and eight validated tuples; and the opt-in real-Chromium hardening test
passed `1/1` through `browser_resource_failure / external_request`.

Hosted CI attempt `36404866511` for commit `059ccb3` failed before scheduling the quality job
because `${{ runner.temp }}` was referenced from `jobs.quality.env`, where that context is not
available. The startup fix removes only those two invalid job-level storage entries and exports
the same runner-local storage paths from `RUNNER_TEMP` through `GITHUB_ENV` after pnpm/Node setup.
The authoritative Task 5 gate order and semantics are otherwise unchanged. At that checkpoint, a
new actual hosted CI PASS remained required under Z2.

Hosted CI attempt `36407738583` for commit `6c40f33` scheduled the quality job and confirmed the
startup fix. It passed setup through lint, then failed at clean-checkout typecheck because public
workspace type entrypoints require dependency `dist/index.d.ts` files while Turbo previously ran
only no-emit dependency typechecks. The repository graph now makes typecheck depend exactly on
`^build` and `^typecheck`; the CI workflow order is unchanged. An isolated checkout beginning with
no workspace `dist/**` outputs passed all 18 package typechecks and produced the declarations
required by `@app-promo/testing`. At that checkpoint, a new actual hosted CI PASS remained required
under Z2.

Hosted CI attempt `36409954705` for commit `a29b638` passed startup through clean-checkout
typecheck and unit/foundation tests, confirming both prior fixes. It failed only because the
POSIX-only symlink test expected `/symbolic link/u` from an identity verifier whose canonical
closed message is the generic file-type error. The focused test now proves both existing security
boundaries on the same symlink: identity verification rejects with `/file type/u`, and exact-set
enumeration rejects with `/redirected entry/u`. Production semantics remain unchanged. At that
checkpoint, a new actual hosted CI PASS remained required under Z2.

Hosted CI attempt `36416507429` for commit `4f0e392` passed every repository gate through queue
integration and failed only at prepare with `unsupported_environment / base_image`. Because that
closed public failure intentionally combines pull, local-addressability, inspect-parse,
selected-object, ID, OS, and architecture failures, attempt #6 is not sufficient evidence for
another production base-image change. A temporary independent `ubuntu-24.04` diagnostic job was
added to measure Docker client/server/API/store state, pre/post-pull inventory, the three local
inspect targets, every actual listed image ID, and the registry-side linux/amd64 manifest/config
chain. It did not alter or gate the authoritative quality job. At that checkpoint Task 5 remained
IMPLEMENTED, CERTIFICATION PENDING until hosted diagnostic evidence and the Z2 hosted PASS.

Hosted diagnostic run `36418746646` for commit `896fbda` proved the final root cause. The immutable
linux/amd64 pull passed, and both compound tag/index-digest and repository/index-digest inspection
succeeded on hosted overlay2. Raw OCI evidence identifies `eff16c...` as the multi-platform index,
`bc6ab0...` as the Linux/amd64 manifest, and `2c1f4e...` as that manifest's config plus hosted local
Docker `.Id`. The repository had mislabeled the manifest digest as an image/config ID. Base
preflight now inspects the same compound immutable reference after the mandatory pull and accepts
only the then-known closed `{bc6ab0... manifest, 2c1f4e... config}` local-ID set with exact
Linux/amd64 fields. A subsequent user-host check expanded that set as recorded below.
The temporary diagnostic job/tooling is removed. Final corrected semantics require a focused
user-host pre-push live check; at that checkpoint hosted certification remained pending.

The first focused pre-push check on Docker Desktop `4.92.0` / Engine `29.8.0` proved a second
cross-store local representation beyond hosted overlay2: inspection of the exact immutable
compound reference returned `.Id = eff16c...`, the OCI index digest, with exact Linux/amd64 fields.
Prepare therefore failed because the then-active two-ID set omitted the index representation;
profile probes were not produced and validate failed as a cascade. Golden/profile immutability and
cleanup passed. Later `PASS` markers printed by the interactive PowerShell paste are not
certification evidence: the terminating error ended one pasted statement while subsequent pasted
statements still ran. ACTIVE V1 now accepts only the closed `{eff16c... index, bc6ab0... manifest,
2c1f4e... config}` set after the mandatory immutable pull and same-reference inspect. At that
checkpoint, a new fail-fast executable `.ps1` live check was required.

The subsequent final fail-fast user-host sequence passed prepare, raw profile reproducibility,
validate for all eight tuples, real external-request rejection, frozen-identity immutability, and
corrected cleanup verification. Hosted CI run `36426191848` then passed all 25 authoritative steps,
including prepare, raw profile reproducibility, validate 8/8, external-request rejection, and owned
cleanup. Task 5 is therefore COMPLETE AND LIVE-CERTIFIED and Z2 is SATISFIED.

### Task 6 — Final Audit & Phase Closure

Independently audit source, tests, fixtures/resources/goldens/manifests, declarations, lockfile, CI,
security, filesystem behavior, public boundaries, and docs. Close only at zero findings. Do not
begin Template Studio automatically.

Tasks 2, 3, 4, and 5 are COMPLETE AND LIVE-CERTIFIED. Task 6 is COMPLETE. The final independent
audit found `Blocker 0 / High 0 / Medium 0 / Low 0`; Phase 5 is COMPLETE AND CLOSED.

## 7. Planned commands

```text
pnpm image:validate:prepare
pnpm image:validate:profile-probe -- --json
pnpm image:validate
pnpm image:validate:update
pnpm image:validate:inspect
```

Each builds/cleans its own derived image. Prepare proves clean build and always completes the
mandatory runtime/browser/bridge-discovery smoke without fixture initialization. Probe works before profiles
and writes no repository file. Validate is read-only. Update has no old-golden input and uses
transactional host write-back. Inspect processes all tuples and writes only verified artifacts.

## 8. Dependency, CI, and platform policy

Task 0/1 add no dependency. After review passes, Task 2 may add exactly one root test-only
dependency: exact `playwright@1.63.0`. No Puppeteer, native Canvas/image-diff,
second automation framework, or direct optional/transitive imaging API.

CI and local Docker use the same launcher/base digest. CI builds sanitized context then runs the
derived image networkless/read-only. Native CI-container shortcut, native Windows raster profile,
mutable tag identity, system browser, or alternate downloaded Chromium is forbidden.

## 9. Failure/security policy

```text
unsafe context path/hash/create
→ filesystem_path_failure or filesystem_write_failure / build_context
Docker build spawn/nonzero/timeout
→ prepared_build_failure / docker_build
missing/invalid iidfile or label mismatch
→ prepared_build_failure / derived_image
exact base pull/platform/config identity failure
→ unsupported_environment / base_image
runtime UID/GID is not root 0:0
→ unsupported_environment / runtime_identity
```

`oci_network_lockdown` and network request/disconnect/ack/cleanup failures are removed. Runtime
external HTTP(S) remains `browser_resource_failure / external_request`. Existing resource,
fixture, profile, browser, Canvas, controller, PNG, golden, transfer, filesystem, quiescence,
timeout, and cleanup mappings remain exhaustive and precedence-controlled.

Security gates: no unapproved context bytes/secrets; no runtime input mounts; exact network-none/
read-only/tmpfs bounds; no arbitrary path/URL/template; no private byte/path/stack diagnostics; no
public export; no production pipeline integration.

## 10. Regression and completion gates

Implementation retains repository format/lint/typecheck/test/build, Scene Renderer command-trace
visual gate, Browser Live Preview/Engine/Schema regressions, secret scan, dependency audit,
import/public-export checks, and `git diff --check`, plus applicable Phase 5 proof.

Phase 5 closes only after authoritative profile/CI validation, all security/lifecycle/writer
contracts, regressions, and Task 6 counts `Blocker 0 / High 0 / Medium 0 / Low 0`.

## 11. Current implementation gate

```text
TASK 2 — COMPLETE AND LIVE-CERTIFIED
TASK 3 — COMPLETE AND LIVE-CERTIFIED
TASK 4 — COMPLETE AND LIVE-CERTIFIED
TASK 5 — COMPLETE AND LIVE-CERTIFIED
TASK 6 — COMPLETE
PHASE 5 — COMPLETE AND CLOSED

TASK 5 USER-HOST DOCKER/CHROMIUM LIVE CERTIFICATION — PASSED
TASK 5 HOSTED CI CERTIFICATION — PASSED (RUN 36426191848)
Z2 — SATISFIED
```

Next: prepare/review the required Template Studio architecture and implementation plan before any
Template Studio implementation. Do not begin Template Studio automatically as part of Phase 5
closure.
