# Codex Task — Phase 3 Documentation Foundation
## Scene Renderer V1 Architecture & Implementation Plan

Phase 2 is complete.

Verified closure state:

```text
Phase 2: COMPLETE
Blocker: 0
High: 0
Medium: 0
Low: 0

SCENE_GRAPH_VERSION = "1.0"

Template Engine tests: 408 passed
Template Schema tests: 470 passed
Repository tests: 973 passed
Typecheck: 17/17
Build: 17/17
```

Phase 3 implementation has NOT started.

This task is DOCUMENTATION ONLY.

Do NOT write Scene Renderer implementation code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
5. `ARCHITECTURE.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/architecture/SCENE_ENGINE.md`
8. `docs/plans/PHASE_2_SCENE_ENGINE.md`
9. `packages/template-engine/src/index.ts`
10. public Scene Graph/runtime contracts exported by `@app-promo/template-engine`
11. existing `packages/scene-renderer` workspace marker/package metadata only
12. repository package/build/test conventions only as needed

Do not load unrelated billing, database, storage, queue, admin, SEO or deployment documentation.

---

# Goal

Create the canonical Phase 3 Scene Renderer documentation BEFORE implementation.

Create:

```text
docs/architecture/SCENE_RENDERER.md
docs/plans/PHASE_3_SCENE_RENDERER.md
```

Update:

```text
docs/index.md
docs/plans/CURRENT_STATE.md
```

Do NOT create renderer source code in this task.

---

# 1. Phase 3 Scope

Phase 3 is:

```text
Scene Renderer V1
```

It consumes:

```text
ResolvedSceneGraphV1
```

and draws browser-visible visual output.

It MUST NOT consume:

```text
TemplateV1
TemplateRuntimeContextV1
CompiledTemplateV1 internals
raw project/user state
Brand Kit
```

---

# 2. Canonical Dependency Direction

Document exactly:

```text
template-schema
→ template-engine
→ scene-renderer
```

`scene-renderer` may depend on:

```text
@app-promo/template-engine
```

for public resolved contracts/types.

It MUST NOT depend directly on:

```text
@app-promo/template-schema
```

for renderer semantics unless a narrowly justified public type import is unavoidable and explicitly documented.

Preferred rule:

> The renderer knows only the resolved Scene Graph contract.

---

# 3. Renderer MUST NOT Recompute Engine Semantics

Document as a hard architectural rule.

Scene Renderer MUST NOT recompute:

- runtime input/default resolution
- theme resolution
- font fallback selection
- aspect variant selection
- duration variant selection
- scene timing
- active scene selection
- sceneLocalTimeMs
- animation keyframe evaluation
- easing
- activeRange
- typewriter
- group traversal
- parent/child world transform
- group opacity
- group blur
- layer z-order
- transition progress
- video requestedPlaybackMs
- audio fades/gain

Renderer consumes resolved values.

---

# 4. Browser-First V1

Canonical Phase 3 V1 rendering backend:

```text
Browser Canvas 2D
```

The Scene Renderer is:

- browser-first
- framework-agnostic
- React-independent
- Next-independent
- renderer-neutral relative to app/business logic
- designed so the SAME browser renderer can later run inside Headless Chromium for export parity

Do NOT implement Headless Chromium in Phase 3.

---

# 5. Why Canvas 2D V1

Document:

- one unified 2D drawing surface
- direct compatibility with resolved affine matrix
- straightforward image/video frame composition
- clipping/masks
- text rendering
- offscreen scene surfaces for transitions
- usable in normal browser and future Headless Chromium

Phase 3 V1 does NOT require:

```text
WebGL
Three.js
PixiJS
```

Do not add those technologies to the plan.

---

# 6. No React Dependency

`packages/scene-renderer` MUST NOT depend on:

```text
react
react-dom
next
```

App/UI layers may wrap renderer later.

Renderer core remains standalone.

---

# 7. Renderer Public Input

Canonical primary renderer input:

```text
ResolvedSceneGraphV1
```

plus:

```text
render target
prepared/resource provider
```

The architecture document MUST define the exact public renderer API family and reject competing APIs.

Do not leave:

```text
renderScene()
renderFrame()
createRenderer()
```

as unresolved alternatives.

---

# 8. Canonical Public API Direction

The documentation should converge on one API family conceptually equivalent to:

```text
renderSceneGraphToCanvasV1({
  graph,
  target,
  resourceProvider
})
```

The exact TypeScript signature MUST be finalized in `SCENE_RENDERER.md`.

It may be async if resource acquisition requires async provider calls.

Do not leave sync-vs-async ambiguous.

---

# 9. Resource Loading Boundary

Scene Graph contains managed resource identities, not URLs/bytes.

Scene Renderer MUST NOT infer:

- filesystem path
- storage path
- CDN URL
- private URL
- authentication token

from IDs.

Define an injected:

```text
SceneRendererResourceProviderV1
```

or equivalent exact canonical contract.

---

# 10. Resource Provider Ownership

The provider may translate managed resolved identities into browser-renderable handles.

The provider is supplied by caller/application infrastructure.

Renderer does NOT own:

- database
- storage provider
- authorization
- entitlement
- object storage
- CDN signing
- project ownership

Those occur before/in the provider boundary.

---

# 11. Resource Provider Exact Categories

Based on CURRENT public Scene Graph types, the docs MUST define exact resource operations needed for:

- image source
- video frame/source at requested playback position
- font
- device asset/frame metadata

Do not invent additional resource types unless required by actual resolved node contracts.

---

# 12. Image Render Handle

Define an exact browser renderer handle concept for image drawing.

It must be compatible with Canvas 2D drawImage semantics.

Do not expose storage URLs in renderer output.

The provider may internally use browser resource mechanisms, but renderer contract operates on prepared drawable handles.

---

# 13. Video Render Handle

Video is special because Scene Graph already provides:

```text
requestedPlaybackMs
loop
muted
```

The resource/media provider is responsible for source-duration-aware playback/frame acquisition.

Scene Renderer MUST NOT recompute modulo looping.

The exact provider API must make this boundary explicit.

---

# 14. Font Render Handle

`ResolvedFontRefV1` is renderer-neutral identity.

Provider must return a browser-safe font rendering identity/handle after ensuring the font is ready.

Define exact V1 contract.

Renderer MUST NOT use:

```text
fontId
```

as CSS family automatically.

No guessed font family.

---

# 15. Device Render Asset

`ResolvedDeviceRefV1` must be translated by provider to exact render data.

The documentation MUST define what a prepared device asset contains.

At minimum review whether renderer needs:

- frame drawable
- intrinsic frame dimensions
- normalized or local screen-content rectangle
- optional corner radius/mask metadata

Do not leave this conceptual before implementation.

Use the current project/device-library architecture where documented.

If CURRENT repo does not yet define enough device asset metadata:

record a Phase 3 documentation Blocker rather than inventing implementation behavior silently.

---

# 16. Canvas Coordinate Contract

Canonical canvas logical coordinate system:

```text
origin = top-left
+X = right
+Y = down
```

Renderer consumes:

```text
graph.canvas.width
graph.canvas.height
```

as logical canvas dimensions.

---

# 17. Backing Store Policy

Phase 3 V1 canonical render target should render at graph logical dimensions.

Do NOT silently apply:

```text
devicePixelRatio
DPI
export scaling
4K scaling
```

inside Scene Renderer V1.

Preview UI may scale canvas with CSS externally.

Export resolution scaling belongs to a later export/render pipeline unless canonical architecture says otherwise.

---

# 18. Clear Behavior

Define exact pre-frame behavior.

Recommended canonical V1:

```text
clear the full canvas to transparent
```

before rendering graph content.

Do not invent an implicit background color.

Template visuals are responsible for background layers.

The final documentation MUST make this normative.

---

# 19. Canvas State Isolation

Each node draw must use deterministic state isolation.

Canonical pattern:

```text
ctx.save()
apply node transform/state
draw node
ctx.restore()
```

No state leakage between nodes.

The documentation MUST require reset/restore of:

- transform
- alpha
- filter
- clip
- text state
- compositing mode

where applicable.

---

# 20. Matrix Mapping

Canvas 2D transform mapping must use the existing:

```text
Matrix2DV1 { a,b,c,d,tx,ty }
```

with:

```text
ctx.setTransform(a,b,c,d,tx,ty)
```

or mathematically exact equivalent.

Do NOT reconstruct group or anchor transforms.

---

# 21. Common Node State

Renderer applies resolved:

```text
width
height
worldTransform
opacity
blur
```

from Scene Graph.

No TemplateV1 lookup.

---

# 22. Common Blur

The documentation MUST define how common resolved node blur maps to Canvas 2D.

Canonical V1 direction:

```text
ctx.filter = blur(<logical px>)
```

with exact zero/nonzero behavior.

Decide and document:

- logical-pixel unit
- zero blur → `"none"`
- finite range already guaranteed by engine
- interaction with effect-layer glow blur

Do not leave it ambiguous.

---

# 23. Opacity

Map resolved:

```text
opacity
```

to Canvas 2D alpha.

Do not treat:

```text
opacity = 0
```

as absent node.

Renderer still follows draw order; drawing with zero alpha is semantically valid.

---

# 24. Draw Order

Within one active scene, render:

```text
activeScene.layers[]
```

exactly in array order.

Do NOT sort again.

Template Engine already resolved:

```text
zIndex
original scene index
```

semantics.

---

# 25. Group Boundary

Renderer has NO GroupLayer support.

No group traversal.

No group node.

If a group-like node reaches renderer despite strict graph contract, treat it as invalid renderer input/invariant failure.

---

# 26. Scene Rendering Surfaces

Transitions may require rendering active scenes separately.

Define exact V1 strategy:

```text
each active scene is rendered to an isolated full-size offscreen scene surface
```

then transition compositor combines those scene surfaces into final target.

This prevents per-node transition logic.

The documentation MUST make this canonical.

---

# 27. Offscreen Surface Abstraction

Do not assume `OffscreenCanvas` is universally available.

Define an exact:

```text
SceneRendererSurfaceFactoryV1
```

or equivalent abstraction for full-size temporary Canvas 2D surfaces.

A default browser implementation may use:

- `OffscreenCanvas` when intentionally supported, OR
- `HTMLCanvasElement`

but the canonical API must not leave surface creation undefined.

---

# 28. One Active Scene

When:

```text
graph.transition == null
activeScenes.length == 1
```

render that scene surface to target at:

```text
0,0
```

with full opacity and no transition transform.

---

# 29. Two Active Scenes

When:

```text
graph.transition != null
activeScenes.length == 2
```

the active scene order is already:

```text
from
to
```

Renderer MUST preserve it.

Do not infer scene identity from IDs.

---

# 30. Transition Inputs

Renderer uses:

```text
transition.type
transition.rawProgress
transition.easedProgress
```

Do NOT recompute easing.

Transition rendering semantics MUST use canonical progress field explicitly documented per transition.

Normally use:

```text
easedProgress
```

for visual motion/alpha.

If raw progress is needed for any effect, document exactly why.

---

# 31. Transition Semantics Must Be Fully Defined

`SCENE_RENDERER.md` MUST provide exact V1 compositor semantics for all six transition types:

```text
fade
slide
wipe
zoom
blur
push
```

No type may remain "implementation-defined".

For each type define:

- from-scene transform/alpha/filter
- to-scene transform/alpha/filter
- clip region if any
- direction
- constants
- progress source (`rawProgress` or `easedProgress`)
- exact behavior at progress 0
- exact limiting behavior approaching 1

---

# 32. Canonical Transition Direction

Because current TransitionV1 has no direction field, Phase 3 MUST choose one canonical default direction.

Use:

```text
leftward progression
```

meaning incoming scene enters from the right for horizontal motion transitions.

Document exactly.

Do not infer direction from locale.

---

# 33. Fade Transition

Canonical V1:

```text
p = easedProgress

from alpha = 1 - p
to alpha   = p
```

Both full-canvas at identity transform.

Document exact compositing order.

---

# 34. Slide Transition

Canonical V1 distinction from push:

```text
from scene remains stationary
to scene translates from +canvasWidth → 0
```

with:

```text
toX = (1-p) * canvasWidth
```

Incoming scene drawn over the from scene.

No from-scene translation.

---

# 35. Push Transition

Canonical V1:

```text
fromX = -p * canvasWidth
toX   = (1-p) * canvasWidth
```

Both scenes move leftward together.

---

# 36. Wipe Transition

Canonical V1:

- draw from scene normally
- reveal to scene from left to right
- clip width:

```text
p * canvasWidth
```

No alpha fade unless explicitly documented.

---

# 37. Zoom Transition

Define exact V1 constants rather than "slight zoom".

Recommended canonical rule:

```text
fromScale = 1 - 0.05*p
fromAlpha = 1 - p

toScale   = 1.05 - 0.05*p
toAlpha   = p
```

Both scale around canvas center.

If repository architecture already contains different constants, use those.

Do not leave constants unresolved.

---

# 38. Blur Transition

Define exact V1 rule.

Recommended canonical direction:

```text
fromBlurPx = 20 * p
fromAlpha  = 1 - p

toBlurPx   = 20 * (1-p)
toAlpha    = p
```

full-canvas identity transforms.

Use logical canvas pixels.

If a different blur maximum is selected, it MUST be one explicit constant in the architecture doc.

Do not leave blur amount implementation-defined.

---

# 39. Transition Endpoint Reality

Because engine transition windows are half-open, renderer normally receives:

```text
0 <= progress < 1
```

during active transition.

At exact end:

```text
transition = null
```

and only destination scene exists.

Renderer MUST NOT require receiving progress 1 to reach final state.

---

# 40. Text Rendering Ownership

Scene Renderer owns browser text layout/drawing.

Template Engine already resolved:

- visibleText
- font identity
- font size
- font weight
- line height
- letter spacing
- alignment
- vertical alignment
- overflow mode
- maxLines
- minFontSize
- color
- local bounds

Renderer MUST NOT change text content/typewriter state.

---

# 41. Text Layout Algorithm Must Be Normative

`SCENE_RENDERER.md` MUST define exact V1 algorithm for:

```text
hard line breaks
soft wrapping
long-token fallback
letterSpacing
lineHeight
horizontal alignment
vertical alignment
maxLines
clip
ellipsis
shrink
```

Do NOT leave text layout to browser default behavior.

---

# 42. Text Segmentation for Layout

Choose and document an exact strategy.

Recommended V1:

- `\n` = hard break
- soft wrapping uses whitespace-preserving tokenization
- if one token cannot fit, break by grapheme clusters
- grapheme segmentation uses:
  `Intl.Segmenter("und", { granularity: "grapheme" })`

Do not normalize Unicode content.

---

# 43. Letter Spacing

Canvas 2D native letterSpacing support is not sufficiently universal for canonical behavior.

Define renderer-managed letter-spacing measurement/drawing algorithm.

Do not rely on browser-specific `ctx.letterSpacing` unless supported baseline is explicitly locked and tested.

---

# 44. Text Width Measurement

Define exact measurement:

```text
measureText
+
manual letterSpacing contribution
```

for canonical grapheme sequences.

No DOM text measurement.

---

# 45. Line Height Units

Inspect CURRENT resolved Text node public contract and determine exact meaning/unit of:

```text
lineHeight
```

Do NOT guess.

If current Scene Engine documentation does not make the unit precise enough for renderer implementation:

record a documentation Blocker in this task's report rather than silently choosing.

---

# 46. Vertical Alignment

Define exact placement inside local `[0,width] × [0,height]` box for:

```text
top
middle
bottom
```

using total rendered line-block height.

---

# 47. Horizontal Alignment

Define exact per-line placement for:

```text
left
center
right
```

inside local width.

---

# 48. Clip Overflow

For:

```text
overflow = "clip"
```

use exact local node rectangle clip.

Define interaction with maxLines.

---

# 49. Ellipsis Overflow

Define exact canonical ellipsis string:

```text
…
```

U+2026.

Define deterministic truncation:

- only last allowed visible line receives ellipsis
- remove graphemes until line + ellipsis fits
- do not split grapheme
- if ellipsis alone does not fit, render as much canonical behavior as explicitly decided

No `"..."` unless architecture chooses it explicitly.

---

# 50. Shrink Overflow

Define exact algorithm.

Recommended V1:

1. start at resolved `fontSize`
2. determine minimum:
   - use `minFontSize` when non-null
   - if null, define one exact canonical fallback in docs
3. find largest font size that fits width/height/maxLines
4. deterministic binary search or bounded integer/fraction search with explicitly documented precision
5. if minimum still does not fit, clip at minimum size

Do not leave `minFontSize = null` semantics unresolved.

---

# 51. Text Cursor Visual

Scene Graph provides:

```text
cursorVisible
```

but not a cursor glyph/style unless current contract says otherwise.

Phase 3 docs MUST decide whether Scene Renderer V1:

- renders a canonical cursor glyph/shape, OR
- does not render cursor visual until a later contract supplies style.

Do not silently invent.

If current product requirement requires visible typewriter cursor, define exact V1 cursor:
recommended simple vertical caret at end of visible text.

Specify width/height/color/placement.

---

# 52. Image Fit

Define exact Canvas 2D semantics for:

```text
cover
contain
fill
```

using drawable intrinsic dimensions and local node bounds.

No CSS object-fit dependency.

---

# 53. Image Masks

Inspect exact:

```text
ResolvedImageMaskV1
```

public shape.

Define Canvas clip path semantics for every current mask variant.

No mask variant may remain undefined.

---

# 54. Image borderRadius

Define interaction/order between:

```text
borderRadius
mask
```

If both are allowed by resolved contract, architecture MUST define precedence/composition.

Do not guess in implementation.

---

# 55. Video Rendering

Video node rendering uses provider-supplied drawable at:

```text
requestedPlaybackMs
```

with:

```text
loop
muted
```

information available to provider/media subsystem as needed.

Renderer uses same fit/mask semantics as canonical video contract.

Do NOT recompute playback position.

---

# 56. Video Frame Availability

Define exact behavior if provider cannot synchronously/temporally provide the requested frame.

Renderer public error contract must distinguish:

- resource unavailable/not ready
- invalid renderer input/invariant
- unsupported environment

Do not draw stale previous frame silently unless canonical docs explicitly choose that.

---

# 57. Shape Rendering

Inspect exact resolved Shape node variants/fields.

Define exact Canvas 2D geometry for:

```text
rectangle
ellipse
line
```

including:

- fill behavior
- stroke behavior
- stroke width
- corner radius
- line endpoint convention

Do not leave line geometry ambiguous.

---

# 58. Card Rendering

Define exact draw order:

```text
shadow
background
border
```

or canonical alternative.

Define each current:

```text
shadowPreset
```

exactly in logical pixels:

```text
none
sm
md
lg
glow
```

No preset may be implementation-defined.

---

# 59. Device Rendering

Device node must draw:

1. screen content in the device screen region
2. device frame/chrome in the canonical order defined by prepared device asset

The exact screen clipping geometry must be documented.

No raw markup execution.

---

# 60. Effect Rendering

Inspect exact:

```text
ResolvedEffectV1
```

shape and fields.

Define exact V1 Canvas semantics for:

```text
glow
grain
dotPattern
gridPattern
```

No effect variant may remain conceptual.

---

# 61. Deterministic Grain

If grain requires procedural randomness:

use persisted effect seed.

Define one exact deterministic PRNG algorithm for Phase 3.

Do NOT use:

```text
Math.random()
```

Recommended: one documented 32-bit deterministic PRNG algorithm.

The docs MUST name/formalize it.

---

# 62. Effect Resource Independence

Effects should not require remote resources unless the resolved effect contract explicitly references one.

No hidden texture download.

---

# 63. Common Blur vs Effect Glow

Preserve separation:

```text
node.blur
```

= common resolved blur applied to entire node draw

while:

```text
effect.blur
```

inside glow effect payload remains effect-specific.

Define exact Canvas state/order so they are not accidentally merged.

---

# 64. Scene Surface Isolation

Every scene surface render begins from transparent clear state.

No prior frame residue.

---

# 65. Main Target Isolation

Every final render begins with deterministic target clear.

No previous frame residue.

---

# 66. Render Error Contract

Create a canonical Scene Renderer result/error model.

Do NOT reuse TemplateEngineError blindly if renderer failures are a different domain.

Define exact stable Phase 3 renderer error codes before code.

Examples/categories to consider:

```text
invalid_scene_graph
resource_unavailable
resource_type_mismatch
font_unavailable
video_frame_unavailable
unsupported_canvas_environment
renderer_invariant_violation
```

Do NOT finalize names casually; inspect architecture conventions and make one exact stable set.

---

# 67. Renderer Error Safety

Public renderer errors MUST NOT expose:

- storage URL/token
- filesystem path
- raw media
- stack traces
- provider private errors

Define safe error shape.

---

# 68. Resource Provider Errors

Define mapping from provider/internal failure into renderer error.

No arbitrary thrown provider object should escape public renderer API.

---

# 69. Input Validation

Renderer receives a strict:

```text
ResolvedSceneGraphV1
```

Use the existing Template Engine public runtime schema to validate caller graph at public boundary if canonical architecture chooses runtime validation.

Do not rebuild Scene Graph schema.

---

# 70. Invalid Graph Behavior

A malformed graph should fail closed.

Do NOT partially render structurally invalid graph.

Exact behavior must be documented.

---

# 71. Async vs Sync Decision

Finalize exact API behavior.

Because resource provider operations may be asynchronous, recommended canonical V1 public API is:

```text
async
```

returning a structured result.

Document that drawing begins only after required resources for the current graph are ready, unless provider contract supports preloaded synchronous handles.

Do not leave ambiguity.

---

# 72. No Direct Network

Even if public render API is async, Scene Renderer core must not call:

```text
fetch
XMLHttpRequest
filesystem
storage SDK
```

It calls only injected provider interfaces.

---

# 73. Cancellation

Decide Phase 3 V1 cancellation behavior.

Recommended:

support optional:

```text
AbortSignal
```

for async resource preparation/render.

If included, define stable cancellation error.

If excluded from Phase 3 V1, state explicitly.

Do not leave unresolved.

---

# 74. Render Target Ownership

Define whether renderer:

- mutates/draws into caller-provided canvas/context
- creates returned canvas

Recommended canonical V1:

> Caller supplies target Canvas 2D surface/context.

This avoids framework coupling.

Finalize exact contract.

---

# 75. Target Dimension Validation

Renderer should validate target logical backing dimensions against:

```text
graph.canvas
```

Define exact behavior if mismatched.

Recommended:
fail with renderer input error rather than silently scale.

Preview CSS scaling stays outside renderer.

---

# 76. Audio Boundary

Scene Renderer is VISUAL.

It MUST NOT play/mix graph audio.

`graph.audio` is ignored by visual draw API except it remains part of validated graph.

Audio preview/playback/export belongs to a later media/playback/export layer.

Document explicitly.

---

# 77. Accessibility Boundary

Canvas output itself is not semantic DOM.

Accessibility for editor controls/public UI belongs to app layer.

Renderer should not invent hidden DOM overlays in V1.

---

# 78. Browser Support Baseline

Document a browser capability baseline in terms of required APIs, not marketing browser versions unless repository already defines supported versions.

At minimum inspect need for:

```text
CanvasRenderingContext2D
Intl.Segmenter
createImageBitmap/CanvasImageSource variants as chosen
ctx.filter
```

If a required API lacks acceptable fallback, define renderer unsupported-environment error.

---

# 79. Visual Determinism

Same:

```text
ResolvedSceneGraphV1
prepared resources
renderer version/environment
```

must produce deterministic draw command behavior.

Do not use:

- current time
- randomness except deterministic effect seed
- locale
- devicePixelRatio
- DOM layout measurements

---

# 80. Preview / Export Parity Principle

Canonical future principle:

> Browser preview and future Headless Chromium export must use the SAME Scene Renderer implementation.

Do not create separate preview rendering semantics.

Headless Chromium/export orchestration remains outside Phase 3.

---

# 81. No Render Cache in Phase 3

Product render-cache fingerprinting is not Scene Renderer responsibility.

No cross-frame global cache keyed by project/user.

Provider may cache resource handles according to its own contract.

Renderer-owned caches must be bounded and documented if any.

---

# 82. Resource Lifetime

Define who owns disposal/lifetime of provider-returned:

- image handles
- video handles
- font handles
- device assets
- offscreen surfaces

Recommended:
caller/provider owns persistent resource lifetime; renderer owns and releases temporary scene surfaces per render or via documented pool.

Finalize in docs.

---

# 83. State Leakage Tests Plan

Phase 3 plan must require tests proving:

- node canvas state cannot leak to next node
- scene surface state cannot leak to another scene
- prior frame content cannot remain after next frame
- transition filters/transforms reset

---

# 84. Visual Snapshot Strategy

Phase 3 needs renderer regression tests.

Do NOT depend on manual screenshots alone.

Define a deterministic V1 strategy.

Recommended layers:

1. unit tests for layout/math/commands
2. browser integration render tests
3. deterministic image snapshot or pixel-hash/golden PNG tests in a pinned browser environment

Do not implement snapshots in this documentation task.

---

# 85. Golden Asset Policy

If golden images will exist:

- small
- purpose-specific
- version-controlled
- generated only from deterministic fixtures
- update requires explicit review

Do not store large media artifacts.

---

# 86. Cross-Platform Font Snapshot Risk

Document that font rasterization can differ across environments.

For strict image snapshots, use:

- approved self-hosted/pinned test font
- pinned browser environment
- exact resource provider fixture

Do not snapshot using arbitrary system fonts.

---

# 87. Scene Renderer Security Boundary

Document hard prohibitions:

- no eval
- no Function constructor
- no HTML execution
- no SVG script execution
- no remote script
- no template-controlled dynamic import
- no filesystem path execution
- no raw untrusted markup rendering

---

# 88. SVG / Device Assets

If device/resource provider returns SVG-derived drawable, it must be prepared/sanitized outside renderer or rasterized into safe CanvasImageSource.

Renderer MUST NOT insert arbitrary SVG markup into DOM.

---

# 89. Tainted Canvas Boundary

Resource provider must provide CORS/same-origin-safe drawable resources suitable for canvas use.

Define provider responsibility.

Renderer error should fail safely if drawing/exportability cannot be guaranteed where detectable.

Do not expose private URLs.

---

# 90. Text Injection Safety

Script-like text is drawn as glyph data only.

Never assign TextLayer content to:

```text
innerHTML
```

Canvas text drawing only.

---

# 91. Performance Scope

Phase 3 renderer should support interactive preview architecture, but documentation MUST NOT invent an arbitrary hard FPS guarantee.

Use:

- deterministic draw complexity
- no avoidable allocations in hot loops where practical
- resource provider caching
- reusable temporary surfaces if bounded

Actual performance thresholds should be measured later.

---

# 92. Canvas Save/Restore Discipline

Plan must require strict save/restore balancing tests.

Unbalanced Canvas state is a correctness bug.

---

# 93. Scene Surface Count

At most:

```text
2 active visual scene surfaces
```

are needed by current Scene Graph transition contract.

Plan may exploit this.

Do not allocate one surface per all template scenes.

---

# 94. No Timeline Ownership

Renderer renders exactly the graph it receives.

No scheduler.

No playback clock.

No "next frame" calculation.

Preview controller outside renderer calls Template Engine + Scene Renderer with desired logical time.

---

# 95. Future Preview Controller Boundary

Document future conceptual flow:

```text
playback/controller time
→ template-engine.resolveSceneGraphAtTime()
→ scene-renderer.renderSceneGraphToCanvasV1()
```

Scene Renderer does not call Template Engine with time itself unless the architecture intentionally defines a higher-level adapter outside renderer core.

---

# 96. Future Export Boundary

Future export flow conceptually:

```text
frame index/FPS
→ logical timeMs
→ Template Engine
→ Scene Renderer in Headless Chromium
→ captured image/frame
→ FFmpeg
```

Phase 3 implements only Scene Renderer part.

---

# 97. Phase 3 Task Plan

Create a clear ordered implementation plan.

Recommended canonical task sequence:

```text
Task 1 — Package, Public Renderer Contracts & Canvas Foundation
Task 2 — Resource Provider & Prepared Resource Contracts
Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline
Task 4 — Text Layout & Text Rendering
Task 5 — Image, Shape & Card Rendering
Task 6 — Device & Video Rendering
Task 7 — Effect Rendering
Task 8 — Scene Surfaces & Transition Compositor
Task 9 — Integrated Public Renderer API & Fixtures
Task 10 — Determinism, Security, Performance & Visual Regression Hardening
Task 11 — Final Audit & Phase Closure
```

You may adjust titles minimally to repository style.

Do NOT change dependency/order semantics without documenting why.

---

# 98. Task Ownership Must Be Non-Overlapping

`PHASE_3_SCENE_RENDERER.md` MUST specify for every task:

- owned behavior
- explicitly excluded behavior
- dependencies on prior tasks
- acceptance criteria
- expected tests

Do not leave major semantics for implementers to decide.

---

# 99. Phase 3 Non-Goals

Document explicitly:

- no Template Engine semantic recomputation
- no React UI
- no preview transport/controller
- no timeline clock
- no audio playback/mixing
- no Headless Chromium orchestration
- no FFmpeg
- no export queue
- no render credits
- no DB/storage business integration
- no 3D
- no WebGL backend V1

---

# 100. Documentation Status

After creating the docs, update:

```text
docs/index.md
```

with valid rows for:

```text
docs/architecture/SCENE_RENDERER.md
docs/plans/PHASE_3_SCENE_RENDERER.md
```

Status:

```text
AVAILABLE
```

Required before:

```text
Phase 3 implementation
```

Use existing table style exactly.

---

# 101. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

to:

```text
Current Phase:
Phase 3 — Documentation Preparation

Implementation:
Not started

Documentation:
SCENE_RENDERER.md — AVAILABLE
PHASE_3_SCENE_RENDERER.md — AVAILABLE

Previous Phase:
Phase 2 — Complete

Next:
Independent Phase 3 documentation review
```

Use repository wording/style.

Do NOT mark Phase 3 In Progress implementation.

---

# 102. Preserve Phase 2 Closure

Do NOT modify:

```text
PHASE_2_COMPLETION_AUDIT.md
```

except an unavoidable broken reference, which should instead be reported.

Phase 2 remains COMPLETE.

---

# 103. No Code Changes

This documentation task MUST NOT modify:

```text
packages/scene-renderer/src/*
packages/template-engine/src/*
packages/template-schema/src/*
apps/*
```

No package dependencies.

No lockfile changes.

No implementation tests.

---

# 104. Documentation Self-Audit

Before completion, inspect newly created docs for unresolved implementation-significant wording such as:

```text
recommended
likely
could
may choose
implementation-defined
TBD
TODO
decide later
```

Such wording is allowed only for explicitly non-canonical future considerations.

It is NOT allowed for Phase 3 V1 semantics.

---

# 105. Exact-Type Cross-Check

Before declaring documentation ready, cross-check every named current public type/field against actual:

```text
@app-promo/template-engine
```

exports.

Do not invent fields.

Especially verify:

- ResolvedTextNodeV1
- ResolvedImageNodeV1
- ResolvedVideoNodeV1
- ResolvedShapeNodeV1
- ResolvedDeviceNodeV1
- ResolvedCardNodeV1
- ResolvedEffectNodeV1
- ResolvedTransitionV1
- ResolvedMediaSourceV1
- ResolvedFontRefV1
- ResolvedDeviceRefV1

---

# 106. Blocker Rule During Documentation

If current public resolved contracts lack information required to render deterministically, such as device screen geometry or ambiguous text units:

do NOT invent hidden implementation behavior.

Record it explicitly in the completion report as:

```text
Documentation Blocker
```

and state:

```text
Phase 3 documentation is not ready for implementation.
```

The next task will fix the contract/documentation before coding.

---

# 107. No Phase 3 Implementation

At completion state exactly:

```text
Phase 3 implementation has not started.
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Created

List:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

## Documents Updated

Report:

```text
docs/index.md
CURRENT_STATE.md
```

and any other documentation changed.

## Renderer Scope

Summarize browser-first Canvas 2D scope and explicit non-goals.

## Engine / Renderer Boundary

Confirm renderer consumes `ResolvedSceneGraphV1` only and does not recompute engine semantics.

## Public Renderer API

State the exact canonical public API family selected by the documentation.

## Resource Provider

Summarize exact image/video/font/device provider contracts and ownership.

## Canvas Contract

Summarize logical dimensions, target policy, clear behavior, matrix mapping and state isolation.

## Text Rendering

Summarize the exact normative text layout/overflow/cursor decisions.

## Node Rendering

Summarize image, shape, card, device, video and effect semantics.

## Transition Compositor

Summarize exact fade/slide/wipe/zoom/blur/push semantics.

## Errors / Security

Summarize renderer errors and security boundary.

## Testing / Visual Regression

Summarize planned unit/browser/golden strategy.

## Phase 3 Task Plan

List Tasks 1–11.

## Documentation Findings

### Blocker

### High

### Medium

### Low

Use:

```text
None.
```

when empty.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 3 implementation has not started.
```

## Final Recommendation

Use exactly one:

**Run independent Phase 3 documentation review.**

or:

**Phase 3 documentation is not ready for review. Resolve documentation blockers first.**

Do not begin Phase 3 implementation.
