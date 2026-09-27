# Codex Task — Phase 3 Task 7 Effect Semantics & Complexity Amendment
## Grain Ordering, Dot/Grid Canvas Semantics and Bounded Work

Phase 3 Task 7 preflight correctly stopped before implementation.

No Task 7 rendering code was written.

Verified blockers:

```text
E1 — Grain cell traversal order is unspecified.
E2 — Dot-pattern path/fill/overlap/traversal semantics are unspecified.
E3 — Grid path/stroke/intersection/traversal semantics are unspecified.
E4 — Grain/Dot/Grid iteration work is not canonically bounded.
```

This task resolves the documentation blockers and introduces the minimum renderer-contract amendment required for safe bounded work.

Task 7 rendering itself MUST NOT begin automatically.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_7_EFFECT_RENDERING.md`
7. `packages/scene-renderer/src/public-contracts.ts`
8. current Scene Renderer Task 1 public-contract tests
9. current `ResolvedEffectNodeV1` and exact effect payload contracts
10. current Template Engine effect runtime schemas
11. current Template Schema effect definitions only as needed to confirm field constraints

Do not load unrelated renderer/application code.

---

# 0. Mandatory Preflight

Before modifying anything, independently re-verify E1–E4.

Confirm:

- Grain currently has deterministic PRNG semantics but no exact cell traversal order.
- Dot pattern currently has origin/spacing/radius/color semantics but no exact traversal and Canvas path/fill semantics.
- Grid currently has origin/spacing/lineWidth/color semantics but no exact traversal/path/stroke/intersection semantics.
- Pattern spacing is positive but can be arbitrarily small.
- Effect node dimensions are finite/positive but do not provide a renderer-safe work upper bound.

If any premise is false in CURRENT canonical docs:

```text
do not duplicate or overwrite it;
report the exact source and fix only still-open items.
```

---

# 1. Architectural Decision

Phase 3 V1 introduces explicit renderer-side EFFECT COMPLEXITY BUDGETS.

Do NOT silently clamp:

```text
spacing
node.width
node.height
density
```

Do NOT truncate a pattern after partially drawing it.

Do NOT change Template Schema / Scene Graph field semantics in this amendment.

Instead:

```text
if the exact canonical primitive/cell count exceeds the V1 budget:
    fail BEFORE drawing that effect
```

with a stable renderer error.

---

# 2. New Stable Renderer Error

Add exactly one renderer error code:

```text
effect_complexity_exceeded
```

to the current canonical renderer error-code union.

This is a renderer-domain error, NOT a Scene Graph schema error.

Do NOT change:

```text
SCENE_GRAPH_VERSION = "1.1"
```

---

# 3. Error Shape

Use existing:

```text
SceneRendererErrorV1
```

shape unchanged.

For effect complexity failure:

```text
code: "effect_complexity_exceeded"
path: canonical effect-node graph path supplied by later orchestration
message: deterministic safe renderer-owned message
```

No raw counts are required in public message unless current error-message policy explicitly allows them.

No stack/cause/effect payload dump.

---

# 4. Why This Is Not `renderer_invariant_violation`

A graph may be structurally valid but exceed the renderer's documented V1 work budget.

Therefore DO NOT classify this as:

```text
renderer_invariant_violation
```

The new code represents an expected renderer-capability limit.

---

# 5. Complexity Constants

Canonical Phase 3 V1 constants:

```text
MAX_GRAIN_CELLS_V1 = 8_388_608
MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
```

Exact decimal values are normative.

Rationale may be documented, but values must not be implementation-defined.

Do NOT derive them from hardware, browser, DPR, memory or timing.

---

# 6. Public or Internal Constants

The limits are canonical architecture constants.

Implementation ownership during Task 7:

- they MAY remain internal renderer constants if `SCENE_RENDERER.md` does not define them as public API;
- they MUST still be named/documented exactly in architecture and tests.

Do NOT expose them from package root unless canonical docs explicitly say they are public.

---

# 7. Fail Before Canvas Mutation

For Grain/Dot/Grid complexity:

```text
compute and validate iteration counts first
→ if over budget:
     return effect_complexity_exceeded
     perform ZERO effect-specific Canvas draw/path commands
```

Task 3 may already have cleared the node scratch before invoking the callback; that is not considered a partial effect draw.

Do not partially draw then fail.

---

# 8. Integer-Count Loops Only

Task 7 MUST NOT use floating-coordinate termination loops like:

```text
for (x = origin; x < width; x += spacing)
```

for Dot/Grid.

Task 7 MUST NOT use floating increment loops for Grain.

All loops use PRECOMPUTED INTEGER COUNTS:

```text
for index = 0; index < count; index++
```

Coordinates are derived from the integer index.

This eliminates floating-point non-progress infinite loops.

---

# 9. Safe Count Computation

Count computation itself must be bounded/safe.

If a derived count is:

```text
non-finite
negative
not a safe integer
```

or necessarily exceeds its canonical budget:

return:

```text
effect_complexity_exceeded
```

before iteration.

Do NOT attempt enormous array allocation to compute counts.

Do NOT enumerate items before checking budget.

---

# 10. Safe Product Check

For two-dimensional primitive counts, do NOT rely on an overflowing product.

Given:

```text
countX
countY
budget
```

canonical safe check is logically equivalent to:

```text
if countX === 0 || countY === 0:
    total = 0
else if countX > floor(budget / countY):
    exceeds budget
else:
    total = countX * countY
```

Counts must already be nonnegative safe integers.

Equivalent overflow-safe integer logic is allowed.

---

# E1 — GRAIN

# 11. Grain Cell Domain

Preserve the CURRENT canonical Grain model that evaluates integer local cells.

Define:

```text
grainColumns = ceil(node.width)
grainRows    = ceil(node.height)
```

Each integer cell is identified by:

```text
x = columnIndex
y = rowIndex
```

where:

```text
0 <= columnIndex < grainColumns
0 <= rowIndex < grainRows
```

A cell's canonical sample position/primitive geometry remains whatever `SCENE_RENDERER.md` already defines.

Do NOT change the existing Grain primitive type/size/alpha rule in this amendment.

---

# 12. Grain Boundary Meaning

This is equivalent to visiting every integer coordinate whose top-left integer coordinate satisfies:

```text
x >= 0
y >= 0
x < node.width
y < node.height
```

For fractional dimensions, the final integer cell may be partially inside the local node bounds according to the current canonical Grain clipping/geometry rule.

Do not change current clipping policy.

---

# 13. Grain Traversal Order

Canonical Grain traversal is ROW-MAJOR:

```text
for rowIndex = 0 .. grainRows - 1:          // Y outer
    for columnIndex = 0 .. grainColumns - 1: // X inner
        process cell(columnIndex, rowIndex)
```

The PRNG advances according to the existing canonical per-cell PRNG consumption rule in exactly this order.

No column-major traversal.

---

# 14. Grain Complexity

Before initializing/drawing the effect loop, validate:

```text
grainColumns * grainRows <= MAX_GRAIN_CELLS_V1
```

using the safe product rule.

If exceeded:

```text
effect_complexity_exceeded
```

No Grain Canvas primitives are drawn.

---

# 15. Grain PRNG

Do NOT change:

- persisted seed semantics,
- xorshift32 variant,
- per-cell number of PRNG advances,
- threshold/intensity/color logic

unless CURRENT preflight shows those are themselves ambiguous.

This fix owns traversal + complexity only.

---

# 16. Grain No Allocation

Do not create an array of all cells.

Stream deterministic row-major iteration after count validation.

---

# 17. Grain Tests Required

Task 7 must test:

```text
[ ] row-major exact first coordinates
[ ] row-major PRNG-to-cell association
[ ] fractional width/height cell counts
[ ] repeated render deterministic
[ ] interleaved Grain render deterministic
[ ] exact MAX_GRAIN_CELLS_V1 accepted
[ ] MAX_GRAIN_CELLS_V1 + 1 rejected before draw
[ ] non-safe derived cell count rejected
[ ] no floating-progress loop
```

Use small synthetic dimensions for ordering tests; do not create multi-million command test fixtures.

Complexity-limit tests should validate count logic without actually drawing millions of cells where possible.

---

# E2 — DOT PATTERN

# 18. Preserve Existing Dot Origin

Do NOT change the existing canonical Dot origin in `SCENE_RENDERER.md`.

Name it explicitly in the updated docs.

Use the exact currently documented:

```text
dotOriginX
dotOriginY
```

values/formulas.

If current canonical origin is `(0,0)`, state `(0,0)` explicitly.

If it is spacing-derived, preserve that exact rule.

---

# 19. Dot Coordinate Sequence

For canonical origin and positive:

```text
spacing
```

derive count on each axis using `< dimension` inclusion.

For an axis:

```text
available = dimension - origin

if available <= 0:
    count = 0
else:
    count = ceil(available / spacing)
```

Then coordinate:

```text
coordinate(index) =
origin + index * spacing
```

for:

```text
0 <= index < count
```

Therefore every emitted dot center satisfies:

```text
coordinate < dimension
```

A center exactly equal to the right/bottom local boundary is EXCLUDED.

No `<=` boundary.

---

# 20. Dot Traversal Order

Canonical Dot traversal is ROW-MAJOR:

```text
for rowIndex = 0 .. dotRows - 1:
    y = originY + rowIndex * spacing

    for columnIndex = 0 .. dotColumns - 1:
        x = originX + columnIndex * spacing
        append dot path at (x, y)
```

Y outer, X inner.

---

# 21. Dot Complexity

Before any Dot Canvas path command:

```text
dotColumns * dotRows <= MAX_PATTERN_PRIMITIVES_V1
```

must hold.

Use safe product check.

If exceeded:

```text
effect_complexity_exceeded
```

No `beginPath`, `arc`, or `fill` for the pattern.

---

# 22. Dot Canvas Strategy

Canonical Dot pattern uses ONE shared path and ONE fill operation:

```text
ctx.beginPath()

for every dot in canonical row-major order:
    ctx.moveTo(x + radius, y)
    ctx.arc(
        x,
        y,
        radius,
        0,
        2 * Math.PI
    )

ctx.fillStyle = canonical dot color/alpha
ctx.fill()
```

If the current canonical Canvas arc construction already specifies a different exact `moveTo`/arc start strategy, preserve it.

The normative requirements are:

```text
one beginPath
all dot subpaths
one fill
```

NOT one fill per dot.

---

# 23. Dot Overlap Semantics

Because all dot subpaths are filled in one shared fill operation:

> overlapping dot geometry does NOT intentionally accumulate alpha through
> repeated independent fill calls.

This is canonical even when:

```text
radius > spacing / 2
```

Do not switch to per-dot fill.

---

# 24. Dot Path Closure

Do NOT call `closePath()` per circle unless the existing canonical Canvas algorithm requires it.

Canvas `arc` subpaths plus one fill are sufficient if consistent with docs.

Choose one exact behavior in `SCENE_RENDERER.md`; no implementation choice may remain.

---

# 25. Dot Clip Policy

Preserve the CURRENT canonical Dot local clipping policy.

If Dot pattern is clipped to local effect bounds:

apply that clip outside the shared dot path according to existing Task 3 helper semantics.

Do not change clipping as part of E2.

---

# 26. Dot Tests Required

Task 7 tests MUST cover:

```text
[ ] canonical origin
[ ] < width / < height boundary
[ ] center exactly on right boundary excluded
[ ] center exactly on bottom boundary excluded
[ ] row-major order
[ ] one beginPath
[ ] one fill total
[ ] no per-dot fill
[ ] overlapping radius still one fill
[ ] exact budget accepted
[ ] budget+1 rejected before path commands
[ ] tiny spacing producing unsafe/huge counts fails safely
```

---

# E3 — GRID PATTERN

# 27. Preserve Existing Grid Origin

Do NOT change the current canonical Grid origin.

Name exact:

```text
gridOriginX
gridOriginY
```

in docs.

If current origin is `(0,0)`, state so explicitly.

---

# 28. Grid Axis Counts

Use the same `< dimension` coordinate inclusion model.

For vertical lines:

```text
availableX = node.width - gridOriginX

verticalCount =
availableX <= 0
  ? 0
  : ceil(availableX / spacing)

x(i) =
gridOriginX + i * spacing
```

for:

```text
0 <= i < verticalCount
```

Thus:

```text
x < node.width
```

Right boundary exactly equal to width is EXCLUDED.

For horizontal lines, equivalent Y formula with:

```text
y < node.height
```

Bottom boundary exactly equal to height is EXCLUDED.

---

# 29. Grid Complexity

Define canonical Grid primitive count:

```text
gridPrimitiveCount =
verticalCount + horizontalCount
```

Before path construction require:

```text
gridPrimitiveCount <= MAX_PATTERN_PRIMITIVES_V1
```

If exceeded:

```text
effect_complexity_exceeded
```

No Grid Canvas path/stroke command occurs.

Use safe addition/count checks.

---

# 30. Grid Traversal / Append Order

Canonical path append order:

```text
1. all vertical lines in ascending X
2. all horizontal lines in ascending Y
```

No alternating lines.

No horizontal-first order.

---

# 31. Grid Canvas Strategy

Canonical Grid uses:

```text
ONE beginPath
ONE shared path containing every line
ONE stroke
```

Exact high-level command sequence:

```text
ctx.beginPath()

for vertical lines ascending X:
    ctx.moveTo(x, 0)
    ctx.lineTo(x, node.height)

for horizontal lines ascending Y:
    ctx.moveTo(0, y)
    ctx.lineTo(node.width, y)

ctx.lineWidth = effect.lineWidth
ctx.strokeStyle = canonical grid color/alpha
ctx.stroke()
```

Use actual current field names.

No separate stroke per line.

---

# 32. Grid Intersection Semantics

Because the entire Grid is stroked once as one shared path:

> vertical/horizontal intersections do NOT intentionally accumulate alpha from
> multiple independent stroke operations.

This is canonical V1.

Do not split vertical and horizontal sets into separate `stroke()` calls.

---

# 33. Grid lineCap / lineJoin

Set exact deterministic Canvas state from current canonical docs.

If not currently explicit, Phase 3 V1 canonicalizes:

```text
lineCap = "butt"
lineJoin = "miter"
```

ONLY if this does not conflict with an existing explicit rule.

If an existing rule differs:

preserve existing rule.

No inherited Canvas state.

---

# 34. Grid Clip Policy

Preserve the current canonical local effect clip policy.

Do not change clipping semantics in E3.

---

# 35. Grid Tests Required

Task 7 tests MUST cover:

```text
[ ] canonical origin
[ ] right boundary exact equality excluded
[ ] bottom boundary exact equality excluded
[ ] vertical ascending order
[ ] horizontal ascending order after verticals
[ ] one beginPath
[ ] one stroke total
[ ] no per-line stroke
[ ] deterministic lineWidth/color state
[ ] canonical lineCap/lineJoin
[ ] intersection is one shared-stroke behavior
[ ] exact budget accepted
[ ] budget+1 rejected before path commands
[ ] tiny spacing fails safely without floating loop
```

---

# E4 — BOUNDED WORK CONTRACT

# 36. No Spacing Clamp

Do NOT change valid effect spacing values.

Do NOT introduce a hidden:

```text
effectiveSpacing = max(spacing, minimum)
```

Renderer either renders the exact requested pattern within budget or fails with:

```text
effect_complexity_exceeded
```

---

# 37. No Node-Dimension Clamp

Do NOT clamp effect node dimensions.

Complexity budgets apply to derived work counts.

---

# 38. No Partial Pattern

If complexity exceeds budget:

```text
zero effect-specific draw commands
```

Do not render first N primitives.

Do not subsample.

Do not increase spacing.

---

# 39. Complexity Check Ordering

For Grain/Dot/Grid:

```text
1. validate finite common/effect geometry
2. compute axis counts safely
3. check safe integer/count budget
4. only then begin Canvas path/draw work
```

No `beginPath` before a failing complexity check.

---

# 40. Complexity Is Deterministic

Complexity result depends only on:

```text
resolved effect payload
node.width
node.height
canonical constants
```

No hardware/browser timing/memory heuristics.

---

# 41. No Timing Threshold

Do NOT add:

```text
max milliseconds
max frame time
adaptive degradation
```

The primitive budgets are the only canonical work bounds in V1.

---

# 42. Error-Path Ownership

Task 7 internal effect renderer should accept/preserve the canonical node graph path so:

```text
effect_complexity_exceeded
```

points to the effect node.

Do not derive scene/layer indexes from IDs.

---

# 43. Public Contract Amendment Implementation

Because Task 1 already implemented the renderer error union, this amendment MUST update:

```text
packages/scene-renderer/src/public-contracts.ts
```

only as needed to add:

```text
effect_complexity_exceeded
```

to the stable renderer error-code union.

Add/update focused public-contract tests.

Do NOT modify result/error shape.

---

# 44. Public Package Boundary

The new stable error-code literal is part of the already-public:

```text
SceneRendererErrorCodeV1
```

contract.

Do NOT add a new public operational API.

Do NOT export complexity calculation helpers/constants unless `SCENE_RENDERER.md` explicitly marks them public.

---

# 45. No Scene Graph Amendment

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged.

No Template Engine node fields change.

No Template Schema field changes.

---

# 46. Update SCENE_RENDERER.md

Synchronize the Effects section with:

- Grain row-major traversal,
- Grain cell count/budget,
- Dot row-major order,
- Dot `<` boundaries,
- Dot one-path/one-fill,
- Grid `<` boundaries,
- vertical-then-horizontal order,
- Grid one-path/one-stroke,
- complexity constants,
- `effect_complexity_exceeded`,
- index-based iteration requirement.

Do not alter already-clean Glow semantics.

---

# 47. Update PHASE_3_SCENE_RENDERER.md

Task 7 acceptance criteria MUST explicitly include:

```text
[ ] effect_complexity_exceeded stable error available
[ ] MAX_GRAIN_CELLS_V1 exact
[ ] MAX_PATTERN_PRIMITIVES_V1 exact
[ ] Grain row-major
[ ] Grain count checked before draw
[ ] Dot row-major
[ ] Dot < boundary semantics
[ ] Dot one path / one fill
[ ] Grid verticals then horizontals
[ ] Grid < boundary semantics
[ ] Grid one path / one stroke
[ ] no floating-coordinate termination loops
[ ] no partial rendering on complexity failure
```

---

# 48. Update Task 7 Instruction

Update:

```text
docs/tasks/phase-3/PHASE_3_TASK_7_EFFECT_RENDERING.md
```

to encode E1–E4 exactly.

Remove any wording that asks implementer to decide:

- row/column order,
- path strategy,
- fill/stroke count,
- boundary inclusion,
- work cap.

---

# 49. Update CURRENT_STATE

Record:

```text
Task 7 preflight stopped correctly.
E1–E4 effect documentation/safety blockers addressed.
Renderer error contract amended with effect_complexity_exceeded.
Task 7 remains incomplete.
Next action: re-run Task 7.
```

Use repository style.

Do NOT mark Task 7 complete.

---

# 50. Public Contract Regression Tests

Add focused tests verifying:

```text
effect_complexity_exceeded
```

is accepted as canonical stable renderer error code.

Verify exact public error object remains only:

```text
code
path
message
```

No shape change.

---

# 51. Quality Gates for Amendment

Because `public-contracts.ts` changes, run:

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

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact counts/results.

---

# 52. No Task 7 Rendering Yet

This amendment task MUST NOT implement:

```text
Glow renderer
Grain renderer
Dot renderer
Grid renderer
effect dispatcher
```

Only documentation + stable error-contract amendment.

Task 7 implementation is re-run afterwards.

---

# 53. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

---

# 54. Documentation Self-Audit

After edits, search active effect docs/Task 7 instruction for unresolved phrases equivalent to:

```text
iterate cells
iterate dots
draw dots
draw grid lines
use a path
stroke lines
bounded work
reasonable number
```

without exact:

- order,
- count,
- boundary,
- path lifecycle,
- operation count,
- budget.

No implementation-significant ambiguity may remain.

---

# Completion Gate

This amendment is complete only if:

```text
[ ] E1 verified and closed
[ ] Grain columns/rows exact
[ ] Grain row-major exact
[ ] Grain PRNG-to-cell ordering exact
[ ] Grain budget exact
[ ] E2 verified and closed
[ ] Dot canonical origin preserved
[ ] Dot < boundary exact
[ ] Dot row-major exact
[ ] Dot one beginPath exact
[ ] Dot one fill exact
[ ] Dot overlap semantics exact
[ ] Dot budget exact
[ ] E3 verified and closed
[ ] Grid canonical origin preserved
[ ] Grid < boundary exact
[ ] vertical-before-horizontal exact
[ ] Grid one beginPath exact
[ ] Grid one stroke exact
[ ] Grid intersection semantics exact
[ ] Grid budget exact
[ ] E4 verified and closed
[ ] index-based iteration required
[ ] no floating-progress termination loops
[ ] no spacing clamp
[ ] no node-dimension clamp
[ ] no partial render on complexity failure
[ ] MAX_GRAIN_CELLS_V1 = 8_388_608
[ ] MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
[ ] effect_complexity_exceeded added to stable renderer error union
[ ] renderer error shape unchanged
[ ] Scene Graph remains 1.1
[ ] no Template Schema/Engine contract change
[ ] SCENE_RENDERER.md synchronized
[ ] Phase 3 plan synchronized
[ ] Task 7 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] public-contract tests pass
[ ] full quality/security gates pass
[ ] no Task 7 effect renderer implemented
[ ] Task 7 remains incomplete
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List documentation and public-contract/test files changed.

## Preflight

Confirm E1–E4 were independently re-verified.

## Complexity Contract

Report exactly:

```text
MAX_GRAIN_CELLS_V1 = 8_388_608
MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
effect_complexity_exceeded
```

and the fail-before-draw rule.

## Grain

Report:

- cell count,
- boundaries,
- row-major order,
- PRNG association,
- complexity handling.

## Dot Pattern

Report:

- canonical origin,
- count/boundary formula,
- row-major order,
- one-path/one-fill,
- overlap semantics,
- complexity handling.

## Grid Pattern

Report:

- canonical origin,
- count/boundary formula,
- vertical/horizontal order,
- one-path/one-stroke,
- intersection semantics,
- complexity handling.

## Renderer Error Contract

Confirm:

- new stable error code,
- existing error shape unchanged,
- Scene Graph unchanged.

## Task 7 Synchronization

Confirm SCENE_RENDERER, Phase 3 plan and Task 7 instruction now agree.

## Tests / Quality Gates

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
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

## Implementation Status

State exactly:

```text
Phase 3 Task 1 is complete.
Phase 3 Task 2 is complete.
Phase 3 Task 3 is complete.
Phase 3 Task 4 is complete.
Phase 3 Task 5 is complete.
Phase 3 Task 6 is complete.
Phase 3 Task 7 is not complete.
```

## Known Issues

List any remaining effect-rendering ambiguity/safety issue.

## Final Decision

Use exactly one:

**Task 7 effect semantics and complexity contract fixed. Re-run Phase 3 Task 7.**

or:

**Task 7 effect semantics remain incomplete. Do not re-run Task 7 yet.**

Do not begin Task 7 effect implementation automatically.
