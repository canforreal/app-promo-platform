# Codex Task — Phase 4 / Task 4
## Browser Resource Provider & Media Lifecycle

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE

Canonical Phase 4:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS
```

Canonical architecture:

```text
docs/architecture/LIVE_PREVIEW.md
```

Independent documentation gate:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

Current Phase 4 package:

```text
packages/browser-live-preview/
```

Task 4 owns ONLY:

```text
Browser Resource Provider & Media Lifecycle
```

Do NOT begin Task 5.

---

# Verified Baseline

Current regression baseline:

```text
Browser Live Preview:
4 test files
30 tests passed

Scene Renderer:
21 test files
344 tests passed

Template Engine:
32 test files
419 tests passed

Template Schema:
22 test files
470 tests passed

Repository:
96 test files
1358 tests passed
```

Frozen public renderer contracts:

```text
SceneRendererResourceProviderV1
SceneRendererProviderResultV1
PreparedImageV1
PreparedVideoFrameRequestV1
PreparedVideoFrameV1
PreparedFontV1
PreparedDeviceAssetV1
renderSceneGraphToCanvasV1(...)
```

Use the exact current field names/signatures from source.

Do NOT reconstruct them from this task file.

---

# Canonical Preview Security Limits

```text
1 MiB = 1,048,576 bytes

Image:
MAX_PREVIEW_IMAGE_BYTES_V1      = 25 MiB
MAX_PREVIEW_IMAGE_DIMENSION_V1  = 8192 px per axis
MAX_PREVIEW_IMAGE_PIXELS_V1     = 40_000_000 pixels

Video:
MAX_PREVIEW_VIDEO_BYTES_V1        = 256 MiB
MAX_PREVIEW_VIDEO_WIDTH_V1        = 3840 px
MAX_PREVIEW_VIDEO_HEIGHT_V1       = 2160 px
MAX_PREVIEW_VIDEO_PIXELS_V1       = 8_294_400 pixels
MAX_PREVIEW_VIDEO_DURATION_MS_V1  = 300_000 ms
MAX_PREVIEW_VIDEO_FPS_V1          = 60 fps when reliable metadata exists

Font:
MAX_PREVIEW_FONT_BYTES_V1 = 10 MiB

Current local Blob/File mappings:
MAX_PREVIEW_LOCAL_SOURCE_BYTES_PER_SESSION_V1 = 512 MiB
```

Do NOT alter these values in Task 4.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`
8. `docs/architecture/LIVE_PREVIEW.md`
9. `docs/architecture/SCENE_RENDERER.md`
10. `docs/architecture/PROVIDERS.md`
11. `docs/security/SECURITY.md`
12. `packages/scene-renderer/src/public-contracts.ts`
13. public Scene Renderer package exports
14. Task 2 provider/prepared-resource implementation and tests in Scene Renderer
15. Task 9 renderer resource-preparation integration tests
16. current `packages/browser-live-preview/` source/tests/exports
17. Phase 4 Task 4 section in the Phase 4 plan

Do not load Task 5+ implementation areas except to verify a boundary.

---

# 0. Mandatory Preflight

BEFORE writing code, independently verify:

```text
A. Task 4 owns browser resource provider/media lifecycle only.
B. Task 5 owns compile/resolve/render controller and generation orchestration.
C. Task 6 owns playback scheduler.
D. Task 7 owns quality/capability/viewport policy.
E. Task 8 owns minimal web integration.
```

Also verify exact canonical source policy for:

```text
supported image MIME/types
supported video MIME/types
supported font formats/source policy
Device resource identity
ordinary video requestedPlaybackMs/loop/muted ownership
PreparedVideoFrameV1.resolvedPlaybackMs semantics
provider failure reason mapping
```

The B1–B3 documentation amendment makes these decisions exact. Verify the canonical baseline below
against `LIVE_PREVIEW.md`, `SCENE_RENDERER.md`, `SECURITY.md`, and the frozen TypeScript contracts.
If a NEW contradiction or implementation-significant omission remains:

```text
STOP.
Do not invent a MIME allowlist, playback formula or provider contract.
Report a Documentation Blocker.
```

---

## 0.1 Canonical B1 Media and Font Allowlist

Browser Live Preview accepts only:

```text
Images: image/png, image/jpeg, image/webp
Video containers: video/mp4, video/webm
Custom fonts: woff2/font/woff2, woff/font/woff, ttf/font/ttf, otf/font/otf
```

Decode capability is additionally required but never expands the allowlist. The preview core does
not guess aliases; a trusted application layer may normalize one before mapping creation. SVG is
unsupported. Font sources are limited to approved application/catalog fonts, bundled trusted fonts,
and explicitly authorized local `Blob`/`File` custom fonts. Arbitrary URL/path/data/blob-string
sources are forbidden.

## 0.2 Canonical B2 Video Source-Time Formula

For finite `requestedPlaybackMs >= 0` and finite `durationMs > 0`:

```text
loop === false:
  resolvedPlaybackMs = min(requestedPlaybackMs, durationMs)

loop === true:
  resolvedPlaybackMs = requestedPlaybackMs % durationMs
```

Fractional milliseconds are preserved. Non-loop endpoint is exact `durationMs`; loop endpoint and
exact positive multiples wrap to `0`. Invalid duration returns provider reason `unavailable`. Seek
and snapshot use this value, and `PreparedVideoFrameV1.resolvedPlaybackMs` equals the exact source
time represented by the drawable. No epsilon or prior-frame substitution is allowed.

## 0.3 Canonical B3 Browser Provider Reasons

Use only the frozen reasons and this classification:

```text
unavailable:
  missing/removed mapping, disposed session, object-URL creation failure,
  image/video/font browser hard failure, invalid video duration, missing Device asset

not_ready:
  authorized application-owned external handle explicitly not ready, or a reusable
  entry in an external canonical loading lifecycle that cannot yet be borrowed

type_mismatch:
  requested kind mismatch, non-allowlisted MIME/format for that kind,
  decoded metadata contradicting declared kind/format

unsafe_resource:
  byte/dimension/pixel/duration/FPS/aggregate limit violation, unsafe origin/CORS,
  active content, arbitrary URL/path/data source, or another security-policy violation
```

Provider-owned asynchronous work is awaited and does not itself yield `not_ready`. Classification
precedence is cancellation; disposed/missing; kind/MIME/format; security/limit; external not-ready;
browser hard failure. Cancellation retains frozen renderer precedence. Revoke failure is cleanup-
owned, sanitized, exactly-once, and never retroactively becomes a provider result.

---

# 1. Goal

Implement a concrete browser-owned adapter for:

```text
SceneRendererResourceProviderV1
```

without changing the frozen Scene Renderer contract.

Task 4 must establish:

```text
authorized browser resource mapping
per-resource admission validation
browser image readiness
stable video-frame snapshots
font readiness
trusted Device asset preparation
session-scoped reusable resource cache
generation-scoped render resource scopes
borrow tracking
retirement
object URL lifecycle
replacement/removal
session disposal
cancellation-safe cleanup
safe provider result mapping
```

No compile/resolve/render controller.

---

# 2. No New Renderer API

Task 4 MUST NOT add or modify:

```text
SceneRendererResourceProviderV1
SceneRendererProviderResultV1
Prepared* contracts
renderSceneGraphToCanvasV1
SceneRenderer error codes
```

The browser package ADAPTS to these contracts.

---

# 3. No Renderer Resource Release Callback

The frozen renderer provider has only the canonical `prepare*` methods.

Do NOT invent:

```text
releasePreparedResource
releaseImage
releaseVideoFrame
releaseFont
releaseDevice
```

The Browser Preview host owns lifecycle outside the renderer contract.

---

# 4. Renderer Borrow Boundary

Canonical:

```text
browser provider returns prepared handle
→ Scene Renderer borrows it for that renderSceneGraphToCanvasV1 Promise
→ renderer Promise settles
→ borrow ends
```

Task 4 must provide a generation/render-scope primitive that Task 5 can settle AFTER the renderer Promise settles.

Task 4 itself does not call the renderer.

---

# 5. Package Placement

Extend:

```text
packages/browser-live-preview/
```

Do not create a second media/provider package.

---

# 6. Dependencies

Task 4 may depend on:

```text
@app-promo/scene-renderer
browser platform APIs/types
```

Do NOT add an external media/codec/image/font dependency.

Do NOT import:

```text
react
react-dom
next
database
storage
queue
billing
worker
FFmpeg
Headless Chromium
```

Expected:

```text
new external dependencies: none
```

---

# 7. Authorized Mapping Registry

Create a session-scoped registry for authorized Browser Preview resources.

The registry maps managed identities from the frozen Scene Graph/provider requests to explicitly authorized browser resource entries.

No arbitrary URL string lookup.

No direct Scene Graph URL resolution.

---

# 8. Supported Mapping Categories

Use the exact canonical identities/types from current contracts.

At minimum the registry must support the resources required by:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

Conceptually:

```text
image source mapping
video source mapping
font dependency mapping
Device dependency mapping
```

Do not flatten all resources into an unsafe untyped dictionary.

---

# 9. Local Source Inputs

Where `LIVE_PREVIEW.md` permits unsaved local media, accept application/user-authorized:

```text
Blob
File
```

or the exact browser-safe source abstraction documented canonically.

Do NOT accept an arbitrary path string.

Do NOT call `fetch` on a user-supplied string.

---

# 10. Persisted / Private Media Boundary

For already-authorized private/persisted media, Task 4 may accept an APPLICATION-PROVIDED authorized source handle or Blob-equivalent mapping.

Task 4 core MUST NOT:

```text
fetch arbitrary HTTP/HTTPS URL
resolve signed URL by itself
open file path
read storage service
```

Network/storage authorization remains outside Browser Preview core.

---

# 11. Raw URL Policy

Do NOT use arbitrary user-provided:

```text
http:
https:
file:
data:
blob:
```

strings as resource mappings.

Preview-owned `blob:` URLs may be created internally from already-authorized Blob/File sources.

Their values remain private implementation details.

---

# 12. Mapping Admission Is Atomic

When adding/replacing a local Blob/File mapping:

```text
validate its encoded size
compute prospective aggregate current-mapping bytes
reject if limit would be exceeded
only then make it the current mapping
```

Do not partially replace a valid mapping if admission of the new mapping fails.

---

# 13. Aggregate Local Source Limit

For currently mapped local Blob/File sources:

```text
sum(encoded bytes) <= 512 MiB
```

Count each CURRENT mapping once.

Replacing/removing a mapping removes the retired entry from the logical current-mapping total immediately after successful replacement/removal.

Physical resource cleanup may be delayed by active borrows.

---

# 14. Reusable Session Cache

Implement a bounded session-owned cache ONLY for reusable current resources that benefit from stable reuse, such as canonical:

```text
decoded static image
ready font
trusted Device asset
video metadata/media element if explicitly canonical and safely owned
```

Do NOT add a cache of video frames by playback time.

Do NOT add global/cross-session cache.

---

# 15. Cache Bound

The cache is bounded by:

```text
current authorized mapping set
```

plus resources retired but still borrowed.

There is no unbounded LRU/history.

A removed/replaced resource becomes RETIRED and is destroyed as soon as its borrow count reaches zero.

---

# 16. Resource Entry State

Reusable cached resource entries must implement logically equivalent state:

```text
current / retired
activeBorrowCount
owned cleanup/finalizer
prepared reusable handle
source/object URL ownership as applicable
```

Exact data structures are internal.

---

# 17. Generation-Scoped Render Resource Scope

Implement an internal or minimally exported primitive that Task 5 can use per render generation.

Conceptually:

```text
createRenderResourceScope(...)
→ {
     resourceProvider: SceneRendererResourceProviderV1
     settle(): void | Promise<void> as canonically needed
   }
```

Exact naming follows repository style.

The critical contract:

```text
Task 5 creates one scope for one renderer Promise
Task 5 passes scope.resourceProvider to renderer
Task 5 awaits renderer Promise
Task 5 settles the scope exactly once
```

Task 4 does not know Scene Graph generations beyond its supplied scope identity.

---

# 18. Scope Borrow Registration

Whenever a provider call returns a reusable session resource to the renderer:

```text
increment that entry's borrow count
register one matching decrement in the current render scope
```

If the same resource is returned for multiple node occurrences:

each borrow is balanced.

No negative counts.

---

# 19. Scope Transient Registration

Whenever a provider call creates a transient resource, register its cleanup in the render scope immediately after successful creation.

Examples:

```text
stable video frame snapshot
future one-render temporary drawable
```

---

# 20. Scope Settlement

When the renderer Promise settles, Task 5 will call the Task 4 scope settlement primitive.

Settlement must:

```text
release every render-scoped transient exactly once
decrement every registered reusable-resource borrow exactly once
finalize any now-unborrowed retired resources
```

Prefer idempotent safe cleanup.

---

# 21. Scope Settlement Order

Use a deterministic cleanup order.

Prefer reverse registration order if no existing canonical order is specified.

If `LIVE_PREVIEW.md` already defines another order:

use it.

If cleanup order is externally observable and undocumented:

STOP and report blocker.

---

# 22. Resource Replacement

Successful replacement:

```text
new entry becomes current
old entry becomes retired
logical aggregate total switches to new source
```

Old physical resource remains alive while:

```text
activeBorrowCount > 0
```

When count reaches zero:

```text
finalize old resource
revoke owned object URL exactly once
```

---

# 23. Resource Removal

Removal:

```text
delete current mapping
mark old entry retired
reduce logical current-mapping aggregate
finalize only when unborrowed
```

A later provider request for removed identity fails canonically.

---

# 24. Session Disposal

Implement session/registry disposal.

Disposal is idempotent.

It must:

```text
prevent new mapping/preparation work
mark all reusable entries retired
retire current object URLs
finalize every unborrowed resource
allow already-borrowed resources to survive until their render scopes settle
finalize them immediately after final borrow reaches zero
```

Do not force-destroy resources still borrowed by an in-flight renderer Promise.

---

# 25. No Controller Disposal Yet

Task 4 implements RESOURCE SESSION disposal, not the final Browser Preview controller disposal.

Task 5/6 later orchestrate it.

Do not add playback/controller state.

---

# 26. Object URL Ownership

For local Blob/File image/video sources, Browser Preview owns object URLs it creates.

Create lazily when resource preparation actually needs them unless current architecture specifies eager creation.

No object URL should be exposed through public diagnostics.

---

# 27. Object URL Revoke

Each owned object URL:

```text
revoke exactly once
```

only after its resource entry is retired AND active borrow count is zero.

Do not revoke merely because:

```text
generation superseded
AbortSignal aborted
mapping replaced
session dispose requested
```

if an active borrow still exists.

---

# 28. Object URL Failure Safety

If:

```text
URL.createObjectURL
URL.revokeObjectURL
```

throws in hostile tests:

sanitize the error.

Creation failure maps to canonical provider/browser-resource failure.

Revocation failure must not expose raw exception and must not cause double revoke loops.

---

# 29. No Blob URL Logging

Production source must not log or expose generated object URLs.

---

# IMAGE PREPARATION

# 30. Image Admission

Before decode/load success:

```text
encoded bytes <= 25 MiB
```

After metadata/readiness is available:

```text
intrinsicWidth  <= 8192
intrinsicHeight <= 8192
intrinsicWidth * intrinsicHeight <= 40_000_000
```

All values must be finite positive safe integers where the browser exposes integer dimensions.

---

# 31. Image Decode Primitive

Use a browser-safe image loading primitive supported by the canonical browser matrix.

Do NOT introduce an external decoder.

Do NOT make optional `createImageBitmap` a hard requirement unless `LIVE_PREVIEW.md` says so.

---

# 32. Image Readiness

Provider success requires:

```text
authorized current source
encoded-size admission passed
load/decode completed
intrinsic dimensions known
dimension/pixel limits passed
originClean requirement satisfied by source policy
stable reusable drawable available
```

Then return exact:

```text
PreparedImageV1
```

using frozen field names.

---

# 33. Image Origin Clean

For preview-owned local Blob/File object URLs, source policy should remain same-origin/origin-clean.

For application-authorized private source handles, Task 4 must not bypass CORS/CSP.

If origin-clean cannot be guaranteed:

return canonical unsafe/unavailable provider failure.

---

# 34. Image Cache

Decoded static image may be reused across provider calls for the same CURRENT mapping.

Renderer still invokes provider per node occurrence.

Provider-side cache is allowed.

Each returned occurrence creates a borrow registration in the render scope.

---

# VIDEO PREPARATION

# 35. Video Admission — Bytes

Before metadata decode:

```text
encoded bytes <= 256 MiB
```

---

# 36. Video Admission — Metadata

Before frame snapshot creation:

```text
width <= 3840
height <= 2160
width * height <= 8_294_400
durationMs <= 300_000
```

Use finite positive canonical values.

---

# 37. Video FPS

If RELIABLE FPS metadata exists:

```text
fps <= 60
```

required.

If reliable FPS metadata is unavailable:

```text
do not reject solely for missing FPS
```

Do NOT estimate FPS from wall-clock playback.

---

# 38. Video Request Semantics

Consume the exact frozen request:

```text
requestedPlaybackMs
loop
muted
```

Do NOT recompute Engine logical time.

---

# 39. Provider Source-Time Ownership

Read the exact Scene Renderer provider contract for loop/duration normalization.

Task 4 must implement the canonical provider-owned mapping from:

```text
requestedPlaybackMs
loop
media duration
```

to:

```text
resolvedPlaybackMs
```

using the EXACT formula documented by `SCENE_RENDERER.md` / current contracts.

The required formula is the exact loop/non-loop formula in Mandatory Preflight Section 0.2. Do NOT
guess, round, add epsilon, or recompute Engine time.

---

# 40. No Engine-Time Modulo

Any loop normalization performed by Task 4 is MEDIA SOURCE-TIME normalization owned by the provider contract.

It is NOT Scene Engine timeline recomputation.

---

# 41. Video Element Reuse

A session may reuse a browser media element/decoded metadata for the CURRENT video mapping if safe.

Do NOT return the mutable video element itself as the prepared video frame when later seeks can mutate what renderer sees.

---

# 42. Stable Video Frame Snapshot

Mandatory:

```text
seek/decode exact resolved source time
→ wait for requested frame readiness
→ copy frame into stable snapshot drawable
→ return snapshot as PreparedVideoFrameV1 drawable
```

The snapshot must remain visually stable even if the underlying video element later seeks.

---

# 43. Baseline Snapshot Primitive

Prefer a detached ordinary Canvas snapshot using the Task 3 Canvas environment/foundation unless current docs define another baseline.

Conceptually:

```text
snapshotCanvas.width = videoWidth
snapshotCanvas.height = videoHeight
snapshotCtx.drawImage(video, 0, 0, videoWidth, videoHeight)
```

No DPR scaling.

No preview-quality downscale.

If snapshot draw throws:

fail safely.

---

# 44. No Video Frame Cache by Time

Do NOT retain:

```text
Map<requestedPlaybackMs, frame>
```

or frame history.

Each provider request creates at most the transient stable frame needed for the current renderer scope.

---

# 45. Snapshot Registration

Immediately after stable frame creation:

```text
register snapshot as render-scope transient
```

before returning provider success.

---

# 46. Video Cancellation

Honor the provider `AbortSignal` according to frozen provider semantics.

Cancellation during:

```text
metadata wait
seek
frame readiness
snapshot preparation
```

must stop further work where safely possible.

Remove temporary event listeners.

---

# FONT PREPARATION

# 47. Font Admission

Before browser font registration:

```text
encoded bytes <= 10 MiB
```

Use exactly `woff2/font/woff2`, `woff/font/woff`, `ttf/font/ttf`, and `otf/font/otf` with the source
categories in Mandatory Preflight Section 0.1.

Do NOT expand font allowlist.

---

# 48. Font Browser Primitive

Use standard browser font loading/registration compatible with current support policy.

Do NOT add external font library.

---

# 49. Font Readiness

Success requires:

```text
authorized source
size accepted
approved format/source
font registration/load succeeds
requested cssFamily ready
```

Return exact:

```text
PreparedFontV1
```

with:

```text
ready = true
```

---

# 50. No Silent System Fallback

If requested approved font cannot be prepared:

return canonical font failure.

Do NOT silently return a different system font family.

---

# DEVICE PREPARATION

# 51. Trusted Device Mapping

Device assets are trusted/managed application resources.

Do NOT treat arbitrary user Blob/File as Device frame resource unless canonical docs explicitly allow it.

---

# 52. Device Contract

Produce exact:

```text
PreparedDeviceAssetV1
```

using canonical frame drawable and screen geometry ratios.

Do not invent geometry.

---

# PROVIDER RESULT / FAILURE SAFETY

# 53. Exact Provider Result Shape

Every `prepare*` method returns the exact frozen:

```text
SceneRendererProviderResultV1<T>
```

shape.

Do NOT throw for ordinary resource failures.

---

# 54. Failure Reason Compatibility

Use only provider failure reasons already accepted by Scene Renderer.

Do NOT invent new Scene Renderer-facing reasons for Browser Preview-specific policy failures.

Apply the exact matrix and precedence in Mandatory Preflight Section 0.3. If a NEW failure class is
not covered without ambiguity, stop and report a Documentation Blocker.

---

# 55. Raw Error Redaction

Never expose raw:

```text
DOMException
stack
cause
Blob
File
blob URL
private URL
HTMLImageElement
HTMLVideoElement
FontFace
Canvas
prepared resource
authorization metadata
```

through provider result.

---

# 56. Hostile Getter / Proxy Safety

Safely handle getter/proxy throws around resource metadata and browser handles.

No raw exception.

---

# 57. Session Disposed Behavior

After resource session disposal:

```text
new prepare* calls fail deterministically
new mapping changes fail deterministically
```

No resource resurrection.

---

# 58. No Direct Network IO

Production Task 4 source MUST NOT use:

```text
fetch
XMLHttpRequest
WebSocket
```

No storage SDK.

No filesystem.

---

# 59. No HTML / Active SVG Execution

Do not interpret resource bytes as active content.

Use existing canonical media allowlist.

If SVG is not explicitly supported:

reject it.

---

# 60. No Quality / Controller / Scheduler

Task 4 MUST NOT implement:

```text
Auto/Low/Medium/High behavior
generation counter
single-flight renderer scheduling
pending intent
play/pause/seek/replay
RAF
visibility
reduced motion
```

---

# 61. No React

No React/Next imports or components.

---

# TESTS — LIMITS / REGISTRY

# 62. Image Byte Limit

Test:

```text
25 MiB accepted
25 MiB + 1 rejected
```

without decode on rejection.

---

# 63. Image Dimensions / Pixels

Test exact boundaries with synthetic metadata, without giant buffers.

---

# 64. Video Byte Limit

Test:

```text
256 MiB accepted
256 MiB + 1 rejected
```

before metadata work.

---

# 65. Video Resolution / Pixels / Duration / FPS

Test exact accepted/rejected boundaries including missing FPS accepted when all else is valid.

---

# 66. Font Limit

Test:

```text
10 MiB accepted
10 MiB + 1 rejected
```

before registration.

---

# 67. Aggregate Local Mapping Limit

Test:

```text
exactly 512 MiB accepted
+1 byte rejected
```

with atomic registry behavior.

---

# 68. Replacement / Removal Aggregate

Failed replacement keeps old mapping current.

Successful replacement retires old mapping.

Removal frees logical admission bytes immediately.

---

# TESTS — BORROW / RETIREMENT

# 69. Reusable Borrow

One provider return increments one borrow; scope settle decrements it.

---

# 70. Duplicate Occurrence

Same reusable resource returned twice in one scope creates two balanced borrows.

---

# 71. Replacement While Borrowed

Old entry retires but is not finalized until last old borrow settles.

New requests use new entry.

---

# 72. Session Dispose While Borrowed

Unborrowed resources finalize immediately; borrowed resources finalize after scope settlement.

No new work accepted.

---

# 73. Scope Idempotence

Double settlement does not underflow or double-finalize.

---

# TESTS — OBJECT URL

# 74. Creation / Reuse

Object URL creation follows canonical lazy/eager policy and does not duplicate unnecessarily.

---

# 75. Revoke Exact Once

Retired unborrowed URL revoked once.

---

# 76. No Early Revoke

Replacement/removal/dispose during active borrow does not revoke until settlement.

---

# 77. URL Failure Safety

Create/revoke failures sanitized; cleanup continues safely.

---

# TESTS — IMAGE / VIDEO / FONT / DEVICE

# 78. Image Success / Failure

Exact PreparedImage contract on success; safe failure on decode/origin issue.

---

# 79. Video Playback Normalization

Test exact canonical formula for loop/no-loop and duration boundaries.

---

# 80. resolvedPlaybackMs

Result matches actual snapshotted source time exactly.

---

# 81. Stable Video Snapshot

Frame A remains stable after underlying media element seeks to Frame B.

---

# 82. Video Abort / Listener Cleanup

Abort removes temporary listeners and returns canonical cancellation/provider behavior.

---

# 83. Font Success / Failure

Exact PreparedFont success with `ready=true`; no silent fallback.

---

# 84. Device Success / Missing

Exact PreparedDevice contract from trusted mapping; missing mapping fails canonically.

---

# TESTS — SAFETY / BOUNDARY

# 85. Provider Ordinary Failures Do Not Throw

Representative failures return canonical provider result.

---

# 86. Hostile Mapping / Browser Primitive

Getter/proxy/browser API throws are sanitized.

---

# 87. Redaction

No sensitive locator/object/error data escapes.

---

# 88. No IO / UA Sniffing

Production source contains no network/filesystem IO and no browser-name/version branching.

---

# 89. Public Boundary

Only intended Task 4 session/scope/mapping contracts exported.

No controller/scheduler/React symbols.

---

# QUALITY GATES

# 90. Package-Local

Run Browser Live Preview:

```text
lint
typecheck
test
build
```

---

# 91. Repository-Wide

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 92. Security / Boundary

Run repository-standard:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

---

# 93. Regression Gates

Keep green:

```text
Task 3 Browser Live Preview tests
Scene Renderer tests
Scene Renderer read-only visual gate
Template Engine tests
Template Schema tests
```

---

# 94. Dependencies

Expected:

```text
new external dependencies: none
```

---

# 95. CURRENT_STATE

After all gates pass, update:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete

Next:
Task 5 — Compile / Resolve / Render Preview Controller
```

---

# 96. Phase 4 Plan

Mark Task 4 Complete only after all gates pass.

Task 5 remains Not Started.

---

# 97. LIVE_PREVIEW.md

Do NOT alter canonical semantics to fit implementation.

If implementation reveals ambiguity:

```text
STOP.
Report blocker.
```

---

# 98. Scope Check

Confirm Task 4 did NOT implement:

```text
compile/resolve/render controller
generation scheduling
single-flight controller
playback scheduler
quality cadence
visibility/reduced-motion
React/Next
Template Studio
export
Headless Chromium
FFmpeg
queue/worker
billing
audio
```

---

# Completion Gate

Task 4 is complete only if:

```text
[ ] preflight passed
[ ] MIME/font/video/provider semantics confirmed
[ ] authorized registry implemented
[ ] arbitrary URL fetching impossible
[ ] aggregate local admission exact
[ ] atomic replacement exact
[ ] resource session disposal exact
[ ] render resource scope implemented
[ ] renderer Promise borrow model supported
[ ] transient registration exact
[ ] reusable borrow count exact
[ ] retirement exact
[ ] object URL lifecycle exact
[ ] image limits/readiness/origin-clean exact
[ ] video limits/FPS exact
[ ] requestedPlaybackMs/loop/muted consumed exactly
[ ] provider source-time normalization exact
[ ] resolvedPlaybackMs exact
[ ] stable video snapshot exact
[ ] no frame-history cache
[ ] font limit/readiness exact
[ ] no system fallback
[ ] Device trusted mapping exact
[ ] provider result/failure shape exact
[ ] hostile errors sanitized
[ ] cancellation honored
[ ] no direct IO
[ ] no active-content execution
[ ] no Task 5+ implementation
[ ] no React/Next
[ ] no external dependency added
[ ] Browser Live Preview tests pass
[ ] Scene Renderer tests pass
[ ] Scene Renderer visual gate passes
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] format/lint/typecheck/test/build pass
[ ] secret scan passes
[ ] dependency audit passes
[ ] import/public-export boundaries pass
[ ] CURRENT_STATE updated
[ ] Phase 4 plan Task 4 complete
[ ] Task 5 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important source/test/package/docs files created or changed.

## Preflight

Confirm Task 4 ownership plus MIME/font/video-playback/provider contracts were canonical.

## Authorized Resource Registry

Report mapping categories, local/private source boundary, aggregate admission and replacement/removal semantics.

## Resource Scope / Borrow Lifecycle

Report renderer Promise borrow boundary, render scope, transient cleanup, reusable borrow counts, retirement and session disposal.

## Object URL Lifecycle

Report creation, ownership, exact revoke conditions and hostile-failure handling.

## Image Preparation

Report byte/dimension/pixel limits, readiness, origin-clean and caching.

## Video Preparation

Report byte/resolution/pixel/duration/FPS limits, exact source-time normalization, `resolvedPlaybackMs`, stable snapshot and listener/cancellation cleanup.

## Font Preparation

Report byte limit, approved format policy, readiness, no fallback and cleanup.

## Device Preparation

Report trusted mapping and canonical geometry preservation.

## Security / Diagnostics

Report arbitrary-fetch prohibition, active-content policy, redaction and hostile-boundary safety.

## Public Package Boundary

List intended Task 4 exports and confirm cache/browser internals and Task 5+ APIs remain absent.

## Tests

Report Browser Live Preview test files/count, Browser Live Preview test count, Scene Renderer tests, Template Engine tests, Template Schema tests and repository total.

## Quality / Security Gates

Report format, lint, typecheck, tests, build, Scene Renderer visual gate, secret scan, dependency audit, package/import boundary and public-export boundary.

## Dependencies

Report:

```text
new external dependencies: none
```

and manifest/lockfile status.

## Scope Check

Confirm controller, scheduler, quality, React integration and Task 5+ functionality were not implemented.

## Documentation

Confirm Phase 4 plan Task 4 status, CURRENT_STATE next task and unchanged LIVE_PREVIEW semantics.

## Known Issues

For successful Task 4:

```text
None within Task 4 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 4 complete. Task 5 may begin.**

or:

**Phase 4 Task 4 incomplete. Do not begin Task 5.**

Do not begin Task 5 automatically.
