# Codex Task — Phase 1 / Task 6
## Device, Card, Effect & Group Layer Contracts

Phase 1 Tasks 1–5 are complete.

Implement only:

**Phase 1 — Task 6: Device / Card / Effect / Group Layers**

Do not begin Task 7.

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
Task 5 — Text/Image/Video/Shape Layers
```

Task 5 added concrete foundations for:

```text
text
image
video
shape
```

and a safe managed source model.

Final `LayerV1` and `SceneV1` intentionally do not exist yet because:

- four layer variants are still missing
- generic animations are Task 7

Task 6 must preserve this incremental-safety boundary.

---

# Goal

Implement the remaining canonical V1 layer contracts:

```text
device
card
effect
group
```

Task 6 must deliver:

- Device layer contract
- Card layer contract
- Effect layer strict discriminated union and parameters
- Group layer contract
- group-local structural checks
- reusable all-eight pre-animation layer union/foundation if safe
- strict validation and tests
- no generic animation implementation
- no final LayerV1 / SceneV1 yet

---

# 1. Canonical Documentation Is Authoritative

Follow:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

exactly.

Do not invent:

- extra device options
- arbitrary card child content
- shader source
- CSS effects
- runtime component references
- group layout engines

If an exact required field, enum or numeric bound is genuinely absent from the canonical specification:

- STOP
- report the contradiction
- do not silently invent schema semantics

---

# 2. Common Layer Composition

Reuse Task 4 common-layer composition.

Every Task 6 layer must require:

```text
id
type
transform
```

and inherit the already implemented common behavior for:

```text
visible
locked
zIndex
opacity
name
activeRange
```

Do not duplicate common validation separately.

---

# 3. animations Boundary

Canonical final layers eventually include:

```text
animations
```

with default:

```text
[]
```

But Task 7 owns the real animation model.

Therefore Task 6 MUST NOT:

- add `animations: unknown[]`
- add `animations: any[]`
- add fake animation placeholders
- expose a final complete `LayerV1`

The concrete Task 6 schemas remain pre-animation foundations.

---

# 4. DeviceLayer Contract

Implement the exact canonical device-layer payload.

Required:

```text
deviceDependencyId
screenSource
screenFit
```

Use exact field names from the canonical schema.

No arbitrary device markup or renderer implementation is allowed.

---

# 5. Device Dependency

`deviceDependencyId`:

- required
- valid canonical `DependencyId`
- later Task 9 verifies the referenced dependency exists and has `type="device"`

Task 6 does not query a Device Library.

Do not add:

- device model URL
- frame asset path
- HTML
- SVG source
- CSS class
- React component name

---

# 6. Device Screen Source

`screenSource` MUST use the canonical safe managed source representation already established in Task 5.

Allowed structural forms:

```text
input reference
asset dependency reference
```

No:

- remote URL
- filesystem path
- base64
- data URL
- raw HTML/video element
- arbitrary expression

Task 9 later verifies source compatibility.

---

# 7. Device Screen Source Compatibility Boundary

Task 6 validates source shape only.

Task 9 will verify:

- input reference exists
- input type is image or video as allowed by canonical schema
- asset dependency exists
- asset media type is image/video as compatible

Do not duplicate document-wide checks here.

---

# 8. Device Screen Fit

Allowed only:

```text
cover
contain
fill
```

Reuse the existing Task 5 media-fit enum/schema.

Do not create a divergent second fit contract.

---

# 9. No Device Runtime Resolution

Do not:

- resolve frame assets
- measure screen cutouts
- load device definitions
- query a catalog/database
- render a mock device

Task 6 defines the persisted contract only.

---

# 10. CardLayer Contract

Implement the exact canonical card-layer payload.

Required:

```text
background
borderRadius
```

Optional:

```text
borderColor
borderWidth
shadowPreset
```

Follow exact canonical field names and bounds.

---

# 11. Card Background

Use the canonical safe color value-source model where the specification requires it.

Expected capabilities:

```text
static color
input-bound color
theme token
```

Do not accept CSS gradients unless explicitly canonical.

Do not add arbitrary CSS background strings.

---

# 12. Card Border Radius

Implement exact canonical numeric rules.

Must be:

- finite
- non-negative
- renderer-neutral logical value
- bounded if the canonical document specifies a maximum

No CSS string:

```text
"24px"
```

---

# 13. Card Border

If `borderColor` is present, use canonical ColorValueSourceV1.

Implement `borderWidth` exactly according to the canonical document.

If the canonical schema defines a relationship such as:

```text
borderWidth requires borderColor
```

or vice versa, enforce it.

If no such relationship is documented, do not invent one.

---

# 14. Card Shadow Preset

Allowed V1 values exactly:

```text
none
sm
md
lg
glow
```

Follow canonical default behavior if one is defined.

If no default is defined, keep it optional.

Do not add arbitrary shadow objects or CSS box-shadow strings.

---

# 15. Card Is Not a Container

Canonical V1 decision:

> Card is a built-in visual primitive and does not embed arbitrary nested content.

Therefore CardLayer MUST NOT contain:

```text
children
childLayerIds
html
content[]
slots
componentRef
```

Visual composition uses normal layers and groups.

Add a regression test rejecting arbitrary nested content fields.

---

# 16. EffectLayer Contract

Implement:

```text
type: "effect"
effect
```

where `effect` is a strict discriminated union.

Allowed V1 effect types ONLY:

```text
glow
grain
dotPattern
gridPattern
```

No custom effect/shader type.

---

# 17. Glow Effect

Canonical fields:

```text
type: "glow"
color
intensity
blur
```

Rules:

```text
color      canonical ColorValueSourceV1
intensity  finite [0,1]
blur       finite [0,500]
```

Follow exact field names from the canonical document.

Strict object.

---

# 18. Grain Effect

Canonical fields:

```text
type: "grain"
amount
seed
```

Rules:

```text
amount finite [0,1]
seed   integer [0, 2147483647]
```

Strict object.

`seed` is persisted for deterministic rendering later.

Do not generate a random seed inside the parser.

---

# 19. DotPattern Effect

Canonical fields:

```text
type: "dotPattern"
color
spacing
radius
opacity
```

Rules:

```text
color    canonical ColorValueSourceV1
spacing  finite (0,1000]
radius   finite (0,500]
opacity  finite [0,1]
```

Strict object.

---

# 20. GridPattern Effect

Canonical fields:

```text
type: "gridPattern"
color
spacing
lineWidth
opacity
```

Rules:

```text
color      canonical ColorValueSourceV1
spacing    finite (0,1000]
lineWidth  finite (0,100]
opacity    finite [0,1]
```

Strict object.

---

# 21. Effect Determinism

Effects contain declarative data only.

Do NOT add:

- custom shader code
- GLSL
- CSS filter expressions
- JavaScript
- random runtime behavior without persisted seed
- renderer-specific implementation flags

Task 6 does not render effects.

---

# 22. Effect Strictness

Reject:

```text
effect.type = "custom"
effect.type = "shader"
effect.type = "blur"
```

unless specifically part of canonical V1 effect union—which it is not.

Note:

Generic animated `blur` is a future animatable property, not a standalone custom EffectLayer type.

Do not conflate them.

---

# 23. GroupLayer Contract

Implement canonical:

```text
type: "group"
childLayerIds
```

`childLayerIds`:

- required
- 1..100 items
- each a canonical LayerId
- unique within the group
- order preserved

Do not silently deduplicate or sort.

---

# 24. Group Self Reference

A GroupLayer MUST NOT contain its own:

```text
id
```

inside:

```text
childLayerIds
```

This is locally decidable and MUST be rejected in Task 6.

Use a stable validation code.

---

# 25. Group Cross-Reference Boundary

The following require scene/document context and belong to Task 9:

- child ID actually exists
- child is in same scene
- child belongs to only one parent group
- cross-group cycles
- nested ancestry cycles

Task 6 should prepare pure helper(s) if useful but MUST NOT require fake scenes to claim those rules are complete.

Do not duplicate Task 9.

---

# 26. Group Single-Parent Canonical Rule

The canonical final rule remains:

> A layer may be ungrouped or child of exactly one group.

Task 6 should preserve/document this rule in types/helpers/comments as appropriate.

Final enforcement occurs when complete scene context exists.

---

# 27. Group Nesting

Groups may reference other group layers in the final document.

Nested groups are allowed.

Cycles are forbidden.

Task 6 does not need to prove graph acyclicity without the final scene layer set.

Task 9 will perform the full graph check.

---

# 28. Group Transform

Group uses the normal Task 4:

```text
transform
```

Do not invent a second child-layout transform model.

Future Template Engine composes parent/child transforms.

Task 6 validates persisted structure only.

---

# 29. No Automatic Layout

Group is not:

- flexbox
- grid
- stack layout
- responsive container

Do not add layout-direction/gap/alignment fields.

---

# 30. All-Eight Pre-Animation Union

After Tasks 5 and 6, all eight layer payload types exist structurally:

```text
text
image
video
shape
device
card
effect
group
```

Task 6 MAY create a strict discriminated union representing all eight **pre-animation layer foundations**.

If exported, it MUST be clearly named so it cannot be mistaken for final canonical `LayerV1`.

For example conceptually:

```text
LayerCoreV1
LayerFoundationV1
PreAnimationLayerV1
```

Use repository naming conventions.

Do not call it final `LayerV1`.

---

# 31. No Placeholder Variants

The all-eight pre-animation union must contain real validated schemas only.

No:

```text
unknown
any
passthrough
future
```

variant.

---

# 32. Layer Type Exhaustiveness

The pre-animation union must reject:

```text
component
audio
html
custom
```

as layer types.

Canonical V1 visual layer set remains exactly eight.

Audio is root-level timeline media later, not a visual layer.

---

# 33. Layer ID Duplicate Helper

Task 4 prepared global layer-ID validation foundation.

If Task 6's all-eight union enables a cleaner generic duplicate-ID collection helper, reuse/extend the existing helper rather than create a second incompatible implementation.

Final template-global uniqueness across scenes is Task 9.

---

# 34. Scene Composition Boundary

Do NOT yet expose final `SceneV1`.

Even though all eight structural layer variants now exist, each final layer still lacks the canonical:

```text
animations
```

field from Task 7.

Therefore scene finalization must wait.

No:

```text
SceneV1 { layers: PreAnimationLayerV1[] }
```

under the canonical final public name.

---

# 35. animations Boundary Reconfirmed

Task 7 will add:

- animation tracks
- keyframes
- easing
- property allowlist
- `animations: []` default
- final animation-aware layer composition

Task 6 must not implement generic animation fields.

---

# 36. Validation Codes

Add stable validation codes as required.

Examples conceptually:

```text
invalid_device_layer
invalid_device_dependency
invalid_device_screen_source
invalid_card_layer
invalid_shadow_preset
invalid_effect_layer
unsupported_effect_type
invalid_effect_parameter
invalid_group_layer
empty_group
duplicate_group_child
group_self_reference
```

Use established naming conventions.

Do not require callers to parse messages.

---

# 37. Strict Validation

All Task 6 models must be strict:

- Device payload
- Card payload
- every Effect variant
- Effect union wrapper
- Group payload

Unknown fields fail.

No `.passthrough()`.

---

# 38. Plain JSON Only

No:

- classes
- functions
- RegExp
- Date
- Map/Set
- cyclic persisted structures

Groups reference IDs, not nested object graphs.

---

# 39. No Runtime Components

Do not add:

```text
componentRef
componentDependencyId
component layer
```

Reusable components remain authoring-time expansion only.

Add a regression assertion if useful.

---

# 40. No Remote / Filesystem Sources

Device screen sources follow Task 5 source safety.

Explicitly ensure Task 6 cannot introduce:

- URL
- file path
- data URI
- raw SVG/HTML

through device fields.

---

# 41. Required Tests — DeviceLayer

Test at minimum:

- valid input screen source
- valid asset screen source
- valid screenFit values
- invalid screenFit rejected
- valid DependencyId
- invalid dependency ID syntax
- remote source shape rejected
- filesystem source shape rejected
- unknown field rejected
- Task 4 common defaults preserved

Do not test catalog lookup.

---

# 42. Required Tests — CardLayer

Test:

- valid required card
- canonical background source forms
- borderRadius valid/invalid
- optional border color
- optional border width
- all shadow presets
- invalid shadow preset
- arbitrary children/content rejected
- CSS shadow string field rejected
- unknown field rejected
- common defaults preserved

Follow exact canonical relationships for border fields.

---

# 43. Required Tests — Glow Effect

Test:

- valid glow
- static/input/theme color forms where allowed
- intensity 0 and 1 accepted
- intensity outside range rejected
- blur 0 and 500 accepted
- blur outside range rejected
- unknown field rejected

---

# 44. Required Tests — Grain Effect

Test:

- valid grain
- amount boundaries
- amount outside range
- seed 0
- seed max
- negative seed rejected
- over-max seed rejected
- floating seed rejected
- unknown field rejected

---

# 45. Required Tests — DotPattern

Test:

- valid dot pattern
- spacing >0
- spacing zero rejected
- spacing >1000 rejected
- radius >0
- radius >500 rejected
- opacity boundaries
- invalid color source
- unknown field rejected

---

# 46. Required Tests — GridPattern

Test:

- valid grid pattern
- spacing bounds
- lineWidth bounds
- opacity bounds
- invalid color
- unknown field rejected

---

# 47. Required Tests — Effect Union

Test:

- glow branch
- grain branch
- dotPattern branch
- gridPattern branch
- unknown effect type rejected
- custom/shader field rejected
- deterministic seed remains parsed exactly

---

# 48. Required Tests — GroupLayer

Test:

- one child accepted
- multiple unique children accepted
- 100 children accepted
- 101 rejected
- empty children rejected
- duplicate child ID rejected
- self-reference rejected
- invalid child ID rejected
- child order preserved
- unknown field rejected
- common defaults preserved

Do not falsely claim cycle/multi-parent checks are complete.

---

# 49. Required Tests — Eight-Layer Foundation Union

If the all-eight pre-animation union is created:

Test all branches:

```text
text
image
video
shape
device
card
effect
group
```

Also test:

```text
component rejected
audio rejected
unknown type rejected
```

The type must narrow correctly in TypeScript.

---

# 50. Task 5 Regression

All Task 5 layer tests must remain green.

Do not weaken:

- text/font rules
- typewriter
- source security
- image masks
- video defaults
- shape local rules

---

# 51. Tasks 1–4 Regression

All prior tests remain green.

No schema semantics may regress.

---

# 52. File Organization

Prefer focused modules, e.g.:

```text
src/
  device-layer.ts
  card-layer.ts
  effect-layer.ts
  group-layer.ts
  layer-foundation.ts
```

or equivalent following repository conventions.

Avoid a monolithic file.

Keep `index.ts` deliberate.

---

# 53. Public API

Expose only stable Task 6 building blocks.

Likely:

```text
device layer foundation
card layer foundation
effect discriminated union
group layer foundation
pre-animation eight-layer union
```

Do NOT export final:

```text
LayerV1
SceneV1
TemplateV1
```

---

# 54. No New Third-Party Dependencies

Use existing Zod and package utilities.

Do not add:

- shader libraries
- graph libraries
- CSS parsers
- layout engines

Group cycle validation can later be implemented with simple application logic; no graph package is needed now.

---

# 55. No Database / Storage / Queue Changes

Do not modify:

```text
packages/database
packages/storage
packages/queue
apps/worker
```

No migration.

No file IO.

---

# 56. No Device Library Implementation

Do not implement the actual Device Library catalog.

Device resource existence is not structural schema validation.

---

# 57. No Scene Engine

Do not:

- compose group transforms
- calculate device screen crop
- render card shadows
- render effects
- calculate z-order

This task only defines/validates persisted data.

---

# 58. Task 7 Boundary

Task 7 owns:

```text
animations
animation tracks
keyframes
easing
animatable property allowlist
final animation-aware LayerV1 composition
```

Do not begin any of this work.

---

# 59. Task 8 Boundary

Do not implement:

- transitions
- aspect variants
- duration variants
- audio tracks

---

# 60. Task 9 Boundary

Do not implement final document-wide checks:

- device dependency exists/type matches
- screen source input/asset compatibility
- group child exists
- same-scene grouping
- multi-parent grouping
- group cycles
- template-global layer ID uniqueness
- full dependency/input/theme reference compatibility

Those belong to Task 9.

---

# 61. Quality Gates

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

# 62. CURRENT_STATE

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
Task 6 — Device/Card/Effect/Group Layers

Next:
Task 7 — Animations and Keyframes
```

Also record:

- four new layer contracts
- effect types
- group local rules
- all-eight pre-animation union if created
- final LayerV1 still not exposed
- test results

Do not mark Phase 1 complete.

---

# 63. Canonical Docs

Do not change `TEMPLATE_SCHEMA_V1.md` semantics merely to fit code.

If a real contradiction is discovered:

- stop
- report it
- do not silently choose new behavior

---

# 64. Git Safety

Do not commit generated artifacts or secrets.

Do not push.

---

# 65. Completion Gate

Task 6 is complete only if:

```text
[ ] Device layer contract implemented
[ ] deviceDependencyId structural validation implemented
[ ] safe screenSource reused
[ ] screenFit reused
[ ] Card layer contract implemented
[ ] Card cannot embed arbitrary child content
[ ] canonical shadow presets implemented
[ ] Glow effect implemented
[ ] Grain effect implemented
[ ] DotPattern effect implemented
[ ] GridPattern effect implemented
[ ] custom/shader effects rejected
[ ] Group layer implemented
[ ] 1..100 unique child IDs enforced
[ ] self-reference rejected
[ ] child order preserved
[ ] full cycle/multi-parent checks correctly deferred to Task 9
[ ] all-eight pre-animation union exists if architecturally useful
[ ] no final LayerV1 exposed
[ ] no final SceneV1 exposed
[ ] no animation placeholders added
[ ] no runtime component dependency/layer added
[ ] Tasks 1–5 regressions pass
[ ] Task 6 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 66. Completion Report

Report exactly:

## Changed

List important files.

## Device Layer

Report:

- dependency reference
- screen source
- fit
- deferred compatibility checks

## Card Layer

Report:

- background
- border
- shadow preset
- no-child-content rule

## Effects

Report all four effect types and canonical parameter bounds.

## Group Layer

Report:

- child collection
- self-reference behavior
- ordering
- locally enforced rules
- Task 9 deferred graph rules

## Eight-Layer Foundation

State whether an all-eight pre-animation union was created and its exact name.

Explicitly confirm it is NOT final `LayerV1`.

## Incremental Safety

Confirm:

- no final LayerV1
- no final SceneV1
- no unknown[]/any animation placeholder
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

- generic animations/keyframes/easing
- final LayerV1
- final SceneV1
- transitions
- aspect variants
- duration variants
- audioTracks
- document-wide cross-reference validation
- Device Library runtime
- Scene Engine

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 6 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 6 complete. Task 7 may begin.**

or:

**Phase 1 Task 6 incomplete. Do not begin Task 7.**

Do not begin Task 7 automatically.
