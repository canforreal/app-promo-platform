# Codex Task — Phase 2 / Task 1
## Template Engine Package & Scene Graph Contract Foundation

Phase 2 documentation has passed the final pre-implementation audit.

Final review result:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0

Phase 2 implementation may begin.
```

Implement only:

**Phase 2 — Task 1: Package & Scene Graph Contract Foundation**

Do not begin Task 2.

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
8. current `packages/template-engine` workspace/package placeholder
9. `packages/template-schema` public API only as required for type/import integration

Do not load unrelated billing, SEO, renderer, deployment, admin or product documentation.

---

# Current State

Completed:

```text
Phase 0 — Foundation
Phase 1 — Template Schema V1
```

Canonical Phase 1 public APIs already exist:

```text
TemplateV1
parseTemplateV1()
validateTemplateV1()
```

Phase 2 implementation has NOT started before this task.

Canonical Scene Engine documentation is complete and reviewed.

---

# Goal

Activate:

```text
packages/template-engine
```

and implement the stable renderer-neutral Scene Graph contract foundation.

Task 1 MUST deliver:

- package activation
- dependency on `@app-promo/template-schema`
- Scene Graph version constant
- engine-owned validated string aliases
- `Matrix2DV1`
- exact resolved reference contracts
- exact common resolved visual-node base
- exact seven-variant resolved visual-node union
- `ResolvedActiveSceneV1`
- `ResolvedTransitionV1`
- `ResolvedAudioTrackV1`
- exact `ResolvedSceneGraphV1`
- Template Engine public result/error foundation
- strict runtime validation schemas for Scene Graph/result contracts where appropriate
- JSON-compatibility tests
- architecture/import-boundary tests
- no actual compile/resolve logic yet

Do NOT implement runtime input resolution, timeline compilation, animation sampling, group flattening or rendering.

---

# 1. Canonical Package

Use the existing workspace:

```text
packages/template-engine
```

Do not create a duplicate package.

Expected package name should follow repository conventions, conceptually:

```text
@app-promo/template-engine
```

Inspect the existing workspace before changing package metadata.

---

# 2. Allowed Package Dependency

Task 1 may depend on:

```text
@app-promo/template-schema
```

Use the workspace dependency convention already used by the repository.

A lightweight existing validation dependency may be reused only if already justified by repository conventions.

Prefer reusing:

```text
zod
```

if runtime schema validation is useful.

Do not add a second schema-validation library.

---

# 3. Forbidden Dependencies

`packages/template-engine` MUST NOT depend on:

```text
@app-promo/scene-renderer
@app-promo/database
@app-promo/storage
@app-promo/queue
@app-promo/billing
apps/web
apps/api
apps/worker
react
next
fastify
pg
FFmpeg wrappers
browser rendering libraries
DOM libraries
Canvas/WebGL libraries
```

No circular dependencies.

---

# 4. Dependency Direction

Canonical:

```text
@app-promo/template-schema
        ↓
@app-promo/template-engine
        ↓
future @app-promo/scene-renderer
```

Task 1 must preserve this direction.

Do not import renderer code.

---

# 5. Scene Graph Version

Implement/export:

```text
SCENE_GRAPH_VERSION = "1.0"
```

Also expose the exact Scene Graph version type if appropriate:

```text
SceneGraphVersionV1 = "1.0"
```

This is separate from:

```text
Template Schema version
templateVersion
```

Do not reuse the schema version constant.

---

# 6. EngineIdentifierV1

Implement an engine-owned validated string type/schema:

```text
EngineIdentifierV1
```

Canonical lexical behavior:

> Same canonical identifier lexical constraints as Template Schema V1.

Do not assume Template Schema exports a type with this exact name.

Reuse its public validator/schema only if actually exported and suitable.

Otherwise implement the same lexical constraints inside Template Engine without creating divergent behavior.

At minimum:

- non-empty
- max 128 chars
- conservative canonical identifier charset
- no whitespace
- no path separators
- no traversal syntax

---

# 7. EngineExactSemVerV1

Implement engine-owned exact SemVer validation/type:

```text
EngineExactSemVerV1
```

Rules:

- exact SemVer 2.0.0
- no ranges
- no `latest`
- no `1.0`
- no `^1.0.0`
- no `~1.0.0`

If Template Schema exports a reusable exact-SemVer validator, reuse it.

Do not create inconsistent SemVer behavior.

---

# 8. DeclaredThemeTokenNameV1

Define the TYPE contract:

```text
DeclaredThemeTokenNameV1
```

Task 1 owns only the nominal/string contract foundation.

Semantic validation that a token is actually declared in a specific `TemplateV1.themeTokens` map belongs to Task 2 runtime resolution.

Do not falsely claim standalone schema validation can prove template membership without template context.

Document/export the type so Task 2 can add contextual validation.

---

# 9. ResolvedVisualNodeTypeV1

Implement exact literal union:

```text
"text"
| "image"
| "video"
| "shape"
| "device"
| "card"
| "effect"
```

No:

```text
group
audio
component
custom
html
```

---

# 10. Matrix2DV1 — Exact JSON Shape

Implement:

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

All fields:

```text
finite number
```

Strict object.

No unknown fields.

---

# 11. Matrix Mathematical Contract

Code comments/tests should preserve the canonical meaning:

```text
| a  c  tx |
| b  d  ty |
| 0  0   1 |
```

Column-vector convention:

```text
x' = a*x + c*y + tx
y' = b*x + d*y + ty
```

Task 1 does NOT yet implement transform composition math.

Do not add matrix multiplication helpers unless they are strictly required for contract testing.

Transform math belongs to Task 6.

---

# 12. Resolved Local Geometry

Every renderable resolved node MUST contain:

```text
width
height
```

Rules:

```text
finite
> 0
```

Canonical local bounds:

```text
[0,width] × [0,height]
```

These are not encoded in `Matrix2DV1`.

---

# 13. Common Resolved Visual Node Base

Implement exact common base:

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

Rules:

```text
width  finite > 0
height finite > 0
opacity finite [0,1]
blur finite [0,500]
```

`blur` is always present.

No optional common blur.

---

# 14. No Public Group Node

Do NOT implement:

```text
ResolvedGroupNodeV1
```

GroupLayer is flattened by Template Engine in Task 6.

The Scene Renderer contract receives no group node.

Add an explicit regression test ensuring `"group"` cannot validate as a resolved visual-node type.

---

# 15. ResolvedFontRefV1

Implement exact strict union:

```text
ResolvedFontRefV1 =
  | {
      source: "templateDependency"
      dependencyId: EngineIdentifierV1
      resourceId: EngineIdentifierV1
      version: EngineExactSemVerV1
    }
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

No:

- URL
- filesystem path
- CSS family string
- raw font bytes

---

# 16. RuntimeMediaRefV1 Contract

Task 1 may define the shared renderer-neutral identity contract needed by resolved media nodes:

```text
RuntimeMediaRefV1 {
  mediaId: EngineIdentifierV1
  mediaType: "image" | "video" | "audio"
}
```

This does NOT implement runtime input resolution.

Task 2 will use the same type.

No URL/path/raw bytes.

---

# 17. ResolvedMediaSourceV1

Implement exact union:

```text
ResolvedMediaSourceV1 =
  | {
      source: "templateAsset"
      dependencyId: EngineIdentifierV1
      resourceId: EngineIdentifierV1
      version: EngineExactSemVerV1
      mediaType: "image" | "video" | "audio"
    }
  | {
      source: "runtimeMedia"
      media: RuntimeMediaRefV1
    }
```

Strict union.

No arbitrary source kind.

---

# 18. ResolvedDeviceRefV1

Implement:

```text
ResolvedDeviceRefV1 {
  dependencyId: EngineIdentifierV1
  resourceId: EngineIdentifierV1
  version: EngineExactSemVerV1
}
```

Strict.

No markup/path/URL.

---

# 19. Resolved Image Mask

Implement the exact resolved representation corresponding to canonical Template Schema image masks.

Use the canonical V1 mask set already defined by Template Schema.

Do not invent renderer-specific mask types.

If the existing schema uses:

```text
roundedRect
circle
```

use exactly those forms and fields.

If a mask field is not applicable:

```text
mask: null
```

per canonical Scene Graph policy.

---

# 20. ResolvedTextNodeV1

Implement exact strict node:

Common base plus:

```text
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
color: canonical "#RRGGBB"
overflow: "shrink"|"clip"|"ellipsis"
maxLines: number | null
minFontSize: number | null
```

Task 1 defines contract only.

Do not calculate typewriter state.

---

# 21. ResolvedImageNodeV1

Common base plus:

```text
type: "image"
source: ResolvedMediaSourceV1
fit: "cover"|"contain"|"fill"
borderRadius: number | null
mask: ResolvedImageMaskV1 | null
```

Validate applicable numeric bounds consistently with the canonical schema where this contract requires them.

No renderer behavior.

---

# 22. ResolvedVideoNodeV1

Common base plus:

```text
type: "video"
source: ResolvedMediaSourceV1
fit: "cover"|"contain"|"fill"
requestedPlaybackMs: number
loop: boolean
muted: boolean
```

`requestedPlaybackMs`:

```text
finite
>= 0
```

Fractional values allowed.

Do not expose:

```text
startOffsetMs
```

as unresolved renderer timing work in the resolved node.

The engine will compute `requestedPlaybackMs` later.

---

# 23. ResolvedShapeNodeV1

Common base plus:

```text
type: "shape"
shape: "rectangle"|"ellipse"|"line"
fill: canonical "#RRGGBB"
stroke: canonical "#RRGGBB" | null
strokeWidth: number | null
cornerRadius: number | null
```

Follow canonical nullable policy.

No arbitrary SVG/path.

---

# 24. ResolvedDeviceNodeV1

Common base plus:

```text
type: "device"
device: ResolvedDeviceRefV1
screenSource: ResolvedMediaSourceV1
screenFit: "cover"|"contain"|"fill"
```

No raw frame markup.

---

# 25. ResolvedCardNodeV1

Common base plus:

```text
type: "card"
background: canonical "#RRGGBB"
borderRadius: number
borderColor: canonical "#RRGGBB" | null
borderWidth: number | null
shadowPreset: "none"|"sm"|"md"|"lg"|"glow" | null
```

No child content.

---

# 26. Resolved Effect Contract

Implement a strict renderer-neutral resolved effect union matching Template Schema V1:

```text
glow
grain
dotPattern
gridPattern
```

All color bindings are already resolved to canonical colors.

No shader code.

No CSS filter string.

---

# 27. ResolvedEffectNodeV1

Common base plus:

```text
type: "effect"
effect: ResolvedEffectV1
```

Common node `blur` remains independent from any `glow.blur` inside effect payload.

---

# 28. Exact Seven-Node Union

Implement/export:

```text
ResolvedVisualNodeV1
```

as strict discriminated union of exactly:

```text
ResolvedTextNodeV1
ResolvedImageNodeV1
ResolvedVideoNodeV1
ResolvedShapeNodeV1
ResolvedDeviceNodeV1
ResolvedCardNodeV1
ResolvedEffectNodeV1
```

No open union.

---

# 29. Nullable Field Policy

Canonical resolved public contract uses explicit `null` for applicable absent visual attributes.

At minimum:

Text:
```text
maxLines
minFontSize
```

Image:
```text
borderRadius
mask
```

Shape:
```text
stroke
strokeWidth
cornerRadius
```

Card:
```text
borderColor
borderWidth
shadowPreset
```

Do not make the same field optional in some paths and null in others.

---

# 30. ResolvedActiveSceneV1

Implement exact strict contract:

```text
ResolvedActiveSceneV1 {
  sceneId: EngineIdentifierV1
  localTimeMs: number
  globalStartMs: number
  durationMs: number
  layers: ResolvedVisualNodeV1[]
}
```

Rules:

```text
localTimeMs finite
globalStartMs finite >= 0
durationMs finite > 0
```

`localTimeMs` may be fractional.

Task 1 does not yet calculate active scenes.

---

# 31. Active Scene Layers Meaning

Document in code/types/tests:

`layers` represents only:

- active
- visible
- non-group

resolved visual nodes.

Task 1 defines contract only.

Task 5/6/7 will generate them.

---

# 32. ResolvedTransitionV1

Implement exact strict contract:

```text
ResolvedTransitionV1 {
  type: "fade"|"slide"|"wipe"|"zoom"|"blur"|"push"
  fromSceneId: EngineIdentifierV1
  toSceneId: EngineIdentifierV1
  rawProgress: number
  easedProgress: number
}
```

Rules:

```text
rawProgress finite [0,1]
easedProgress finite [0,1]
```

No unresolved easing enum needed in the resolved transition.

Renderer must consume resolved progress.

---

# 33. ResolvedAudioTrackV1

Implement exact strict contract:

```text
ResolvedAudioTrackV1 {
  audioTrackId: EngineIdentifierV1
  source: ResolvedMediaSourceV1
  requestedPlaybackMs: number
  gain: number
  loop: boolean
}
```

Rules:

```text
requestedPlaybackMs finite >=0
gain finite [0,1]
```

Task 1 defines contract only.

Task 8 computes state.

---

# 34. ResolvedSceneGraphV1

Implement exact strict root:

```text
ResolvedSceneGraphV1 {
  sceneGraphVersion: "1.0"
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

No root-level visual `layers`.

---

# 35. ResolvedCanvasV1

Implement exact renderer-neutral logical canvas:

```text
ResolvedCanvasV1 {
  width: number
  height: number
}
```

Rules:

```text
finite
> 0
```

Prefer integer if canonical resolved canvas is guaranteed from Template Schema CanvasV1.

Follow docs exactly.

No export pixel density/DPI.

---

# 36. Root `timeMs`

Task 1 contract validation:

```text
finite
>= 0
```

Do NOT enforce:

```text
timeMs <= totalDurationMs
```

purely as an isolated schema refinement unless the object-level root validator has both fields available.

If enforced at root, validate:

```text
timeMs <= totalDurationMs
```

according to canonical engine contract.

Fractional values allowed.

---

# 37. Root `totalDurationMs`

Rules:

```text
finite
> 0
```

It represents resolved selected-duration total.

Task 1 does not calculate it.

---

# 38. Public Scene Graph Has No Debug Metadata

The following MUST NOT exist in any public Scene Graph schema:

```text
debug
metadata
editorMetadata
locked
rawTemplate
unresolved
extensions
custom
```

Strict objects must reject unknown fields.

---

# 39. No Unresolved Template Data

Resolved Scene Graph types MUST NOT contain:

- `ValueSource`
- input IDs as unresolved binding instructions
- theme tokens as unresolved bindings
- animation tracks
- keyframes
- group graph
- Template Schema `locked`

IDs used as stable resolved identity/reference are allowed where canonical.

---

# 40. JSON Compatibility

All public Scene Graph contracts must serialize as plain JSON-compatible data.

No:

- class instances
- Map
- Set
- Date
- function
- DOMMatrix
- URL object
- filesystem handle

---

# 41. TemplateEngineErrorCode

Implement/export exact stable union:

```text
"missing_required_runtime_input"
"unknown_runtime_input"
"invalid_runtime_input_type"
"invalid_runtime_input_value"
"unknown_theme_override"
"invalid_theme_override"
"unknown_font_selection"
"invalid_font_selection"
"unknown_aspect_variant"
"unknown_duration_variant"
"invalid_time"
"unsupported_grapheme_segmenter"
"engine_invariant_violation"
```

Do not add speculative public codes in Task 1.

If canonical docs contain additional required codes, include exactly those.

---

# 42. TemplateEngineError

Implement exact strict public error:

```text
TemplateEngineError {
  code: TemplateEngineErrorCode
  path: Array<string | number> | null
  message: string
}
```

Canonical decision for Task 1:

Use root-to-leaf path segments when a specific location applies:

```text
path: ["inputValues", "headline"]
path: ["activeScenes", 0, "layers", 2]
```

Numeric array indexes remain numbers. Missing, `undefined`, and string-form paths are invalid.

Use explicit:

```text
path: null
```

when no path applies.

Do not make public stack trace field.

---

# 43. TemplateEngineResult<T>

Implement public generic type:

```text
TemplateEngineResult<T> =
  | {
      ok: true
      value: T
    }
  | {
      ok: false
      errors: TemplateEngineError[]
    }
```

Expected caller errors use this result family.

Do not create a second competing public result convention.

---

# 44. No Compile/Resolve Implementation Yet

Do NOT implement:

```text
compileTemplateV1()
resolveSceneGraphAtTime()
```

behavior in Task 1.

Task 1 may reserve/export types/interfaces only if required by the Phase 2 plan, but actual runtime behavior starts in later tasks.

Do not publish stub functions that return fake success.

---

# 45. No Runtime Context Yet

Task 2 owns exact runtime input/theme/font resolution.

Task 1 MUST NOT implement:

- inputValues validation
- fontSelections resolution
- themeOverrides resolution
- Brand Kit behavior
- aspect/duration selections

Do not skip ahead.

---

# 46. No Timeline Logic Yet

Task 3 owns:

- selected aspect/duration compilation
- scene starts
- transition windows
- total duration
- time validation behavior in engine resolution

Task 1 defines Scene Graph fields only.

---

# 47. No Animation Sampling Yet

Task 4 owns:

- easing math
- keyframe segment selection
- interpolation
- blur sampling

Task 1 only defines resolved output shape.

---

# 48. No Typewriter Yet

Task 5 owns:

- `Intl.Segmenter`
- visible text
- cursor state
- active-range visibility

Task 1 only defines fields.

---

# 49. No Group Flattening Yet

Task 6 owns:

- transform matrices
- parent-child composition
- opacity
- group blur
- flattening
- z-order

Task 1 only defines final `worldTransform`, dimensions, opacity and blur contracts.

---

# 50. No Transition Calculation Yet

Task 7 owns transition active-window and progress calculations.

Task 1 only defines `ResolvedTransitionV1`.

---

# 51. No Audio State Calculation Yet

Task 8 owns active audio/fades/playback position.

Task 1 only defines `ResolvedAudioTrackV1`.

---

# 52. No Renderer

Do NOT implement:

- DOM
- CSS
- Canvas
- WebGL
- SVG drawing
- image generation
- video generation
- FFmpeg
- Headless Chromium

---

# 53. No Database / Storage / Queue

Do NOT import or modify:

```text
database
storage
queue
worker
billing
```

No migrations.

No file IO.

No network.

---

# 54. File Organization

Use maintainable focused modules.

Suggested conceptual layout:

```text
packages/template-engine/
  src/
    constants.ts
    identifiers.ts
    matrix.ts
    references.ts
    nodes/
      text.ts
      image.ts
      video.ts
      shape.ts
      device.ts
      card.ts
      effect.ts
      index.ts
    scene-graph.ts
    errors.ts
    index.ts
  test/
    ...
```

Follow existing repository conventions rather than this literally.

Do not put everything into one file.

---

# 55. Public API

Task 1 public exports should be deliberate.

Expected categories:

- Scene Graph version constant/type
- engine identifier/SemVer aliases/schemas
- matrix contract
- resolved references
- resolved node types
- active scene
- transition
- audio state
- Scene Graph root
- engine errors/results

Do not export test helpers or internal construction helpers.

---

# 56. Strict Runtime Schemas

Where Zod/runtime schemas are used for public contracts:

- strict objects
- finite-number validation
- exact discriminated unions
- unknown fields rejected

Do not use `.passthrough()`.

---

# 57. Required Tests — Version / Aliases

Test:

- Scene Graph version `"1.0"`
- unsupported version rejected where schema applies
- valid/invalid EngineIdentifier
- valid exact SemVer
- SemVer range rejected

---

# 58. Required Tests — Matrix2DV1

Test:

- valid matrix
- zero values accepted where finite
- NaN rejected
- Infinity rejected
- unknown field rejected
- JSON stringify/parse round-trip

Do not test matrix multiplication yet.

---

# 59. Required Tests — Common Node Base

Test:

- width >0
- height >0
- width=0 rejected
- negative height rejected
- opacity 0 and 1 accepted
- opacity outside rejected
- blur 0 and 500 accepted
- blur outside rejected
- worldTransform required
- unknown common field rejected

---

# 60. Required Tests — Resolved Font Refs

Test all three branches:

```text
templateDependency
catalog
projectCustom
```

Reject:

- URL/path fields
- malformed IDs
- malformed SemVer
- unknown source

---

# 61. Required Tests — Resolved Media Source

Test:

- template image asset
- template video asset
- template audio asset
- runtime image media
- runtime video media
- runtime audio media
- unknown source rejected
- URL/file/base64 field rejected
- mediaType enum strict

---

# 62. Required Tests — Text Node

Test:

- full exact valid node
- common base inherited
- all font weights
- invalid font weight
- canonical color
- nullable fields explicitly null
- unknown field rejected

No typewriter calculation test yet.

---

# 63. Required Tests — Image Node

Test:

- valid source
- fit enum
- nullable borderRadius
- nullable mask
- invalid fit
- unknown field rejected

---

# 64. Required Tests — Video Node

Test:

- valid playback float
- playback 0
- negative playback rejected
- NaN/Infinity rejected
- loop/muted boolean
- unknown field rejected

---

# 65. Required Tests — Shape Node

Test:

- rectangle
- ellipse
- line
- nullable stroke fields
- unknown shape rejected
- unknown field rejected

Do not reimplement Template Schema corner-radius compatibility if resolved node contract assumes engine already resolved valid semantics, unless the canonical resolved schema explicitly enforces it.

---

# 66. Required Tests — Device Node

Test:

- valid resolved device ref
- valid screen source
- fit enum
- no raw HTML/SVG/path fields
- unknown field rejected

---

# 67. Required Tests — Card Node

Test:

- background
- border radius
- null border fields
- all shadow presets
- invalid preset
- children/content field rejected

---

# 68. Required Tests — Effect Node

Test all four effect branches.

Verify no custom shader.

Verify common node blur remains independent from effect glow blur.

---

# 69. Required Tests — Seven-Node Union

Test all seven branches accepted.

Explicitly reject:

```text
group
audio
component
custom
```

---

# 70. Required Tests — Active Scene

Test:

- fractional localTimeMs accepted
- finite globalStartMs
- positive duration
- array of valid resolved nodes
- unknown field rejected

No scene-activity logic yet.

---

# 71. Required Tests — Transition

Test:

- every transition type
- progress 0
- progress 1
- fractional progress
- <0 rejected
- >1 rejected
- unknown field rejected

No timing computation yet.

---

# 72. Required Tests — Audio State

Test:

- requestedPlaybackMs fractional
- playback >=0
- gain 0 and 1
- invalid gain
- loop boolean
- order is array-level later
- unknown field rejected

---

# 73. Required Tests — Scene Graph Root

Test:

- valid complete graph
- sceneGraphVersion exact
- fractional timeMs
- totalDuration >0
- activeScenes array
- transition null
- transition object
- audio array
- NO root `layers`
- unknown root field rejected
- debug metadata rejected
- editor metadata rejected
- locked rejected

If root validates `timeMs <= totalDurationMs`, test endpoint and overflow.

---

# 74. Required Tests — JSON Compatibility

Round-trip representative:

```text
ResolvedSceneGraphV1
→ JSON.stringify
→ JSON.parse
→ schema parse
```

Deep-equivalent output.

No non-JSON values.

---

# 75. Required Tests — Public Result/Error

Test:

- success result shape
- failure result shape
- one/multiple errors
- `path: ["inputValues", "headline"]`
- `path: ["activeScenes", 0, "layers", 2]`
- `path: null`
- missing `path` rejected
- `path: "inputValues.headline"` rejected
- stable code enum
- unknown fields, including `stack`, rejected in the strict public error schema

---

# 76. Required Tests — Import Boundary

Add a focused package-boundary test/check if practical.

Verify template-engine source does not import forbidden packages.

At minimum audit package.json and source imports.

Do not build a complex new analyzer.

---

# 77. Required Tests — No Group Node

Explicit regression:

A would-be resolved visual node:

```text
type: "group"
```

MUST fail.

This protects renderer boundary.

---

# 78. Required Tests — No Debug Extension

Explicitly reject:

```text
debug
metadata
locked
rawTemplateData
extensions
```

when added to public Scene Graph/node objects.

---

# 79. Existing Repository Regression

Run full root checks.

Do not weaken Phase 1.

Template Schema tests must remain green.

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

Also run template-engine package tests directly.

Report exact counts.

---

# 81. Dependency Audit

Report package dependencies added/changed.

Expected:

```text
@app-promo/template-schema
```

and possibly repository-standard Zod if directly needed.

No unnecessary new third-party package.

---

# 82. CURRENT_STATE Update

After successful implementation and all verification, update:

```text
docs/plans/CURRENT_STATE.md
```

to:

```text
Current Phase:
Phase 2 — In Progress

Completed:
Task 1 — Package & Scene Graph Contract Foundation

Next:
Task 2 — Runtime Input, Theme & Font Resolution
```

Also record:

- package activated
- Scene Graph version
- exact node union
- matrix contract
- width/height
- errors/results
- test counts
- dependency boundary

Do not mark Phase 2 complete.

---

# 83. docs/index.md

No documentation status change is required solely because Task 1 implementation begins.

Do not alter `AVAILABLE` status of canonical Phase 2 docs.

---

# 84. Canonical Docs Must Not Drift

Do not change canonical `SCENE_ENGINE.md` semantics to make code easier.

If a real contradiction is discovered:

- STOP
- report it
- do not silently alter docs/code behavior

A typo-only non-semantic documentation correction may be made only if necessary and clearly reported.

---

# 85. Git Safety

Verify:

- no generated test artifacts
- no secrets
- no binary files
- no accidental local runtime files

Do not commit or push unless explicitly instructed elsewhere.

---

# 86. Completion Gate

Task 1 is complete only if:

```text
[ ] existing template-engine workspace activated
[ ] dependency direction correct
[ ] SCENE_GRAPH_VERSION = "1.0"
[ ] EngineIdentifierV1 implemented
[ ] EngineExactSemVerV1 implemented
[ ] DeclaredThemeTokenNameV1 contract foundation defined
[ ] ResolvedVisualNodeTypeV1 exact seven-type union defined
[ ] Matrix2DV1 exact JSON shape implemented
[ ] common resolved node width/height implemented
[ ] common opacity/blur implemented
[ ] ResolvedFontRefV1 implemented
[ ] RuntimeMediaRefV1 identity contract implemented
[ ] ResolvedMediaSourceV1 implemented
[ ] ResolvedDeviceRefV1 implemented
[ ] ResolvedTextNodeV1 implemented
[ ] ResolvedImageNodeV1 implemented
[ ] ResolvedVideoNodeV1 implemented
[ ] ResolvedShapeNodeV1 implemented
[ ] ResolvedDeviceNodeV1 implemented
[ ] ResolvedCardNodeV1 implemented
[ ] ResolvedEffectNodeV1 implemented
[ ] strict seven-node union implemented
[ ] no ResolvedGroupNodeV1
[ ] nullable field policy implemented
[ ] ResolvedActiveSceneV1 implemented
[ ] ResolvedTransitionV1 implemented
[ ] ResolvedAudioTrackV1 implemented
[ ] ResolvedSceneGraphV1 implemented
[ ] public graph has no debug/editor/unresolved extension fields
[ ] TemplateEngineErrorCode implemented
[ ] TemplateEngineError implemented
[ ] TemplateEngineError.path required as Array<string | number> | null
[ ] array, numeric-index, null, missing-path and string-path error tests implemented
[ ] TemplateEngineResult<T> implemented
[ ] no compile/resolve behavior implemented yet
[ ] no runtime resolution implemented
[ ] no timeline/animation/group/audio calculation implemented
[ ] no renderer dependency
[ ] package-specific tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 87. Completion Report

Report EXACTLY these sections:

## Changed

List important files.

## Package

Report:

- package name
- dependencies
- public exports

## Scene Graph Version

Report exact version.

## Matrix / Geometry

Report:

- Matrix2DV1 shape
- width/height local bounds contract
- common opacity/blur

## Resolved References

Report:

- font refs
- media refs
- device refs

## Resolved Node Union

List all seven variants.

Explicitly confirm:

```text
Group is not a resolved renderer node.
```

## Scene Graph Root

Report exact root fields and no-root-layers rule.

## Errors / Results

Report stable error/result foundation.

## Strictness / Security Boundary

Confirm:

- no debug metadata
- no unresolved bindings
- no URL/path/raw bytes
- JSON-compatible output contracts

## Tests

Report:

- template-engine test file count
- template-engine test count
- repository test count

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List added/changed dependencies and why.

## Scope Check

Confirm these were NOT implemented:

- runtime input/theme/font resolution
- aspect/duration compilation
- timeline calculation
- animation interpolation
- typewriter logic
- group flattening
- transition calculation
- audio logical-state calculation
- compileTemplateV1 behavior
- resolveSceneGraphAtTime behavior
- renderer
- database/storage/queue integration

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 1 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 1 complete. Task 2 may begin.**

or:

**Phase 2 Task 1 incomplete. Do not begin Task 2.**

Do not begin Task 2 automatically.
