# TEMPLATE_SCHEMA_V1.md
# Canonical Template Schema v1 Specification

## 1. Purpose and Scope

This document is the normative persisted-data contract for Template Schema v1. Normative terms
`MUST`, `MUST NOT`, `REQUIRED`, and `OPTIONAL` are binding. Examples never weaken the stated
contract.

The package defines and validates declarative JSON data only. It does not implement the Template
Engine, Scene Graph, renderer, editor, database persistence, billing, Store Validator, or media
processing.

Canonical flow:

```text
Template Studio → Template Schema v1 → Validation → Template Engine → Scene Graph → Renderer
```

## 2. Security and Serialization

Templates MUST NOT contain JavaScript, TypeScript, functions, shell commands, arbitrary
expressions/imports, executable HTML, remote scripts, custom shaders, filesystem paths, remote
media URLs, class instances, Dates, Maps/Sets, cycles, or binary/base64 assets. No field has
execution semantics. Unknown fields fail strict validation unless this document explicitly allows
them.

Persisted data is plain JSON. The canonical ingestion/persistence size limit is 1 MiB measured as
UTF-8 serialized JSON bytes. Phase 1 does not require cryptographic JSON canonicalization, but
parse/serialize/parse round trips MUST remain valid and deterministic.

## 3. Versions and Identifiers

`schemaVersion` is the exact enum value `"1.0"`. Unsupported values fail; they are never silently
upgraded.

`templateVersion` and every dependency `version` MUST be exact SemVer 2.0.0 strings. A maintained
SemVer 2.0.0 validator or an equivalent fully tested grammar MUST be used. Leading `v`, ranges
such as `^1.0.0`/`~1.0.0`, and aliases such as `latest` are forbidden. Prerelease/build metadata
is allowed when valid SemVer and remains part of exact identity.

All IDs are opaque, case-sensitive strings matching `[A-Za-z0-9_-]+`, length 1..128. They cannot
contain whitespace, dots, URL syntax, or path separators. IDs are references, not authorization
secrets.

Projects bind to exact `templateId` plus `templateVersion`; that version points to one immutable,
schema-versioned document. Projects never follow a newer version automatically. Future schema
migration must validate the source version, migrate through explicit steps, validate the result,
and preserve the original when required.

## 4. Canonical Root Contract

Every valid `TemplateV1` MUST contain:

| Field | Exact type |
| --- | --- |
| `schemaVersion` | `"1.0"` |
| `templateId` | `TemplateId` |
| `templateVersion` | exact SemVer string |
| `metadata` | `TemplateMetadataV1` |
| `category` | `TemplateCategoryRefV1` |
| `accessTier` | `"free" \| "creator" \| "pro"` |
| `canvas` | `CanvasV1` |
| `themeTokens` | `ThemeTokenMapV1` |
| `scenes` | `SceneV1[]`, length 1..50 |

These input fields are OPTIONAL and normalize to empty arrays:

| Field | Exact type | Default |
| --- | --- | --- |
| `tags` | unique `TagId[]` | `[]` |
| `inputs` | `InputDefinitionV1[]` | `[]` |
| `aspectVariants` | `AspectVariantV1[]` | `[]` |
| `durationVariants` | `DurationVariantV1[]` | `[]` |
| `transitions` | `SceneTransitionV1[]` | `[]` |
| `dependencies` | `DependencyV1[]` | `[]` |
| `audioTracks` | `AudioTrackV1[]` | `[]` |

Normalized parsed output always contains all seven arrays. Unknown root fields fail.

## 5. Metadata, Category, Tags, and Canvas

`TemplateMetadataV1` has REQUIRED `name` (plain Unicode text, 1..120 chars) and `locale` (BCP-47
style tag, 2..35 chars), plus OPTIONAL `description` (plain Unicode text, 0..1000 chars). HTML and
executable Markdown semantics are forbidden.

`TemplateCategoryRefV1` has REQUIRED `categoryId` and OPTIONAL `subcategoryId`, both IDs. Catalog
existence is later application validation, not structural schema validation.

`tags` defaults to `[]`, contains at most 50 unique normalized IDs of 1..64 chars, and rejects
duplicates rather than silently deduplicating.

`CanvasV1` has REQUIRED integer `width` and `height`, each 1..16384. Canvas values are logical
design units, not export pixel guarantees. Coordinates use a top-left origin with positive X to
the right and positive Y downward.

## 6. Theme Tokens and Colors

Canonical colors use uppercase sRGB `#RRGGBB`. Other CSS values, alpha variants, `url(...)`,
`var(...)`, and expressions are forbidden in V1.

`ThemeTokenMapV1` MUST contain `primary`, `secondary`, `accent`, `background`, and `text` colors.
It MAY contain at most 32 additional custom tokens. Custom token names use the ID rule and cannot
collide with core names. Unknown token references fail cross-reference validation.

## 7. InputDefinitionV1

`InputDefinitionV1` is a strict union discriminated by `type`. Every input has REQUIRED `id`,
`type`, `label`, and explicit boolean `required`; OPTIONAL `description` is plain text. IDs are
unique, labels are 1..120 chars, and descriptions are at most 1000 chars. `required` has no
implicit default.

| Type | Additional fields | Rules |
| --- | --- | --- |
| `text` | `defaultValue?`, `constraints?` | plain text; constraints allow only `minLength?` >=0, `maxLength?` >= min and <=5000, `maxLines?` 1..50 |
| `image` | `constraints?` | allows only `preferredAspectRatio?`, `minWidth?`, `minHeight?`; dimensions are integers 1..16384 |
| `video` | `constraints?` | allows only `maxDurationMs?` integer 1..120000 and `preferredAspectRatio?` |
| `audio` | `constraints?` | allows only `maxDurationMs?` integer 1..120000 |
| `color` | `defaultValue?` | canonical color only |
| `font` | `defaultValue?` | a declared font `DependencyId` |

`preferredAspectRatio`, when present, is `{ width, height }` with REQUIRED integers 1..16384.
Inputs contain no URL or codec fields. File integrity/MIME/codec checks belong to the media domain.
For required inputs, final project-input validation rejects an absent/empty value; schema parsing
does not require a `defaultValue`.

## 8. Bindings and Safe Sources

Bindings are strict discriminated objects; string interpolation and expressions are forbidden.

- `TextValueSourceV1`: `{kind:"static", value:string}` or `{kind:"input", inputId}` referencing
  a text input.
- `ColorValueSourceV1`: `{kind:"static", value:#RRGGBB}`, `{kind:"input", inputId}` referencing
  a color input, or `{kind:"theme", token}`.
- `ImageSourceV1`: `{kind:"input", inputId}` referencing an image input, or
  `{kind:"asset", dependencyId}` referencing an image asset dependency.
- `VideoSourceV1`: the corresponding video-input or video-asset forms.
- `AudioSourceV1`: the corresponding audio-input or audio-asset forms.
- `DeviceScreenSourceV1`: an image/video input or compatible image/video asset form.

Cross-reference validation enforces source/input/dependency type compatibility. Remote URLs and
filesystem paths are invalid.

## 9. Dependencies and Components

`DependencyV1` is a strict union. Every dependency has REQUIRED unique `dependencyId`, `type`,
`resourceId`, and exact SemVer `version`.

- `FontDependencyV1`: `type:"font"`.
- `DeviceDependencyV1`: `type:"device"`.
- `AssetDependencyV1`: `type:"asset"` plus REQUIRED `mediaType:"image"|"video"|"audio"`.

These are the ONLY runtime dependency types in Template Schema v1. Conflicting declarations,
wrong types, ranges, missing references, and runtime `component` dependencies fail validation.

Reusable components remain versioned authoring-library entities. Template Studio expands an
exact component version to concrete canonical layers before persistence. The persisted template
does not contain a component layer/dependency, rendering never needs the original component, and
Template Engine performs no runtime component expansion. Optional component provenance belongs to
separate editor metadata, not Template Schema.

## 10. Scene and Common Layer Contracts

`SceneV1` has REQUIRED `id`, integer `durationMs` >0 and <=120000, and `layers`; OPTIONAL `name`
is 1..120 chars. Scene order is array order. Empty layers are structurally valid. Scene IDs are
unique. Layer IDs are globally unique across the entire template.

Every layer variant MUST contain `id`, `type`, and a complete `transform`. These three fields are
always required, MUST NOT be absent, and have no whole-field default. Template Studio must persist
them explicitly on every layer.

The following common fields are optional in input and normalize to canonical defaults:

| Field | Type | Default/constraint |
| --- | --- | --- |
| `visible` | boolean | `true` |
| `locked` | boolean | `false`; editor control, not authorization |
| `zIndex` | integer | `0` |
| `opacity` | finite number | `1`, range [0,1] |
| `animations` | `AnimationTrackV1[]` | `[]`, max 32 |

The following common fields are optional without a default and remain absent when omitted:

| Field | Type | Constraint |
| --- | --- | --- |
| `name` | string | 1..120 when present |
| `activeRange` | `ActiveRangeV1` | valid scene-local range when present |

`TransformV1` requires finite `x`, `y`, `width`, and `height`; dimensions are >0. Optional values
normalize to `scaleX:1`, `scaleY:1`, `rotationDeg:0`, `anchorX:0.5`, `anchorY:0.5`. Scale values are
finite (0,100], rotation is finite, and anchors are finite [0,1]. Negative dimensions are rejected.

`BlurAmountV1` is a renderer-neutral logical blur-radius amount represented by a finite number in
the inclusive range [0,500]. `0` means no blur and `500` is the maximum V1 blur amount. It is not
CSS pixels, device or physical pixels, FFmpeg filter syntax, or a browser filter string. Negative
values, values greater than 500, NaN, infinities, strings such as `"20px"`, and CSS blur
expressions are invalid; validators reject rather than clamp them. A future renderer maps this
logical scalar to its concrete implementation while preserving deterministic visual semantics as
closely as possible.

`ActiveRangeV1` requires integer `startMs` and `endMs` satisfying
`0 <= startMs < endMs <= scene.durationMs`.

Lower z-index draws first; higher draws later/on top. Equal z-index uses that scene's `layers[]`
array order. Layer ID lexical order is never a draw-order tiebreaker.

## 11. Eight Canonical Layer Variants

All objects are strict and include the common contract.

### TextLayerV1

REQUIRED: `type:"text"`, `content:TextValueSourceV1`, `fontDependencyId` referencing a declared
font dependency, finite `fontSize>0`, `fontWeight` in 100..900 steps of 100, finite `lineHeight>0`, finite
`letterSpacing`, `textAlign:"left"|"center"|"right"`,
`verticalAlign:"top"|"middle"|"bottom"`, `color:ColorValueSourceV1`, and
`overflow:"shrink"|"clip"|"ellipsis"`.

OPTIONAL: `fontInputId` referencing an existing `FontInputV1`, `maxLines` integer 1..50,
`minFontSize` finite >0, and `textReveal`. `fontDependencyId` is never optional: it is the stable
fallback and MUST reference an exact-version, platform-managed approved font dependency.

`lineHeight` is a dimensionless multiplier, not a pixel value. Its resolved renderer line advance
is exactly `fontSize * lineHeight` logical canvas pixels. For example, `lineHeight:1.2` means 1.2
times the resolved font size.

When `fontInputId` is present, font resolution order is:

1. Use a valid authorized runtime font selection for that FontInput when supplied.
2. Otherwise, when the referenced FontInput has `defaultValue`, resolve that declared template
   font dependency.
3. Otherwise, use the TextLayer's required `fontDependencyId`.
4. If `fontDependencyId` cannot resolve, this is invalid before runtime; canonical TemplateV1
   semantic validation MUST reject the template.

`fontDependencyId` is always the stable final rendering fallback, including when `fontInputId`
exists. `FontInputV1.required` does not remove this fallback and does not independently make Scene
Engine compilation fail. A required but unreferenced FontInput is project/editor completeness
metadata, not a render dependency. Project/editor validation may separately require completion,
but deterministic rendering follows the chain above.

No raw family name, remote URL, undeclared browser/system font, or arbitrary dependency injection
is allowed. `minFontSize` is REQUIRED exactly when overflow is `shrink` and MUST otherwise be
absent.

### FontInput and Project Font Boundary

`FontInputV1` is an editable font slot. Its OPTIONAL template `defaultValue` may reference only a
declared template dependency with `type:"font"`; the template document never stores a user's
uploaded font.

Runtime/project font selection is an override opportunity. Absence of that override does not
invalidate a TextLayer because every TextLayer has the mandatory stable `fontDependencyId`
fallback defined above.

At project editing/runtime, the resolved value may conceptually be either an approved catalog
font reference or an authorized project-owned custom-font reference. This project-value union is
outside Template Schema persistence and is not implemented in Phase 1. Later application-level
validation owns catalog existence, project/user/workspace ownership, plan entitlement, upload
authorization, MIME/file validation, parsing/sanitization, licensing, malware checks, storage
lifecycle, and deletion behavior. Template Schema validation checks only the FontInput definition,
its template default, `fontInputId` type, and the fallback dependency.

### ImageLayerV1

REQUIRED: `type:"image"`, `source:ImageSourceV1`, `fit:"cover"|"contain"|"fill"`.
OPTIONAL: finite `borderRadius` [0,8192] and `mask:"roundedRect"|"circle"`. No remote source.

### VideoLayerV1

REQUIRED: `type:"video"`, `source:VideoSourceV1`, `fit:"cover"|"contain"|"fill"`.
OPTIONAL input fields normalize to integer `startOffsetMs:0`, `loop:false`, and `muted:true`.
`startOffsetMs>=0` is a media-source offset; scene timing remains in `activeRange`.

### ShapeLayerV1

REQUIRED: `type:"shape"`, `shape:"rectangle"|"ellipse"|"line"`, and
`fill:ColorValueSourceV1`. OPTIONAL `stroke:ColorValueSourceV1`, finite `strokeWidth>=0`, and
finite `cornerRadius>=0`; corner radius is allowed only for rectangles. SVG/path sources are
forbidden.

### DeviceLayerV1

REQUIRED: `type:"device"`, `deviceDependencyId` referencing a declared device dependency,
`screenSource:DeviceScreenSourceV1`, and `screenFit:"cover"|"contain"|"fill"`. Raw frame paths
are forbidden.

### CardLayerV1

REQUIRED: `type:"card"`, `background:ColorValueSourceV1`, finite `borderRadius>=0`. OPTIONAL
`borderColor:ColorValueSourceV1`, finite `borderWidth>=0`, and
`shadowPreset:"none"|"sm"|"md"|"lg"|"glow"`. Cards contain no nested content; composition uses
ordinary layers and groups.

### EffectLayerV1

REQUIRED: `type:"effect"` and exactly one strict `effect` union member:

- `glow`: `color:ColorValueSourceV1`, finite `intensity` [0,1], and
  `blur:BlurAmountV1` [0,500].
- `grain`: finite `amount` [0,1], integer `seed` [0,2147483647].
- `dotPattern`: `color`, finite `spacing` (0,1000], finite `radius` (0,500], finite `opacity` [0,1].
- `gridPattern`: `color`, finite `spacing` (0,1000], finite `lineWidth` (0,100], finite `opacity` [0,1].

Each member includes its literal effect type. Custom shaders and renderer-specific CSS are
forbidden.

### GroupLayerV1

REQUIRED: `type:"group"` and 1..100 unique `childLayerIds`. Children must exist in the same scene.
A layer has at most one parent; groups may be children of another group; self-reference and cycles
are invalid. Every child still appears exactly once in the scene's canonical `layers[]`. Group
transform composition belongs to the later Template Engine; Phase 1 validates structure only.

## 12. Scene-Local Timing and Animation

Active ranges, keyframes, and text reveal use absolute integer milliseconds measured from the
start of their scene. They are never relative to `activeRange.startMs`. FPS/frame indices are not
persisted; FPS is an export/renderer concern.

`AnimationTrackV1` requires `property` from `x|y|scaleX|scaleY|rotationDeg|opacity|blur` and
`keyframes` length 1..500. No arbitrary property path is allowed. Keyframe values use these exact
property constraints:

| Property | Keyframe `value` constraint |
| --- | --- |
| `x` | finite number |
| `y` | finite number |
| `scaleX` | finite number in (0,100] |
| `scaleY` | finite number in (0,100] |
| `rotationDeg` | finite number |
| `opacity` | finite number in [0,1] |
| `blur` | `BlurAmountV1`, finite number in [0,500] |

Every layer may contain at most one animation track for each animatable property. Duplicate
property tracks are invalid and produce the stable validation code
`duplicate_animation_property`. V1 defines no merge, additive composition, priority, first-wins,
last-wins, weighted blending, or override-stack semantics for duplicate tracks. Track array order
is preserved for editor/document stability, is never a property-precedence mechanism, and is not
sorted during parsing.

The generic defensive maximum remains 32 animation tracks per layer for contract/tooling
forward-compatibility. Because current V1 exposes exactly seven property names and permits at most
one track per property, a valid current V1 layer naturally contains at most seven tracks. The
32-track safety limit is not reduced for that reason.

Each keyframe requires integer `timeMs`, finite numeric `value`, and
`easing:"linear"|"easeIn"|"easeOut"|"easeInOut"`. Keyframes MUST be stored strictly ascending
with unique times. Validators reject, never reorder, unsorted or duplicate times. Values obey the
target property's bounds. With an active range,
`activeRange.startMs <= timeMs <= activeRange.endMs`; otherwise
`0 <= timeMs <= scene.durationMs`. Invalid timing is never clipped.

Animation presets are authoring concepts that persist concrete supported tracks. Rendering cannot
depend on mutable preset behavior. Spring parameters and arbitrary cubic-bezier strings are not V1.

`TextLayerV1.textReveal`, when present, is exactly:

```text
type: "typewriter"
startMs: integer scene-local time
charactersPerSecond: finite (0,1000]
cursor:
  enabled: boolean
  blinkIntervalMs: integer [50,5000], required only when enabled=true
```

`blinkIntervalMs` MUST be absent when the cursor is disabled. `startMs` must lie inside the
layer's active range or scene range. Persisted data is typed; it is not expanded into per-character
keyframes. Later Template Engine evaluation must be deterministic.

## 13. Transitions and the Global Timeline

`SceneTransitionV1` requires `fromSceneId`, `toSceneId`,
`type:"fade"|"slide"|"wipe"|"zoom"|"blur"|"push"`, positive integer `durationMs`, and the
canonical easing enum. It connects adjacent scenes only, never itself/skipped scenes, with at most
one transition per adjacent pair.

Transitions overlap: duration `T` is simultaneously the last `T` ms of Scene A and first `T` ms
of Scene B. It adds no time. It must be <= both adjacent scene durations. For a middle scene,
incoming plus outgoing transition duration MUST be <= that scene's duration, preventing ambiguous
three-way transition overlap.

Global starts are deterministic:

```text
scene[0] start = 0
scene[n] start = previous start + previous duration - transition(previous,n).duration
```

An absent adjacent transition contributes zero. Total duration is
`sum(scene durations) - sum(transition durations)` and MUST be >0 and <=120000 ms.

## 14. DurationVariantV1

Each duration variant requires unique `id` and `sceneDurationsMs`, a COMPLETE map containing every
scene ID exactly once, no unknown/missing IDs, and positive integer durations. Partial fallback
maps are forbidden. At most 20 variants are allowed.

Every variant recomputes transition validity, middle-scene transition overlap, active ranges,
keyframes, typewriter starts, total duration, and audio bounds using the same rules. Transition
durations are not rescaled. Any invalid result rejects the variant; validators never clip,
normalize, shorten, move, or silently repair timing.

Variant total duration is `sum(variant scene durations) - sum(transition durations)` and must be
>0 and <=120000 ms.

## 15. AspectVariantV1

Each aspect variant requires unique `id:"portrait"|"square"|"landscape"`, `canvas:CanvasV1`, and
`layerOverrides`, a strict map keyed by existing global layer IDs. At most three variants are
allowed. The base canvas/layers are the default composition; an aspect variant is an explicitly
named alternative and need not duplicate a base-aspect entry.

Every override may contain OPTIONAL `visible` and `transform`. Override `transform` is a strict
partial TransformV1 with at least one known field; supplied fields use TransformV1 bounds and
merge over the base transform. Text-layer overrides may additionally contain finite `fontSize>0`,
`maxLines` 1..50, and finite `minFontSize>0` consistent with shrink overflow.

Text-only fields on other layers, unknown IDs/fields, and overrides to type, binding, dependency,
animation, content, z-index, or active range are errors. Missing override fields use base values.

## 16. AudioTrackV1

V1 music is represented by root-level audio tracks, never visual layers. At most 16 tracks are
allowed; IDs are unique.

REQUIRED: `id`, `source:AudioSourceV1`, integer template-global `startMs>=0`, finite `volume` in
[0,1], and explicit boolean `loop`.

OPTIONAL input fields normalize to integer `sourceOffsetMs:0`, `fadeInMs:0`, and `fadeOutMs:0`.
OPTIONAL `endMs` must be integer >startMs. Start must be < computed template duration; explicit end
must be <= it. Fades are non-negative and cannot exceed effective track duration. With explicit
end, fade-out cannot require playback beyond end.

For a duration variant, an explicit end beyond variant duration makes the variant invalid. Without
explicit end, playback ends at the computed template end; this deterministic truncation is not
schema repair and never changes persisted data. Audio source offsets address source media, not the
template timeline.

## 17. Defensive Limits

The following are normative initial limits:

| Item | Limit |
| --- | --- |
| UTF-8 serialized JSON | <=1 MiB |
| scenes | <=50 |
| total layers | <=500 |
| inputs | <=100 |
| tags | <=50 |
| animation tracks/layer | <=32 |
| keyframes/track | <=500 |
| transitions | <=100 |
| audio tracks | <=16 |
| aspect variants | <=3 |
| duration variants | <=20 |
| computed total duration | <=120000 ms |
| IDs | <=128 chars |
| labels/names | <=120 chars |
| descriptions | <=1000 chars |

All strings are bounded by their field rules and reject unsafe null bytes. Every numeric field
rejects NaN and infinities. Structure limits are checked before expensive semantic traversal where
practical.

## 18. Validation Pipeline and Result

A template becomes valid only after all stages pass:

1. JSON/strict structural validation and normalization of documented defaults.
2. Field constraints and defensive limits.
3. Cross-reference validation.
4. Semantic/timing validation for base and every variant.
5. Dependency declaration/type validation.

Cross-reference checks include unique input/scene/layer/audio/dependency IDs; input/theme/source
types; `fontInputId` references to font inputs; `fontDependencyId` and FontInput defaults referencing
declared font dependencies; group existence/single-parent/cycles; adjacent transitions; aspect
layer IDs; complete duration maps; and device/asset references. Project custom-font ownership and
entitlement are deliberately not Template Schema validation concerns.

Every validation issue has stable `code`, precise `path`, actionable `message`, and
`severity:"error"|"warning"`. Errors make the template invalid; warnings do not. No `info` level
exists in V1 and messages never expose stack traces.

Canonical APIs:

- `parseTemplateV1(input: unknown)` returns normalized typed TemplateV1 on success or structured
  errors on failure; it never returns a partial unsafe template.
- `validateTemplateV1(input: unknown)` returns `valid`, `errors`, `warnings`, and normalized
  template only when valid.

Persisted/reloaded platform-created data still passes the same canonical validation.

## 19. Separation Boundaries

Template Schema contains no entitlement authority: `accessTier` is descriptive and server checks
remain authoritative. It contains no store rules, SQL/storage metadata, Chromium/FFmpeg flags,
CSS internals, React names, Template Studio UI state, catalog/network lookup, rendering,
interpolation, media loading, or database access.

The package belongs at `packages/template-schema`, remains renderer-neutral and low-dependency,
and MUST NOT depend on React, Next.js, Fastify, database, storage, billing, queue, or FFmpeg. A
single maintained validation library such as the repository's existing Zod is acceptable.

## 20. Fixtures and Security Tests

Valid fixtures MUST cover a minimal image template, multi-scene video, device, responsive,
duration-variant, animated, audio, and one bounded complex reference template. Fixtures use only
placeholder IDs and no copyrighted production assets.

Invalid fixtures MUST cover unsupported versions, duplicate IDs, missing/wrong-type input and
dependency references, group cycles/multiple parents/cross-scene children, bad/duplicate/unsorted
keyframes, bad opacity/color, unknown fields/layers/animation properties, remote image/video/audio
URLs, path-like references, runtime component dependency, missing/unknown duration-map scenes,
duration variants invalidating keyframes, transitions longer than adjacent scenes, overlapping
middle-scene transition windows, forbidden aspect override fields, AudioTrack bound to a wrong
input type, layers missing `id`/`type`/`transform`, TextLayer missing `fontDependencyId`, font
dependency fields referencing non-font dependencies, `fontInputId` referencing a non-font input,
FontInput default referencing a non-font dependency, custom-token collision/duplicate cases,
unknown theme-token bindings, NaN/infinity, and every material limit violation. An authorized
project-owned custom-font value MUST NOT be rejected by Template Schema validation; its ownership
and security checks belong to later application validation.

Tests MUST prove valid/invalid outcomes, actionable errors, normalization, plain-JSON
serialization, and parse/serialize/parse validity. Visual snapshots belong after Scene Engine and
are not part of Phase 1.

## 21. Public Package API

The package exposes a deliberate small API such as `TemplateV1`, `LayerV1`,
`InputDefinitionV1`, `parseTemplateV1`, `validateTemplateV1`, `TEMPLATE_SCHEMA_VERSION`,
`supportedSchemaVersions`, and `TEMPLATE_SCHEMA_LIMITS`. Internal helpers are not exported by
default.

## 22. Acceptance Criteria

Template Schema v1 is ready for downstream work only when:

```text
[ ] normative root contract and documented defaults exist
[ ] schema and exact template/dependency versions are enforced
[ ] strict parsing and structured validation severity exist
[ ] all eight V1 layer variants are normative
[ ] id/type/transform are unambiguously required on every layer
[ ] optional common-layer defaults are explicitly defined
[ ] inputs and typed non-executable bindings are modeled
[ ] TextLayer has a required fallback fontDependencyId
[ ] optional fontInputId can override the fallback
[ ] FontInput default references a declared template font dependency
[ ] project-owned custom-font resolution is permitted outside schema persistence
[ ] custom-font entitlement/ownership validation is application-level
[ ] audio input and root-level audioTracks are modeled
[ ] theme tokens and aspect override allowlist are modeled
[ ] max 32 custom theme tokens and unknown-token rejection are modeled
[ ] scene-local and template-global timing are distinct
[ ] transition overlap and total-duration semantics are enforced
[ ] duration variants use complete scene maps
[ ] invalid variants are rejected without normalization
[ ] animations/keyframes and typed typewriter are modeled
[ ] runtime dependencies are font/device/asset only
[ ] DependencyV1 foundation precedes dependent models in the phase plan
[ ] reusable components expand at authoring time
[ ] single-parent groups and scene-array z-index ties are enforced
[ ] defensive limits and UTF-8 size measurement exist
[ ] cross-reference, timing, and dependency validation exist
[ ] valid, invalid, security, and round-trip fixtures pass
[ ] package has no renderer/database/billing dependencies
[ ] documentation matches implementation
```

Do not begin Scene Engine work before this contract is implemented, stable, and reviewed.

## 23. Final Principle

Template Schema v1 is a long-lived contract between Template Studio, stored template versions,
Template Engine, future Template Factory, and compatibility tooling. Keep it explicit,
declarative, bounded, deterministic, non-executable, and renderer-neutral.
