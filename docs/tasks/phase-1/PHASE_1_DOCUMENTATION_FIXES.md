# Codex Task — Phase 1 Documentation Fixes
## Canonical Template Schema v1 Contract Hardening

This is a documentation-only correction task.

Do NOT:

- write application code
- change TypeScript implementation
- install dependencies
- modify migrations
- implement Template Schema
- begin Scene Engine
- begin Phase 1 implementation

The goal is to remove all remaining ambiguity from the Phase 1 documentation before implementation begins.

---

# Reading Order

Read in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
8. `docs/tasks/phase-1/PHASE_1_DOCUMENTATION_REVIEW.md`

Do not load unrelated billing/SEO/operations documentation unless required to resolve a specific conflict.

---

# Current Status

The Phase 1 documentation review found:

## Blockers

1. Canonical schema is not normative enough.
2. Timing / transitions / duration variants are ambiguous.
3. Dependency and reusable-component model is incomplete.
4. V1 audio/music input has no typed template usage model.

## Medium

1. Group parentage and z-index tiebreaking are ambiguous.
2. Typewriter persisted representation is ambiguous.
3. Validation severity semantics are undefined.

## Low

1. Phase 1 Task 11 has no dedicated task section.

All of these must be resolved in documentation before Phase 1 implementation begins.

---

# 1. Canonical Root Model — Make It Normative

Update `docs/architecture/TEMPLATE_SCHEMA_V1.md`.

Replace conceptual/optional wording with a normative root contract.

The V1 root must use the following required/optional behavior.

## Required Root Fields

Every valid V1 template MUST contain:

```text
schemaVersion
templateId
templateVersion
metadata
category
accessTier
canvas
themeTokens
scenes
```

## Optional Root Fields With Canonical Defaults

The following fields are optional in input JSON but MUST normalize to these defaults after parsing:

```text
tags              → []
inputs            → []
aspectVariants    → []
durationVariants  → []
transitions       → []
dependencies      → []
audioTracks       → []
```

Do not leave their existence ambiguous.

Unknown root fields MUST fail strict validation.

---

# 2. Root Field Types

Document the exact type expectations.

Use this canonical interpretation:

```text
schemaVersion      string enum: "1.0"
templateId         bounded TemplateId string
templateVersion    SemVer string
metadata           TemplateMetadataV1
category           TemplateCategoryRefV1
tags               unique TagId[]
accessTier         "free" | "creator" | "pro"
canvas             CanvasV1
inputs             InputDefinitionV1[]
themeTokens        ThemeTokenMapV1
scenes             SceneV1[]
aspectVariants     AspectVariantV1[]
durationVariants   DurationVariantV1[]
transitions        SceneTransitionV1[]
dependencies       DependencyV1[]
audioTracks        AudioTrackV1[]
```

Document that normalized parsed output contains all canonical arrays even when omitted from input JSON.

Do not use runtime classes.

---

# 3. Metadata — Exact Contract

Define `TemplateMetadataV1` normatively.

Required:

```text
name
locale
```

Optional:

```text
description
```

Rules:

```text
name         1..120 Unicode characters
description  0..1000 Unicode characters
locale       BCP-47 style language tag, 2..35 chars
```

No HTML.

No Markdown execution semantics.

Plain text only.

---

# 4. Category — Exact Contract

Define:

```text
TemplateCategoryRefV1
```

Required:

```text
categoryId
```

Optional:

```text
subcategoryId
```

Both use bounded identifier rules.

Category catalog existence is NOT checked by structural schema validation.

It is a later application/catalog validation concern.

---

# 5. Tags — Exact Contract

Define:

```text
tags: TagId[]
```

Rules:

- default `[]`
- maximum 50
- unique
- each tag 1..64 chars
- normalized identifier charset
- no empty strings

Do not silently deduplicate malformed input.

Duplicate tags are a validation error.

---

# 6. Canvas — Exact Contract

Define:

```text
CanvasV1 {
  width: integer
  height: integer
}
```

Rules:

```text
minimum: 1
maximum: 16384
```

Both required.

No floating-point canvas dimensions.

---

# 7. InputDefinitionV1 — Canonical Discriminated Union

Define an exact discriminated union.

Every input has:

```text
id          required
type        required
label       required
required    required boolean
```

Optional common field:

```text
description
```

Do not leave `required` default ambiguous.

It MUST be explicitly persisted as `true` or `false`.

---

# 8. TextInputV1

Exact fields:

```text
type: "text"
id
label
required
description?
defaultValue?
constraints?
```

`constraints` exact allowed fields:

```text
minLength?
maxLength?
maxLines?
```

Rules:

```text
minLength >= 0
maxLength >= minLength
maxLength <= 5000
maxLines 1..50
```

If `required=true`, an empty final value is invalid at template/project input validation time.

Schema parsing itself may accept omission of `defaultValue`.

No HTML.

---

# 9. ImageInputV1

Exact fields:

```text
type: "image"
id
label
required
description?
constraints?
```

Allowed constraints:

```text
preferredAspectRatio?
minWidth?
minHeight?
```

No URL field.

Actual file MIME/integrity validation remains media-domain responsibility.

---

# 10. VideoInputV1

Exact fields:

```text
type: "video"
id
label
required
description?
constraints?
```

Allowed constraints:

```text
maxDurationMs?
preferredAspectRatio?
```

No arbitrary codec string allowlist inside Template Schema v1.

Codec validation remains media-domain responsibility.

---

# 11. AudioInputV1

Audio is REQUIRED by the V1 product spec.

Define:

```text
type: "audio"
id
label
required
description?
constraints?
```

Allowed constraints:

```text
maxDurationMs?
```

Do not leave audio as "if required by spec".

It is part of V1.

---

# 12. ColorInputV1

Exact fields:

```text
type: "color"
id
label
required
description?
defaultValue?
```

Color values MUST use canonical uppercase or normalized lowercase sRGB hex consistently.

Choose one normalization form and document it.

Recommended canonical persisted form:

```text
#RRGGBB
```

Reject arbitrary CSS strings.

---

# 13. FontInputV1

Exact fields:

```text
type: "font"
id
label
required
description?
defaultValue?
```

`defaultValue` is a DependencyId referencing a declared font dependency.

No remote URL.

No raw family-name fallback inside template JSON.

---

# 14. Binding Model — Exact Union

Define:

```text
ValueSourceV1<T>
```

as an explicit discriminated union.

Only these forms are allowed in V1:

```json
{ "kind": "static", "value": ... }
```

```json
{ "kind": "input", "inputId": "..." }
```

```json
{ "kind": "theme", "token": "..." }
```

No string interpolation syntax.

No arbitrary expressions.

No nested executable language.

Document which layer fields accept which ValueSource type.

---

# 15. ThemeTokenMapV1

Core required tokens MUST exist:

```text
primary
secondary
accent
background
text
```

Each value is canonical `#RRGGBB`.

Additional custom tokens are allowed only with:

- valid token identifier
- maximum 32 custom tokens
- no collision with core names

Document whether custom tokens are part of V1.

For V1, choose:

**YES — custom theme tokens are allowed, max 32.**

Unknown theme token references are validation errors.

---

# 16. Common Layer Contract — Exact

Every LayerV1 variant MUST contain:

```text
id
type
visible
locked
zIndex
opacity
transform
```

Optional:

```text
name
activeRange
animations
```

Canonical defaults when omitted in input JSON:

```text
visible     → true
locked      → false
zIndex      → 0
opacity     → 1
animations  → []
```

`transform` MUST be present.

Unknown layer fields MUST fail strict validation.

---

# 17. TransformV1 — Exact

Required:

```text
x
y
width
height
```

Optional with canonical defaults:

```text
scaleX      → 1
scaleY      → 1
rotationDeg → 0
anchorX     → 0.5
anchorY     → 0.5
```

All numeric fields MUST be finite.

Rules:

```text
width, height > 0
scaleX, scaleY > 0 and <= 100
anchorX, anchorY in [0,1]
rotationDeg finite
```

Do not normalize negative dimensions.

Reject them.

---

# 18. ActiveRangeV1 — Exact

Optional:

```text
startMs
endMs
```

Both required when activeRange exists.

Rules:

```text
0 <= startMs < endMs <= scene.durationMs
```

The active range uses SCENE-LOCAL absolute milliseconds.

It does NOT create a second keyframe coordinate system.

---

# 19. Timing Coordinate System — Canonical Decision

All timing inside a scene uses:

> scene-local absolute integer milliseconds measured from the start of that scene.

This applies to:

- layer active ranges
- keyframes
- typewriter reveal timing
- scene-local media offsets where applicable

Keyframe `timeMs=500` means:

> 500 ms after the start of the scene.

It is NOT relative to `activeRange.startMs`.

Document this explicitly.

---

# 20. Keyframe Ordering — Canonical Decision

Keyframes in persisted Template Schema MUST:

- be strictly ordered by ascending `timeMs`
- contain unique `timeMs` within one animation track

The parser/semantic validator MUST reject:

- unsorted keyframes
- duplicate keyframe times

Do NOT normalize or reorder persisted invalid input silently.

Template Studio must save canonical sorted keyframes.

---

# 21. Keyframe Range

For a layer with `activeRange`:

keyframes MUST satisfy:

```text
activeRange.startMs <= timeMs <= activeRange.endMs
```

For a layer without `activeRange`:

```text
0 <= timeMs <= scene.durationMs
```

No silent clipping.

Invalid timing MUST be rejected.

---

# 22. SceneV1 — Exact

Required:

```text
id
durationMs
layers
```

Optional:

```text
name
```

Rules:

- scenes array length 1..50
- scene ID unique
- durationMs integer > 0
- durationMs <= 120000
- layers array may be empty structurally, but product QA may later reject useless scenes
- total layer limit remains global

Scene order equals `scenes[]` array order.

No separate order field.

---

# 23. Layer ID Scope — Canonical Decision

Layer IDs MUST be globally unique across the entire template.

Do not scope layer IDs only to scenes.

This simplifies:

- aspect overrides
- group references
- future editor references

Document this clearly.

---

# 24. Z-Index Tie Breaker — Canonical Decision

V1 deterministic draw ordering:

1. lower `zIndex` draws first
2. higher `zIndex` draws later/on top
3. when `zIndex` values are equal, the layer's order in that scene's `layers[]` array is the tiebreaker

Do NOT use layer ID lexical order.

This ordering must be documented for future Template Engine behavior.

---

# 25. Group Parentage — Canonical Decision

V1 uses a single-parent group model.

A layer may be:

- ungrouped
- child of exactly one group

A group may itself be a child of another group.

Cycles are forbidden.

A child layer MUST still appear exactly once in the scene's canonical `layers[]` array.

Group membership is expressed by `childLayerIds`.

Validation errors:

- child not found
- child in multiple groups
- self-reference
- cyclic ancestry
- child in different scene

---

# 26. TextLayerV1 — Exact

Required type:

```text
type: "text"
```

Required fields in addition to common layer fields:

```text
content
fontDependencyId
fontSize
fontWeight
lineHeight
letterSpacing
textAlign
verticalAlign
color
overflow
```

Optional:

```text
maxLines
minFontSize
textReveal
```

Canonical types:

```text
content            ValueSourceV1<string>
fontDependencyId   DependencyId
fontSize           finite number > 0
fontWeight         integer enum: 100|200|300|400|500|600|700|800|900
lineHeight         finite number > 0
letterSpacing      finite number
textAlign          "left"|"center"|"right"
verticalAlign      "top"|"middle"|"bottom"
color              ColorValueSourceV1
overflow           "shrink"|"clip"|"ellipsis"
maxLines           integer 1..50
minFontSize        finite number > 0
```

If `overflow="shrink"`, `minFontSize` is REQUIRED.

If overflow is not `shrink`, `minFontSize` MUST be absent.

---

# 27. Typewriter — Canonical Persisted Model

Typewriter remains in V1.

Choose a typed persisted text-reveal model.

`TextLayerV1.textReveal` is optional.

Only V1 supported reveal type:

```json
{
  "type": "typewriter",
  "startMs": 0,
  "charactersPerSecond": 24,
  "cursor": {
    "enabled": true,
    "blinkIntervalMs": 500
  }
}
```

Rules:

```text
startMs scene-local
charactersPerSecond > 0 and bounded
blinkIntervalMs required only when cursor.enabled=true
```

Do NOT expand typewriter into per-character keyframes in persisted JSON.

Template Engine later evaluates this typed model deterministically.

---

# 28. ImageLayerV1 — Exact

Required:

```text
type: "image"
source
fit
```

Optional:

```text
borderRadius
mask
```

`source` MUST be one of:

```text
input image binding
asset dependency reference
```

No arbitrary remote URL.

Allowed fit:

```text
cover
contain
fill
```

---

# 29. VideoLayerV1 — Exact

Required:

```text
type: "video"
source
fit
```

Optional with defaults:

```text
startOffsetMs → 0
loop          → false
muted         → true
```

`source` MUST be:

```text
video input binding
asset dependency reference compatible with video
```

`startOffsetMs` is media-source offset, NOT scene timing.

It MUST be integer >= 0.

Layer scene timing is still controlled by `activeRange`.

---

# 30. ShapeLayerV1 — Exact

Required:

```text
type: "shape"
shape
fill
```

Allowed `shape`:

```text
rectangle
ellipse
line
```

Optional:

```text
stroke
strokeWidth
cornerRadius
```

Rules:

- `cornerRadius` allowed only for rectangle
- `strokeWidth >= 0`
- colors use safe color value source
- no SVG/path source in V1

---

# 31. DeviceLayerV1 — Exact

Required:

```text
type: "device"
deviceDependencyId
screenSource
screenFit
```

`deviceDependencyId` MUST reference a declared `device` dependency.

`screenSource` MUST be:

- image input binding
- video input binding
- compatible asset dependency reference

Allowed `screenFit`:

```text
cover
contain
fill
```

No raw device-frame asset path inside the layer.

---

# 32. CardLayerV1 — Exact

Card is a built-in visual primitive.

Required:

```text
type: "card"
background
borderRadius
```

Optional:

```text
borderColor
borderWidth
shadowPreset
```

Allowed `shadowPreset`:

```text
none
sm
md
lg
glow
```

Card does not embed arbitrary nested content in V1.

Content composition uses normal scene layers and groups.

This keeps Card bounded and renderer-neutral.

---

# 33. EffectLayerV1 — Exact

Required:

```text
type: "effect"
effect
```

Allowed effect union in V1:

```text
glow
grain
dotPattern
gridPattern
```

Each effect MUST have its own strict parameter object.

Define exact parameter sets in `TEMPLATE_SCHEMA_V1.md`.

Minimum canonical expectation:

### glow
```text
color
intensity
blur
```

### grain
```text
amount
seed
```

### dotPattern
```text
color
spacing
radius
opacity
```

### gridPattern
```text
color
spacing
lineWidth
opacity
```

All numeric parameters bounded.

No custom shader/source code.

---

# 34. GroupLayerV1 — Exact

Required:

```text
type: "group"
childLayerIds
```

Rules:

- 1..100 child IDs
- unique children
- same-scene references only
- single-parent
- no cycles

Group visual transform comes from common `transform`.

The Template Engine later composes parent/child transforms.

Phase 1 validates structure only.

---

# 35. DependencyV1 — Canonical Discriminated Union

Use exact dependency IDs.

Every dependency has:

```text
dependencyId
type
resourceId
version
```

`dependencyId` is unique within the template.

`resourceId` identifies the platform-managed resource.

`version` MUST be an exact SemVer string.

No ranges:

- no `^1.0.0`
- no `~1.0.0`
- no `latest`

---

# 36. V1 Runtime Dependency Types — Canonical Decision

Canonical persisted runtime dependencies in Template Schema v1 are ONLY:

```text
font
device
asset
```

`component` is NOT a runtime dependency in Template Schema v1.

This is an intentional decision.

---

# 37. Reusable Components — Canonical Decision

Reusable components are an authoring-time Template Studio concept.

When a versioned reusable component is inserted:

```text
Component Library item
      ↓
expand using exact component version
      ↓
concrete Template Schema layers
      ↓
persist concrete layers
```

Rendering does NOT require the original component definition.

This means:

- old templates remain renderable even if component library changes
- Template Schema does not need a `component` layer type
- Template Engine does not perform runtime component expansion

Template Studio MAY store component-origin/provenance in separate editor metadata outside canonical Template Schema.

Update any earlier Template Schema text that lists `component` as a persisted runtime dependency.

Do not change the broader product decision that Component Library items themselves are versioned in the authoring system.

---

# 38. Font Dependency References

`TextLayerV1.fontDependencyId` and FontInput default values MUST reference:

```text
DependencyV1 where type="font"
```

Cross-reference validation enforces the type.

---

# 39. Device Dependency References

`DeviceLayerV1.deviceDependencyId` MUST reference:

```text
DependencyV1 where type="device"
```

---

# 40. Asset Dependency References

Static template media MUST reference:

```text
DependencyV1 where type="asset"
```

No binary/base64 payload in schema.

No remote URL.

---

# 41. AudioTrackV1 — Canonical V1 Model

V1 music/audio is represented as a template-level audio track.

Add root:

```text
audioTracks: AudioTrackV1[]
```

Default:

```text
[]
```

Audio is NOT a visual layer type.

---

# 42. AudioTrackV1 Fields

Required:

```text
id
source
startMs
volume
loop
```

Optional:

```text
endMs
sourceOffsetMs
fadeInMs
fadeOutMs
```

`source` MUST be:

- an audio input binding
- an asset dependency reference compatible with audio

Canonical rules:

```text
startMs         integer >= 0, template-global time
endMs           integer > startMs when present
sourceOffsetMs  integer >= 0, default 0
volume          finite number in [0,1]
loop            explicit boolean
fadeInMs        integer >= 0, default 0
fadeOutMs       integer >= 0, default 0
```

AudioTrack timing uses TEMPLATE-GLOBAL time, unlike layer/keyframe timing which is scene-local.

This distinction must be explicit.

---

# 43. Template-Global Timeline

Define template-global scene start times deterministically.

For scenes:

```text
scene[0] starts at 0
```

Subsequent scene start depends on transition overlap rules defined below.

Audio tracks use this computed template-global timeline.

---

# 44. Transition Semantics — Canonical Decision

V1 transitions overlap adjacent scenes.

A transition from Scene A to Scene B with duration `T` means:

- the last `T` milliseconds of Scene A
- overlap
- the first `T` milliseconds of Scene B

Canonical total template duration:

```text
sum(scene.durationMs) - sum(transition.durationMs)
```

Transitions do NOT add extra time.

---

# 45. Transition Constraints

For adjacent scenes A → B:

```text
0 < transition.durationMs
transition.durationMs <= A.durationMs
transition.durationMs <= B.durationMs
```

For V1, a transition MUST connect adjacent scenes only.

No skipping scenes.

No self transition.

At most one transition exists for each adjacent scene pair.

---

# 46. Scene Global Start Times

Given adjacent overlap transitions:

```text
scene0Start = 0

sceneNStart =
  previousSceneStart
  + previousSceneDuration
  - transition(previous → current).duration
```

If there is no transition between adjacent scenes:

```text
transition duration = 0
```

This formula is canonical for:

- global audio timing
- total template duration
- future preview/export evaluation

---

# 47. DurationVariantV1 — Canonical Complete Map

A duration variant MUST provide a COMPLETE duration map for every scene.

Required:

```text
id
sceneDurationsMs
```

`sceneDurationsMs` MUST contain:

- every scene ID exactly once
- no unknown scene IDs
- no missing scene IDs

Do NOT use partial fallback duration maps in V1.

This removes ambiguity.

---

# 48. Duration Variant Timing Validation

When a duration variant is applied, validation MUST re-evaluate:

- activeRange bounds
- keyframe bounds
- typewriter timing
- transition duration validity
- total template duration
- audioTracks end bounds where relevant

If the variant makes any timing invalid:

> the duration variant is INVALID and MUST be rejected.

Do NOT:

- clip keyframes
- normalize active ranges
- shorten transitions automatically
- silently move audio

No silent timing repair in V1.

---

# 49. Audio and Duration Variants

Audio tracks are template-global.

A duration variant MAY make an audio track exceed the final computed template duration.

If so:

- if `endMs` is present and exceeds template duration → variant invalid
- if `endMs` is absent:
  - audio may play until template end
  - renderer truncates playback at template end
- fadeOutMs must not require playback beyond explicit `endMs` when endMs exists

Document this exact rule.

---

# 50. AspectVariantV1 — Canonical Exact Model

Required fields:

```text
id
canvas
layerOverrides
```

Allowed `id`:

```text
portrait
square
landscape
```

No duplicate aspect IDs.

`canvas` follows CanvasV1.

`layerOverrides` is a map keyed by existing LayerId.

---

# 51. Aspect Override Allowlist

An aspect variant MAY override only:

```text
transform
visible
```

For text layers it MAY additionally override:

```text
fontSize
maxLines
minFontSize
```

No other fields are allowed in V1 aspect overrides.

Do not allow aspect variants to change:

- layer type
- bindings
- dependencies
- animation tracks
- content
- zIndex
- activeRange

Missing override means use base layer value.

---

# 52. Aspect Override Type Safety

Text-only override fields MUST be rejected when applied to non-text layers.

Unknown layer IDs are errors.

Unknown override fields are errors.

---

# 53. TransitionV1 — Exact

Required:

```text
fromSceneId
toSceneId
type
durationMs
easing
```

Allowed type:

```text
fade
slide
wipe
zoom
blur
push
```

Allowed easing uses the same canonical easing enum as animation keyframes.

No optional ambiguous fields unless specified.

---

# 54. EasingV1 — Exact

V1 easing enum:

```text
linear
easeIn
easeOut
easeInOut
```

No arbitrary cubic-bezier in V1.

No spring parameters in Template Schema v1.

Animation presets that need spring-like authoring must compile to supported deterministic schema representation or wait for a future schema version.

---

# 55. Validation Severity — Canonical Decision

Validation severity enum:

```text
error
warning
```

Rules:

- `error` makes the template invalid
- `warning` does NOT make the template invalid

`parseTemplateV1()` MUST fail when one or more `error` results exist.

Warnings may be returned alongside valid parsed output through a validation API.

Do not introduce `info` severity in V1.

---

# 56. Validation API Semantics

Document two canonical entry points.

Recommended behavior:

```text
parseTemplateV1(input)
```

- input: `unknown`
- success: normalized typed TemplateV1
- failure: structured validation errors
- no partial unsafe template returned on failure

and:

```text
validateTemplateV1(input)
```

- returns structured result:
  - valid
  - errors
  - warnings
  - normalized template when valid

Exact TypeScript names may remain these documented names.

Do not let API/Studio invent separate validity rules.

---

# 57. Layer Normative Tables

Update `TEMPLATE_SCHEMA_V1.md` with explicit normative tables or equivalent sections for ALL eight layer variants.

For every field specify:

- field name
- exact type
- required/optional
- canonical default
- constraints
- binding/reference type if applicable

Do not leave any layer section using only "may include" wording.

---

# 58. Effect Parameter Tables

Define exact V1 parameter contracts.

Recommended canonical bounds:

## Glow

```text
color       ColorValueSourceV1
intensity   finite [0,1]
blur        finite [0,500]
```

## Grain

```text
amount      finite [0,1]
seed        integer [0, 2147483647]
```

## DotPattern

```text
color       ColorValueSourceV1
spacing     finite (0,1000]
radius      finite (0,500]
opacity     finite [0,1]
```

## GridPattern

```text
color       ColorValueSourceV1
spacing     finite (0,1000]
lineWidth   finite (0,100]
opacity     finite [0,1]
```

Do not add renderer-specific CSS.

---

# 59. Source Reference Union

Define an exact safe source union.

For image/video/audio/device-screen uses, references MUST be one of the compatible typed forms.

Example conceptual forms:

```json
{ "kind": "input", "inputId": "screenshot1" }
```

```json
{ "kind": "asset", "dependencyId": "asset-bg-001" }
```

No remote URL.

No filesystem path.

Cross-reference validation MUST confirm source/input type compatibility.

Examples:

- ImageLayer cannot bind AudioInput
- VideoLayer cannot bind FontInput
- AudioTrack cannot bind ImageInput

---

# 60. SemVer Rule

Use exact SemVer for:

```text
templateVersion
dependency.version
```

Document a maintained SemVer parser/validator or exact grammar choice for implementation.

No version ranges.

`schemaVersion` remains the separate fixed schema enum `"1.0"`.

---

# 61. Defensive Limits — Make Constants Normative

The existing recommended limits must become the canonical initial Phase 1 limits unless there is a specific blocker.

Use:

```text
serialized template <= 1 MiB
scenes <= 50
total layers <= 500
inputs <= 100
tags <= 50
animation tracks per layer <= 32
keyframes per track <= 500
transitions <= 100
audio tracks <= 16
aspect variants <= 3
duration variants <= 20
total computed duration <= 120000 ms
```

Also define bounded lengths for:

```text
IDs <= 128 chars
labels <= 120 chars
names <= 120 chars
description <= 1000 chars
```

If Codex finds a technical contradiction, report before changing these.

---

# 62. Template Size Validation

Clarify that the 1 MiB limit applies to the UTF-8 serialized JSON representation used for ingestion/persistence validation.

Do not estimate size only by object-count heuristics.

Implementation may validate byte length before or during parsing where practical.

---

# 63. Duration-Variant Total Duration

For every duration variant, compute total duration using the same overlap formula:

```text
sum(variant scene durations) - sum(transition durations)
```

Transitions themselves are not automatically rescaled.

If a transition becomes invalid against a shorter scene duration:

- reject the duration variant

Do not auto-scale transitions.

---

# 64. Base Template Total Duration

The base template total duration uses base scene durations and transition overlap.

Validate:

```text
total duration > 0
total duration <= 120000 ms
```

---

# 65. Audio Track IDs

Audio track IDs must be unique within template.

Audio track count max 16.

Audio tracks are not part of scene `layers[]`.

They are root-level timeline media.

---

# 66. Audio Volume / Fade

Canonical defaults:

```text
sourceOffsetMs → 0
fadeInMs       → 0
fadeOutMs      → 0
```

`volume` and `loop` are REQUIRED and explicit.

Do not default `loop` silently in normalized output.

Persist explicit `loop`.

---

# 67. Audio Track Timing Bounds

Rules:

```text
startMs <= computed template duration
endMs <= computed template duration when present
fadeInMs <= effective audio track duration
fadeOutMs <= effective audio track duration
```

If startMs equals total duration, the track has zero useful playback and MUST be rejected.

---

# 68. Component Decision Propagation

Update ALL Phase 1 documentation sections that currently imply `component` is a persisted runtime Template Schema dependency.

Canonical Phase 1 rule:

> Components are versioned authoring-library entities that expand to concrete canonical layers before template persistence.

Do not accidentally remove Component Library versioning from the broader Architecture.

Only remove component as a runtime schema dependency.

---

# 69. Phase 1 Plan — Audio Must Be Explicit

Update `PHASE_1_TEMPLATE_SCHEMA.md`.

Task 2 MUST include:

```text
AudioInputV1
```

without "if required".

Add audio-track implementation to an explicit task.

Recommended placement:

```text
Task 7 — Transitions, Aspect Variants, Duration Variants & Audio Timeline
```

or add a dedicated small task before dependencies.

Keep task sizes reasonable.

---

# 70. Phase 1 Plan — Component Rule

Update the Phase 1 plan to state:

- no runtime component dependency is implemented
- component expansion is outside Template Schema Phase 1 implementation
- only font/device/asset runtime dependencies are modeled

Do not implement Template Studio component expansion during Phase 1.

---

# 71. Phase 1 Task 11 — Add Explicit Section

Add a dedicated section:

```text
# Task 11 — Final Schema Audit & Phase 1 Closure
```

It must require:

- full schema-spec audit
- fixture audit
- package dependency audit
- full root verification
- no Scene Engine implementation
- CURRENT_STATE update
- exact final decision:
  - PHASE 1 COMPLETE
  - PHASE 1 NOT COMPLETE

Do not leave Task 11 only in the summary list.

---

# 72. Update Acceptance Checklist

Update the final acceptance criteria to include explicitly:

```text
[ ] audio input modeled
[ ] root-level audioTracks modeled
[ ] transition overlap semantics documented
[ ] duration variants use complete scene maps
[ ] invalid variants are rejected without normalization
[ ] runtime dependencies are font/device/asset only
[ ] reusable components are authoring-time expanded
[ ] single-parent groups enforced
[ ] z-index tie uses scene array order
[ ] typewriter typed persisted representation exists
[ ] validation severity semantics are defined
```

---

# 73. Update Security Fixtures Plan

Add invalid fixtures for:

- runtime `component` dependency
- remote audio URL
- AudioTrack bound to wrong input type
- duration variant missing a scene
- duration variant with unknown scene
- duration variant invalidating a keyframe
- transition longer than adjacent scene
- unsorted keyframes
- multiple groups parenting same child
- aspect override using forbidden field
- wrong dependency type for font/device/asset reference

---

# 74. Keep Scene Engine Out

Do not implement or specify interpolation algorithms beyond the contract needed for validation.

Phase 1 docs may state future required behavior, but MUST NOT define renderer implementation details.

Do not add:

- React rendering
- canvas drawing
- CSS rules
- FFmpeg timing
- frame loops

to Template Schema implementation tasks.

---

# 75. CURRENT_STATE

Update `docs/plans/CURRENT_STATE.md` only to reflect documentation status.

Recommended state after successful documentation fixes:

```text
Current Phase:
Phase 1 — Documentation Preparation

Implementation:
Not started

Documentation:
TEMPLATE_SCHEMA_V1.md hardened after pre-implementation review.
PHASE_1_TEMPLATE_SCHEMA.md updated.

Next:
Re-run Phase 1 documentation review.
```

Do NOT mark Phase 1 implementation started.

---

# 76. docs/index.md

Verify both Phase 1 docs remain:

```text
AVAILABLE
```

No status downgrade is needed.

---

# 77. No Code Changes

This task must modify only documentation files required to resolve the review.

Expected files are primarily:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
docs/plans/CURRENT_STATE.md
```

Possibly `docs/index.md` only if status/reference text requires correction.

Do NOT modify:

- packages/template-schema source
- package manifests
- tests
- migrations
- application code

---

# 78. Final Documentation Audit

Before completing this task, verify that the previous review's findings are all addressed:

## Blocker 1
Canonical root/input/layer/binding/aspect contracts are normative.

## Blocker 2
Timing/transition/duration semantics have one meaning.

## Blocker 3
Dependency/component model is complete and exact.

## Blocker 4
Audio/music has a typed template model.

## Medium 1
Group/z-index deterministic decisions are fixed.

## Medium 2
Typewriter persisted representation is fixed.

## Medium 3
Validation severity semantics are fixed.

## Low 1
Task 11 has a dedicated section.

---

# Completion Report

Report:

## Documents Changed

List documentation files modified.

## Canonical Decisions

Summarize the final decisions for:

- root contract
- layer contract
- timing
- transitions
- duration variants
- dependencies
- components
- audio
- groups/z-index
- typewriter
- validation severity

## Previous Findings

For each previous finding report:

- CLOSED
- PARTIALLY CLOSED
- OPEN

No implementation work should be reported.

## Known Issues

List any remaining ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 1 documentation review.**

or

**Documentation fixes incomplete. Do not re-run review yet.**

Do not begin Phase 1 implementation.
