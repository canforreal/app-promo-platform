# Codex Task — Phase 1 / Task 11
## Final Template Schema Audit & Phase 1 Closure

Phase 1 Tasks 1–10 are complete.

This is the FINAL Phase 1 task.

Implement only:

**Phase 1 — Task 11: Final Schema Audit and Phase 1 Closure**

Do NOT begin Phase 2 / Scene Engine implementation.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/product/PRODUCT_SPEC.md` — only Template Schema-relevant sections
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
8. current `packages/template-schema` implementation
9. current `packages/template-schema` tests and fixtures

Do not load unrelated billing, SEO, deployment or admin documentation unless a direct Phase 1 contradiction must be checked.

---

# Purpose

Task 11 is NOT a feature task.

Its job is to prove that the Template Schema V1 implementation is:

- complete
- canonical
- deterministic
- strict
- secure at the schema boundary
- renderer-neutral
- versioned
- bounded
- semantically validated
- test-covered
- documentation-consistent
- ready for the future Scene Engine

Do not mark Phase 1 complete merely because Tasks 1–10 reported success.

Audit the actual repository.

---

# Current Phase 1 Implementation

Tasks completed before this audit:

```text
Task 1  — Package and Root Schema Foundation
Task 2  — Dependency Identity and Core Runtime Dependency Union
Task 3  — Inputs, Bindings and Theme Tokens
Task 4  — Scene and Common Layer Foundation
Task 5  — Text/Image/Video/Shape Layers
Task 6  — Device/Card/Effect/Group Layers
Task 7  — Animations and Keyframes
Task 8  — Transitions, Aspect/Duration Variants and Audio Timeline
Task 9  — Dependency Cross-Reference and Semantic Validation
Task 10 — Limits, Security/Compatibility Fixtures and Round-Trip Tests
```

Canonical APIs should now exist:

```text
TemplateV1
parseTemplateV1()
validateTemplateV1()
```

---

# 1. Audit Rule

Do not assume prior reports are correct.

Inspect the real source, tests, package manifest and canonical documents.

For every discrepancy classify:

```text
Blocker
High
Medium
Low
```

If a real implementation defect is found:

- make only the minimum canonical fix
- add/update a regression test
- rerun the full verification suite

If the defect requires a NEW schema/product decision:

- STOP
- report the contradiction
- do not invent semantics

---

# 2. Canonical Acceptance Checklist

Audit every acceptance criterion in:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

Every required V1 item must be represented in code and tests.

No Blocker/High ambiguity may remain.

---

# 3. Root Contract Audit

Verify canonical required root fields:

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

Verify canonical optional/default arrays:

```text
tags              → []
inputs            → []
aspectVariants    → []
durationVariants  → []
transitions       → []
dependencies      → []
audioTracks       → []
```

Verify:

- strict root
- unknown fields rejected
- no permissive child structures
- normalized output stable

---

# 4. Versioning Audit

Verify:

```text
schemaVersion = "1.0"
```

only.

Verify exact SemVer for:

```text
templateVersion
dependency.version
```

No ranges.

No `latest`.

Schema version and template version must remain distinct concepts.

---

# 5. Identifier Audit

Verify canonical identifier behavior for:

- template IDs
- scene IDs
- layer IDs
- input IDs
- dependency IDs
- resource IDs
- audio-track IDs
- duration variant IDs
- theme-token identifiers where applicable

Verify path/expression-like invalid identifiers do not bypass checks.

---

# 6. Metadata / Category / Tags / Tier / Canvas

Verify Task 1 foundation remains canonical:

- metadata required/optional fields
- plain text boundaries
- locale rules
- category reference
- tag uniqueness/limit
- access tiers
- canvas bounds

No later task may have weakened these validators.

---

# 7. Dependency Audit

Canonical runtime dependency types MUST remain exactly:

```text
font
device
asset
```

Verify:

- exact versions
- asset mediaType
- duplicate DependencyId rejection
- no component runtime dependency
- no remote URL/path/binary payload
- no project custom-font injection into `dependencies[]`

---

# 8. Reusable Component Boundary

Verify canonical decision remains:

```text
versioned authoring component
→ expanded before persistence
→ concrete canonical layers
```

No:

```text
component layer
component runtime dependency
runtime component expansion
```

must exist in Template Schema V1.

---

# 9. Input Model Audit

Verify exactly six V1 inputs:

```text
text
image
video
audio
color
font
```

Check:

- common fields
- strict variants
- constraints
- defaults
- max 100
- duplicate ID rejection
- project custom-font boundary
- no executable expression input type

---

# 10. Binding Audit

Verify canonical structured bindings:

```text
static
input
theme
```

No arbitrary expression language.

No:

```text
eval
JavaScript
{{...}}
${...}
```

as binding mechanisms.

Plain user-facing text content must not be incorrectly treated as executable code merely because it contains punctuation.

---

# 11. Theme Audit

Verify required core tokens:

```text
primary
secondary
accent
background
text
```

Verify:

- canonical color normalization
- max 32 custom tokens
- identifier validation
- core/custom collision rejection
- unknown token references rejected semantically

---

# 12. Scene Audit

Verify `SceneV1`:

```text
id
durationMs
layers
name?
```

Check:

- strictness
- 1..50 scenes
- unique scene IDs
- scene ordering preserved
- empty layer list behavior follows docs
- no undocumented sort/order field

---

# 13. Common Layer Audit

Verify every final `LayerV1` requires:

```text
id
type
transform
```

and canonical normalized fields:

```text
visible
locked
zIndex
opacity
animations
```

Verify optional:

```text
name
activeRange
```

Check:

- transform required
- transform defaults
- opacity
- zIndex integer
- activeRange
- no permissive fields

---

# 14. Eight-Layer Audit

Final `LayerV1` MUST contain exactly:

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

Reject:

```text
component
audio
custom
html
```

No accidental extra variant.

---

# 15. TextLayer Audit

Verify:

- content binding
- required fallback `fontDependencyId`
- optional `fontInputId`
- font weight enum
- font sizing
- line height
- letter spacing
- horizontal/vertical alignment
- color source
- overflow modes
- shrink/minFontSize relation
- maxLines
- typed persisted typewriter/textReveal

Verify no system/browser-font fallback becomes canonical.

---

# 16. ImageLayer Audit

Verify:

- managed source only
- fit enum
- border radius
- canonical masks
- no remote/filesystem/base64 source
- no arbitrary SVG/path execution

---

# 17. VideoLayer Audit

Verify:

- managed source only
- fit enum
- startOffsetMs
- loop default
- muted default
- no codec/renderer settings in schema

---

# 18. ShapeLayer Audit

Verify:

```text
rectangle
ellipse
line
```

Check:

- fill
- stroke
- strokeWidth
- cornerRadius only where allowed
- no arbitrary path/SVG schema

---

# 19. DeviceLayer Audit

Verify:

- device dependency reference
- managed screen source
- screen fit
- no HTML/SVG/runtime renderer payload

Semantic validation must enforce compatible dependency/source types.

---

# 20. CardLayer Audit

Verify:

- background
- border radius
- border fields
- allowed shadow preset
- no arbitrary children/nesting/content/component fields

---

# 21. EffectLayer Audit

Verify exactly:

```text
glow
grain
dotPattern
gridPattern
```

Check canonical bounds.

Verify:

```text
BlurAmountV1 finite [0,500]
```

where applicable.

No shader/custom/CSS executable effect.

---

# 22. GroupLayer Audit

Verify:

- 1..100 unique child IDs
- order preserved
- self-reference rejection

Document-wide semantics must enforce:

- child exists
- same scene
- one parent
- no cycles

Nested acyclic groups remain valid.

---

# 23. Transform / Geometry Audit

Verify:

- finite numbers
- dimensions
- scale bounds
- anchors
- defaults
- negative off-canvas x/y allowed
- no CSS units

---

# 24. Timing Coordinate Audit

Verify canonical distinction:

Scene-local:

```text
activeRange
keyframes
textReveal.startMs
```

Template-global:

```text
audioTracks start/end
```

Media-source-local:

```text
VideoLayer.startOffsetMs
AudioTrack.sourceOffsetMs
```

No persisted FPS/frame index.

---

# 25. Animation Audit

Verify exactly seven properties:

```text
x
y
scaleX
scaleY
rotationDeg
opacity
blur
```

Check:

- typed property-specific values
- easing enum
- one track per property
- duplicate property rejection
- max keyframe safety limit
- sorted keyframes
- duplicate time rejection
- scene/activeRange timing checks
- blur [0,500]
- no interpolation engine inside schema package

---

# 26. Transition Audit

Verify:

```text
fade
slide
wipe
zoom
blur
push
```

Check:

- exact fields
- easing reuse
- adjacent scene rule
- forward-only
- one per pair
- duration validation
- middle overlap rule if canonical
- array order preserved

---

# 27. Timeline Formula Audit

Verify canonical base total duration:

```text
sum(scene.durationMs) - sum(transition.durationMs)
```

Check:

- no transition time addition
- no auto-fix
- total > 0
- total <= 120000 ms

Verify scene-global starts use the same overlap semantics.

---

# 28. Aspect Variant Audit

Verify IDs:

```text
portrait
square
landscape
```

Check:

- max 3
- CanvasV1
- layer override map
- allowed universal overrides
- text-only override rules
- target existence
- target layer type compatibility
- missing override fallback to base
- no forbidden animation/content/source override

---

# 29. Duration Variant Audit

Verify:

- complete scene map
- no missing scene
- no unknown scene
- positive integer durations
- max 20
- transition revalidation
- activeRange revalidation
- keyframe revalidation
- typewriter revalidation
- total duration revalidation
- no clipping/scaling/repair

---

# 30. AudioTrack Audit

Verify:

- root-level, not LayerV1
- managed audio source
- template-global start/end
- sourceOffsetMs
- volume
- explicit loop
- fade defaults
- max 16
- unique IDs
- base timeline validation
- duration-variant timeline validation
- no media probing/playback

---

# 31. Cross-Reference Audit

Verify document-wide compatibility matrix for:

- text input
- color input
- image input
- video input
- audio input
- font input
- font dependency
- device dependency
- asset media type
- theme token
- group child
- aspect target
- transitions

No reference field should escape semantic validation.

---

# 32. Global Layer-ID Audit

Verify:

> Layer IDs are globally unique across the entire template.

Not only per scene.

Ensure the Task 10 fix for:

```text
500 total layers
```

is also template-global.

---

# 33. Total Layer Limit Audit

Verify:

```text
500 total layers accepted
501 rejected
```

across multiple scenes if needed.

Ensure no per-scene-only loophole remains.

---

# 34. Defensive Limits Audit

Verify all canonical limits are centralized and enforced where relevant:

```text
1 MiB UTF-8 serialized template
50 scenes
500 total layers
100 inputs
50 tags
32 animation-track safety limit
500 keyframes/track
100 transition safety limit
16 audio tracks
3 aspect variants
20 duration variants
120000 ms total computed duration
128-char IDs
120-char names/labels
1000-char descriptions
```

Understand/document lower natural semantic maxima separately.

Do not change constants merely because practical V1 max may be lower.

---

# 35. Strict Object Audit

Verify unknown-field rejection at representative depth:

- root
- metadata
- dependencies
- inputs
- constraints
- layers
- transform
- keyframes
- effects
- transitions
- aspect overrides
- duration variants
- audio tracks

No `.passthrough()` loophole in canonical persisted models.

---

# 36. Executable-Code Safety Audit

Verify Template Schema has no mechanism for:

- JavaScript
- TypeScript
- shell commands
- arbitrary expression evaluation
- remote scripts
- executable HTML
- custom shaders
- arbitrary package import

Plain text fields remain plain text and are not executed.

---

# 37. Remote Source Safety Audit

Verify canonical schema cannot directly reference arbitrary:

```text
http://
https://
file://
data:
filesystem path
```

for managed media/font/device resources.

Managed IDs only.

---

# 38. Canonical API Audit

Verify:

```text
parseTemplateV1()
validateTemplateV1()
```

guarantees match documentation.

On parse success:

- normalized
- structural valid
- semantic valid
- safe `TemplateV1`

On failure:

- no unsafe/partial TemplateV1

Validation result:

- stable codes
- actionable paths
- severity
- deterministic behavior

---

# 39. External Boundary Audit

Document/verify that TemplateV1 validation does NOT prove:

- external resource actually exists
- media bytes are valid
- font bytes are safe
- custom project font ownership
- entitlement
- Store Validator compliance
- rendering compatibility with a specific browser/device

These belong to future application/engine layers.

---

# 40. Round-Trip Audit

Verify all valid fixtures:

```text
parse
→ serialize
→ parse
```

remain semantically stable.

Complex fixture must remain stable through repeated round trips.

Check:

- defaults
- color normalization
- array ordering
- IDs
- timing

No semantic drift.

---

# 41. Fixture Audit

Verify Task 10 includes at minimum valid fixtures for:

```text
minimal image
multi-scene video
device
responsive
duration variant
animated
audio
complex reference
```

Verify invalid fixture/test coverage spans all major canonical failure categories.

Do not require one fixture per every individual assertion if programmatic matrix coverage is stronger and clear.

---

# 42. Invalid Fixture Expected-Reason Audit

Verify invalid fixtures/tests fail for the intended reason.

Avoid fixtures that accidentally fail earlier for unrelated malformed structure and therefore never exercise the target semantic rule.

---

# 43. Caller Mutation Audit

Verify parse/validation does not mutate user input objects.

Canonical normalized output may be a new object.

No hidden sorting/reordering/repair.

---

# 44. Determinism Audit

Verify:

- keyframes not auto-sorted
- scenes not reordered
- layers not reordered
- transitions not reordered
- group children not reordered
- errors deterministic
- grain seed persisted, not randomly generated

---

# 45. Package Dependency Audit

Inspect:

```text
packages/template-schema/package.json
```

Allowed current runtime dependency should remain minimal.

Expected:

```text
zod
```

Must NOT depend on:

```text
react
next
fastify
pg
database
storage
queue
billing
worker
renderer
ffmpeg
```

---

# 46. Source Import Boundary Audit

Inspect Template Schema source imports.

No accidental architecture leakage into:

- database
- storage
- queue
- billing
- web
- worker
- renderer

must exist.

---

# 47. Public API Audit

Inspect public exports.

Expose only deliberate stable contract.

Ensure test-only/internal helpers are not accidentally exported.

If structural intermediate types remain public, their non-semantic guarantee must be clear.

Prefer canonical callers to use:

```text
parseTemplateV1
validateTemplateV1
```

---

# 48. No Renderer Implementation

Verify Phase 1 contains no:

- Scene Graph
- frame evaluator
- interpolation math
- DOM rendering
- canvas rendering
- FFmpeg
- audio playback
- transition rendering
- responsive layout resolution

Foundation/schema helpers are allowed only if they remain pure validation/data helpers.

---

# 49. No Database Persistence

Verify no template database schema/migration was introduced in Phase 1.

Template persistence is not part of Phase 1.

---

# 50. No Template Studio Implementation

Verify no editor UI/timeline UI was introduced.

Only schema contracts.

---

# 51. Full Test Suite

Run template-schema package tests directly.

Record:

- test file count
- test count
- pass/fail

All must pass.

---

# 52. Full Repository Verification

Run at minimum:

```text
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Do not skip unrelated failing tests.

---

# 53. Security / Dependency Checks

Run existing repository checks where available and relevant:

```text
pnpm security:secrets
pnpm audit:dependencies
```

or repository-equivalent commands.

A newly discovered critical/high dependency or secret issue must be investigated before Phase 1 closure.

Do not automatically upgrade unrelated dependencies merely to silence informational warnings.

---

# 54. Database / Queue Regression

Phase 1 did not intentionally change database/queue infrastructure.

A full Phase 1 final audit SHOULD confirm foundation regressions have not occurred.

If local PostgreSQL is available and existing commands remain configured, run:

```text
pnpm db:test
pnpm queue:test
```

If these are not part of normal root tests.

Do not modify infrastructure merely for Phase 1.

Record actual results.

---

# 55. Runtime Apps Regression

Phase 1 is a package/domain phase.

A short smoke check of web/API/worker is optional if root build/test already protects them, but recommended for final closure if existing scripts make it inexpensive.

Do not turn this into deployment work.

---

# 56. Documentation Consistency Audit

Compare implementation against:

```text
AGENTS.md
ARCHITECTURE.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
docs/plans/CURRENT_STATE.md
```

No implementation semantics should exist only in code but contradict the canonical docs.

If code discovered/fixed a previously missing documented rule during Tasks 1–10, verify documentation is synchronized where necessary.

---

# 57. Phase 1 Acceptance Checklist

Explicitly audit the final acceptance checklist in `TEMPLATE_SCHEMA_V1.md`.

At minimum confirm:

```text
[ ] root schema exists
[ ] schema version enforced
[ ] strict parsing exists
[ ] all eight V1 layer types modeled
[ ] inputs and bindings modeled
[ ] theme tokens modeled
[ ] scenes modeled
[ ] aspect variants modeled
[ ] duration variants modeled
[ ] animations/keyframes modeled
[ ] transitions modeled
[ ] audio input modeled
[ ] root-level audioTracks modeled
[ ] dependencies use exact versions
[ ] runtime dependencies are font/device/asset only
[ ] components are authoring-time expanded
[ ] defensive limits exist
[ ] cross-reference validation exists
[ ] semantic/timing validation exists
[ ] group single-parent/cycles enforced
[ ] z-index deterministic contract preserved
[ ] typewriter typed persisted model exists
[ ] validation severity semantics defined
[ ] valid fixtures pass
[ ] invalid fixtures fail for intended reasons
[ ] round-trip tests pass
[ ] package has no renderer/database/billing dependency leakage
[ ] documentation matches implementation
```

---

# 58. Finding Classification

Classify all remaining findings:

```text
Blocker
High
Medium
Low
```

For each finding include:

- file/document
- location
- issue
- impact
- minimum correction

Do not invent V2 feature requests as findings.

---

# 59. Completion Rule

Phase 1 may close only if:

```text
Blocker = 0
High = 0
```

Additionally, any Medium issue that affects:

- persisted schema semantics
- timing determinism
- security boundary
- compatibility
- cross-reference correctness
- versioning

must be fixed before closure.

Pure editorial/maintenance Low issues may remain if documented.

---

# 60. Minimal Fix Policy

If an audit finds a real canonical implementation bug:

1. make the smallest correct change
2. add a regression test
3. rerun affected tests
4. rerun full Task 11 verification

Do not refactor large working areas unnecessarily.

---

# 61. Phase 1 Final Decision

Use exactly one:

```text
PHASE 1 COMPLETE
```

or:

```text
PHASE 1 NOT COMPLETE
```

Do not use conditional language in the final decision.

---

# 62. CURRENT_STATE Update — If Complete

If and only if the audit passes, update:

```text
docs/plans/CURRENT_STATE.md
```

to reflect:

```text
Current Phase:
Phase 1 — Complete

Completed:
Template Schema V1

Next:
Phase 2 — Scene Engine Documentation Preparation
```

Record:

- canonical schema version
- final TemplateV1 API
- final test counts
- fixture coverage
- known non-blocking issues
- no Scene Engine implementation yet

---

# 63. docs/index.md — Next Documentation Status

Do not implement Scene Engine.

Check the existing planned entry:

```text
docs/architecture/SCENE_ENGINE.md
```

If it is still `REQUIRED BEFORE PHASE` / `PLANNED`, leave that status truthful.

The next work after Phase 1 is to PREPARE and REVIEW Scene Engine documentation before implementation.

Do not mark a nonexistent document AVAILABLE.

---

# 64. Next Recommended Work

If Phase 1 completes, recommend only:

> Prepare and review the Phase 2 Scene Engine documentation package.

Do not begin Scene Engine implementation automatically.

Likely future required docs should include at least:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Create them only in the next explicitly requested task, not now.

---

# 65. No Phase 2 Code

Do NOT create:

- `template-engine` implementation
- Scene Graph
- scene renderer
- frame evaluator
- interpolation code
- preview
- render pipeline

during Task 11.

---

# 66. Git Safety

Verify:

- no secrets
- no generated fixture artifacts outside intended test files
- no binary media
- no huge accidental files

Do not push.

Do not create a remote.

---

# 67. Final Completion Report

Report EXACTLY these sections:

## Audit Summary

State number of:

```text
Blocker
High
Medium
Low
```

findings.

## Canonical Schema

Summarize:

- version
- root
- layer types
- inputs
- dependencies
- variants
- timing/audio
- validation APIs

## Acceptance Checklist

Report whether every canonical acceptance item passed.

Mention any failed item explicitly.

## Security Boundary

Confirm:

- strict schema
- no executable schema mechanism
- no arbitrary remote/filesystem media source
- defensive limits
- no unsafe template returned on failure

Do not claim full application security.

## Compatibility / Fixtures

Report:

- valid fixture count/types
- invalid fixture coverage
- round-trip status
- near-limit status

## Package Boundary

Report dependencies/import audit.

## Verification

Report exact results for:

```text
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
template-schema direct tests
security:secrets
audit:dependencies
db:test if run
queue:test if run
```

Do not claim a command passed if it was not run.

## Fixes During Audit

List any Task 11 source/test/doc fixes.

If none:

```text
No Task 11 implementation fix was required.
```

## Documentation

State final `CURRENT_STATE.md` Phase status.

## Known Issues

List only real remaining non-blocking issues.

## Final Decision

Use exactly one:

**PHASE 1 COMPLETE**

or:

**PHASE 1 NOT COMPLETE**

If complete, end with exactly:

> Next: Prepare and review the Phase 2 Scene Engine documentation package. Do not begin Scene Engine implementation yet.

Do not begin Phase 2 automatically.
