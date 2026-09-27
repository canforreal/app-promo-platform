# Codex Task — Phase 5 Final Normative Source-Alignment Repair
## Close B1–B2, H1–H3, M1–M5 Without Reopening the Architecture

Latest independent review:

```text
Blocker: 2
High:    3
Medium:  5
Low:     0
```

Implementation gate remains CLOSED.

This is DOCUMENTATION ONLY.

Do NOT begin Phase 5 implementation.

Do NOT modify production source, tests, scripts, Dockerfile, source-files.json,
environment-bootstrap.json, fixtures, resources, goldens, manifests,
.gitignore, package manifests, pnpm-lock.yaml, CI workflows, database or
migrations.

After this task, re-run:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

Implementation opens only at:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 1. Primary-source verification

Verify current official documentation:

- Docker build context
- Docker buildx build
- Dockerfile reference
- Docker object labels
- Docker container run
- Docker container stop
- Docker container kill
- Docker container rm
- Next CLI
- Playwright BrowserType
- Playwright Page/evaluate

Preserve these verified facts:

- Docker tar stdin build context is supported.
- Image labels are inherited into the container config; `docker run --label`
  adds/overrides container labels.
- `--cidfile` is automation-safe and fails if the file already exists.
- `docker stop --time N` performs graceful stop then kill.
- `docker rm` removes a stopped owned container.
- `next start` requires a prior build and supports hostname/port.
- Playwright `page.evaluate` moves serializable data across the Node/page
  boundary.

---

# 2. Read actual repository/public contracts first

Inspect the ACTUAL current definitions of:

- `SceneRendererRenderReceiptV1`
- `BrowserLivePreviewDiagnosticV1`
- `BrowserPreviewReadyImageHandleV1`
- Task 4 resource source/result discriminants
- Task 5 controller command/result/snapshot types
- Canvas adapter factories
- root `package.json`
- `apps/web/package.json`
- installed/locked Next package metadata, especially `bin.next`

Do not use conceptual replacements when an exact current source contract exists.

---

# B1 — Browser Bridge must perform expected-golden comparison

## 3. Replace render request with comparison-aware request

Freeze:

```ts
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
        readonly comparison: Readonly<{
          kind: "none";
        }>;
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
```

Exact command mapping:

```text
update   -> kind=none
validate -> kind=golden, returnDiffPng=false
inspect  -> kind=golden, returnDiffPng=true
```

## 4. Expected golden preflight

Before bridge call, Node/runtime:

- safe-reads committed expected PNG
- validates Golden Manifest SHA
- validates PNG signature
- validates manifest dimensions
- base64-encodes the exact original PNG bytes

No expected PNG re-encode before bridge.

## 5. Same-realm comparison

For `kind=golden`, the bridge:

1. validates base64
2. decodes expected PNG using the canonical same-realm decode function
3. validates intrinsic dimensions before draw
4. compares expected RGBA to decoded actual RGBA
5. computes `mismatchPixelCount`
6. when `returnDiffPng=true`, creates deterministic diff RGBA and PNG

Node does NOT run a second pixel oracle.

## 6. Comparison result

Freeze:

```ts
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
```

Rules:

- mismatch count >= 1 for `pixel_mismatch`
- validate mismatch => `diffPngBase64=null`
- inspect mismatch => exact deterministic diff PNG base64
- match => diff null

## 7. Render success

Freeze:

```ts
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
```

For inspect:
- actual artifact bytes = `pngBase64`
- expected artifact bytes = original committed expected PNG
- diff artifact bytes = `comparison.diffPngBase64`
- diagnostic JSON constructed after bridge-response validation

---

# B2 — Container label inheritance must match Docker behavior

## 8. Image labels

Keep the exact Phase 5 image-label set already frozen.

Do NOT re-add these with `docker run --label`:

- command
- subject
- build-context-sha256
- other image-bound Phase 5 labels

## 9. Container-only labels

At `docker run`, add ONLY:

```text
com.app-promo.image-validation.run-id=<runId>
com.app-promo.image-validation.derived-image-id=<derivedImageId>
```

## 10. Final container Phase 5 label set

The final container `com.app-promo.image-validation.*` label set MUST equal:

```text
exact inherited derived-image Phase5 label set
+
run-id
+
derived-image-id
```

For every inherited image label:

```text
container.Config.Labels[key]
==
image.Config.Labels[key]
==
host expected value
```

No extra Phase 5-prefixed key.

---

# H1 — Eliminate file-mode ambiguity

## 11. Context modes

All regular build-context files:

```text
0644
```

All directories:

```text
0755
```

There are NO executable source files in V1.

Scripts are always invoked explicitly via Node/pnpm.

Therefore mode is not a manifest field.

## 12. Canonical tar format

Freeze:

```text
uncompressed POSIX ustar
```

No gzip/xz/bzip.

Before implementation, verify every current V1 context path is representable by
ustar. If not, stop and amend docs; do not silently switch format.

Regular-file header metadata:

```text
mode=0644
uid=0
gid=0
uname=""
gname=""
mtime=0
type=regular
```

Directory header metadata:

```text
mode=0755
uid=0
gid=0
uname=""
gname=""
mtime=0
type=directory
```

Forbidden:

- symlink
- hardlink
- device
- FIFO
- PAX extension
- GNU extension

Ordering:

```text
POSIX path lexicographic
parent directory before child
```

Archive termination:

```text
exactly two 512-byte zero blocks
no extra trailing bytes
```

---

# H2 — Exact run-root / CID / container cleanup

## 13. Run ID and paths

`runId`:

```text
^[a-f0-9]{32}$
```

Host base:

```text
path.join(os.tmpdir(), "app-promo-image-validation")
```

Run root:

```text
<base>/<runId>
```

Run root must not exist before the run.

POSIX create mode:

```text
0700
```

Windows:
- exclusive create
- canonical realpath/reparse validation under `os.tmpdir()`

Container name:

```text
app-promo-image-validation-<runId>
```

CID file:

```text
<run-root>/container.cid
```

must not pre-exist.

## 14. Do not use `--rm`

Authoritative runtime MUST NOT use:

```text
docker run --rm
```

Lifecycle cleanup is host-owned.

## 15. Ownership proof

Before any stop/kill/rm:

- validate CID
- validate exact container name
- validate exact derived image ID
- validate exact full Phase 5 label set

Ownership failure => do not mutate that container.

## 16. Normal cleanup

After foreground run exits:

1. inspect CID
2. require not running
3. `docker container rm <cid>`
4. verify not found

## 17. Timeout/cancel cleanup

For VERIFIED owned CID only:

1. `docker container stop --time 5 <cid>`
2. inspect
3. if still running: `docker container kill <cid>`
4. bounded inspect/wait
5. if stopped/present: `docker container rm <cid>`
6. verify not found

No pattern cleanup, no global prune.

---

# H3 — Runtime never inspects Docker metadata

## 18. Host-only metadata verification

Host verifies image labels before run.

Host verifies container labels after CID creation.

Runtime entrypoint MUST NOT inspect Docker labels.

No Docker socket.

No label env injection.

## 19. Runtime control files

Entrypoint verifies only baked files:

```text
/workspace/repo/.image-validation/source-identity.json
/workspace/repo/.image-validation/build-context.json
/workspace/repo/.image-validation/prepared-runtime.json
```

Freeze `build-context.json` image path exactly as above.

Runtime checks only baked hashes/bindings/versions/BUILD_ID.

---

# M1 — Inspect paths and hash semantics

## 20. Exact inspect relative paths

Only:

```text
artifacts/<profileId>/<fixtureId>--t<timeMs>.actual.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.expected.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.diff.png
artifacts/<profileId>/<fixtureId>--t<timeMs>.json
```

Host maps:

```text
payload/artifacts/<profileId>/...
->
.artifacts/image-output-validation/<profileId>/...
```

## 21. Diagnostic SHA byte sources

```text
actualSha256
= SHA-256(raw actual PNG bytes)

expectedSha256
= SHA-256(raw committed expected PNG bytes)

diffSha256
= SHA-256(raw diff PNG bytes)
```

NOT hashes of RGBA arrays or base64 text.

Outer transfer-file SHA for those PNG artifacts MUST equal the corresponding
diagnostic SHA.

---

# M2 — Exact bridge literals and error unions

## 22. Scene Graph literal

Every bridge receipt:

```ts
sceneGraphVersion: "1.1";
```

## 23. Closed failure code union

The ACTIVE contract MUST define:

```ts
type ImageValidationFailureCodeV1 = ...
```

and it MUST equal exactly the set of primary codes used by the final exhaustive
operation matrix.

Audit at minimum:

```text
unsupported_environment
prepared_build_failure
profile_manifest_failure
resource_integrity_failure
golden_manifest_failure
golden_missing
filesystem_path_failure
filesystem_read_failure
filesystem_write_failure
browser_installation_failure
browser_launch_failure
browser_context_failure
page_setup_failure
server_port_in_use
server_start_failure
server_readiness_failure
navigation_failure
compile_failure
resolve_failure
renderer_failure
browser_resource_failure
stale_frame_failure
controller_state_failure
capability_failure
encode_failure
decode_failure
encode_decode_pixel_mismatch
mime_mismatch
png_signature_mismatch
dimension_mismatch
alpha_mismatch
pixel_golden_mismatch
operation_timeout
cleanup_failure
```

Add/remove only by reconciling against the active matrix.

## 24. Closed stage union

Define:

```ts
type ImageValidationFailureStageV1 = ...
```

equal exactly the active matrix's stage set.

Audit at minimum:

```text
build_context
docker_build
derived_image
prepared_runtime
oci_launcher
container_cleanup
image_cleanup
profile_bootstrap
resource_bootstrap
fixture_bootstrap
profile_probe
canvas_adapter
browser_installation
browser_launch
browser_context
page_setup
browser_bridge
server_spawn
server_start
server_readiness
navigation
compile
resolve
renderer
browser_resource
frame_commit
encode
actual_blob_read
decode
pixel_compare
host_writeback
filesystem
resource_quiescence
command_total
```

No obsolete/orphan stage.

## 25. Bridge error type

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

  readonly error: Readonly<{
    code: ImageValidationFailureCodeV1;
    stage: ImageValidationFailureStageV1;
    message: string;
  }>;
}
```

Generation invariants:

```text
initialize error -> null
render error -> exact request generation
dispose error -> exact request generation
```

---

# M3 — One exhaustive failure matrix

## 26. Replace overlapping active tables

There must be ONE authoritative operation matrix.

Columns:

```text
operation
command/phase scope
primary code
stage
precedence note
```

Every active operation appears exactly once.

Include at minimum:

- host root/run-root
- source-files
- context/tar creation
- Docker builder/platform
- Docker build
- iidfile
- derived-image inspect
- image labels
- docker run spawn
- cidfile
- container ownership
- container stop/kill/rm
- run-tag cleanup
- bootstrap/profile/resource/fixture/golden preflights
- prepared runtime
- Next spawn/readiness
- browser executable/launch/context
- Canvas adapters
- bridge discovery
- resource mapping
- fixture initialize
- Task 5 sync/async errors
- frame commit
- RGBA capture
- encode/blob read
- actual signature/decode/dimensions
- expected golden same-realm decode
- alpha
- RGBA roundtrip
- pixel compare
- diff encode
- update transfer
- inspect transfer
- host writeback
- rollback
- quiescence
- page/context/browser/server cleanup
- command-total timeout

Specialized timeout mappings must be unique.

After the matrix:

```text
set(matrix.primaryCode)
==
ImageValidationFailureCodeV1

set(matrix.stage)
==
ImageValidationFailureStageV1
```

except explicitly documented secondary-only diagnostics.

---

# M4 — Prepare always runs mandatory smoke

## 27. Prepare runtime is mandatory

Remove all "optional smoke" wording.

`image:validate:prepare` MUST run the derived image.

Exact smoke:

1. host verifies derived image
2. run exact derived image with canonical runtime isolation
3. runtime verifies baked control files
4. start Next
5. exact readiness check
6. launch Chromium
7. create canonical browser context
8. install loopback-only interception
9. create page
10. navigate exact validation route
11. verify final origin/path
12. verify `window.__APP_PROMO_IMAGE_VALIDATION_V1__.version === 1`
13. verify `typeof execute === "function"`
14. do NOT initialize fixture
15. close page/context/browser
16. stop Next
17. quiescence obligations must be zero
18. exit 0
19. verified host cleanup

No profile/resource/fixture/golden required.

---

# M5 — Start Next directly with Node, not pnpm

## 28. Remove runtime `pnpm exec next start`

The review verified pnpm can add environment variables.

Use Node directly.

## 29. Next package metadata

Inspect actual locked Next package.

Record exact current version and exact:

```text
bin.next
```

Current Next upstream package metadata uses:

```text
./dist/bin/next
```

but the repository's actual installed/locked package is authoritative.

Runtime verifies:

```text
apps/web/node_modules/next/package.json
name == "next"
version == exact locked version
bin.next == exact frozen value
```

## 30. Resolve CLI safely

Resolve installed Next package root and `bin.next` realpath.

Require final CLI target:

- regular file
- remains within exact installed Next package root

## 31. Spawn Next through Node

Executable:

```text
process.execPath
```

Args:

```text
[
  nextCli,
  "start",
  "--hostname",
  "127.0.0.1",
  "--port",
  "43175"
]
```

CWD:

```text
/workspace/repo/apps/web
```

## 32. Exact Next child environment

Freeze only:

```text
PATH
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

No:

```text
PNPM_*
npm_*
npm_config_*
NODE_OPTIONS
proxy variables
NEXT_PUBLIC_*
other NEXT_*
other APP_*
```

Build-time commands may still use repository-standard pnpm.

---

# 33. Task ownership synchronization

Task 2 owns:

- canonical ustar
- normalized context modes
- host run-root/CID lifecycle
- container label inheritance checks
- host-only Docker metadata verification
- build-context baked path
- direct Node Next CLI launch
- mandatory prepare smoke
- Bridge golden-comparison wire
- closed bridge error unions

Task 4:

- consumes bridge comparison results
- does not perform Node-side pixel comparison
- uses bridge diff PNG for inspect
- owns exact inspect artifact path/hash semantics

Task 5 adds regression/hardening tests for all above.

---

# 34. Review checklist synchronization

Independent review must explicitly recheck:

- expected golden crosses Browser Bridge
- same-realm expected-vs-actual compare
- sceneGraphVersion literal
- inherited container image labels
- context modes
- canonical ustar
- run-root/CID lifecycle
- host-only Docker metadata verification
- inspect paths/hash byte sources
- closed code/stage unions
- one exhaustive matrix
- mandatory prepare smoke
- direct Node Next CLI

---

# 35. CURRENT_STATE

After successful documentation repair:

```text
Phase 5 — Documentation / Planning

Final normative source-alignment repair applied.

Implementation gate remains CLOSED.

Next action:
run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 36. Final audit

Answer YES to all:

```text
A. Can validate/inspect perform same-realm expected-golden comparison through
   the Browser Bridge with no undefined second browser call?
B. Does final container Phase5 label validation match Docker inheritance?
C. Can executable-bit variation no longer change the image under one context ID?
D. Is tar format/termination exact?
E. Are run-root, name, cidfile and cleanup exact?
F. Does runtime avoid Docker metadata introspection?
G. Is build-context.json image path exact?
H. Are inspect artifact paths and hash byte sources exact?
I. Is sceneGraphVersion exactly "1.1"?
J. Are bridge failure code/stage unions closed?
K. Does one exhaustive operation matrix own failure mapping?
L. Is prepare smoke mandatory?
M. Does Next runtime start without pnpm env injection?
N. Is historical appendix unnecessary for implementation?
O. Can Task 2 be implemented without inventing any remaining decision?
```

Any NO => task incomplete.

---

# Completion Report

Report EXACTLY:

## Documents Changed

## Incoming Findings

```text
Blocker: 2
High: 3
Medium: 5
Low: 0
```

## Primary-Source Verification

## B1 — Browser Bridge Golden Comparison

## B2 — Container Label Inheritance

## H1 — Build Context Modes / Canonical Tar

## H2 — Host Run Root / CID / Cleanup

## H3 — Host-vs-Runtime Docker Metadata Ownership

## M1 — Inspect Paths / Hash Semantics

## M2 — Bridge Literal / Error Types

## M3 — Exhaustive Failure Matrix

## M4 — Prepare Runtime Smoke

## M5 — Direct Next Runtime Launch

## Task Ownership

## Final Audit A–O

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
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful application:

```text
No known final normative source-alignment omission; independent review has not
yet re-certified Phase 5.
```

## Final Decision

Use exactly:

**Phase 5 final normative source-alignment repair applied. Re-run the independent documentation review. Do not begin implementation.**
