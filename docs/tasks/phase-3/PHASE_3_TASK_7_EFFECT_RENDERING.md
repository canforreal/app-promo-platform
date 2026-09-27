# Codex Task — Phase 3 / Task 7
## Effect Rendering

Phase 3 Task 6 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
16 test files
216 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1200 tests passed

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
Task 6 — Device & Video Rendering
```

Implement only:

**Phase 3 — Task 7: Effect Rendering**

Do NOT begin Task 8.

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
8. current `ResolvedEffectNodeV1`
9. current resolved effect union/types
10. Task 3 common-node/scratch pipeline
11. Task 3 generic clipping/path helpers
12. Task 5 Card shadow implementation only as a Canvas-shadow reference
13. current Scene Renderer tests
14. package metadata only as needed

Do not load unrelated application/business/infrastructure code.

---

# 0. Mandatory Preflight

BEFORE modifying code, verify CURRENT canonical Task 7 contracts.

Confirm the current effect union contains exactly the canonical V1 variants:

```text
glow
grain
dotPattern
gridPattern
```

or the exact current literal names.

Verify the exact public fields and constraints for EACH variant.

Verify `SCENE_RENDERER.md` defines implementation-ready semantics for:

```text
Glow:
- local geometry
- source fill color
- intensity
- shadow color
- shadow blur
- shadow offsets
- exact fill-call count
- common node.blur separation

Grain:
- seed
- exact deterministic PRNG algorithm
- PRNG state normalization
- density/count or sampling rule
- point/pixel geometry
- intensity/opacity rule
- color rule
- coordinate domain
- loop/order semantics
- exact complexity count and budget

Dot pattern:
- spacing
- radius/size
- origin
- color/opacity
- row/column inclusion boundaries
- exact iteration order
- exact path lifecycle and fill count
- exact complexity count and budget

Grid pattern:
- spacing
- line width
- origin
- color/opacity
- vertical/horizontal line inclusion boundaries
- exact draw order
- exact path lifecycle, stroke count and intersection behavior
- exact complexity count and budget
```

If ANY field, formula, constant, iteration boundary, alpha rule, PRNG step, geometry rule or Canvas command order is still ambiguous:

```text
STOP.
Do not modify code.
Report exact documentation blocker.
```

Do not invent effect visuals.

---

# 1. Goal

Implement deterministic scratch-stage drawing callbacks for:

```text
ResolvedEffectNodeV1
```

covering all four canonical V1 variants.

All effect rendering occurs inside Task 3's scratch-stage callback.

Task 7 MUST NOT:

- acquire resources,
- call providers,
- reapply world transform,
- apply common node opacity,
- apply common node blur,
- implement transitions,
- implement the final renderer API.

---

# 2. Task 3 Boundary

Task 3 already applies:

```text
worldTransform
scratch globalAlpha = 1
scratch common filter = "none"
scratch clear
scratch→scene composite
node.opacity
node.blur
layer ordering
```

Task 7 MUST NOT reapply:

```text
node.worldTransform
node.opacity
node.blur
```

---

# 3. Effect Local Bounds

All effect-specific geometry uses the node-local rectangle:

```text
[0, node.width] × [0, node.height]
```

No world coordinates.

No DPR scaling.

---

# 4. Synchronous Rendering

Task 7 effect rendering is synchronous.

No:

```text
Promise
await
AbortSignal
resource provider
network
filesystem
```

---

# 5. Closed Effect Union

Implement EVERY current canonical V1 effect variant and no extras.

No:

```text
custom shader
custom canvas callback
SVG filter
WebGL effect
plugin effect
```

---

# 6. Exhaustive Dispatch

Internal effect dispatch MUST be exhaustive.

An impossible unknown effect variant reaching Task 7 must fail safely with:

```text
renderer_invariant_violation
```

Do not silently ignore unknown variants.

Do not expose raw object content.

---

# GLOW

# 7. Glow Must Follow Canonical One-Fill Rule

Preserve the already-reviewed canonical Glow semantics.

Glow uses exactly ONE shadow-enabled source fill operation.

Do NOT implement:

```text
normal fill + second shadow fill
shadow-only duplicate pass
multiple glow rings
```

unless canonical docs explicitly changed since review.

---

# 8. Glow Local Geometry

Use the exact canonical Glow source geometry from `SCENE_RENDERER.md`.

Expected canonical V1 geometry is the full local rectangle:

```text
x = 0
y = 0
width = node.width
height = node.height
```

If current docs define a different exact path, use that.

---

# 9. Glow State

Inside the Task 3 scratch callback, set exactly the canonical Glow state.

Previously canonicalized semantics include conceptually:

```text
shadowOffsetX = 0
shadowOffsetY = 0
shadowBlur = effect.blur
shadowColor = effect.color at effect.intensity alpha
fillStyle = effect.color at effect.intensity alpha
```

Use the exact current effect field names and canonical color conversion.

---

# 10. Glow Intensity

Use the exact current intensity range/validation from Scene Graph.

Do NOT multiply Glow intensity into:

```text
ctx.globalAlpha
```

Task 3 common node opacity remains separate.

---

# 11. Glow Common Blur Separation

Task 7 Glow-specific:

```text
effect.blur
```

maps to Canvas shadow blur exactly as canonical.

Task 3 common:

```text
node.blur
```

remains the later scratch→scene common filter.

Never calculate:

```text
node.blur + effect.blur
```

---

# 12. Glow Draw Count

Exactly one canonical source fill call.

Tests MUST lock this.

---

# 13. Glow Zero Intensity

When `effect.intensity` is zero:

- structural effect rendering remains valid,
- source/shadow are visually transparent,
- no variant is silently omitted as a different semantic state unless docs explicitly permit command elision.

Follow exact current canonical rule.

---

# 14. Glow Zero Blur

If:

```text
effect.blur = 0
```

shadow blur is zero.

The canonical source fill remains according to intensity.

Do not switch to another effect algorithm.

---

# 15. Glow State Isolation

Glow shadow state MUST NOT leak to another effect/node.

Task 3 scratch callback state isolation is the outer boundary.

Task 7 should still set every Glow-owned shadow field deterministically.

---

# GRAIN

# 16. Deterministic Grain Only

Grain MUST use the exact persisted:

```text
seed
```

from the resolved effect payload.

Never use:

```text
Math.random()
crypto
current time
frame time
performance.now()
```

for grain positions/intensities.

---

# 17. Canonical PRNG

Implement EXACTLY the named/formalized PRNG in `SCENE_RENDERER.md`.

The prior documentation review recorded deterministic:

```text
xorshift32
```

behavior.

Use the exact canonical state transition, unsigned/signed normalization and output mapping documented there.

Do NOT implement a different xorshift variant.

---

# 18. Seed Normalization

Use exact canonical seed initialization.

Important edge cases must be preflighted/documented already, including if applicable:

```text
seed = 0
negative seed
large signed/unsigned values
```

Do not invent a nonzero fallback unless canonical docs require one.

---

# 19. PRNG Helper

Create one small internal pure deterministic PRNG helper if appropriate.

It MUST:

- be deterministic,
- have no module-global mutable state,
- initialize per effect render from resolved seed,
- remain internal.

Do not export it from package root.

---

# 20. Grain Sample Count / Density

Use exactly:

```text
grainColumns = ceil(node.width)
grainRows = ceil(node.height)
grainCellCount = grainColumns * grainRows
```

Validate both axis counts as finite non-negative safe integers and validate the product with the
canonical overflow-safe product rule before initializing the PRNG or issuing an effect-specific
Canvas command.

Do NOT choose:

- arbitrary particle count,
- arbitrary percentage,
- device-dependent density,
- DPR-based density.

If formula is not exact:

STOP in preflight.

---

# 21. Grain Coordinate Mapping

Use exact canonical mapping from PRNG outputs to local coordinates.

Coordinates must be based on:

```text
node.width
node.height
```

only.

No world or target coordinates.

---

# 22. Grain Primitive Geometry

Use the exact canonical primitive:

- pixel,
- rectangle,
- circle,
- or documented equivalent.

Do NOT choose at implementation time.

Use exact size/radius.

---

# 23. Grain Alpha / Intensity

Use exact canonical intensity/opacity rule.

Do NOT route intensity through Task 3 common `globalAlpha`.

Effect-specific alpha is scratch content; common node opacity is applied later.

---

# 24. Grain Color

Use exact resolved/canonical color rule.

No random color unless canonical PRNG explicitly defines it.

No hidden grayscale assumption if the docs define a color field.

---

# 25. Grain Iteration Order

Traversal is exactly row-major:

```text
for rowIndex = 0; rowIndex < grainRows; rowIndex++:
  for columnIndex = 0; columnIndex < grainColumns; columnIndex++:
    x = columnIndex
    y = rowIndex
    advance PRNG once and draw this cell
```

Y is outer and X is inner. This exact order associates each PRNG output with its cell. No
column-major or floating-coordinate termination loop is allowed.

Same:

```text
effect payload
node dimensions
seed
```

must produce the same Canvas command sequence.

---

# 26. Grain Zero Density / Intensity

Follow exact current canonical zero-value semantics.

Do not invent special fallback.

---

# 26A. Effect Complexity Budgets

The exact internal architecture limits are:

```text
MAX_GRAIN_CELLS_V1 = 8_388_608
MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
```

Grain requires `grainCellCount <= MAX_GRAIN_CELLS_V1`. Dot requires
`dotColumns*dotRows <= MAX_PATTERN_PRIMITIVES_V1`. Grid requires
`verticalCount+horizontalCount <= MAX_PATTERN_PRIMITIVES_V1`. Count validation occurs before any
effect-specific Canvas path/draw command. A non-finite, negative, unsafe-integer, or over-budget
derived count returns `effect_complexity_exceeded` at the supplied node path.

For Grain/Dot/Grid this validation occurs before the shared local effect clip as well as before the
variant path/draw commands. A rejected effect issues no clip `beginPath`/`rect`/`clip` commands.

Use precomputed integer counts and `index < count` loops only. For a two-axis product, after both
counts are known non-negative safe integers, treat zero on either axis as total zero; otherwise
reject when `countX > floor(budget/countY)` before multiplication. Use an equivalent safe-integer
check for Grid addition. Do not allocate an item array to calculate counts.

Complexity failure performs no partial rendering and does not clamp dimensions/spacing, subsample,
change spacing, or consult hardware, DPR, memory, or timing. The constants and count helpers remain
internal and are not package-root exports.

---

# DOT PATTERN

# 27. Dot Pattern Geometry

Implement exact canonical dot pattern fields and formulas.

Use actual public fields.

Do not invent:

- default spacing,
- default radius,
- random jitter,
- alternate origin.

---

# 28. Dot Pattern Origin

The exact canonical origin is:

```text
dotOriginX = 0
dotOriginY = 0
```

Do not center or rephase the pattern.

---

# 29. Dot Inclusion Boundaries

For either axis use:

```text
available = dimension - origin
count = available <= 0 ? 0 : ceil(available / spacing)
coordinate(index) = origin + index * spacing
0 <= index < count
```

Every center satisfies `coordinate < dimension`. A center exactly equal to the right or bottom
boundary is excluded; `<=` is forbidden. Validate counts and the safe product against
`MAX_PATTERN_PRIMITIVES_V1` before `beginPath()`.

---

# 30. Dot Iteration Order

Use row-major order exactly: Y/row outer, X/column inner, with coordinates derived from integer
indexes. Do not rely on Set/object iteration or floating-coordinate termination.

---

# 31. Dot Drawing Primitive

Use exactly one shared path and one fill:

```text
ctx.beginPath()
for each dot in row-major order:
  ctx.moveTo(x + effect.radius, y)
  ctx.arc(x, y, effect.radius, 0, 2 * Math.PI)
ctx.fillStyle = colorWithAlpha(effect.color, effect.opacity)
ctx.fill()
```

Do not call `closePath()`. Do not fill per dot. Overlapping circles, including
`radius > spacing/2`, do not intentionally accumulate alpha through repeated independent fills.

No CSS background patterns.

No offscreen texture unless canonical explicitly requires it.

---

# 32. Dot Color / Alpha

Use exact resolved effect color/intensity fields.

Common node opacity remains Task 3-owned.

---

# GRID PATTERN

# 33. Grid Geometry

Implement exact canonical Grid effect.

Use actual public fields.

No hidden constants.

---

# 34. Grid Origin

The exact canonical local origin is:

```text
gridOriginX = 0
gridOriginY = 0
```

Do not align the grid to world/canvas coordinates.

---

# 35. Vertical Lines

Use `verticalCount = width <= 0 ? 0 : ceil(width/spacing)` and
`x(i)=i*spacing` for `0 <= i < verticalCount`. Every X satisfies `x < node.width`; a line exactly
on the right boundary is excluded. No inferred centering or floating-coordinate termination.

---

# 36. Horizontal Lines

Use `horizontalCount = height <= 0 ? 0 : ceil(height/spacing)` and
`y(i)=i*spacing` for `0 <= i < horizontalCount`. Every Y satisfies `y < node.height`; a line
exactly on the bottom boundary is excluded.

---

# 37. Grid Line Width

Use exact resolved/canonical line width.

Do not use ambient Canvas `lineWidth`.

Set it deterministically.

---

# 38. Grid Stroke Color

Use exact canonical resolved color/alpha.

No theme lookup.

---

# 39. Grid Path Strategy

Validate `verticalCount+horizontalCount` as a safe integer not exceeding
`MAX_PATTERN_PRIMITIVES_V1` before `beginPath()`. Then use exactly:

```text
ctx.beginPath()
append all vertical lines in ascending X
append all horizontal lines in ascending Y
ctx.lineWidth = effect.lineWidth
ctx.strokeStyle = colorWithAlpha(effect.color, effect.opacity)
ctx.lineCap = "butt"
ctx.lineJoin = "miter"
ctx.stroke()
```

Each vertical uses `moveTo(x,0)` then `lineTo(x,node.height)`. Each horizontal uses
`moveTo(0,y)` then `lineTo(node.width,y)`. Exactly one shared path and one stroke are allowed.

---

# 40. Grid Intersection Alpha

The single shared stroke defines intersection behavior. Intersections do not intentionally
accumulate alpha through separate vertical/horizontal or per-line stroke calls.

---

# 41. Effect Color Parsing

Use the existing renderer-safe canonical color representation directly.

Do NOT add a CSS parser dependency.

If conversion to alpha-bearing RGBA is required for Glow/Grain/pattern intensity, reuse one deterministic internal color helper if one already exists or add a narrow internal helper.

Do not alter canonical color values.

---

# 42. No Common-State Duplication

Effect renderers MUST NOT apply:

```text
node.worldTransform
node.opacity
node.blur
```

Task 3 owns common state.

---

# 43. Canonical Local Effect Clip

All four effects clip to the node-local rectangle exactly as required by `SCENE_RENDERER.md`.
Reuse the Task 3 local rectangle clip helper. Do not add any second or variant-specific clip.

For Grain/Dot/Grid, complete complexity validation before issuing the local clip commands.

---

# 44. Glow Clip

Apply the canonical node-local rectangle clip before the Glow-specific save/state/fill sequence.
The shadow may extend beyond the source rectangle but is clipped at the effect node's local bounds.

---

# 45. Pattern Clipping

After Grain/Dot/Grid complexity validation succeeds, apply the same canonical node-local rectangle
clip before their variant-specific commands. Fractional edge cells and primitives extending past
the bounds are clipped by this path.

---

# 46. Internal Renderer API

Create focused internal effect rendering functions, conceptually:

```text
renderEffectNodeToScratchV1(...)
renderGlowEffectV1(...)
renderGrainEffectV1(...)
renderDotPatternEffectV1(...)
renderGridPatternEffectV1(...)
```

Exact names may follow repository style.

Keep all internal.

---

# 47. No Provider Calls

Effects require no prepared resources in current V1.

Do NOT call:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

---

# 48. No Text/Image/Video/Device Reinterpretation

Task 7 does not modify prior renderers.

Refactor shared color/path helpers only if behavior remains identical and all prior tests stay green.

---

# 49. No Transition Logic

Do NOT implement:

```text
fade
slide
wipe
zoom
blur
push
```

Task 8 owns transition compositor.

---

# 50. No Scene-Surface Lifecycle

Task 7 renders inside Task 3 scratch callback only.

No surface acquire/release/pooling.

---

# 51. No Final Renderer API

Do NOT implement/export:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Task 9 owns them.

---

# 52. Safe Errors

An unsafe, non-safe-integer, or over-budget Grain/Dot/Grid derived count is an expected renderer
capability failure:

```text
effect_complexity_exceeded
```

It preserves the supplied canonical effect-node path and occurs before effect-specific Canvas
mutation. It is not `renderer_invariant_violation`.

Unexpected Canvas failure:

```text
renderer_invariant_violation
```

with safe deterministic message/path.

No raw Canvas exception, effect payload dump, stack or private values.

---

# 53. Invalid Effect Payload

Public Scene Graph validation should prevent malformed effects.

If an impossible malformed internal effect reaches Task 7:

fail safely with:

```text
renderer_invariant_violation
```

Do NOT clamp/recover by choosing arbitrary defaults.

---

# 54. Error Path

If helper receives canonical node path:

preserve/copy it.

Do not derive graph indexes from IDs.

---

# 55. Determinism

Same:

```text
ResolvedEffectNodeV1
node dimensions
Canvas implementation
```

must produce deterministic command behavior.

Especially Grain must reproduce exact sequence.

---

# 56. No Global PRNG State

Each Grain render initializes independent PRNG state from its own seed.

Rendering another effect before it MUST NOT change the Grain output.

---

# 57. Cross-Node Isolation

Effect A rendering must not affect Effect B:

- PRNG state,
- shadow state,
- fill/stroke state,
- path,
- line width,
- transform,
- filter.

Task 3 state isolation plus Task 7 deterministic setup must guarantee this.

---

# 58. Tests — Glow

At minimum cover:

```text
one fill call
source alpha/intensity
shadow alpha/intensity
shadowOffsetX = 0
shadowOffsetY = 0
shadowBlur = effect.blur
zero intensity
zero effect blur
common node.opacity not applied here
common node.blur not applied here
no duplicate fill
```

---

# 59. Tests — Glow + Task 3 Common Blur

Integration through Task 3:

```text
Glow effect rendered on scratch
→ effect.shadowBlur used inside scratch
→ node.blur applied only scratch→scene
```

Verify no numeric merge.

---

# 60. Tests — Glow Extent / Clip

Prove exactly one local rectangle clip is established before the Glow-specific save/state/fill
sequence and that the shadow is clipped at the effect node's local bounds.

---

# 61. Tests — Grain Determinism

Same seed + same dimensions:

```text
deep-equal Canvas command sequence
```

across repeated renders.

---

# 62. Tests — Grain Seed Difference

Two different canonical seeds should produce different deterministic sequence when docs imply seed affects pattern.

Do not use probabilistic assertion.

Compare exact first N commands/coordinates.

---

# 63. Tests — Grain Render Interleaving

Render:

```text
grain A
grain B
grain A
```

First and third A command sequence must match.

No shared PRNG state.

---

# 64. Tests — Grain Edge Seed

Cover canonical edge seed values defined by docs, especially zero if permitted.

No infinite xorshift zero-state surprise unless canonicalized.

---

# 65. Tests — Grain Bounds

Every generated primitive must obey exact canonical local coordinate/bounds rule.

No DPR/world dependence.

Also cover row-major PRNG-to-cell association, fractional dimensions, the exact accepted
`MAX_GRAIN_CELLS_V1` count, budget+1 rejection before draw, unsafe derived counts, and absence of
floating-progress loops. Complexity tests must exercise count logic without drawing millions of
commands where possible.

---

# 66. Tests — Dot Pattern

Cover:

- exact first origin,
- spacing,
- radius/size,
- boundary inclusion,
- right/bottom equality exclusion,
- row-major Y-outer/X-inner order,
- one `beginPath` and one total `fill`,
- no per-dot fill or `closePath`,
- overlapping radii retaining one-fill semantics,
- exact budget acceptance and budget+1/tiny-spacing rejection before path commands,
- small node with zero/one/multiple dots,
- color/alpha.

Use exact command assertions.

---

# 67. Tests — Grid Pattern

Cover:

- exact origin,
- spacing,
- line width,
- first/last vertical line,
- first/last horizontal line,
- small bounds,
- vertical ascending order before horizontal ascending order,
- right/bottom equality exclusion,
- one shared `beginPath` and one total `stroke`,
- deterministic butt cap and miter join,
- color/alpha,
- one-shared-stroke intersection semantics,
- exact budget acceptance and budget+1/tiny-spacing rejection before path commands.

---

# 68. Tests — Effect Union Exhaustiveness

Each canonical effect variant renders through the internal Task 7 effect dispatcher.

Malformed/unknown cast fails invariant.

---

# 69. Tests — Common-State Separation

Task 7 effect renderer itself MUST NOT reapply:

```text
worldTransform
node.opacity
node.blur
```

Task 3 integration tests should prove these remain outer-pipeline-owned.

---

# 70. Tests — Opacity Zero

Through Task 3:

```text
node.opacity = 0
```

must still execute effect scratch drawing and scratch→scene composite with alpha zero.

Do not skip effect generation.

---

# 71. Tests — Canvas Failure Safety

Simulate effect-specific Canvas failure.

Expected safe invariant error.

No raw secret/error details.

---

# 72. Tests — State Isolation

Verify:

- Glow shadow state does not leak,
- Grid lineWidth/strokeStyle does not leak,
- Grain fill state does not leak,
- Dot path state does not leak.

---

# 73. Tests — Public Export Boundary

Package root MUST NOT export:

```text
renderEffect...
xorshift...
grain...
dotPattern...
gridPattern...
glow...
```

helpers.

---

# 74. Tests — No Provider / No Transition

Task 7 helpers have no provider dependency and no transition API.

---

# 75. Performance Discipline

No absolute timing threshold.

Keep loops bounded by `MAX_GRAIN_CELLS_V1=8_388_608` and
`MAX_PATTERN_PRIMITIVES_V1=1_048_576`. Precompute and validate safe integer counts before any
effect-specific Canvas mutation. Use integer index/count loops only; floating-coordinate
termination loops are forbidden.

Do not create:

- unbounded while loops,
- per-pixel full-canvas loops unless canonical Grain explicitly requires it and limits make it safe,
- DOM nodes,
- ImageData allocations unless canonical docs explicitly require them.

An unsafe or over-budget count returns `effect_complexity_exceeded` without partial rendering,
clamping, subsampling, spacing changes, or adaptive degradation.

---

# 76. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No PRNG package.

No graphics/effect library.

---

# 77. Security

Production Task 7 source MUST NOT use:

```text
eval
Function
innerHTML
fetch
XMLHttpRequest
fs
node:fs
raw SVG injection
Math.random
Date.now
performance.now
```

---

# 78. Dependency Boundary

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

# 79. Existing Regressions

All current baselines must remain green:

```text
Scene Renderer: 216 tests
Template Engine: 419 tests
Template Schema: 470 tests
Repository: 1200 tests
```

Report actual final counts.

---

# 80. Quality Gates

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

# 81. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 82. CURRENT_STATE Update

After Task 7 passes all gates, update:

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
Task 7 — Complete

Next:
Task 8 — Scene Surfaces & Transition Compositor
```

Use exact canonical Task 8 title from:

```text
PHASE_3_SCENE_RENDERER.md
```

---

# 83. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless a genuine implementation-blocking effect ambiguity is discovered.

If so:

```text
STOP.
Do not silently choose an effect algorithm.
Report exact issue.
```

---

# 84. Scope Check

Before completion confirm Task 7 did NOT implement:

```text
resource-provider invocation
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

# 85. Completion Gate

Task 7 is complete only if:

```text
[ ] preflight passed
[ ] effect union exact
[ ] all four V1 variants implemented
[ ] exhaustive internal dispatch
[ ] Glow one-fill rule exact
[ ] Glow intensity exact
[ ] Glow effect.blur exact
[ ] common node.blur separation preserved
[ ] common node.opacity separation preserved
[ ] canonical Glow clipping policy exact
[ ] Grain uses persisted seed
[ ] exact canonical PRNG implemented
[ ] no Math.random/current time
[ ] Grain sample/density formula exact
[ ] Grain coordinate mapping exact
[ ] Grain primitive geometry exact
[ ] Grain alpha/color exact
[ ] no global PRNG state
[ ] MAX_GRAIN_CELLS_V1 = 8_388_608 exact
[ ] Grain row-major PRNG-to-cell order exact
[ ] Grain count validated before drawing
[ ] Dot pattern origin exact
[ ] Dot spacing/radius exact
[ ] Dot boundary inclusion exact
[ ] Dot iteration order exact
[ ] Dot one shared path / one fill exact
[ ] Dot overlap semantics exact
[ ] Grid origin exact
[ ] Grid spacing/line width exact
[ ] Grid boundary inclusion exact
[ ] Grid path/stroke strategy exact
[ ] Grid intersection behavior exact
[ ] Grid verticals before horizontals exact
[ ] Grid one shared path / one stroke exact
[ ] MAX_PATTERN_PRIMITIVES_V1 = 1_048_576 exact
[ ] unsafe or over-budget counts fail with effect_complexity_exceeded before draw
[ ] no floating-coordinate termination loops
[ ] no complexity clamp, partial render, subsampling, or adaptive degradation
[ ] no provider calls
[ ] no transition logic
[ ] renderers synchronous
[ ] safe invariant handling
[ ] state isolation preserved
[ ] internal helpers not exported
[ ] no new dependencies
[ ] Task 1–6 regressions pass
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
[ ] Task 8 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 7 preflight passed.

## Glow

Report:

- geometry
- exact Canvas state
- one-fill rule
- intensity
- effect blur
- clipping policy
- common opacity/blur separation

## Grain

Report:

- seed handling
- exact PRNG
- sample/count formula
- coordinate mapping
- primitive geometry
- alpha/color
- determinism

## Dot Pattern

Report:

- origin
- spacing
- radius/size
- bounds
- iteration order
- color/alpha

## Grid Pattern

Report:

- origin
- spacing
- line width
- boundary rules
- Canvas path/stroke strategy
- intersection semantics
- color/alpha

## Task 3 Integration

Confirm effects render only inside scratch callback and do not reapply:

```text
worldTransform
node.opacity
node.blur
```

## Public Package Boundary

Confirm Task 7 helpers remain internal and no operational renderer API was added.

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 7 regressions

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

Confirm Task 8+ and Task 9 functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 7 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 7 complete. Task 8 may begin.**

or:

**Phase 3 Task 7 incomplete. Do not begin Task 8.**

Do not begin Task 8 automatically.
