# Codex Task — Phase 2 / Task 2
## Runtime Input, Theme & Font Resolution

Phase 2 Task 1 is complete.

Verified Task 1 state:

```text
SCENE_GRAPH_VERSION = "1.0"
Template Engine tests: 82 passed
Repository tests: 647 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 2: Runtime Input, Theme & Font Resolution**

Do not begin Task 3.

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
9. only the specific Template Schema source modules needed to verify input/default/binding/font/theme public contracts
10. `packages/template-engine/src/index.ts`
11. current Template Engine Task 1 tests

Do not load unrelated product, billing, renderer, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, verify that the CURRENT canonical docs and CURRENT Phase 1 public schema agree on all Task 2 semantics below.

Check specifically:

```text
TemplateRuntimeContextV1 fields
RuntimeInputValueV1 variants
TextInput/ImageInput/VideoInput/AudioInput/ColorInput/FontInput default shapes
ValueSource / binding shapes
theme token representation
fontInputId
fontDependencyId
FontInput defaultValue representation
template dependency font representation
runtime media identity
runtime font selection identity
TemplateEngineError codes/path contract
```

If a genuine canonical contradiction exists that would require choosing one behavior:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report the exact conflicting files/sections and minimum documentation fix.
```

Do NOT silently choose a side.

Minor naming differences that are already explicitly bridged by canonical documentation are not blockers.

---

# Goal

Implement deterministic, renderer-neutral runtime value resolution foundations for:

- text input
- image input
- video input
- audio input
- color input
- theme overrides
- font selections
- input-backed bindings
- theme-backed bindings
- TextLayer font resolution

The result must be reusable by later Phase 2 tasks.

Task 2 does NOT implement:

- aspect variant application
- duration variant application
- timeline compilation
- animation interpolation
- typewriter evaluation
- group flattening
- transition state
- audio timeline state
- `compileTemplateV1()` public behavior
- `resolveSceneGraphAtTime()` public behavior
- renderer behavior

---

# 1. Canonical Runtime Context

Implement the exact canonical runtime-context contract:

```text
TemplateRuntimeContextV1 {
  inputValues
  themeOverrides
  fontSelections
  aspectVariantId?
  durationVariantId?
}
```

Use exact field optionality/default behavior from `SCENE_ENGINE.md`.

Do not add:

```text
Brand Kit
workspace
user
project
FPS
frameIndex
seed
timeMs
URLs
storage paths
```

to this context.

---

# 2. Runtime Context Ownership

The Application/Project Layer has already handled:

- Brand Kit loading
- Brand Kit inheritance
- ownership
- authorization
- entitlement
- project/workspace selection

Template Engine receives only the normalized runtime context.

Do not query a database.

Do not query storage.

Do not perform entitlement checks.

---

# 3. Runtime Input Value Union

Implement exact discriminated union:

```text
RuntimeInputValueV1 =
  | RuntimeTextValueV1
  | RuntimeImageValueV1
  | RuntimeVideoValueV1
  | RuntimeAudioValueV1
  | RuntimeColorValueV1
```

There is NO font member.

---

# 4. Runtime Text Value

Canonical runtime shape:

```text
{
  type: "text"
  value: string
}
```

Validate against the referenced `TextInputV1` constraints.

Important:

An explicit:

```text
value: ""
```

is a supplied value.

Do NOT convert empty string to missing/undefined.

Whether it is valid depends on the canonical TextInput constraints.

---

# 5. Runtime Color Value

Canonical:

```text
{
  type: "color"
  value: "#RRGGBB"
}
```

Use the SAME canonical color normalization behavior as Template Schema V1.

Canonical resolved color output:

```text
uppercase #RRGGBB
```

Examples:

```text
#aabbcc → #AABBCC
#AABBCC → #AABBCC
```

Reject forms not accepted by canonical Template Schema color rules.

Do not add alpha in Task 2.

---

# 6. Runtime Image Value

Canonical:

```text
{
  type: "image"
  media: RuntimeMediaRefV1
}
```

Required:

```text
media.mediaType = "image"
```

for ImageInput.

---

# 7. Runtime Video Value

Canonical:

```text
{
  type: "video"
  media: RuntimeMediaRefV1
}
```

Required:

```text
media.mediaType = "video"
```

for VideoInput.

---

# 8. Runtime Audio Value

Canonical:

```text
{
  type: "audio"
  media: RuntimeMediaRefV1
}
```

Required:

```text
media.mediaType = "audio"
```

for AudioInput.

---

# 9. Runtime Media Security Boundary

Runtime media identity remains:

```text
RuntimeMediaRefV1 {
  mediaId
  mediaType
}
```

Do not accept:

- URL
- filesystem path
- storage path
- data URL
- base64
- raw bytes
- browser File object
- Blob

Task 2 resolves identity only.

---

# 10. Runtime Font Selection

Implement exact canonical union:

```text
RuntimeFontSelectionV1 =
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

There is NO:

```text
type: "font"
```

field.

`source` is the discriminant.

---

# 11. inputValues Representation

Canonical conceptual type:

```text
inputValues:
Record<InputId, RuntimeInputValueV1>
```

Validation is contextual against `TemplateV1.inputs`.

Rules:

- unknown input ID → `unknown_runtime_input`
- known input but wrong runtime value family → `invalid_runtime_input_type`
- malformed value → `invalid_runtime_input_value`
- FontInput key placed in `inputValues` → `invalid_runtime_input_type`

Unknown entries are NOT ignored.

---

# 12. fontSelections Representation

Canonical conceptual type:

```text
fontSelections:
Record<InputId, RuntimeFontSelectionV1>
```

Rules:

- unknown input ID → `unknown_font_selection`
- known non-FontInput ID → `invalid_font_selection`
- malformed selection → `invalid_font_selection`

Unknown entries are NOT ignored.

---

# 13. themeOverrides Representation

Canonical conceptual type:

```text
themeOverrides:
Record<DeclaredThemeTokenNameV1, "#RRGGBB">
```

Contextual rules:

- lexical invalid token key → `unknown_theme_override` or canonical documented equivalent
- token not declared in active template → `unknown_theme_override`
- invalid color value → `invalid_theme_override`
- valid color is canonicalized using Template Schema color rules

Do not silently ignore unknown tokens.

---

# 14. Empty Runtime Maps

Use exact canonical defaults.

If docs define omitted maps as equivalent to empty maps, normalize deterministically to:

```text
{}
```

If docs require them explicitly, follow docs.

Do not invent inconsistent optionality.

---

# 15. Runtime Context Validation Result

Expected caller/context errors MUST use the existing:

```text
TemplateEngineResult<T>
TemplateEngineError
```

foundation.

Do not throw for ordinary invalid runtime context.

Do not introduce another public error/result shape.

---

# 16. Error Path Contract

Use the canonical Task 1 contract:

```text
TemplateEngineError.path:
Array<string | number> | null
```

Examples:

```text
["inputValues", "headline"]
["themeOverrides", "accent"]
["fontSelections", "displayFont"]
```

No string-form paths.

Path is always present.

---

# 17. Stable Error Codes

Use the existing codes where applicable:

```text
missing_required_runtime_input
unknown_runtime_input
invalid_runtime_input_type
invalid_runtime_input_value
unknown_theme_override
invalid_theme_override
unknown_font_selection
invalid_font_selection
engine_invariant_violation
```

Do not add new public codes unless canonical docs explicitly require them.

Aspect/duration unknown-code behavior belongs primarily to Task 3.

---

# 18. Contextual Validation Must Accumulate Errors Deterministically

For one invalid runtime context, return deterministic structured errors.

Do not stop at the first unrelated runtime field error unless canonical docs explicitly require fail-fast.

Preferred/canonical behavior for Task 2:

- validate all runtime map entries
- return all independently discoverable caller errors
- preserve deterministic ordering

Ordering:

```text
1. inputValues in deterministic key order
2. themeOverrides in deterministic key order
3. fontSelections in deterministic key order
```

Within one entry, emit the most specific canonical error only once.

Do not produce duplicate errors for the same defect.

If canonical docs already prescribe another order, docs win.

---

# 19. Do Not Mutate Caller Data

Validation/resolution MUST NOT mutate:

```text
TemplateV1
runtimeContext
runtime value objects
runtime media refs
runtime font selections
```

Add regression tests.

---

# 20. Non-Font Input Resolution Order

For a declared non-font input:

```text
1. valid supplied runtime input value
2. canonical template input defaultValue, if defined
3. if unresolved AND actual rendering/binding requires it → missing_required_runtime_input
```

Do not invent empty fallback values.

Task 2 must preserve the exact default representation from Template Schema.

---

# 21. Declared-but-Unused Input

A declared input that is absent at runtime and has no default MUST NOT fail merely because it exists if no actual template binding requires its value, unless canonical docs explicitly say otherwise.

Resolution errors are tied to values needed by rendering.

This is consistent with the font-specific unused-input rule.

---

# 22. Runtime Value Overrides Default

If a valid runtime value exists for a declared input:

```text
runtime value wins over template default
```

No merging.

---

# 23. Invalid Runtime Value Does Not Fall Back Silently

If a runtime value is explicitly supplied but invalid:

```text
return structured error
```

Do NOT silently ignore it and use the template default.

This is critical.

---

# 24. Text Default Resolution

For TextInput binding resolution:

```text
runtime text
→ TextInput default
→ unresolved error when actually required by binding
```

Use the exact Template Schema TextInput default field/type.

Do not invent another default shape.

---

# 25. Color Default Resolution

For ColorInput:

```text
runtime color
→ ColorInput default
→ unresolved error when required
```

Canonicalize output color.

---

# 26. Image Default Resolution

For ImageInput:

```text
runtime image media ref
→ canonical ImageInput default, if Template Schema V1 supports one
→ unresolved error when required
```

Do NOT invent a default if ImageInput does not support one.

Inspect Phase 1 schema.

---

# 27. Video Default Resolution

For VideoInput:

```text
runtime video media ref
→ canonical VideoInput default, if supported
→ unresolved error when required
```

Do not invent a default.

---

# 28. Audio Default Resolution

For AudioInput:

```text
runtime audio media ref
→ canonical AudioInput default, if supported
→ unresolved error when required
```

Do not invent a default.

---

# 29. Runtime Media Result Identity

When a runtime media value wins, later resolved media identity must remain representable as:

```text
{
  source: "runtimeMedia"
  media: RuntimeMediaRefV1
}
```

Task 2 may expose/internalize the helper needed to create this identity.

Do not resolve media bytes.

---

# 30. Template Asset Default Identity

If a canonical input default uses a declared template asset/dependency, resolve it into the existing Task 1:

```text
ResolvedMediaSourceV1
```

using exact:

```text
dependencyId
resourceId
version
mediaType
```

Do not query a registry.

The identity comes from validated TemplateV1 dependencies.

---

# 31. Theme Resolution

Implement deterministic theme-token resolution.

For each declared token used by later binding resolution:

```text
runtime theme override
→ template declared theme-token value
```

Runtime override wins.

Output is canonical color.

Do not involve Brand Kit directly.

---

# 32. Theme Membership

`DeclaredThemeTokenNameV1` semantic membership is contextual.

A runtime theme key MUST be present in the active template's declared theme-token map.

Lexically valid but undeclared keys are errors.

Add tests.

---

# 33. Theme Binding Resolution Primitive

Implement the reusable primitive needed later to resolve a canonical theme-backed color binding to a concrete canonical color.

Task 2 may implement an internal helper such as conceptually:

```text
resolveThemeTokenColor(...)
```

Use repository naming conventions.

Do not export internal helpers from package root unless canonical public API requires it.

---

# 34. Input Binding Resolution Primitive

Implement reusable internal primitive(s) that resolve declared input-backed values from:

```text
TemplateV1
validated runtime context
input declaration/default
```

Do not resolve whole scenes/nodes yet.

Do not apply animation/timeline behavior.

---

# 35. Static Binding Resolution

Where canonical Template Schema value sources allow a static literal:

- static text stays text
- static color normalizes to canonical color
- static media references remain canonical template-asset identity as defined by schema

Use exact Phase 1 ValueSource variants.

Do not invent static variants not present in Template Schema.

---

# 36. ValueSource Scope

Task 2 may resolve only value-source semantics that are independent of:

- time
- animation
- aspect variants
- duration variants
- group hierarchy

If a binding's final value depends on one of those, leave it for the owning later task.

Do not skip ahead.

---

# 37. Font Resolution — Canonical Chain

For every TextLayer:

```text
1. If layer.fontInputId exists AND runtimeContext.fontSelections
   contains a valid selection for that FontInput:
   use runtime selection.

2. Else if layer.fontInputId exists AND referenced FontInputV1
   has defaultValue:
   resolve that template font dependency.

3. Else:
   resolve layer.fontDependencyId.

4. If the stable template font dependency cannot resolve:
   engine_invariant_violation.
```

This exact order is mandatory.

---

# 38. `fontDependencyId` Is Stable Final Fallback

Even if:

```text
fontInputId
```

exists, `fontDependencyId` remains the final render fallback.

Do not return:

```text
missing_required_runtime_input
```

just because no runtime font selection exists.

---

# 39. Required FontInput Meaning

For Scene Engine:

`FontInputV1.required` does NOT eliminate TextLayer's mandatory `fontDependencyId` fallback.

A referenced required FontInput with no runtime value may still resolve through:

```text
FontInput default
→ TextLayer fontDependencyId
```

---

# 40. Unreferenced FontInput

An unreferenced FontInput MUST NOT cause compile/runtime-context resolution failure merely because it is marked required and has no runtime selection.

Do not validate editor form-completeness policy inside engine rendering.

---

# 41. Template Dependency Font Resolution

When fallback/default refers to template dependency:

- dependency must exist
- dependency type must be font
- construct:

```text
ResolvedFontRefV1 {
  source: "templateDependency"
  dependencyId
  resourceId
  version
}
```

Because valid TemplateV1 semantic validation should already guarantee dependency integrity, an impossible missing/mismatched dependency during engine resolution is:

```text
engine_invariant_violation
```

not an ordinary user runtime error.

---

# 42. Catalog Runtime Font

Valid runtime catalog selection resolves to:

```text
{
  source: "catalog"
  fontId
  version
}
```

No URL/CSS family lookup.

No registry/network lookup.

Application layer already authorized availability.

---

# 43. Project Custom Runtime Font

Valid runtime custom selection resolves to:

```text
{
  source: "projectCustom"
  fontId
  assetId
}
```

No ownership/storage check here.

Application layer already handled authorization.

---

# 44. Font Selection Does Not Become Template Dependency

A project-custom font selection is runtime state.

Do NOT insert it into:

```text
TemplateV1.dependencies
```

Do not mutate template.

---

# 45. Context Validation vs Resolution

Keep two concerns conceptually clean:

1. Runtime context validation/normalization
2. Resolution of specific declared values/bindings/fonts

Implementation may share modules, but do not create one giant function that also performs later compile/timeline work.

---

# 46. Internal Normalized Runtime Context

Task 2 MAY create an internal normalized representation used by later tasks.

If created:

- renderer-neutral
- immutable by convention
- no database/storage objects
- no raw Brand Kit
- no time
- no aspect/duration application
- no scene traversal

Do not expose as a second competing public runtime-context format.

---

# 47. Public API Boundary

It is appropriate for Task 2 to publicly export canonical data contracts/schemas needed by the future public compile API, such as:

```text
TemplateRuntimeContextV1
RuntimeInputValueV1
RuntimeTextValueV1
RuntimeImageValueV1
RuntimeVideoValueV1
RuntimeAudioValueV1
RuntimeColorValueV1
RuntimeFontSelectionV1
```

Do NOT export internal resolution helpers unless `SCENE_ENGINE.md` explicitly makes them public.

---

# 48. Aspect / Duration IDs in Runtime Context

The runtime context may carry:

```text
aspectVariantId?
durationVariantId?
```

Task 2 defines/parses their identifier shape only.

Task 3 owns:

- checking selected variant existence
- applying aspect overrides
- applying duration variants
- timeline impact

Do NOT return `unknown_aspect_variant` / `unknown_duration_variant` from Task 2 unless canonical plan explicitly assigns existence validation here.

---

# 49. No `timeMs`

Task 2 must not add:

```text
timeMs
```

to runtime context.

Logical evaluation time belongs only to:

```text
resolveSceneGraphAtTime()
```

later.

---

# 50. No Frame / FPS / Seed

Do not add:

```text
frame
frameIndex
fps
seed
randomSeed
```

to Task 2 runtime contract.

Persisted effect seeds remain in TemplateV1.

---

# 51. Suggested Module Organization

Follow repository conventions.

Conceptually:

```text
packages/template-engine/src/
  runtime/
    context.ts
    input-values.ts
    theme.ts
    fonts.ts
    bindings.ts
    index.ts
```

Existing Task 1 contracts may stay where they are.

Do not force this exact structure if repository style suggests a better focused arrangement.

Avoid one monolithic file if practical.

---

# 52. Strict Runtime Schemas

Runtime data objects must be strict.

Reject unknown fields.

Do not use `.passthrough()`.

Examples of rejected additions:

```text
url
path
filePath
cssFamily
brandKit
metadata
debug
```

---

# 53. Identifier / SemVer Reuse

Reuse Task 1:

```text
EngineIdentifierV1
EngineExactSemVerV1
```

Do not create duplicate validators with different behavior.

---

# 54. Color Validation Reuse

Prefer a reusable public Template Schema color validator if it exists.

If not publicly exported, reproduce the exact canonical rule in Template Engine and add parity tests against known valid/invalid canonical examples.

Do not broaden accepted syntax.

---

# 55. Input Type Matching Tests

For every declared input family, test correct runtime family accepted:

```text
TextInput  ↔ text
ImageInput ↔ image
VideoInput ↔ video
AudioInput ↔ audio
ColorInput ↔ color
```

FontInput is not in `inputValues`.

---

# 56. Wrong-Type Matrix Tests

Test representative mismatches:

```text
TextInput + color value
ImageInput + video value
VideoInput + image value
AudioInput + text value
ColorInput + text value
FontInput + any RuntimeInputValueV1
```

Expected:

```text
invalid_runtime_input_type
```

with correct segment-array path.

---

# 57. Unknown Input Test

Runtime:

```text
inputValues.unknownInput
```

must yield:

```text
unknown_runtime_input
```

Path:

```text
["inputValues", "unknownInput"]
```

---

# 58. Explicit Invalid Runtime Value Test

When runtime value is malformed but a valid template default exists:

Expected:

```text
invalid_runtime_input_value
```

Do NOT silently use default.

---

# 59. Empty Text Test

Add cases proving:

- empty string is not treated as absent
- validity is determined by the TextInput constraints
- no fallback occurs merely because value is empty

Use canonical schema constraints.

---

# 60. Runtime Media Tests

For image/video/audio:

Test:

- correct mediaType accepted
- wrong mediaType rejected
- URL field rejected
- path field rejected
- raw data field rejected
- unknown field rejected
- valid IDs preserved

---

# 61. Theme Override Tests

Test:

- valid declared token override
- lowercase color canonicalization if canonical parser permits it
- invalid color
- undeclared token
- malformed token name
- omitted override uses template token value through resolution helper
- runtime context not mutated

---

# 62. Font Selection Validation Tests

Test:

- valid catalog font
- valid projectCustom font
- malformed exact SemVer
- unknown FontInput key
- selection on non-FontInput key
- unknown field
- `type:"font"` rejected if not canonical
- URL/path/CSS family rejected

---

# 63. Font Fallback Tests

At minimum test:

### Case A

```text
runtime selection exists
FontInput default exists
fontDependencyId exists
```

Expected:

```text
runtime selection
```

### Case B

```text
no runtime selection
FontInput default exists
fontDependencyId exists
```

Expected:

```text
FontInput default dependency
```

### Case C

```text
no runtime selection
no FontInput default
fontDependencyId exists
```

Expected:

```text
fontDependencyId
```

### Case D

```text
required FontInput
no runtime selection
no FontInput default
fontDependencyId exists
```

Expected:

```text
fontDependencyId
```

### Case E

```text
unreferenced required FontInput
no runtime selection
```

Expected:

```text
no engine failure solely for this reason
```

---

# 64. Font Invariant Test

Construct the narrowest internal/impossible-state test practical:

If a valid-looking layer references a fallback dependency that cannot be resolved after template validation assumptions are bypassed internally, resolution must produce:

```text
engine_invariant_violation
```

Do not weaken TemplateV1 validation to enable this case.

---

# 65. Input Default Tests

For each input type that canonically supports defaultValue:

Test:

```text
runtime value wins
default used when runtime absent
invalid runtime does not fall back
```

Do NOT invent default support for input types whose schema does not provide it.

---

# 66. Declared-but-Unused Non-Font Input Test

Where canonical docs allow it, test a required/declaration with no binding/reference:

Expected:

```text
no missing_required_runtime_input solely because declaration exists
```

If canonical docs distinguish required non-font behavior differently, follow docs and report the distinction.

---

# 67. Binding Resolution Tests

For each canonical binding source supported in Phase 1 and independent of time:

Test applicable cases for:

```text
static
input
theme
```

using exact schema variants.

Verify resolved output contains no unresolved binding object.

Do not implement layer/node resolution.

---

# 68. Deterministic Error Ordering

Given multiple invalid runtime entries, run resolution repeatedly and verify identical error ordering.

Avoid dependence on mutation or unstable iteration.

---

# 69. No Mutation Tests

Deep-freeze or equivalent regression approach where practical.

Verify runtime validation/resolution does not mutate:

- template
- runtime context
- runtime values
- theme overrides
- font selections

Do not add a new deep-freeze dependency.

---

# 70. JSON Compatibility

Runtime public contracts must be JSON-compatible.

Round-trip representative runtime context:

```text
JSON.stringify
JSON.parse
schema parse
```

No Map/Set/class instances.

---

# 71. Security Tests

Explicitly reject runtime payload attempts containing:

```text
url
filePath
path
script
html
css
code
function-like metadata
```

where strict object schemas apply.

Do not evaluate any runtime string as code.

---

# 72. Package Boundary

Task 2 MUST NOT add dependencies on:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
billing
worker
FFmpeg
filesystem/network clients
```

---

# 73. No IO

No:

- fs reads
- HTTP calls
- registry lookups
- font loading
- media probing

Pure deterministic data resolution only.

---

# 74. No Timeline / Aspect Application

Although runtime context carries aspect/duration IDs:

Task 2 does not apply them.

No:

- selected canvas calculation
- layer override application
- scene start calculation
- transition overlap calculation
- totalDuration calculation

Task 3 owns those.

---

# 75. No Scene Graph Generation

Do NOT construct final:

```text
ResolvedSceneGraphV1
```

in Task 2.

You may create small resolved references/primitive values that later tasks consume.

No active scenes.

No resolved nodes.

---

# 76. No Public Compile Function

Do NOT implement the final public:

```text
compileTemplateV1()
```

yet.

Task 9 integrates the engine.

If the Phase 2 plan defines an internal preparation function earlier, keep it internal and narrowly scoped.

---

# 77. Existing Task 1 Regression

All 82 existing Template Engine Task 1 tests must remain green.

Do not loosen strict Scene Graph schemas.

---

# 78. Template Schema Regression

All Phase 1 Template Schema tests must remain green.

Do not modify Template Schema implementation unless a genuine bug in existing public contract is discovered.

If such a bug is found:

STOP and report it instead of silently changing Phase 1.

---

# 79. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run direct package checks for:

```text
packages/template-engine
```

Report exact test counts.

---

# 80. Dependency Audit

Report any dependency changes.

Expected:

```text
none
```

unless an already-approved repository dependency must become direct for package correctness.

Do not add convenience libraries.

---

# 81. CURRENT_STATE Update

After Task 2 successfully passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to reflect:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Next: Task 3 — Aspect, Duration & Timeline Compilation
```

Include:

- runtime contract completed
- runtime input family validation
- theme resolution
- font resolution fallback chain
- binding primitives
- test counts
- quality-gate results

Do not mark Phase 2 complete.

---

# 82. docs/index.md

No status change expected.

Do not modify unless an actual formatting/status error is discovered.

---

# 83. No Canonical Documentation Drift

Do not change:

```text
SCENE_ENGINE.md
TEMPLATE_SCHEMA_V1.md
ARCHITECTURE.md
PHASE_2_SCENE_ENGINE.md
```

merely to match implementation convenience.

If a genuine contradiction is found during preflight:

STOP before coding and report it.

---

# 84. Completion Gate

Task 2 is complete only if:

```text
[ ] preflight contract audit passes
[ ] TemplateRuntimeContextV1 implemented
[ ] RuntimeInputValueV1 has exactly text/image/video/audio/color
[ ] no font variant exists in inputValues
[ ] RuntimeTextValueV1 implemented
[ ] RuntimeImageValueV1 implemented
[ ] RuntimeVideoValueV1 implemented
[ ] RuntimeAudioValueV1 implemented
[ ] RuntimeColorValueV1 implemented
[ ] RuntimeFontSelectionV1 implemented
[ ] runtime context objects are strict
[ ] unknown input IDs rejected
[ ] wrong runtime input types rejected
[ ] invalid runtime values rejected
[ ] explicit invalid runtime value never silently falls back
[ ] runtime media type matching enforced
[ ] theme override membership enforced
[ ] theme colors canonicalized
[ ] unknown theme tokens rejected
[ ] unknown font selections rejected
[ ] font selections on non-font inputs rejected
[ ] inputValues font keys rejected
[ ] input/default resolution implemented for canonical supported defaults
[ ] static/input/theme binding primitives implemented where canonical
[ ] font fallback order implemented exactly
[ ] required FontInput does not eliminate TextLayer fallback
[ ] unreferenced FontInput does not independently fail rendering resolution
[ ] resolved runtime font refs use Task 1 contracts
[ ] no Brand Kit object enters engine
[ ] no URLs/paths/raw bytes
[ ] no mutation
[ ] deterministic error ordering
[ ] no aspect/duration application
[ ] no timeline logic
[ ] no animation
[ ] no typewriter
[ ] no group flattening
[ ] no transition logic
[ ] no audio logical-state calculation
[ ] no final Scene Graph generation
[ ] no compileTemplateV1 public behavior
[ ] no resolveSceneGraphAtTime behavior
[ ] no renderer
[ ] no new forbidden dependencies
[ ] Task 1 tests remain green
[ ] Template Schema tests remain green
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm canonical contract preflight passed.

If it did not pass, stop the report there and list the contradiction.

## Runtime Context

Report exact context fields and optionality.

## Runtime Input Union

List exact five variants.

Explicitly state:

```text
Font is not an inputValues variant.
```

## Runtime Validation

Report:

- unknown-key behavior
- wrong-type behavior
- invalid-value behavior
- error-path behavior

## Media Resolution

Report media identity/type matching and security boundary.

## Theme Resolution

Report override/default order, membership validation and color normalization.

## Font Resolution

Report exact chain:

```text
runtime font selection
→ FontInput default dependency
→ TextLayer fontDependencyId
```

Confirm required FontInput does not eliminate fallback.

## Binding Resolution

Report which static/input/theme primitives were implemented.

## Public API / Exports

List new public contracts.

Confirm final compile/resolve functions were not implemented.

## Tests

Report:

- template-engine test file count
- template-engine test count
- repository total test count
- existing Task 1 tests still passing

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes.

Expected none.

## Scope Check

Confirm these were NOT implemented:

- aspect variant application
- duration variant application
- timeline compilation
- animation interpolation
- typewriter
- group flattening
- transition calculation
- audio logical-state calculation
- final Scene Graph generation
- compileTemplateV1 public behavior
- resolveSceneGraphAtTime behavior
- renderer
- database/storage/queue integration

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 2 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 2 complete. Task 3 may begin.**

or:

**Phase 2 Task 2 incomplete. Do not begin Task 3.**

Do not begin Task 3 automatically.
