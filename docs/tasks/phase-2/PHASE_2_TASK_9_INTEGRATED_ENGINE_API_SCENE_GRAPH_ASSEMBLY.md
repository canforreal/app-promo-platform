# Codex Task — Phase 2 / Task 9
## Integrated Engine API & Resolved Scene Graph Assembly

Phase 2 Task 8 is complete.

Verified current state:

```text
Template Engine tests: 340 passed
Repository tests: 905 passed
Template Schema tests: 470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 9: Integrated Engine API & Resolved Scene Graph Assembly**

Do not begin Task 10.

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
8. current `packages/template-engine/src/index.ts`
9. current `packages/template-engine/src/runtime/*`
10. current `packages/template-engine/src/compilation/*`
11. current `packages/template-engine/src/animation/*`
12. current `packages/template-engine/src/visibility/*`
13. current `packages/template-engine/src/text/*`
14. current `packages/template-engine/src/transform/*`
15. current `packages/template-engine/src/groups/*`
16. current `packages/template-engine/src/timeline/*`
17. current `packages/template-engine/src/audio/*`
18. current Task 1 Scene Graph contracts/schemas
19. current Template Engine tests
20. only Template Schema modules required to verify type-specific LayerV1 fields/bindings

Do not load unrelated renderer, billing, database, storage, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, audit CURRENT canonical docs against the CURRENT implementation from Tasks 1–8.

Verify exact signatures/ownership for:

```text
compileTemplateV1
resolveSceneGraphAtTime
CompiledTemplateV1
TemplateRuntimeContextV1
TemplateEngineResult<T>
ResolvedSceneGraphV1
ResolvedActiveSceneV1
ResolvedVisualNodeV1
ResolvedTransitionV1
ResolvedAudioTrackV1
```

Verify exact type-specific resolved-node fields for:

```text
text
image
video
shape
device
card
effect
```

Verify exact Template Schema fields/binding shapes required to assemble those nodes.

Verify ownership/reuse:

```text
Task 2 = runtime values, bindings, theme, fonts, media identity
Task 3 = aspect/duration/static timeline compilation
Task 4 = animation/easing sampling
Task 5 = local visibility/activeRange/typewriter
Task 6 = matrix/group propagation/flattening
Task 7 = time validation/active scenes/transition
Task 8 = audio logical state
Task 9 = orchestration + final type-specific node assembly + public API
```

Also verify canonical VideoLayer playback formula and field names:

```text
startOffsetMs
activeRange.startMs ?? 0
requestedPlaybackMs
loop
muted
```

If a genuine contradiction exists that would require inventing semantics:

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

Implement the canonical integrated public Scene Engine API:

```text
compileTemplateV1({
  template,
  runtimeContext
})
```

and:

```text
resolveSceneGraphAtTime({
  compiled,
  timeMs
})
```

Task 9 must orchestrate the already-tested primitives from Tasks 2–8 and assemble the exact Task 1 public:

```text
ResolvedSceneGraphV1
```

Task 9 MUST NOT duplicate the algorithms already owned by Tasks 2–8.

---

# 1. Single Public API Family

The Phase 2 public engine API is exactly:

```text
compileTemplateV1(...)
resolveSceneGraphAtTime(...)
```

Do NOT add competing public APIs such as:

```text
createTemplateEngine()
resolveFrame()
evaluateTemplate()
renderTemplate()
compileScene()
```

unless canonical docs explicitly already define them.

---

# 2. Compile / Resolve Separation

Canonical ownership:

```text
compileTemplateV1
=
template + runtimeContext dependent work

resolveSceneGraphAtTime
=
compiled artifact + timeMs dependent work
```

Only:

```text
timeMs
```

changes should require resolve-only work.

---

# 3. Recompile Triggers

A new compile is required when any of these change:

```text
TemplateV1 identity/version/content
runtimeContext.inputValues
runtimeContext.themeOverrides
runtimeContext.fontSelections
runtimeContext.aspectVariantId
runtimeContext.durationVariantId
```

Task 9 should preserve this architecture.

Do not place `timeMs` inside compiled runtime context.

---

# 4. Compile Inputs

Canonical compile input concept:

```text
{
  template: TemplateV1
  runtimeContext: TemplateRuntimeContextV1
}
```

Use exact currently documented/public TypeScript shape.

Do not add:

- Brand Kit
- project object
- user object
- FPS
- frameIndex
- seed
- renderer
- storage provider

---

# 5. Template Validation Boundary

Preflight MUST confirm whether public `compileTemplateV1()`:

- accepts an already parsed/validated `TemplateV1`, or
- accepts unknown input and runs `parseTemplateV1()` / `validateTemplateV1()`.

Implement exactly the canonical documented contract.

Do NOT silently weaken Template Schema validation.

Do NOT duplicate Template Schema semantic validation inside Template Engine.

---

# 6. Runtime Context Validation Reuse

`compileTemplateV1()` MUST reuse Task 2 runtime-context validation/normalization.

Do NOT reimplement:

- unknown input detection
- wrong runtime input family
- invalid value constraints
- theme membership
- font-selection validation
- deterministic runtime error ordering

---

# 7. Static Compilation Reuse

`compileTemplateV1()` MUST reuse Task 3 for:

- aspect selection
- duration selection
- resolved canvas
- aspect override metadata
- selected scene durations
- static scene timings
- static transition timings
- totalDurationMs

Do NOT recalculate these in Task 9.

---

# 8. CompiledTemplateV1

Implement/finalize the canonical:

```text
CompiledTemplateV1
```

according to `SCENE_ENGINE.md`.

It is:

- renderer-neutral
- not persisted
- deterministic
- opaque to ordinary consumers where practical
- allowed to contain internal precomputed indexes/metadata
- free of browser/renderer/database/storage objects

Do not make it a second persisted template format.

---

# 9. Compiled Artifact Required State

The compiled artifact must retain enough immutable-by-convention information for resolve-only evaluation without reprocessing caller state.

Conceptually it needs access to:

```text
validated TemplateV1
normalized runtime context / resolved runtime primitives
Task 3 static compilation metadata
indexes required by later resolution
```

Use existing internal types rather than duplicating data unnecessarily.

Do not store `timeMs`.

---

# 10. Compiled Artifact and Caller Mutation

After successful compile, later mutation of the ORIGINAL caller objects must NOT silently change compiled behavior if canonical docs require compiled determinism/snapshot semantics.

Preflight must verify the intended ownership.

Preferred canonical behavior:

> `CompiledTemplateV1` behaves as a stable compiled snapshot of compile inputs.

Implement using safe derived/plain data without mutating caller objects.

Do not use JSON serialization as a blind deep-clone if it would alter canonical values/types.

---

# 11. Compile Result

Expected caller errors return:

```text
TemplateEngineResult<CompiledTemplateV1>
```

Do not throw for ordinary invalid runtime context/selection errors.

Use existing Task 1 error/result foundation.

---

# 12. Compile Error Ordering

Preserve deterministic existing error ordering from Task 2/3.

Do not wrap all errors into one generic compile failure.

Do not duplicate equivalent errors.

---

# 13. No Fake Success Artifact

If compile fails:

```text
ok: false
```

No partial/fake compiled artifact.

---

# 14. Resolve Input

Canonical resolve input:

```text
{
  compiled: CompiledTemplateV1
  timeMs: number
}
```

No runtimeContext in resolve.

No template in resolve.

No frame/FPS.

---

# 15. Time Resolution Reuse

`resolveSceneGraphAtTime()` MUST call/reuse Task 7:

```text
validate/resolve timeline at time
```

Do NOT duplicate:

- finite time validation
- range validation
- active scene selection
- sceneLocalTimeMs calculation
- transition active window
- raw progress
- eased progress
- final endpoint logic

---

# 16. Audio Resolution Reuse

`resolveSceneGraphAtTime()` MUST reuse Task 8 audio resolver.

Do NOT duplicate:

- active audio interval
- requested playback
- loop passthrough
- fades
- gain
- ordering

Use the same validated global logical time.

---

# 17. Active Scene Resolution

For every active scene returned by Task 7:

Task 9 must resolve that scene's visual layers at the exact Task 7:

```text
localTimeMs
```

Do NOT derive local time again.

---

# 18. Scene Layer Flattening Reuse

For each active scene, Task 9 MUST reuse Task 6 flattening/spatial propagation.

Do NOT duplicate:

- local matrix construction
- group graph traversal
- ancestor visibility
- ancestor activeRange
- opacity propagation
- blur propagation
- exactly-once flattening
- z-order

---

# 19. Animation Reuse

Task 6 already consumes Task 4 animation evaluation for common spatial state.

Do not separately resample common animation properties in Task 9.

Where type-specific integration needs an animation-dependent common result, use Task 6 output.

---

# 20. Local Visibility Reuse

Task 6 already consumes Task 5 local visibility.

Do not repeat activeRange/visible checks in Task 9 for emission.

Only flattened/emitted visual states become public resolved nodes.

---

# 21. Public Active Scene Assembly

For each Task 7 active scene, produce exact Task 1:

```text
ResolvedActiveSceneV1 {
  sceneId
  localTimeMs
  globalStartMs
  durationMs
  layers
}
```

`layers` is the final type-specific node array in Task 6 deterministic draw order.

---

# 22. Active Scene Ordering

Preserve Task 7 order exactly:

Outside transition:

```text
[scene]
```

During transition:

```text
[fromScene, toScene]
```

Do not reorder active scenes.

---

# 23. Public Transition Assembly

Map/reuse Task 7 transition state into exact Task 1:

```text
ResolvedTransitionV1 | null
```

Do not recompute easing.

No additional transition fields.

---

# 24. Public Audio Assembly

Use Task 8 exact:

```text
ResolvedAudioTrackV1[]
```

with canonical field:

```text
source
```

Do not map it back to stale `media`.

Do not add audio debug fields.

---

# 25. Scene Graph Root

Construct exact Task 1 root:

```text
ResolvedSceneGraphV1 {
  sceneGraphVersion: "1.0"
  templateId
  templateVersion
  timeMs
  totalDurationMs
  canvas
  activeScenes
  transition
  audio
}
```

No root-level visual:

```text
layers
```

---

# 26. Root `timeMs`

Use the exact Task 7 validated:

```text
timeMs
```

No rounding.

Fractional value preserved.

---

# 27. Root `totalDurationMs`

Use Task 3 compiled:

```text
totalDurationMs
```

Do not recompute.

---

# 28. Root Canvas

Use Task 3 resolved selected canvas.

Do not apply export scaling/DPI.

---

# 29. Scene Graph Version

Use:

```text
SCENE_GRAPH_VERSION = "1.0"
```

from Task 1.

Do not hardcode another version string in a second module if avoidable.

---

# 30. Type-Specific Node Assembly — General Rule

Task 6 supplies resolved common spatial state:

```text
sceneId
layerId
type/layerType
width
height
worldTransform
opacity
blur
```

Task 9 completes the exact type-specific Task 1 public node payload.

Do not alter Task 6 ordering.

---

# 31. Source Layer Lookup

Type-specific assembly may use the compiled template/source layer record keyed by:

```text
layerId
```

plus Task 3 selected-aspect/base metadata.

Use deterministic indexes.

Do not expose source layer in public Scene Graph.

---

# 32. No Unresolved Data in Public Nodes

Public nodes MUST NOT contain:

- input binding objects
- theme tokens
- animation tracks
- keyframes
- group references
- editor `locked`
- source layer object
- debug metadata

Task 9 must resolve or omit all such internal data.

---

# 33. Text Node — Full Text

Resolve TextLayer text using Task 2 canonical binding primitive.

Output:

```text
fullText
```

must be the final resolved string.

Do not reimplement runtime/default logic.

---

# 34. Text Node — Typewriter

Use Task 5 typewriter evaluator at the active scene's exact:

```text
localTimeMs
```

Output:

```text
visibleText
cursorVisible
```

Do not duplicate grapheme/cursor formulas.

---

# 35. Text Node — No Typewriter

If no text-reveal/typewriter config:

```text
visibleText = fullText
cursorVisible = false
```

through Task 5 canonical primitive.

---

# 36. Text Node — Font

Use Task 2 canonical TextLayer font resolution chain:

```text
runtime selection
→ FontInput default
→ TextLayer fontDependencyId
```

Output exact:

```text
ResolvedFontRefV1
```

Do not reimplement fallback.

---

# 37. Text Node — Color

Resolve final text color using Task 2 canonical static/input/theme resolution according to actual Template Schema field shape.

Output canonical:

```text
#RRGGBB
```

No unresolved theme token.

---

# 38. Text Node — Layout Fields

Populate exact Task 1 fields from selected-aspect-adjusted/base TextLayer state:

```text
fontSize
fontWeight
lineHeight
letterSpacing
textAlign
verticalAlign
overflow
maxLines
minFontSize
```

Use Task 3 aspect overrides for:

```text
fontSize
maxLines
minFontSize
```

where selected.

Do not perform glyph measurement/layout.

---

# 39. Text Node Nullable Policy

Respect Task 1 explicit-null policy:

```text
maxLines: number | null
minFontSize: number | null
```

Do not omit them.

---

# 40. Image Node — Source

Resolve exact image source using Task 2 media binding/source resolution.

Output:

```text
ResolvedMediaSourceV1
```

with image media type.

No URL/path.

---

# 41. Image Node — Visual Fields

Populate exact Task 1:

```text
fit
borderRadius
mask
```

using canonical Template Schema fields.

Apply explicit null policy.

Do not invent crop coordinates.

---

# 42. Video Node — Source

Resolve source through Task 2 media logic.

Must resolve to video media type.

No media probing.

---

# 43. Video Node — Requested Playback

This behavior was intentionally deferred until integration.

Canonical formula:

```text
layerStartMs =
layer.activeRange?.startMs ?? 0

requestedPlaybackMs =
layer.startOffsetMs
+
max(
  0,
  sceneLocalTimeMs - layerStartMs
)
```

Use exact canonical field names after preflight.

Do NOT use:

```text
sourceOffsetMs
```

for video.

---

# 44. Video Playback Uses Scene-Local Time

Video requested playback is based on:

```text
sceneLocalTimeMs
```

not template-global time.

Do not use root `timeMs` directly.

---

# 45. Video Playback Fractional Time

Fractional scene-local time produces fractional:

```text
requestedPlaybackMs
```

No rounding.

---

# 46. Video No Modulo

Even when:

```text
loop = true
```

do NOT modulo requested playback because source duration is unknown.

Carry:

```text
requestedPlaybackMs
loop
muted
```

to the resolved video node.

---

# 47. Video ActiveRange Interaction

The layer is already emitted only when Task 6/Task 5 consider it active.

Playback formula uses:

```text
activeRange.startMs ?? 0
```

as the logical playback start reference.

Do NOT reinterpret activeRange as source trimming.

---

# 48. Video Exact ActiveRange Start

At:

```text
sceneLocalTimeMs == activeRange.startMs
```

requested playback begins at:

```text
startOffsetMs
```

Add regression test.

---

# 49. Shape Node

Populate exact Task 1 fields:

```text
shape
fill
stroke
strokeWidth
cornerRadius
```

Resolve any color ValueSources through Task 2.

Apply explicit null policy.

No SVG/path invention.

---

# 50. Device Node

Populate:

```text
device: ResolvedDeviceRefV1
screenSource: ResolvedMediaSourceV1
screenFit
```

Resolve dependency identity from validated TemplateV1 dependencies.

Resolve screen media binding using Task 2.

No raw device markup.

---

# 51. Device Dependency Invariant

If an impossible validated-template state cannot resolve the device dependency:

```text
engine_invariant_violation
```

Do not create missing placeholder device.

---

# 52. Card Node

Populate exact:

```text
background
borderRadius
borderColor
borderWidth
shadowPreset
```

Resolve canonical color bindings where applicable.

Apply explicit null policy.

No child content.

---

# 53. Effect Node

Populate exact:

```text
effect: ResolvedEffectV1
```

for canonical:

```text
glow
grain
dotPattern
gridPattern
```

Resolve any color bindings to canonical colors.

Preserve persisted deterministic effect values such as grain seed.

Do not generate random seed.

---

# 54. Common Blur vs Glow Blur

Task 6 common:

```text
blur
```

remains separate from:

```text
effect.blur
```

Do not combine them during node assembly.

---

# 55. Shape/Card/Effect Binding Reuse

Use Task 2 binding/theme primitives.

Do NOT write a second ValueSource resolver in Task 9.

If current Task 2 primitives are internal but reusable within package, import them internally.

---

# 56. Type Compatibility

A flattened source layer's canonical type must match the node assembler branch.

Impossible mismatch:

```text
engine_invariant_violation
```

Do not coerce.

---

# 57. Group Cannot Reach Node Assembly

Task 6 never emits group.

If Task 9 somehow receives:

```text
group
```

as flattened visual state:

```text
engine_invariant_violation
```

No group public node.

---

# 58. Node Ordering

Public:

```text
ResolvedActiveSceneV1.layers
```

must preserve Task 6 final deterministic draw order exactly.

Do not sort again by type/ID.

---

# 59. Node Strictness

Every assembled node must conform to Task 1 strict runtime schema.

Task 9 SHOULD validate final graph or representative node output through existing Task 1 schemas at the integration boundary if canonical/performance guidance permits.

Do not use validation as a substitute for correct assembly.

---

# 60. Final Graph Contract Validation

Before returning public success, ensure the resulting graph is valid under existing:

```text
ResolvedSceneGraphV1
```

runtime schema.

Preferred:

- use existing strict schema parse/safeParse at integration boundary
- convert impossible assembly mismatch to `engine_invariant_violation`

Do not expose Zod internals to caller.

Preflight must confirm current public schema names.

---

# 61. Internal Invariant vs Caller Error

Caller-caused errors:

- invalid runtime input/context
- unknown aspect/duration
- invalid time
- unsupported grapheme segmenter

remain their canonical structured errors.

Impossible post-validation assembly problems:

```text
engine_invariant_violation
```

Do not turn all failures into invariant errors.

---

# 62. Compile Error Propagation

`compileTemplateV1()` must preserve Task 2/3 error codes/paths/order.

Do not wrap as:

```text
compile_failed
```

No new generic code.

---

# 63. Resolve Error Propagation

`resolveSceneGraphAtTime()` must preserve:

- Task 7 `invalid_time`
- Task 5 `unsupported_grapheme_segmenter`
- Task 2 resolution errors if any legitimate lazy resolution remains
- invariant failures

Do not rewrite paths into strings.

---

# 64. Prefer Compile-Time Runtime Resolution

Where Task 2/runtime values can be validated/resolved independent of time, keep that work in compile rather than repeating it for every frame.

Examples may include:

- normalized runtime context
- theme override validation
- font selection validation
- static dependency indexes

Do not move time-dependent typewriter/video sampling into compile.

---

# 65. Resolve-Time Work

Resolve-time includes only work dependent on:

```text
timeMs / sceneLocalTimeMs
```

or final active-scene assembly.

Examples:

- Task 7 active timeline
- Task 6 animation/spatial flattening
- Task 5 typewriter
- video requestedPlaybackMs
- Task 8 audio state
- final graph assembly

---

# 66. Compile Snapshot Determinism

Compile once.

Resolve multiple times.

Changing only resolve `timeMs` must NOT revalidate/recompile caller runtime context.

Tests should prove compile artifact can be reused at multiple timestamps.

---

# 67. No Caller Input Mutation

Neither public API may mutate:

- template
- runtimeContext
- compiled artifact
- source layer arrays
- runtime media/font refs

Add regression tests.

---

# 68. Compiled Artifact Reuse

Calling:

```text
resolveSceneGraphAtTime
```

multiple times with the same compiled artifact must not accumulate state.

No mutable playback cursor.

No cached "last frame" semantics.

---

# 69. No Hidden Current Time

Do not use:

- Date.now()
- performance.now()
- requestAnimationFrame
- process uptime

Only supplied logical `timeMs`.

---

# 70. No FPS / Frame

Public API does not accept:

```text
fps
frame
frameIndex
```

Future renderer/export converts frame→time externally.

---

# 71. No Random Runtime Seed

No public random seed input.

Persisted effect seed from TemplateV1 is preserved.

---

# 72. Scene Graph JSON Compatibility

Final graph must contain plain JSON-compatible data only.

No:

- Map
- Set
- class
- function
- Date
- DOMMatrix
- URL object
- source layer object
- compiled indexes

Round-trip tests required.

---

# 73. No Public Debug Metadata

Do not expose:

```text
debug
metadata
editorMetadata
locked
rawTemplate
compiledState
sourceLayer
extensions
```

in Scene Graph.

Strict Task 1 schema must reject such additions.

---

# 74. No Renderer Behavior

Task 9 still does NOT draw anything.

No:

- DOM
- Canvas
- SVG drawing
- WebGL
- CSS
- Chromium
- FFmpeg

The completed output is the renderer-neutral resolved graph.

---

# 75. No Database / Storage / Queue

No integration with:

- database
- LocalDiskStorage
- object storage
- render queue
- worker
- billing/credits

Those are outside Scene Engine Phase 2.

---

# 76. Suggested Integration Modules

Follow repository conventions.

Conceptually:

```text
packages/template-engine/src/
  engine/
    compiled-template.ts
    compile-template.ts
    assemble-node.ts
    assemble-scene.ts
    resolve-scene-graph.ts
    index.ts
```

Do not force exact layout.

Keep type-specific node assembly focused.

---

# 77. Package Root Public Exports

After Task 9, package root SHOULD expose the canonical public engine API and required public types:

```text
compileTemplateV1
resolveSceneGraphAtTime
CompiledTemplateV1 type
existing public runtime/Scene Graph/error contracts
```

Do NOT export internal helpers for:

- easing
- flattening
- timeline resolution
- audio resolution
- typewriter
- binding internals

unless already canonical public API.

---

# 78. Compile Signature Tests

Test public compile:

- valid template + valid empty/default runtime context where allowed
- valid explicit runtime values
- unknown input error
- invalid runtime value
- unknown aspect
- unknown duration
- font selection cases

Use existing fixtures where possible.

---

# 79. Compile Does Not Need `timeMs`

Explicit regression:

Passing/expecting `timeMs` is not part of compile contract.

If runtime schema is strict and a wrong extra field is provided, handle according to actual public compile input typing/runtime design.

Do not add time to compiled selection.

---

# 80. Resolve Signature Tests

Test:

```text
compiled + timeMs
```

only.

No runtime context changes at resolve.

---

# 81. Multi-Time Resolve Test

Compile once.

Resolve at:

```text
0
fractional early time
transition start
inside transition
transition end
final endpoint
```

Verify compiled artifact remains reusable and unchanged.

---

# 82. Minimal One-Scene Integration Fixture

Create/use a minimal valid template with at least:

- one visual layer
- no transition
- no audio required

Compile and resolve:

- start
- middle
- final endpoint

Validate full Scene Graph schema.

---

# 83. Multi-Scene Transition Integration Fixture

Use at least two scenes with transition.

Verify public graph:

- activeScenes count/order
- local times
- transition null/object boundaries
- node arrays
- root time/total duration

---

# 84. Aspect Integration Fixture

Select an aspect variant that changes:

- canvas
- layer transform and/or visibility
- text layout override if practical

Resolve graph and verify final node reflects Task 3 selection before animation.

---

# 85. Duration Integration Fixture

Select duration variant.

Verify:

- root totalDurationMs
- active scene boundaries
- final endpoint

No keyframe rescaling.

---

# 86. Animation Integration Fixture

Use animated layer.

Verify public common node fields at representative local time:

```text
worldTransform
opacity
blur
```

Task 4/6 semantics preserved.

---

# 87. Group Integration Fixture

Use nested groups.

Verify public graph:

- no group node
- visual child once
- composed worldTransform
- propagated opacity
- propagated blur
- deterministic ordering

---

# 88. Visibility Integration Fixture

Use:

- hidden layer
- inactive activeRange layer
- hidden ancestor group
- visible active layer

Only allowed nodes appear.

---

# 89. Text Integration Fixture

Cover:

- resolved input/static text
- font resolution
- color
- typewriter
- cursor
- aspect text layout override
- explicit nullable fields

Validate exact public Text node.

---

# 90. Unicode Text Integration

Use a grapheme-sensitive string.

Verify public:

```text
visibleText
```

never exposes broken grapheme fragments.

---

# 91. Image Integration Fixture

Verify exact:

```text
source
fit
borderRadius
mask
```

and common spatial fields.

---

# 92. Video Integration Fixture

Verify:

```text
source
fit
requestedPlaybackMs
loop
muted
```

At least test:

- no activeRange
- activeRange with nonzero start
- nonzero startOffsetMs
- fractional sceneLocalTimeMs
- loop true without modulo

---

# 93. Shape Integration Fixture

Verify resolved:

- shape
- fill
- stroke/null
- strokeWidth/null
- cornerRadius/null

with canonical color resolution.

---

# 94. Device Integration Fixture

Verify:

- resolved device ref
- resolved screen source
- screen fit
- no raw markup/path

---

# 95. Card Integration Fixture

Verify exact nullable/style fields.

No child content.

---

# 96. Effect Integration Fixture

Cover all canonical effect types across tests/fixtures where practical.

Verify:

- resolved effect colors
- persisted grain seed
- common blur remains separate from glow blur

---

# 97. Audio Integration Fixture

Resolve graph at times covering:

- inactive audio
- active audio
- fade
- final endpoint

Root:

```text
audio
```

must equal Task 8 semantics.

Canonical field:

```text
source
```

---

# 98. Final Endpoint Integration

At:

```text
timeMs == totalDurationMs
```

verify:

- last scene active
- local time = scene duration
- transition null
- open-ended audio inactive
- layer state resolves deterministically at final local time

---

# 99. Error Integration — Invalid Time

Public resolve with invalid time:

```text
invalid_time
path = ["timeMs"]
```

No graph returned.

---

# 100. Error Integration — Unsupported Segmenter

Where practical, use typewriter fixture with unavailable `Intl.Segmenter`.

Public resolve returns:

```text
unsupported_grapheme_segmenter
```

not invariant error.

Restore test environment safely.

---

# 101. Error Integration — Runtime Context

Public compile must surface exact Task 2 errors.

At least representative:

- unknown input
- wrong type
- invalid theme
- invalid font selection

Paths remain segment arrays.

---

# 102. Error Integration — Selection

Public compile unknown aspect/duration errors remain exact Task 3 codes.

No fallback.

---

# 103. Invariant Integration

Where practical create a narrowly corrupted internal compiled artifact or bypass typed assumptions.

Impossible assembly mismatch:

```text
engine_invariant_violation
```

No partial graph.

Do not expose internal stack/private objects.

---

# 104. Final Graph Strict Validation Test

Every integration fixture output MUST successfully validate with the existing strict Task 1:

```text
ResolvedSceneGraphV1
```

schema.

This is REQUIRED.

---

# 105. No Root Layers Regression

Assert final root has no:

```text
layers
```

All visual nodes are under:

```text
activeScenes[].layers
```

---

# 106. No Group Node Regression

Across integrated graph fixtures:

```text
type = "group"
```

never appears.

---

# 107. No Unresolved Binding Regression

Serialized final graph must not contain canonical unresolved binding discriminator/property names.

Use targeted assertions rather than fragile whole-string heuristics if possible.

---

# 108. No Debug Metadata Regression

Final graph strict parse rejects/does not include debug/editor/raw source fields.

---

# 109. Stable Node Ordering

Resolve same compiled scene repeatedly.

Public `layers` order identical and matches Task 6.

---

# 110. Stable Active Scene Ordering

Transition graph uses:

```text
[from,to]
```

exact order.

---

# 111. Stable Audio Ordering

Root audio preserves original audio track relative order after filtering.

---

# 112. JSON Round Trip

For representative complex graph:

```text
graph
→ JSON.stringify
→ JSON.parse
→ ResolvedSceneGraph schema parse
```

deep-equivalent canonical data.

---

# 113. No Mutation — Compile

Freeze/copy template/runtime input.

Compile.

Inputs unchanged.

---

# 114. No Mutation — Resolve

Freeze/copy compiled artifact where practical.

Resolve multiple times.

Compiled stable state not mutated.

If internal caches are intentionally lazily memoized, preflight/canonical docs must explicitly permit mutable opaque compiled state; otherwise avoid it.

Preferred deterministic compiled snapshot has no externally observable mutation.

---

# 115. Deterministic Compile

Same template/runtime input:

canonical compiled semantic state should be equivalent.

Do not require object identity.

No random/current-time fields.

---

# 116. Deterministic Resolve

Same compiled artifact + same time:

deep-equal graph.

---

# 117. Compile/Resolve Performance Boundary

Do not prematurely optimize with complex caches.

But ensure obvious repeated static work is not redone every resolve:

- runtime context validation should be compile-time
- aspect/duration static compilation compile-time
- reusable indexes compile-time where appropriate

Per-time work remains resolve-time.

---

# 118. No O(N²) Accidental Rebinding Per Frame

Within canonical limits, avoid repeatedly searching all inputs/dependencies for every field if Task 2/compiled indexes already provide direct lookup.

Use deterministic compiled indexes where existing architecture supports them.

Do not add global cache.

---

# 119. No Async API

Phase 2 Template Engine is pure data computation.

Do NOT make compile/resolve async merely in anticipation of future IO.

No Promise unless canonical docs explicitly require it.

---

# 120. No IO

No filesystem/network/database/storage/media probing.

All referenced resources remain managed identities.

---

# 121. Task 1 Regression

All Scene Graph/error contract tests remain green.

---

# 122. Task 2 Regression

All runtime/theme/font/binding tests remain green.

---

# 123. Task 3 Regression

All aspect/duration/static timeline tests remain green.

---

# 124. Task 4 Regression

All easing/animation tests remain green.

---

# 125. Task 5 Regression

All visibility/typewriter tests remain green.

---

# 126. Task 6 Regression

All transform/group/flattening tests remain green.

---

# 127. Task 7 Regression

All per-time timeline tests remain green.

---

# 128. Task 8 Regression

All audio-state tests remain green.

---

# 129. Template Schema Regression

All Phase 1 Template Schema tests remain green.

Do not modify Template Schema implementation unless preflight uncovers a real canonical contradiction.

If found:

```text
STOP before coding.
```

---

# 130. Package Boundary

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
Chromium
DOM/Canvas libraries
```

Expected dependency changes:

```text
none
```

---

# 131. Public Package Boundary Test

Update/add regression coverage verifying the package root exposes intended canonical public API and does NOT expose internal helpers.

At minimum verify public availability of:

```text
compileTemplateV1
resolveSceneGraphAtTime
SCENE_GRAPH_VERSION
public contracts/types/schemas already intended
```

and no accidental root export of internal Task 2–8 evaluators unless already canonical.

---

# 132. Quality Gates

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

# 133. Dependency Audit

Report dependency changes.

Expected:

```text
none
```

Do not add convenience libraries.

---

# 134. CURRENT_STATE Update

After Task 9 passes all gates, update:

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
Task 7 — Complete
Task 8 — Complete
Task 9 — Complete
Next: Task 10 — Determinism, Performance & Security Hardening
```

Use exact canonical Task 10 title from current plan.

Record:

- public compile API
- public resolve API
- CompiledTemplateV1
- full type-specific node assembly
- video requestedPlaybackMs
- Task 2–8 orchestration/reuse
- strict Scene Graph validation
- integration fixtures
- test/gate counts

Do not mark Phase 2 complete.

---

# 135. docs/index.md

No status change expected.

Do not modify unless a real index error exists.

---

# 136. Canonical Documentation Drift

Do NOT modify:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to make implementation easier.

If preflight finds a contradiction:

```text
STOP and report.
```

---

# 137. Completion Gate

Task 9 is complete only if:

```text
[ ] preflight passes
[ ] canonical compileTemplateV1 public API implemented
[ ] canonical resolveSceneGraphAtTime public API implemented
[ ] no competing public engine API added
[ ] CompiledTemplateV1 finalized
[ ] compile contains no timeMs
[ ] resolve accepts compiled + timeMs only
[ ] Task 2 runtime validation/resolution reused
[ ] Task 3 static compilation reused
[ ] Task 4 animation/easing reused
[ ] Task 5 visibility/typewriter reused
[ ] Task 6 flattening/group propagation reused
[ ] Task 7 time/transition resolution reused
[ ] Task 8 audio resolution reused
[ ] no duplicated Task 2–8 algorithms
[ ] root SCENE_GRAPH_VERSION = "1.0"
[ ] root canvas from Task 3
[ ] root totalDurationMs from Task 3
[ ] root timeMs from Task 7
[ ] active scene ordering preserved
[ ] transition state preserved
[ ] audio state preserved
[ ] exact seven public node variants assembled
[ ] no group node
[ ] no root layers
[ ] text node fully assembled
[ ] typewriter public fields correct
[ ] font fallback reused
[ ] image node fully assembled
[ ] video node fully assembled
[ ] video uses startOffsetMs
[ ] video requestedPlaybackMs formula exact
[ ] video uses sceneLocalTimeMs
[ ] video no modulo
[ ] shape node fully assembled
[ ] device node fully assembled
[ ] card node fully assembled
[ ] effect node fully assembled
[ ] common blur separate from glow effect blur
[ ] explicit-null policy preserved
[ ] no unresolved bindings/theme tokens/keyframes/group graph in output
[ ] no debug/editor metadata
[ ] final graph passes strict Task 1 schema
[ ] compile errors preserve canonical codes/paths/order
[ ] resolve errors preserve canonical codes/paths
[ ] invalid_time reused from Task 7
[ ] unsupported grapheme error preserved
[ ] final endpoint integrated correctly
[ ] open-ended audio inactive at final endpoint
[ ] compile artifact reusable across multiple times
[ ] no caller input mutation
[ ] deterministic compile/resolve
[ ] graph JSON round-trip succeeds
[ ] no IO
[ ] no renderer
[ ] no database/storage/queue integration
[ ] no new dependencies
[ ] Task 1–8 regressions pass
[ ] Template Schema regressions pass
[ ] package public-boundary tests pass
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

Confirm integrated API / node-assembly canonical preflight passed.

If it failed, stop there and report the exact contradiction.

## Public API

Report exact signatures/behavior for:

```text
compileTemplateV1
resolveSceneGraphAtTime
CompiledTemplateV1
```

## Compile Pipeline

Report which Task 2/3 primitives are reused and what is stored in compiled state.

## Resolve Pipeline

Report Task 7 → active scenes, Task 6 → flattened spatial state, Task 5/typewriter, type-specific assembly, Task 8/audio, and final graph validation.

## Scene Graph Root

Report exact root fields.

Confirm:

```text
sceneGraphVersion = "1.0"
```

and no root `layers`.

## Resolved Nodes

List all seven assembled variants and summarize their resolved fields.

Explicitly confirm:

```text
Group is never a public resolved node.
```

## Video Playback

Report exact:

```text
requestedPlaybackMs =
startOffsetMs +
max(0, sceneLocalTimeMs - (activeRange.startMs ?? 0))
```

Confirm fractional support and no modulo.

## Error Propagation

Report preservation of Task 2/3/5/7/invariant errors and segment-array paths.

## Determinism / Reuse

Report:

- compile once / resolve many times
- no mutation
- same input same output
- no hidden clock/randomness

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- integration fixture coverage
- prior Task 1–8 regressions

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

- actual renderer
- DOM/Canvas/WebGL/SVG drawing
- Chromium
- FFmpeg
- media probing
- database/storage/queue integration
- billing/credits
- Task 10 hardening work beyond what is minimally required for Task 9 correctness

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 9 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 9 complete. Task 10 may begin.**

or:

**Phase 2 Task 9 incomplete. Do not begin Task 10.**

Do not begin Task 10 automatically.
