# PHASE_2_SCENE_ENGINE.md
# Phase 2 — Scene Engine Documentation & Implementation Plan

## 1. Purpose

Phase 2 implements the renderer-neutral Template Engine and Resolved Scene Graph.

Canonical architecture document:

```text
docs/architecture/SCENE_ENGINE.md
```

Phase 2 begins only after:

```text
Phase 1 — Template Schema V1
```

is complete.

---

# 2. Phase 2 Scope

Implement:

```text
TemplateV1
+ runtime project values
+ selected aspect/duration
+ logical time
        ↓
Template Engine
        ↓
ResolvedSceneGraphV1
```

Phase 2 does NOT implement the Scene Renderer.

---

# 3. Explicit Non-Goals

Do NOT implement:

- DOM rendering
- Canvas rendering
- WebGL
- Headless Chromium
- FFmpeg
- image/video export
- live preview UI
- render queue jobs
- media decoding/transcoding
- project persistence
- auth
- billing
- Store Validator
- Template Studio

---

# 4. Required Documents Before Implementation

Must be available and reviewed:

```text
AGENTS.md
ARCHITECTURE.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Do not begin implementation if `SCENE_ENGINE.md` still has unresolved Blocker/High ambiguity.

---

# 5. Canonical Package

Primary implementation:

```text
packages/template-engine
```

Allowed canonical dependency:

```text
@app-promo/template-schema
```

Must not depend on:

```text
scene-renderer
React
Next.js
Fastify
database
storage
queue
billing
FFmpeg
```

---

# 6. Task Sequence

Canonical 11 tasks:

```text
Task 1 — Package & Scene Graph Contract Foundation
Task 2 — Runtime Input, Theme & Font Resolution
Task 3 — Aspect/Duration Selection & Static Timeline Compilation
Task 4 — Easing & Animation Sampling
Task 5 — Typewriter, Visibility & Active-Range Resolution
Task 6 — Group Transform Composition & Z-Order Flattening
Task 7 — Transition & Per-Time Timeline Resolution
Task 8 — Audio Logical State Resolution
Task 9 — Integrated Compile/Resolve API & Canonical Fixtures
Task 10 — Determinism, Performance & Security Boundary Hardening
Task 11 — Final Scene Engine Audit & Phase 2 Closure
```

Do not automatically combine tasks.

---

# 7. Task 1 — Package & Scene Graph Contract Foundation

Implement only:

- activate `packages/template-engine`
- dependency on `template-schema`
- `SCENE_GRAPH_VERSION = "1.1"` after the verified pre-Phase-3 renderer-readiness amendment
- exact finite `{a,b,c,d,tx,ty}` `Matrix2DV1` JSON contract
- exact `ResolvedSceneGraphV1` and `ResolvedActiveSceneV1` contracts
- strict seven-variant `ResolvedVisualNodeV1` union with no resolved group node
- Scene Graph 1.1 required nullable Device `screenPlayback` with image/null, video/resolved-state,
  and audio-invalid compatibility
- exact `ResolvedVisualNodeTypeV1` and `DeclaredThemeTokenNameV1` engine-owned aliases
- common finite positive `width` and `height` fields on every renderable node
- exact local rectangle `[0,width] × [0,height]` plus `worldTransform` renderer contract
- common always-present finite `blur` field
- explicit-null policy for nullable resolved-node fields
- exact renderer-neutral transition and audio contracts
- resolved node identity
- resolved canvas
- exact stable error-code union and shared compile/resolve result types
- required `TemplateEngineError.path: Array<string | number> | null`
- no actual animation/timeline resolution yet

Task 1 contract tests verify positive finite dimensions, dimensions resolved from the effective
base/aspect transform state, and renderer-visible bounds that require no TemplateV1 lookup.
Error-contract tests verify a string-segment array path, numeric array indexes, `null`, rejection of
a missing path, and rejection of a string-form path.

Do not implement renderer.

---

# 8. Task 2 — Runtime Input, Theme & Font Resolution

Implement:

- exact `TemplateRuntimeContextV1` and font-free discriminated `RuntimeInputValueV1` union
- `fontSelections` as the sole FontInput runtime selection source
- engine-owned `EngineIdentifierV1` and `EngineExactSemVerV1` validated aliases
- exact managed media and catalog/project-custom font reference contracts
- exact TextLayer font chain: runtime `fontSelections` → FontInput default dependency → required
  TextLayer `fontDependencyId`
- required FontInput semantics that preserve the stable TextLayer fallback and do not fail merely
  because an unreferenced required FontInput has no runtime selection
- required/default resolution for non-font inputs
- text/color/media/font runtime validation
- declared-token-only theme overrides
- FontInput runtime selection boundary
- managed media ref resolution
- rejection of unknown runtime keys and wrong input-family values
- application-owned Brand Kit conversion boundary

No project database/storage lookup.

---

# 9. Task 3 — Aspect / Duration / Static Timeline Compilation

Implement:

- selected aspect validation
- selected duration validation
- effective canvas
- effective scene durations
- scene global starts
- scene global ends
- static transition windows
- total duration
- compiled indexes
- compile-time inputs are exactly `TemplateV1` plus `TemplateRuntimeContextV1`; the public
  `compileTemplateV1()` API remains deferred to Task 9
- mandatory recompilation for template/runtime selection changes

Task 3 depends only on `TemplateV1` and the compile-time selections in
`TemplateRuntimeContextV1`. It does not accept `timeMs`, emit `invalid_time`, resolve active scenes,
derive scene-local time, or evaluate transition progress. It compiles only the static boundaries
later per-time resolution consumes.

Task 3 acceptance criteria include:

```text
[ ] no timeMs parameter introduced
[ ] no invalid_time produced by Task 3
[ ] no active scene set calculated
[ ] no sceneLocalTimeMs calculated
[ ] no transition progress calculated
[ ] static scene boundaries compiled
[ ] static transition windows compiled
[ ] totalDurationMs compiled
```

---

# 10. Task 4 — Easing & Animation Sampling

Implement exact deterministic formulas for:

```text
linear
easeIn
easeOut
easeInOut
```

Implement:

- animation/easing evaluation from an already-supplied scene-local logical time
- segment selection
- destination-keyframe easing ownership
- before-first behavior
- one-keyframe behavior
- after-last hold
- all seven numeric properties
- blur base 0
- fractional evaluation-time interpolation without time rounding
- common visual-node local blur sampling
- GroupLayer local blur sampling for later ancestor propagation in Task 6
- canonical local-transform sampling before parent composition

Task 4 does not convert global `timeMs` to scene-local time. No rendering.

---

# 11. Task 5 — Typewriter / Visibility / Active Range

Implement:

- typewriter, visibility, and active-range primitives from an already-supplied scene-local time
- active-range visibility
- `visible`
- omission of all inactive/invisible render nodes
- `Intl.Segmenter("und", { granularity: "grapheme" })` requirement and unsupported-runtime error
- character count
- exact before-start and continuing post-reveal cursor behavior
- scene-local `localTimeMs` for every reveal/count/cursor comparison
- regression coverage proving a supplied local time is used for typewriter evaluation
- resolved text state

Task 5 does not derive local time from global `timeMs`. Do not measure glyphs.

---

# 12. Task 6 — Group Transform & Z-Order

Implement:

- the already-canonical anchor-position and column-vector 3×3 matrix convention
- exact local matrix and clockwise screen-coordinate rotation
- ancestor-to-descendant nested group transform composition
- group visibility/active-range propagation, opacity multiplication, and additive ancestor blur
- child plus nested ancestor blur addition followed by one `[0,500]` clamp
- no cycle assumption from TemplateV1
- one-emission flattening in original scene-record space
- deterministic child `zIndex` plus original-array-index ordering
- zIndex + scene array tiebreaker
- no resolved group node, group paint primitive, or stacking context

Task 6 implements the decisions already fixed in `SCENE_ENGINE.md`; it does not redesign them.

---

# 13. Task 7 — Transition & Per-Time Timeline Resolution

Implement:

- reusable finite/range `timeMs` validation for per-time resolution
- acceptance of fractional milliseconds without rounding
- rejection of NaN, positive/negative infinity, negative time, and time beyond total duration with
  structured `invalid_time`
- active scene-set resolution
- exact `sceneLocalTimeMs = timeMs - activeScene.globalStartMs` derivation for every active scene
- half-open scene and overlap intervals
- exact transition start/end boundaries
- transition active/inactive state
- canonical from/to active-scene ordering
- raw and eased progress
- exact `ResolvedTransitionV1 | null` state
- final-template-endpoint behavior: last scene only, local time equal to its resolved duration, and
  `transition = null`

Task 7 reuses Task 4's canonical easing primitive and does not duplicate easing formulas. Renderer
receives resolved state later through integrated resolution.

Task 7 acceptance criteria include:

```text
[ ] finite fractional timeMs accepted
[ ] NaN/Infinity rejected
[ ] negative time rejected
[ ] time > totalDurationMs rejected
[ ] invalid_time uses structured engine error
[ ] active scenes resolved
[ ] sceneLocalTimeMs derived without rounding
[ ] half-open transition window applied
[ ] raw transition progress calculated
[ ] eased transition progress calculated
[ ] final endpoint resolves last scene only
```

---

# 14. Task 8 — Audio Logical State

Implement:

- half-open active/inactive audio interval
- exact requested source playback position
- audio `sourceOffsetMs`
- volume
- exact linear fade-in/fade-out and overlap formulas
- resolved gain
- loop flag without source-duration modulo
- duration-variant behavior

No actual audio playback/mixing.

Integrated media timing tests MUST prove video `startOffsetMs`, audio `sourceOffsetMs`, distinct
field-name handling, and fractional `requestedPlaybackMs` from fractional local/evaluation time.

---

# 15. Task 9 — Integrated API

Expose only:

```text
compileTemplateV1({ template, runtimeContext })
resolveSceneGraphAtTime({ compiled, timeMs })
```

using the shared `TemplateEngineResult<T>` contract. No competing `createTemplateEngine()` API is
part of V1.

The public API has no raw Project/User Inputs, raw Brand Kit, FPS, frame-index, or runtime-seed
argument. A future renderer/export layer converts frame/FPS to `timeMs` outside Template Engine.

`resolveSceneGraphAtTime()` orchestrates and reuses Task 7's per-time timeline resolution. Task 9
does not reimplement time validation, active-scene selection, scene-local-time conversion, or
transition-progress math.

Task 9 acceptance criteria include:

```text
[ ] public resolveSceneGraphAtTime reuses Task 7 time/timeline resolution
[ ] Task 9 does not duplicate time validation
[ ] Task 9 does not duplicate active-scene math
[ ] Task 9 does not duplicate transition-progress math
```

Create integration fixtures from Phase 1 templates.

Test all major features together.

---

# 16. Task 10 — Hardening

Test:

- deterministic repeated resolution
- no input mutation
- nested groups
- many layers
- many keyframes
- transitions
- variants
- Unicode typewriter
- runtime invalid values
- renderer-neutral output
- package dependency boundary
- every visual node has finite positive `width` and `height`
- renderer bounds require no TemplateV1 lookup
- no public `group`, `locked`, debug/editor metadata, or unresolved data
- no FPS, frame-index, or runtime-seed public Template Engine input
- video `startOffsetMs` and audio `sourceOffsetMs` are not interchanged
- fractional local time yields fractional requested media playback time
- typewriter uses scene-local rather than template-global time

No visual image snapshots.

Scene Graph data snapshots are allowed.

Group blur coverage MUST include:

- no group blur
- group blur only
- child blur only
- nested group blur addition
- group plus child blur addition
- final clamp to `500`
- no resolved group node

---

# 17. Task 11 — Final Audit

Audit against:

```text
docs/architecture/SCENE_ENGINE.md
```

No Blocker/High issue may remain.

If complete:

```text
Current Phase:
Phase 2 — Complete
```

Next work becomes Scene Renderer documentation preparation.

Do not begin renderer automatically.

---

# 17A. Task Order Contract

The 11-task order is mandatory. Foundational transform/group semantics are already normative in
`SCENE_ENGINE.md` before Task 1 begins. Task 6 implements those semantics; it does not postpone or
reopen their design. Scene Graph and error contracts precede engine output, runtime validation
precedes integrated compilation, timeline compilation precedes transition/audio evaluation, and
hardening precedes final closure.

---

# 18. Runtime Input Boundary

Phase 2 validates runtime project values but does not persist them.

Application/project storage remains later work.

No database tables.

---

# 19. Scene Graph Boundary

Scene Graph contains resolved values only.

Renderer must not receive unresolved:

```text
ValueSource
theme token
inputId binding
animation keyframes
duration variant selection
```

Public `ResolvedSceneGraphV1` and its node variants contain exactly their documented fields. They
contain no debug/editor metadata, `locked`, raw Template Schema data, group graph, arbitrary
extension object, or unresolved value. Internal diagnostics are not renderer input and are not a
public Phase 2 API contract.

---

# 20. Timing

Persisted schema remains millisecond-based.

Persisted markers and compiled scene/transition boundaries use integer milliseconds. Template
Engine accepts finite integer or fractional template-global `timeMs`; derived scene-local and
playback values may be fractional and are not rounded. Each active scene uses exactly
`sceneLocalTimeMs = timeMs - activeScene.globalStartMs`.

Do not make frames canonical persisted timing and do not expose a public frame API in Phase 2.

---

# 21. Determinism

Same inputs must produce equivalent outputs.

Forbidden:

- `Math.random()`
- wall clock
- implicit mutable global state
- frame-to-frame accumulated timing

---

# 22. Testing

Every task runs:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

plus package-specific tests.

Do not skip repository regressions.

---

# 22A. Canonical Acceptance Additions

Phase 2 acceptance explicitly requires:

```text
[ ] x/y anchor semantics fixed
[ ] every resolved visual node has finite positive width/height
[ ] local rectangle semantics are documented
[ ] Matrix2DV1 does not hide or replace local bounds
[ ] renderer can determine visual bounds without re-reading TemplateV1
[ ] ARCHITECTURE Brand Kit ownership matches SCENE_ENGINE
[ ] RuntimeInputValueV1 excludes font
[ ] fontSelections is sole FontInput runtime source
[ ] font resolution order is runtime selection → FontInput default → TextLayer fallback
[ ] required FontInput does not eliminate stable TextLayer fallback
[ ] EngineIdentifierV1 documented
[ ] EngineExactSemVerV1 documented
[ ] DeclaredThemeTokenNameV1 is defined
[ ] ResolvedVisualNodeTypeV1 is defined
[ ] affine matrix convention fixed
[ ] Matrix2DV1 exact JSON shape defined
[ ] parent-child multiplication order fixed
[ ] group visibility/opacity propagation fixed
[ ] group blur propagation defined
[ ] nested group blur composition defined
[ ] group non-stacking-context rule fixed
[ ] flattening emits each visual layer once
[ ] runtime input unions exact
[ ] runtime media/font refs exact
[ ] unknown runtime keys rejected
[ ] Scene Graph root exact
[ ] strict seven-variant ResolvedVisualNodeV1 defined
[ ] renderer receives exactly seven visual node types
[ ] GroupLayer is flattened entirely by Template Engine
[ ] common resolved blur always present
[ ] nullable resolved-node field policy fixed
[ ] active scene interval semantics exact
[ ] finite-number timeMs domain defined
[ ] fractional milliseconds allowed
[ ] sceneLocalTimeMs formula defined
[ ] no public frame API in Phase 2
[ ] Template Engine public inputs are only TemplateV1 + TemplateRuntimeContextV1 + timeMs through compile/resolve flow
[ ] FPS/frame conversion is outside Phase 2 Template Engine
[ ] no runtime random seed input exists
[ ] VideoLayer uses startOffsetMs
[ ] AudioTrack uses sourceOffsetMs
[ ] typewriter reveal uses scene-local time
[ ] public Scene Graph contains no debug/editor metadata
[ ] transition window/progress exact
[ ] raw + eased progress included
[ ] Intl.Segmenter requirement exact
[ ] cursor behavior exact
[ ] audio active interval exact
[ ] audio fade formulas exact
[ ] loop remains unresolved without source duration
[ ] compile/recompile boundary exact
[ ] one public API family defined
[ ] structured engine error union defined
```

---

# 23. Documentation Update Rule

After each task update:

```text
docs/plans/CURRENT_STATE.md
```

Do not silently change `SCENE_ENGINE.md` canonical semantics.

If a real ambiguity appears:

- stop implementation
- fix/review docs first

---

# 24. Phase 2 Completion Report

Final Phase 2 report must include:

## Engine
- package
- public API
- Scene Graph version

## Resolution
- inputs
- theme
- fonts
- aspect/duration
- timing

## Animation
- easing
- sampling
- typewriter

## Scene Graph
- nodes
- groups
- z-order
- transitions
- audio state

## Determinism
- repeated resolution
- no mutation

## Dependencies
- package boundary

## Tests
- exact results

## Documentation
- final status

## Final Decision

Use exactly:

```text
PHASE 2 COMPLETE
```

or:

```text
PHASE 2 NOT COMPLETE
```

Do not begin Phase 3 automatically.

---

# 25. Final Principle

Phase 2 determines the meaning of a template at one logical time.

It must not know how pixels are finally drawn.
