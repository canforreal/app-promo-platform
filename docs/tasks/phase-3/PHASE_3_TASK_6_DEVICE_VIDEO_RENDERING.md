# Codex Task — Phase 3 / Task 6
## Device & Video Rendering

Phase 3 Task 5 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
15 test files
191 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1175 tests passed

Typecheck:
17/17 workspaces

Build:
17/17 workspaces
```

Completed:

```text
Task 1 — Package, Public Renderer Contracts & Canvas Foundation
Task 2 — Resource Provider & Prepared Resource Contracts
Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline
Task 4 — Text Layout & Text Rendering
Task 5 — Image, Shape & Card Rendering
```

Implement only:

**Phase 3 — Task 6: Device & Video Rendering**

Do NOT begin Task 7.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/SCENE_ENGINE.md`
6. `docs/architecture/SCENE_RENDERER.md`
7. `docs/plans/PHASE_3_SCENE_RENDERER.md`
8. current `ResolvedVideoNodeV1`
9. current `ResolvedDeviceNodeV1`
10. current `ResolvedDeviceScreenPlaybackV1`
11. current `ResolvedMediaSourceV1`
12. current `PreparedVideoFrameRequestV1`
13. current `PreparedVideoFrameV1`
14. current `PreparedImageV1`
15. current `PreparedDeviceAssetV1`
16. current `PreparedDeviceScreenGeometryV1`
17. Task 3 common-node/scratch pipeline
18. Task 3 clipping helpers
19. Task 5 fit/crop helper implementation if reusable
20. current Scene Renderer tests

Do not load unrelated application/business/infrastructure code.

---

# 0. Mandatory Preflight

BEFORE modifying code, verify CURRENT canonical Task 6 semantics and actual public contracts.

Confirm Task 6 owns:

```text
ordinary video node drawing
video fit math
video prepared-frame consumption

Device local screen-rect conversion
Device screen clip
Device image-screen drawing
Device video-screen drawing
Device frame overlay
Device screen fit behavior
```

Confirm Task 6 does NOT own:

```text
prepareVideoFrame provider invocation
prepareImage provider invocation
prepareDevice provider invocation
requestedPlaybackMs calculation
Device screen playback calculation
loop calculation
muted calculation
source-duration modulo
resource caching
effect rendering
transition compositor
surface acquisition/release
final target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Also verify exact canonical answers for:

- ordinary video `fill` / `contain` / `cover`
- whether video always clips to its local rectangle
- PreparedVideoFrameV1 drawable field and intrinsic dimensions
- Device geometry ratio conversion
- Device rounded screen clip
- Device image/video screen prepared-resource inputs
- Device screen `fill` / `contain` / `cover`
- Device frame `drawImage` destination
- Device screen/frame draw order
- Device frame opacity/filter ownership
- any Device frame transparency/origin-clean invariant
- exact field naming between Scene Graph playback and PreparedVideoFrameRequestV1

If ANY implementation-significant rule is missing, contradictory, or actual type names do not match canonical docs:

```text
STOP.
Do not modify code.
Report exact blocker.
```

Do not invent Device/video semantics.

---

# 1. Goal

Implement deterministic scratch-stage drawing callbacks for:

```text
ResolvedVideoNodeV1
ResolvedDeviceNodeV1
```

using already-prepared resources.

Task 6 MUST NOT call resource providers.

Conceptual flow:

```text
ResolvedVideoNodeV1
+ PreparedVideoFrameV1
→ draw video frame into node-local rect

ResolvedDeviceNodeV1
+ PreparedDeviceAssetV1
+ prepared screen visual
→ clip screen
→ draw screen content
→ draw frame overlay
```

All drawing occurs inside Task 3 scratch callback.

---

# 2. Task 3 Common-State Boundary

Task 3 already owns:

```text
worldTransform
scratch alpha = 1
scratch common filter = none
scratch clear
scratch→scene composite
node.opacity
node.blur
layer order
```

Task 6 MUST NOT reapply:

```text
node.worldTransform
node.opacity
node.blur
```

---

# 3. Synchronous Rendering

Task 6 renderers are synchronous once prepared resources are supplied.

No:

```text
Promise
await
AbortSignal orchestration
provider calls
```

inside node draw callbacks.

---

# ORDINARY VIDEO

# 4. Video Input

Ordinary video renderer consumes exactly:

```text
ResolvedVideoNodeV1
PreparedVideoFrameV1
scratch Canvas context
```

Use actual current type names.

Do NOT consume raw video URL/path/media object.

---

# 5. No Playback Recalculation

Task 6 MUST NOT calculate or modify:

```text
requestedPlaybackMs
startOffsetMs
sceneLocalTimeMs
activeRange
loop
muted
```

Those are already resolved upstream and/or consumed by the provider request before Task 6.

Task 6 draws the prepared frame it receives.

---

# 6. Prepared Video Frame Correspondence

Task 6 assumes the supplied:

```text
PreparedVideoFrameV1
```

corresponds to the node's already-resolved video request.

If the prepared-frame contract contains canonical request identity/time metadata that allows deterministic compatibility validation, verify it exactly.

If no such metadata exists, do NOT invent one.

Task 9 orchestration is responsible for pairing the correct prepared frame with the node.

---

# 7. Video Local Bounds

Destination layout uses node-local rectangle:

```text
[0, node.width] × [0, node.height]
```

No world coordinates.

---

# 8. Video Fit Must Reuse Image Fit Semantics

For identical source dimensions, destination dimensions and fit value:

```text
video fill
video contain
video cover
```

MUST use the same canonical geometry as Task 5 image fit.

Do not create a second divergent algorithm.

Preferred implementation:

- extract/reuse an internal pure fit helper from Task 5 if needed,
- keep it internal,
- preserve existing Task 5 behavior.

No public API addition.

---

# 9. Video fill

Canonical:

```text
destination =
0, 0, node.width, node.height
```

using the full prepared video frame.

No aspect preservation.

Use exact Canvas drawImage overload from `SCENE_RENDERER.md`.

---

# 10. Video contain

Reuse exact Task 5 contain math.

Conceptually:

```text
scale =
min(
  node.width / sourceWidth,
  node.height / sourceHeight
)

dw = sourceWidth * scale
dh = sourceHeight * scale

dx = (node.width - dw) / 2
dy = (node.height - dh) / 2
```

No CSS object-fit.

---

# 11. Video cover

Reuse exact Task 5 centered SOURCE-crop cover semantics.

Conceptually:

```text
scale =
max(
  node.width / sourceWidth,
  node.height / sourceHeight
)

cropWidth =
node.width / scale

cropHeight =
node.height / scale

sourceX =
(sourceWidth - cropWidth) / 2

sourceY =
(sourceHeight - cropHeight) / 2
```

Destination remains exactly:

```text
0, 0, node.width, node.height
```

Use canonical nine-argument `drawImage`.

No negative oversized destination rectangle.

---

# 12. Video Local Clip

Use the exact canonical video clipping rule.

If `SCENE_RENDERER.md` requires ordinary video content to be clipped to the local node rectangle:

reuse Task 3 local rectangle clip helper.

Do NOT assume a mask or borderRadius field that does not exist in `ResolvedVideoNodeV1`.

Preflight actual contract.

---

# 13. Video Prepared Resource Safety

Use validated prepared frame fields only.

If impossible malformed prepared frame state reaches Task 6:

```text
renderer_invariant_violation
```

No stale fallback.

No provider call.

---

# 14. Video Common State Separation

Ordinary video renderer MUST NOT set/reapply:

```text
node.opacity
node.blur
node.worldTransform
```

---

# DEVICE

# 15. Device Inputs

Device renderer consumes exactly:

```text
ResolvedDeviceNodeV1
PreparedDeviceAssetV1
prepared screen visual
scratch Canvas context
```

The screen visual is one of the canonical prepared visual resource types corresponding to:

```text
node.screenSource.mediaType
```

Do NOT invent a public Device-screen wrapper type unless current docs explicitly define one.

Use a narrow internal union if needed.

---

# 16. Device Screen Source Cross-Field Rule

Scene Graph 1.1 guarantees:

```text
screenSource.mediaType == "image"
→ screenPlayback == null

screenSource.mediaType == "video"
→ screenPlayback != null

screenSource.mediaType == "audio"
→ invalid
```

Task 6 may defensively assert these invariants.

Do NOT coerce an invalid combination.

Impossible mismatch:

```text
renderer_invariant_violation
```

---

# 17. No Device Playback Recalculation

For video screen, Task 6 MUST NOT recompute:

```text
requestedPlaybackMs
activeRange offset
sceneLocalTimeMs
loop
muted
modulo
```

The prepared video frame is already obtained for canonical playback state.

Task 6 only draws it.

---

# 18. Device Geometry Ratios

Use exact prepared Device geometry:

```text
xRatio
yRatio
widthRatio
heightRatio
cornerRadiusRatio
```

relative to the Device node LOCAL rectangle.

No frame intrinsic-pixel coordinate system.

---

# 19. Device Screen Rectangle Conversion

Canonical local screen rectangle:

```text
screenX =
geometry.xRatio * node.width

screenY =
geometry.yRatio * node.height

screenWidth =
geometry.widthRatio * node.width

screenHeight =
geometry.heightRatio * node.height
```

Use exact current docs.

---

# 20. Device Screen Corner Radius

Canonical:

```text
screenCornerRadiusPx =
geometry.cornerRadiusRatio
*
min(screenWidth, screenHeight)
```

No DPR scaling.

---

# 21. Device Geometry Finite Guards

Before Canvas path/draw calls require finite:

```text
screenX
screenY
screenWidth
screenHeight
screenCornerRadiusPx
```

and positive screen width/height.

Impossible malformed post-Task-2 state:

```text
renderer_invariant_violation
```

Do NOT clamp invalid ratios in Task 6.

---

# 22. Device Draw Order

Canonical Device draw order is EXACTLY:

```text
1. establish rounded screen clip
2. draw screen content inside screen rectangle using node.screenFit
3. restore screen clip state
4. draw frameDrawable over full Device local rectangle
```

Do not draw frame first.

Do not draw screen over frame.

---

# 23. Device Screen Clip

Use Task 3 rounded-rectangle clip helper.

Clip geometry:

```text
x = screenX
y = screenY
width = screenWidth
height = screenHeight
radius = screenCornerRadiusPx
```

No duplicate rounded-rect implementation.

---

# 24. Device Screen Local Fit Box

The screen-content target box is:

```text
screenX
screenY
screenWidth
screenHeight
```

Task 6 must adapt the canonical image/video fit math to an arbitrary destination box.

Do NOT temporarily alter Device node width/height semantics.

---

# 25. Device screenFit = fill

Draw full screen visual into:

```text
screenX,
screenY,
screenWidth,
screenHeight
```

No aspect preservation.

---

# 26. Device screenFit = contain

Use the SAME contain math as ordinary image/video but centered within the screen rectangle.

Conceptually:

```text
scale =
min(
  screenWidth / sourceWidth,
  screenHeight / sourceHeight
)

dw = sourceWidth * scale
dh = sourceHeight * scale

dx = screenX + (screenWidth - dw) / 2
dy = screenY + (screenHeight - dh) / 2
```

---

# 27. Device screenFit = cover

Use centered SOURCE crop against screen aspect ratio.

Conceptually:

```text
scale =
max(
  screenWidth / sourceWidth,
  screenHeight / sourceHeight
)

cropWidth =
screenWidth / scale

cropHeight =
screenHeight / scale

sourceX =
(sourceWidth - cropWidth) / 2

sourceY =
(sourceHeight - cropHeight) / 2
```

Destination:

```text
screenX,
screenY,
screenWidth,
screenHeight
```

Use nine-argument `drawImage`.

No oversized negative destination.

---

# 28. Shared Fit Helper

Prefer one internal pure fit/crop helper that supports:

```text
source intrinsic size
arbitrary target x/y/width/height
fit = fill | contain | cover
```

Then:

- Task 5 image uses target 0,0,node.width,node.height
- Task 6 video uses target 0,0,node.width,node.height
- Task 6 Device screen uses screen rect

Refactor Task 5 only if behavior remains byte/command equivalent and all regressions stay green.

Do NOT create public helper.

---

# 29. Device Image Screen

If:

```text
screenSource.mediaType == "image"
```

consume canonical prepared image resource.

Do not inspect:

```text
screenPlayback
```

except to assert it is null.

Draw using `screenFit`.

---

# 30. Device Video Screen

If:

```text
screenSource.mediaType == "video"
```

consume canonical prepared video frame.

Assert:

```text
screenPlayback != null
```

Do NOT use `screenPlayback` to calculate drawing time in Task 6.

It is already reflected in the prepared frame request/orchestration.

---

# 31. Device Audio Screen

If an impossible:

```text
mediaType == "audio"
```

reaches Task 6:

```text
renderer_invariant_violation
```

No audio rendering.

---

# 32. Device Frame Overlay

After screen state restore, draw:

```text
PreparedDeviceAssetV1.frameDrawable
```

to full local Device node rectangle:

```text
0, 0, node.width, node.height
```

Use fill/stretch semantics exactly.

No frame `contain` / `cover`.

No frame aspect-fit decision.

---

# 33. Frame Drawable Intrinsic Size

Frame intrinsic dimensions do NOT affect destination fit.

The prepared frame is authored for the normalized Device geometry and fills the full local node rectangle.

Do not center/letterbox it.

---

# 34. Frame Transparency

Renderer assumes canonical prepared frame transparency exposes the screen region visually where appropriate.

Task 6 MUST NOT:

- erase a hole in the frame,
- parse SVG markup,
- infer transparency,
- modify frame pixels.

---

# 35. Frame Origin-Clean

Task 2 prepared Device contract guarantees safe/origin-clean frame drawable.

If impossible invalid state reaches Task 6:

fail invariant safely.

No CORS/network checks.

---

# 36. Device Common State Separation

Device renderer MUST NOT apply:

```text
node.worldTransform
node.opacity
node.blur
```

Task 3 owns common state.

---

# 37. Screen Clip State Isolation

Screen clipping must be contained so the subsequent frame overlay is NOT clipped to the screen rectangle.

Required pattern conceptually:

```text
ctx.save()
clip screen
draw screen
ctx.restore()

draw frame
```

Task 3 outer scratch state still surrounds the Device callback.

---

# 38. Screen Draw Failure

If screen draw Canvas call throws unexpectedly:

return safe:

```text
renderer_invariant_violation
```

Do not proceed to frame overlay as successful rendering.

Raw exception must not escape.

---

# 39. Frame Draw Failure

If frame draw throws unexpectedly:

return safe invariant error.

No raw prepared resource details.

---

# 40. State Restore Failure

If Device internal screen-clip restore fails:

use existing safe invariant behavior.

Do not continue with frame overlay under unknown clip state.

---

# 41. No Nested Common Blur

Do NOT apply Task 3 common:

```text
node.blur
```

separately to screen and frame.

Common blur applies later to the completed Device scratch result.

---

# 42. No Nested Common Opacity

Do NOT apply Task 3 common:

```text
node.opacity
```

separately to screen/frame.

Scratch Device renders at Task 3 base alpha 1.

---

# 43. No Screen-Specific Opacity

Do not invent screen alpha field.

Use resolved node contract only.

---

# 44. No Device Audio Playback

Even video Device screens have:

```text
muted = true
```

canonically upstream.

Task 6 is visual-only and does not use Web Audio.

---

# 45. Internal Renderer APIs

Create focused internal synchronous renderers, conceptually:

```text
renderVideoNodeToScratchV1(...)
renderDeviceNodeToScratchV1(...)
```

Exact names may follow repo style.

Keep them internal.

---

# 46. No Full Node Dispatcher Yet

Do NOT implement the complete seven-node dispatch unless the Phase 3 plan explicitly assigns it later.

Task 6 adds focused video/device renderers.

---

# 47. No Resource Provider Invocation

Task 6 MUST NOT call:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

Prepared resources are supplied.

---

# 48. No Provider Error Mapping

Task 2 owns provider error mapping.

Task 6 only handles impossible internal/resource-render invariant failures.

---

# 49. No Effects

Do NOT render:

```text
ResolvedEffectNodeV1
```

Task 7 owns effects.

---

# 50. No Transitions

Do NOT implement:

```text
fade
slide
wipe
zoom
blur
push
```

Task 8 owns transitions.

---

# 51. No Surface Lifecycle

Task 6 does NOT:

```text
acquire
release
pool
```

scene/scratch surfaces.

Task 3 pipeline receives supplied surfaces.

---

# 52. No Final Render API

Do NOT implement/export:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Task 9 owns them.

---

# 53. No Final Target Commit

Task 6 draws only into Task 3 scratch callback.

No caller-target concept.

---

# 54. Error Path

If internal renderer APIs accept node path:

copy/preserve canonical graph path in errors.

Do not derive indexes from IDs.

---

# 55. Safe Errors

Do not expose:

- Canvas raw exception
- drawable object details
- media IDs unless canonical path/message allows stable identity
- URL/path/token
- provider internals

Reuse existing safe error helper.

---

# 56. Determinism

Task 6 MUST NOT use:

```text
Date.now
performance.now
Math.random
devicePixelRatio
ambient locale
DOM layout
```

---

# 57. Security

No:

```text
eval
Function
innerHTML
fetch
XMLHttpRequest
fs
node:fs
raw SVG DOM injection
```

---

# 58. Public Package Boundary

Expected new public exports:

```text
none
```

Video/Device render helpers remain internal.

Do not export fit helper.

---

# 59. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No video library.

No image library.

No Canvas library.

---

# 60. Tests — Ordinary Video Fill

Known prepared frame intrinsic dimensions.

Verify exact fill destination:

```text
0,0,node.width,node.height
```

---

# 61. Tests — Ordinary Video Contain

Cover wide and tall frame cases.

Verify exact centered geometry matches Task 5 image contain.

---

# 62. Tests — Ordinary Video Cover

Cover wide and tall source cases.

Verify:

- centered source crop,
- nine-argument drawImage,
- destination exact node box,
- no negative oversized destination.

---

# 63. Tests — Video Local Clip

If canonical ordinary video uses local rectangle clip:

verify exact Task 3 clip helper integration.

No invented rounded radius/mask.

---

# 64. Tests — No Playback Recompute

Provide a PreparedVideoFrameV1 for an arbitrary fractional resolved time.

Verify Task 6 issues drawing commands only and does NOT calculate another time.

No:

```text
startOffset
activeRange
modulo
```

logic in Task 6.

---

# 65. Tests — Video Common-State Separation

Verify video renderer does NOT apply:

```text
worldTransform
node.opacity
node.blur
```

Task 3 does.

---

# 66. Tests — Device Geometry

Use known:

```text
node.width
node.height
ratios
```

Verify exact:

```text
screenX
screenY
screenWidth
screenHeight
cornerRadiusPx
```

---

# 67. Tests — Device Screen Clip

Verify exact rounded screen clip command/path.

Frame draw occurs AFTER clip restore and therefore is not clipped.

---

# 68. Tests — Device Image Fill

Prepared image screen + `screenFit=fill`.

Verify exact screen rectangle destination.

---

# 69. Tests — Device Image Contain

Verify contain centered inside screen rectangle.

---

# 70. Tests — Device Image Cover

Verify centered source crop against screen aspect ratio and destination exact screen rect.

---

# 71. Tests — Device Video Fill

Prepared video frame screen + `screenFit=fill`.

Verify no playback math.

---

# 72. Tests — Device Video Contain

Verify fit geometry identical to prepared image semantics.

---

# 73. Tests — Device Video Cover

Verify exact source crop and screen destination.

---

# 74. Tests — Device Image Playback Invariant

Image screen:

```text
screenPlayback = null
```

accepted.

Impossible non-null image playback fails invariant if Task 6 defensively checks it.

---

# 75. Tests — Device Video Playback Invariant

Video screen:

```text
screenPlayback != null
```

accepted.

Impossible null playback fails invariant.

Do NOT validate playback formula itself in Task 6; Template Engine tests own formula.

---

# 76. Tests — Audio Screen Invalid

Internal cast malformed Device audio screen.

Expected safe:

```text
renderer_invariant_violation
```

No audio path.

---

# 77. Tests — Frame Overlay

Verify exact final Device frame command:

```text
drawImage(frameDrawable, 0, 0, node.width, node.height)
```

or exact canonical overload.

No frame fit/crop.

---

# 78. Tests — Draw Order

Command order must prove:

```text
screen clip
screen draw
clip restore
frame draw
```

No frame-before-screen.

---

# 79. Tests — Screen Failure

Screen draw throws:

- safe invariant error,
- frame not drawn as successful continuation,
- raw secret omitted.

---

# 80. Tests — Frame Failure

Frame draw throws:

- safe invariant,
- raw error omitted.

---

# 81. Tests — Clip Restore Failure

Restore failure after screen drawing:

- safe invariant,
- frame overlay not executed under unknown clip.

---

# 82. Tests — Task 3 Integration

At least one ordinary video and one Device integration through Task 3 scratch→scene pipeline.

Verify:

```text
world transform only Task 3
common opacity only scene composite
common blur only scene composite
```

---

# 83. Tests — Opacity Zero

Through Task 3:

```text
opacity = 0
```

still invokes:

- video/device scratch renderer,
- scratch→scene composite with alpha 0.

---

# 84. Tests — Common Blur Separation

Device screen/frame are composed first on scratch.

Task 3 common blur applies to COMPLETED Device node scratch result.

No separate common blur on screen/frame.

---

# 85. Tests — Fit Helper Regression

If Task 5 fit math is extracted/refactored:

all existing Task 5 image tests must remain byte/command-equivalent.

Add shared-fit tests if helpful.

Do not change canonical output.

---

# 86. Tests — No Provider Calls

Pass provider-shaped spies only if needed to prove they are not referenced.

Task 6 helper signatures should not require resource provider.

---

# 87. Tests — Public Export Boundary

Package root MUST NOT export:

```text
renderVideo...
renderDevice...
deviceGeometry...
fitVisual...
```

internal helpers.

---

# 88. Tests — Scope Boundary

No effect/transition/public render API added.

Use existing public-boundary pattern.

---

# 89. Performance Discipline

No timing thresholds.

Avoid:

- copying video frame pixels,
- creating hidden DOM video elements,
- per-node DOM allocation,
- duplicate fit calculations where a pure helper suffices.

No global cache.

---

# 90. Existing Regressions

All baselines must remain green:

```text
Scene Renderer: 191 tests
Template Engine: 419 tests
Template Schema: 470 tests
Repository: 1175 tests
```

Report final actual counts.

---

# 91. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Scene Renderer:

- lint
- typecheck
- test
- build

---

# 92. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 93. CURRENT_STATE Update

After Task 6 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 — Scene Renderer
Implementation: In Progress

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Task 6 — Complete

Next:
Task 7 — Effect Rendering
```

Use exact canonical Task 7 title from:

```text
PHASE_3_SCENE_RENDERER.md
```

---

# 94. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless a genuine implementation-blocking contradiction is discovered.

If so:

```text
STOP.
Do not silently choose Device/video semantics.
Report exact issue.
```

---

# 95. Scope Check

Before completion confirm Task 6 did NOT implement:

```text
resource provider invocation
effect rendering
transition compositor
scene-surface acquisition/release
final target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
audio playback
React/Next
Headless Chromium
FFmpeg
DB/storage/queue/billing
```

---

# 96. Completion Gate

Task 6 is complete only if:

```text
[ ] preflight passed
[ ] ordinary video PreparedVideoFrameV1 consumption exact
[ ] no video playback recomputation
[ ] video fill exact
[ ] video contain exact
[ ] video cover exact
[ ] video clipping exact if canonical
[ ] Task 5 fit semantics reused
[ ] Device geometry ratio conversion exact
[ ] Device screen corner radius exact
[ ] Device image/video cross-field invariants preserved
[ ] audio Device screen invalid
[ ] no Device playback recomputation
[ ] Device screen clip exact
[ ] Device screen fill exact
[ ] Device screen contain exact
[ ] Device screen cover exact
[ ] screen drawn before frame
[ ] clip restored before frame
[ ] frame fills full Device local rect
[ ] no frame fit/crop
[ ] frame transparency assumptions preserved
[ ] Task 3 common state not duplicated
[ ] safe screen/frame Canvas failures
[ ] renderers synchronous
[ ] no provider calls
[ ] no effects/transitions
[ ] internal helpers not exported
[ ] no new dependencies
[ ] Task 1–5 regressions pass
[ ] Scene Renderer tests pass
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] root format passes
[ ] root lint passes
[ ] root typecheck passes
[ ] root tests pass
[ ] root build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] CURRENT_STATE updated
[ ] Task 7 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 6 preflight passed.

## Video Rendering

Report:

- PreparedVideoFrameV1 usage
- fill
- contain
- cover
- clipping
- no playback recomputation

## Device Geometry

Report exact:

- ratio→local conversion
- screen rectangle
- screen corner radius

## Device Screen Rendering

Report behavior for:

- image screen
- video screen
- audio invalid
- fill
- contain
- cover
- clip

## Device Frame

Report:

- draw order
- frame destination
- frame fit policy
- transparency/origin-clean assumptions

## Task 3 Integration

Confirm video/device render only inside scratch callback and do not reapply:

```text
worldTransform
node.opacity
node.blur
```

## Public Package Boundary

Confirm Task 6 helpers remain internal and no operational renderer API was added.

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 6 regressions

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- test
- build
- secret scan
- dependency audit
- package/import boundary

## Dependencies

Expected:

```text
none
```

Report manifest/lockfile status.

## Scope Check

Confirm Task 7+ and Task 9 functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 6 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 6 complete. Task 7 may begin.**

or:

**Phase 3 Task 6 incomplete. Do not begin Task 7.**

Do not begin Task 7 automatically.
