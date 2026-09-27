# SCENE_ENGINE.md
# Scene Engine Architecture — Phase 2 Canonical Specification

## 1. Purpose

This document defines the canonical Scene Engine architecture boundary for the application.

The product pipeline is:

```text
Template Schema V1
        ↓
Template Engine
        ↓
Resolved Scene Graph
        ↓
Scene Renderer
        ↓
Preview / Export Rendering
```

Important terminology:

> "Scene Engine" is the architectural umbrella covering the Template Engine + Scene Renderer pipeline.

However, Phase 2 implementation is intentionally limited to:

```text
Template Engine
+
Resolved Scene Graph
```

The concrete Scene Renderer implementation belongs to the next phase.

This separation is mandatory.

---

# 2. Dependency Direction

Canonical package dependency direction:

```text
packages/template-schema
        ↓
packages/template-engine
        ↓
packages/scene-renderer
```

Rules:

- `template-engine` MAY depend on `template-schema`
- `scene-renderer` MAY depend on `template-engine` resolved Scene Graph types
- `template-schema` MUST NOT depend on `template-engine`
- `template-engine` MUST NOT depend on `scene-renderer`
- `scene-renderer` MUST NOT reimplement Template Schema semantics

No circular dependency is allowed.

---

# 3. Phase 2 Scope

Phase 2 implements:

- deterministic Template Engine
- renderer-neutral Resolved Scene Graph
- project/input binding resolution
- theme resolution
- font selection resolution
- aspect variant resolution
- duration variant resolution
- scene timing resolution
- transition timing resolution
- animation sampling/evaluation
- typewriter evaluation
- group transform composition
- deterministic z-order resolution
- resolved media references
- deterministic logical-time evaluation API
- engine validation boundaries
- fixtures/snapshots for Scene Graph output

Phase 2 does NOT implement:

- DOM renderer
- Canvas renderer
- WebGL
- Headless Chromium rendering
- FFmpeg
- PNG/JPG/WebP export
- MP4 export
- browser live preview UI
- render queue integration
- render jobs
- Store Validator
- media transcoding
- project persistence
- upload pipeline
- billing/credits

---

# 4. Template Engine Input

Template Engine receives only already validated canonical template data.

Primary template input:

```text
TemplateV1
```

Template Engine MUST NOT parse raw/untrusted Template Schema JSON itself.

Canonical flow:

```text
unknown input
→ parseTemplateV1()
→ TemplateV1
→ Template Engine
```

Do not bypass `parseTemplateV1()` in production application boundaries.

---

# 5. Project Runtime Input Model

Template Engine receives runtime project values through this exact public contract:

```text
TemplateRuntimeContextV1 {
  inputValues: Record<InputId, RuntimeInputValueV1>
  themeOverrides: Record<DeclaredThemeTokenNameV1, ColorHexV1>
  fontSelections: Record<InputId, RuntimeFontSelectionV1>
  aspectVariantId?: AspectVariantIdV1
  durationVariantId?: DurationVariantIdV1
}
```

The records are sparse JSON objects: an absent key means no runtime override. Logical evaluation
time is passed separately to `resolveSceneGraphAtTime`; it is not part of this compiled runtime
selection context. The context is application/project state and MUST NOT be persisted inside
Template Schema V1.

---

# 6. Template Runtime Context

Phase 2 owns these validated conceptual aliases:

```text
EngineIdentifierV1 = string
EngineExactSemVerV1 = string
DeclaredThemeTokenNameV1 = string

ResolvedVisualNodeTypeV1 =
  | "text"
  | "image"
  | "video"
  | "shape"
  | "device"
  | "card"
  | "effect"
```

`EngineIdentifierV1` MUST satisfy the same identifier lexical constraints documented by Template
Schema V1. `EngineExactSemVerV1` MUST be exact SemVer 2.0.0; ranges, `latest`, partial versions,
and leading `v` are invalid. These are Template Engine-owned aliases, not Template Schema public
type exports and not new persisted Template Schema fields. Implementations may reuse public
Template Schema validators where available.

`DeclaredThemeTokenNameV1` is a Template Engine-owned validated string alias. It MUST satisfy the
Template Schema theme-token identifier rules and MUST be a key actually present in the active
`TemplateV1.themeTokens` map. A merely lexically valid but undeclared name is invalid.

`ResolvedVisualNodeTypeV1` is the exact closed renderer-visible type union above. It contains no
`group`, `audio`, future, or custom member. Neither alias is a required Template Schema public
export.

`RuntimeInputValueV1` is this exact JSON-safe discriminated union:

```text
RuntimeInputValueV1 =
  | { type: "text"; value: string }
  | { type: "image"; media: RuntimeMediaRefV1 & { mediaType: "image" } }
  | { type: "video"; media: RuntimeMediaRefV1 & { mediaType: "video" } }
  | { type: "audio"; media: RuntimeMediaRefV1 & { mediaType: "audio" } }
  | { type: "color"; value: ColorHexV1 }
```

`RuntimeMediaRefV1` is exactly:

```text
{
  mediaId: EngineIdentifierV1
  mediaType: "image" | "video" | "audio"
}
```

It contains no URL, file/storage path, MIME field, bytes, or executable value. Runtime media byte,
dimension, duration, codec, ownership, and authorization checks happen before engine invocation.

`RuntimeFontSelectionV1` is exactly:

```text
| {
    source: "catalog"
    fontId: EngineIdentifierV1
    version: EngineExactSemVerV1
  }
| {
    source: "projectCustom"
    fontId: EngineIdentifierV1
    assetId: EngineIdentifierV1
  }
```

`RuntimeInputValueV1` has no font member. FontInput overrides are supplied only through
`fontSelections`. If `inputValues` contains a declared FontInput ID, compilation returns
`invalid_runtime_input_type`.

Runtime context must be:

- JSON-compatible where practical
- deterministic
- free from executable user code
- free from direct filesystem/browser dependencies

---

# 7. Project Input Values

Template Engine resolves Template Schema input definitions against supplied project values.

Supported V1 input families:

```text
text
image
video
audio
color
font
```

For non-font input families, engine behavior is:

```text
project value present and valid
→ use project value

project value absent
→ use template default if canonical input defines one

required value absent with no valid fallback
→ resolution error
```

Font inputs use the render-specific stable fallback chain in Section 10 because every TextLayer
already contains a mandatory `fontDependencyId`.

Only declared input IDs are allowed. Unknown keys are errors, and a runtime value whose
discriminant does not match its declared input type is an error. An explicitly supplied empty text
value is present rather than absent; it is validated against text constraints and is invalid for a
required text input. For an optional unresolved input, absence is valid until a layer binding
requires that value, at which point compilation fails. The engine never invents empty text or
media values.

---

# 8. Input Value Validation Boundary

Template Schema validates input definitions.

Phase 2 Template Engine validates runtime project values against those input definitions.

The engine validates:

- text max length
- text minimum length and line-count constraints where applicable
- color value
- media-reference type
- font selection structure

File-byte validation remains outside the Template Engine.

Text length uses the same JavaScript string-length semantics as the canonical Template Schema
constraint. For `maxLines`, CRLF is one separator and lone CR or LF is one separator; line count is
the number of resulting segments, so a supplied empty string has one line. Required text rejects an
empty string even when `minLength` is zero. Optional text accepts it only when its declared
constraints do.

Do not open image/video/audio/font files in Phase 2.

---

# 9. Runtime Media References

Runtime project media is represented through managed media references.

Runtime project media uses the exact `RuntimeMediaRefV1` contract in Section 6. The media type must
match both the runtime value discriminant and the declared Template Schema input family.

After binding resolution, visual/audio nodes use this exact renderer-neutral union:

```text
ResolvedMediaSourceV1 =
  | {
      source: "runtimeMedia"
      media: RuntimeMediaRefV1
    }
  | {
      source: "templateAsset"
      dependencyId: EngineIdentifierV1
      resourceId: EngineIdentifierV1
      version: EngineExactSemVerV1
      mediaType: "image" | "video" | "audio"
    }
```

Template asset identities come directly from the already-validated exact-version dependency. This
conversion performs no catalog, network, storage, or ownership lookup.

Template Engine resolves which reference a layer should use.

It does NOT:

- download media
- decode media
- transcode media
- probe codec
- read binary file bytes

Scene Renderer / media pipeline handles actual resource loading later.

---

# 10. Runtime Font Selection

FontInput runtime values use the exact `RuntimeFontSelectionV1` union in Section 6. The Template
Engine receives an already-authorized renderer-neutral identity. `fontSelections` may contain only
declared FontInput IDs; unknown and non-font IDs are errors.

Exact errors are:

- unknown input ID in `fontSelections` → `unknown_font_selection`
- declared non-font input ID in `fontSelections` → `invalid_font_selection`
- malformed selection → `invalid_font_selection`

No entry is silently ignored.

Resolved text nodes use:

```text
ResolvedFontRefV1 =
  | {
      source: "templateDependency"
      dependencyId: EngineIdentifierV1
      resourceId: EngineIdentifierV1
      version: EngineExactSemVerV1
    }
  | RuntimeFontSelectionV1
```

For every TextLayer, font resolution order is exactly:

1. If `fontInputId` exists and `fontSelections` contains a valid selection for that FontInput, use
   the runtime selection.
2. Otherwise, if `fontInputId` exists and that FontInput has `defaultValue`, resolve and use its
   declared template font dependency.
3. Otherwise, use the TextLayer's required `fontDependencyId`.
4. If the final `fontDependencyId` cannot resolve to its already-validated declared font
   dependency, return `engine_invariant_violation`; canonical TemplateV1 validation should already
   have prevented this state.

`fontDependencyId` is always the stable final rendering fallback, including when `fontInputId`
exists. `FontInputV1.required` does not remove that fallback. Missing `fontSelections` alone never
causes `missing_required_runtime_input` for a referenced FontInput when the chain resolves. A
required FontInput that no TextLayer references does not independently fail compilation; external
project/editor completeness validation may enforce that UI policy. No font catalog lookup occurs
in the engine.

It does NOT:

- perform entitlement checks
- upload font files
- validate font licenses
- parse font binary
- authorize project ownership

Application layer must provide valid authorized references.

Template Engine resolves the reference into renderer-neutral Scene Graph font identity.

---

# 11. Theme Resolution

Template Engine receives canonical template theme tokens plus optional project theme overrides.

Core tokens:

```text
primary
secondary
accent
background
text
```

Custom theme tokens may also exist.

Resolution order:

```text
project override
→ template token value
```

`themeOverrides` is a sparse record of canonical `#RRGGBB` values. Only declared template tokens
may be overridden. A lexically invalid token name, a valid name not declared in the active
template, or an invalid color is an error. Omitted tokens use their template values.

Do not create arbitrary undeclared theme tokens at runtime.

---

# 12. ValueSource Resolution

Template Engine resolves Template Schema V1 explicit value sources.

Allowed persisted binding kinds:

```text
static
input
theme
```

Resolution behavior:

## static

Return canonical static value.

## input

Resolve project/default input value.

## theme

Resolve active theme token value.

No expression language.

No string interpolation engine.

No eval.

Brand Kit and project settings never enter the Template Engine directly. The application layer
converts their authorized values into `inputValues`, `themeOverrides`, and `fontSelections` before
compilation. The Template Engine owns deterministic resolution of that context, not Brand Kit
persistence, inheritance, entitlement, or authorization.

---

# 13. Aspect Variant Resolution

Active aspect variant may be:

```text
portrait
square
landscape
```

If no variant is selected:

```text
use base canvas + base layer properties
```

If selected and supported:

```text
use variant canvas
apply variant layer overrides
fallback to base value for fields not overridden
```

Do not mutate the canonical TemplateV1 object.

Resolution output is separate.

---

# 14. Aspect Override Application

Apply only canonical V1 override fields:

For any layer:

```text
transform
visible
```

For text layers additionally:

```text
fontSize
maxLines
minFontSize
```

No other runtime override is allowed from aspect variants.

Template Engine must not introduce undocumented aspect behavior.

---

# 15. Duration Variant Resolution

If no duration variant selected:

```text
use base scene durations
```

If selected:

```text
replace each scene duration with the complete variant map
```

No partial fallback.

No automatic scaling.

No keyframe shifting.

No transition scaling.

The selected TemplateV1 is already semantically valid for all declared variants.

Template Engine MUST fail safely if called with an unknown variant ID.

---

# 16. Effective Scene Timeline

For resolved scene durations and canonical transitions:

```text
scene[0].globalStartMs = 0
```

For later scenes:

```text
sceneN.globalStartMs =
  previousScene.globalStartMs
  + previousScene.resolvedDurationMs
  - transition(previous,current).durationMs
```

Total duration:

```text
sum(resolved scene durations)
-
sum(transition durations)
```

Persisted Template Schema timing markers and compiled scene/transition boundaries remain integer
milliseconds. Engine evaluation time, derived scene-local time, animation progress, playback
positions, and other sampled runtime values are finite numbers and may contain fractional
milliseconds.

---

# 17. Scene-Local vs Template-Global Time

Canonical distinction:

Scene-local:

```text
layer activeRange
animation keyframes
textReveal
```

Template-global:

```text
audioTracks
resolved scene starts
engine currentTimeMs
```

Media-source-local:

```text
video startOffsetMs
audio sourceOffsetMs
```

Template Engine must keep these coordinate systems explicit.

For every active scene, including both scenes during a transition, scene-local time is computed
independently and exactly as:

```text
sceneLocalTimeMs = timeMs - activeScene.globalStartMs
```

The engine must not round, floor, ceil, or quantize `timeMs` or `sceneLocalTimeMs` before active
range checks, animation sampling, typewriter evaluation, media playback calculation, transition
progress, or audio evaluation.

---

# 18. Engine Time Evaluation

Template Engine must support deterministic evaluation at:

```text
timeMs
```

where `timeMs` is a finite, non-negative template-global logical time expressed in milliseconds.
Fractional millisecond values are valid. `NaN`, positive or negative infinity, negative values, and
values greater than the compiled total duration are invalid.

It must be possible to resolve the same template/context at the same `timeMs` and receive semantically identical Scene Graph output.

No dependency on wall clock.

No `Date.now()`.

No randomness.

---

# 19. Frame Evaluation

Persisted Template Schema uses milliseconds, not frames.

The canonical Phase 2 primitive is:

```text
resolveSceneGraphAtTime({ compiled, timeMs })
```

A frame convenience API is not part of the Phase 2 public API. A future render/export layer may
convert `frameIndex` and FPS directly to a finite `timeMs` and call
`resolveSceneGraphAtTime({ compiled, timeMs })`; this conversion remains outside Template Engine.

Phase 2 must not make persisted timing frame-based.

---

# 20. Frame-Time Boundary

Phase 2 does not introduce frame evaluation or a public frame API. A future render/export layer
must derive each evaluation timestamp directly from `frameIndex` and FPS rather than accumulating
time frame-to-frame, then pass that finite value through the canonical time-based API.

Do not accumulate time incrementally frame-to-frame.

This avoids drift while keeping frame-rounding policy outside Template Engine. The canonical Phase
2 public API remains time-based only.

---

# 21. Resolved Scene Graph Purpose

The Resolved Scene Graph is:

> a renderer-neutral, fully resolved representation of the visual state needed to render one logical template time.

It must contain no unresolved:

```text
input bindings
theme bindings
aspect overrides
duration variant choices
animation tracks
```

The renderer receives resolved values.

---

# 22. Scene Graph Boundary

Scene Graph contains:

- resolved canvas
- active scenes
- transition state
- resolved layer values
- resolved transforms
- resolved opacity
- resolved text
- resolved colors
- resolved font references
- resolved media references
- resolved device refs
- resolved effect parameters
- resolved group transforms
- z-order
- resolved active audio state

Scene Graph MUST NOT contain:

- Template Schema `ValueSource`
- unresolved input IDs
- unresolved theme tokens
- animation keyframes as renderer responsibility
- unresolved group graph or GroupLayer node
- editor `locked` state
- arbitrary debug/editor metadata
- entitlement logic
- database IDs used only for persistence
- queue/job state

---

# 23. Scene Graph Versioning

Define an internal explicit version:

```text
SCENE_GRAPH_VERSION = "1.1"
```

This is NOT Template Schema version.

It is an internal engine-renderer contract.

The pre-Phase-3 renderer-readiness amendment makes V1.1 the only current emitted contract. No
dual-version runtime or implicit V1.0 compatibility adapter exists.

Scene Renderer must later declare which Scene Graph versions it supports.

---

# 24. Scene Graph Root

The root contract is exactly:

```text
ResolvedSceneGraphV1 {
  sceneGraphVersion: "1.1"
  templateId: EngineIdentifierV1
  templateVersion: EngineExactSemVerV1
  timeMs: number
  totalDurationMs: number
  canvas: ResolvedCanvasV1
  activeScenes: ResolvedActiveSceneV1[]
  transition: ResolvedTransitionV1 | null
  audio: ResolvedAudioTrackV1[]
}
```

There is no root-level `layers` array. Visual nodes live only under their originating active scene.
All public Scene Graph values are plain JSON-compatible data.
`ResolvedSceneGraphV1.timeMs` stores the exact validated finite input supplied to resolution; it is
never rounded or quantized.

An active scene is exactly:

```text
ResolvedActiveSceneV1 {
  sceneId: EngineIdentifierV1
  localTimeMs: number
  globalStartMs: number
  durationMs: number
  layers: ResolvedVisualNodeV1[]
}
```

Its `layers` array contains only active, visible, non-group visual nodes in final deterministic
draw order.

The public renderer-neutral matrix is exactly:

```text
Matrix2DV1 {
  a: number
  b: number
  c: number
  d: number
  tx: number
  ty: number
}
```

Every field is finite. With column vectors it serializes this matrix:

```text
| a  c  tx |
| b  d  ty |
| 0  0   1 |

x' = a*x + c*y + tx
y' = b*x + d*y + ty
```

`worldTransform` is always the plain JSON object `{a,b,c,d,tx,ty}`. DOMMatrix, CSS strings,
nested arrays, functions, and renderer-specific objects are forbidden.

Every visual node extends this exact base:

```text
ResolvedVisualNodeBaseV1 {
  sceneId: EngineIdentifierV1
  layerId: EngineIdentifierV1
  type: ResolvedVisualNodeTypeV1
  width: number
  height: number
  worldTransform: Matrix2DV1
  opacity: number
  blur: number
}
```

`width` and `height` are finite and greater than zero. They are the resolved layer-local dimensions
after the applicable aspect-variant transform override. Every renderable node carries both values.
Before `worldTransform` is applied, the node owns this renderer-neutral local rectangle:

```text
x ∈ [0, width]
y ∈ [0, height]
```

`width` and `height` are not encoded in `Matrix2DV1`. The matrix maps this local geometry into
scene/canvas world coordinates and already incorporates the resolved anchor translation. The
renderer uses the local rectangle plus `worldTransform`; it MUST NOT re-read TemplateV1 dimensions
or reconstruct anchor math to discover bounds.

For text, the rectangle is the logical text layout box in which the renderer performs glyph
measurement and overflow handling; Template Engine does not measure glyphs. For image, video, and
device nodes it is the destination box used for fit/crop/frame behavior. For shape, card, and
effect nodes it is the local visual bound before the world transform.

`opacity` is finite `[0,1]`; `blur` is finite `[0,500]` and is always present. When neither the
visual layer nor any ancestor group supplies sampled blur, `blur=0`.

The closed renderable union has exactly seven members:

```text
ResolvedVisualNodeV1 =
  | ResolvedTextNodeV1
  | ResolvedImageNodeV1
  | ResolvedVideoNodeV1
  | ResolvedShapeNodeV1
  | ResolvedDeviceNodeV1
  | ResolvedCardNodeV1
  | ResolvedEffectNodeV1
```

There is no resolved `group` node and no open-ended node type.

```text
ResolvedTextNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "text"
  fullText: string
  visibleText: string
  cursorVisible: boolean
  font: ResolvedFontRefV1
  fontSize: number
  fontWeight: 100|200|300|400|500|600|700|800|900
  lineHeight: number
  letterSpacing: number
  textAlign: "left"|"center"|"right"
  verticalAlign: "top"|"middle"|"bottom"
  color: ColorHexV1
  overflow: "shrink"|"clip"|"ellipsis"
  maxLines: number | null
  minFontSize: number | null
}

`ResolvedTextNodeV1.lineHeight` is a dimensionless multiplier. It is not a logical-pixel value.
The renderer computes `lineAdvancePx = fontSize * lineHeight`, where `fontSize` is in logical
canvas pixels. This semantic clarification does not add or change a text-node field.

ResolvedImageNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "image"
  source: ResolvedMediaSourceV1
  fit: "cover"|"contain"|"fill"
  borderRadius: number | null
  mask: ResolvedImageMaskV1 | null
}

ResolvedImageMaskV1 = "roundedRect" | "circle"

ResolvedVideoNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "video"
  source: ResolvedMediaSourceV1
  fit: "cover"|"contain"|"fill"
  requestedPlaybackMs: number
  loop: boolean
  muted: boolean
}

ResolvedShapeNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "shape"
  shape: "rectangle"|"ellipse"|"line"
  fill: ColorHexV1
  stroke: ColorHexV1 | null
  strokeWidth: number | null
  cornerRadius: number | null
}

ResolvedDeviceRefV1 {
  dependencyId: EngineIdentifierV1
  resourceId: EngineIdentifierV1
  version: EngineExactSemVerV1
}

ResolvedDeviceScreenPlaybackV1 {
  requestedPlaybackMs: number
  loop: boolean
  muted: boolean
}

ResolvedDeviceNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "device"
  device: ResolvedDeviceRefV1
  screenSource: ResolvedMediaSourceV1
  screenFit: "cover"|"contain"|"fill"
  screenPlayback: ResolvedDeviceScreenPlaybackV1 | null
}

ResolvedCardNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "card"
  background: ColorHexV1
  borderRadius: number
  borderColor: ColorHexV1 | null
  borderWidth: number | null
  shadowPreset: "none"|"sm"|"md"|"lg"|"glow"|null
}

ResolvedEffectNodeV1 extends ResolvedVisualNodeBaseV1 {
  type: "effect"
  effect: ResolvedEffectV1
}

ResolvedEffectV1 =
  | { type:"glow"; color:ColorHexV1; intensity:number; blur:number }
  | { type:"grain"; amount:number; seed:integer }
  | { type:"dotPattern"; color:ColorHexV1; spacing:number; radius:number; opacity:number }
  | { type:"gridPattern"; color:ColorHexV1; spacing:number; lineWidth:number; opacity:number }
```

Effect fields retain Template Schema bounds; all colors are resolved. Custom shaders are forbidden.
For optional public node fields, absence normalizes to explicit `null`: text `maxLines` and
`minFontSize`; image `borderRadius` and `mask`; shape `stroke`, `strokeWidth`, and `cornerRadius`;
card `borderColor`, `borderWidth`, and `shadowPreset`. These fields are never conditionally omitted.
Device `screenPlayback` is also always present: it is null for an image screen and a strict
playback object for a video screen.

No resolved node contains an unresolved binding, theme token, input ID, aspect override, animation
track, keyframe, or group relationship. The public node objects contain exactly the fields in the
closed contracts above; preview/debug metadata is not added to these public render nodes.

Public `ResolvedSceneGraphV1` and its nodes also contain no `debug`, `metadata`, `editorMetadata`,
`locked`, raw Template Schema data, or arbitrary extension field. Internal diagnostic structures
are not serialized into renderer input and are not a public Phase 2 API guarantee.

---

# 25. Canvas Resolution

Scene Graph has one active resolved logical canvas with exact shape:

```text
ResolvedCanvasV1 {
  width: integer
  height: integer
}
```

It comes from:

```text
selected aspect variant canvas
OR
base canvas
```

No output-pixel resolution is chosen here.

Export scaling belongs to renderer/export later.

---

# 26. Active Scene Model

During ordinary non-transition time:

```text
one active scene
```

During transition overlap:

```text
two adjacent active scenes
```

Scene Graph must represent transition overlap explicitly enough for renderer to render it without re-reading Template Schema timing semantics.

---

# 27. Transition State

The root `transition` field is `null` outside an active overlap. During an overlap it contains
exactly:

```text
ResolvedTransitionV1 {
  type: TransitionTypeV1
  fromSceneId: EngineIdentifierV1
  toSceneId: EngineIdentifierV1
  rawProgress: number
  easedProgress: number
}
```

Both progress fields are finite values in `[0,1]`. `rawProgress` exists for deterministic
diagnostics; renderers consume `easedProgress` and MUST NOT re-run easing. Template Engine computes
both values.

Scene Renderer must not recompute transition timing from raw scene durations.

---

# 28. Transition Progress

For transition overlap:

```text
progress =
elapsedInsideTransition / transitionDuration
```

Canonical raw progress:

```text
0 at transition start
1 at transition end
```

Clamp only due to safe numerical boundary handling, not as a repair of invalid schema.

Schema already guarantees valid duration.

---

# 29. Transition Easing

Canonical Template Schema stores transition easing.

Template Engine computes:

```text
raw progress
→ easing
→ resolved transition progress
```

The renderer receives both raw and eased progress through `ResolvedTransitionV1`; it does not
recompute transition timing or easing.

---

# 30. Animation Evaluation Responsibility

Template Engine owns animation evaluation.

Scene Renderer does NOT interpret:

```text
keyframes
easing enums
animation tracks
```

It receives resolved final property values.

---

# 31. Animation Sampling

For an active layer and animation property:

- find surrounding keyframes
- handle before-first / after-last deterministically
- interpolate using canonical rules
- apply easing deterministically
- return resolved value

Keyframe timestamps remain persisted integer milliseconds. Fractional scene-local evaluation time
is used directly for segment selection and interpolation; the engine does not round it first.

Sections 32–41 define the canonical interpolation rules implemented by Phase 2.

---

# 32. Numeric Interpolation

All V1 animatable properties are numeric:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

Canonical interpolation is linear numeric interpolation after easing progress is applied.

Canonical formula:

```text
resolved = start + (end - start) * easedProgress
```

No spline/spring interpolation in V1.

---

# 33. Before First Keyframe

Canonical behavior:

If evaluation time is before the first keyframe:

```text
use the layer base property value
```

until first keyframe time.

Do not snap to first keyframe early.

This keeps base state meaningful.

---

# 34. At Keyframe

When scene-local `localTimeMs` equals the keyframe's persisted `timeMs`:

```text
use exact keyframe value
```

No floating ambiguity.

---

# 35. Between Keyframes

Interpolate from previous keyframe value to next keyframe value.

Canonical V1 decision:

> The easing on the destination keyframe controls the interpolation segment leading into that keyframe.

Example:

```text
K0 @ 0ms
K1 @ 500ms easing=easeOut
```

segment `0→500` uses `K1.easing`.

The first keyframe easing value is persisted but has no preceding segment; it does not affect pre-first base state.

This decision must be documented and tested.

---

# 36. After Last Keyframe

After the last keyframe and while the layer remains active:

```text
hold the last keyframe value
```

No return-to-base.

---

# 37. One-Keyframe Track

A one-keyframe track is valid.

Behavior:

- before keyframe: base property value
- at/after keyframe: keyframe value

No interpolation segment exists.

---

# 38. Animation Property Base Values

Base value source:

```text
x            → resolved transform.x
y            → resolved transform.y
scaleX       → resolved transform.scaleX
scaleY       → resolved transform.scaleY
rotationDeg  → resolved transform.rotationDeg
opacity      → resolved layer opacity
blur         → 0
```

Canonical V1 layer has no static base blur field.

Therefore animation blur base is:

```text
0
```

This rule must be explicit.

---

# 39. Blur Semantics

Resolved Scene Graph blur uses canonical:

```text
BlurAmountV1 [0,500]
```

Renderer later maps this logical blur amount to implementation details.

No CSS-pixel assumption in Template Engine.

Every renderable node exposes one common resolved `blur` field. A visual layer's local blur is its
sampled blur animation value, or `0` when it has no applicable blur track. For a renderable visual
child, final blur is:

```text
finalBlur = clamp(
  childLocalResolvedBlur + sum(each ancestor GroupLayer local resolved blur),
  0,
  500
)
```

Each group local resolved blur is sampled from that group's own blur animation track, with the same
base value `0`. Nested group contributions are additive. Clamping occurs once after adding the
visual child's local value and all ancestor group values. A group-only blur therefore reaches every
renderable descendant even though no group node is emitted.

This common node blur is separate from `ResolvedEffectV1` glow's effect-specific `effect.blur`.
Neither value is substituted for or implicitly added to the other. Group blur is a numeric
propagation rule, not an isolated compositing, offscreen-surface, or stacking-context operation.

---

# 40. Easing Functions

Phase 2 Template Engine must implement deterministic math for:

```text
linear
easeIn
easeOut
easeInOut
```

Canonical V1 formulas:

```text
linear:
f(t) = t

easeIn:
f(t) = t²

easeOut:
f(t) = 1 - (1 - t)²

easeInOut:
if t < 0.5:
  2t²
else:
  1 - ((-2t + 2)² / 2)
```

where:

```text
t ∈ [0,1]
```

Use these exact formulas unless the implementation documentation is intentionally updated before code.

Do not use browser CSS easing behavior as hidden canonical semantics.

---

# 41. Floating-Point Determinism

JavaScript number arithmetic is acceptable for V1 resolved values.

Rules:

- no random
- no runtime random-seed input; deterministic effects use persisted values such as `grain.seed`
- no wall clock
- no accumulation across frames
- evaluate from canonical input/time independently

Tests MUST use tolerances for floating interpolation where exact binary equality is inappropriate.

Do not round resolved values unless a Scene Graph field explicitly requires integer output.

---

# 42. Active Range

A layer is active if resolved scene-local time satisfies the canonical active range.

If no activeRange:

```text
active during the entire scene
```

If activeRange exists:

```text
startMs <= localTimeMs <= endMs
```

Use canonical inclusive boundary behavior already validated in Phase 1.
`localTimeMs` may be fractional and is compared directly without rounding. Outer scene activity
continues to use the global half-open scene/transition windows and the final-endpoint rule.

An inactive layer is omitted from `ResolvedActiveSceneV1.layers`. No inactive render node is
emitted.

---

# 43. `visible`

If:

```text
visible=false
```

the layer is not visually renderable.

The layer is omitted from `ResolvedActiveSceneV1.layers`. The canonical Scene Graph includes only
render-active visible layers; it never emits explicit `visible:false` render nodes.

This keeps renderer simple.

---

# 44. Opacity Resolution

Final opacity is:

```text
animated opacity if opacity track applies
otherwise resolved base opacity
```

For a non-group visual layer, final opacity is its resolved local opacity multiplied by every
ancestor group's resolved opacity. Schema values are already in `[0,1]`, so this product requires
no clamp.

---

# 45. Group Semantics

Template Schema groups provide hierarchical transform/editor organization.

Template Engine owns group resolution.

Renderer does not traverse unresolved Template Schema group relationships. A GroupLayer is not a
visual node and has no paint primitive. It contributes transform, visibility, active-range state,
opacity, and its sampled local blur value to descendants. It does not create a stacking context.

---

# 46. Group Transform Composition

Every layer's untransformed local rectangle has `width` and `height` and a top-left local origin.
These dimensions first resolve the base transform plus any applicable aspect-variant override and
are then emitted on the visual node. They are not folded into or recoverable from the affine
matrix.
`anchorX` and `anchorY` are normalized fractions, producing:

```text
anchorPxX = width  * anchorX
anchorPxY = height * anchorY
```

`transform.x` and `transform.y` are the position of that anchor point in the current parent
coordinate space. They never mean top-left. An ungrouped layer's parent space is the resolved scene
canvas; a grouped layer's parent space is its direct parent group's local space.

V1 uses renderer-neutral homogeneous 3×3 affine matrices with column vectors:

```text
p' = M * p

T(tx,ty) = [ 1  0  tx ]
             [ 0  1  ty ]
             [ 0  0   1 ]

S(sx,sy) = [ sx  0   0 ]
            [ 0  sy   0 ]
            [ 0   0   1 ]

R(θ) = [ cosθ  -sinθ  0 ]
       [ sinθ   cosθ  0 ]
       [  0       0   1 ]
```

The screen-style coordinate system uses `+X` right and `+Y` down. With the matrix above, positive
`rotationDeg` produces clockwise visual rotation. `θ = rotationDeg * π / 180`.

The exact local matrix is:

```text
M_local =
  T(x, y)
  * R(rotationDeg)
  * S(scaleX, scaleY)
  * T(-anchorPxX, -anchorPxY)
```

There is no additional positive anchor translation. Animation first resolves the local transform:

```text
base local transform
→ aspect override
→ local animation sampling
→ resolved local transform
→ M_local construction
→ parent composition
```

For a top-level layer, `M_world(layer) = M_local(layer)`. For a child or nested group:

```text
M_world(child) = M_world(parentGroup) * M_local(child)
```

Composition is always ancestor to descendant; animation never targets already-world-space values.

---

# 47. Canonical Transform Order

The Section 46 matrix convention and multiplication order are the sole canonical V1 transform
semantics. Browser/CSS transform order is not an implicit authority. Task 6 implements these rules;
it does not choose or revise them during implementation.

---

# 48. Group z-order

Group membership never changes a visual child's paint-order key. GroupLayer `zIndex` has no visual
effect, creates no isolated stacking context, and never overrides child `zIndex`.

Flattening is exactly:

1. Build the already-validated group-parent map.
2. Iterate original `scene.layers[]` records in array order.
3. Skip GroupLayer records as renderable output.
4. For each non-group layer, resolve its ancestor chain, ancestor activity/visibility, world
   transform, multiplied opacity, and additive clamped blur; emit it at most once when
   render-active.
5. Sort emitted nodes first by the visual layer's own `zIndex`, then by that visual layer's
   original `scene.layers[]` index.

Group membership does not move a child to the group's array position. An invisible or inactive
ancestor group omits all descendants; no child overrides that state. Ancestor active/visible
checks precede transform composition, opacity multiplication, and node emission.

---

# 49. Card / Effect / Device Resolution

Template Engine resolves schema fields into renderer-neutral nodes.

It does not:

- draw a card
- rasterize effect
- resolve Device Library binary asset
- decode media

It resolves references/parameters.

For a Device node, `screenSource` is restricted to image or video media. Image screens emit
`screenPlayback:null`. Video screens emit:

```text
layerStartMs = deviceLayer.activeRange?.startMs ?? 0
requestedPlaybackMs = max(0, sceneLocalTimeMs - layerStartMs)
loop = false
muted = true
```

The requested position is finite, non-negative, preserves fractional milliseconds, and uses the
already-owned scene-local time. It is not percentage-scaled by duration variants and no modulo is
applied. At an inclusive active-range start it is zero. At the final scene endpoint it uses the
final scene-local time when the Device node remains active. An audio screen source or impossible
image/playback or video/playback mismatch is an engine invariant violation.

---

# 50. Text Resolution

The exact `ResolvedTextNodeV1` contract is defined in Section 24. Semantically it contains:

- final text string
- resolved font reference
- font size
- font weight
- line height
- letter spacing
- alignment
- color
- overflow policy metadata
- explicit nullable `maxLines`
- explicit nullable `minFontSize`
- resolved typewriter-visible text state

Text measurement is NOT Template Engine responsibility in Phase 2 unless explicitly needed for typewriter only.

Renderer handles actual glyph measurement/layout later.

Resolved `lineHeight` retains the dimensionless Template Schema multiplier. Renderer layout uses
`lineAdvancePx = resolved fontSize * lineHeight`; the Template Engine performs no glyph metrics.

---

# 51. Typewriter Evaluation

Template Engine owns typewriter reveal state.

If scene-local `localTimeMs < textReveal.startMs`:

```text
visibleText = ""
cursorVisible = false
```

After start:

```text
elapsedMs = localTimeMs - textReveal.startMs
elapsedSeconds = elapsedMs / 1000
visibleCharacterCount = floor(elapsedSeconds * charactersPerSecond)
```

Clamp count to full Unicode text length according to one canonical segmentation rule.

---

# 52. Unicode Typewriter Segmentation

Do NOT split by UTF-16 code units.

Use Unicode extended grapheme clusters through exactly:

```text
Intl.Segmenter with granularity="grapheme"
```

The locale is explicitly `"und"`. If `Intl.Segmenter` is unavailable, engine initialization or
compilation fails with `unsupported_grapheme_segmenter`. V1 has no lower-fidelity code-unit or
code-point fallback. Supported browser and worker runtimes must provide `Intl.Segmenter`.

This is important for:

- emoji
- combining marks
- Turkish characters
- multi-codepoint graphemes

These segmentation rules are canonical for Phase 2 implementation.

---

# 53. Typewriter Cursor

Resolved text state exposes the canonical renderer-neutral cursor state below.

Canonical cursor blink:

```text
enabled
visible at current time
```

If enabled:

```text
elapsedMs = localTimeMs - textReveal.startMs
phase = floor(elapsedMs / blinkIntervalMs)
visible = phase % 2 == 0
```

Before `textReveal.startMs`, `visibleText` is empty and `cursorVisible=false`. When disabled, the
cursor is always hidden. When enabled at or after `textReveal.startMs`:

```text
elapsedMs = localTimeMs - textReveal.startMs
phase = floor(elapsedMs / blinkIntervalMs)
cursorVisible = phase % 2 == 0
```

The cursor continues blinking after the full text is revealed while the layer remains active.

---

# 54. Resolved Text Content

Every resolved text node contains:

```text
fullText
visibleText
cursorVisible
```

Without `textReveal`, `visibleText=fullText` and `cursorVisible=false`. With `textReveal`, the
Section 51–53 rules determine `visibleText` and `cursorVisible`.

Renderer must not re-run typewriter timing.

---

# 55. Media Resolution

Resolved image/video nodes include `ResolvedMediaSourceV1`.

Video input timing uses `startOffsetMs`, but the exact resolved video node emits only:

```text
requestedPlaybackMs
loop
muted
```

The renderer receives the already-resolved playback position and never receives or recomputes the
source offset.

---

# 56. Video Playback Position

For an active video layer:

```text
layerStartMs = activeRange.startMs ?? 0

requestedPlaybackMs =
  startOffsetMs
  + max(0, sceneLocalTimeMs - layerStartMs)
```

Loop behavior later may require media duration, which Template Engine does not know.

Therefore Phase 2 MUST NOT compute final modulo-loop playback without media metadata.

The resolved video node exposes:

```text
requestedPlaybackMs
loop
```

`requestedPlaybackMs` is finite, greater than or equal to zero, may be fractional, and is never
rounded by Template Engine. Renderer must not recompute `startOffsetMs`.

Renderer/media layer resolves actual looping using known media duration.

Do not probe files.

Video-backed Device screens use the same ownership boundary: the Template Engine emits the exact
`ResolvedDeviceScreenPlaybackV1` request, and the renderer/media provider maps that request to a
source frame without recomputing active-range timing or applying modulo. DeviceLayer V1 has no
independent offset/loop/muted settings, so its fixed values are zero logical offset, `loop=false`,
and `muted=true` as defined in Section 49.

---

# 57. Audio Resolution

Root audio tracks are template-global.

The root Scene Graph outputs active resolved audio states containing:

- media reference
- requested source playback position
- resolved gain
- loop

Inactive tracks are omitted; raw volume and fade intermediates are not separate public fields.

Actual audio mixing/export belongs later.

---

# 58. Audio Fade Resolution

For an audio track:

```text
effectiveEndMs = endMs ?? resolvedTemplateTotalDurationMs
```

It is active on the half-open interval `[startMs, effectiveEndMs)`. At an effective end equal to
the template endpoint, no audio track is active at the exact final timestamp.

For an active track:

```text
requestedPlaybackMs = sourceOffsetMs + (timeMs - startMs)
```

The resolved audio `requestedPlaybackMs` is finite, greater than or equal to zero, may be
fractional, and is not rounded.

No modulo is applied because source duration is unknown. The output preserves `loop`, and the
later media subsystem maps requested position to actual looping once duration is known.

V1 fades are linear. Define:

```text
fadeInMultiplier =
  fadeInMs == 0
    ? 1
    : clamp((timeMs - startMs) / fadeInMs, 0, 1)

fadeOutMultiplier =
  fadeOutMs == 0
    ? 1
    : clamp((effectiveEndMs - timeMs) / fadeOutMs, 0, 1)

fadeMultiplier = min(fadeInMultiplier, fadeOutMultiplier)
gain = volume * fadeMultiplier
```

When fades overlap, their multipliers are combined with `min`; they are not multiplied.

Each active root audio entry is exactly:

```text
ResolvedAudioTrackV1 {
  audioTrackId: EngineIdentifierV1
  source: ResolvedMediaSourceV1
  requestedPlaybackMs: number
  gain: number
  loop: boolean
}
```

Only active entries appear, in original `template.audioTracks[]` order. Actual playback and mixing
remain outside Phase 2.
The `media` union is restricted to its audio-typed branch: a template asset carries
`mediaType:"audio"`, while runtime media carries `media.mediaType:"audio"`.

---

# 59. Transition + Scene Graph

For each scene:

```text
globalEndMs = globalStartMs + resolvedDurationMs
```

Ordinary scene activity uses the half-open interval `[globalStartMs, globalEndMs)`. For transition
`A → B`:

```text
transitionStart = globalStartMs(B)
transitionEnd   = globalStartMs(A) + resolvedDurationMs(A)
```

The transition is active on `[transitionStart, transitionEnd)`. At `transitionStart`, both scenes
are active and `rawProgress=0`. At `transitionEnd`, the transition is inactive and only B remains
active, except for the template final-endpoint rule in Section 65.

During an active overlap, Scene Graph exposes exactly two scenes and one transition descriptor:

```text
activeScenes[0] = from scene
activeScenes[1] = to scene

rawProgress = (timeMs - transitionStart) / transition.durationMs
easedProgress = easing(rawProgress)
```

Do not merge scene layer arrays into one indistinguishable list unless resolved nodes retain scene origin.

Renderer needs deterministic from/to scene identity.

---

# 60. Z-Order

Within one scene:

1. lower zIndex first
2. higher zIndex later
3. equal zIndex uses scene `layers[]` order

Template Engine must resolve this deterministic ordering.

Do not sort by ID.

---

# 61. Multiple Active Scenes

During transition overlap:

- each scene retains its internal z-order
- transition compositor determines how from/to scenes combine
- `activeScenes` order is always from-scene then to-scene

Do not create cross-scene zIndex competition.

---

# 62. Scene Graph Layer Identity

Every resolved node MUST preserve:

```text
layerId
sceneId
type
```

for:

- debugging
- preview selection later
- deterministic snapshot tests

Do not expose private filesystem or storage paths.

---

# 63. Scene Graph Immutability

Resolved Scene Graph is immutable output by contract.

Engine must not mutate:

- TemplateV1
- project runtime context
- previous Scene Graph

Each resolution is independent.

---

# 64. Errors

The public error codes are the following exact stable strings:

```text
TemplateEngineErrorCode =
  | "missing_required_runtime_input"
  | "unknown_runtime_input"
  | "invalid_runtime_input_type"
  | "invalid_runtime_input_value"
  | "unknown_theme_override"
  | "invalid_theme_override"
  | "unknown_font_selection"
  | "invalid_font_selection"
  | "unknown_aspect_variant"
  | "unknown_duration_variant"
  | "invalid_time"
  | "unsupported_grapheme_segmenter"
  | "engine_invariant_violation"
```

Both compile and resolve use:

```text
TemplateEngineResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: TemplateEngineError[] }

TemplateEngineError {
  code: TemplateEngineErrorCode
  path: Array<string | number> | null
  message: string
}
```

`path` is always present in the public serialized error. A location-specific error uses
root-to-leaf string/number segments, for example `["inputValues", "headline"]` or
`["activeScenes", 0, "layers", 2]`; array indexes remain numbers. When no meaningful public
location applies, `path` is `null`. Missing, `undefined`, and string-form paths are invalid.

Expected caller/context failures are returned and are never mixed with public throw behavior.
`engine_invariant_violation` represents an impossible internal state. Unexpected programmer bugs
may throw internally, but application boundaries convert them to safe errors. Public errors contain
no `stack`, `cause`, `internalPath`, `privateData`, filesystem path, secret, or private media data.

Internal logs/tests may preserve diagnostic detail without changing the public shape; the core
engine has no mandatory logger dependency.

---

# 65. Valid Time Range

Canonical engine evaluation time:

```text
0 <= timeMs <= totalDurationMs
```

`timeMs` MUST be a finite number. Fractional values are valid and remain unrounded throughout
resolution.

- `timeMs < totalDurationMs` resolves active visual state
- `timeMs == totalDurationMs` resolves deterministic final state of last scene
- `timeMs == totalDurationMs` sets last-scene `localTimeMs` to its resolved duration and
  `transition=null`
- only the last scene is active at the exact final timestamp
- `timeMs > totalDurationMs`, `timeMs < 0`, `NaN`, or either infinity is `invalid_time`

This final endpoint is the only exception to ordinary half-open scene activity intervals.

---

# 66. Runtime Context Validation

Template Engine must validate runtime context before resolution.

Examples:

- unknown input ID
- wrong runtime input type
- missing required runtime value
- unknown theme override token
- unknown aspect variant
- unknown duration variant
- invalid current time

Do not trust client/project runtime context blindly.

---

# 67. Unknown Extra Runtime Inputs

Unknown keys in `inputValues`, `themeOverrides`, and `fontSelections` are rejected. Unknown aspect
and duration variant IDs are also errors.

This catches stale project/editor state.

Do not silently ignore unknown input values.


---

# 68. Runtime Defaults

Template Engine must use Template Schema input defaults where defined.

Examples:

- TextInput default
- ColorInput default
- FontInput default dependency

Media inputs have no arbitrary invented default unless schema defines one.

---

# 69. Required Inputs

For a non-font runtime input marked:

```text
required=true
```

must resolve to:

- supplied valid runtime value
- OR valid template default

Otherwise engine resolution fails.

FontInput is the documented rendering exception: a TextLayer follows runtime selection → FontInput
default → its mandatory `fontDependencyId`. `required=true` remains project/editor completeness
metadata for fonts and does not remove or bypass the stable TextLayer fallback. An unreferenced
required FontInput does not fail engine compilation.

---

# 70. Locked Layer Meaning

`locked` is editor metadata.

Template Engine does not use `locked` to hide or block rendering.

It MUST NOT appear in public `ResolvedSceneGraphV1` or any `ResolvedVisualNodeV1`. An implementation
may inspect it internally while compiling validated TemplateV1, but it is not serialized as
renderer input or exposed through a public diagnostics extension.

---

# 71. Brand Kit Boundary

Global Brand Kit support is a later application/project concern.

The application layer resolves Brand Kit/project inheritance and supplies authorized values through
the exact runtime context. Template Engine resolves those values but MUST NOT implement Brand Kit
persistence, inheritance, entitlement, ownership, or business rules.

---

# 72. Entitlement Boundary

Template Engine does not enforce:

- Free/Creator/Pro access
- template entitlement
- custom-font plan eligibility
- export quality
- credits

Application services perform entitlement checks before engine use.

---

# 73. Store Validator Boundary

Scene Engine does not know App Store / Google Play policy.

Aspect selection is a template/layout concern only.

Store Validator remains separate.

---

# 74. Testing Strategy

Phase 2 must use deterministic fixture-based tests.

At minimum:

- unit tests for easing/interpolation
- input resolution tests
- font fallback-chain tests, including required/unreferenced FontInput behavior
- theme resolution tests
- aspect/duration resolution
- scene timeline tests
- animation sampling tests
- transition overlap tests
- typewriter tests
- nonzero scene-global-start typewriter local-time regression test
- group transform tests
- z-order tests
- resolved Scene Graph snapshot/structural tests
- finite positive resolved-node geometry and closed public-field tests
- distinct video `startOffsetMs` and audio `sourceOffsetMs` playback tests
- no-mutation tests
- deterministic repeated-resolution tests

---

# 75. Scene Graph Snapshots

Unlike Phase 1 visual snapshots, Phase 2 MAY use data snapshots for:

```text
Resolved Scene Graph JSON-like output
```

These are not visual image snapshots.

Snapshot tests must remain readable and stable.

Prefer targeted structural assertions plus a few canonical Scene Graph snapshots.

---

# 76. Renderer-Neutral Snapshot Rule

Scene Graph snapshots must not contain:

- browser CSS
- DOM
- canvas API objects
- file paths
- FFmpeg args

If such fields appear, architecture boundary is violated.

---

# 77. Determinism Tests

Same:

```text
TemplateV1
RuntimeContext
timeMs
```

must produce deep-equivalent Scene Graph output across repeated calls.

No random IDs generated during resolution.

Resolved node identity MUST derive from stable template IDs.

---

# 78. No-Mutation Tests

Verify engine does not mutate:

- TemplateV1
- runtime project input values
- theme overrides
- media refs

---

# 79. Near-Boundary Tests

Use valid Phase 1 fixtures to test:

- max scene/layer structures where practical
- transitions
- variants
- nested groups
- many keyframes

Do not create performance benchmarks with brittle time thresholds.

---

# 80. Performance Principle

Scene Engine MUST remain efficient enough for later live preview use.

Avoid obvious repeated whole-template scans for every layer/property when simple indexes can be prepared.

A compilation/preparation layer is the canonical V1 model:

```text
compileTemplateV1({ template, runtimeContext })
```

then:

```text
resolveSceneGraphAtTime({ compiled, timeMs })
```

Compilation output remains renderer-neutral.

---

# 81. Compilation vs Resolution

Canonical architecture:

```text
TemplateV1
+ Runtime selections
        ↓
compileTemplateV1({ template, runtimeContext })
        ↓
CompiledTemplateV1
        ↓
resolveSceneGraphAtTime({ compiled, timeMs })
        ↓
ResolvedSceneGraphV1
```

Compilation resolves:

- selected aspect
- selected duration
- indexes
- bindings that do not change frame-to-frame
- scene global starts
- transition windows
- group graph/order

Per-time resolution handles:

- active scenes
- animation sampling
- typewriter
- active layer filtering
- transition progress
- audio fade/playback position

Any change to template identity/version/content, `inputValues`, `themeOverrides`, `fontSelections`,
`aspectVariantId`, or `durationVariantId` requires recompilation. A `timeMs`-only change uses the
existing compiled value and performs resolution only.

---

# 82. Compiled Template Is Internal

`CompiledTemplateV1` is an internal engine representation.

It is not persisted.

It is not Template Schema.

It is not Scene Graph.

It is an opaque public-engine artifact accepted by `resolveSceneGraphAtTime`. Callers must not
inspect or persist its internal indexes, maps, timeline, or group metadata. It contains no
browser/renderer objects.

The sole approved read-only metadata boundary is:

```ts
getCompiledTemplateDurationMsV1(compiled: CompiledTemplateV1): number
```

It returns the final compiled timeline duration in integer milliseconds from the same immutable
compiled timeline used by `resolveSceneGraphAtTime` for range validation. It performs no duration
or duration-variant recomputation and does not expose any other compiled state. The opaque compiled
contract remains unchanged.

---

# 83. Cache Boundary

Render cache/fingerprint is not Phase 2.

Do not hash compiled templates for production caching yet.

---

# 84. Package Location

Phase 2 implementation belongs primarily in:

```text
packages/template-engine
```

Use existing placeholder workspace.

Do not create duplicate engine package.

`packages/scene-renderer` remains unimplemented or placeholder until Phase 3.

---

# 85. Public Template Engine API

The only public V1 API family is:

```text
compileTemplateV1({ template, runtimeContext })
  → TemplateEngineResult<CompiledTemplateV1>

getCompiledTemplateDurationMsV1(compiled)
  → number

resolveSceneGraphAtTime({ compiled, timeMs })
  → TemplateEngineResult<ResolvedSceneGraphV1>
```

`getCompiledTemplateDurationMsV1` accepts only a genuine successful compile result under the same
opaque-handle trust model as resolution. Its result is stable for that compiled artifact and
includes the selected duration variant. The exact endpoint remains valid:
`timeMs == getCompiledTemplateDurationMsV1(compiled)` may be passed unchanged to
`resolveSceneGraphAtTime`.

There is no competing `createTemplateEngine()` public API in V1.
There is also no raw Project/User Inputs, raw Brand Kit, FPS, frame-index, or runtime-seed public
argument. Application/project state reaches compilation only through `TemplateRuntimeContextV1`;
future render/export code converts frame/FPS to `timeMs` outside Template Engine.

---

# 86. Template Engine Dependencies

Allowed:

```text
@app-promo/template-schema
```

Potentially:

```text
small pure utility dependencies already in repo
```

Must NOT depend on:

```text
React
Next.js
Fastify
database
storage
queue
billing
worker
FFmpeg
DOM/browser globals
```

unless a later phase explicitly introduces an adapter.

---

# 87. Scene Graph Package Ownership

Resolved Scene Graph types live in:

```text
packages/template-engine
```

Do not create a separate contract package in Phase 2.

Phase 3 Scene Renderer MUST consume them from template-engine.

---

# 88. Serialization

Resolved Scene Graph and public result/error values MUST be plain JSON-compatible data.

This helps:

- tests
- worker boundaries later
- renderer isolation

Avoid functions/classes in public resolved output.

---

# 89. Logging

Core Template Engine MUST be pure and MUST NOT require a global logger.

If diagnostics are needed:

- structured errors
- optional injected diagnostic hook

Do not couple core resolution to API logger.

---

# 90. Concurrency

Template Engine must be stateless/reentrant for independent resolutions.

No mutable global engine state.

Safe for future multiple concurrent render jobs.

---

# 91. Security Boundary

Scene Engine executes no template-provided code.

It interprets only validated declarative TemplateV1.

No:

- eval
- Function constructor
- dynamic package import from template
- remote script
- HTML execution

---

# 92. Failure Principle

Engine invariant failure must fail closed.

Do not render a partially inconsistent graph silently.

Invalid runtime/project values produce structured resolution errors.

---

# 93. Phase 2 Documentation Must Resolve Before Implementation

The following are normative in this document and must be re-audited before code:

```text
animation easing formulas
segment easing ownership
before/after keyframe behavior
base blur value
transform/group composition order
group stacking behavior
visibility/inactive-node Scene Graph policy
transition resolved-state representation
typewriter grapheme segmentation
cursor timing
audio fade curve
time==totalDuration behavior
unknown runtime input behavior
```

Sections 5–12, 21–29, 42–48, 51–65, and 80–89 now fix these decisions. If the follow-up
documentation review finds any remaining ambiguity, it blocks implementation.

---

# 94. Canonical Phase 2 Task Sequence

The ordered sequence is:

```text
Task 1 — Package + Scene Graph contracts
Task 2 — Runtime input/theme/font resolution
Task 3 — Aspect/duration compilation + timeline
Task 4 — Animation/easing sampling
Task 5 — Typewriter + visibility/active-range resolution
Task 6 — Group transform + z-order flattening
Task 7 — Transition resolution + active scene graph
Task 8 — Audio logical state resolution
Task 9 — Integrated compile/resolve API + canonical fixtures
Task 10 — Determinism/performance/security boundary audit
Task 11 — Final Scene Engine audit and Phase 2 closure
```

Do not collapse everything into one implementation task.

---

# 95. Phase 2 Completion Criteria

Phase 2 is complete only when:

```text
[ ] template-engine package implemented
[ ] dependency direction preserved
[ ] Scene Graph contract versioned
[ ] runtime input resolution implemented
[ ] theme resolution implemented
[ ] font selection references resolved
[ ] aspect variant resolution implemented
[ ] duration variant resolution implemented
[ ] timeline compilation implemented
[ ] easing formulas deterministic
[ ] animation sampling implemented
[ ] typewriter grapheme resolution implemented
[ ] group transforms resolved
[ ] z-order deterministic
[ ] transition overlap/progress resolved
[ ] audio logical state resolved
[ ] output renderer-neutral
[ ] no renderer/browser/FFmpeg dependency
[ ] deterministic repeated-resolution tests pass
[ ] no mutation tests pass
[ ] canonical fixtures pass
[ ] full repository quality gates pass
[ ] x/y anchor semantics fixed
[ ] every resolved visual node carries finite positive width/height
[ ] local bounds plus worldTransform fully define renderer geometry
[ ] renderer does not re-read TemplateV1 for bounds
[ ] affine matrix convention fixed
[ ] parent-child multiplication order fixed
[ ] group visibility/opacity propagation fixed
[ ] group non-stacking-context rule fixed
[ ] flattening emits each visual layer once
[ ] runtime input unions exact
[ ] runtime media/font refs exact
[ ] font resolution uses runtime selection → FontInput default → TextLayer fontDependencyId
[ ] required FontInput preserves the stable TextLayer fallback
[ ] unknown runtime keys rejected
[ ] Scene Graph root exact
[ ] ResolvedVisualNodeTypeV1 exact
[ ] DeclaredThemeTokenNameV1 exact
[ ] public Scene Graph contains no debug/editor metadata
[ ] active scene interval semantics exact
[ ] transition window/progress exact
[ ] raw + eased progress included
[ ] Intl.Segmenter requirement exact
[ ] cursor behavior exact
[ ] typewriter evaluation uses scene-local time
[ ] audio active interval exact
[ ] audio fade formulas exact
[ ] loop remains unresolved without source duration
[ ] video uses startOffsetMs and audio uses sourceOffsetMs
[ ] Device image screen emits null playback
[ ] Device video screen emits scene-local resolved playback with loop=false and muted=true
[ ] Device audio screen is invalid
[ ] compile/recompile boundary exact
[ ] no FPS/frame/runtime-seed public engine input
[ ] one public API family defined
[ ] structured engine error union defined
```

---

# 96. Final Principle

Phase 2 converts:

```text
TemplateV1 + runtime project state + logical time
```

into:

```text
ResolvedSceneGraphV1
```

The Template Engine decides WHAT the scene means at that time.

The future Scene Renderer decides HOW to draw that resolved scene.

Never blur that boundary.
