# Codex Task — Phase 4 / Task 3
## Browser Preview Host Foundation & Canvas Adapters

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Browser Live Preview implementation gate is OPEN.

Canonical Phase 4:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS
```

Canonical architecture:

```text
docs/architecture/LIVE_PREVIEW.md
```

Independent implementation gate evidence:

```text
docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
```

Task 3 owns ONLY:

```text
Browser Preview Host Foundation & Canvas Adapters
```

Do NOT begin Task 4.

---

# Verified Baseline

Phase 3 frozen baseline:

```text
Scene Graph:
1.1

Scene Renderer:
21 test files
344 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1328 tests passed

Scene Renderer Visual Regression:
10 fixtures
10 JSON goldens
21 assertions
```

Phase 4 documentation gate:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

Frozen contracts include:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1(...)
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
Scene Graph version 1.1
```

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
10. `docs/architecture/SCENE_ENGINE.md`
11. `docs/security/SECURITY.md`
12. `packages/scene-renderer/src/index.ts`
13. `packages/scene-renderer/src/public-contracts.ts`
14. current Scene Renderer Canvas/surface validation foundation
15. current Scene Renderer test Canvas fakes only as reference
16. current monorepo package layout and browser/web package conventions
17. Phase 4 Task 3 section in `PHASE_4_BROWSER_LIVE_PREVIEW.md`

Do not load Task 4+ implementation areas unless needed to confirm a boundary.

---

# 0. Mandatory Preflight

BEFORE writing code, independently verify:

```text
A. Task 3 owns host foundation + Canvas adapters only.
B. Task 4 owns Browser Resource Provider & Media Lifecycle.
C. Task 5 owns Compile / Resolve / Render Preview Controller.
D. Task 6 owns playback scheduler.
E. Task 7 owns quality/capability/viewport behavior beyond foundational helpers.
F. Task 8 owns minimal web integration.
```

Also verify current repository does NOT already contain a competing browser-preview host package/module.

If an existing canonical package/module already owns this concern:

```text
reuse/extend it;
do not create a competing package.
```

If package ownership is ambiguous:

```text
STOP.
Report blocker.
```

---

# 1. Goal

Create the browser-specific foundation that allows Phase 4 to later call the frozen Scene Renderer without changing renderer semantics.

Task 3 should establish:

```text
browser host environment contract
display Canvas target adapter
temporary Canvas surface factory adapter
browser Canvas capability checks
logical backing-size helpers
CSS contain sizing helper
host-owned resize behavior
foundation disposal primitives
testable browser abstraction boundaries
```

No resource decoding.

No Engine orchestration.

No playback scheduler.

No React-specific controller.

---

# 2. Package / Module Placement

Use the canonical repository location determined by preflight.

Preferred architecture shape if no existing owner exists:

```text
packages/browser-live-preview/
```

or repository-equivalent canonical package name.

Do NOT create a package merely because this task file suggests one.

Use existing monorepo naming conventions.

---

# 3. Dependency Direction

The Phase 4 host foundation may depend on:

```text
@app-promo/scene-renderer
```

and browser platform types.

It MUST NOT depend on:

```text
@app-promo/template-schema
database
storage
queue
billing
worker
React
Next.js
FFmpeg
Headless Chromium
```

If later Task 5 needs Template Engine, that dependency may belong to the Phase 4 package at that later task, but Task 3 itself should not import Engine unless canonical package architecture already requires it.

---

# 4. Public vs Internal Boundary

Task 3 SHOULD expose only the minimum Phase 4 foundation contracts needed by later Phase 4 tasks.

Do NOT export:

```text
controller
scheduler
resource provider
media cache
React hook/component
```

because they do not exist yet.

Keep host implementation details internal where possible.

---

# 5. Browser Environment Contract

Create an internal/testable browser host boundary that provides access to required DOM/browser primitives without scattering direct globals across the package.

Conceptually, the host environment may provide:

```text
document
window
HTMLCanvasElement construction
2D context acquisition
requestAnimationFrame access
AbortController access
URL APIs
matchMedia
visibility state
navigator hardwareConcurrency
```

BUT Task 3 must expose/implement only the subset needed by Host Foundation & Canvas Adapters.

Do NOT prematurely model Task 4/6 APIs.

---

# 6. No Global Mutable Browser Singleton

Do NOT create a global singleton holding:

```text
current Canvas
current document
current preview session
last viewport
last controller
```

Browser globals may be read through injected/default adapters, but runtime preview state must remain instance-scoped later.

---

# 7. Display Canvas Target Adapter

Implement a browser adapter that wraps/validates a host-owned:

```text
HTMLCanvasElement
```

for use as the frozen Scene Renderer target.

It must satisfy the exact renderer target contract.

Do not redefine renderer target semantics.

---

# 8. Context Acquisition

The adapter must request a Canvas 2D context using the exact options compatible with renderer semantics.

Do NOT request:

```text
WebGL
WebGPU
bitmaprenderer
```

Do not add alpha/pixel-ratio semantics that change renderer behavior.

If context acquisition returns null:

return/throw the canonical Phase 4 capability/host failure result expected by current foundation layer.

Do NOT add Scene Renderer error codes.

---

# 9. Target Identity

The target context must satisfy the Scene Renderer invariant that:

```text
context.canvas === supplied canvas
```

or exact frozen contract.

No proxy Canvas whose context points to another backing store.

---

# 10. Backing Dimensions

Task 3 must provide a host helper to ensure exact renderer backing size:

```text
canvas.width  = logicalWidth
canvas.height = logicalHeight
```

where values come from the future resolved Scene Graph.

No DPR multiplication.

No CSS dimension inference.

---

# 11. Dimension Validation

Logical Canvas dimensions accepted by the helper must follow current renderer/Scene Graph constraints.

Do not invent wider ranges.

Reject:

```text
non-finite
non-positive
non-integer if renderer requires integer backing dimensions
unsafe values
```

using the Phase 4 host-foundation error/result convention.

Do NOT silently round.

---

# 12. Resize Mutation Semantics

If:

```text
current canvas.width  != requestedWidth
OR
current canvas.height != requestedHeight
```

the host adapter may set the new exact dimensions.

Document/test that browser resize clears the backing store.

This is the canonical Phase 4 last-good-frame exception from `LIVE_PREVIEW.md`.

Do NOT attempt to preserve/copy the previous pixels during resize.

---

# 13. No Resize When Already Exact

If backing dimensions are already exact:

```text
do not rewrite width/height attributes unnecessarily
```

because assigning the same backing size can still clear/reset Canvas state in browsers.

Add regression coverage.

---

# 14. CSS Size Separation

Task 3 may implement a pure helper for CSS contain sizing.

It MUST NOT write CSS automatically unless canonical host ownership explicitly assigns that to Task 3.

Prefer a deterministic pure function returning:

```text
displayCssWidth
displayCssHeight
scale
```

for Task 7/8 to consume later.

---

# 15. Centered Contain Formula

Canonical helper:

```text
scale =
min(
  viewportCssWidth / logicalCanvasWidth,
  viewportCssHeight / logicalCanvasHeight
)

displayCssWidth  = logicalCanvasWidth  * scale
displayCssHeight = logicalCanvasHeight * scale
```

for positive finite viewport sizes.

No cover.

No crop.

No aspect distortion.

---

# 16. Zero / Non-Positive Viewport

For finite:

```text
viewportCssWidth <= 0
OR
viewportCssHeight <= 0
```

return layout result equivalent to:

```text
displayCssWidth = 0
displayCssHeight = 0
```

without changing Canvas backing dimensions.

This is NOT a capability error.

---

# 17. Non-Finite Viewport Input

For:

```text
NaN
Infinity
-Infinity
```

or otherwise invalid viewport input:

return a safe Phase 4 host/controller-input error result.

Do not coerce to zero.

---

# 18. CSS Contain Does Not Render

The contain-sizing helper must NOT:

```text
compile
resolve
invoke renderer
resize backing store
```

It is presentation geometry only.

---

# 19. DPR Boundary

Task 3 must explicitly preserve:

```text
devicePixelRatio is NOT applied to backing dimensions
```

Do not implement a high-DPI multiplier.

If browser DPR is inspected at all in Task 3, it must not influence renderer target width/height.

Prefer not reading DPR unless needed for capability metadata.

---

# 20. Temporary Surface Factory Adapter

Implement the browser version of:

```text
SceneRendererSurfaceFactoryV1
```

using browser Canvas 2D surfaces.

Use the exact frozen public contract.

Do not redesign it.

---

# 21. Surface Allocation Primitive

Unless `LIVE_PREVIEW.md` explicitly requires otherwise, use ordinary detached:

```text
HTMLCanvasElement
```

as the baseline temporary surface primitive.

Do NOT make:

```text
OffscreenCanvas
```

a hard requirement.

Do not add optional optimization before Task 7/9 capability hardening.

---

# 22. Surface Dimensions

Each temporary surface must be created with exact requested logical:

```text
width
height
```

No DPR scaling.

No CSS sizing.

---

# 23. Surface Context

Each surface must expose exactly the fields required by:

```text
SceneRendererSurfaceFactoryV1
```

including its 2D context and release function.

Use actual contract field names.

---

# 24. Surface Release

For detached browser Canvas surfaces, release may be a stable no-op if no external resource exists.

It must still:

```text
be callable
satisfy the renderer contract
not depend on double-release behavior
```

Do NOT introduce hidden global pooling.

---

# 25. No Surface Pool Yet

Task 3 MUST NOT implement:

```text
global Canvas pool
cross-controller pool
LRU surface cache
```

Keep the adapter deterministic and bounded by Scene Renderer acquisition count.

---

# 26. Surface Factory Sync Contract

`SceneRendererSurfaceFactoryV1` is synchronous.

The browser adapter MUST remain synchronous.

No Promise.

No `await`.

---

# 27. Thenable Safety

Factory output must not be thenable.

Tests should protect against Promise-like output if relevant to the adapter boundary.

---

# 28. Context Canvas Identity

For every temporary Canvas:

```text
ctx.canvas === canvas
```

must hold.

---

# 29. Host Capability Detection — Task 3 Subset

Task 3 owns only foundational Canvas capability checks.

At minimum:

```text
Canvas construction available
Canvas 2D context available
basic API shape sufficient for Scene Renderer target/surface validation
```

Do NOT implement full Task 7 capability policy.

---

# 30. Renderer Remains Authoritative

Scene Renderer remains authoritative for its own target/surface validation.

Task 3 capability checks are an early Browser Preview host diagnostic only.

Do not duplicate the entire renderer validator.

---

# 31. Safe Host Errors

Task 3 errors must be deterministic and sanitized.

No raw:

```text
DOMException
stack
Canvas dump
document/window dump
```

Do NOT add Scene Renderer public error codes.

---

# 32. No Resource Provider

Task 3 MUST NOT implement:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
Blob/File decode
object URLs
FontFace
video element lifecycle
ImageBitmap
```

Task 4 owns that.

---

# 33. No Controller

Task 3 MUST NOT implement:

```text
compileTemplateV1
resolveSceneGraphAtTime
renderSceneGraphToCanvasV1 orchestration
generation
single-flight
pending intent
stale-result logic
```

Task 5 owns that.

---

# 34. No Scheduler

Task 3 MUST NOT implement:

```text
play
pause
seek
replay
RAF loop
visibility suspension
reduced motion
quality cadence
```

Task 6/7 owns that.

---

# 35. No React / Next

No imports from:

```text
react
react-dom
next
```

No JSX, hook or component.

---

# 36. No Template Studio

No editor UI, toolbar, timeline, side panels or production preview UI.

---

# 37. Host Lifecycle Primitive

If Task 3 creates a host object, disposal must clean only Task 3-owned foundation state.

Do NOT claim to clean Task 4–7 resources that do not exist yet.

---

# 38. Disposal Idempotence

If a Task 3 host object has `dispose()`:

```text
calling it multiple times is safe
```

It must not destroy the caller-owned display Canvas.

---

# 39. Caller-Owned Display Canvas

Task 3 borrows the display Canvas.

Disposal MUST NOT:

```text
remove it from DOM
replace it
set width/height to zero
```

unless current canonical docs explicitly require otherwise.

---

# 40. No Concurrent Drawing in Task 3

Task 3 helpers do not draw into the display Canvas.

Task 5 will later own single-flight renderer orchestration.

---

# 41. Pure Helpers

Prefer pure functions for:

```text
logical dimension validation
contain sizing
foundational capability inspection
```

---

# 42. Browser Test Strategy

Use current repository testing stack only.

Do NOT add:

```text
Playwright
Puppeteer
Chromium
node-canvas
```

No new dependency.

Use existing DOM support or lightweight hand-rolled fakes.

---

# 43. No Browser Pixel Test

Task 3 is adapter-contract testing.

No PNG/pixel hash.

Phase 3 command-trace oracle remains unchanged.

---

# 44. No Premature Public API Expansion

Export only the minimum foundation symbols needed by later Phase 4 tasks.

No controller/resource/scheduler API.

---

# 45. Hostile Canvas Boundary

Caller-owned Canvas may be hostile in tests.

Safely handle throws from:

```text
width getter/setter
height getter/setter
getContext access/call
context.canvas access
```

No raw exception escapes the Task 3 boundary.

---

# 46. Resize Failure

If one dimension setter succeeds and the next setter throws:

```text
safe host error is returned
```

but the Canvas may already be partially resized.

Do NOT falsely guarantee last-good-frame preservation in this host-layer failure.

Document/test this limitation.

---

# 47. Same-Size Read Safety

Even checking current:

```text
canvas.width
canvas.height
```

may throw on hostile objects.

Safely handle it.

---

# 48. Surface Allocation Failure

Canvas creation or 2D context acquisition for a temporary surface may fail/throw.

Return the canonical safe host/factory failure behavior.

Do not leak raw DOM error.

---

# 49. No-Op Release

If release is no-op:

```text
do not resize the temp Canvas to zero
do not remove DOM nodes
do not mutate globals
```

---

# 50. No Resource Exhaustion Expansion

Task 3 must not proactively allocate large surfaces.

Only allocate when the Scene Renderer calls the surface factory with already-canonical dimensions.

---

# 51. Browser Support Matrix

Do not UA-sniff Chrome/Edge/Firefox/Safari.

Use capabilities.

Support matrix remains documentation/product policy.

---

# 52. Security

Production Task 3 source MUST NOT use:

```text
eval
Function
innerHTML
document.write
fetch
XMLHttpRequest
WebSocket
node:fs
child_process
Math.random
Date.now
performance.now
```

Task 3 does not need timing or IO.

---

# 53. Determinism

Same logical/viewport dimensions produce identical helper outputs.

No random IDs.

No locale dependence.

No DPR-based backing-size decisions.

---

# 54. Performance

Task 3 helpers are O(1).

No polling.

No timers.

No RAF.

No per-frame code.

Surface creation occurs only on factory calls.

---

# TESTS

# 55. Display Target Success

Valid Canvas + valid 2D context:

adapter succeeds.

Verify exact:

```text
context.canvas === canvas
```

---

# 56. Null Context

`getContext("2d")` returns null:

safe unsupported/capability failure.

---

# 57. Context Throw

`getContext` throws:

safe host failure.

No raw exception.

---

# 58. Same Dimensions

Requested dimensions equal current backing size.

Verify:

```text
no width assignment
no height assignment
```

---

# 59. Width-Only Resize

Only width differs.

Set width exactly once.

Do not set height.

---

# 60. Height-Only Resize

Only height differs.

Set height exactly once.

Do not set width.

---

# 61. Both Dimensions Resize

Both differ.

Set exact dimensions.

Use one deterministic internal setter order and test it if observable.

If repository docs already define another order, preserve it.

---

# 62. Setter Throw

Cover:

```text
width setter throw
height setter throw
```

Safe failure.

Partially mutated Canvas possibility documented.

---

# 63. Invalid Logical Dimensions

Cover:

```text
0
negative
NaN
Infinity
non-integer if invalid canonically
unsafe integer if invalid canonically
```

No Canvas mutation.

---

# 64. DPR Independence

Different fake DPR values:

same backing dimensions.

---

# 65. Contain Landscape

Example:

```text
logical 1920×1080
viewport 1000×1000
```

Expected:

```text
scale = 1000 / 1920
displayCssWidth = 1000
displayCssHeight = 562.5
```

No rounding unless canonical docs require it.

---

# 66. Contain Portrait

Use portrait logical/viewport dimensions.

Aspect preserved.

---

# 67. Contain Upscale

Viewport larger than logical Canvas.

Scale > 1 allowed.

---

# 68. Zero Viewport

Finite zero/non-positive viewport:

zero display dimensions.

No error.

---

# 69. Non-Finite Viewport

NaN/Infinity:

safe invalid-input result.

---

# 70. Surface Factory Success

Factory creates an exact compatible temporary Canvas surface.

Dimensions exact.

Context identity exact.

Release callable.

---

# 71. Surface Factory Sync

No Promise/thenable result.

---

# 72. Repeated Surface Calls

Two factory calls:

independent surfaces.

No pooling/shared Canvas.

---

# 73. Factory Failure

Allocation or context acquisition failure maps safely.

---

# 74. Caller Canvas Survival

Task 3 disposal, if implemented, leaves caller-owned Canvas intact.

---

# 75. No Rendering / Engine Calls

Production Task 3 source must not call:

```text
renderSceneGraphToCanvasV1
compileTemplateV1
resolveSceneGraphAtTime
```

---

# 76. Public Boundary

Verify only intended Task 3 foundation exports.

No Task 4+ symbols.

---

# 77. Forbidden Imports

No production imports from:

```text
react
react-dom
next
database
storage
queue
billing
worker
```

---

# 78. Test Count Reporting

Report final:

```text
Phase 4 package test files/count
Phase 4 tests
Scene Renderer tests
Template Engine tests
Template Schema tests
repository total
```

---

# QUALITY GATES

# 79. Package-Local

Run package-local:

```text
lint
typecheck
test
build
```

using repository-supported commands.

---

# 80. Repository-Wide

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 81. Security / Boundary

Run repository-standard:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

---

# 82. Dependencies

Expected:

```text
new external dependencies: none
```

Do not add DOM/canvas/test dependency.

If one appears necessary:

```text
STOP.
Report blocker.
```

---

# 83. Manifest / Lockfile

If a new workspace package is created, its package manifest is expected.

External dependency lists must remain unchanged.

`pnpm-lock.yaml` should remain unchanged unless workspace metadata legitimately causes a repository-standard update.

Any change must be explained.

---

# 84. CURRENT_STATE

After all gates pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to show:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete

Next:
Task 4 — Browser Resource Provider & Media Lifecycle
```

---

# 85. Phase 4 Plan

Update Task 3 status in:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
```

to Complete only after gates pass.

Task 4 remains not started.

---

# 86. LIVE_PREVIEW.md

Do NOT change canonical semantics to fit implementation.

If implementation discovers a contradiction:

```text
STOP.
Report blocker.
```

---

# 87. Scope Check

Confirm Task 3 did NOT implement:

```text
resource provider
image/video/font/device preparation
object URL lifecycle
session media cache
compile/resolve/render controller
generation/single-flight controller
play/pause/seek/replay
RAF scheduler
hidden-tab
reduced motion
quality cadence
full capability policy
React/Next integration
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

Task 3 is complete only if:

```text
[ ] preflight passed
[ ] canonical package/module ownership selected
[ ] no competing package created
[ ] dependency direction correct
[ ] display Canvas adapter implemented
[ ] safe 2D context acquisition
[ ] context identity exact
[ ] backing dimension helper implemented
[ ] no DPR multiplication
[ ] same-size resize is no-op
[ ] resize behavior canonical
[ ] hostile getters/setters safe
[ ] caller Canvas preserved
[ ] contain helper implemented
[ ] contain math exact
[ ] zero viewport exact
[ ] non-finite viewport safe
[ ] contain helper has no render side effect
[ ] SceneRendererSurfaceFactoryV1 browser adapter implemented
[ ] factory synchronous
[ ] exact temporary-surface dimensions
[ ] context identity exact
[ ] release callable
[ ] no surface pool
[ ] foundational Canvas capability check implemented
[ ] no UA sniffing
[ ] no resource provider
[ ] no controller
[ ] no scheduler
[ ] no React/Next
[ ] no direct IO
[ ] no external dependency added
[ ] no frozen contract changed
[ ] all Task 3 tests pass
[ ] Phase 3 regressions pass
[ ] Scene Renderer tests pass
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] tests pass
[ ] build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] import boundary passes
[ ] public-export boundary passes
[ ] CURRENT_STATE updated
[ ] Phase 4 plan Task 3 complete
[ ] Task 4 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important source/test/package/docs files created or changed.

## Preflight

Confirm Task 3 ownership and package/module placement were canonical.

## Host Foundation

Report browser host/environment abstraction, caller-owned Canvas ownership, foundational capability checks and disposal behavior if any.

## Display Canvas Adapter

Report context acquisition, identity, exact backing dimensions, same-size no-op, resize behavior and hostile boundary handling.

## Viewport / Contain Helper

Report formula, zero viewport, non-finite input, DPR independence and absence of render side effects.

## Surface Factory Adapter

Report exact `SceneRendererSurfaceFactoryV1` compatibility, allocation primitive, dimensions, sync behavior, release and no-pooling behavior.

## Security / Determinism

Report hostile Canvas safety, no IO, no UA sniffing and no clock/random dependency.

## Public Package Boundary

List Task 3 intended exports and confirm Task 4+ symbols are absent.

## Tests

Report Phase 4 package test files/count, Phase 4 tests, Scene Renderer tests, Template Engine tests, Template Schema tests and repository total.

## Quality / Security Gates

Report format, lint, typecheck, tests, build, secret scan, dependency audit, import boundary and public-export boundary.

## Dependencies

Report:

```text
new external dependencies: none
```

and manifest/lockfile status.

## Scope Check

Confirm resource provider, controller, scheduler, React integration and Task 4+ functionality were not implemented.

## Documentation

Confirm Phase 4 plan Task 3 status, CURRENT_STATE next task and unchanged LIVE_PREVIEW semantics.

## Known Issues

For successful Task 3:

```text
None within Task 3 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 3 complete. Task 4 may begin.**

or:

**Phase 4 Task 3 incomplete. Do not begin Task 4.**

Do not begin Task 4 automatically.
