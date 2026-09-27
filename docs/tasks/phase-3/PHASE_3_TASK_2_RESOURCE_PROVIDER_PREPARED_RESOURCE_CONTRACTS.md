# Codex Task — Phase 3 / Task 2
## Resource Provider & Prepared Resource Contracts

Phase 3 Task 1 is complete.

Verified current state before this task:

```text
Scene Graph: 1.1

Scene Renderer:
4 test files
22 tests passed

Template Engine:
32 test files
419 tests passed

Template Schema:
22 test files
470 tests passed

Repository:
1006 tests passed

Typecheck:
17/17 workspaces

Build:
17/17 workspaces
```

Current package boundary:

```text
@app-promo/template-schema
        ↓
@app-promo/template-engine
        ↓
@app-promo/scene-renderer
```

Implement only:

**Phase 3 — Task 2: Resource Provider & Prepared Resource Contracts**

Do NOT begin Task 3.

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
8. `packages/template-engine/src/index.ts`
9. current public Scene Graph 1.1 resource-reference contracts
10. current `packages/scene-renderer/src/index.ts`
11. current `packages/scene-renderer/src/public-contracts.ts`
12. current Task 1 internal Canvas/error helpers
13. current Scene Renderer tests
14. current `packages/scene-renderer/package.json`

Do not load unrelated database, storage, queue, worker, billing, admin, SEO or deployment code.

---

# 0. Mandatory Preflight

BEFORE changing code, verify CURRENT canonical Task 2 ownership.

Confirm Task 2 exclusively owns:

```text
SceneRendererResourceProviderV1
prepared image contract
prepared video-frame contract
prepared font contract
PreparedDeviceAssetV1
PreparedDeviceScreenGeometryV1
provider failure/result contracts
provider error mapping primitives
provider/prepared-resource validation
```

Confirm Task 2 does NOT own:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
full scene rendering
node rendering
text rendering
transition composition
target commit orchestration
```

If a genuine ownership or contract contradiction exists:

```text
STOP.
Do not modify code.
Report exact conflicting files/sections.
```

---

# 1. Goal

Add the complete resource boundary that later rendering tasks will consume.

Task 2 is about:

```text
resolved resource identity
→ injected provider
→ prepared browser-renderable resource
```

It is NOT about drawing.

---

# 2. No Direct Resource Loading

Scene Renderer production code MUST NOT perform:

```text
fetch
XMLHttpRequest
FileReader
filesystem access
node:fs
storage SDK calls
CDN signing
database queries
authorization checks
```

Resource acquisition is delegated to the injected provider.

---

# 3. Resource Identity Source

Provider inputs MUST use current Scene Graph 1.1 resolved identities from:

```text
@app-promo/template-engine
```

Do NOT accept Template Schema bindings.

Do NOT accept raw TemplateV1 resource declarations.

Do NOT infer URLs from IDs.

---

# 4. Provider Contract

Implement the exact canonical public:

```text
SceneRendererResourceProviderV1
```

from `SCENE_RENDERER.md`.

It must contain exactly the documented operations:

```text
prepareImage(...)
prepareVideoFrame(...)
prepareFont(...)
prepareDevice(...)
```

Use exact canonical names/signatures.

Do not add:

```text
prepareAudio
prepareSvg
prepareTexture
loadResource
resolveUrl
```

---

# 5. Async Provider

Provider operations are asynchronous exactly where canonical docs define them.

Use:

```text
Promise<...>
```

according to the canonical contract.

Do NOT convert the Task 1 surface factory to async.

Surface factory remains separate and synchronous.

---

# 6. AbortSignal

If current canonical provider signatures include:

```text
signal?: AbortSignal
```

implement it exactly.

Do not create a second cancellation token abstraction.

Task 2 only passes/represents the signal contract.

Integrated cancellation checkpoints remain Task 9.

---

# 7. Provider Failure Contract

Implement the exact provider-level failure reason/result contract from `SCENE_RENDERER.md`.

Current canonical reason set is expected to include exactly:

```text
unavailable
not_ready
type_mismatch
unsafe_resource
```

Use actual documented names if they differ.

Do NOT add speculative reasons.

---

# 8. Provider Failure Is Not Public Renderer Error Yet

Provider failures are an injected-boundary domain.

Task 2 may implement reusable mapping primitives into public renderer errors, but the provider itself must not fabricate arbitrary public errors unless canonical docs define it that way.

Preserve architecture separation.

---

# 9. Prepared Image Contract

Implement the exact canonical prepared-image contract from `SCENE_RENDERER.md`.

It must provide a browser-renderable drawable compatible with the Canvas 2D image pipeline.

Use exact documented field names.

Do NOT expose:

```text
url
path
storagePath
base64
rawBytes
Blob
File
```

unless the final canonical document explicitly requires a browser-native handle field.

---

# 10. Prepared Image Intrinsic Dimensions

If current canonical contract requires intrinsic:

```text
width
height
```

include them exactly.

They must be:

```text
finite
> 0
```

and represent the drawable's intrinsic render dimensions.

If the canonical prepared handle obtains dimensions structurally from the drawable instead, follow that contract and do not duplicate fields.

Preflight decides.

---

# 11. Prepared Video Frame Contract

Implement the exact canonical prepared-video-frame contract.

Task 2 provider receives already-resolved logical video state, including as documented:

```text
ResolvedMediaSourceV1
requestedPlaybackMs
loop
muted
```

or the exact canonical request shape.

The provider returns a drawable frame/prepared frame contract.

---

# 12. Video Provider Must Not Recompute Engine Timing

Provider MUST NOT calculate:

```text
sceneLocalTimeMs
activeRange offset
startOffsetMs
transition time
animation time
```

Those are engine-owned.

Provider only consumes already-resolved:

```text
requestedPlaybackMs
loop
muted
```

as applicable.

---

# 13. Video Duration / Loop Boundary

Provider/media subsystem may use source duration internally to obtain the requested frame.

Scene Renderer core MUST NOT perform source-duration modulo.

Do not put source-duration logic into Task 2 mapping helpers.

---

# 14. No Stale Frame Contract

A provider unable to supply the requested frame returns the canonical provider failure.

It MUST NOT silently return a previously cached frame for another requested time unless the canonical provider contract explicitly defines that frame as equivalent.

No stale-frame fallback semantics.

---

# 15. Prepared Font Contract

Implement the exact canonical prepared-font contract.

A prepared font must provide the exact renderer-facing family/identity required for Canvas:

```text
ctx.font
```

composition later.

Do NOT assume:

```text
ResolvedFontRefV1.fontId
```

is itself a CSS family.

---

# 16. Font Readiness

Successful:

```text
prepareFont(...)
```

means the font is ready for deterministic Canvas measurement/drawing.

No later implicit browser font loading should be required by Task 4.

If not ready:

provider returns canonical:

```text
not_ready
```

or the exact documented reason.

---

# 17. No System-Font Fallback

Provider failure MUST NOT cause Scene Renderer to guess:

```text
Arial
sans-serif
system-ui
```

unless canonical font preparation explicitly provides a fallback family as the prepared result.

Font fallback selection is already engine-owned.

---

# 18. Prepared Device Asset Contract

Implement exact public:

```text
PreparedDeviceAssetV1
```

as canonicalized during the Scene Graph 1.1 amendment.

Use exact final names from `SCENE_RENDERER.md`.

---

# 19. Prepared Device Frame

Prepared Device asset contains an origin-clean Canvas-compatible:

```text
frameDrawable
```

or exact canonical field name.

It is intended to be drawn over the full Device node local rectangle.

Do not add a frame fit mode.

---

# 20. Prepared Device Screen Geometry

Implement exact:

```text
PreparedDeviceScreenGeometryV1
```

with canonical fields:

```text
xRatio
yRatio
widthRatio
heightRatio
cornerRadiusRatio
```

unless exact names differ in current docs.

---

# 21. Device Geometry Validation

Enforce exact canonical constraints:

```text
all finite

0 <= xRatio < 1
0 <= yRatio < 1

0 < widthRatio <= 1
0 < heightRatio <= 1

xRatio + widthRatio <= 1
yRatio + heightRatio <= 1

0 <= cornerRadiusRatio <= 0.5
```

Do not silently clamp.

Invalid provider result fails validation.

---

# 22. Device Geometry Meaning

Do NOT convert ratios to local pixels in Task 2 unless canonical prepared-resource validation helper explicitly owns such a pure utility.

The canonical meaning remains:

```text
relative to Device node local rectangle
```

Actual draw geometry belongs to Task 6.

---

# 23. Origin-Clean Requirement

Prepared image/video/device drawables MUST satisfy the current canonical origin-clean / Canvas-safe resource requirement.

Renderer must not receive unsafe drawable content that would taint output.

---

# 24. unsafe_resource

When provider reports:

```text
unsafe_resource
```

the reusable mapping primitive maps it exactly according to `SCENE_RENDERER.md`.

Do NOT expose provider URL/origin details.

---

# 25. Provider Mapping — prepareImage

Implement reusable mapping:

```text
unavailable        → resource_unavailable
not_ready          → resource_unavailable
type_mismatch      → resource_type_mismatch
unsafe_resource    → resource_unavailable
unexpected throw   → resource_unavailable
```

Use exact public renderer error code names.

---

# 26. Provider Mapping — prepareVideoFrame

Implement reusable mapping:

```text
unavailable        → video_frame_unavailable
not_ready          → video_frame_unavailable
type_mismatch      → resource_type_mismatch
unsafe_resource    → resource_unavailable
unexpected throw   → video_frame_unavailable
```

---

# 27. Provider Mapping — prepareFont

Implement reusable mapping:

```text
unavailable        → font_unavailable
not_ready          → font_unavailable
type_mismatch      → resource_type_mismatch
unsafe_resource    → resource_unavailable
unexpected throw   → font_unavailable
```

---

# 28. Provider Mapping — prepareDevice

Implement reusable mapping:

```text
unavailable        → resource_unavailable
not_ready          → resource_unavailable
type_mismatch      → resource_type_mismatch
unsafe_resource    → resource_unavailable
unexpected throw   → resource_unavailable
```

---

# 29. Cancellation Mapping

If canonical Task 2 mapping helper is supplied an already-observed shared-signal cancellation state:

map to exactly:

```text
render_cancelled
path: null
```

Cancellation overrides provider failure mapping.

Do NOT invent:

```text
provider_cancelled
resource_cancelled
```

---

# 30. Error Path Inputs

Provider mapping helpers MUST accept or otherwise preserve the exact Scene Graph field path supplied by later rendering code.

Do NOT guess scene/layer indexes internally from IDs.

Later tasks will pass canonical paths such as:

```text
["activeScenes", sceneIndex, "layers", layerIndex, "source"]
["activeScenes", sceneIndex, "layers", layerIndex, "font"]
["activeScenes", sceneIndex, "layers", layerIndex, "device"]
["activeScenes", sceneIndex, "layers", layerIndex, "screenSource"]
```

Use exact current documentation.

---

# 31. Safe Provider Error Messages

Mapped public renderer error messages MUST be:

- deterministic
- safe
- concise

Do not include:

- raw thrown message
- URL
- token
- path
- storage key
- raw provider object
- stack
- cause

---

# 32. Unexpected Provider Throw

If an injected provider operation throws/rejects unexpectedly:

mapping helper catches/maps it only in the eventual invocation wrapper owned by the appropriate resource pipeline.

Task 2 may implement a reusable safe invocation primitive IF the canonical plan assigns it here.

Do not invoke providers globally.

No resource preloading manager.

---

# 33. Prepared Resource Validation

Implement deterministic validation helpers for prepared resources owned by Task 2.

They should reject:

- null/undefined invalid success payload
- wrong drawable shape where structurally testable
- non-finite/inconsistent intrinsic dimensions where canonical
- invalid Device geometry
- missing font family/identity
- malformed video frame handle

Use exact renderer error mapping documented for invalid prepared provider results.

---

# 34. Type Mismatch

A prepared/provider result incompatible with the requested resource category maps to:

```text
resource_type_mismatch
```

where canonical docs say so.

Do not coerce:

- image to video
- video to image
- audio into visual resource
- device frame into ordinary image identity automatically

---

# 35. No Scene Graph Mutation

Provider preparation and validation MUST NOT mutate:

```text
ResolvedMediaSourceV1
ResolvedFontRefV1
ResolvedDeviceRefV1
ResolvedSceneGraphV1
```

Add focused regression tests.

---

# 36. No Prepared Handle Mutation Requirement

Task 2 does NOT need to deep-freeze provider-returned browser handles.

Renderer borrows prepared resources.

Do not mutate them.

---

# 37. Resource Lifetime

Public contract/documented ownership remains:

```text
provider/caller owns persistent prepared resources
renderer borrows them for a render call
```

Scene Renderer must not:

```text
close()
dispose()
revokeObjectURL()
```

provider-owned persistent resources.

---

# 38. No Cache Ownership

Task 2 MUST NOT add global resource cache.

Provider may cache internally outside Scene Renderer contract.

Scene Renderer package does not own:

- project cache
- user cache
- media cache
- URL cache

---

# 39. No Resource Dedup Scheduler

Task 2 does not implement integrated batching/dedup of multiple graph resource requests.

That belongs to later pipeline optimization if canonical.

Keep provider contract stateless.

---

# 40. Browser Type Boundary

Use browser-native structural handle types only where canonical docs require them.

Do not make tests depend on a real DOM.

Use small structural interfaces/fakes where the architecture supports them.

---

# 41. Public Exports After Task 2

Package root may now additionally export the public Task 2 contracts that canonical docs expose:

```text
SceneRendererResourceProviderV1
prepared resource contracts
provider failure/result contracts
```

Do NOT export internal:

- provider mapping helpers
- prepared-resource validators
- safe invocation helpers

unless canonical docs explicitly mark them public.

---

# 42. No Full Render Input Yet

Do NOT implement/export:

```text
SceneRendererRenderInputV1
```

Task 9 owns it.

---

# 43. No Public Operational Renderer Yet

Do NOT implement/export:

```text
renderSceneGraphToCanvasV1
```

Task 9 owns it.

---

# 44. No Node Renderers

Do NOT implement:

- text renderer
- image renderer
- video renderer
- shape renderer
- device renderer
- card renderer
- effect renderer

---

# 45. No Surface Composition

Do NOT allocate temporary scene surfaces as part of a rendering pipeline.

Task 1 only defined the factory contract.

Task 8/9 own actual surface use/composition.

---

# 46. No Text Layout

No:

- wrapping
- grapheme layout
- ellipsis
- shrink
- caret rendering

Task 4 owns them.

---

# 47. No Transitions

No:

- fade
- slide
- wipe
- zoom
- blur
- push

Task 8 owns them.

---

# 48. No Audio

Do not prepare/play audio.

There is no:

```text
prepareAudio
```

operation.

Scene Renderer is visual only.

---

# 49. No Template Engine Recompute

Provider contracts receive resolved identities/state.

Do NOT add:

- activeRange logic
- sceneLocalTime logic
- video offset logic
- Device playback logic
- font fallback logic

---

# 50. Test Organization

Add focused Task 2 tests.

Prefer conceptual files such as:

```text
resource-provider-contracts.test.ts
prepared-resource-validation.test.ts
provider-error-mapping.test.ts
public-api-task2.test.ts
```

Follow repository conventions.

---

# 51. Provider Contract Tests

Verify exact operations only:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

No extra operation.

---

# 52. Provider Failure Reason Tests

Verify exact reason union.

Unknown reason must not pass strict validation if provider result is runtime-validated.

No extensible arbitrary string.

---

# 53. Mapping Matrix Tests

Cover every operation × reason pair.

At minimum all:

```text
4 operations
×
4 provider reasons
```

plus unexpected throw/rejection mapping behavior where owned.

No ambiguous mappings.

---

# 54. Cancellation Mapping Test

Verify observed abort state maps to:

```text
render_cancelled
path: null
```

and overrides resource-specific error mapping.

---

# 55. Error Path Tests

Verify caller-supplied graph-field path is preserved exactly in mapped public errors.

Numeric indexes remain numbers.

Do not stringify.

---

# 56. Safe Message Tests

Ensure raw provider secret/error content does not appear in mapped:

```text
message
```

or enumerable error fields.

---

# 57. Prepared Image Validation Tests

Cover canonical valid/invalid cases.

If intrinsic dimensions are part of the contract:

```text
finite positive accepted
zero rejected
negative rejected
NaN/Infinity rejected
```

---

# 58. Prepared Video Frame Validation Tests

Cover canonical valid/invalid frame handle shape.

No playback-time recomputation.

---

# 59. Prepared Font Validation Tests

At minimum:

```text
valid prepared font accepted
empty/invalid renderer font identity rejected
```

Use exact canonical field rules.

No system fallback.

---

# 60. Device Geometry Tests

Cover exact boundaries:

```text
xRatio = 0
yRatio = 0
widthRatio = 1 where valid
heightRatio = 1 where valid
cornerRadiusRatio = 0
cornerRadiusRatio = 0.5
```

Reject:

```text
negative
> allowed range
non-finite
x + width > 1
y + height > 1
```

---

# 61. Device Prepared Asset Tests

Verify:

- valid frame drawable + geometry accepted
- missing frame rejected
- invalid geometry rejected

No screen playback logic here.

---

# 62. No Mutation Tests

Pass frozen or deep-cloned resolved identities into provider validation/mapping helpers.

Verify no mutation.

---

# 63. Public API Boundary Tests

After Task 2 package root should expose only intended Task 1 + Task 2 public contracts.

Confirm NOT exported:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
internal validators
internal error mapping helpers
```

---

# 64. Dependency Boundary

Production source must still NOT import:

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

---

# 65. No New External Dependencies

Expected:

```text
none
```

Use TypeScript + existing workspace dependencies.

Do not add:

- image libraries
- video libraries
- font libraries
- Canvas libraries
- validation libraries

unless current package already canonically requires one.

---

# 66. Manifest / Lockfile

If no dependency change is needed:

```text
package.json
pnpm-lock.yaml
```

should remain unchanged.

Do not churn lockfile.

---

# 67. Determinism

Task 2 code must not use:

```text
Date.now
performance.now
Math.random
devicePixelRatio
ambient locale
```

No hidden nondeterminism.

---

# 68. Security

No:

```text
eval
Function
innerHTML
raw SVG injection
fetch
filesystem
remote script
```

Prepared handles are treated as opaque browser-safe resources.

---

# 69. Logging

No production logging of provider errors/resources.

No:

```text
console.log
console.error
```

for caller/provider payloads.

---

# 70. Scene Graph 1.1

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

No Scene Graph changes in Task 2.

---

# 71. Existing Task 1 Regressions

All 22 current Scene Renderer Task 1 tests must remain green.

Do not weaken foundation contracts.

---

# 72. Template Engine Regressions

All Template Engine tests remain green.

Current baseline:

```text
419 tests
```

Report final actual count.

---

# 73. Template Schema Regressions

All Template Schema tests remain green.

Current baseline:

```text
470 tests
```

---

# 74. Quality Gates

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

Report exact counts.

---

# 75. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary check

Report exact result.

---

# 76. CURRENT_STATE Update

After Task 2 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 — Scene Renderer
Implementation: In Progress

Task 1 — Complete
Task 2 — Complete

Next:
Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline
```

Use exact canonical Task 3 title from `PHASE_3_SCENE_RENDERER.md`.

---

# 77. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless implementation uncovers a genuine contradiction.

If a genuine contradiction exists:

```text
STOP.
Do not silently rewrite architecture.
Report it.
```

---

# 78. Scope Check

Before completion confirm Task 2 did NOT implement:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
node renderers
text layout
matrix application pipeline
clipping pipeline
scene surfaces
transition compositor
integrated cancellation
target commit
audio playback
React/Next
Headless Chromium
FFmpeg
DB/storage/queue/billing
```

---

# 79. Completion Gate

Task 2 is complete only if:

```text
[ ] preflight passed
[ ] provider ownership exact
[ ] SceneRendererResourceProviderV1 implemented
[ ] exactly four canonical provider operations
[ ] provider async/signal contract exact
[ ] provider failure/result contract exact
[ ] prepared image contract exact
[ ] prepared video-frame contract exact
[ ] prepared font contract exact
[ ] PreparedDeviceAssetV1 exact
[ ] PreparedDeviceScreenGeometryV1 exact
[ ] Device geometry validation exact
[ ] origin-clean/safe-resource boundary preserved
[ ] provider reason union exact
[ ] image mapping exact
[ ] video mapping exact
[ ] font mapping exact
[ ] device mapping exact
[ ] cancellation override exact
[ ] graph-field path preservation exact
[ ] safe error messages
[ ] no raw provider error leakage
[ ] prepared resource validation deterministic
[ ] no resolved identity mutation
[ ] resource ownership/lifetime preserved
[ ] no global cache
[ ] no direct network/filesystem
[ ] no template-schema dependency
[ ] public Task 2 exports correct
[ ] internal helpers not exported
[ ] SceneRendererRenderInputV1 NOT implemented
[ ] renderSceneGraphToCanvasV1 NOT implemented
[ ] no node rendering
[ ] no text layout
[ ] no transitions
[ ] no audio provider/playback
[ ] Task 1 regressions pass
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
[ ] no unexpected dependency/lockfile churn
[ ] CURRENT_STATE updated
[ ] Task 3 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 2 preflight passed.

## Resource Provider

Report:

- exact provider type
- four operations
- async/signal behavior
- ownership boundary

## Prepared Image

Report exact public contract and validation.

## Prepared Video Frame

Report exact public contract and confirm no playback recomputation.

## Prepared Font

Report exact public contract and readiness semantics.

## Prepared Device

Report:

- PreparedDeviceAssetV1
- PreparedDeviceScreenGeometryV1
- ratio constraints
- ownership

## Provider Failure Mapping

Report exact mapping matrix for:

- image
- video
- font
- device
- cancellation override
- graph path preservation

## Public Package Boundary

List Task 2 public exports.

Confirm these are still absent:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

## Tests

Report:

- Scene Renderer test file count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 2 regressions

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

Expected external dependencies:

```text
none
```

## Scope Check

Confirm Task 3+ and Task 9 functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 2 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 2 complete. Task 3 may begin.**

or:

**Phase 3 Task 2 incomplete. Do not begin Task 3.**

Do not begin Task 3 automatically.
