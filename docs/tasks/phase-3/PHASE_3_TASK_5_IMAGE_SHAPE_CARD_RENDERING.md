# Codex Task — Phase 3 / Task 5
## Image, Shape & Card Rendering

Phase 3 Task 4 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
14 test files
151 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1135 tests passed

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
```

Implement only:

**Phase 3 — Task 5: Image, Shape & Card Rendering**

Do NOT begin Task 6.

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
8. current `ResolvedImageNodeV1`
9. current `ResolvedShapeNodeV1`
10. current `ResolvedCardNodeV1`
11. current image-mask contracts
12. current Task 2 `PreparedImageV1`
13. current Task 3 common-node/scratch pipeline
14. current Task 3 clipping helpers
15. current Task 4 renderer organization for internal renderer patterns
16. current Scene Renderer tests

Do not load unrelated application/business code.

---

# 0. Mandatory Preflight

BEFORE modifying code, verify CURRENT canonical Task 5 semantics.

Confirm Task 5 owns:

```text
image fit math
image local clipping/masks
image border radius
image drawing from PreparedImageV1

shape geometry
shape fill
shape stroke
shape corner radius
shape line geometry

card background
card border
card corner radius
card shadow preset rendering
```

Confirm Task 5 does NOT own:

```text
resource-provider calls
image loading
video frame acquisition
device rendering
video rendering
effects
transition compositor
world transform
common opacity
common blur
surface acquisition/release
final target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Also verify all implementation-significant semantics are exact in `SCENE_RENDERER.md`, especially:

- image `cover` / `contain` / `fill`
- image mask variants and exact Canvas paths
- borderRadius + mask composition order
- shape rectangle/ellipse/line geometry
- shape fill/stroke nullability
- line endpoint convention
- stroke placement semantics
- card draw order
- exact shadow preset values
- card border/cornerRadius behavior

If ANY of those are ambiguous or contradict current public Scene Graph contracts:

```text
STOP.
Do not modify code.
Report exact blocker.
```

Do not invent visual semantics.

---

# 1. Goal

Implement deterministic scratch-stage rendering callbacks for:

```text
ResolvedImageNodeV1
ResolvedShapeNodeV1
ResolvedCardNodeV1
```

These renderers operate INSIDE the Task 3 scratch-stage callback.

Task 3 already owns:

```text
world transform
scratch clear
common alpha = 1 during node draw
common filter = none during node draw
scratch → scene composite
node.opacity
node.blur
layer ordering
```

Task 5 MUST NOT duplicate those responsibilities.

---

# 2. Synchronous Node Renderers

Task 5 renderers are synchronous.

Prepared resources are supplied by later orchestration.

No:

```text
Promise
await
AbortSignal orchestration
provider calls
```

inside image/shape/card drawing.

---

# IMAGE RENDERING

# 3. Prepared Image Input

Image renderer consumes:

```text
ResolvedImageNodeV1
PreparedImageV1
CanvasRenderingContext2D-compatible scratch context
```

Use exact current Task 2 contract.

Do NOT call:

```text
prepareImage(...)
```

inside Task 5.

---

# 4. Prepared Image Validation Boundary

Task 5 may assume Task 2 prepared-resource validation has succeeded.

Still fail safely with:

```text
renderer_invariant_violation
```

if impossible malformed prepared-image state reaches the renderer.

Do NOT guess missing dimensions.

---

# 5. Image Local Bounds

Image destination layout is entirely inside node-local coordinates:

```text
[0, node.width] × [0, node.height]
```

World transform is already applied by Task 3.

Do NOT add world coordinates.

---

# 6. Fit = fill

Implement canonical `fill` semantics exactly as documented.

Expected conceptual destination:

```text
dx = 0
dy = 0
dw = node.width
dh = node.height
```

Source uses the full prepared drawable.

No aspect-ratio preservation.

Use exact Canvas drawImage overload required by canonical docs.

---

# 7. Fit = contain

Implement exact canonical contain math from `SCENE_RENDERER.md`.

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

Use actual prepared intrinsic dimensions.

No CSS object-fit.

---

# 8. Fit = cover

Implement exact canonical cover math.

Conceptually:

```text
scale =
max(
  node.width / sourceWidth,
  node.height / sourceHeight
)

cropWidth = node.width / scale
cropHeight = node.height / scale

sourceX = (sourceWidth - cropWidth) / 2
sourceY = (sourceHeight - cropHeight) / 2
```

The destination is always:

```text
dx = 0
dy = 0
dw = node.width
dh = node.height
```

Use exactly the nine-argument overload:

```text
drawImage(
  drawable,
  sourceX,
  sourceY,
  cropWidth,
  cropHeight,
  0,
  0,
  node.width,
  node.height
)
```

Do not use an oversized destination rectangle or negative destination coordinates as the primary
`cover` algorithm. Local rectangle/radius/mask clipping remains an independent rule and does not
replace the centered source crop.

---

# 9. Fit Math Invariants

Before Canvas draw call, ensure finite:

```text
sourceWidth
sourceHeight
sourceX
sourceY
cropWidth
cropHeight
dx
dy
dw
dh
```

and source dimensions positive.

Malformed impossible state:

```text
renderer_invariant_violation
```

Do NOT clamp.

---

# 10. Image Base Clip

Read the canonical docs carefully.

Every image node is clipped to its local rectangle before fit drawing. Use Task 3 rectangle clip
primitive. Apply the additional `borderRadius`/mask path from Sections 11–14 as documented; this
clip composition is independent of the Section 8 source-crop calculation.

---

# 11. borderRadius

Use exact canonical `borderRadius` behavior from `ResolvedImageNodeV1`.

If non-null / nonzero:

use Task 3 rounded-rectangle path/clip helper.

Do NOT implement a second rounded-rect geometry algorithm.

Do NOT silently clamp unless canonical helper already defines radius normalization.

---

# 12. Image Mask

Inspect exact current:

```text
ResolvedImageMaskV1
```

union/variants.

Implement EVERY current mask variant.

No mask variant may remain unhandled.

Do NOT invent extra masks.

---

# 13. Mask Paths

Each mask variant must have deterministic Canvas path semantics from `SCENE_RENDERER.md`.

Use:

```text
beginPath()
...
clip()
```

or Task 3 reusable primitives.

No stale current path reuse.

---

# 14. borderRadius + Mask Composition

Implement exact canonical precedence/composition.

Do NOT choose between:

```text
border radius then mask
mask then border radius
intersection
override
```

during coding.

Use the exact documented rule.

Preflight must confirm it.

---

# 15. Clip State Isolation

Image-specific clips live only inside the Task 3 scratch callback state.

No clip leakage to:

- next node
- scene composite
- sibling renderer

---

# 16. Image Draw

Use Canvas 2D:

```text
drawImage(...)
```

with canonical source/destination geometry.

Do NOT:

- create DOM `<img>`
- draw through CSS
- fetch resource
- decode resource

Prepared resource is already browser-renderable.

---

# 17. Origin-Clean Assumption

Prepared image is already validated as:

```text
originClean: true
```

Task 5 does not perform network/CORS verification.

If impossible invalid value reaches renderer:

fail invariant safely.

---

# 18. No Image Opacity

Do NOT apply:

```text
node.opacity
```

inside image renderer.

Task 3 owns common opacity during scratch→scene composite.

---

# 19. No Common Image Blur

Do NOT apply:

```text
node.blur
```

inside image renderer.

Task 3 owns common blur.

---

# SHAPE RENDERING

# 20. Shape Variants

Inspect exact:

```text
ResolvedShapeNodeV1
```

shape variant enum.

Implement every current V1 shape variant and no extras.

Expected canonical V1 variants:

```text
rectangle
ellipse
line
```

Use actual current names.

---

# 21. Shape Fill / Stroke

The current resolved fields are exactly:

```text
fill: required color
stroke: nullable color
strokeWidth: nullable non-negative number
cornerRadius: nullable non-negative number
```

Do NOT re-resolve colors.

Do NOT apply theme logic.

---

# 22. Required Fill

The current `fill` contract is non-nullable. Rectangle and ellipse always issue their full-geometry
fill before any eligible stroke. Line follows its separate Section 30 rule and does not fill an area.

---

# 23. Null Stroke

If canonical `stroke` is nullable and:

```text
stroke === null
```

do NOT issue stroke command.

Do not infer stroke from fill.

---

# 24. Stroke Width

Use exact canonical behavior for:

```text
strokeWidth
```

including zero-width semantics.

Do NOT invent minimum visible stroke.

For rectangle and ellipse, resolve:

```text
resolvedStrokeWidth = strokeWidth ?? 1
inset = resolvedStrokeWidth / 2
```

A stroke pass is eligible only when `stroke` is non-null and `resolvedStrokeWidth > 0`. Additional
geometry eligibility is defined below. Never clamp an oversized stroke, draw a degenerate stroke
path, or convert it into an invariant error. Omitting the stroke never changes the fill pass.

---

# 25. Rectangle Geometry

Implement canonical local rectangle:

```text
0, 0, node.width, node.height
```

with canonical corner radius behavior.

Use Task 3 rounded-rectangle helper where appropriate.

The fill uses the full local rectangle and its normalized outer radius. For the stroke path compute:

```text
strokeX = inset
strokeY = inset
pathWidth = node.width - resolvedStrokeWidth
pathHeight = node.height - resolvedStrokeWidth
resolvedCornerRadius = node.cornerRadius ?? 0
strokeRadius = min(
  max(0, resolvedCornerRadius - inset),
  pathWidth / 2,
  pathHeight / 2
)
```

Draw the stroke only when both path dimensions are positive. Thus
`resolvedStrokeWidth >= min(node.width,node.height)` omits the stroke.

---

# 26. Rectangle Draw Order

Use exact canonical:

```text
path
→ fill if present
→ stroke if present
```

unless current docs explicitly specify another order.

No hidden shadow.

---

# 27. Ellipse Geometry

Implement exact canonical ellipse:

```text
centerX = node.width / 2
centerY = node.height / 2
radiusX = node.width / 2
radiusY = node.height / 2
```

or exact current documented formula.

No browser DOM/SVG.

---

# 28. Ellipse Draw Order

Canonical:

```text
beginPath
ellipse(...)
fill if present
stroke if present
```

The fill uses the full radii from Section 27. An eligible stroke uses the same center and:

```text
strokeRadiusX = (node.width - resolvedStrokeWidth) / 2
strokeRadiusY = (node.height - resolvedStrokeWidth) / 2
```

Omit the stroke when either stroke radius is non-positive. Use Canvas rotation `0`, start angle `0`,
end angle `2 * Math.PI`, and default anticlockwise `false`.

---

# 29. Line Geometry

Implement exact canonical line endpoint convention from `SCENE_RENDERER.md`.

Do NOT invent:

- horizontal vs diagonal orientation
- centerline offset
- endpoint inset

Use exact documented endpoints.

If the line contract uses the node box diagonal, implement that exact rule.

If docs specify another convention, follow it.

---

# 30. Line Fill

Line shape must follow canonical rule regarding `fill`.

If fill is irrelevant for line:

do not issue fill.

Do not invent an area.

---

# 31. Line Stroke

Line uses canonical stroke/strokeWidth.

Use:

```text
beginPath
moveTo(...)
lineTo(...)
stroke()
```

with exact state.

---

# 32. Line Cap / Join

Use exact canonical:

```text
lineCap
lineJoin
```

if docs specify them.

If docs explicitly rely on Canvas defaults, set them deterministically anyway if canonical review says ambient state must not leak.

Preflight current docs.

Do not leave inherited caller state.

---

# 33. Shape Canvas State

Set all shape-specific state deterministically inside scratch callback:

```text
fillStyle
strokeStyle
lineWidth
lineCap/lineJoin if canonical
```

Do not rely on prior node state.

---

# 34. Shape Common State Separation

Do NOT apply:

```text
worldTransform
node.opacity
node.blur
```

inside shape renderer.

Task 3 owns them.

---

# CARD RENDERING

# 35. Card Contract

Inspect exact:

```text
ResolvedCardNodeV1
```

fields.

Implement only current canonical fields.

The current fields are exactly:

```text
background: required color
borderColor: nullable color
borderWidth: nullable non-negative number
shadowPreset: nullable preset
borderRadius: non-negative number
```

---

# 36. Card Local Bounds

Card geometry is node-local:

```text
0, 0, node.width, node.height
```

with canonical rounded corners.

Use Task 3 rounded-rectangle path helper.

---

# 37. Card Draw Order

Implement exactly:

```text
set selected shadow state
→ fill the full rounded background path exactly once
→ reset shadowColor/shadowBlur/shadowOffsetX/shadowOffsetY
→ draw the eligible inset border exactly once
```

There is no separate shadow-only pass, no duplicated background fill, and no offscreen shadow pass.

---

# 38. Card Shadow Presets

Implement EVERY current canonical shadow preset.

Implement the exact current preset domain:

```text
null
none
sm
md
lg
glow
```

---

# 39. Shadow Numeric Constants

Use EXACT Canvas values:

| Preset | `shadowColor` | `shadowBlur` | `shadowOffsetX` | `shadowOffsetY` |
| --- | --- | ---: | ---: | ---: |
| null / `none` | `rgba(0, 0, 0, 0)` | 0 | 0 | 0 |
| `sm` | `rgba(0,0,0,0.20)` | 4 | 0 | 2 |
| `md` | `rgba(0,0,0,0.22)` | 12 | 0 | 6 |
| `lg` | `rgba(0,0,0,0.25)` | 24 | 0 | 12 |
| `glow` | `colorWithAlpha(node.background,0.45)` | 24 | 0 | 0 |

These values map directly to:

- `shadowColor`
- `shadowBlur`
- `shadowOffsetX`
- `shadowOffsetY`
- source-fill alpha behavior

Do NOT use qualitative interpretation such as:

```text
small
medium
large
```

during coding.

The source fill is always the unmodified resolved `node.background`; shadow alpha exists only in
`shadowColor`. `colorWithAlpha` has the exact `#RRGGBB` conversion semantics defined in
`SCENE_RENDERER.md` Section 12.

---

# 40. Card Shadow Technique

Set the selected preset's four shadow fields, set `fillStyle = node.background`, construct the full
rounded card path, and call `fill()` exactly once. That one fill paints both the source background
and its Canvas shadow. Immediately afterward set:

```text
shadowColor = "rgba(0, 0, 0, 0)"
shadowBlur = 0
shadowOffsetX = 0
shadowOffsetY = 0
```

before considering the border. `node.opacity` and `node.blur` are never mixed into these values;
Task 3 applies them during scratch-to-scene composition.

---

# 41. `shadowPreset = none`

Canonical `none` must produce no shadow.

Null and `none` both select the exact transparent/zero shadow state in Section 39. The background
fill still occurs exactly once.

---

# 42. Card Background

`background` is required by the current contract. Draw it once using the unmodified resolved fill
color and the full rounded local path.

Do NOT re-resolve theme or binding.

---

# 43. Card Border

Use exact canonical:

```text
border color
border width
```

and draw order.

Resolve `resolvedBorderWidth = borderWidth ?? 1`. A border is eligible only when `borderColor` is
non-null, `resolvedBorderWidth > 0`, and both dimensions below are positive:

```text
inset = resolvedBorderWidth / 2
pathWidth = node.width - resolvedBorderWidth
pathHeight = node.height - resolvedBorderWidth
borderRadius = min(
  max(0, node.borderRadius - inset),
  pathWidth / 2,
  pathHeight / 2
)
```

The border path begins at `(inset,inset)` and is drawn once after the explicit shadow reset. Omit an
ineligible or oversized border without changing the background/shadow pass.

---

# 44. Card Corner Radius

Use exact resolved `node.borderRadius`.

Use Task 3 rounded-rectangle helper.

The background uses the normalized full-path radius. The inset border uses the post-inset radius
formula in Section 43 through that same helper. Do NOT maintain a second radius algorithm.

---

# 45. Card Has No Children

Card renderer draws ONLY card visual styling.

Do NOT interpret Card node as container/group.

No child content.

---

# 46. Card Common State Separation

Do NOT apply:

```text
worldTransform
node.opacity
node.blur
```

inside card renderer.

Task 3 owns common state.

Card shadow is type-specific scratch content and remains separate from common node blur.

---

# 47. Internal Renderer API

Create narrow internal callbacks/renderers consistent with repository style, conceptually:

```text
renderImageNodeToScratchV1(...)
renderShapeNodeToScratchV1(...)
renderCardNodeToScratchV1(...)
```

Exact names may follow existing naming conventions.

Keep them synchronous.

Keep them internal.

---

# 48. No Type Dispatcher Yet

Task 5 does NOT need to implement the full seven-node renderer dispatcher.

It may implement a Task-5-local dispatch only among image/shape/card IF the canonical plan explicitly assigns it.

Preferred boundary:

```text
three focused internal renderers
```

Later integration composes them.

---

# 49. No Provider Invocation

Even image rendering MUST NOT invoke:

```text
prepareImage
```

PreparedImageV1 is supplied.

No provider map/invocation logic here.

---

# 50. No Video

Do NOT render:

```text
ResolvedVideoNodeV1
```

Task 6 owns video.

---

# 51. No Device

Do NOT render:

```text
ResolvedDeviceNodeV1
```

Task 6 owns Device.

---

# 52. No Effects

Do NOT render:

```text
ResolvedEffectNodeV1
```

Task 7 owns effects.

---

# 53. No Transition

Do NOT implement scene transition compositor.

Task 8 owns it.

---

# 54. No Public Operational API

Do NOT implement/export:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Task 9 owns them.

---

# 55. No Surface Lifecycle

Task 5 receives scratch context through Task 3.

Do NOT:

```text
acquire
release
pool
commit
```

surfaces.

---

# 56. Deterministic Color Use

Use already-resolved canonical color strings directly.

No locale transformations.

No random effects.

---

# 57. Finite Geometry Guards

Before Canvas calls, defensively guard impossible malformed computed geometry:

```text
dx
dy
dw
dh
radii
stroke widths
line endpoints
```

where relevant.

Post-schema impossible state maps to:

```text
renderer_invariant_violation
```

Do NOT silently clamp unless canonical semantics explicitly require radius normalization.

---

# 58. Error Path Ownership

If internal renderer helpers accept canonical node path:

preserve/copy it in invariant errors.

Do not search graph by IDs.

---

# 59. Safe Error Messages

No raw Canvas exception message.

No prepared-resource private object dump.

No URL/path/token.

Use existing safe renderer error helper.

---

# 60. Tests — Image Fill

Use fake prepared drawable with known intrinsic dimensions.

Verify `fill` draws exact local destination box.

No aspect preservation.

---

# 61. Tests — Image Contain

Cover wide and tall sources.

Verify exact:

```text
scale
dx
dy
dw
dh
```

centering.

---

# 62. Tests — Image Cover

Cover wide, tall, and equal-aspect sources. Verify exact `scale`, `sourceX`, `sourceY`, `cropWidth`,
and `cropHeight`. Assert the nine-argument `drawImage` overload and destination
`(0,0,node.width,node.height)`. Assert no negative destination coordinates and no oversized
destination geometry. Verify local/radius/mask clipping remains independently correct.

---

# 63. Tests — Image Radius

Verify canonical borderRadius clip/path usage.

No duplicate rounded geometry.

---

# 64. Tests — Image Masks

One test per current mask variant.

Verify exact Canvas command/path behavior.

No missing variant.

---

# 65. Tests — Radius + Mask

Add regression for both present simultaneously.

Verify exact documented composition/precedence.

---

# 66. Tests — Image Prepared Resource

Malformed impossible PreparedImageV1 internal input must fail safely.

No provider call.

No mutation.

---

# 67. Tests — Rectangle

Cover:

- fill only
- fill + stroke
- radius 0
- radius > 0

Verify exact command order.

Include zero-width and `strokeWidth >= min(width,height)` cases. Verify exact half-width inset,
`pathWidth = width - strokeWidth`, `pathHeight = height - strokeWidth`, post-inset radius, omitted
oversized stroke, and unaffected fill.

---

# 68. Tests — Ellipse

Cover:

- required fill with null stroke
- required fill with eligible stroke
- exact center/radii
- zero-width and oversized stroke omission
- stroke radii reduced by half the stroke width

---

# 69. Tests — Line

Verify exact canonical endpoints.

Cover:

- stroke width
- stroke color
- line cap/join if canonical
- no fill behavior if canonical

---

# 70. Tests — Shape Field Nullability

Verify required fill and nullable stroke/stroke-width/corner-radius semantics.

No accidental transparent fallback draw calls.

---

# 71. Tests — Card Background

Verify exact path/fill commands.

---

# 72. Tests — Card Border

Verify exact border color/width/order.

Cover zero and oversized border widths, exact inset dimensions, post-inset radius, omission of an
ineligible border, and an unchanged background/shadow fill.

---

# 73. Tests — Card Shadow Presets

One deterministic command/state test per canonical shadow preset, including null and `none`.

Verify exact numeric constants.

Verify the full background path is filled exactly once, its fill color/alpha remains unmodified,
and all four shadow fields are explicitly reset before any border.

---

# 74. Tests — Card Draw Order

Command-order regression:

```text
set shadow state
one background fill
reset shadow state
eligible border
```

Reject a separate shadow pass or duplicated background fill.

---

# 75. Tests — Card Radius

Verify Task 3 rounded path helper semantics reused.

---

# 76. Tests — Common-State Separation

For image/shape/card renderers verify they do NOT set/reapply:

```text
node.worldTransform
node.opacity
node.blur
```

Task 3 owns those.

---

# 77. Tests — State Leakage

Image mask/shape stroke/card shadow state must not leak outside callback scope.

Use Task 3 scratch isolation in integration-style tests.

---

# 78. Tests — Task 3 Integration

At least one integration test per new node type through Task 3 common pipeline:

```text
scratch node draw
→ scene composite
```

Verify:

- world transform handled by Task 3
- node opacity handled only in scene composite
- common blur handled only in scene composite

No duplicate application.

---

# 79. Tests — Opacity Zero

Through Task 3 pipeline, image/shape/card callbacks still execute when:

```text
node.opacity = 0
```

Scene composite alpha is zero.

---

# 80. Tests — Blur Separation

Card shadow or image/shape drawing behavior must not modify:

```text
node.blur
```

Task 3 common blur remains post-transform composite-only.

---

# 81. Tests — No Async / Provider

Image/shape/card render helpers remain synchronous.

No resource-provider method called.

---

# 82. Tests — Public Export Boundary

Package root MUST NOT export Task 5 internal helpers.

No public:

```text
renderImage...
renderShape...
renderCard...
fitImage...
mask...
shadowPreset...
```

helpers unless canonical docs explicitly expose them, which they currently should not.

---

# 83. Tests — No Task 6/7/8 Code

Public/source-boundary checks should verify no premature:

```text
video renderer
device renderer
effect renderer
transition renderer
```

exports.

Avoid brittle source grep unless repository already uses it.

---

# 84. Performance Discipline

No arbitrary timing thresholds.

Avoid obvious per-frame waste:

- do not allocate DOM elements
- do not copy large drawable buffers
- keep fit math pure
- reuse existing path helpers

Do NOT add global mutable caches.

---

# 85. Security

Production Task 5 source MUST NOT use:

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

Prepared drawables are opaque safe handles.

---

# 86. Dependency Boundary

No imports from:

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

# 87. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No image library.

No shape library.

No Canvas library.

---

# 88. Existing Regressions

All current baselines must remain green:

```text
Scene Renderer: 151 tests
Template Engine: 419 tests
Template Schema: 470 tests
Repository: 1135 tests
```

Report actual final counts.

---

# 89. Quality Gates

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

# 90. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 91. CURRENT_STATE Update

After Task 5 passes all gates, update:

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

Next:
Task 6 — Device & Video Rendering
```

Use exact canonical Task 6 title from `PHASE_3_SCENE_RENDERER.md`.

---

# 92. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless a genuine implementation-blocking contradiction is discovered.

If so:

```text
STOP.
Do not silently choose rendering semantics.
Report exact issue.
```

---

# 93. Scope Check

Before completion confirm Task 5 did NOT implement:

```text
resource provider invocation
video rendering
device rendering
effect rendering
transition compositor
scene-surface acquisition/release
final target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
audio
React/Next
Headless Chromium
FFmpeg
DB/storage/queue/billing
```

---

# 94. Completion Gate

Task 5 is complete only if:

```text
[ ] preflight passed
[ ] PreparedImageV1 consumed, provider not called
[ ] image fill exact
[ ] image contain exact
[ ] image cover uses centered source crop and exact nine-argument drawImage
[ ] image cover destination is exactly the full local box with no negative destination coordinates
[ ] image local clipping exact
[ ] image borderRadius exact
[ ] every current image-mask variant implemented
[ ] radius + mask precedence exact
[ ] image renderer does not apply common transform/opacity/blur
[ ] rectangle rendering exact
[ ] ellipse rendering exact
[ ] line rendering exact
[ ] fill/stroke nullability exact
[ ] strokeWidth exact
[ ] oversized rectangle/ellipse strokes are omitted without affecting fill
[ ] shape inset radius exact
[ ] card local geometry exact
[ ] card shadow preset values exact
[ ] card draw order exact
[ ] card background is filled exactly once with selected shadow state
[ ] card shadow state resets explicitly before border
[ ] card border never casts the background shadow
[ ] card border uses exact inset geometry/radius and oversized-border omission
[ ] card radius exact
[ ] card has no container semantics
[ ] Task 3 helpers reused where canonical
[ ] state isolation preserved
[ ] safe invariant handling
[ ] helpers synchronous
[ ] no Task 6+ renderer implemented
[ ] internal helpers not exported
[ ] no new dependencies
[ ] Task 1–4 regressions pass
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
[ ] Task 6 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 5 preflight passed.

## Image Rendering

Report:

- PreparedImageV1 usage
- fill
- contain
- cover
- clipping
- borderRadius
- masks
- radius/mask composition

## Shape Rendering

Report exact behavior for:

- rectangle
- ellipse
- line
- fill/stroke
- strokeWidth
- cornerRadius

## Card Rendering

Report:

- local geometry
- draw order
- background
- border
- cornerRadius
- each shadow preset and canonical constants

## Task 3 Integration

Confirm image/shape/card render only inside scratch callback and do not reapply:

```text
worldTransform
node.opacity
node.blur
```

## Public Package Boundary

Confirm Task 5 helpers remain internal and no operational renderer API was added.

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 5 regressions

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

Confirm Task 6+ functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 5 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 5 complete. Task 6 may begin.**

or:

**Phase 3 Task 5 incomplete. Do not begin Task 6.**

Do not begin Task 6 automatically.
