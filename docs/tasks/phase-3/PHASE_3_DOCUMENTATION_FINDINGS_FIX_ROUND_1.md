# Codex Task — Phase 3 Documentation Findings Fix
## Close Five Semantic Medium Findings Before Renderer Implementation

The independent Phase 3 documentation review returned:

```text
Blocker: 0
High: 0
Medium: 5
Low: 0
```

Previous blockers remain closed:

```text
B1 — CLOSED
B2 — CLOSED
B3 — CLOSED
```

Phase 3 implementation MUST NOT begin until the five semantic Medium findings below are closed.

This is a DOCUMENTATION-ONLY task.

Do NOT:

- write Scene Renderer implementation code
- modify Template Engine implementation
- modify Template Schema implementation
- write implementation tests
- install dependencies
- modify package manifests
- modify lockfiles
- begin Phase 3 Task 1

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
9. `docs/tasks/phase-3/PHASE_3_DOCUMENTATION_REVIEW.md`
10. current Template Engine public Scene Graph 1.1 contracts only as needed

Do not load unrelated product/business documentation.

---

# Current Findings

The independent review found:

## M1 — Text hard-break / whitespace semantics

Missing exact rules for:

- empty text
- leading LF
- trailing LF
- consecutive LF
- tab handling
- whitespace-run wrapping

## M2 — Provider error mapping

Provider reason → renderer error code/path mapping is not single-valued.

## M3 — Temporary surface failure contract

Surface-factory validation/failure/release behavior is incomplete.

## M4 — Cancellation target state

Target mutation/clear point and cancellation result are ambiguous.

## M5 — Glow effect rendering

Canvas draw count and intensity/alpha/shadow behavior are ambiguous.

All five must be closed normatively.

---

# 1. Files Expected To Change

Expected documentation changes:

```text
docs/architecture/SCENE_RENDERER.md
docs/plans/PHASE_3_SCENE_RENDERER.md
docs/plans/CURRENT_STATE.md
```

`docs/index.md` should not need a status change.

Do NOT modify:

```text
packages/scene-renderer/src/*
packages/template-engine/src/*
packages/template-schema/src/*
```

---

# M1 — TEXT HARD BREAKS / WHITESPACE

# 2. Canonical Hard-Line Split

Renderer text layout MUST treat:

```text
LF = "\n"
```

as the canonical hard line-break character.

The layout algorithm MUST split the already-resolved:

```text
visibleText
```

using exact LF-preserving semantics equivalent to:

```text
hardLines = visibleText.split("\n")
```

JavaScript trailing-empty-segment behavior is canonical.

---

# 3. Empty Text

Canonical:

```text
"".split("\n") → [""]
```

Therefore empty text produces:

```text
one logical empty hard line
```

NOT zero lines.

This is important for deterministic:

- text block height
- vertical alignment
- caret position

The line contains zero graphemes.

---

# 4. Leading LF

Canonical:

```text
"\nA"
→ ["", "A"]
```

The first empty segment is preserved as an empty hard line.

Do NOT trim it.

---

# 5. Trailing LF

Canonical:

```text
"A\n"
→ ["A", ""]
```

The final empty segment is preserved as an empty hard line.

Do NOT discard trailing hard lines.

---

# 6. Consecutive LF

Canonical:

```text
"A\n\nB"
→ ["A", "", "B"]
```

Every empty segment represents an actual empty hard line.

---

# 7. No Text Trimming

Renderer MUST NOT automatically trim:

- leading spaces
- trailing spaces
- hard-line empty segments
- multiple spaces

Resolved text content is layout data.

Do not mutate the Scene Graph string.

---

# 8. Tab Canonicalization for Layout

For Phase 3 V1 layout only:

```text
TAB = "\t"
```

is expanded to exactly:

```text
4 × U+0020 SPACE
```

before soft wrapping and measurement.

Example:

```text
"A\tB"
```

is laid out as if:

```text
"A    B"
```

This is a renderer layout transformation only.

Do NOT mutate or rewrite:

```text
ResolvedTextNodeV1.fullText
ResolvedTextNodeV1.visibleText
```

in public data.

Do NOT implement variable tab stops in V1.

---

# 9. Other Whitespace

For Phase 3 V1:

- U+0020 SPACE is the only canonical soft-wrap whitespace delimiter.
- Other Unicode whitespace graphemes are treated as ordinary non-breaking grapheme content unless the current document already explicitly defines one differently.

Do NOT use locale/browser word-breaking heuristics.

This rule must be stated explicitly.

---

# 10. Grapheme Basis

After tab expansion, each hard line is segmented using:

```text
Intl.Segmenter(
  "und",
  { granularity: "grapheme" }
)
```

No Unicode normalization.

No code-unit splitting.

---

# 11. Soft-Wrap Break Opportunities

Soft-wrap break opportunities occur ONLY:

```text
after a maximal run of one or more U+0020 SPACE graphemes
```

within one hard line.

Whitespace runs are PRESERVED.

They are not collapsed.

Example:

```text
"A   B"
```

contains one maximal three-space run and one break opportunity after the third space.

---

# 12. Greedy Soft-Wrap Algorithm

Define exact V1 pseudocode.

For each hard line:

```text
1. Expand each TAB to four U+0020 spaces for layout.
2. Segment into grapheme clusters.
3. Preserve all graphemes in order.
4. Build the current visual line greedily.
5. Track the most recent legal break opportunity:
     position immediately after a maximal U+0020 space run.
6. Before accepting the next grapheme, measure the candidate visual line
   using canonical text measurement + letter spacing.
7. If candidate width <= local text width:
     accept it and continue.
8. If candidate width > local text width:
   a. If the current line contains a recorded break opportunity:
        emit through that break position;
        move all remaining graphemes after the break position
        to the next visual line, preserving them exactly;
        continue greedily.
   b. Else if current line is non-empty:
        emit current line;
        begin a new line with the next grapheme.
   c. Else:
        the single grapheme is wider than the available width;
        emit that grapheme alone as one visual line.
```

Do NOT trim spaces at either side of a generated visual line.

---

# 13. Whitespace Run at Wrap Boundary

Example semantics MUST be documented.

For:

```text
"A   B"
```

if wrapping occurs at the space-run break:

the preceding line retains the U+0020 spaces through the chosen break position.

No whitespace collapsing/trimming.

This makes measurement deterministic even if visually unusual.

---

# 14. Hard-Line Independence

Soft wrapping MUST NOT move content across a hard LF boundary.

Each `hardLines[]` segment is wrapped independently.

After wrapping:

visual line arrays are concatenated in original hard-line order.

---

# 15. Empty Hard Line Rendering

An empty hard-line segment creates exactly one visual line with:

```text
text = ""
measuredTextWidth = 0
```

but still contributes one line to line count and vertical block geometry.

---

# 16. maxLines Interaction

`maxLines` applies AFTER:

```text
hard-line split + soft wrapping
```

to the resulting visual-line sequence.

Empty hard lines count toward `maxLines`.

---

# 17. Overflow Interaction

Canonical pipeline order:

```text
resolved visibleText
→ TAB expansion for layout
→ LF hard-line split
→ grapheme segmentation
→ soft wrapping
→ maxLines/overflow handling
→ vertical placement
→ drawing
```

`clip`, `ellipsis`, and `shrink` operate on this deterministic layout process.

---

# 18. Shrink Re-layout

For:

```text
overflow = "shrink"
```

each candidate font size MUST rerun the SAME canonical:

```text
hard-break
TAB expansion
grapheme
soft-wrap
maxLines
```

layout algorithm.

Do NOT scale an already-computed larger-font line layout.

---

# 19. Ellipsis Re-layout

For ellipsis truncation:

- use canonical visual lines from this algorithm
- ellipsis fitting/removal uses grapheme-safe measurement
- whitespace is not silently trimmed unless the existing ellipsis algorithm explicitly removes graphemes as part of fit

No separate browser line breaking.

---

# 20. Caret Placement

Caret placement uses the final displayed visual-line sequence produced by the canonical text-layout pipeline.

For empty displayed text:

caret belongs to the first empty visual line.

Hard empty lines influence caret line position.

---

# 21. M1 Phase 3 Plan Update

Task 4 acceptance criteria MUST explicitly cover:

```text
[ ] empty text = one empty line
[ ] leading LF preserved
[ ] trailing LF preserved
[ ] consecutive LF preserved
[ ] TAB expands to four U+0020 spaces for layout
[ ] multiple U+0020 spaces preserved
[ ] only U+0020 space runs create soft-wrap opportunities
[ ] hard lines wrap independently
[ ] empty hard lines count toward maxLines
[ ] shrink re-runs canonical layout
[ ] caret uses final visual-line geometry
```

---

# M2 — PROVIDER ERROR MAPPING

# 22. One Stable Mapping Table

`SCENE_RENDERER.md` MUST contain ONE binding provider-failure mapping table.

No operation may choose between multiple public renderer error codes for the same provider reason.

---

# 23. Canonical Provider Reasons

If current provider contract already defines reason names, use those exact names.

The mapping below assumes the current canonical reason set:

```text
unavailable
not_ready
type_mismatch
unsafe_resource
```

plus:

```text
provider throws/rejects unexpectedly
```

If the exact documented reason spelling differs, preserve current spelling but keep the semantics/mapping below one-to-one.

---

# 24. prepareImage Mapping

Canonical:

| Provider outcome | Renderer code |
|---|---|
| `unavailable` | `resource_unavailable` |
| `not_ready` | `resource_unavailable` |
| `type_mismatch` | `resource_type_mismatch` |
| `unsafe_resource` | `resource_unavailable` |
| unexpected throw/rejection | `resource_unavailable` |

No alternative code.

---

# 25. prepareVideoFrame Mapping

Canonical:

| Provider outcome | Renderer code |
|---|---|
| `unavailable` | `video_frame_unavailable` |
| `not_ready` | `video_frame_unavailable` |
| `type_mismatch` | `resource_type_mismatch` |
| `unsafe_resource` | `resource_unavailable` |
| unexpected throw/rejection | `video_frame_unavailable` |

No stale-frame fallback.

---

# 26. prepareFont Mapping

Canonical:

| Provider outcome | Renderer code |
|---|---|
| `unavailable` | `font_unavailable` |
| `not_ready` | `font_unavailable` |
| `type_mismatch` | `resource_type_mismatch` |
| `unsafe_resource` | `resource_unavailable` |
| unexpected throw/rejection | `font_unavailable` |

No guessed/system-font fallback.

---

# 27. prepareDevice Mapping

Canonical:

| Provider outcome | Renderer code |
|---|---|
| `unavailable` | `resource_unavailable` |
| `not_ready` | `resource_unavailable` |
| `type_mismatch` | `resource_type_mismatch` |
| `unsafe_resource` | `resource_unavailable` |
| unexpected throw/rejection | `resource_unavailable` |

No guessed Device geometry/frame fallback.

---

# 28. Provider Error Message Safety

Provider's raw:

- message
- error object
- URL
- token
- path
- stack

MUST NOT be forwarded directly.

Renderer emits a safe canonical message based on:

```text
operation
public error code
```

Only stable resource identity already present in Scene Graph may be referenced if canonical error docs permit it.

---

# 29. Canonical Resource Error Path

Provider-resource errors MUST point to the exact Scene Graph field that required the resource.

Canonical paths:

## Image node

```text
["activeScenes", sceneIndex, "layers", layerIndex, "source"]
```

## Ordinary Video node

```text
["activeScenes", sceneIndex, "layers", layerIndex, "source"]
```

## Text font

```text
["activeScenes", sceneIndex, "layers", layerIndex, "font"]
```

## Device frame/device asset

```text
["activeScenes", sceneIndex, "layers", layerIndex, "device"]
```

## Device screen image/video

```text
["activeScenes", sceneIndex, "layers", layerIndex, "screenSource"]
```

Do not use provider-operation names as public graph paths.

---

# 30. Cancellation Overrides Provider Mapping

If:

```text
signal.aborted
```

is observed at a canonical cancellation checkpoint:

return the renderer's already-defined canonical cancellation code.

Do NOT map that event to:

```text
resource_unavailable
font_unavailable
video_frame_unavailable
```

Provider cancellation caused by the same AbortSignal maps to the canonical renderer cancellation result.

Use the exact existing cancellation code from `SCENE_RENDERER.md`.

Do not invent a second one.

---

# 31. M2 Phase 3 Plan Update

Task 2/Task 9 acceptance criteria MUST include operation × provider-reason mapping tests and exact graph-field paths.

No generic "map provider errors safely" acceptance criterion is sufficient.

---

# M3 — TEMPORARY SURFACE FAILURE CONTRACT

# 32. Surface Factory Public/Injected Contract

Use the CURRENT canonical surface factory API name/signature.

The documentation MUST define exact acquired surface semantics equivalent to:

```text
{
  canvas,
  context,
  release
}
```

Do not change names unnecessarily.

---

# 33. Requested Dimensions

Every acquired scene surface request uses:

```text
width = graph.canvas.width
height = graph.canvas.height
```

exactly.

No DPR scaling.

---

# 34. Acquired Surface Validation

Before use, renderer MUST validate:

```text
surface.canvas.width  == requestedWidth
surface.canvas.height == requestedHeight
surface.context.canvas === surface.canvas
surface.context is a usable CanvasRenderingContext2D-compatible context
surface.release is callable
```

Any mismatch fails BEFORE scene drawing on that surface.

---

# 35. Surface Acquire Failure Mapping

Canonical:

- factory throws
- factory rejects
- factory returns null/undefined
- no usable context
- wrong dimensions
- `context.canvas` mismatch
- invalid/non-callable release

all map to:

```text
unsupported_canvas_environment
```

using the CURRENT renderer error result contract.

Use the exact current path/null policy from `SCENE_RENDERER.md`.

Recommended public path for environment/surface factory failure:

```text
path: null
```

unless current renderer error contract already mandates another canonical path.

---

# 36. Surface Clear

Every acquired temporary surface MUST be reset/cleared to transparent before scene drawing.

Do not assume factory returns a clean surface.

---

# 37. Exactly-Once Release

For every successfully acquired temporary surface:

```text
release()
```

MUST be attempted exactly once.

Use a deterministic `finally`-equivalent lifecycle.

No double release.

No leak.

---

# 38. Release Failure — Successful Render Path

If rendering would otherwise succeed but:

```text
release()
```

throws/rejects/fails according to the current factory model:

the overall render MUST fail with:

```text
renderer_invariant_violation
```

and the caller target MUST follow the canonical failed-commit target rule defined below.

Do not report success with failed renderer-owned cleanup.

---

# 39. Release Failure — Existing Failure Path

If a primary renderer error/cancellation already exists and `release()` also fails:

- attempt release exactly once
- the PRIMARY existing renderer error/cancellation wins
- release failure MUST NOT replace public error
- raw release exception MUST NOT escape

No multi-error public result unless current renderer contract explicitly supports it.

---

# 40. No Surface Provider Error Reuse

Temporary surface factory failures are NOT:

```text
resource_unavailable
```

They map to Canvas/environment/invariant renderer errors as defined above.

Do not mix resource-provider and surface-factory domains.

---

# 41. M3 Phase 3 Plan Update

Task 1/Task 3/Task 8 acceptance criteria, according to current ownership, MUST cover:

```text
[ ] wrong surface dimensions rejected
[ ] context.canvas mismatch rejected
[ ] unusable context rejected
[ ] acquire throw/rejection mapped canonically
[ ] every acquired surface release attempted exactly once
[ ] release failure on success becomes invariant failure
[ ] primary error wins over cleanup error
[ ] temporary surface always cleared before use
```

Assign these only to the task that actually owns the surface factory/common Canvas pipeline.

---

# M4 — CANCELLATION TARGET GUARANTEE

# 42. Canonical Target-Mutation Model

Phase 3 V1 uses a PREPARE-THEN-COMMIT model.

The caller-owned target MUST NOT be mutated during asynchronous resource preparation.

The caller-owned target MUST NOT be mutated while temporary scene surfaces are being prepared/drawn.

---

# 43. Async Preparation Phase

Before target mutation:

1. validate graph
2. validate target dimensions/capabilities
3. acquire required temporary scene surfaces
4. prepare all resources required by the current graph
5. render active scenes into temporary scene surfaces
6. determine transition composition inputs
7. handle all async work
8. perform a final cancellation check

During steps 1–8:

```text
caller target remains byte/pixel-state unchanged
```

as far as renderer writes are concerned.

---

# 44. Final Cancellation Check

Immediately before caller-target commit:

```text
if signal?.aborted:
  return canonical cancellation error
  DO NOT clear or draw to target
```

Therefore cancellation observed before commit leaves the previous target frame unchanged.

---

# 45. Commit Phase

After the final cancellation check, target commit is a synchronous critical section.

Canonical order:

```text
1. save/reset target Canvas state
2. clear full target to transparent
3. composite the prepared scene surface(s) using canonical transition rules
4. restore/reset state
5. return success
```

No `await` and no cancellation checkpoint occurs inside commit.

---

# 46. Abort During Synchronous Commit

JavaScript cannot observe an AbortSignal change in the middle of one uninterrupted synchronous commit until control returns.

Therefore:

> An abort that occurs after the final pre-commit check does not cancel the current commit. The current render completes successfully. The aborted signal affects a later render call/check.

Document this explicitly.

No ambiguous partial-cancellation result.

---

# 47. Pre-Commit Failure

Any:

- provider error
- surface error
- layout error
- renderer invariant failure
- cancellation

BEFORE target commit:

```text
target remains unchanged
```

Do not clear it.

---

# 48. Commit Failure

If a synchronous Canvas exception/invariant occurs AFTER target clear has begun:

renderer MUST:

1. best-effort reset target state
2. best-effort clear the entire target to transparent
3. return canonical:
   ```text
   renderer_invariant_violation
   ```
   or the exact already-defined Canvas invariant code if the doc has one

A partially drawn frame MUST NOT intentionally remain.

If best-effort clear itself fails, renderer still returns the same safe invariant error; raw exception does not escape.

---

# 49. Release Failure and Target

If temporary-surface release failure converts an otherwise-successful render to failure:

- if target commit has NOT happened yet: target remains unchanged
- if release is canonically performed after commit and therefore fails after commit: renderer MUST best-effort clear target transparent before returning failure

Prefer lifecycle ordering that allows surface release before final target commit if current architecture permits it without invalidating the drawable.

The final documentation MUST choose and state the actual release timing.

Canonical recommended V1:

```text
release temporary surfaces only AFTER final target commit
```

because their contents are needed for commit.

Thus release failure after commit triggers transparent target cleanup and invariant failure.

---

# 50. No Early Target Clear

Remove any wording implying target is always cleared at function entry.

Canonical clear occurs only in commit phase.

This is a semantic change to documentation, not implementation because Phase 3 has not started.

---

# 51. Cancellation Checkpoints

Document exact required checkpoints:

```text
A. at function entry
B. after graph/target validation
C. after each awaited resource-provider operation
D. after each awaited surface-factory acquisition if async
E. before scene-surface rendering if control returned from async work
F. immediately before target commit
```

If scene-surface drawing is synchronous, no mid-node AbortSignal checks are required.

Do not create nondeterministic partial node rendering semantics.

---

# 52. Cancellation Public Error

Use the ONE existing canonical renderer cancellation error code.

Do NOT add another cancellation code.

Path:

```text
null
```

unless current error contract already requires a specific canonical path.

---

# 53. M4 Phase 3 Plan Update

Task 9 integration tests MUST include:

```text
[ ] abort at entry → target unchanged
[ ] abort during resource prep → target unchanged
[ ] provider failure → target unchanged
[ ] surface failure → target unchanged
[ ] abort immediately before commit → target unchanged
[ ] success → target cleared then replaced with new frame
[ ] synchronous commit failure → target best-effort transparent
[ ] no partial cancelled frame retained
```

Use deterministic fake target/provider/surface fixtures.

---

# M5 — GLOW EFFECT

# 54. Glow V1 Inputs

Use the exact CURRENT `ResolvedEffectV1` glow fields.

The rules below assume canonical fields conceptually equivalent to:

```text
color
blur
intensity
```

If exact field names differ, use actual names but preserve the semantics below.

Do NOT add a new glow field.

---

# 55. Glow Draw Count

Canonical V1 Glow effect uses:

```text
EXACTLY ONE fill operation
```

for the glow effect's local rectangle.

Do NOT perform:

```text
one normal fill + one shadow fill
```

as two independent rectangle fills.

The Canvas shadow is generated by the same single shadow-enabled fill call.

---

# 56. Glow Local Geometry

Glow effect source geometry is the full local node rectangle:

```text
x = 0
y = 0
width = node.width
height = node.height
```

subject to common node world transform.

No additional expansion rectangle is drawn.

Canvas shadow naturally extends beyond source geometry.

---

# 57. Glow Canvas State

Inside the already-isolated node Canvas state:

```text
shadowOffsetX = 0
shadowOffsetY = 0
shadowBlur = effect.blur
```

Common:

```text
node.blur
```

remains the outer/common node filter from the common-node pipeline and is NOT merged numerically with `effect.blur`.

---

# 58. Glow Intensity

Canonical `intensity` is applied BOTH to:

- source fill alpha
- shadow color alpha

using:

```text
alpha = clamp(effect.intensity, 0, 1)
```

if the canonical effect schema already guarantees `[0,1]`, no runtime semantic clamp is needed beyond defensive validation.

Do not multiply intensity into `globalAlpha`.

Node opacity remains separate through:

```text
ctx.globalAlpha = node.opacity
```

from the common pipeline.

---

# 59. Glow Color

For canonical opaque RGB effect color:

source fill style is equivalent to:

```text
rgba(effect.color, intensity)
```

shadow color is equivalent to:

```text
rgba(effect.color, intensity)
```

Use exact color conversion helper semantics documented by renderer.

No second independent shadow intensity constant.

---

# 60. Glow Command Sequence

Document exact pseudocode:

```text
ctx.save()

// common node pipeline has already applied:
// - worldTransform
// - node.opacity via globalAlpha
// - node.blur via common ctx.filter

ctx.shadowOffsetX = 0
ctx.shadowOffsetY = 0
ctx.shadowBlur = effect.blur
ctx.shadowColor = colorWithAlpha(effect.color, effect.intensity)
ctx.fillStyle = colorWithAlpha(effect.color, effect.intensity)

ctx.fillRect(0, 0, node.width, node.height) // exactly once

ctx.restore()
```

If the common pipeline's save/restore placement differs, merge this pseudocode consistently without changing the one-fill rule.

---

# 61. Common Blur vs Glow Blur

Renderer order must preserve:

```text
common node.blur
```

as Canvas filter affecting the entire glow effect draw result.

`effect.blur` remains Canvas shadowBlur.

Do NOT calculate:

```text
node.blur + effect.blur
```

as one number.

---

# 62. Zero Intensity

If:

```text
effect.intensity = 0
```

the effect's one fill/shadow operation is visually transparent.

The node may still execute the draw call; renderer should not alter structural ordering.

Do not redefine zero intensity as absent node unless existing canonical effect docs explicitly do.

---

# 63. Zero Effect Blur

If:

```text
effect.blur = 0
```

shadowBlur is zero.

The single source rectangle fill remains visible according to intensity.

No special second path.

---

# 64. Glow Golden Test Semantics

Phase 3 Task 7/10 tests MUST lock:

- center/source alpha
- shadow alpha
- one-fill behavior
- zero intensity
- zero effect blur
- common node blur + glow blur separation

Golden snapshots must not depend on an ambiguous two-fill implementation.

---

# 65. M5 Phase 3 Plan Update

Task 7 acceptance criteria MUST include:

```text
[ ] glow uses exactly one shadow-enabled fill call
[ ] source alpha = intensity
[ ] shadow alpha = intensity
[ ] shadowOffsetX/Y = 0
[ ] shadowBlur = effect.blur
[ ] node opacity remains separate globalAlpha
[ ] node.blur remains separate common filter
[ ] zero intensity semantics tested
[ ] zero glow blur semantics tested
```

---

# 66. Cross-Finding Consistency

After applying M1–M5, verify no new contradiction is introduced with:

```text
ARCHITECTURE.md
SCENE_ENGINE.md
Scene Graph 1.1
PHASE_3_SCENE_RENDERER.md
```

Do not modify upstream Scene Graph contracts in this task.

---

# 67. Error Code Stability

Do not invent new renderer error codes unless CURRENT stable renderer error union genuinely lacks the required existing categories.

This task should be expressible using current stable codes.

If not:

STOP and report the missing error taxonomy rather than silently extending it.

---

# 68. Public API Stability

Do NOT change the selected public renderer API family merely to solve these findings.

Keep:

```text
renderSceneGraphToCanvasV1(...)
```

and its current async/result/cancellation model, only clarifying exact behavior.

---

# 69. Resource Provider Stability

Do not add new resource-provider operations.

Only make failure mapping exact.

---

# 70. Scene Graph Version

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

No upstream change is required by M1–M5.

---

# 71. Phase 3 Task Plan Synchronization

Update Task ownership/acceptance criteria without implementing code.

At minimum synchronize:

```text
Task 1 / common API & Canvas foundation
Task 2 / resource provider and surface/provider contracts
Task 4 / text layout
Task 7 / effects
Task 9 / integrated renderer & cancellation
Task 10 / visual regression/hardening
```

Use exact existing task names.

---

# 72. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

to retain:

```text
Phase 3 — Documentation Preparation
Phase 3 implementation — Not started
```

Record:

- independent review found 5 semantic Medium findings
- all five have been addressed in canonical documentation
- B1/B2/B3 remain closed
- next action:
  independent Phase 3 documentation review re-run

Do NOT mark Phase 3 In Progress implementation.

---

# 73. docs/index.md

No status change expected.

Verify:

```text
SCENE_RENDERER.md — AVAILABLE
PHASE_3_SCENE_RENDERER.md — AVAILABLE
```

Do not edit unless a real formatting/status issue exists.

---

# 74. No Code Changes

At completion verify:

```text
no scene-renderer implementation source changed
no template-engine source changed
no template-schema source changed
no tests changed
no package manifests changed
no lockfile changed
no dependencies installed
no migrations changed
```

---

# 75. Documentation Self-Audit

Search implementation-significant sections for unresolved phrases:

```text
recommended
may choose
could
implementation-defined
TBD
TODO
or ...
```

Flag/remove them when they reopen M1–M5 semantics.

Do not remove harmless explanatory prose.

---

# 76. M1 Closure Checklist

Verify exact answers now exist for:

```text
empty text
leading LF
trailing LF
consecutive LF
TAB
multiple U+0020 spaces
soft-wrap break opportunity
hard-line independence
maxLines counting
shrink re-layout
caret geometry
```

---

# 77. M2 Closure Checklist

Verify every provider operation × reason has exactly one:

```text
renderer code
graph path policy
```

and no `"X or Y"` alternative remains.

---

# 78. M3 Closure Checklist

Verify exact:

```text
surface validation
acquire failure code
clear behavior
release exactly once
release failure precedence
```

---

# 79. M4 Closure Checklist

Verify exact:

```text
target first-mutation point
pre-commit target guarantee
cancellation checkpoints
commit critical section
abort-after-final-check rule
commit failure cleanup
release failure target behavior
```

---

# 80. M5 Closure Checklist

Verify exact:

```text
one fill call
source alpha
shadow alpha
shadow blur
shadow offsets
common opacity separation
common blur separation
zero intensity
zero blur
```

---

# Completion Gate

This task is complete only if:

```text
[ ] M1 closed normatively
[ ] empty text rule exact
[ ] LF empty segments preserved
[ ] TAB behavior exact
[ ] whitespace-run wrap algorithm exact
[ ] M2 closed normatively
[ ] provider error mapping table exact
[ ] graph-field paths exact
[ ] M3 closed normatively
[ ] surface validation exact
[ ] release lifecycle exact
[ ] M4 closed normatively
[ ] target mutation/commit/cancel guarantees exact
[ ] M5 closed normatively
[ ] glow Canvas command sequence exact
[ ] no upstream Scene Graph change
[ ] Scene Graph remains 1.1
[ ] public renderer API unchanged
[ ] renderer error code set not silently expanded
[ ] task plan synchronized
[ ] CURRENT_STATE updated
[ ] docs/index status still correct
[ ] no implementation code changed
[ ] no tests/dependencies/manifests/lockfiles changed
[ ] Phase 3 implementation has not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## M1 — Text Whitespace / Hard Breaks

Report exact rules for:

- empty text
- LF
- TAB
- whitespace runs
- soft wrapping
- maxLines/overflow interaction

## M2 — Provider Error Mapping

Report the final operation/reason → error-code mapping and graph-path policy.

## M3 — Temporary Surfaces

Report:

- validation
- acquire failures
- clearing
- exactly-once release
- cleanup error precedence

## M4 — Cancellation / Target State

Report:

- pre-commit guarantee
- cancellation checkpoints
- target first-mutation point
- commit behavior
- commit failure behavior
- abort-after-final-check behavior

## M5 — Glow Effect

Report:

- draw-call count
- fill alpha
- shadow alpha
- shadowBlur
- common opacity/blur separation
- zero-value behavior

## Task Plan

Confirm Phase 3 tasks and acceptance criteria were synchronized.

## Previous Blockers

State:

```text
B1 — CLOSED
B2 — CLOSED
B3 — CLOSED
```

## Previous Review Findings

State:

```text
M1 — CLOSED
M2 — CLOSED
M3 — CLOSED
M4 — CLOSED
M5 — CLOSED
```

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

## Known Issues

List any remaining canonical renderer documentation ambiguity.

## Final Recommendation

Use exactly one:

**Re-run independent Phase 3 documentation review.**

or:

**Phase 3 documentation fixes are incomplete. Do not re-run review yet.**

Do not begin Phase 3 implementation.
