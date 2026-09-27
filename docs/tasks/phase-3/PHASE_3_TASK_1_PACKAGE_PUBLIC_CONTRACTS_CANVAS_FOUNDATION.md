# Codex Task — Phase 3 / Task 1
## Package, Public Renderer Contracts & Canvas Foundation

Phase 3 documentation review is complete and clean.

Verified documentation gate:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0
```

Current canonical Scene Graph version:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Phase 3 implementation may now begin.

Implement only:

**Phase 3 — Task 1: Package, Public Renderer Contracts & Canvas Foundation**

Do NOT begin Task 2.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
5. `ARCHITECTURE.md`
6. `docs/architecture/SCENE_ENGINE.md`
7. `docs/architecture/SCENE_RENDERER.md`
8. `docs/plans/PHASE_3_SCENE_RENDERER.md`
9. `packages/template-engine/src/index.ts`
10. public Scene Graph V1.1 contracts exported by `@app-promo/template-engine`
11. current `packages/scene-renderer/package.json`
12. current `packages/scene-renderer` workspace contents
13. repository package/test/build conventions from nearby packages only as needed

Do not load unrelated billing, database, storage, queue, worker, admin, SEO or deployment code.

---

# 0. Mandatory Preflight

BEFORE changing code, verify CURRENT repository state against canonical Phase 3 docs.

Confirm:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Confirm `packages/scene-renderer` has not already begun substantive renderer implementation.

Confirm Task 1 ownership from:

```text
docs/plans/PHASE_3_SCENE_RENDERER.md
```

Confirm Task 1 can be implemented without inventing Task 2 resource-provider semantics.

If a genuine canonical contradiction exists:

```text
STOP.
Do not modify code.
Do not modify docs.
Report exact conflicting files/sections.
```

Do not silently choose semantics.

---

# 1. Task 1 Goal

Create the Scene Renderer package foundation required by later Phase 3 tasks.

Task 1 owns:

- package activation / package metadata
- public renderer version/constants foundation if canonical docs define one
- public renderer result/error contracts
- public renderer error-code contract
- render receipt contract
- Canvas target contract
- temporary surface factory contract
- Canvas capability/target validation primitives
- deterministic transparent-clear primitive
- Canvas state isolation primitives
- Scene Graph V1.1 compatibility guard/foundation
- package root export boundary
- focused unit tests
- CURRENT_STATE update

Task 1 does NOT own:

- resource provider implementation
- `SceneRendererResourceProviderV1`
- prepared resource contracts
- full `SceneRendererRenderInputV1`
- image/video/font/device preparation
- node rendering
- text layout
- image/shape/card rendering
- device/video rendering
- effects
- scene surfaces compositor
- transitions
- integrated `renderSceneGraphToCanvasV1` implementation
- preview UI
- scheduler
- Headless Chromium
- FFmpeg

---

# 2. Package Identity

Use the existing workspace package:

```text
@app-promo/scene-renderer
```

Do not rename it.

Do not create a second renderer package.

---

# 3. Dependency Direction

Production dependency direction MUST remain:

```text
@app-promo/template-engine
→ @app-promo/scene-renderer
```

Scene Renderer may depend on:

```text
@app-promo/template-engine
```

for public Scene Graph V1.1 contracts.

Do NOT add direct dependency on:

```text
@app-promo/template-schema
```

unless the canonical docs explicitly require it, which they currently should not.

---

# 4. Framework Independence

Production Scene Renderer MUST NOT depend on:

```text
react
react-dom
next
fastify
```

No app-layer import.

---

# 5. Canvas 2D V1

Task 1 establishes:

```text
Canvas 2D
```

as the sole Phase 3 V1 backend.

Do NOT add:

- SVG renderer
- WebGL renderer
- PixiJS
- Three.js
- DOM renderer

---

# 6. Browser-First, Framework-Agnostic

Production code must be:

- browser-first
- framework-independent
- free from React/Next coupling
- usable later in Headless Chromium without changing renderer semantics

Do NOT implement Headless Chromium in Task 1.

---

# 7. Scene Graph Compatibility

Task 1 must recognize only current canonical:

```text
SCENE_GRAPH_VERSION = "1.1"
```

Do NOT add V1.0 compatibility adapter.

Do NOT reinterpret TemplateV1.

---

# 8. No Template Schema Semantics

Scene Renderer must not consume or inspect:

```text
TemplateV1
TemplateRuntimeContextV1
CompiledTemplateV1 internals
```

No Template Schema import.

---

# 9. Public Renderer Error Contract

Implement the exact canonical renderer error shape from:

```text
SCENE_RENDERER.md
```

Use the exact documented field names and strictness.

Do not invent extra fields.

Expected conceptual shape:

```text
SceneRendererErrorV1 {
  code
  path
  message
}
```

Use actual canonical naming.

---

# 10. Error Path Contract

Use the exact canonical path type documented for renderer errors.

Expected:

```text
Array<string | number> | null
```

if that is the current renderer contract.

Path must be required, not optional, when canonical docs require it.

No stringified JSONPath.

---

# 11. Stable Renderer Error Codes

Implement the exact stable V1 error-code union from:

```text
SCENE_RENDERER.md
```

Do NOT add speculative codes.

The union should include only the codes already canonicalized for:

- invalid Scene Graph
- resource failures
- font/video-frame failures
- unsupported Canvas environment
- cancellation
- renderer invariant failure
- resource type mismatch

Use exact documented names.

---

# 12. No Raw Error Leakage

Public renderer error object MUST NOT expose:

- `stack`
- `cause`
- raw provider error
- raw Canvas exception
- URL
- filesystem path
- token
- storage path
- caller private objects

Task 1 tests must enforce enumerable public shape.

---

# 13. Renderer Result Contract

Implement the exact canonical structured result union.

Conceptually:

```text
{ ok: true, value: ... }
```

or:

```text
{ ok: false, errors: ... }
```

Use the exact current renderer documentation.

Do not throw expected caller/environment failures through the public contract primitives.

---

# 14. Render Receipt Contract

Implement the exact canonical success receipt documented by `SCENE_RENDERER.md`.

Do not add telemetry/debug/timing fields unless canonical.

If the receipt contains only stable render identity/dimensions/version information, preserve exactly that.

No wall-clock timestamps.

No performance timing.

No random IDs.

---

# 15. Public Operational Function

Do NOT implement the full:

```text
renderSceneGraphToCanvasV1(...)
```

render pipeline in Task 1.

Required Task 1 boundary:

- define/export only the independent public error/result/receipt, `SceneRendererCanvasSurfaceV1`,
  `SceneRendererTemporarySurfaceV1`, and `SceneRendererSurfaceFactoryV1` foundation contracts
  assigned to Task 1
- reserve the full `SceneRendererRenderInputV1` and integrated operational implementation for Task 9

Do NOT export a fake function that returns "not implemented".

Do NOT create a public API that later must be removed.

---

# 16. Canvas-Like Target Contract

Implement the exact canonical caller-owned target abstraction from:

```text
SCENE_RENDERER.md
```

Use browser structural interfaces where needed so tests can use deterministic fakes.

Do not require React refs.

Do not require DOM ownership.

---

# 17. Target Canvas / Context Identity

Task 1 validation primitive MUST enforce:

```text
context.canvas === canvas
```

when the canonical target contract exposes both.

Mismatched pair is invalid renderer target/environment input.

Use the exact canonical error mapping.

---

# 18. Target Dimensions

Target backing dimensions MUST equal:

```text
graph.canvas.width
graph.canvas.height
```

when validated against a graph/canvas-size contract.

Do NOT silently resize.

Do NOT apply DPR.

Do NOT CSS-scale.

---

# 19. Device Pixel Ratio

Production foundation MUST NOT read:

```text
window.devicePixelRatio
```

for core render dimensions.

DPR is outside Scene Renderer V1.

---

# 20. Required Canvas Capability Validation

Implement only the Canvas capability checks explicitly required by current `SCENE_RENDERER.md`.

Do not over-detect browser versions.

Do not add UA sniffing.

Use structural capability validation.

---

# 21. Unsupported Canvas Environment

Invalid/missing required Canvas APIs must map to exact canonical:

```text
unsupported_canvas_environment
```

or the exact documented equivalent.

No raw browser exception.

---

# 22. Temporary Surface Factory Contract

Implement the exact canonical:

```text
SceneRendererSurfaceFactoryV1
```

or current documented name.

It MUST remain:

```text
synchronous
```

if current docs specify synchronous factory.

Do NOT accept Promise/thenable results.

---

# 23. Surface Acquisition Shape

Implement exact acquired surface shape from current docs, conceptually:

```text
{
  canvas,
  context,
  release
}
```

Use actual canonical names.

`release` must be callable.

---

# 24. Surface Dimension Validation

Acquired temporary surface MUST exactly match requested:

```text
width
height
```

No silent resize.

---

# 25. Surface Canvas / Context Identity

Validate:

```text
surface.context.canvas === surface.canvas
```

exactly.

---

# 26. Thenable Surface Rejection

If the synchronous surface factory returns a Promise/thenable:

treat it as invalid:

```text
unsupported_canvas_environment
```

with canonical path policy.

Do NOT await it.

---

# 27. Surface Acquire Throw

If factory throws:

map safely to:

```text
unsupported_canvas_environment
```

with:

```text
path: null
```

if canonical docs require that.

Do not expose raw exception.

---

# 28. Surface Release Contract

Task 1 must encode enough internal contract to support later:

```text
exactly-once release
```

semantics.

Do NOT yet build transition surfaces/render lifecycle owned by Task 8/9.

Unit-test the foundation's release validation/helper behavior only where Task 1 owns it.

---

# 29. Transparent Clear Primitive

Implement a deterministic internal Canvas clear primitive.

Canonical behavior:

```text
clear the full backing canvas to transparent
```

Do NOT fill with white/black.

Do NOT depend on current transform.

---

# 30. Clear Must Ignore Existing Transform

The clear primitive MUST ensure the full backing store is cleared regardless of caller/context's prior transform.

Use the canonical Canvas-state/reset approach from docs.

Do not assume identity transform.

---

# 31. Clear State Isolation

The clear operation must not leak altered:

- transform
- alpha
- filter
- compositing
- text settings

to caller-visible context state beyond the canonical target commit/reset contract.

Use strict save/restore or exact documented equivalent.

---

# 32. Canvas State Isolation Primitive

Implement an internal helper/pattern for deterministic:

```text
save
→ apply temporary state
→ operation
→ restore
```

with safe restoration even when the operation throws.

Do NOT implement node rendering.

---

# 33. State-Isolation Failure

If Canvas state restoration itself becomes impossible/throws in a production operation:

later integrated renderer should map this to:

```text
renderer_invariant_violation
```

Task 1 may establish the internal safe helper contract/test behavior.

Do not expose raw exception.

---

# 34. No Target Commit Pipeline Yet

The full:

```text
prepare
→ final cancellation check
→ synchronous target commit
```

pipeline belongs to later integrated renderer tasks.

Task 1 must NOT prematurely implement:

- resource preparation
- scene rendering
- transition composition
- commit orchestration

Only foundation utilities/contracts.

---

# 35. Cancellation Contract Type

The final canonical public input supports:

```text
AbortSignal
```

Task 1 does NOT define or export the full input type or a signal-bearing placeholder input.
It owns only the stable `render_cancelled` error-code foundation. Do NOT implement full cancellation
checkpoints yet.

Task 9 owns integrated cancellation orchestration.

---

# 36. Render Cancellation Error Code

The existing stable code:

```text
render_cancelled
```

or exact canonical equivalent must be present in the renderer error union.

Do not implement a second cancellation code.

---

# 37. No Resource Provider Implementation

Task 1 MUST NOT implement:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

Those belong to Task 2.

The future public input requires the Task 2 provider contract. Therefore defer the complete
`SceneRendererRenderInputV1` declaration and export until Task 9. Do not invent duplicate provider
contracts or add a forward type reference merely to resemble the final API early.

Do not create a placeholder `any`.

---

# 38. No Prepared Resource Contracts

Do not implement Task 2-owned:

- prepared image handle
- prepared video frame handle
- prepared font handle
- prepared device asset
- provider failure reasons/mapping implementation

Task 1 may only implement error codes required by public renderer contract.

---

# 39. No Text Layout

Do NOT implement:

- LF/TAB handling
- wrapping
- letter spacing
- shrink
- ellipsis
- caret

Task 4 owns them.

---

# 40. No Node Rendering

Do NOT render:

- text
- image
- video
- shape
- device
- card
- effect

in Task 1.

---

# 41. No Transitions

Do NOT implement:

- fade
- slide
- wipe
- zoom
- blur
- push

Task 8 owns transition compositor.

---

# 42. No Audio Playback

Scene Renderer V1 is visual only.

Do not add:

- Web Audio
- audio playback
- audio mixing

---

# 43. Public Package Root

Update:

```text
packages/scene-renderer/src/index.ts
```

or repository-equivalent package root.

Export ONLY Task 1 public contracts/constants intended by canonical docs.

Do not export internal Canvas helpers.

---

# 44. Internal Module Organization

Use small modules consistent with repo style.

Conceptual organization may be:

```text
src/
  constants.ts
  errors/
  contracts/
  canvas/
  index.ts
```

Do not force this exact layout if repository conventions differ.

Keep responsibilities narrow.

---

# 45. Strict Runtime Schemas

Where the architecture requires runtime-validated renderer-owned data structures, use the repository's current schema pattern.

If renderer contracts are TypeScript-only by canonical design, do not add unnecessary runtime schemas.

Preflight canonical docs decide.

---

# 46. Scene Graph Validation Ownership

Do NOT rebuild/copy Template Engine Scene Graph schema.

Import/reuse the public Scene Graph V1.1 runtime validation from:

```text
@app-promo/template-engine
```

if Task 1 requires graph validation helpers.

One canonical graph schema only.

---

# 47. Invalid Scene Graph

If Task 1 establishes a public/internal graph validation primitive:

malformed graph maps to exact:

```text
invalid_scene_graph
```

No partial rendering.

No Zod internals leaked.

---

# 48. Error Message Safety

Renderer error messages should be:

- concise
- deterministic
- safe
- free from private/raw implementation data

Do not stringify whole graphs or Canvas/provider objects.

---

# 49. Determinism

Task 1 code must not use:

```text
Date.now()
performance.now()
Math.random()
crypto.randomUUID()
ambient locale
devicePixelRatio
```

No hidden nondeterminism.

---

# 50. Environment Access

Production foundation may reference browser Canvas structural APIs/types only as needed.

Do NOT use:

```text
fetch
XMLHttpRequest
fs
node:fs
path
storage SDKs
```

---

# 51. No Global Mutable State

Do not add:

- singleton renderer instance
- global Canvas cache
- global surface pool
- global mutable error state

Task 1 should be pure/stateless foundation code.

---

# 52. No Logging

Production Scene Renderer foundation should not log:

```text
console.log
console.error
```

caller data or errors.

Public result owns expected failure reporting.

---

# 53. TypeScript / Browser Lib Compatibility

Use repository TypeScript configuration.

Do not globally alter tsconfig DOM libs unless necessary and canonical.

If the package's existing tsconfig cannot express required Canvas types, use the smallest package-scoped fix and report it.

Do not loosen repository type safety.

---

# 54. Test Strategy

Add focused Task 1 tests.

Prefer separate files conceptually for:

```text
public-contracts
canvas-target-validation
surface-factory
canvas-state
package-public-api
```

Follow repo conventions.

---

# 55. Error Contract Tests

Test:

- exact stable code union
- exact public error fields
- path required/null policy
- no stack/cause/raw extras
- deterministic JSON-safe shape

---

# 56. Result Contract Tests

Test canonical success/failure union strictness.

No ambiguous object valid as both success and failure.

---

# 57. Receipt Tests

Test exact receipt fields.

No debug/timing extras.

JSON round-trip if canonical receipt is JSON-compatible.

---

# 58. Target Validation Tests

At minimum:

```text
valid target accepted
wrong width rejected
wrong height rejected
context.canvas mismatch rejected
missing required Canvas API rejected
```

Use deterministic fakes/mocks consistent with test environment.

---

# 59. DPR Regression

Test foundation does not derive target dimensions from device pixel ratio.

Do not require real browser DPR.

A source/import boundary test may be enough.

---

# 60. Surface Factory Tests

At minimum:

```text
valid synchronous surface accepted
wrong dimensions rejected
context.canvas mismatch rejected
missing context rejected
non-callable release rejected
throw rejected safely
thenable result rejected
```

Use canonical error:

```text
unsupported_canvas_environment
```

and path policy.

---

# 61. Transparent Clear Tests

Using a deterministic fake Canvas context/command recorder, prove:

- full backing width/height cleared
- clear is transparent
- existing transform cannot limit clear region
- state is restored

Do not require pixel snapshot yet.

---

# 62. State Isolation Tests

Test a callback/operation that:

- changes transform
- changes alpha
- changes filter
- throws

and verify restoration semantics according to the internal helper contract.

Do not overbuild a Canvas emulator.

---

# 63. Public Export Boundary Tests

Package root must NOT export:

- internal clear helper
- state helper
- target validator
- surface validator
- low-level schema internals

unless canonical docs explicitly make one public.

---

# 64. Dependency Boundary Test

Verify production package source does NOT import:

```text
@app-promo/template-schema
react
react-dom
next
fastify
database
storage
queue
worker
billing
```

Existing repository boundary mechanism preferred.

Do not build a complex custom linter.

---

# 65. Scene Graph Version Test

Task 1 tests should verify current renderer foundation expects:

```text
"1.1"
```

No `1.0` acceptance path.

---

# 66. No Implementation Stub

Do NOT add:

```text
renderSceneGraphToCanvasV1 = () => {
  throw new Error("Not implemented")
}
```

or equivalent.

Public operational function appears only when its owning task implements it correctly.

---

# 67. Package Build

`@app-promo/scene-renderer` must:

- lint
- typecheck
- test
- build

within workspace conventions.

No empty-marker-only package after Task 1.

---

# 68. No New External Dependency Unless Canonical

Expected new external dependency:

```text
none
```

Expected workspace dependency may be:

```text
@app-promo/template-engine
```

if not already declared and required for public contracts.

Do not add Canvas libraries.

Do not add Zod unless current renderer canonical/runtime-schema plan and repository convention genuinely require it.

If Zod is needed only to duplicate Scene Graph validation, do NOT add it; reuse engine public validation.

---

# 69. Lockfile

A workspace dependency manifest change may legitimately update lockfile if pnpm requires it.

Report exact reason.

Do not churn unrelated lockfile entries.

---

# 70. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run direct Scene Renderer:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 71. Phase 2 Regression

Template Engine and Template Schema must remain green.

At minimum confirm full repo tests include them.

If direct package test commands are standard/easy, report their counts too.

---

# 72. Security / Dependency Gates

Run existing repository-standard:

- secret scan
- dependency audit
- package/import boundary check

No new known vulnerability.

---

# 73. Documentation Update

After Task 1 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to:

```text
Current Phase:
Phase 3 — Scene Renderer

Implementation:
In Progress

Completed:
Task 1 — Complete

Next:
Task 2 — Resource Provider & Prepared Resource Contracts
```

Use exact canonical Task 2 title from:

```text
PHASE_3_SCENE_RENDERER.md
```

---

# 74. Documentation Status

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless implementation uncovers a genuine canonical contradiction.

If that happens:

```text
STOP.
Do not silently change architecture.
Report it.
```

---

# 75. docs/index.md

No expected change.

Do not edit unless a real discoverability/status issue exists.

---

# 76. Phase 2 Completion Audit

Do NOT modify Phase 2 completion audit in Task 1.

Scene Graph V1.1 amendment is already recorded.

---

# 77. Scope Check

Before completion confirm Task 1 did NOT implement:

- resource provider operations
- prepared resources
- text layout/rendering
- image rendering
- shape rendering
- card rendering
- device rendering
- video rendering
- effect rendering
- transition compositor
- integrated render function
- full `SceneRendererRenderInputV1`
- scheduler/clock
- audio playback
- React/Next integration
- Headless Chromium
- FFmpeg
- export pipeline
- DB/storage/queue/billing

---

# 78. Completion Gate

Task 1 is complete only if:

```text
[ ] preflight passed
[ ] no canonical contradiction
[ ] @app-promo/scene-renderer activated
[ ] dependency direction preserved
[ ] no direct template-schema dependency
[ ] Canvas 2D V1 foundation only
[ ] framework-independent
[ ] Scene Graph 1.1 current
[ ] renderer error contract implemented
[ ] stable error code union exact
[ ] error path contract exact
[ ] no raw error leakage
[ ] result contract exact
[ ] render receipt exact
[ ] no full SceneRendererRenderInputV1 implementation or forward declaration
[ ] no fake renderSceneGraphToCanvasV1 implementation
[ ] Canvas target contract implemented
[ ] target dimension validation implemented
[ ] context.canvas identity validation implemented
[ ] no DPR behavior
[ ] required Canvas capability validation implemented
[ ] unsupported environment mapping exact
[ ] synchronous surface factory contract implemented
[ ] surface dimension validation implemented
[ ] surface context/canvas identity validation implemented
[ ] thenable surface rejected
[ ] factory throw safely mapped
[ ] release callable validation present
[ ] transparent clear primitive implemented
[ ] clear ignores prior transform
[ ] Canvas state isolation helper implemented
[ ] no resource provider implementation
[ ] no node rendering
[ ] no text layout
[ ] no transitions
[ ] no audio playback
[ ] public root exports only intended contracts/constants
[ ] internal helpers remain internal
[ ] no global mutable state
[ ] no logging
[ ] no network/filesystem
[ ] deterministic foundation
[ ] Task 1 unit tests added
[ ] public export boundary tests pass
[ ] package/import boundary passes
[ ] Scene Renderer lint passes
[ ] Scene Renderer typecheck passes
[ ] Scene Renderer tests pass
[ ] Scene Renderer build passes
[ ] root format passes
[ ] root lint passes
[ ] root typecheck passes
[ ] root tests pass
[ ] root build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] Phase 2 regressions remain green
[ ] CURRENT_STATE updated
[ ] Task 2 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 1 preflight passed.

## Package Foundation

Report:

- package identity
- production dependencies
- Canvas 2D/browser/framework boundary
- Scene Graph 1.1 dependency

## Public Contracts

Report:

- renderer error type
- stable error codes
- result union
- render receipt
- public `SceneRendererCanvasSurfaceV1`, `SceneRendererTemporarySurfaceV1`, and
  `SceneRendererSurfaceFactoryV1` foundation types added

Confirm the full `SceneRendererRenderInputV1` and integrated operational renderer function were NOT
implemented.

## Canvas Target

Report:

- target type
- dimension validation
- context.canvas identity
- capability validation
- DPR policy

## Temporary Surface Factory

Report:

- sync contract
- acquired surface shape
- dimension validation
- thenable rejection
- throw mapping
- release validation

## Canvas Foundation

Report:

- transparent clear behavior
- transform independence
- state save/restore isolation
- invariant/error behavior

## Public Package Boundary

List intended package-root exports.

Confirm internal helpers are not exported.

## Tests

Report:

- Scene Renderer test files/count
- Template Engine test count
- Template Schema test count
- repository total count
- key Task 1 regressions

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

List exact manifest/lockfile changes.

## Scope Check

Confirm Task 2+ functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 1 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 1 complete. Task 2 may begin.**

or:

**Phase 3 Task 1 incomplete. Do not begin Task 2.**

Do not begin Task 2 automatically.
