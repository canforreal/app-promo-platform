# Codex Task — Phase 2 / Task 5
## Typewriter, Visibility & Active Range Evaluation

Phase 2 Task 4 is complete.

Verified current state:

```text
Template Engine tests: 182 passed
Repository tests: 747 passed
Template Schema tests: 470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 5: Typewriter, Visibility & Active Range Evaluation**

Do not begin Task 6.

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
9. only Template Schema modules required to verify:
   - common layer fields
   - `visible`
   - `activeRange`
   - TextLayer
   - typewriter/text-reveal contract
10. current `packages/template-engine/src/index.ts`
11. current `packages/template-engine/src/animation/*`
12. current `packages/template-engine/src/compilation/*`
13. current `packages/template-engine/src/runtime/*`
14. existing Template Engine tests

Do not load unrelated renderer, billing, database, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, verify the CURRENT canonical documentation against the CURRENT Phase 1 Template Schema public API.

Check exact names/shapes for:

```text
LayerV1.visible
LayerV1.activeRange
activeRange start/end fields and optionality
TextLayer text/typewriter configuration
typewriter start field
characters-per-second / reveal-rate field
cursor enabled field
cursor blink interval field
```

Verify canonical behavior for:

```text
scene-local timing
activeRange inclusivity
base visible behavior
typewriter before-start behavior
Unicode grapheme segmentation
cursor behavior before start
cursor behavior during reveal
cursor behavior after full reveal
fractional localTimeMs
```

Also verify ownership:

```text
Task 5 consumes scene-local time
Task 6 owns ancestor-group propagation
Task 7 owns global timeMs → sceneLocalTimeMs
```

If a genuine contradiction exists that requires choosing one behavior:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report the exact conflicting files/sections and minimum documentation fix.
```

Do not silently choose a side.

---

# Goal

Implement deterministic renderer-neutral local evaluation primitives for:

- layer base visibility
- layer active-range activity
- local visibility result
- TextLayer typewriter visible text
- Unicode grapheme segmentation
- typewriter cursor visibility

Task 5 must provide reusable internal primitives for Task 6 and later integrated resolution.

Task 5 DOES NOT:

- accept or validate global `timeMs`
- determine active scenes
- derive `sceneLocalTimeMs`
- compose group transforms
- propagate ancestor visibility
- propagate ancestor active-range
- propagate group opacity
- propagate group blur
- flatten groups
- calculate transition progress
- calculate audio logical state
- create final Scene Graph
- implement public compile/resolve functions
- render text or pixels

---

# 1. Canonical Time Coordinate

All Task 5 evaluation receives an already-derived:

```text
localTimeMs
```

This is scene-local logical time.

Task 5 MUST NOT receive global:

```text
timeMs
```

for layer-local timing.

Task 7 owns:

```text
global timeMs → sceneLocalTimeMs
```

conversion.

---

# 2. Fractional Local Time

`localTimeMs` MAY be fractional.

Do NOT:

- round
- floor
- ceil
- truncate

before:

- activeRange checks
- typewriter elapsed-time calculation
- cursor blink phase calculation

The typewriter visible grapheme count itself may use canonical `floor(...)` where specified.

---

# 3. Internal Local Time Validation

Public `invalid_time` belongs to Task 7.

For Task 5 internal primitives:

- non-finite local time is internal misuse/invariant failure
- negative local time must follow canonical active-scene assumptions established by current docs

Expected normal active-scene local time is non-negative.

If canonical docs explicitly permit negative local time for Task 5, follow docs.

Do NOT emit public `invalid_time` from Task 5.

---

# 4. Layer Base Visibility

The selected-aspect/base layer state supplied from Task 3 includes:

```text
visible
```

Task 5 evaluates LOCAL visibility only.

Canonical local gate:

```text
localVisible =
baseVisible
AND
activeRangeAllows(localTimeMs)
```

Ancestor group visibility is NOT included yet.

Task 6 later propagates ancestors.

---

# 5. `visible = false`

If base/aspect-adjusted:

```text
visible = false
```

the layer is locally not render-active regardless of activeRange.

Do not mutate layer state.

---

# 6. No Visibility Animation

`visible` is not an animatable property.

Task 4 does not change it.

Task 5 uses the base/aspect-adjusted boolean only.

Do not invent fade/visibility animation behavior.

---

# 7. Active Range — No Range

If a layer has no active range:

```text
activeRangeAllows = true
```

for valid local evaluation time.

Do not synthesize `[0,duration]` into template data.

---

# 8. Active Range — Canonical Inclusivity

Canonical layer activeRange semantics are INCLUSIVE.

For a configured range:

```text
startMs <= localTimeMs <= endMs
```

means active.

Outside that interval:

```text
inactive
```

This layer-level inclusive rule is intentionally distinct from global scene/transition half-open intervals.

---

# 9. Active Range Start Boundary

At exactly:

```text
localTimeMs == startMs
```

the layer is active.

Add an explicit regression test.

---

# 10. Active Range End Boundary

At exactly:

```text
localTimeMs == endMs
```

the layer is active.

At any value greater than `endMs`:

inactive.

Add fractional-boundary tests.

---

# 11. Fractional Active Range Test

Example concept:

```text
activeRange = [100, 200]

localTimeMs = 99.999 → inactive
localTimeMs = 100     → active
localTimeMs = 150.5   → active
localTimeMs = 200     → active
localTimeMs = 200.001 → inactive
```

Use exact schema fields after preflight.

---

# 12. Active Range Structural Validity

Template Schema V1 should already guarantee valid activeRange structure/order.

Task 5 MUST NOT:

- swap start/end
- clamp range
- repair negatives
- normalize malformed data

Impossible invalid range reaching internal evaluator:

```text
engine_invariant_violation
```

or existing internal invariant mechanism.

---

# 13. Local Visibility Evaluation Primitive

Implement a focused internal primitive conceptually:

```text
evaluateLocalLayerVisibilityV1(...)
```

returning deterministic local state such as:

```text
{
  active: boolean
  visible: boolean
  renderActive: boolean
}
```

Exact internal shape/naming is implementation choice.

Do NOT expose a competing public Scene Graph contract.

At minimum later Task 6 must be able to know whether the current layer is locally render-active.

---

# 14. Active vs Visible Terminology

Keep concepts distinct:

```text
active
```

= activeRange allows local time.

```text
visible
```

= base/aspect layer visibility flag.

```text
renderActive
```

= both are true locally.

Do not use one boolean ambiguously for all three if it harms later group propagation.

---

# 15. GroupLayer Local Visibility

Task 5 evaluates GroupLayer's OWN:

- base visibility
- activeRange

using the same local rules.

It does NOT propagate the result to descendants.

Task 6 consumes this local group gate.

---

# 16. Text Typewriter Scope

Typewriter logic applies only to canonical TextLayer text-reveal/typewriter configuration.

If a TextLayer has no typewriter/reveal configuration:

```text
visibleText = full resolved text
cursorVisible = false
```

unless canonical docs specify another cursor-disabled representation.

No reveal delay.

---

# 17. Resolved Full Text Input

Task 5 consumes already-resolved text from Task 2 binding logic.

Do NOT:

- resolve input bindings again
- resolve defaults again
- resolve theme
- resolve fonts

Typewriter works on the resolved full string.

---

# 18. Unicode Segmentation

Canonical segmentation MUST use:

```text
Intl.Segmenter(
  "und",
  { granularity: "grapheme" }
)
```

Use Unicode extended grapheme clusters.

Do NOT segment using:

- `.split("")`
- UTF-16 code units
- code points alone
- regex approximations

---

# 19. Missing Intl.Segmenter

If the runtime does not provide canonical grapheme segmentation support:

return structured engine failure with:

```text
unsupported_grapheme_segmenter
```

Do NOT silently fall back to lower-fidelity segmentation.

---

# 20. Segmenter Capability Boundary

Do not add a third-party Unicode segmentation dependency in Task 5.

The supported runtime baseline must provide:

```text
Intl.Segmenter
```

No fallback package.

Expected dependency changes:

```text
none
```

---

# 21. Segmenter Locale

Use exactly:

```text
"und"
```

with:

```text
granularity: "grapheme"
```

Do not select segmentation locale based on:

- user locale
- template locale
- browser locale
- system locale

This supports cross-runtime determinism.

---

# 22. Grapheme Examples

Tests must include Unicode cases that differ from naïve UTF-16 splitting.

At minimum include representative cases such as:

- emoji surrogate pair
- combining mark sequence
- emoji ZWJ sequence
- flag/regional-indicator sequence where supported deterministically by runtime

Do not assert platform-specific locale behavior beyond the canonical Segmenter contract.

---

# 23. Grapheme Array

Conceptually:

```text
graphemes =
segment(fullText)
```

Preserve original text exactly.

Do NOT normalize Unicode text content unless canonical docs explicitly require normalization.

No NFC/NFD rewrite.

---

# 24. Typewriter Before Start

Canonical:

```text
if localTimeMs < startMs:
  visibleText = ""
  cursorVisible = false
```

Use exact canonical typewriter start field name from Template Schema.

Do NOT compare global `timeMs`.

---

# 25. Typewriter Elapsed Time

For:

```text
localTimeMs >= startMs
```

compute:

```text
elapsedMs =
localTimeMs - startMs
```

Fractional elapsed time allowed.

No rounding before reveal-rate calculation.

---

# 26. Visible Grapheme Count

Canonical formula:

```text
visibleCount =
floor(
  (elapsedMs / 1000)
  * charactersPerSecond
)
```

Use exact canonical rate field after preflight.

Then clamp:

```text
visibleCount
```

to:

```text
[0, graphemeCount]
```

This clamp is canonical for reveal count.

---

# 27. Visible Text

Canonical:

```text
visibleText =
concatenate(graphemes[0 : visibleCount])
```

Preserve grapheme content byte/string identity as provided by JavaScript segmentation.

Do not add ellipsis.

Do not add cursor glyph to `visibleText`.

Cursor state is separate.

---

# 28. Exact Start Behavior

At:

```text
localTimeMs == startMs
```

elapsed is:

```text
0
```

Therefore visibleCount is normally:

```text
0
```

unless canonical rate semantics explicitly imply otherwise.

Cursor behavior follows cursor rules below.

Add an explicit test.

---

# 29. Fractional Reveal Example

Use a test where:

```text
charactersPerSecond = 10
elapsedMs = 250
```

Expected count:

```text
floor(2.5) = 2
```

No rounding to 3.

---

# 30. Reveal Clamp

After enough elapsed time:

```text
visibleCount >= graphemeCount
```

clamp to full text length.

No out-of-range slicing behavior should determine semantics implicitly.

---

# 31. Empty Full Text

If the resolved full text is:

```text
""
```

then:

```text
graphemeCount = 0
visibleText = ""
```

Cursor behavior still follows canonical cursor rules if typewriter is enabled and local time has started.

Do not invent a special text fallback.

---

# 32. Cursor Disabled

If typewriter cursor is disabled:

```text
cursorVisible = false
```

at all times.

Do not infer cursor visibility from reveal completion.

---

# 33. Cursor Before Start

Regardless of cursor-enabled configuration:

```text
localTimeMs < startMs
→ cursorVisible = false
```

This is mandatory.

---

# 34. Cursor Blink During/After Reveal

If cursor is enabled and:

```text
localTimeMs >= startMs
```

canonical blink phase:

```text
phase =
floor(
  (localTimeMs - startMs)
  / blinkIntervalMs
)
```

then:

```text
cursorVisible =
phase % 2 == 0
```

Use exact canonical blink interval field.

---

# 35. Cursor at Start

At:

```text
localTimeMs == startMs
```

phase:

```text
0
```

Therefore an enabled cursor is:

```text
visible
```

unless canonical docs explicitly specify otherwise.

Add a regression test.

---

# 36. Cursor After Full Reveal

After all graphemes are visible:

the cursor CONTINUES blinking while the layer remains locally active/render-active.

Do NOT automatically hide cursor when reveal completes.

This is canonical V1 behavior.

---

# 37. Cursor and Layer Inactivity

Task 5 may evaluate the raw typewriter cursor state numerically even if activeRange says the layer is inactive, but the combined local evaluation exposed to Task 6 should make it impossible to render an inactive layer.

Preferred organization:

```text
typewriterState
+
localVisibilityState
```

remain distinguishable internally.

Do not let cursor state override layer inactivity.

---

# 38. Cursor Glyph

Task 5 only outputs:

```text
cursorVisible
```

Do NOT:

- append a cursor character
- choose a cursor glyph
- render a caret
- measure caret width

Renderer handles visual representation later if canonical renderer contract requires it.

---

# 39. Cursor Blink Interval Validity

Template Schema should guarantee valid blink interval constraints.

Task 5 MUST NOT repair:

- zero interval
- negative interval
- non-finite interval

Impossible invalid state:

```text
engine_invariant_violation
```

Do not divide by zero silently.

---

# 40. Reveal Rate Validity

Template Schema should guarantee valid reveal-rate constraints.

Do NOT clamp or repair invalid rate.

Impossible invalid state:

```text
engine_invariant_violation
```

---

# 41. Typewriter Result Contract

Implement a focused internal result conceptually:

```text
EvaluatedTypewriterStateV1 {
  fullText: string
  visibleText: string
  visibleGraphemeCount: number
  totalGraphemeCount: number
  cursorVisible: boolean
}
```

Exact internal fields may vary.

The final public ResolvedTextNodeV1 only requires canonical public fields already defined by Task 1.

Do not expand public Scene Graph without canonical need.

---

# 42. Public Text Node Compatibility

Task 1 public resolved text contract includes:

```text
fullText
visibleText
cursorVisible
```

Task 5 must produce enough deterministic state for later integration to fill those fields.

Do NOT generate the full ResolvedTextNodeV1 yet.

---

# 43. No Text Layout Measurement

Task 5 does NOT calculate:

- glyph metrics
- line breaks
- text width
- shrink-to-fit
- overflow clipping
- ellipsis
- maxLines layout

Those are renderer/layout responsibilities unless canonical docs assign otherwise.

Task 5 only resolves text content visibility over time.

---

# 44. `maxLines` Does Not Affect Typewriter Count

Do not truncate grapheme reveal based on:

```text
maxLines
```

Typewriter reveal is content-time logic.

Layout happens later.

---

# 45. Text Overflow Does Not Affect Typewriter Count

Do not use:

```text
overflow
minFontSize
fontSize
```

to alter reveal count.

---

# 46. Typewriter and Animation Independence

Task 4 animation state and Task 5 typewriter state are separate local evaluations.

Typewriter timing does not modify:

- opacity
- transform
- blur

Animation does not modify grapheme count.

Later tasks integrate both.

---

# 47. Visibility and Animation Independence

Task 5 local visibility gating does NOT skip or mutate animation tracks.

Task 4 remains pure sampler.

Later integration may avoid emitting inactive nodes.

Do not delete animation data.

---

# 48. ActiveRange Does Not Shift Animation Time

If activeRange starts at:

```text
500ms
```

animation keyframe time `0` is still scene-local time `0`.

Do NOT subtract activeRange start from animation time.

Task 4 and Task 5 both use scene-local coordinates.

---

# 49. ActiveRange Does Not Shift Typewriter Start

Typewriter `startMs` remains scene-local.

Do NOT reinterpret it relative to activeRange start.

Example:

```text
activeRange.startMs = 500
textReveal.startMs = 700
```

Reveal begins at scene-local `700`, not `1200`.

---

# 50. Group ActiveRange Boundary

Task 5 evaluates GroupLayer local activeRange using the same inclusive rule.

Task 6 later combines ancestor and descendant gates.

No propagation here.

---

# 51. Group Visibility Boundary

Task 5 evaluates GroupLayer base/aspect `visible`.

Task 6 later propagates ancestor hidden state.

No descendant traversal here.

---

# 52. No Group Traversal

Do not inspect:

```text
group.children
parent mapping
ancestor chains
```

in Task 5 except where a type guard is necessary to evaluate the GroupLayer itself.

Task 6 owns graph traversal.

---

# 53. No Flattening

Do not emit or omit final scene nodes.

Task 5 returns local evaluation primitives only.

---

# 54. No zIndex

Task 5 does not sort layers.

Task 6 owns final flattening/draw order.

---

# 55. No World Transform

Task 5 does not construct:

```text
Matrix2DV1
worldTransform
```

Task 6 owns transform composition.

---

# 56. No Group Opacity / Blur Propagation

Task 5 does not multiply opacity or add group blur.

Task 6 owns ancestor propagation.

---

# 57. No Global Active Scene Resolution

Do not decide whether a scene is globally active.

Task 7 owns scene selection at global `timeMs`.

Task 5 assumes it is evaluating a layer for a supplied scene-local time.

---

# 58. No Transition State

No:

```text
rawProgress
easedProgress
transition active/inactive
```

Task 7 owns transition per-time resolution.

---

# 59. No Audio Logical State

Do not evaluate root audio tracks.

Task 8 owns audio.

---

# 60. No Video Playback Yet Unless Canonical Plan Explicitly Requires It

Do NOT introduce video `requestedPlaybackMs` calculation in Task 5 merely because video also uses scene-local time.

Before adding any video playback evaluator, preflight must confirm Task 5 ownership in `PHASE_2_SCENE_ENGINE.md`.

If Task 5 does NOT explicitly own it:

leave video playback for the later owning task/integration.

Do not expand scope.

---

# 61. No Public Compile / Resolve

Do NOT implement:

```text
compileTemplateV1()
resolveSceneGraphAtTime()
```

Task 9 owns integrated public API.

---

# 62. Internal API Organization

Suggested conceptual modules:

```text
packages/template-engine/src/
  visibility/
    active-range.ts
    local-visibility.ts
    index.ts

  text/
    graphemes.ts
    typewriter.ts
    index.ts
```

Follow repository conventions rather than this literally.

Keep modules focused.

---

# 63. Root Public API Boundary

Do not export internal active-range/typewriter helpers from package root unless canonical docs explicitly require them.

Task 9 will consume them internally.

Public contracts already defined by Task 1/2 remain stable.

---

# 64. Grapheme Segmenter Helper

A focused internal helper conceptually:

```text
segmentGraphemesV1(text)
```

is encouraged.

It should:

- use canonical Intl.Segmenter
- preserve text
- return deterministic ordered grapheme strings
- return structured engine failure if unsupported

Do not cache environment-dependent locale variants.

---

# 65. Segmenter Construction

You may create/reuse one canonical `Intl.Segmenter("und", ...)` instance per module/process if deterministic and test-safe.

Do not make it dependent on user state.

Tests must be able to exercise unsupported-segmenter behavior without permanently mutating global runtime state across test files.

---

# 66. Unsupported Segmenter Test

Test the engine behavior when canonical Segmenter support is unavailable.

Expected:

```text
unsupported_grapheme_segmenter
```

with:

```text
path: null
```

unless canonical docs require a more specific path.

Restore mocked global state safely.

---

# 67. Simple ASCII Typewriter Test

Example:

```text
text = "abcd"
rate = 2 graphemes/sec
start = 0
```

Check multiple local times.

---

# 68. Emoji Grapheme Test

Use an emoji represented by surrogate pair.

Verify it reveals as one grapheme.

Do not allow half-surrogate visible text.

---

# 69. Combining Mark Grapheme Test

Use a base character + combining mark.

Verify reveal occurs as one grapheme cluster.

---

# 70. ZWJ Grapheme Test

Use a canonical emoji ZWJ sequence.

Verify it is not split into visibly broken partial pieces.

---

# 71. Cursor Tests

At minimum:

- before start → false
- exact start → true when enabled
- first blink interval phase
- second phase
- after full reveal still blinking
- disabled cursor always false

Use exact canonical fields after preflight.

---

# 72. ActiveRange Tests

At minimum:

- no activeRange
- before start
- exact start
- middle
- exact end
- after end
- fractional values
- `visible=false`
- `visible=true`

---

# 73. Combined Local Gate Test

Test:

```text
visible=true + active=true → renderActive=true
visible=true + active=false → false
visible=false + active=true → false
visible=false + active=false → false
```

---

# 74. Group Local Gate Test

Evaluate a GroupLayer:

- visible true/false
- active/inactive

Confirm only local state is returned.

No child effects.

---

# 75. Non-Mutation Tests

Verify no mutation of:

- full resolved text
- typewriter config
- layer
- activeRange
- local base visibility input

No new dependency.

---

# 76. Determinism Tests

Repeat identical typewriter/visibility evaluation.

Deep-equal results.

No locale/environment-dependent branch besides the explicitly required Segmenter capability.

---

# 77. Invalid Internal ActiveRange Test

Where practical, bypass normal schema validation.

Malformed range must produce internal invariant failure.

Do NOT repair.

---

# 78. Invalid Reveal Rate Test

Where practical, bypass schema validation.

Expected invariant failure.

Do not clamp.

---

# 79. Invalid Blink Interval Test

Where practical, bypass schema validation.

Expected invariant failure.

---

# 80. Non-Finite Local Time Test

Internal primitive receives:

```text
NaN
Infinity
-Infinity
```

Expected:

```text
engine_invariant_violation
```

or canonical internal invariant result.

Do NOT emit public `invalid_time`.

---

# 81. Negative Local Time Test

Follow preflight-resolved canonical rule.

If active-scene local time cannot be negative:

negative input → invariant failure.

Do not guess silently.

Document test behavior in completion report.

---

# 82. No Time Coordinate Regression

Add a regression where scene global start would conceptually be nonzero, but Task 5 receives only a local value.

Ensure typewriter compares:

```text
localTimeMs
```

to local `startMs`.

No access to scene `globalStartMs` should be required.

---

# 83. Task 1 Regression

All Scene Graph contract tests remain green.

---

# 84. Task 2 Regression

All runtime/theme/font/binding tests remain green.

---

# 85. Task 3 Regression

All aspect/duration/static timeline tests remain green.

Do not move time ownership back into Task 3.

---

# 86. Task 4 Regression

All easing/animation tests remain green.

Do not modify easing semantics.

---

# 87. Template Schema Regression

All Phase 1 Template Schema tests remain green.

Do not modify Template Schema implementation unless preflight discovers a real canonical bug.

If so:

STOP before coding.

---

# 88. Package Boundary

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
Unicode segmentation libraries
text-layout libraries
```

Expected dependency changes:

```text
none
```

---

# 89. No IO

No:

- filesystem
- HTTP
- media loading
- font loading
- browser DOM
- Canvas

`Intl.Segmenter` is the only runtime language primitive required here.

---

# 90. Quality Gates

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

# 91. CURRENT_STATE Update

After all Task 5 checks pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Next: Task 6 — Group Transform, Propagation & Flattening
```

Use the exact Task 6 title from current Phase 2 plan if different.

Record:

- activeRange inclusive evaluation
- local visibility gate
- Intl.Segmenter grapheme segmentation
- typewriter reveal
- cursor behavior
- test/gate counts

Do not mark Phase 2 complete.

---

# 92. docs/index.md

No status change expected.

Do not modify unless a real index error is discovered.

---

# 93. Canonical Documentation Drift

Do NOT change:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit implementation convenience.

If preflight finds a genuine contradiction:

STOP and report.

---

# 94. Completion Gate

Task 5 is complete only if:

```text
[ ] preflight passes
[ ] localTimeMs only; no global timeMs dependency
[ ] fractional local time preserved
[ ] base visible flag evaluated
[ ] activeRange absence = active
[ ] activeRange start inclusive
[ ] activeRange end inclusive
[ ] local renderActive gate implemented
[ ] GroupLayer local visibility/activeRange evaluated
[ ] no group propagation
[ ] resolved text consumed from Task 2
[ ] Intl.Segmenter("und", grapheme) used
[ ] no Unicode fallback
[ ] unsupported segmenter structured error implemented
[ ] grapheme clusters preserved
[ ] before-start visibleText empty
[ ] before-start cursor false
[ ] reveal count formula exact
[ ] reveal count clamped to grapheme count
[ ] fractional reveal behavior correct
[ ] cursor disabled = false
[ ] enabled cursor blink formula exact
[ ] cursor at start behavior correct
[ ] cursor continues after full reveal
[ ] no cursor glyph appended
[ ] no text layout measurement
[ ] activeRange does not shift animation time
[ ] activeRange does not shift typewriter start
[ ] no scene-global time access needed
[ ] no video playback scope expansion unless canonical plan explicitly assigns it
[ ] no active-scene resolution
[ ] no group transform composition
[ ] no group opacity/blur propagation
[ ] no flattening
[ ] no transition progress
[ ] no audio state
[ ] no final Scene Graph generation
[ ] no public compile/resolve
[ ] no renderer
[ ] no mutation
[ ] deterministic output
[ ] no new dependencies
[ ] Task 1 regressions pass
[ ] Task 2 regressions pass
[ ] Task 3 regressions pass
[ ] Task 4 regressions pass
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

Confirm canonical visibility/activeRange/typewriter preflight passed.

If it failed, stop there and report exact contradiction.

## Local Visibility

Report:

- base visible behavior
- activeRange behavior
- inclusive boundaries
- combined render-active gate

## Grapheme Segmentation

Report:

```text
Intl.Segmenter("und", { granularity: "grapheme" })
```

and unsupported-runtime behavior.

## Typewriter

Report:

- before start
- elapsed-time formula
- visible grapheme count formula
- clamp
- fractional time
- full reveal

## Cursor

Report:

- disabled
- before start
- exact start
- blink formula
- after full reveal

## Group Boundary

Confirm GroupLayer local visibility/activeRange is evaluated but no ancestor propagation is implemented.

## Internal API

List internal visibility/typewriter primitives added.

Confirm no unnecessary package-root exports.

## Invariants

Report behavior for:

- malformed activeRange
- invalid reveal rate
- invalid blink interval
- non-finite localTimeMs
- negative localTimeMs

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- prior Task 1/2/3/4 regressions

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

- global timeMs validation/conversion
- active scene resolution
- group ancestor visibility propagation
- group transform composition
- group opacity propagation
- group blur propagation
- group flattening
- transition state/progress
- audio logical-state calculation
- final Scene Graph generation
- public compileTemplateV1 behavior
- public resolveSceneGraphAtTime behavior
- renderer
- database/storage/queue integration

Also report whether video playback calculation was intentionally left out according to canonical Task 5 ownership.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 5 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 5 complete. Task 6 may begin.**

or:

**Phase 2 Task 5 incomplete. Do not begin Task 6.**

Do not begin Task 6 automatically.
