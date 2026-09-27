# Codex Task — Phase 1 / Task 3
## Inputs, Bindings & Theme Tokens

Phase 1 Tasks 1 and 2 are complete.

Implement only:

**Phase 1 — Task 3: Inputs, Bindings and Theme Tokens**

Do not begin Task 4.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
7. current `packages/template-schema` source and tests

Read Product Spec only if a direct input/font/theme requirement needs confirmation.

Do not load unrelated documentation.

---

# Current State

Completed:

```text
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
```

The package currently contains:

- schema version
- template version
- identifiers
- metadata
- category
- tags
- access tier
- canvas
- limits
- validation issue/result foundation
- font/device/asset dependencies
- safe incremental root composition

There is still no complete `TemplateV1` parser.

Task 3 must preserve that safety boundary.

---

# Goal

Implement the canonical V1 user-input, binding and theme-token contracts.

Task 3 must deliver:

- `InputDefinitionV1` discriminated union
- text input
- image input
- video input
- audio input
- color input
- font input
- input collection validation
- explicit static/input/theme binding representation
- canonical color validation
- core theme tokens
- bounded custom theme tokens
- theme-token identifier validation
- collision prevention
- reusable theme-token reference validation foundation
- safe incremental root composition

Do not implement scenes or layers.

---

# 1. Package Scope

All code belongs in:

```text
packages/template-schema
```

Do not create another package.

Do not add:

- database lookup
- media inspection
- font loading
- storage access
- entitlement checks
- renderer behavior

Task 3 defines data contracts only.

---

# 2. InputDefinitionV1 Common Contract

Implement the exact discriminated union documented by `TEMPLATE_SCHEMA_V1.md`.

Every input definition MUST contain:

```text
id
type
label
required
```

Optional common field:

```text
description
```

`required` MUST be explicitly persisted as:

```text
true | false
```

Do not silently default it.

---

# 3. Input ID

Input `id` uses the existing canonical identifier primitive.

Rules:

- required
- globally unique inside the template input collection
- bounded by canonical ID limit
- no path syntax
- no whitespace
- no arbitrary expressions

Do not generate IDs inside validation.

---

# 4. Input Label

Use the canonical label/string limits from the documentation.

At minimum:

```text
1..120 Unicode characters
```

Plain text only.

Do not add HTML or Markdown semantics.

---

# 5. Input Description

Optional.

Use the canonical description limit.

At minimum:

```text
0..1000 Unicode characters
```

Plain text only.

---

# 6. TextInputV1

Implement exactly:

```text
type: "text"
id
label
required
description?
defaultValue?
constraints?
```

Allowed constraints ONLY:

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

If constraints object exists, it must be strict.

Unknown constraint fields must fail.

Do not add regex/pattern validation in V1 unless canonical docs explicitly require it.

---

# 7. Text Default Value

`defaultValue` is optional plain text.

If provided, it MUST satisfy the declared input constraints.

Examples:

- shorter than `minLength` → invalid
- longer than `maxLength` → invalid
- default containing more logical lines than `maxLines` → invalid

Use deterministic newline handling.

At minimum treat:

```text
\n
\r\n
```

consistently.

Do not interpret HTML line breaks.

---

# 8. Required Text Input

The Template Schema definition may omit `defaultValue` even when:

```text
required=true
```

This is valid because the end user/project may supply the value later.

Do not reject required text input merely because template default is absent.

Project-level completeness validation belongs later.

---

# 9. ImageInputV1

Implement exactly:

```text
type: "image"
id
label
required
description?
constraints?
```

Allowed constraints only:

```text
preferredAspectRatio?
minWidth?
minHeight?
```

No URL.

No MIME string.

No filesystem path.

Actual image-file validation belongs to media/application layers later.

---

# 10. Preferred Aspect Ratio

Follow the exact canonical representation documented in `TEMPLATE_SCHEMA_V1.md`.

If the canonical document defines a numeric or structured ratio representation, implement exactly that.

Do NOT invent a string format such as:

```text
"16:9"
```

unless the canonical document explicitly uses it.

If the canonical document is unexpectedly ambiguous here:

- STOP
- report the contradiction
- do not invent a representation silently

---

# 11. Image Dimension Constraints

For:

```text
minWidth
minHeight
```

use positive bounded integers.

Do not use export-size rules from Store Validator.

These are input preferences/constraints only.

Use canonical bounds if explicitly documented.

If no narrower canonical limit exists, use safe positive integer validation without inventing unrelated platform-specific limits.

---

# 12. VideoInputV1

Implement exactly:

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

Rules:

- maxDurationMs positive integer
- must remain within canonical V1 safety ceiling
- preferred aspect ratio uses the same canonical representation as image input

Do not add codec/bitrate/FPS validation.

Those belong to media normalization/export layers.

---

# 13. AudioInputV1

Audio is mandatory V1 schema capability.

Implement exactly:

```text
type: "audio"
id
label
required
description?
constraints?
```

Allowed constraint:

```text
maxDurationMs?
```

Rules:

- positive integer
- bounded by canonical total-duration/media safety rules where documented

Do not leave audio conditional.

Do not implement audio tracks yet.

AudioTrack belongs to Task 8.

---

# 14. ColorInputV1

Implement exactly:

```text
type: "color"
id
label
required
description?
defaultValue?
```

Canonical color representation:

```text
#RRGGBB
```

Use the exact normalization rule in the canonical document.

If documentation states canonical uppercase, normalized parsed output MUST use uppercase.

Examples:

```text
#FFFFFF
#7C3AED
#0F172A
```

Reject:

```text
red
rgb(...)
rgba(...)
hsl(...)
var(...)
url(...)
expression(...)
#FFF
```

unless a form is explicitly permitted by the canonical spec.

Do not accept arbitrary CSS color syntax.

---

# 15. Canonical Color Type

Create/export a reusable canonical color type/schema.

Suggested semantic name:

```text
ColorHexV1
```

or repository-consistent equivalent.

It will be reused later by:

- theme tokens
- text color
- shape fill/stroke
- effects

Do not duplicate color validation per model.

---

# 16. FontInputV1

Implement exactly:

```text
type: "font"
id
label
required
description?
defaultValue?
```

`defaultValue`, when present, is:

```text
DependencyId
```

It represents the template's default selected font dependency.

Do not store:

- font family string
- URL
- file path
- uploaded font bytes
- project-owned font ID as a template dependency

---

# 17. FontInput Default Structural Validation

Task 3 MUST validate:

```text
defaultValue
```

has valid `DependencyId` syntax.

Task 3 does NOT yet need to prove document-wide that the dependency:

- exists
- has `type="font"`

That cross-reference belongs to Task 9.

Do not prematurely duplicate Task 9.

---

# 18. Project Custom Font Boundary

Preserve the documented rule:

At project runtime, a FontInput may resolve to:

```text
approved catalog font
OR
authorized project-owned custom font
```

But Task 3 must NOT implement:

- project font selection persistence
- upload
- entitlement
- ownership
- MIME validation
- font parsing
- storage
- licensing

Do not add custom project fonts to `dependencies[]`.

---

# 19. InputDefinitionV1 Union

Create a strict discriminated union for:

```text
text
image
video
audio
color
font
```

Unknown input types must fail.

Explicitly reject examples such as:

```text
number
select
html
script
file
```

unless a future schema version adds them.

---

# 20. Input Collection

Implement reusable validation for:

```text
InputDefinitionV1[]
```

Rules:

```text
default at root: []
maximum: TEMPLATE_SCHEMA_LIMITS.inputs
unique input id
```

Canonical maximum is:

```text
100
```

Do not silently deduplicate.

Do not reorder inputs.

Input array order is editor/display order where relevant.

---

# 21. Duplicate Input IDs

Two input definitions may not share the same `id`, even if types differ.

Reject with a stable validation code.

Example:

```text
appName text
appName color
```

is invalid.

---

# 22. Binding Philosophy

V1 bindings MUST remain explicit structured data.

Allowed binding kinds:

```text
static
input
theme
```

No arbitrary expressions.

Do not implement:

```text
"{{appName}}"
"${appName}"
eval(...)
JavaScript
template expressions
```

---

# 23. StaticValueSourceV1

Define a reusable static binding form.

Conceptual:

```json
{
  "kind": "static",
  "value": "..."
}
```

The actual value schema MUST be type-specific.

Do not create one unsafe:

```text
value: unknown
```

public runtime schema that bypasses later type validation.

Use factories/composable helpers or explicit schemas.

---

# 24. InputValueSourceV1

Define:

```json
{
  "kind": "input",
  "inputId": "..."
}
```

`inputId` uses canonical identifier rules.

Task 3 validates structural syntax only.

Document-wide proof that the referenced input exists and has a compatible input type belongs to Task 9 and later layer-specific semantics.

---

# 25. ThemeValueSourceV1

Define:

```json
{
  "kind": "theme",
  "token": "..."
}
```

The token must satisfy canonical theme-token identifier validation.

Existence in the current ThemeTokenMap can be checked by a reusable Task 3 helper where the map is available.

Do not require layer models yet.

---

# 26. Type-Specific Value Source Foundation

Build the binding API so later tasks can define safe types such as:

```text
StringValueSourceV1
ColorValueSourceV1
```

without accepting incompatible values.

For example:

```text
ColorValueSourceV1
```

may allow:

- static canonical `#RRGGBB`
- color input binding
- theme token binding

But document-wide input-type compatibility is later semantic validation.

Do not create a generic `ValueSourceV1<any>` escape hatch.

---

# 27. Canonical Theme Tokens

Implement required core tokens:

```text
primary
secondary
accent
background
text
```

Every valid `ThemeTokenMapV1` MUST include all five.

Each core token value is canonical:

```text
#RRGGBB
```

No missing core token.

No arbitrary CSS.

---

# 28. Custom Theme Tokens

V1 allows up to:

```text
32
```

custom theme tokens.

Implement this explicitly.

Custom tokens:

- are optional
- use canonical token identifier grammar
- cannot collide with core token names
- must be unique
- values use canonical `#RRGGBB`

Do not silently overwrite collisions.

---

# 29. Theme Token Representation

Follow the exact persisted representation from `TEMPLATE_SCHEMA_V1.md`.

If canonical docs use one object map containing core + custom entries, use that.

If docs define separate:

```text
core
custom
```

structures, use that instead.

Do not invent a new shape.

The final type must support:

- required five core tokens
- maximum 32 custom tokens

---

# 30. Theme Token Identifier

Create/reuse a bounded token identifier validator.

It should be conservative and deterministic.

Do not allow:

- whitespace
- dot-path expressions
- braces/template syntax
- CSS custom-property syntax unless explicitly canonical
- core-name duplication for custom tokens

Use canonical documented rules.

---

# 31. Unknown Theme Token Validation

Task 3 must provide a reusable validation capability for checking a theme reference against a known ThemeTokenMap.

Example concept:

```text
validateThemeTokenReference(token, themeTokens)
```

or equivalent internal/public helper if justified.

Requirements:

- core token accepted
- existing custom token accepted
- unknown token rejected
- stable validation code

Do not scan future layers yet.

Task 9 will perform document-wide reference traversal.

---

# 32. Theme Binding Security

Theme binding token is an identifier, not a CSS expression.

Reject strings such as:

```text
var(--primary)
primary; background:url(...)
{{primary}}
```

if they violate identifier grammar.

---

# 33. Input Binding Security

`inputId` is an identifier only.

Do not permit:

```text
input.appName
../appName
${appName}
```

unless canonical ID grammar explicitly permits those characters—which it should not.

---

# 34. Root Composition

Extend safe incremental root composition with real:

```text
inputs
themeTokens
```

models.

Canonical root behavior:

```text
inputs → []
```

when omitted.

`themeTokens` remains REQUIRED at canonical full-root level.

Be careful with incremental root foundation:

- do not weaken existing Task 1–2 root fields
- do not expose a fake complete TemplateV1 parser
- do not add permissive placeholders for scenes/layers/variants/audio

---

# 35. ThemeTokens Root Requirement

Because `themeTokens` is a canonical required root field, the Task 3 root composition should make it truly required at the stage where Task 3 root shape is parsed.

Do not give the entire theme-token map an undocumented default.

All five core values must be explicitly present.

---

# 36. Inputs Root Default

When `inputs` is omitted in the Task 3 root composition:

```text
inputs = []
```

must be normalized.

Do not add default fake inputs.

---

# 37. Existing Dependencies

Task 3 root composition must preserve:

```text
dependencies
```

from Task 2 exactly.

Do not alter dependency semantics.

---

# 38. No Full TemplateV1 Parser Yet

Tasks 4–8 still have unimplemented canonical root fields.

Therefore Task 3 must NOT expose a public parser claiming to validate complete `TemplateV1`.

Continue the safe incremental composition strategy.

Do not solve this using:

```text
unknown[]
any
passthrough
```

for future fields.

---

# 39. Validation Codes

Add stable Task 3 validation codes.

Examples conceptually:

```text
unsupported_input_type
duplicate_input_id
invalid_input_constraint
invalid_default_value
invalid_color
missing_core_theme_token
duplicate_theme_token
theme_token_collision
unknown_theme_token
invalid_value_source
```

Follow existing naming conventions.

Do not create duplicate codes for identical conditions unnecessarily.

---

# 40. Strict Validation

Every Task 3 object must reject unknown fields.

At minimum:

- each input variant
- each constraints object
- each binding variant
- theme-token structure

No `.passthrough()`.

---

# 41. Plain JSON Only

Accepted persisted values must remain JSON-compatible.

Reject runtime-only constructs.

Do not persist:

- RegExp
- function
- Map
- Set
- Date
- class instance

---

# 42. Required Tests — Input Common Fields

Test:

- valid common input structure
- missing id
- missing type
- missing label
- missing required boolean
- extra unknown field
- invalid IDs
- oversized label/description

---

# 43. Required Tests — Text Input

Test:

- valid minimal text input
- valid default
- minLength
- maxLength
- maxLines
- invalid min/max relationship
- default shorter than min
- default longer than max
- default exceeding maxLines
- unknown constraint field
- required input without default remains valid

---

# 44. Required Tests — Image Input

Test:

- valid minimal image input
- valid constraints
- invalid aspect-ratio representation
- invalid minWidth/minHeight
- URL-like unsupported field rejected
- unknown constraint rejected

Use exact canonical aspect representation.

---

# 45. Required Tests — Video Input

Test:

- valid minimal video input
- valid maxDurationMs
- invalid zero/negative duration
- valid preferred aspect
- unsupported codec/bitrate field rejected

---

# 46. Required Tests — Audio Input

Test:

- valid minimal audio input
- valid maxDurationMs
- invalid zero/negative duration
- unsupported media implementation fields rejected

---

# 47. Required Tests — Color Input

Test:

- valid canonical color
- normalization behavior
- invalid short hex
- invalid CSS name
- invalid rgb/var/url expression
- malformed hex

---

# 48. Required Tests — Font Input

Test:

- valid font input without default
- valid DependencyId default
- invalid dependency ID syntax rejected
- URL/family-string style invalid default rejected if not valid DependencyId

Do not attempt dependency type existence validation yet.

---

# 49. Required Tests — Input Union/Collection

Test:

- all six allowed types
- unknown type rejected
- empty collection accepted
- omitted root inputs normalize to []
- 100 accepted
- 101 rejected
- duplicate input ID rejected

---

# 50. Required Tests — Bindings

Test structural behavior for:

```text
static
input
theme
```

At minimum:

- valid static typed source
- valid input source
- valid theme source
- unknown kind rejected
- extra fields rejected
- invalid inputId rejected
- invalid theme token syntax rejected
- no expression syntax accepted

---

# 51. Required Tests — Theme Tokens

Test:

- all five core tokens required
- valid core-only map
- canonical color normalization
- missing core token rejected
- invalid color rejected
- one custom token accepted
- 32 custom tokens accepted
- 33 rejected
- custom/core collision rejected
- duplicate custom token impossible/rejected according to representation
- invalid custom token ID rejected
- unknown theme reference helper rejects missing token
- known core/custom reference accepted

---

# 52. Required Tests — Root Composition

Test the Task 3 incremental root:

- Task 1 fields still required
- dependencies still parse
- dependencies omitted → []
- inputs omitted → []
- themeTokens required
- valid inputs/themeTokens parse
- invalid input fails root parse
- invalid theme map fails root parse
- no future child arrays accepted through permissive placeholders

---

# 53. Regression Tests

All Task 1 and Task 2 tests must remain green.

Do not weaken:

- SemVer
- strict object behavior
- dependency union
- component rejection
- duplicate dependency IDs
- UTF-8 size helper

---

# 54. File Organization

Prefer focused modules, e.g. conceptually:

```text
src/
  colors.ts
  inputs.ts
  bindings.ts
  theme.ts
```

Use repository conventions.

Do not dump all code into `index.ts`.

Keep `index.ts` as deliberate public exports.

---

# 55. Public API

Export stable Task 3 types/schemas/utilities needed later.

Likely:

```text
InputDefinitionV1
TextInputV1
ImageInputV1
VideoInputV1
AudioInputV1
ColorInputV1
FontInputV1
ColorHexV1
ThemeTokenMapV1
binding/value-source types
```

Do not export internal collection/refinement implementation unless useful.

---

# 56. No New Third-Party Dependencies

Prefer zero new dependencies.

Zod already exists.

Do not add:

- color library
- expression parser
- media library
- font library

for this task.

---

# 57. No Database / Storage / Queue

Do not modify or import:

```text
@app-promo/database
@app-promo/storage
@app-promo/queue
```

No migration.

No file IO.

No catalog lookup.

---

# 58. No Scenes / Layers

Task 4 owns:

- SceneV1
- common layer fields
- TransformV1
- activeRange
- z-index
- common layer IDs

Do not implement them now.

---

# 59. No Concrete Layer Bindings Yet

Task 3 defines reusable binding contracts.

Do not implement:

- TextLayer.content
- ImageLayer.source
- VideoLayer.source
- DeviceLayer.screenSource

Those belong to later layer tasks.

---

# 60. No AudioTrack Yet

AudioInput exists now.

Root-level:

```text
audioTracks
```

belongs to Task 8.

Do not implement it in Task 3.

---

# 61. No Document-Wide Cross-Reference Validation

Task 9 owns cross-reference validation across the final template.

Task 3 may validate only relationships where all required context is local and available, such as:

- duplicate input IDs
- custom token collision
- direct theme-token existence helper

Do not traverse future scenes/layers.

---

# 62. Quality Gates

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

# 63. CURRENT_STATE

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

Next:
Task 4 — Scene and Common Layer Foundation
```

Also record:

- six input types
- color format
- binding kinds
- five core theme tokens
- max 32 custom tokens
- root composition status
- tests/results

Do not mark Phase 1 complete.

---

# 64. Canonical Documentation

Do not alter canonical schema semantics.

If a real contradiction appears:

- stop
- report it
- do not silently choose a new representation

Especially do not invent an aspect-ratio representation if the spec is ambiguous.

---

# 65. Git Safety

Do not commit generated artifacts/secrets.

Do not push.

---

# 66. Completion Gate

Task 3 is complete only if:

```text
[ ] all six input variants implemented
[ ] InputDefinitionV1 strict discriminated union exists
[ ] input IDs unique
[ ] max 100 inputs enforced
[ ] text constraints/default semantics implemented
[ ] image/video aspect constraint follows canonical spec
[ ] audio input implemented
[ ] canonical #RRGGBB color validation implemented
[ ] font default uses DependencyId syntax
[ ] project custom-font boundary preserved
[ ] static/input/theme binding foundation implemented
[ ] no arbitrary expressions supported
[ ] five core theme tokens required
[ ] max 32 custom tokens supported
[ ] core/custom collisions rejected
[ ] unknown theme-token checking foundation exists
[ ] inputs root default [] implemented
[ ] themeTokens root field required
[ ] no unsafe full TemplateV1 parser exposed
[ ] no permissive future placeholders added
[ ] Task 1–2 regression tests pass
[ ] Task 3 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 67. Completion Report

Report exactly:

## Changed

List important files.

## Inputs

Report all six input variants and their constraints.

## Bindings

Report:

```text
static
input
theme
```

and confirm no expression language exists.

## Colors

Report canonical persisted/normalized representation.

## Fonts

Confirm:

- template default uses DependencyId
- project custom font remains application-level override
- no project custom font added to dependencies[]

## Theme Tokens

Report:

- five required core tokens
- custom-token maximum
- collision behavior
- unknown-token reference behavior

## Root Composition

Explain:

- inputs default
- themeTokens requirement
- dependency preservation
- no unsafe complete TemplateV1 parser

## Tests

Report package test count and repository test count.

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

- scenes
- transforms
- layers
- animation
- transition
- aspect variants
- duration variants
- audio tracks
- document-wide cross-reference validation
- Scene Engine

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 3 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 3 complete. Task 4 may begin.**

or:

**Phase 1 Task 3 incomplete. Do not begin Task 4.**

Do not begin Task 4 automatically.
