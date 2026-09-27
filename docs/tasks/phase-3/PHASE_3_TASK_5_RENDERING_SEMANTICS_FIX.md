# Codex Task — Phase 3 Task 5 Rendering Semantics Documentation Fix
## Cover Source Crop, Inset Stroke Geometry & Card Shadow Command Sequence

Phase 3 Task 5 preflight correctly stopped before implementation.

No code was changed.

The verified documentation blockers are:

```text
R1 — Image `cover` geometry conflicts:
     canonical architecture says centered SOURCE crop,
     Task 5 instruction says oversized destination + clipping.

R2 — Inset stroke geometry is incomplete:
     half-stroke inset is defined,
     but post-inset radius and oversized/degenerate stroke behavior are not.

R3 — Card shadow rendering is incomplete:
     presets exist,
     but exact Canvas pass count/state/ordering is not normative.
```

This task is DOCUMENTATION ONLY.

Do NOT implement Task 5 code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_5_IMAGE_SHAPE_CARD_RENDERING.md`
7. current `ResolvedImageNodeV1`
8. current image-mask contract
9. current `ResolvedShapeNodeV1`
10. current `ResolvedCardNodeV1`
11. Task 3 rounded-rectangle/clipping helper semantics

Do not load unrelated renderer/application code.

---

# 0. Mandatory Preflight

Before editing documentation, independently re-verify R1–R3 in CURRENT repository state.

If any reported blocker is already resolved canonically:

```text
do not replace the existing rule;
report the exact source and fix only remaining blockers.
```

If any rule proposed below conflicts with a stronger existing canonical contract:

```text
STOP.
Do not silently rewrite architecture.
Report exact conflict.
```

---

# 1. Goal

After this task, Task 5 implementation must have exactly one valid interpretation for:

- `cover` source/destination geometry,
- the `drawImage` overload,
- rectangle/ellipse/card inset stroke bounds,
- inset corner radius,
- oversized/degenerate stroke,
- card shadow pass count,
- shadow source fill,
- shadow state reset,
- card background/border ordering.

---

# R1 — IMAGE COVER

# 2. Canonical Cover Strategy

Phase 3 V1 `cover` uses a CENTERED SOURCE CROP.

Do NOT implement cover using:

```text
oversized destination rectangle
negative dx/dy
local clipping as the primary cover algorithm
```

The architecture's source-crop rule is canonical.

---

# 3. Cover Inputs

Let:

```text
sourceWidth  = preparedImage intrinsic width
sourceHeight = preparedImage intrinsic height

targetWidth  = node.width
targetHeight = node.height
```

All values must be finite and strictly positive.

---

# 4. Cover Scale

Define:

```text
scale =
max(
  targetWidth / sourceWidth,
  targetHeight / sourceHeight
)
```

---

# 5. Centered Source Crop Size

Define the visible source crop:

```text
cropWidth =
targetWidth / scale

cropHeight =
targetHeight / scale
```

Equivalent aspect-ratio formulas are allowed internally only if mathematically identical.

---

# 6. Centered Source Crop Origin

Define:

```text
sourceX =
(sourceWidth - cropWidth) / 2

sourceY =
(sourceHeight - cropHeight) / 2
```

No focal-point metadata exists in V1.

Therefore crop is always centered.

---

# 7. Cover Destination Rectangle

The destination rectangle is ALWAYS exactly:

```text
destinationX = 0
destinationY = 0
destinationWidth = targetWidth
destinationHeight = targetHeight
```

No negative destination offsets.

No oversized destination rectangle.

---

# 8. Canonical `drawImage` Overload

Cover MUST use the nine-argument Canvas overload equivalent to:

```text
ctx.drawImage(
  drawable,
  sourceX,
  sourceY,
  cropWidth,
  cropHeight,
  0,
  0,
  targetWidth,
  targetHeight
)
```

This command is normative.

---

# 9. Cover Crop Numerical Safety

Because of floating-point arithmetic:

```text
sourceX
sourceY
cropWidth
cropHeight
```

must remain finite.

Do NOT silently replace centered source cropping with destination clipping.

If impossible post-validation non-finite geometry occurs:

```text
renderer_invariant_violation
```

---

# 10. Cover + Local Clip

Image masks and/or borderRadius may still clip the final local node region according to existing canonical semantics.

That clipping is independent of the COVER aspect-ratio algorithm.

Do NOT require a rectangle clip merely to make cover work.

---

# 11. Fill and Contain Remain Unchanged

Do NOT change canonical `fill` or `contain`.

This task only removes the `cover` conflict.

---

# 12. Task 5 Cover Tests

Task 5 acceptance/tests MUST verify:

```text
[ ] wide source → centered horizontal source crop
[ ] tall source → centered vertical source crop
[ ] equal aspect → full source crop
[ ] destination always 0,0,node.width,node.height
[ ] nine-argument drawImage overload
[ ] no negative destination offsets
[ ] no oversized destination rectangle
[ ] cover still composes correctly with borderRadius/mask clips
```

Use exact numeric command assertions.

---

# R2 — INSET STROKE GEOMETRY

# 13. Canonical Stroke Path Model

Rectangle, ellipse and Card borders use Canvas stroke centered on an INSET path so the intended stroke remains inside node-local bounds.

For:

```text
strokeWidth > 0
```

define:

```text
inset = strokeWidth / 2
```

---

# 14. Inset Bounds

For local node bounds:

```text
width
height
```

define:

```text
strokeX = inset
strokeY = inset

strokePathWidth =
width - strokeWidth

strokePathHeight =
height - strokeWidth
```

Do NOT use:

```text
width - 2 * strokeWidth
```

because the half-width inset occurs on each side.

---

# 15. Stroke Draw Eligibility

A stroke pass is drawn ONLY if all are true:

```text
stroke is present
strokeWidth > 0
strokePathWidth > 0
strokePathHeight > 0
```

If:

```text
strokeWidth >= min(width, height)
```

then at least one inset path dimension is zero or negative.

Canonical V1 behavior:

```text
omit the stroke pass
```

Do NOT:

- clamp strokeWidth,
- draw a degenerate line/point border,
- extend the stroke outside local bounds,
- throw for an otherwise valid resolved node.

Fill/background rendering remains unaffected.

This is normative.

---

# 16. Rectangle/Card Fill Path

Fill/background geometry continues to use the FULL local path:

```text
0, 0, width, height
```

with the canonical original corner radius.

Stroke inset affects only the stroke pass.

---

# 17. Inset Corner Radius

For a rounded rectangle/Card with original canonical:

```text
cornerRadius
```

define the stroke-path radius:

```text
strokeRadiusRaw =
max(
  0,
  cornerRadius - inset
)
```

Then normalize to the inset path:

```text
strokeRadius =
min(
  strokeRadiusRaw,
  strokePathWidth / 2,
  strokePathHeight / 2
)
```

This applies only when the stroke pass is eligible.

No negative radius.

---

# 18. Why Radius Shrinks

Document:

> The visible stroke follows an inset contour. Subtracting the half-stroke inset
> keeps the stroke centerline approximately concentric with the original rounded
> outer contour.

Do not keep the unmodified outer corner radius on the smaller inset path.

---

# 19. Rectangle Stroke

For a rectangle shape:

```text
fill path:
  full local rectangle / full original corner radius

stroke path:
  inset bounds / strokeRadius
```

Fill and stroke MAY therefore use different path geometry.

This is intentional.

---

# 20. Card Border

Card border uses the SAME inset stroke geometry as rounded rectangle shape:

```text
inset = borderWidth / 2
borderPathWidth = width - borderWidth
borderPathHeight = height - borderWidth
borderRadiusInset =
min(
  max(0, cornerRadius - inset),
  borderPathWidth / 2,
  borderPathHeight / 2
)
```

If border path width/height is non-positive:

```text
omit border pass
```

Do not affect background/shadow rendering.

---

# 21. Ellipse Stroke

Ellipse fill uses the full ellipse:

```text
centerX = width / 2
centerY = height / 2
radiusX = width / 2
radiusY = height / 2
```

Eligible ellipse stroke uses:

```text
strokeRadiusX =
(width - strokeWidth) / 2

strokeRadiusY =
(height - strokeWidth) / 2
```

with the SAME center:

```text
width / 2
height / 2
```

If either stroke radius is:

```text
<= 0
```

omit the stroke pass.

---

# 22. Line Shape Is Separate

Do NOT apply rectangle/ellipse inset-path logic to the canonical line shape.

Line uses its already-defined line endpoints and strokeWidth semantics.

No R2 change to line geometry.

---

# 23. Zero Stroke Width

If:

```text
strokeWidth = 0
```

no stroke command is issued.

Do not rely on Canvas default lineWidth.

---

# 24. No Silent Stroke Clamp

Do NOT modify the resolved:

```text
strokeWidth
borderWidth
```

value to make geometry fit.

Oversized stroke is handled by:

```text
omit stroke pass
```

only.

---

# 25. Task 5 Stroke Tests

Require deterministic tests for:

```text
[ ] normal inset rectangle stroke
[ ] rounded inset rectangle radius
[ ] cornerRadius < inset → radius 0
[ ] cornerRadius > inset bounds → normalized to inset half-size
[ ] strokeWidth = 0 → no stroke
[ ] strokeWidth just below min dimension → valid narrow inset stroke path
[ ] strokeWidth == min dimension → stroke omitted
[ ] strokeWidth > min dimension → stroke omitted
[ ] fill still renders when oversized stroke is omitted
[ ] same rules for Card border
[ ] ellipse inset radii exact
[ ] oversized ellipse stroke omitted
```

---

# R3 — CARD SHADOW

# 26. Canonical Card Draw Order

Phase 3 V1 Card draw order is:

```text
1. background + optional shadow in ONE background fill pass
2. reset all shadow state
3. border pass
```

There is NO separate duplicate shadow-only fill pass.

There is NO second background fill after the shadow-enabled background fill.

---

# 27. Shadow Requires Background Source

Canvas shadow is generated from the alpha mask of the background fill source.

Therefore canonical V1 rule:

```text
if card background is drawable/present:
    a shadow preset may render through that background fill
else:
    no Card shadow is drawn
```

If the current `ResolvedCardNodeV1.background` contract is non-nullable, this rule is trivially always satisfiable.

If background is nullable, `null` means:

```text
skip background fill
skip Card shadow
```

Do NOT invent an invisible surrogate shadow source.

---

# 28. Card Background Path

Background/shadow source geometry uses the FULL Card local rounded path:

```text
0, 0, node.width, node.height
cornerRadius = node.cornerRadius
```

No stroke inset for the background.

---

# 29. Shadow Preset State

Use the already-canonical preset table in `SCENE_RENDERER.md`.

For each preset, exact values are taken from that table:

```text
shadowColor
shadowBlur
shadowOffsetX
shadowOffsetY
```

Do NOT change preset numbers in this task.

---

# 30. `shadowPreset = none`

Before background fill:

```text
shadowColor = canonical transparent/no-shadow value
shadowBlur = 0
shadowOffsetX = 0
shadowOffsetY = 0
```

Then draw background normally if present.

No visible shadow.

Use the exact Canvas-safe shadowColor string chosen by current docs; if none is specified, canonicalize it to:

```text
rgba(0, 0, 0, 0)
```

unless that conflicts with an existing explicit value.

---

# 31. Non-None Shadow Preset

For a non-`none` preset AND present background:

```text
ctx.shadowColor   = preset.shadowColor
ctx.shadowBlur    = preset.shadowBlur
ctx.shadowOffsetX = preset.shadowOffsetX
ctx.shadowOffsetY = preset.shadowOffsetY

ctx.fillStyle = card.background
ctx.fill(<full card rounded path>)   // exactly once
```

The SAME fill call paints:

- the Card background source,
- the Canvas shadow generated from that source.

Do NOT issue a second shadow fill.

Do NOT issue a second background fill.

---

# 32. Background Alpha / Shadow Alpha

The background source uses EXACT resolved:

```text
card.background
```

color.

Do NOT alter background alpha to tune shadow strength.

Shadow alpha comes solely from the canonical preset:

```text
shadowColor
```

No additional shadow-intensity multiplier exists in Card V1.

---

# 33. Common Node Opacity Separation

Do NOT multiply:

```text
node.opacity
```

into Card shadow/background inside Task 5.

Task 3 applies common node opacity later during scratch→scene composite.

Therefore scratch Card background/shadow drawing occurs under Task 3 scratch base:

```text
globalAlpha = 1
```

---

# 34. Common Node Blur Separation

Do NOT use:

```text
node.blur
```

for Card shadow.

Card shadow uses preset:

```text
shadowBlur
```

inside scratch.

Task 3 applies common node blur later to the completed Card scratch result.

Do NOT numerically merge them.

---

# 35. Mandatory Shadow Reset Before Border

Immediately AFTER the one background/shadow fill pass — or before border when no background is present — reset:

```text
ctx.shadowColor   = "rgba(0, 0, 0, 0)"
ctx.shadowBlur    = 0
ctx.shadowOffsetX = 0
ctx.shadowOffsetY = 0
```

Then draw the border.

The border MUST NOT cast the Card shadow.

---

# 36. Border Pass

After shadow reset:

```text
if canonical border is present and inset border geometry is eligible:
    set strokeStyle
    set lineWidth
    stroke inset rounded border path exactly once
```

Do not redraw background.

---

# 37. Card Canvas Pass Count

For a Card with:

```text
background present
shadowPreset != none
border present
```

canonical high-level passes are exactly:

```text
1 background fill call with shadow enabled
1 border stroke call after shadow reset
```

No duplicate fill.

No shadow-only pass.

---

# 38. Card With Background, No Border

Exactly:

```text
1 background fill call
```

with preset shadow state if applicable.

---

# 39. Card With Border, No Background

If canonical background is nullable and null:

```text
0 background fill calls
0 Card shadow passes
1 eligible border stroke
```

after deterministic shadow reset.

---

# 40. Card With Neither

If canonical contract permits neither drawable background nor drawable border:

no Card-specific fill/stroke draw is issued.

Structural node processing still occurs through Task 3.

---

# 41. Shadow State Isolation

Card renderer remains inside Task 3 scratch callback state.

Nevertheless R3 requires explicit reset before border so the Card's OWN border command is deterministic and shadow-free.

Task 3 outer restore then prevents leakage to later nodes.

---

# 42. Task 5 Shadow Tests

Require one command/state regression per canonical shadow preset.

Also require:

```text
[ ] non-none preset + background = exactly one fill call
[ ] no duplicate background fill
[ ] preset shadow state active during background fill
[ ] background color unchanged by shadow preset
[ ] shadow reset before border
[ ] border does not inherit shadow
[ ] none preset has zero/transparent shadow state
[ ] common node.opacity not applied in Card renderer
[ ] common node.blur not used for Card shadow
[ ] nullable background null → no Card shadow, if contract permits null
[ ] oversized border omission does not suppress background/shadow
```

---

# SYNCHRONIZATION

# 43. Update SCENE_RENDERER.md

Update only the relevant canonical sections:

- Image `cover`
- inset stroke/radius
- Card shadow

Do NOT alter unrelated renderer behavior.

---

# 44. Update PHASE_3_SCENE_RENDERER.md

Task 5 acceptance criteria MUST include:

```text
[ ] cover uses centered source crop
[ ] cover uses nine-argument drawImage
[ ] destination is exact local node box
[ ] inset stroke geometry exact
[ ] inset rounded radius exact
[ ] oversized rectangle/ellipse/Card stroke omitted
[ ] Card shadow/background is one fill pass
[ ] Card shadow reset precedes border
[ ] Card border never casts background shadow
```

---

# 45. Update Task 5 Implementation Instruction

Update:

```text
docs/tasks/phase-3/PHASE_3_TASK_5_IMAGE_SHAPE_CARD_RENDERING.md
```

to remove the conflicting oversized-destination `cover` instructions and encode R1–R3 exactly.

No implementation-choice wording may remain.

---

# 46. Task 5 Cover Test Requirement

Replace any cover test that expects negative destination offsets with source-crop command assertions.

---

# 47. Task 5 Stroke Test Requirement

Add the oversized/degenerate stroke tests from R2.

---

# 48. Task 5 Card Test Requirement

Make exact fill/stroke command counts and shadow reset ordering mandatory.

---

# 49. CURRENT_STATE

Update only to record:

```text
Task 5 preflight stopped correctly.
R1–R3 canonical rendering blockers were documented/fixed.
Task 5 remains incomplete.
Next action: re-run Phase 3 Task 5.
```

Use repository style.

Do NOT mark Task 5 complete.

---

# 50. Scene Graph

Do NOT change:

```text
SCENE_GRAPH_VERSION = "1.1"
```

No Scene Graph amendment is required.

---

# 51. Task 3 Semantics

Do NOT change Task 3 scratch→scene common pipeline.

Task 5 still draws type-specific content on scratch with:

```text
globalAlpha = 1
common filter = none
```

---

# 52. No Code Changes

This task MUST NOT modify:

```text
packages/scene-renderer/src/*
packages/scene-renderer/test/*
packages/template-engine/*
packages/template-schema/*
```

No dependencies.

No manifest.

No lockfile.

No migration.

---

# 53. Documentation Self-Audit

After edits, search active canonical/Task 5 sections for stale conflicting phrases equivalent to:

```text
cover by oversized destination
negative cover dx/dy
clip oversized destination for cover
use original radius on inset stroke path
clamp oversized stroke
draw degenerate oversized border
draw separate shadow pass
draw shadow fill then background fill again
Card shadow technique implementation-defined
```

No implementation-significant ambiguity may remain.

---

# Completion Gate

This fix is complete only if:

```text
[ ] R1 verified and closed
[ ] centered source crop exact
[ ] cover crop formulas exact
[ ] nine-argument drawImage exact
[ ] cover destination exact local box
[ ] no negative oversized destination cover
[ ] R2 verified and closed
[ ] half-stroke inset exact
[ ] inset path width/height exact
[ ] inset radius formula exact
[ ] oversized rectangle stroke omitted
[ ] oversized ellipse stroke omitted
[ ] oversized Card border omitted
[ ] fill/background unaffected by omitted stroke
[ ] R3 verified and closed
[ ] Card shadow uses one background fill pass
[ ] no shadow-only duplicate fill
[ ] background color/alpha preserved
[ ] preset shadow alpha comes from shadowColor
[ ] explicit shadow reset before border
[ ] border is shadow-free
[ ] common opacity/blur separation preserved
[ ] SCENE_RENDERER.md synchronized
[ ] Phase 3 Task 5 acceptance criteria synchronized
[ ] Task 5 instruction synchronized
[ ] CURRENT_STATE records fix
[ ] Scene Graph remains 1.1
[ ] no implementation code/tests/dependencies/manifests/lockfiles changed
[ ] Task 5 remains incomplete
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## R1 — Cover Geometry

Report exact:

- scale,
- cropWidth/cropHeight,
- sourceX/sourceY,
- destination rectangle,
- `drawImage` overload.

## R2 — Stroke Inset / Radius

Report exact:

- inset,
- inset path dimensions,
- inset radius,
- oversized stroke omission,
- rectangle/Card/ellipse behavior.

## R3 — Card Shadow

Report exact:

- draw order,
- number of fill passes,
- shadow source,
- preset state,
- shadow reset,
- border behavior,
- common opacity/blur separation.

## Task 5 Synchronization

Confirm SCENE_RENDERER, Phase 3 plan and Task 5 instruction now agree.

## Scene Graph

Confirm:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 3 Task 1 is complete.
Phase 3 Task 2 is complete.
Phase 3 Task 3 is complete.
Phase 3 Task 4 is complete.
Phase 3 Task 5 is not complete.
```

## Known Issues

List any remaining implementation-significant Task 5 ambiguity.

## Final Decision

Use exactly one:

**Task 5 rendering semantics fixed. Re-run Phase 3 Task 5.**

or:

**Task 5 rendering semantics remain ambiguous. Do not re-run Task 5 yet.**

Do not begin Task 5 implementation automatically.
