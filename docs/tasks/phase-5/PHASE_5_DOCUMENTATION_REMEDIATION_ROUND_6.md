# Codex Task — Phase 5 Documentation Remediation Round 6
## Internet-Verified Resolution for H1–H3 and M1–M4

The independent Phase 5 documentation review was re-run after Round 5.

Fresh review result:

```text
Blocker: 0
High:    3
Medium:  4
Low:     0
```

Implementation gate remains:

```text
CLOSED
```

This task resolves ALL seven fresh findings together.

This task is DOCUMENTATION ONLY.

Do NOT implement Phase 5 runtime/test harness code.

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

Implementation may begin only if the independent fresh review returns:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

---

# 1. External Primary-Source Basis

This remediation intentionally uses documented platform capabilities rather
than inventing local behavior.

Authoritative references to verify while applying the task:

```text
Docker run:
https://docs.docker.com/reference/cli/docker/container/run/

Docker network disconnect:
https://docs.docker.com/reference/cli/docker/network/disconnect/

Docker bind mounts:
https://docs.docker.com/engine/storage/bind-mounts/

Docker none network:
https://docs.docker.com/engine/network/drivers/none/

Docker inspect:
https://docs.docker.com/reference/cli/docker/inspect/

Playwright Docker:
https://playwright.dev/docs/docker

Playwright browsers:
https://playwright.dev/docs/browsers

MDN ImageBitmap.close():
https://developer.mozilla.org/docs/Web/API/ImageBitmap/close
```

Important verified platform facts:

```text
- docker run --cidfile writes the container ID for automation and fails when
  the cidfile already exists.
- Docker bind mounts are writable by default and can be made read-only.
- docker network disconnect can disconnect a RUNNING container from a network.
- Docker's `none` network model leaves loopback only.
- docker inspect exposes the container's attached networks for verification.
- PLAYWRIGHT_BROWSERS_PATH=0 is Playwright's hermetic browser install mode.
- ImageBitmap.close() releases ImageBitmap graphical resources.
```

Do not copy large source passages into project documentation.

Use these references only to justify the frozen local contract.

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
13. `packages/browser-live-preview/src/resource-contracts.ts`
14. `packages/browser-live-preview/src/resource-session.ts`
15. `packages/browser-live-preview/src/browser-resource-environment.ts`
16. `packages/browser-live-preview/src/controller.ts`
17. actual public result/source types used by:
    - image mapping
    - font mapping
    - device mapping
    - `BrowserPreviewReadyImageHandleV1`
    - trusted-device source wrapper
    - Task 5 diagnostics
18. root/package manifests
19. actual build scripts
20. `apps/web` runtime/build config relevant to Phase 5
21. current CI workflows
22. `.gitignore`

Do not load unrelated future implementation areas.

---

# 3. Incoming Findings

Resolve exactly:

```text
H1 — container-visible source set is not safe/deterministic
H2 — abnormal-container ownership marker is undefined
H3 — no proof of network isolation between install and browser runtime

M1 — staged result.json contract is not exact
M2 — Task 4 mapping wrappers are incompletely documented
M3 — late async settlement/resource quiescence after timeout is undefined
M4 — failure taxonomy still has unowned operations
```

---

# H1 — SANITIZED INPUT PROJECTION, NOT A REPOSITORY MOUNT

# 4. Supersede The Whole-Repository Bind Mount

REMOVE the active Phase 5 rule that bind-mounts the real repository root into
the container.

The authoritative container MUST NOT see the original repository tree.

Specifically, the container MUST NOT receive direct access to:

```text
.git/
root .env*
root .npmrc
unrelated workspaces
editor files
local credentials
untracked local files outside the allowlist
other repository content not bound to repositorySourceIdentitySha256
```

even read-only.

A read-only mount prevents container writes but does NOT prevent secret reads.
Therefore read-only alone is insufficient.

---

# 5. Host Sanitized Projection

The HOST launcher creates a sanitized projection under its private host run root:

```text
<host-run-root>/projection/
```

This directory is created from safe-read bytes copied from the canonical
repository after host-side path/symlink/reparse checks.

The container sees ONLY this projection as repository input.

Docker bind:

```text
source = <host-run-root>/projection/
target = /workspace/input
readonly
```

There is NO bind mount of the original repository root.

---

# 6. Projection Allowlist

The projection consists ONLY of regular files selected by this exact allowlist.

Recursive roots:

```text
apps/web/
packages/template-schema/
packages/template-engine/
packages/scene-renderer/
packages/browser-live-preview/
scripts/image-validation/
```

Fixed root files:

```text
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
tsconfig.base.json
turbo.json
```

If a fixed root file required by this list is absent when Task 2 is implemented:

```text
prepared_build_failure
stage = source_projection
```

except `scripts/image-validation/`, which is created by Task 2 and therefore is
expected to exist after implementation begins.

---

# 7. Projection Exclusions

Inside recursive roots, exclude EXACTLY path segments:

```text
node_modules
.next
dist
coverage
.turbo
.artifacts
```

No other exclusion.

The following are NOT automatically excluded:

```text
tests
__tests__
fixtures
snapshots
test-data
```

if they exist inside an allowed root.

They are projected and hashed.

---

# 8. Forbidden Source Classes

Regardless of location under an allowed recursive root, reject rather than copy:

```text
symbolic link
junction/reparse redirection
FIFO
socket
device node
non-regular leaf
```

Also reject files with basename matching the already-frozen Phase 5 `.env`
policy.

Do not copy them and continue.

Failure:

```text
filesystem_path_failure
stage = source_projection
```

---

# 9. `.npmrc` Policy

No `.npmrc` file is projected in Phase 5 V1.

The container uses the npm/pnpm default public-registry configuration plus the
frozen lockfile.

If the Phase 5 dependency graph later requires private registry credentials:

```text
Phase 5 documentation must be amended and independently reviewed first.
```

Do NOT mount the developer's npm credentials.

---

# 10. Projection Manifest

Host builds:

```text
<host-run-root>/control/projection.json
```

This is NOT inside the projected repository tree.

Exact schema:

```ts
interface ImageValidationSourceProjectionV1 {
  readonly version: 1;

  readonly files:
    readonly ImageValidationSourceProjectionEntryV1[];

  readonly repositorySourceIdentitySha256: string;
}

interface ImageValidationSourceProjectionEntryV1 {
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}
```

No optional fields.

No unknown keys.

---

# 11. Projection Entry Rules

`path`:

```text
repository-relative
POSIX slash
no leading slash
no `.` or `..` segment
exact original case
must match Section 6 allowlist
must not match Section 7 exclusions
```

`byteLength`:

```text
integer >= 0
```

`sha256`:

```text
^[a-f0-9]{64}$
raw source file bytes
```

---

# 12. Projection Ordering

`files` are sorted:

```text
path ascending by Unicode code-unit order
```

No duplicate path.

---

# 13. `repositorySourceIdentitySha256`

The repository source identity is NOW DEFINED as the identity of the SANITIZED
PROJECTION.

Canonical hash input:

```text
compact canonical JSON of:
{
  "version": 1,
  "files": <canonical sorted projection entries>
}
```

Do NOT include:

```text
repositorySourceIdentitySha256
```

in its own hash input.

Serialization:

```text
UTF-8
no BOM
no insignificant whitespace
no trailing LF
object keys lexicographic
arrays preserve canonical order
```

Result:

```text
repositorySourceIdentitySha256 =
SHA-256(canonical bytes)
```

lowercase 64-hex.

---

# 14. Copy Set Equals Identity Set

This invariant is mandatory:

```text
files visible in /workspace/input
==
files listed in projection.json
==
files hashed into repositorySourceIdentitySha256
```

No extra visible source file.

No hidden build input.

No omitted projected file.

---

# 15. Projection Creation Algorithm

For every selected source file:

1. validate original host ancestry/final leaf,
2. `lstat` and reject redirects/non-regular type,
3. safe-read exact bytes,
4. compute byteLength + SHA-256,
5. create destination parent only inside host projection root,
6. exclusive-create destination regular file,
7. write exact bytes,
8. safe-read destination back,
9. verify byteLength + SHA-256,
10. append canonical entry.

After all files:

```text
enumerate projection recursively
```

and require exact equality with manifest paths.

Any extra/missing entry:

```text
filesystem_write_failure
stage = source_projection
```

---

# 16. Container Projection Verification

Inside container, BEFORE install:

1. safe-read `/workspace/control/projection.json`,
2. recursively enumerate `/workspace/input`,
3. reject non-regular unexpected entries,
4. recompute every projected file SHA/size,
5. recompute `repositorySourceIdentitySha256`,
6. require exact match to projection manifest,
7. only then copy into `/workspace/work/repo`.

Failure:

```text
prepared_build_failure
stage = source_projection
```

unless caused by a path-safety violation:

```text
filesystem_path_failure
```

---

# 17. Container Mounts — Revised

The exact host/container mounts are now:

```text
READ-ONLY:
<host-run-root>/projection/
→ /workspace/input

READ-ONLY:
<host-run-root>/control/projection.json
→ /workspace/control/projection.json

READ-WRITE:
<host-run-root>/exchange/
→ /workspace/exchange

ANONYMOUS DOCKER VOLUME:
/workspace/work
```

The original repository root is NOT mounted.

---

# H2 — CIDFILE + NAME + LABEL OWNERSHIP PROOF

# 18. Private Run Identity

Host launcher creates:

```text
runId
```

with exact safe grammar:

```text
^[a-f0-9]{32}$
```

using cryptographically strong host randomness.

Not caller-controlled.

Derived:

```text
containerName =
"app-promo-image-validation-" + runId

networkName =
"app-promo-image-validation-net-" + runId
```

---

# 19. CID File

Exact host path:

```text
<host-run-root>/control/container.cid
```

Before Docker launch:

```text
file MUST NOT exist
parent MUST be launcher-owned and validated
```

Docker invocation includes:

```text
--cidfile <absolute-host-cidfile-path>
```

Docker's documented `--cidfile` behavior is the authoritative automation marker.

---

# 20. Container Labels

Docker invocation also includes exactly:

```text
--name app-promo-image-validation-<runId>

--label
com.app-promo.image-validation.run-id=<runId>

--label
com.app-promo.image-validation.profile-id=<activeProfileId>
```

No caller-supplied label.

---

# 21. CID Validation

After cidfile appears:

safe-read it.

Canonical content after one trailing line ending is removed:

```text
^[a-f0-9]{64}$
```

Then:

```text
docker container inspect <cid>
```

must prove:

```text
container name exact
run-id label exact
profile-id label exact
Config.Image equals exact pinned repository@digest or Docker's equivalent
resolved immutable image identity expected by the launcher
```

If any mismatch:

```text
unsupported_environment
stage = oci_launcher
```

Do NOT stop/remove a mismatched container through the Phase 5 ownership path.

---

# 22. Abnormal Cleanup

Only after Section 21 ownership proof may launcher issue cleanup against CID:

```text
docker container stop --time 5 <cid>
```

then, if still present:

```text
docker container rm --force <cid>
```

If `--rm` already removed the container:

```text
inspect reports not found
→ no container cleanup required
```

Never:

```text
kill by port
kill by image name
kill by partial name
kill all matching containers
```

---

# 23. CID File Cleanup

After container cleanup/result processing:

```text
remove only the launcher-owned cidfile
```

as part of host-run-root cleanup.

A pre-existing cidfile causes launcher failure before Docker run.

---

# H3 — HOST-CONTROLLED NETWORK LOCKDOWN IN THE SAME CONTAINER

# 24. Dedicated Ephemeral Docker Network

Do NOT attach authoritative Phase 5 container directly to default `bridge`.

Host creates one dedicated network:

```text
docker network create
  --driver bridge
  --label com.app-promo.image-validation.run-id=<runId>
  <networkName>
```

No caller-defined subnet/gateway/options.

Container starts with:

```text
--network <networkName>
```

This is the ONLY Docker network attachment.

---

# 25. Network Ownership Verification

Before container start/use:

```text
docker network inspect <networkName>
```

must verify:

```text
run-id label exact
driver = bridge
```

After cid is known, container inspect must show exactly one attached network:

```text
networkName
```

Unexpected second attachment:

```text
unsupported_environment
stage = oci_network_lockdown
```

---

# 26. Network-Enabled Preparation Phase

The container may use external network ONLY for the preparation phase:

```text
projection verification
pnpm install --frozen-lockfile
workspace dependency builds
Playwright Chromium installation/verification
Next prepare/build
Prepared Metadata V3 creation
all non-runtime build identities
```

Browser validation server and authoritative Chromium render MUST NOT start in
this phase.

---

# 27. Network Lock Request

When ALL network-requiring preparation is finished, container writes atomically:

```text
/workspace/exchange/control/network-lock-request.json
```

Exact schema:

```ts
interface ImageValidationNetworkLockRequestV1 {
  readonly version: 1;
  readonly runId: string;
  readonly profileId: string;
  readonly phase: "prepared";
}
```

No unknown keys.

No optional fields.

The container then waits.

It MUST NOT start:

```text
Next server
Chromium
fixture rendering
```

before receiving host acknowledgement.

---

# 28. Host Disconnect

After validating the request, host runs:

```text
docker network disconnect
  <networkName>
  <cid>
```

Do NOT use `--force` in the normal path.

This uses Docker's documented ability to disconnect a RUNNING container.

---

# 29. Network-Off Verification

Host then runs:

```text
docker container inspect <cid>
```

and requires:

```text
NetworkSettings.Networks is empty
```

No attached Docker network may remain.

Failure:

```text
unsupported_environment
stage = oci_network_lockdown
```

Do NOT proceed to runtime.

---

# 30. Network Lock Acknowledgement

Only after Section 29 passes, host atomically writes:

```text
/workspace/exchange/control/network-locked.json
```

Exact schema:

```ts
interface ImageValidationNetworkLockedV1 {
  readonly version: 1;
  readonly runId: string;
  readonly profileId: string;
  readonly phase: "network-locked";
}
```

Container validates exact values.

---

# 31. Runtime Phase After Lock

Only after acknowledgement:

```text
profile Stage A final non-network checks
start Next on 127.0.0.1:43175
readiness over loopback
launch Chromium
profile Stage B browser.version()
create context/page
install browser request interception
navigate to loopback validation route
run validation/update/inspect
cleanup
```

No dependency installation.

No browser installation.

No package download.

No external fetch.

---

# 32. Loopback Requirement

Phase 5 runtime requires only:

```text
127.0.0.1
```

between Next and Chromium inside the same container.

Before starting Next, container performs a private local loopback capability
self-check.

Failure:

```text
unsupported_environment
stage = oci_network_lockdown
```

This is not an external egress check.

---

# 33. No Network Reconnect

The launcher MUST NOT run:

```text
docker network connect
```

after lockdown.

There is no "temporary reconnect" path.

If runtime later discovers missing dependency/browser state:

```text
command fails
```

and a new full run is required.

---

# 34. Network Cleanup

At command end:

- the container is normally removed by `--rm`;
- host safely removes the dedicated network only after:
  ```text
  network label still matches runId
  no unexpected endpoint remains
  ```
- do not prune Docker networks globally.

If owned network cannot be removed:

```text
cleanup_failure
```

when no primary failure exists; otherwise secondary cleanup diagnostic.

---

# 35. Security Result

The final contract now has BOTH boundaries:

```text
network-enabled phase:
  sees only sanitized/hash-bound projection

runtime render phase:
  container has no Docker network attachment
  and browser still has loopback-only request interception policy
```

Therefore H1 and H3 are addressed together.

---

# EXACT REVISED DOCKER ARGV

# 36. Canonical `docker run`

Update the active Docker argv contract to include at minimum, in canonical
semantic form:

```text
docker run
  --rm
  --init

  --cidfile <host-run-root>/control/container.cid

  --name app-promo-image-validation-<runId>

  --label com.app-promo.image-validation.run-id=<runId>
  --label com.app-promo.image-validation.profile-id=<activeProfileId>

  --network <networkName>

  --mount type=bind,src=<host-run-root>/projection,dst=/workspace/input,readonly
  --mount type=bind,src=<host-run-root>/control/projection.json,dst=/workspace/control/projection.json,readonly
  --mount type=bind,src=<host-run-root>/exchange,dst=/workspace/exchange
  --mount type=volume,dst=/workspace/work

  --workdir /workspace/work/repo

  --user <the already-frozen official Playwright-image pwuser UID:GID contract>

  --env APP_PROMO_IMAGE_VALIDATION_PROFILE_ID=<activeProfileId>
  --env APP_PROMO_IMAGE_VALIDATION_OCI_DIGEST=<digest>
  --env APP_PROMO_IMAGE_VALIDATION_COMMAND=<prepare|validate|update|inspect>
  --env APP_PROMO_IMAGE_VALIDATION_RUN_ID=<runId>
  --env APP_PROMO_IMAGE_VALIDATION_EXCHANGE=/workspace/exchange

  <repository>@<digest>

  node
  /workspace/input/scripts/image-validation/container-entry.mjs
```

Retain any exact security option already frozen by Round 5 if required by the
chosen official Playwright-image sandbox/user contract.

Do NOT add Docker socket mount.

Do NOT use privileged mode.

---

# M1 — EXACT TRANSFER RESULT CONTRACT

# 37. Transfer Files

Container-to-host write-back metadata uses:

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
  relative to /workspace/exchange/payload/
  POSIX slash
  canonical safe relative-path grammar

byteLength:
  integer >= 0

sha256:
  lowercase 64-hex
```

---

# 38. Update Result

Exact:

```ts
interface ImageValidationUpdateTransferResultV1 {
  readonly schemaVersion: 1;
  readonly command: "update";

  readonly runId: string;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;

  readonly files:
    readonly ImageValidationTransferFileV1[];
}
```

No optional fields.

No unknown keys.

---

# 39. Inspect Result

Exact:

```ts
interface ImageValidationInspectTransferResultV1 {
  readonly schemaVersion: 1;
  readonly command: "inspect";

  readonly runId: string;

  readonly profileId: string;
  readonly profileFingerprintSha256: string;
  readonly resourceManifestSha256: string;
  readonly fixtureRegistrySha256: string;

  readonly files:
    readonly ImageValidationTransferFileV1[];
}
```

The schemas are intentionally structurally identical except command literal.

Do not add a generic third command.

---

# 40. Transfer Layout

Exchange root:

```text
/workspace/exchange/
```

Allowed command result files:

```text
result.json
result.sha256
```

Payload:

```text
payload/
```

Control handshake:

```text
control/
```

Validate command has:

```text
control/
```

but NO write-back `payload/`, `result.json`, or `result.sha256`.

Update/inspect have all required transfer files.

---

# 41. Result File Ordering

`files` sorted:

```text
relativePath ascending by Unicode code-unit order
```

No duplicate relativePath.

---

# 42. Canonical Result JSON Bytes

Canonical serialization:

```text
recursively lexicographic object keys
already-canonical files array
compact JSON
UTF-8
no BOM
no trailing LF
```

Write exact bytes to:

```text
/workspace/exchange/result.json
```

---

# 43. Result Hash File

Compute:

```text
SHA-256(raw result.json bytes)
```

Write:

```text
/workspace/exchange/result.sha256
```

exact bytes:

```text
<64 lowercase hex>\n
```

Nothing else.

---

# 44. Host Transfer Validation Order

Host:

1. safe-read `result.sha256`,
2. grammar-check `^[a-f0-9]{64}\n$`,
3. safe-read raw `result.json`,
4. verify raw result SHA,
5. parse JSON,
6. reject unknown/missing/schema-invalid keys,
7. verify command/run/profile/hash bindings,
8. verify files ordering/uniqueness,
9. enumerate `payload/`,
10. require enumerated payload file set EXACTLY equals `files[].relativePath`,
11. safe-read/hash every payload file,
12. only then begin host write-back transaction.

Failure before write-back:

```text
filesystem_write_failure
stage = host_writeback
```

No destination mutation.

---

# 45. Update Payload Paths

For update, payload relative paths are exactly:

```text
goldens/<profileId>/manifest.json
goldens/<profileId>/<golden PNG filename>
```

Host maps:

```text
payload/goldens/...
→
test/image-output-validation/goldens/...
```

No arbitrary destination.

---

# 46. Inspect Payload Paths

For inspect:

```text
artifacts/<profileId>/<allowed artifact filename>
```

Host maps:

```text
payload/artifacts/...
→
.artifacts/image-output-validation/...
```

No arbitrary destination.

---

# M2 — TASK 4 MAPPING WRAPPERS MUST MATCH SOURCE EXACTLY

# 47. No Conceptual Mapping Shape Is Allowed

During this Round 6 remediation, inspect the ACTUAL current
`resource-contracts.ts` and related exported types.

The architecture document MUST reproduce the exact current field names and
literal discriminants for the source object passed to:

```text
image mapping
font mapping
device mapping
```

Do NOT summarize them.

---

# 48. `BrowserPreviewReadyImageHandleV1`

The fresh independent review confirms the active docs are missing fields from
the real public contract.

The canonical docs MUST explicitly list ALL current fields, including at least:

```text
state
mimeType
encodedBytes
finalize
```

and every other field actually required by source.

During remediation:

```text
copy exact field names
copy exact literal values
copy exact value types
```

from source.

Do NOT invent or omit a wrapper field.

---

# 49. `encodedBytes`

For image/device-frame resource handles:

```text
encodedBytes
```

MUST equal the byte length of the VERIFIED encoded source resource file from the
Resource Manifest.

It is NOT:

```text
decoded RGBA byte count
bitmap memory estimate
Canvas size
Blob wrapper overhead
```

This is required so Task 4 resource limits account for canonical encoded input.

---

# 50. `mimeType`

For Phase 5 deterministic PNG image/device-frame sources:

```text
mimeType = "image/png"
```

For font mapping, use the ACTUAL current public font source wrapper and exact
current MIME/byte-accounting fields from source.

Do NOT reuse the image wrapper if the source contract uses another type.

---

# 51. `state`

Use the exact current ready-state literal from source.

Do NOT document:

```text
"ready"
```

unless the actual source contract says exactly `"ready"`.

The Round 6 task MUST fail if the architecture document still uses a conceptual
state value rather than the source literal.

---

# 52. `finalize`

The source wrapper's `finalize` callback is the OWNERSHIP TRANSFER hook.

Canonical rules:

```text
- wrap it in an idempotent exactly-once guard;
- it closes/deletes only the specific Phase-5-owned browser resource associated
  with that mapping;
- it emits one quiescence acknowledgement;
- after successful mapping registration, Task 4/session owns calling it;
- Phase 5 MUST NOT independently finalize the same transferred resource;
- before successful registration, Phase 5 retains ownership and cleans up on
  setup failure.
```

---

# 53. Trusted Device Wrapper

Inspect the exact current device source union.

The architecture MUST reproduce the exact wrapper/discriminant for the trusted
device source, including the exact current literal equivalent to:

```text
trusted_device
```

ONLY if source uses that literal.

Also reproduce every required payload field and its exact type.

No conceptual:

```text
"trusted device wrapper"
```

may remain without the real object shape.

---

# 54. Device Accounting

If the trusted-device mapping contract includes encoded byte accounting or
finalizer ownership:

bind it exactly to:

```text
device frame PNG verified encoded byte length
```

and the exact device-frame bitmap finalizer.

Do not count the screen-content image twice unless the actual Task 4 contract
has two independent mapping handles.

---

# 55. Exact Mapping Failure Reasons

Re-inspect the current result/failure union for mapping calls.

Document every current reason verbatim.

No:

```text
"etc."
"such as"
```

The existing Phase 5 CLI maps all mapping registration failures to:

```text
browser_resource_failure
```

unless a public source contract explicitly distinguishes cancellation/control
flow that Phase 5 must treat separately.

---

# M3 — TIMEOUT LATE-RESULT DISPOSAL + RESOURCE QUIESCENCE

# 56. New Quiescence Safety Ceiling

Freeze:

```text
RESOURCE_QUIESCENCE_TIMEOUT_MS = 15_000
```

Safety ceiling only.

Not a performance budget.

---

# 57. Page-Side Async Operation Tracker

The private Phase 5 page bridge owns:

```ts
type ImageValidationAsyncOperationKindV1 =
  | "encode"
  | "blob-read"
  | "decode";

interface ImageValidationAsyncOperationRecordV1 {
  readonly operationId: string;
  readonly kind: ImageValidationAsyncOperationKindV1;

  state:
    | "active"
    | "timed_out"
    | "settled";
}
```

This is private tooling state.

Not a package public API.

---

# 58. Rule — Timeout Does Not Detach Cleanup Continuation

Every async browser operation registers its cleanup/settlement continuation
BEFORE racing the timeout.

When timeout wins:

```text
mark timed_out
return the authoritative timeout failure to the validation pipeline
BUT retain the original promise/callback cleanup continuation
```

Do not abandon the operation.

---

# 59. Late `createImageBitmap` Resolution

For any decode/preparation `createImageBitmap` that resolves AFTER its consumer
timed out or abandoned ownership:

```text
bitmap.close()
```

exactly once immediately in the retained late-result continuation.

Then:

```text
mark operation settled
signal quiescence tracker
```

This follows the browser API's explicit resource-disposal primitive.

---

# 60. Late Decode Rejection

If late `createImageBitmap` rejects:

```text
mark settled
```

No bitmap exists to close.

The already-selected primary timeout/failure remains authoritative.

---

# 61. Late `toBlob` Callback

If encode timeout wins and `toBlob` callback later fires:

```text
discard the Blob
mark encode operation settled
```

No object URL is created.

No filesystem write.

The original timeout remains primary.

---

# 62. Late `Blob.arrayBuffer()`

If byte-extraction ownership was abandoned and the Promise resolves later:

```text
discard returned ArrayBuffer
mark operation settled
```

No other resource finalization.

---

# 63. Mapping Finalizer Acknowledgements

Every Phase-5-supplied Task 4 mapping `finalize` callback is wrapped with:

```text
exactly-once guard
acknowledgement counter
```

For every mapping whose ownership transferred successfully to Task 4/session,
the bridge records one expected finalizer acknowledgement.

---

# 64. Quiescence Definition

Browser resource quiescence is reached only when BOTH are true:

```text
A. no tracked browser async operation is active/timed_out

B. every successfully transferred Phase-5 resource mapping has emitted its
   exactly-once finalizer acknowledgement
```

Prepared wrappers with no transferred finalizer obligation follow the exact
source ownership table.

---

# 65. Controller Cleanup Order

After normal completion OR any capture/controller failure:

```text
1. stop issuing new controller commands
2. unsubscribe Task 5 snapshot listener
3. dispose Task 5 controller exactly once
4. do NOT close page yet
5. wait for quiescence
6. run remaining Phase-5-owned pre-transfer finalizers in reverse order
7. verify quiescence/finalizer counters
8. then close page
9. context
10. browser
11. server
```

Task 5 `dispose()` returning synchronously does NOT by itself prove quiescence.

---

# 66. Why The Quiescence Barrier Works

Task 4 session may retire/finalize mappings only after its own active operations
and borrows settle.

Because every transferred mapping's finalizer is wrapped with an
acknowledgement, Phase 5 does not need to guess when the internal borrow count
reached zero.

The finalizer acknowledgement is the externally observable proof for the
resources Phase 5 supplied.

Do NOT expose Task 4 internal borrow counters.

---

# 67. Quiescence Timeout

If all acknowledgements/late operations settle within:

```text
RESOURCE_QUIESCENCE_TIMEOUT_MS
```

continue ordinary cleanup.

If not:

```text
quiescence failure is recorded
```

Precedence:

```text
existing primary failure
→ primary remains
→ quiescence failure is secondary cleanup diagnostic

no primary failure
→ cleanup_failure
  stage = resource_quiescence
```

---

# 68. Hard Realm Teardown

After a quiescence timeout, the harness MUST still close:

```text
page
context
browser
```

as a terminal containment step.

However:

```text
the command MUST NOT claim successful exactly-once cooperative finalization
```

because quiescence was not observed.

This path always reports failure.

This is an honest failure boundary, not a silent success.

---

# 69. No Manual Finalization Of Transferred Live Resource

Phase 5 MUST NOT manually call transferred mapping finalizers merely because the
timeout fired.

That could race an active Task 4 borrow.

Wait for Task 4/session to invoke the wrapped finalizer.

If it does not arrive before the quiescence safety ceiling:

```text
fail cleanup
then tear down realm
```

Do not double-finalize.

---

# 70. Setup Failure Before Mapping Transfer

If image/font/device preparation created a resource but mapping registration
NEVER succeeded:

```text
Phase 5 still owns it
```

and may finalize it directly during pre-controller setup cleanup.

Exactly-once guard still applies.

---

# 71. Page Close Preconditions For Success

A SUCCESSFUL validate/update/inspect command may close the page only after:

```text
quiescence reached
all required transferred finalizer acks received
all late operation records settled
```

This is required for success.

---

# M4 — REMAINING EXHAUSTIVE FAILURE ROWS

# 72. Missing `profiles.json`

Exact bootstrap path:

```text
test/image-output-validation/profiles.json
```

If safe parent/path checks pass but the file does not exist:

```text
profile_manifest_failure
stage = profile_bootstrap
```

Malformed/schema-invalid existing file remains:

```text
profile_manifest_failure
```

Unsafe redirected/path case remains:

```text
filesystem_path_failure
```

---

# 73. Missing Resource Manifest

Exact:

```text
test/image-output-validation/resources/manifest.json
```

Safe path but file absent:

```text
resource_integrity_failure
stage = resource_bootstrap
```

Malformed/schema/hash failure:

```text
resource_integrity_failure
```

Unsafe path:

```text
filesystem_path_failure
```

---

# 74. Missing Fixture Registry

Retain:

```text
test/image-output-validation/fixtures/registry.json
```

safe path but missing:

```text
resource_integrity_failure
stage = fixture_bootstrap
```

---

# 75. Container Identity Verification

Before network-enabled preparation begins, verify the frozen Playwright-image
container user identity:

```text
effective UID
effective GID
expected pwuser identity
```

against the exact already-frozen image contract.

Mismatch:

```text
unsupported_environment
stage = container_identity
```

Do not continue as root or a different user.

---

# 76. Network Interception Installation Failure

If Playwright context/page request interception policy cannot be installed
BEFORE navigation:

```text
page_setup_failure
stage = network_interception
```

No navigation.

---

# 77. Unexpected External Browser Request

After interception is installed, any attempted HTTP/HTTPS request not matching
the exact permitted loopback validation origin:

```text
abort request
browser_resource_failure
stage = external_request
```

The command fails even if rendering might otherwise succeed.

---

# 78. OCI Network Lockdown Failures

Add rows:

```text
dedicated network create/ownership validation fails
→ unsupported_environment
  stage = oci_network_lockdown

network-lock request invalid/mismatched
→ unsupported_environment
  stage = oci_network_lockdown

docker network disconnect fails
→ unsupported_environment
  stage = oci_network_lockdown

post-disconnect inspect shows any network attachment
→ unsupported_environment
  stage = oci_network_lockdown

network-locked acknowledgement cannot be delivered
→ unsupported_environment
  stage = oci_network_lockdown
```

---

# 79. Projection Failures

Add rows:

```text
projection source original path unsafe
→ filesystem_path_failure
  stage = source_projection

projection destination create/write/readback fails
→ filesystem_write_failure
  stage = source_projection

projection file set != projection manifest
→ filesystem_write_failure
  stage = source_projection

container projection verification/hash fails
→ prepared_build_failure
  stage = source_projection
```

---

# 80. CID Ownership Failures

Add:

```text
cidfile unexpectedly pre-exists
→ unsupported_environment
  stage = oci_launcher

cidfile invalid
→ unsupported_environment
  stage = oci_launcher

inspect ownership labels/name/profile mismatch
→ unsupported_environment
  stage = oci_launcher
```

Never clean a container that failed ownership proof.

---

# 81. Transfer Result Failures

Add:

```text
result.sha256 grammar/hash mismatch
→ filesystem_write_failure
  stage = host_writeback

result.json schema/binding/order invalid
→ filesystem_write_failure
  stage = host_writeback

payload contains unlisted/extra entry
→ filesystem_write_failure
  stage = host_writeback

listed payload missing/hash mismatch
→ filesystem_write_failure
  stage = host_writeback
```

No destination write begins.

---

# 82. Quiescence Failure Row

Add:

```text
resource quiescence timeout
→ cleanup_failure
  stage = resource_quiescence
```

ONLY when no primary failure already exists.

With an existing primary failure:

```text
secondary cleanup diagnostic
```

---

# 83. Stage Vocabulary Additions

Add exact safe stage values if not already present:

```text
source_projection
profile_bootstrap
resource_bootstrap
fixture_bootstrap
container_identity
oci_network_lockdown
network_interception
external_request
resource_quiescence
```

Retain prior valid stages.

No arbitrary free-text stage.

---

# TASK OWNERSHIP SYNCHRONIZATION

# 84. Task 2 Primary Ownership

Task 2 now owns:

```text
host sanitized source projection
projection manifest/source identity
Docker cidfile/name/label ownership proof
dedicated network lifecycle
network-lock handshake
network disconnect + inspect proof
container entrypoint
dependency install/build/prepare
Prepared Metadata V3
profile Stage A/B
exact browser/server lifecycle
same-realm decode
Task4/Task5 orchestration foundation
async late-result tracker
resource-finalizer acknowledgement/quiescence foundation
NO canonical fixture/resource catalog
NO committed golden writer
```

---

# 85. Task 3 Primary Ownership

Task 3 owns:

```text
exact resource/fixture catalog
exact mapping wrapper construction for frozen resources
encodedBytes bindings
trusted-device wrapper construction
FontFace/ImageBitmap mapping finalizers
fixture-specific quiescence/lifecycle tests
alpha/font/device tests
NO committed golden writer
```

---

# 86. Task 4 Primary Ownership

Task 4 owns:

```text
exact transfer-result schemas
container update/inspect payload generation
result.json + result.sha256
host transfer validation
safe golden/artifact host write-back
Golden Manifest
validate/update/inspect final commands
rollback
.gitignore
initial goldens
```

---

# 87. Task 5 Primary Ownership

Task 5 owns:

```text
source-projection security hardening
secret/non-allowlisted-file rejection tests
cidfile/ownership abnormal-cleanup tests
network-lockdown proof/stress
runtime external-request rejection
late async settlement tests
resource quiescence/finalizer exactly-once tests
transfer tamper tests
cleanup/leak hardening
CI authoritative flow
```

---

# CROSS-DOCUMENT SYNCHRONIZATION

# 88. Architecture

Update:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

as the primary technical authority.

Remove/supersede stale active wording for:

```text
original-repository bind mount
default bridge network
runtime bridge egress
undefined abnormal ownership marker
conceptual transfer result
conceptual image/device wrappers
page close immediately after synchronous controller.dispose()
```

---

# 89. Phase 5 Plan

Synchronize Task 2–5 acceptance criteria with Sections 84–87.

Do not add a new product feature.

Do not create another phase.

---

# 90. Review Document

Preserve latest independent result:

```text
Blocker: 0
High: 3
Medium: 4
Low: 0
```

Mark only:

```text
Round 6 remediation applied
independent re-review NOT YET RUN
implementation gate CLOSED
```

Do NOT mark the findings independently clean.

---

# 91. CURRENT_STATE

After successful remediation:

```text
Phase 5 — Documentation / Planning

Latest independent review:
Blocker 0
High 3
Medium 4
Low 0

Documentation remediation Round 6 applied.
Implementation gate remains CLOSED.

Next action:
re-run PHASE_5_DOCUMENTATION_REVIEW.md from the beginning.
```

---

# 92. docs/index

Keep Phase 5 canonical docs AVAILABLE.

No implementation status change.

Index Round 6 task only if task-file indexing is current repository convention.

---

# 93. No Implementation Changes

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

# 94. H1 Audit

Verify:

```text
original repo is NOT mounted
projection allowlist exact
projection exclusions exact
.git/root .env/.npmrc not visible
projection manifest exact
source identity == projection set
host original-file path checks exact
container projection re-verification exact
```

---

# 95. H2 Audit

Verify:

```text
runId exact
cidfile exact
container name exact
labels exact
inspect ownership proof exact
stop/rm only after ownership proof
no kill-by-port/name-pattern
```

---

# 96. H3 Audit

Verify:

```text
dedicated network
single initial attachment
network-enabled prep only
request handshake
host network disconnect
post-disconnect inspect = zero networks
ack handshake
runtime only after ack
no reconnect
network cleanup ownership
```

No active doc may still allow browser runtime while bridge network remains
attached.

---

# 97. M1 Audit

Verify exact:

```text
result schema
command literals
run/profile/hash bindings
files schema
canonical JSON bytes
result.sha256
payload enumeration equality
update destination mapping
inspect destination mapping
```

---

# 98. M2 Audit

Verify architecture copies ACTUAL current public mapping source shapes,
including all fields of:

```text
BrowserPreviewReadyImageHandleV1
font source wrapper
trusted-device source wrapper
```

and exact literals from source.

Verify:

```text
encodedBytes = verified encoded source bytes
finalize ownership transfer exact
```

No conceptual placeholders.

---

# 99. M3 Audit

Verify:

```text
late createImageBitmap closes
late toBlob settles/discards
late arrayBuffer settles/discards
mapping finalizer ack counters
controller dispose before wait
quiescence before successful page close
bounded quiescence
hard teardown after timeout
no manual finalization of transferred live borrow
```

---

# 100. M4 Audit

Verify unique rows for:

```text
missing profiles.json
missing resource manifest
missing fixture registry
container UID/GID mismatch
interception install failure
unexpected external request
network lockdown failures
projection failures
cid ownership failures
transfer validation failures
quiescence failure
```

No ambiguous primary mapping.

---

# 101. Prior-Round Regression Audit

Re-check all earlier decisions not superseded by Round 6.

Intentional Round 6 supersessions:

```text
whole-repository RO mount
default bridge runtime model
implicit abnormal cleanup ownership
conceptual transfer metadata
immediate page close after controller dispose
```

All other frozen:

```text
single Linux OCI authoritative profile
Prepared Metadata V3
exact six fixtures
PNG-only
profile/resource/fixture hashes
golden policy
read-only/update/inspect boundaries
path security
atomic writer
alpha oracle
production-export separation
```

must remain intact.

---

# 102. Documentation Gates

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

# 103. Independent Re-Review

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

Round 6 is complete only if:

```text
[ ] H1 fully addressed
[ ] H2 fully addressed
[ ] H3 fully addressed
[ ] M1 fully addressed
[ ] M2 fully addressed
[ ] M3 fully addressed
[ ] M4 fully addressed
[ ] original repo never mounted
[ ] sanitized projection exact
[ ] source identity equals projection set
[ ] cidfile/name/label ownership exact
[ ] abnormal cleanup targets exact owned CID only
[ ] dedicated network exact
[ ] network transition handshake exact
[ ] zero attached networks proven before server/browser
[ ] runtime reconnect forbidden
[ ] result.json schema exact
[ ] result.sha256 exact
[ ] payload exact-set verification
[ ] exact current Task4 wrapper shapes recorded
[ ] encodedBytes source exact
[ ] trusted-device wrapper exact
[ ] finalizer transfer exact
[ ] late-result cleanup exact
[ ] quiescence barrier exact
[ ] successful page close requires quiescence
[ ] missing bootstrap mappings exact
[ ] container identity mapping exact
[ ] external-request mapping exact
[ ] network/projection/CID/transfer/quiescence mappings exact
[ ] previous non-superseded decisions preserved
[ ] review remains uncertified
[ ] gate remains CLOSED
[ ] no source/test/script/binary/manifest/lockfile/gitignore/CI changes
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
High: 3
Medium: 4
Low: 0
```

## Internet / Primary-Source Verification

Report what was verified from Docker/Playwright/MDN primary documentation.

## H1 — Sanitized Source Projection

Report allowlist, exclusions, projection manifest, host path validation,
container verification and source-identity equality.

## H2 — Container Ownership / Cleanup

Report run ID, `--cidfile`, name/labels, ownership proof and abnormal cleanup.

## H3 — Runtime Network Isolation

Report dedicated network, preparation phase, disconnect handshake, zero-network
inspect proof and runtime phase.

## M1 — Transfer Result Schema

Report exact update/inspect result schema, canonical serialization,
`result.sha256`, payload exact-set/hash verification and destination mapping.

## M2 — Task 4 Mapping Wrappers

Report exact source-derived image/font/device wrapper fields, encoded-byte
accounting and finalizer transfer.

## M3 — Late Settlement / Quiescence

Report async tracker, late bitmap disposal, finalizer acknowledgements,
quiescence barrier and page-close precedence.

## M4 — Failure Taxonomy

Report missing bootstrap, container identity, interception, network,
projection/CID/transfer and quiescence mappings.

## Prior-Round Regression Check

## Cross-Document / Task Ownership

## Code / Dependencies

State exactly:

```text
No production code, tests, fixtures, scripts, resource binaries, golden
binaries, profile/resource/golden/fixture manifests, .gitignore, package
manifests, lockfiles, CI workflows, database or migrations were changed.
```

## Gates

## Implementation Gate

State exactly:

```text
CLOSED — independent documentation review must be re-run.
```

## Known Issues

For successful Round 6 application:

```text
No known Round 6 remediation omission; independent review has not yet
re-certified the documents.
```

## Final Decision

Use exactly:

**Phase 5 documentation remediation Round 6 applied. Re-run the independent documentation review. Do not begin implementation.**
