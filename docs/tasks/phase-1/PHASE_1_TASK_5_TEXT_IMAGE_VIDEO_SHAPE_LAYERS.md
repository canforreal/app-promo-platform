# Codex Task — Phase 1 / Task 5
## Text, Image, Video & Shape Layer Contracts

Phase 1 Tasks 1–4 are complete.

Implement only:

**Phase 1 — Task 5: Text / Image / Video / Shape Layers**

Do not begin Task 6.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
7. current `packages/template-schema` implementation and tests

Read Product Spec only if a direct layer requirement needs confirmation.

Do not load unrelated documentation.

---

# Current State

Completed:

```text
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
Task 3 — Inputs, Bindings and Theme Tokens
Task 4 — Scene and Common Layer Foundation
```

Task 4 deliberately did NOT expose final:

```text
SceneV1
LayerV1
```

because concrete layers and animations were not yet complete.

Task 5 must preserve that incremental-safety design.

---

# Goal

Implement the canonical renderer-neutral contracts for:

```text
text
image
video
shape
```

This task must deliver:

- Text layer concrete payload contract
- Image layer concrete payload contract
- Video layer concrete payload contract
- Shape layer concrete payload contract
- canonical media source references used by these layers
- typography enums/validation
- text overflow rules
- typed typewriter persisted model if assigned to TextLayer by the canonical spec
- image fit/mask rules
- video playback metadata
- shape fill/stroke rules
- strict validation and tests

Do NOT implement:

- device
- card
- effect
- group
- animations/keyframes
- final LayerV1 union
- final SceneV1
- Scene Engine

---

# 1. Canonical Documentation Is Authoritative

`docs/architecture/TEMPLATE_SCHEMA_V1.md` already passed final review.

Follow it exactly.

Do not invent:

- missing enums
- alternative source representations
- CSS-specific fields
- arbitrary renderer options

If the canonical document unexpectedly lacks an exact field type, enum or bound required for implementation:

- STOP
- report the contradiction
- do not silently decide it in code

---

# 2. Safe Incremental Composition

Task 4 provides the common-layer foundation/factory.

Task 5 must compose concrete layer payloads with that foundation safely.

Because canonical final layers also include:

```text
animations
```

and animations belong to Task 7:

> Task 5 MUST NOT claim to expose the final complete `LayerV1` union.

Use one of these safe approaches:

- concrete payload schemas + composition helpers
- clearly named layer-foundation schemas
- internal schemas that Task 7 can extend with animations

Do NOT solve this with:

```text
animations: unknown[]
animations: any[]
```

---

# 3. No Final SceneV1 Yet

Concrete layer types are still incomplete until:

- Task 6 adds device/card/effect/group
- Task 7 adds animations

Therefore do not expose a final complete `SceneV1` parser yet.

No permissive `layers` placeholder.

---

# 4. Canonical Media Source Reference

Implement the canonical safe source union used by image/video layers.

It must contain only structured references such as the exact canonical forms:

```json
{ "kind": "input", "inputId": "..." }
```

or:

```json
{ "kind": "asset", "dependencyId": "..." }
```

Follow the exact field names in `TEMPLATE_SCHEMA_V1.md`.

No:

- URL
- filesystem path
- base64
- data URL
- arbitrary string source

---

# 5. Input Source Structural Validation

For:

```text
kind="input"
```

validate:

- canonical input ID syntax
- strict object shape

Task 5 does NOT yet perform document-wide proof that the referenced input:

- exists
- has the correct input type

That belongs to Task 9.

---

# 6. Asset Source Structural Validation

For:

```text
kind="asset"
```

validate:

- canonical DependencyId syntax
- strict object shape

Task 5 does NOT yet prove that:

- dependency exists
- dependency type is `asset`
- asset mediaType is compatible

Those checks belong to Task 9.

---

# 7. No Remote Sources

Explicit regression coverage must reject attempts to place direct remote source values or unsupported source fields into image/video models.

Template Schema stores managed references only.

---

# 8. Text Layer Contract

Implement the exact canonical TextLayer payload.

Required fields in addition to Task 4 common layer fields:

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
fontInputId
maxLines
minFontSize
textReveal
```

Use the exact canonical names/types from the reviewed schema.

---

# 9. Text Content Binding

`content` must use the canonical string value-source contract.

Use only the binding kinds allowed by the canonical schema for text content.

Expected V1 behavior should remain explicit and non-executable.

Do not accept:

```text
{{appName}}
${appName}
JavaScript
HTML expressions
```

as a binding language.

---

# 10. Text Font Fallback

Every text layer MUST contain:

```text
fontDependencyId
```

Rules:

- required
- valid DependencyId syntax
- represents canonical template fallback font
- document-wide existence/type validation deferred to Task 9

Do not make this field optional.

---

# 11. Text Font Input Override

Optional:

```text
fontInputId
```

Rules:

- valid canonical input ID syntax
- later Task 9 verifies it references a FontInputV1

Do not implement project custom-font ownership/entitlement here.

The canonical boundary remains:

```text
template fallback = fontDependencyId
project override = fontInputId-resolved project font
```

---

# 12. Font Runtime Boundary

Do NOT add:

- font URL
- browser/system fallback
- local filesystem path
- uploaded font bytes
- custom-font dependency in `dependencies[]`

Template rendering must eventually have deterministic fallback through `fontDependencyId`.

---

# 13. fontSize

Implement the exact canonical type/bounds.

At minimum:

- finite number
- greater than 0

Use any documented upper bound exactly.

Do not invent CSS units.

Persist numeric logical design units only.

---

# 14. fontWeight

Allowed V1 values only:

```text
100
200
300
400
500
600
700
800
900
```

Reject:

```text
normal
bold
550
0
1000
```

unless canonical docs explicitly say otherwise.

---

# 15. lineHeight

Implement as canonical finite numeric value.

At minimum:

```text
> 0
```

Follow any exact documented maximum.

Do not store CSS strings such as:

```text
"1.5em"
"normal"
```

---

# 16. letterSpacing

Finite numeric logical value.

No CSS units.

Reject NaN/Infinity.

Follow any canonical bound.

---

# 17. textAlign

Allowed:

```text
left
center
right
```

No justify unless canonical docs explicitly include it.

---

# 18. verticalAlign

Allowed:

```text
top
middle
bottom
```

No renderer-specific values.

---

# 19. Text Color

Use canonical `ColorValueSourceV1`.

It must safely support the allowed V1 source kinds for colors.

Expected sources include:

- static canonical `#RRGGBB`
- input binding
- theme token binding

Do not duplicate color parsing.

Reuse Task 3 color/binding foundation.

---

# 20. Text Overflow

Allowed:

```text
shrink
clip
ellipsis
```

Implement exact canonical conditional rules.

Required rule:

If:

```text
overflow = "shrink"
```

then:

```text
minFontSize
```

MUST be present.

If overflow is NOT `shrink`:

```text
minFontSize
```

MUST be absent.

No silent removal.

---

# 21. maxLines

Optional.

Rules:

```text
integer
1..50
```

Follow canonical docs exactly.

---

# 22. minFontSize

When required by `overflow="shrink"`:

- finite
- greater than 0
- must not exceed `fontSize`

If canonical docs define additional bounds, follow them.

Do not auto-correct invalid values.

---

# 23. Typewriter / textReveal

The reviewed canonical schema selected a typed persisted representation.

If `TEMPLATE_SCHEMA_V1.md` assigns `textReveal` to TextLayer in V1, implement it in Task 5.

Canonical persisted form is conceptually:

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

Follow the exact canonical structure.

---

# 24. Typewriter Timing

`startMs` is:

```text
scene-local absolute integer milliseconds
```

Task 5 validates structural/local rules only.

Validation that `startMs` fits the actual owning scene duration may be completed later with full scene context.

Do not create frame indices.

---

# 25. Typewriter Rate

`charactersPerSecond`:

- finite
- greater than 0
- bounded exactly as canonical docs specify

If the canonical document does not contain the promised exact bound:

- STOP
- report the documentation gap
- do not invent the maximum

---

# 26. Typewriter Cursor

Follow exact canonical conditional behavior.

If:

```text
cursor.enabled = true
```

then `blinkIntervalMs` must satisfy the canonical requirement.

If disabled, follow the canonical rule on whether `blinkIntervalMs` must be absent.

Strict validation only.

Do not implement visual blinking.

---

# 27. No Per-Character Keyframes

Do NOT compile typewriter into persisted keyframes.

Canonical schema keeps typed `textReveal`.

Template Engine will evaluate it later.

---

# 28. Image Layer Contract

Implement the exact canonical ImageLayer payload.

Required:

```text
source
fit
```

Optional fields per canonical schema may include:

```text
borderRadius
mask
```

Follow exact documented types and bounds.

Do not invent image-processing parameters.

---

# 29. Image Source

Image source uses canonical managed source reference.

Structural validation only in Task 5.

Task 9 later confirms:

- input source references ImageInput
- asset source references compatible image asset

Do not perform external lookup.

---

# 30. Image Fit

Allowed only:

```text
cover
contain
fill
```

Reject arbitrary CSS `object-fit` strings.

---

# 31. Image Border Radius

If canonical schema includes:

```text
borderRadius
```

implement exact numeric rules.

Use renderer-neutral logical units.

Finite and non-negative.

Follow documented maximum if present.

No CSS strings such as `"20px"`.

---

# 32. Image Mask

Implement only canonical safe mask forms.

Potential reviewed values include:

```text
roundedRect
circle
deviceScreen
```

Follow the exact normative structure from the document.

Do NOT allow:

- arbitrary SVG
- path commands
- shader code
- HTML/CSS clip-path expressions

If mask parameters are normatively defined, implement them exactly.

---

# 33. Video Layer Contract

Implement exact canonical VideoLayer payload.

Required:

```text
source
fit
```

Optional with canonical defaults:

```text
startOffsetMs → 0
loop          → false
muted         → true
```

No other playback fields unless the canonical document defines them.

---

# 34. Video Source

Uses the same safe managed source model.

Task 9 later confirms compatibility with:

- VideoInput
- video AssetDependencyV1

Do not inspect media files.

---

# 35. Video Fit

Allowed:

```text
cover
contain
fill
```

Same canonical fit enum as image.

Prefer one reusable enum/schema rather than duplicate drift.

---

# 36. startOffsetMs

Meaning:

> offset into the source media, not scene timing.

Rules:

- integer
- >= 0
- finite
- canonical bound if documented

Do not confuse with:

```text
activeRange.startMs
```

The layer's scene visibility/timing remains controlled by active range.

---

# 37. loop

Boolean.

Canonical default:

```text
false
```

No string coercion.

---

# 38. muted

Boolean.

Canonical default:

```text
true
```

Do not implement audio mixing here.

---

# 39. Shape Layer Contract

Implement canonical ShapeLayer payload.

Required:

```text
shape
fill
```

Allowed shape enum:

```text
rectangle
ellipse
line
```

Optional canonical fields:

```text
stroke
strokeWidth
cornerRadius
```

Follow exact reviewed contract.

---

# 40. Shape Fill

Use canonical `ColorValueSourceV1`.

No arbitrary CSS.

No gradient unless canonical V1 explicitly defines one.

Do not invent gradient support.

---

# 41. Shape Stroke

If present:

```text
stroke
```

uses canonical color value source.

`strokeWidth` follows canonical numeric rules.

If canonical docs require strokeWidth only when stroke exists, enforce it exactly.

Do not guess if docs specify differently.

---

# 42. strokeWidth

Finite numeric logical value.

At minimum:

```text
>= 0
```

Follow canonical upper bound if defined.

No `"2px"` strings.

---

# 43. cornerRadius

Canonical rule:

- allowed only for `shape="rectangle"`
- rejected on ellipse
- rejected on line

Use canonical numeric bounds.

Do not silently ignore it.

---

# 44. Shape-Specific Refinements

Implement structural/semantic rules available entirely inside one ShapeLayer.

Examples:

- rectangle may use cornerRadius
- non-rectangle cannot
- invalid enum rejected

Do not wait until Task 9 for purely local rules.

---

# 45. Common Layer Composition

Compose each Task 5 layer with Task 4 common-layer foundation.

Every composed concrete layer must therefore require:

```text
id
type
transform
```

and support safe common fields:

```text
visible
locked
zIndex
opacity
name
activeRange
```

with Task 4 defaults.

Do not duplicate common validation manually per layer.

---

# 46. Concrete Type Literals

Use exact type literal for each concrete layer:

```text
text
image
video
shape
```

No arbitrary string type.

No aliases.

---

# 47. animations Boundary

Do not accept `animations` yet unless Task 7's real animation schema already exists—which it should not.

Task 5 concrete-layer foundation must remain clearly incomplete relative to final canonical layer.

Do not expose a full final layer name if it would imply animation validation is complete.

---

# 48. Safe Naming

Prefer naming that accurately reflects incremental status.

Examples are conceptual only:

```text
TextLayerCoreV1
ImageLayerCoreV1
VideoLayerCoreV1
ShapeLayerCoreV1
```

or:

```text
createTextLayerBaseSchema(...)
```

Use repository conventions.

The key requirement:

> callers must not mistake Task 5 schemas for final complete LayerV1 if animations are still absent.

---

# 49. Four-Layer Union Foundation

You may create a strict union for the four Task 5 concrete layer foundations for test/composition purposes.

If exposed, name it so it cannot be confused with final all-eight `LayerV1`.

Do not add placeholders for Task 6 layer types.

Unknown types must fail.

---

# 50. No Scene Layers Yet Unless Fully Safe

Do not attach incomplete Task 5 four-layer union into a public final `SceneV1`.

Scene finalization must wait until all eight layer types and animation field are available.

No incomplete scene parser under canonical final name.

---

# 51. Local ActiveRange Context

If Task 5 provides a test-only/construction helper that combines a concrete layer with a specific scene duration, reuse Task 4 active-range context validation.

Do not duplicate timing logic.

This is optional if the package architecture keeps context validation separate until Task 9.

---

# 52. Validation Codes

Add stable validation codes for Task 5 failures where needed.

Examples conceptually:

```text
invalid_text_layer
invalid_font_weight
invalid_text_overflow
missing_min_font_size
unexpected_min_font_size
invalid_text_reveal
invalid_media_source
invalid_image_fit
invalid_mask
invalid_video_offset
invalid_shape
invalid_corner_radius
```

Follow existing code conventions.

Do not make callers parse English messages.

---

# 53. Strict Validation

Every Task 5 object must reject unknown fields.

This includes:

- source variants
- textReveal
- cursor
- masks
- layer payloads

No passthrough.

---

# 54. Plain JSON

All persisted structures remain plain JSON-compatible.

No:

- URL objects
- Date
- RegExp
- Map/Set
- classes
- functions

---

# 55. No Renderer Fields

Do not add:

- CSS strings
- DOM attributes
- React names
- canvas filter strings
- FFmpeg options

Schema remains renderer-neutral.

---

# 56. No Media Inspection

Do not:

- open image/video files
- probe duration
- inspect codec
- generate thumbnails

Task 5 validates references/contracts only.

---

# 57. No Dependency Lookup

Do not query whether dependency IDs actually exist.

Task 9 cross-reference validation handles template-document references.

Application-level catalog existence comes later.

---

# 58. No Input Lookup

Do not prove source `inputId` exists or matches image/video type in individual schema parsing.

Task 9 does that with whole-template context.

---

# 59. Required Tests — Media Source

Test:

- valid input source
- valid asset source
- invalid kind
- invalid inputId
- invalid dependencyId
- unknown field
- remote URL-like unsupported source shape rejected
- filesystem-path-like unsupported source shape rejected

---

# 60. Required Tests — Text Layer

Test at minimum:

- valid minimal canonical text layer foundation
- required fields
- common defaults inherited
- content static source
- content input source if canonical
- invalid content source kind
- valid fallback fontDependencyId
- invalid fontDependencyId syntax
- valid optional fontInputId
- invalid fontInputId syntax
- every allowed fontWeight
- invalid fontWeight
- valid fontSize
- invalid zero/negative/NaN/Infinity
- lineHeight validation
- letterSpacing finite
- textAlign enum
- verticalAlign enum
- static/input/theme color source structures
- overflow values
- shrink requires minFontSize
- minFontSize forbidden for non-shrink
- minFontSize > fontSize rejected
- maxLines bounds
- unknown fields rejected

---

# 61. Required Tests — Typewriter

If canonical TextLayer includes textReveal now, test:

- valid typewriter
- startMs=0
- negative start rejected
- non-integer start rejected
- positive charactersPerSecond
- zero/negative rate rejected
- upper bound behavior
- cursor enabled valid
- cursor enabled missing blink interval rejected if required
- disabled-cursor rule
- unknown reveal type rejected
- unknown fields rejected

Do not test rendering.

---

# 62. Required Tests — Image Layer

Test:

- valid image layer
- input source
- asset source
- fit cover/contain/fill
- invalid fit
- border radius boundaries
- valid masks
- invalid mask
- arbitrary SVG/path mask rejected
- unknown field rejected
- common defaults preserved

---

# 63. Required Tests — Video Layer

Test:

- valid video layer
- input source
- asset source
- fit enum
- startOffsetMs default 0
- loop default false
- muted default true
- invalid negative offset
- floating offset rejected
- wrong primitive types rejected
- unknown field rejected
- common defaults preserved

---

# 64. Required Tests — Shape Layer

Test:

- rectangle valid
- ellipse valid
- line valid
- invalid shape rejected
- fill static/input/theme forms
- optional stroke
- strokeWidth valid/invalid
- rectangle cornerRadius valid
- ellipse cornerRadius rejected
- line cornerRadius rejected
- unknown field rejected
- common defaults preserved

---

# 65. Required Tests — Four-Layer Discrimination

If a Task 5 four-layer union helper exists:

- text narrows correctly
- image narrows correctly
- video narrows correctly
- shape narrows correctly
- device/card/effect/group rejected by this Task 5-only union
- unknown type rejected

Do not interpret rejection here as saying future canonical types are invalid globally; this helper is Task-5 scoped.

Name it accordingly.

---

# 66. Regression Tests

All Tasks 1–4 tests must remain green.

Do not weaken:

- root strictness
- dependencies
- inputs
- theme tokens
- scene foundation
- transforms
- common layer rules
- active range

---

# 67. File Organization

Prefer focused modules such as:

```text
src/
  media-source.ts
  text-layer.ts
  image-layer.ts
  video-layer.ts
  shape-layer.ts
```

or equivalent.

Follow existing package conventions.

Keep `index.ts` as deliberate exports.

---

# 68. Public API

Expose stable building blocks needed for later composition.

Likely public types/helpers may include:

```text
managed media source type
text layer payload/foundation
image layer payload/foundation
video layer payload/foundation
shape layer payload/foundation
fit enum/schema
text alignment enums
text overflow enum
text reveal model
shape enum
mask model
```

Do not export fake final:

```text
LayerV1
SceneV1
TemplateV1
```

---

# 69. No New Third-Party Dependencies

Use existing Zod and package utilities.

Do not add:

- media parser
- CSS parser
- font library
- SVG parser
- animation library

---

# 70. No Database / Storage / Queue Changes

Do not modify:

```text
packages/database
packages/storage
packages/queue
apps/worker
```

No migrations.

No file IO.

---

# 71. Task 6 Boundary

Task 6 owns:

```text
device
card
effect
group
```

Do not implement any of them now.

Do not create empty placeholders.

---

# 72. Task 7 Boundary

Task 7 owns:

- animation tracks
- keyframes
- easing
- animatable-property allowlist
- final `animations` validation/composition

Do not implement those now.

Typewriter is not generic animation if the canonical schema defines it as TextLayer `textReveal`; implement only that typed text model.

---

# 73. Task 8 Boundary

Do not implement:

- transitions
- aspect variants
- duration variants
- audioTracks

---

# 74. Task 9 Boundary

Do not implement document-wide checks such as:

- source input exists
- source input type compatible
- dependency exists
- asset mediaType compatible
- fontDependencyId references font dependency
- fontInputId references FontInput
- theme token references throughout all layers

Those belong to Task 9.

---

# 75. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run template-schema package tests directly.

Report exact counts.

---

# 76. CURRENT_STATE

After successful verification update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

```text
Current Phase:
Phase 1 — In Progress

Completed:
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
Task 3 — Inputs, Bindings and Theme Tokens
Task 4 — Scene and Common Layer Foundation
Task 5 — Text/Image/Video/Shape Layers

Next:
Task 6 — Device/Card/Effect/Group Layers
```

Also record:

- four layer contracts
- media source model
- typography/overflow behavior
- typewriter model if implemented
- image/video fit behavior
- shape constraints
- incremental safety
- tests/results

Do not mark Phase 1 complete.

---

# 77. Canonical Documentation

Do not casually modify `TEMPLATE_SCHEMA_V1.md`.

If implementation discovers a real contradiction:

- stop
- report it
- do not silently reinterpret it

---

# 78. Git Safety

Do not commit generated artifacts or secrets.

Do not push.

---

# 79. Completion Gate

Task 5 is complete only if:

```text
[ ] canonical managed media source foundation implemented
[ ] Text layer concrete contract implemented
[ ] required fallback fontDependencyId enforced
[ ] optional fontInputId modeled
[ ] typography enums/rules implemented
[ ] text overflow/minFontSize rules implemented
[ ] ColorValueSource reused safely
[ ] typed textReveal/typewriter implemented if canonical Task 5 field
[ ] Image layer concrete contract implemented
[ ] image fit implemented
[ ] safe mask model implemented exactly as documented
[ ] Video layer concrete contract implemented
[ ] video defaults implemented
[ ] Shape layer concrete contract implemented
[ ] shape local refinements implemented
[ ] Task 4 common-layer composition reused
[ ] strict validation enabled
[ ] no remote/filesystem/base64 source added
[ ] no final unsafe LayerV1 exposed
[ ] no final unsafe SceneV1 exposed
[ ] no animations placeholder added
[ ] no future layer placeholders added
[ ] Tasks 1–4 regressions pass
[ ] Task 5 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 80. Completion Report

Report exactly:

## Changed

List important files.

## Text Layer

Report:

- required fields
- font fallback/override boundary
- typography enums/rules
- overflow behavior
- typewriter/textReveal behavior if implemented

## Image Layer

Report:

- source model
- fit
- border radius
- mask model

## Video Layer

Report:

- source model
- fit
- startOffset
- loop/muted defaults

## Shape Layer

Report:

- shape enum
- fill/stroke
- corner-radius rule

## Source Security

Confirm:

- no remote URL
- no filesystem path
- no base64/data URL
- no executable expression source

## Incremental Safety

Confirm:

- no final LayerV1
- no final SceneV1
- no unknown[]/any future placeholders
- animations remain Task 7

## Tests

Report template-schema test count and full repository test count.

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes; ideally none.

## Scope Check

Confirm these were NOT implemented:

- DeviceLayer
- CardLayer
- EffectLayer
- GroupLayer
- generic animations/keyframes/easing
- transitions
- aspect variants
- duration variants
- audioTracks
- document-wide cross-reference validation
- Scene Engine

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 5 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 5 complete. Task 6 may begin.**

or:

**Phase 1 Task 5 incomplete. Do not begin Task 6.**

Do not begin Task 6 automatically.
