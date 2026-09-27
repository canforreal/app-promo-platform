# Codex Task — Phase 2 / Task 6
## Group Transform, Propagation & Deterministic Flattening

Phase 2 Task 5 is complete.

Verified current state:

```text
Template Engine tests: 233 passed
Repository tests: 798 passed
Template Schema tests: 470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 6: Group Transform, Propagation & Deterministic Flattening**

Do not begin Task 7.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/architecture/SCENE_ENGINE.md`
7. `docs/plans/PHASE_2_SCENE_ENGINE.md`
8. `packages/template-schema/src/index.ts`
9. only Template Schema modules needed to verify:
   - common layer transform
   - GroupLayer
   - group child references
   - scene layer ordering
   - zIndex
   - opacity
   - visibility
   - activeRange
   - animation ownership
10. current `packages/template-engine/src/animation/*`
11. current `packages/template-engine/src/visibility/*`
12. current `packages/template-engine/src/compilation/*`
13. current `packages/template-engine/src/runtime/*`
14. current Task 1 Scene Graph contracts
15. existing Template Engine tests

Do not load unrelated renderer, billing, database, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, verify CURRENT canonical docs against CURRENT Phase 1 public schema and existing Phase 2 implementation.

Verify exact names/shapes for:

```text
TransformV1
x
y
width
height
scaleX
scaleY
rotationDeg
anchorX
anchorY
opacity
zIndex
visible
activeRange
GroupLayer
group child IDs / membership representation
scene.layers[]
```

Verify canonical guarantees for:

```text
global uniqueness of layer IDs
single-parent groups
no group self-reference
no group cycles
valid child references
group max child count
scene ownership of group children
```

Verify existing Task 4/5 internal primitive signatures before integrating them.

Verify canonical semantics for:

```text
anchor-position meaning of x/y
screen coordinate system
clockwise positive rotation
column-vector matrices
local matrix order
ancestor → descendant composition
group visibility propagation
group active-range propagation
group opacity multiplication
group blur addition
group non-renderability
group non-stacking-context behavior
flattening exactly once
zIndex + original scene-array index ordering
```

If a genuine contradiction exists that requires choosing one behavior:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report exact conflicting files/sections and minimum documentation fix.
```

Do not silently choose a side.

---

# Goal

Implement deterministic renderer-neutral local scene flattening primitives that consume:

- one validated SceneV1
- Task 3 aspect-adjusted/base layer state
- Task 4 local animation evaluation
- Task 5 local visibility/activeRange evaluation
- one already-derived scene-local `localTimeMs`

and produce deterministic flattened renderable-layer state containing enough resolved spatial/propagation data for later Tasks 7–9.

Task 6 owns:

- local affine matrix construction
- nested parent/group matrix composition
- local animation integration
- local visibility integration
- ancestor visibility propagation
- ancestor active-range propagation
- ancestor opacity propagation
- ancestor blur propagation
- group graph traversal/indexing
- one-emission flattening
- deterministic final draw ordering

Task 6 DOES NOT own:

- global `timeMs`
- active-scene selection
- global→local time conversion
- transition progress
- audio state
- public compile/resolve API
- actual drawing/rendering

---

# 1. Time Ownership

Task 6 receives:

```text
localTimeMs
```

already derived for the scene.

It MUST NOT accept global:

```text
timeMs
```

as a substitute.

Task 7 owns:

```text
global timeMs → active scene(s) → sceneLocalTimeMs
```

Task 6 evaluates one scene at one supplied scene-local time.

---

# 2. Fractional Local Time

`localTimeMs` may be fractional.

Pass it unchanged to:

- Task 4 animation evaluator
- Task 5 visibility/activeRange evaluator

Do not round.

Task 6 itself performs no keyframe/typewriter timing math.

---

# 3. Canonical Coordinate System

Use:

```text
+X = right
+Y = down
```

Positive:

```text
rotationDeg
```

means clockwise in this screen coordinate system.

Do not import CSS/DOM transform semantics.

---

# 4. Anchor Position Meaning

Canonical:

```text
transform.x
transform.y
```

represent the location of the layer's ANCHOR point in the current parent coordinate space.

They do NOT represent the top-left corner.

For top-level layers:

```text
parent space = scene canvas space
```

For grouped layers:

```text
parent space = parent GroupLayer local space
```

---

# 5. Local Geometry

Each layer has:

```text
width
height
anchorX
anchorY
```

Anchor pixel offset:

```text
anchorPxX = width  * anchorX
anchorPxY = height * anchorY
```

Before transform, local geometry is:

```text
[0,width] × [0,height]
```

Do not alter width/height in Task 6.

---

# 6. Animation-Adjusted Local State

Canonical order before matrix construction:

```text
base layer state
→ selected aspect override
→ Task 4 animation evaluation at localTimeMs
→ local matrix construction
→ ancestor composition
```

Task 6 MUST use Task 4 evaluated:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

Do not rebuild animation sampling.

---

# 7. Width / Height / Anchor Source

Task 4 does not animate:

```text
width
height
anchorX
anchorY
```

Task 6 takes these from the selected-aspect/base state produced using Task 3 semantics.

Do not introduce width/height/anchor animation.

---

# 8. Canonical Matrix Representation

Reuse Task 1:

```text
Matrix2DV1 {
  a
  b
  c
  d
  tx
  ty
}
```

Mathematical layout:

```text
| a  c  tx |
| b  d  ty |
| 0  0   1 |
```

Column vectors:

```text
p' = M * p
```

Do not introduce another matrix type.

---

# 9. Primitive Translation Matrix

Use canonical homogeneous translation:

```text
T(tx,ty) =
| 1  0  tx |
| 0  1  ty |
| 0  0   1 |
```

serialized as:

```text
a=1
b=0
c=0
d=1
tx=tx
ty=ty
```

---

# 10. Primitive Scale Matrix

Canonical:

```text
S(sx,sy) =
| sx  0   0 |
| 0   sy  0 |
| 0   0   1 |
```

---

# 11. Primitive Clockwise Rotation Matrix

Because:

```text
+X right
+Y down
positive angle clockwise
```

use the matrix consistent with canonical docs.

Expected screen-space clockwise form under the documented column-vector convention:

```text
R(θ) =
| cosθ  -sinθ  0 |
| sinθ   cosθ  0 |
| 0      0      1 |
```

If canonical docs explicitly define another formula, STOP in preflight rather than guessing.

---

# 12. Degrees to Radians

Use:

```text
radians = rotationDeg * Math.PI / 180
```

Do not normalize stored/evaluated rotation.

---

# 13. Canonical Local Matrix

Construct:

```text
M_local =
T(x,y)
*
R(rotationDeg)
*
S(scaleX,scaleY)
*
T(-anchorPxX,-anchorPxY)
```

This exact order is mandatory.

Do NOT add an extra positive anchor translation.

---

# 14. Matrix Multiplication

Implement one deterministic helper returning:

```text
left * right
```

under the column-vector convention.

Do not reverse operands.

---

# 15. Identity Matrix

Use:

```text
I =
|1 0 0|
|0 1 0|
|0 0 1|
```

for top-level parent world state.

---

# 16. Top-Level World Matrix

For a top-level layer:

```text
M_world(layer) = M_local(layer)
```

---

# 17. Child World Matrix

For a child:

```text
M_world(child) =
M_world(parentGroup)
*
M_local(child)
```

Ancestor → descendant composition.

---

# 18. Nested Groups

For nested groups:

```text
M_world(groupN) =
M_world(parentGroup)
*
M_local(groupN)
```

Visual descendants compose through the full ancestor chain exactly once.

---

# 19. No Renderer Reconstruction

Task 6 produces final common:

```text
worldTransform
```

for each flattened visual layer.

Renderer must not traverse groups or reconstruct anchor math.

---

# 20. Task 5 Local Visibility Reuse

For each layer, reuse Task 5 local state.

Do NOT duplicate:

- activeRange inclusivity
- visible semantics
- local renderActive formula

---

# 21. Ancestor Gate

A visual layer may be emitted only when:

```text
self local renderActive
AND
every ancestor group local renderActive
```

If any ancestor is hidden/inactive, omit the descendant.

---

# 22. Child Cannot Override Ancestor

A visible/active child cannot override an invisible/inactive ancestor.

No escape hatch.

---

# 23. Group Is Non-Renderable

GroupLayer itself is NEVER emitted.

It contributes only propagation state.

No `ResolvedGroupNodeV1`.

---

# 24. Group Opacity

Task 4 supplies LOCAL opacity.

For a visual child:

```text
resolvedOpacity =
childLocalOpacity
*
product(all ancestor group local opacities)
```

No group compositor node.

---

# 25. Opacity Zero

A final opacity of `0` does NOT itself change structural emission.

If visibility/active gates allow the node, it may be emitted with:

```text
opacity = 0
```

---

# 26. Group Blur

Task 4 supplies LOCAL blur.

For a visual child:

```text
resolvedBlur =
clamp(
  childLocalBlur
  + sum(all ancestor group local blur values),
  0,
  500
)
```

Perform one final canonical clamp.

---

# 27. Effect Blur Separation

EffectLayer payload blur such as `glow.blur` stays separate.

Common resolved blur includes only:

```text
child generic local blur
+ ancestor group generic blur
```

---

# 28. No Group Stacking Context

GroupLayer:

- has no paint primitive
- creates no isolated stacking context
- does not pass its zIndex to children
- does not relocate children based on group scene position

---

# 29. Final Draw Order

Every emitted visual layer sorts by:

```text
1. its own zIndex ascending
2. its own original scene.layers[] index ascending
```

Lower draws first.

---

# 30. Equal zIndex

Equal-z ties use the child's own original scene-array index.

Do NOT use:

- group position
- group child-list order
- DFS order
- layer ID

---

# 31. Flatten Exactly Once

Every non-group visual layer is emitted:

```text
0 or 1 times
```

A grouped child must not also be emitted as top-level output.

---

# 32. Canonical Flattening Algorithm

Observable semantics must match:

1. index scene layers and original array indexes
2. build/verify parent mapping
3. iterate original `scene.layers[]`
4. skip GroupLayer as output
5. for each visual:
   - resolve ancestor chain
   - evaluate local animation
   - evaluate local visibility
   - build local matrix
   - compose ancestor matrices
   - propagate ancestor gate
   - multiply opacity
   - add/clamp blur
   - emit at most once
6. sort emitted visuals by:
   - own zIndex
   - own original scene index

Implementation may memoize but semantics must match.

---

# 33. Single-Parent Guarantee

Valid TemplateV1 guarantees at most one group parent.

Impossible multi-parent state:

```text
engine_invariant_violation
```

No first/last parent wins.

---

# 34. Cycle / Self-Reference / Unknown Child

Impossible internal states must fail safely:

- group cycle
- self-reference
- unknown child
- cross-scene child reference where applicable

Expected:

```text
engine_invariant_violation
```

No silent repair.

---

# 35. Duplicate Layer IDs

If impossible duplicate IDs reach Task 6 indexing:

```text
engine_invariant_violation
```

Do not last-write-wins.

---

# 36. Group Child Order

Group child-list order is structural only.

It MUST NOT override final zIndex + original scene-index ordering.

---

# 37. Task 4 Reuse

Use existing Task 4 local animation evaluator.

Do NOT duplicate easing or track sampling.

Evaluate each needed layer/group once per resolution call where practical.

---

# 38. Task 5 Reuse

Use existing Task 5 local visibility evaluator.

Do NOT duplicate activeRange or visible logic.

---

# 39. Task 3 Reuse

Use Task 3 selected-aspect/base state.

Do not reselect aspect variant during traversal.

---

# 40. Runtime Boundary

Do not redo Task 2:

- input resolution
- theme resolution
- font resolution

Task 6 is spatial/propagation/flattening only.

---

# 41. Internal Flattened State

Implement an INTERNAL contract conceptually:

```text
FlattenedVisualLayerStateV1 {
  sceneId
  layerId
  layerType
  originalSceneIndex
  zIndex
  width
  height
  worldTransform
  opacity
  blur
}
```

Exact naming may follow repository style.

It may retain narrowly needed internal source-layer identity/reference for later integration, but it must NOT become a public Scene Graph extension.

---

# 42. Final Type-Specific Node Assembly

Task 6 does NOT need to assemble every public type-specific resolved node payload.

Leave full node assembly to later integration unless current canonical plan explicitly assigns it here.

Task 6 must provide resolved common spatial/propagation state.

---

# 43. Width / Height

Preserve selected-aspect resolved:

```text
width
height
```

finite and positive.

No world-space AABB is required.

---

# 44. No Clipping / AABB

Do not invent:

- group clipping
- overflow-hidden groups
- world-space AABB
- transformed corner bounds

unless canonical schema explicitly defines them.

---

# 45. Numeric Safety

Generated:

```text
Matrix2DV1
resolvedOpacity
resolvedBlur
```

must be finite.

Impossible non-finite result:

```text
engine_invariant_violation
```

Do not let generic clamping hide NaN/Infinity.

---

# 46. zIndex Domain

Use canonical Template Schema zIndex domain unchanged.

Do not clamp or normalize.

---

# 47. Required Matrix Tests

Test:

- identity
- translation
- scale
- rotation 0°
- rotation 90°
- rotation 180°
- multiplication order

Use numeric closeness for trig residuals.

Canonical 90° must map local +X toward +Y in the screen coordinate convention.

---

# 48. Required Anchor Tests

At minimum:

### Center anchor

```text
width=100
height=50
anchor=(0.5,0.5)
x=200
y=300
scale=1
rotation=0
```

Local anchor point `[50,25]` maps to `[200,300]`.

### Top-left anchor

`[0,0]` maps to `(x,y)`.

### Bottom-right anchor

`[width,height]` maps to `(x,y)` when transform otherwise identity.

---

# 49. Parent/Child Order Regression

Use parent and child transforms where:

```text
parent * child
```

and:

```text
child * parent
```

differ.

Assert ancestor→descendant order.

---

# 50. Nested Group Transform Test

At least:

```text
Group A
  Group B
    Visual C
```

Verify:

```text
M_world(C)
=
M_local(A)
*
M_local(B)
*
M_local(C)
```

---

# 51. Animated Group Test

Animate a group local property using Task 4.

Verify descendant matrix uses evaluated group state.

No world-space animation.

---

# 52. Aspect + Animation + Group Regression

Verify chain:

```text
base
→ aspect override
→ animation
→ parent composition
```

Original pre-aspect value must not leak into world transform.

---

# 53. Visibility Propagation Tests

Cover:

- hidden ancestor + visible child → omitted
- inactive ancestor + active child → omitted
- deeper nested hidden ancestor → omitted
- active ancestors + inactive child → omitted
- all gates active → emitted

---

# 54. Opacity Tests

Cover:

```text
single group × child
nested groups × child
final opacity 0 still emitted if gates active
```

---

# 55. Blur Tests

Cover:

- no group blur
- group blur only
- child blur only
- nested group blur
- group + child blur
- final clamp at 500
- no group node emitted

---

# 56. Effect Blur Separation Test

Where practical:

- generic common blur
- glow payload blur

must remain separate.

---

# 57. Exactly-Once Emission Tests

Cover:

- grouped child emitted once
- nested grouped leaf emitted once
- no duplicate from scene iteration + group traversal

---

# 58. Ordering Tests

Cover:

- different zIndex
- equal zIndex
- grouped child retains own scene index
- group zIndex ignored for child ordering
- group child-list order ignored

---

# 59. Invariant Tests

Where practical bypass normal validation to test:

- cycle
- self-reference
- multi-parent
- unknown child
- duplicate layer ID

No hangs/stack overflow.

---

# 60. No Mutation

Verify no mutation of:

- SceneV1
- layer records
- group child arrays
- Task 3 metadata
- Task 4 state
- Task 5 state

---

# 61. Determinism

Same:

```text
scene
selected aspect/base state
localTimeMs
```

must produce deep-equal flattened output and order repeatedly.

---

# 62. Per-Call Indexing / Memoization

Per-call deterministic indexes/memoization are allowed.

No global mutable cross-project cache.

---

# 63. Complexity

Use predictable bounded traversal.

Reasonable approach:

- layer index once
- parent map once
- ancestor/world state memoized per call

Do not overengineer.

---

# 64. No Typewriter Reimplementation

Do not duplicate Task 5 typewriter formulas.

Task 6 spatial flattening does not need to compute type-specific text payloads.

---

# 65. No Media / Font Expansion

Do not perform:

- media lookup
- font lookup
- font loading
- text layout

---

# 66. No Active Scene Resolution

Task 6 evaluates one supplied scene-local context.

Task 7 owns global active scene selection.

---

# 67. No Transition Progress

No raw/eased transition resolution.

Task 7 owns it.

---

# 68. No Audio State

Task 8 owns root audio logical state.

---

# 69. No Public Compile / Resolve

Do not implement:

```text
compileTemplateV1()
resolveSceneGraphAtTime()
```

Task 9 owns integration.

---

# 70. No Renderer

No DOM/Canvas/SVG/WebGL/CSS transform/Chromium/FFmpeg work.

---

# 71. Suggested Module Organization

Follow repository conventions.

Conceptually:

```text
packages/template-engine/src/
  transform/
    matrix.ts
    local-transform.ts
    index.ts

  groups/
    contracts.ts
    graph.ts
    propagation.ts
    flatten.ts
    index.ts
```

Do not force this exact structure.

---

# 72. Package-Root Boundary

Keep low-level matrix/group helpers internal unless canonical docs explicitly require public export.

Task 1 public Matrix2DV1 type remains the public contract.

---

# 73. Existing Regressions

All previous Phase 2 tests must remain green:

- Task 1
- Task 2
- Task 3
- Task 4
- Task 5

Template Schema Phase 1 tests must remain green.

If preflight finds a canonical bug in Template Schema:

```text
STOP before coding.
```

---

# 74. Package Boundary

Do not add dependencies on:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
worker
billing
FFmpeg
matrix libraries
graphics libraries
```

Expected dependency changes:

```text
none
```

---

# 75. No IO

No filesystem/network/media/font/browser IO.

Pure deterministic scene-local computation.

---

# 76. Quality Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Template Engine:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 77. CURRENT_STATE Update

After Task 6 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Task 6 — Complete
Next: Task 7 — per-time timeline / transition resolution
```

Use the exact canonical Task 7 title currently present in `PHASE_2_SCENE_ENGINE.md`.

Also record:

- Matrix2DV1 construction
- anchor semantics
- parent-child composition
- group visibility/active propagation
- opacity propagation
- blur propagation/clamp
- exactly-once flattening
- final z-order semantics
- test/gate counts

Do not mark Phase 2 complete.

---

# 78. docs/index.md

No status change expected.

Do not modify unless a real index issue exists.

---

# 79. Canonical Documentation Drift

Do NOT modify:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit implementation convenience.

If preflight finds a contradiction:

```text
STOP and report.
```

---

# 80. Completion Gate

Task 6 is complete only if:

```text
[ ] preflight passes
[ ] scene-local time only
[ ] Matrix2DV1 reused
[ ] translation matrix correct
[ ] scale matrix correct
[ ] clockwise rotation matrix correct
[ ] matrix multiplication correct
[ ] anchor pixel calculation correct
[ ] local matrix order exact
[ ] no extra anchor translation
[ ] top-level world matrix correct
[ ] nested parent-child composition correct
[ ] aspect-adjusted base used
[ ] Task 4 animation reused
[ ] Task 5 visibility reused
[ ] ancestor visibility propagation implemented
[ ] ancestor activeRange propagation implemented
[ ] child cannot override hidden ancestor
[ ] group opacity multiplication implemented
[ ] group blur addition implemented
[ ] one final blur clamp [0,500]
[ ] EffectLayer glow blur kept separate
[ ] GroupLayer never emitted
[ ] no group stacking context
[ ] group zIndex does not reposition children
[ ] group child-list order does not determine draw order
[ ] every visual emitted at most once
[ ] final sort = own zIndex then own original scene index
[ ] grouped child retains own original scene index
[ ] cycle invariant handled
[ ] multi-parent invariant handled
[ ] self-reference invariant handled
[ ] unknown child invariant handled
[ ] duplicate ID invariant handled where applicable
[ ] width/height preserved
[ ] no AABB/clipping semantics invented
[ ] no mutation
[ ] deterministic output
[ ] no global timeMs validation
[ ] no active scene resolution
[ ] no transition progress
[ ] no audio state
[ ] no final type-specific public node assembly beyond scope
[ ] no public compile/resolve behavior
[ ] no renderer
[ ] no IO
[ ] no new dependencies
[ ] prior Task 1–5 regressions pass
[ ] Template Schema regressions pass
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm transform/group/flattening canonical preflight passed.

If it failed, stop there and report exact contradiction.

## Matrix Math

Report:

- coordinate convention
- matrix layout
- clockwise rotation formula
- local matrix order
- parent-child multiplication order

## Anchor / Geometry

Report:

- anchor pixel formula
- local bounds
- width/height preservation

## Group Propagation

Report:

- visibility
- activeRange
- opacity
- blur
- nested-group behavior

## Flattening

Report:

- GroupLayer non-renderability
- exactly-once emission
- group-parent graph behavior
- final z-order key
- original scene-index tie break

## Internal API

List internal matrix/group/flattening primitives added.

Confirm no unnecessary package-root exports.

## Invariants

Report behavior for:

- cycle
- self-reference
- multi-parent
- unknown child
- duplicate layer ID if checked
- non-finite matrix/result

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- prior Task 1–5 regressions

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes.

Expected:

```text
none
```

## Scope Check

Confirm these were NOT implemented:

- global `timeMs` validation/conversion
- active scene resolution
- transition progress/state
- audio logical-state calculation
- public `compileTemplateV1` behavior
- public `resolveSceneGraphAtTime` behavior
- renderer
- database/storage/queue integration

State whether final type-specific public node assembly was intentionally left for later integration.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 6 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 6 complete. Task 7 may begin.**

or:

**Phase 2 Task 6 incomplete. Do not begin Task 7.**

Do not begin Task 7 automatically.
