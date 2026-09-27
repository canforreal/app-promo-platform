# Codex Task — Phase 1 / Task 10
## Limits, Security Fixtures, Compatibility Fixtures & Round-Trip Tests

Phase 1 Tasks 1–9 are complete.

Implement only:

**Phase 1 — Task 10: Limits, Security/Compatibility Fixtures and Round-Trip Tests**

Do not begin Task 11.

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

Do not load unrelated product documentation unless a specific fixture requirement cannot be resolved from the canonical schema.

---

# Current State

Completed:

```text
Task 1 — Package and Root Schema Foundation
Task 2 — Dependency Identity and Core Runtime Dependency Union
Task 3 — Inputs, Bindings and Theme Tokens
Task 4 — Scene and Common Layer Foundation
Task 5 — Text/Image/Video/Shape Layers
Task 6 — Device/Card/Effect/Group Layers
Task 7 — Animations and Keyframes
Task 8 — Transitions, Aspect/Duration Variants and Audio Timeline
Task 9 — Dependency Cross-Reference and Semantic Validation
```

Canonical APIs now exist:

```text
TemplateV1
parseTemplateV1()
validateTemplateV1()
```

Task 10 must harden them.

---

# Primary Goal

Prove that Template Schema V1 is:

- strict
- bounded
- non-executable
- renderer-neutral
- deterministic
- round-trip safe
- resistant to malformed/hostile template documents
- compatible across representative V1 template shapes
- free from accidental dependency leakage

This is primarily a TEST / FIXTURE / HARDENING task.

Do not add new product capabilities.

---

# 1. No New Schema Features

Do NOT add:

- new layer types
- new input types
- new animation properties
- new easing values
- new transition types
- new effect types
- new aspect IDs
- new dependency types
- runtime component support
- new renderer behavior

If a test exposes a genuine bug against the already reviewed canonical specification:

- make the smallest safe fix
- add a regression test
- report it

Do not expand semantics.

---

# 2. Fixture Organization

Create a clear fixture structure inside:

```text
packages/template-schema/test/fixtures/
```

Recommended:

```text
fixtures/
  valid/
  invalid/
```

Use JSON fixtures where practical.

TypeScript builders/helpers may supplement fixtures for near-limit/generated cases.

Do not store:

- copyrighted production assets
- binary media
- base64 blobs
- remote URLs in valid fixtures

Use managed placeholder identifiers only.

---

# 3. Required Valid Fixtures

Create at least these canonical valid fixtures:

```text
minimal-image-template
multi-scene-video-template
device-template
responsive-template
duration-variant-template
animated-template
audio-template
complex-reference-template
```

Every valid fixture MUST pass:

```text
parseTemplateV1()
validateTemplateV1()
```

---

# 4. Minimal Image Template

Create the smallest practical valid V1 fixture demonstrating:

- valid root
- required theme tokens
- one scene
- one image layer
- managed source
- minimum required dependency/input declarations as appropriate

Keep it genuinely minimal.

Do not include optional complexity solely to inflate coverage.

---

# 5. Multi-Scene Video Template

Must demonstrate:

- at least two scenes
- video layer
- transition
- template duration overlap semantics
- managed video source
- valid scene-local timing

---

# 6. Device Template

Must demonstrate:

- device dependency
- DeviceLayer
- valid image or video screen source
- compatible declared dependency/input
- safe fit

No actual Device Library lookup.

---

# 7. Responsive Template

Must demonstrate:

- base canvas
- at least two aspect variants
- valid transform/visibility override
- valid text-only override on TextLayer
- no forbidden aspect override fields

---

# 8. Duration Variant Template

Must demonstrate:

- multiple scenes
- complete duration maps
- at least two duration variants
- transitions that remain valid under every variant
- animations/active ranges that remain valid
- audio timing that remains valid

---

# 9. Animated Template

Must demonstrate:

- multiple animation properties
- sorted keyframes
- unique keyframe times
- allowed easing
- blur within canonical range
- one track per property
- activeRange interaction

---

# 10. Audio Template

Must demonstrate:

- AudioInput or audio asset dependency
- AudioTrackV1
- template-global timing
- optional endMs case
- no-endMs truncation-valid case if useful
- fade values
- volume/loop

---

# 11. Complex Reference Template

Create one realistic bounded integration fixture using many V1 capabilities together:

- multiple scenes
- multiple layer types
- dependencies
- inputs
- core/custom theme tokens
- animations
- transitions
- aspect variants
- duration variants
- audio track
- group nesting without cycles

This is a compatibility fixture, not a production marketing template.

No external catalog/network dependency.

---

# 12. Required Invalid Fixture Families

Create invalid fixtures covering the major canonical rejection paths.

At minimum include all categories below.

Do not rely only on programmatic mutation tests; keep representative persisted invalid JSON fixtures where useful.

---

# 13. Invalid — Schema / Root

Fixtures for:

```text
unsupported schemaVersion
malformed templateVersion
unknown root field
missing required root field
oversized serialized document
```

---

# 14. Invalid — IDs

Fixtures for:

```text
duplicate scene ID
duplicate global layer ID across scenes
duplicate input ID
duplicate dependency ID
duplicate audio-track ID
invalid identifier syntax
path-like identifier
```

---

# 15. Invalid — Executable / Unsafe Content

Fixtures attempting:

```text
script field
JavaScript expression field
arbitrary template expression
remote script URL
filesystem path source
remote media URL
data URL
base64-like direct source
custom shader field
executable HTML field
```

All must fail.

Do not execute fixture content.

---

# 16. Invalid — Dependency Model

Fixtures for:

```text
runtime component dependency
unknown dependency type
SemVer range instead of exact version
TextLayer fontDependencyId → non-font dependency
FontInput defaultValue → non-font dependency
DeviceLayer deviceDependencyId → non-device dependency
image source → video/audio asset
video source → image/audio asset
audio source → image/video asset
```

---

# 17. Invalid — Input Compatibility

Fixtures for:

```text
TextLayer content → non-text input
color source → non-color input
ImageLayer source → non-image input
VideoLayer source → non-video input
AudioTrack source → non-audio input
Device screen source → audio/text/color/font input
fontInputId → non-font input
missing input reference
```

---

# 18. Invalid — Theme Tokens

Fixtures for:

```text
missing required core theme token
invalid theme color
unknown theme token binding
custom token invalid identifier
custom token collision with core token
over custom-token limit
```

Follow the actual representation used by the implementation.

---

# 19. Invalid — Layers

Fixtures for:

```text
unknown layer type
component layer
audio visual layer
missing transform
invalid opacity
invalid transform dimensions
remote image/video source
invalid text overflow relationship
invalid font weight
invalid typewriter model
invalid mask
invalid shape cornerRadius usage
CardLayer arbitrary child content
custom EffectLayer shader/effect
GroupLayer direct self-reference
```

---

# 20. Invalid — Animation

Fixtures for:

```text
unsupported animation property
duplicate animation property tracks
unsorted keyframes
duplicate keyframe time
negative keyframe time
keyframe outside scene
keyframe outside activeRange
opacity outside [0,1]
scale outside canonical range
blur < 0
blur > 500
unsupported easing
```

---

# 21. Invalid — Group Graph

Fixtures for:

```text
missing group child
cross-scene child
multiple parent groups
2-node cycle
3-node cycle
```

Keep direct self-reference fixture too if not already covered.

---

# 22. Invalid — Transitions

Fixtures for:

```text
unknown scene reference
self transition
backward transition
skipped/non-adjacent transition
duplicate adjacent-pair transition
duration longer than source scene
duration longer than destination scene
invalid middle-scene overlap
unsupported transition type
```

---

# 23. Invalid — Aspect Variants

Fixtures for:

```text
duplicate aspect ID
unknown aspect ID
override unknown layer
text-only override on non-text layer
forbidden override field
invalid override transform
over aspect-variant limit
```

---

# 24. Invalid — Duration Variants

Fixtures for:

```text
missing scene in duration map
unknown extra scene in duration map
zero duration
negative duration
floating duration
transition invalid after shortening
activeRange invalid after shortening
keyframe invalid after shortening
typewriter invalid after shortening
variant total duration > limit
over duration-variant limit
```

No auto-repair.

---

# 25. Invalid — Audio

Fixtures for:

```text
wrong source input type
wrong asset media type
startMs at/after invalid total-duration boundary
endMs <= startMs
endMs beyond base duration
explicit endMs beyond shorter duration variant
volume < 0
volume > 1
negative sourceOffsetMs
negative fade
fade greater than effective track duration
over audio-track limit
```

---

# 26. Defensive Limit Matrix

Create explicit boundary tests for canonical `TEMPLATE_SCHEMA_LIMITS`.

At minimum cover:

```text
serialized template <= 1 MiB
scenes <= 50
total layers <= 500
inputs <= 100
tags <= 50
animation tracks per layer safety limit <= 32
keyframes per track <= 500
transitions <= 100 safety limit
audio tracks <= 16
aspect variants <= 3
duration variants <= 20
total computed duration <= 120000 ms
IDs <= 128 chars
names/labels <= 120 chars
description <= 1000 chars
```

---

# 27. Natural Semantic Maximums vs Safety Limits

Some generic safety limits exceed what current V1 semantics can naturally reach.

Examples:

- only seven unique animatable properties currently exist, so a semantically valid layer naturally has at most seven tracks even though safety limit is 32
- with max 50 scenes and adjacent-only transitions, a semantically valid template naturally has at most 49 transitions even though the generic safety limit is 100

Do NOT weaken or change canonical constants merely because semantic maxima are lower.

Test:

- canonical constants remain correct
- natural semantic rules still reject impossible duplicate/invalid structures
- no code assumes safety ceiling equals practical semantic maximum

Document this in tests/comments only where useful.

---

# 28. Total Layer Limit

The canonical limit:

```text
500 total layers per template
```

is template-global.

Add tests proving:

- exactly 500 total layers can be structurally/semantically valid if otherwise legitimate and test construction remains practical
- 501 total layers are rejected

Do NOT accidentally apply 500 per scene.

Keep test runtime reasonable.

Use generated fixtures/builders if JSON files would be unwieldy.

---

# 29. Scene Limit

Test:

```text
50 accepted
51 rejected
```

Construct minimal valid scenes.

Ensure global layer IDs remain unique.

---

# 30. Input Limit

Test:

```text
100 accepted
101 rejected
```

with unique IDs.

---

# 31. Tag Limit

Test:

```text
50 accepted
51 rejected
```

No duplicate tags in the accepted boundary case.

---

# 32. Keyframe Limit

Test:

```text
500 accepted
501 rejected
```

with strictly increasing unique integer `timeMs`.

Ensure owning scene/activeRange duration can validly contain them.

Do not create duplicate-time noise in the valid case.

---

# 33. Audio Track Limit

Test:

```text
16 accepted
17 rejected
```

with unique IDs and valid timing.

---

# 34. Aspect Variant Limit

Test:

- the only canonical IDs are portrait/square/landscape
- all 3 can coexist
- a fourth variant is invalid by type/count semantics

Do not invent a fourth valid aspect ID merely to test count overflow.

---

# 35. Duration Variant Limit

Test:

```text
20 accepted
21 rejected
```

with complete scene maps.

---

# 36. Total Duration Limit

Test:

```text
120000 ms accepted
>120000 rejected
```

using canonical transition overlap calculations.

Also test a duration variant at and above the limit.

---

# 37. UTF-8 Serialized Size

Test byte-size, not JS character length.

Include:

- ASCII boundary-oriented case
- multibyte Unicode case
- just-under/at allowed behavior as practical
- over-limit rejection

Do not create memory-heavy pathological tests.

Use controlled generated strings.

---

# 38. String Length Boundaries

Test exact boundaries for:

```text
identifier 128
name/label 120
description 1000
```

and one-over failures.

Include Unicode cases where relevant.

---

# 39. Canonical Color Round-Trip

Because valid lowercase hex input normalizes to canonical uppercase:

Test:

```text
input
→ parseTemplateV1
→ normalized TemplateV1
→ JSON.stringify
→ parseTemplateV1
```

and verify canonical uppercase remains stable.

Do not require raw input JSON byte equality.

---

# 40. Full Round-Trip Contract

For every valid compatibility fixture:

```text
fixture JSON/object
→ parseTemplateV1
→ normalized TemplateV1
→ JSON.stringify
→ JSON.parse
→ parseTemplateV1
```

The second normalized TemplateV1 MUST be deeply equivalent to the first normalized TemplateV1.

This is semantic round-trip equality.

Property-order byte equality is NOT required.

---

# 41. Repeated Round-Trip Stability

For the complex fixture, run at least:

```text
parse → serialize → parse → serialize → parse
```

and verify no semantic drift.

Defaults must not multiply/change.

Colors must remain canonical.

Array ordering must remain stable.

---

# 42. No Mutation Test

Verify canonical parse/validate does not mutate the caller's input object where practical.

At minimum test representative nested input:

- scenes
- layers
- keyframes
- transitions
- group children

Do not require object identity preservation for normalized output.

Input data itself should remain unchanged.

---

# 43. Deterministic Validation Errors

For representative invalid fixtures with multiple semantic errors:

Run validation more than once and verify issue ordering/codes/paths are deterministic.

Do not require English message text to be a permanent compatibility contract unless documentation says so.

Focus on:

```text
code
path
severity
```

---

# 44. No Unsafe Template on Failure

For invalid fixtures:

```text
validateTemplateV1()
```

must not expose a canonical unsafe `template`.

`parseTemplateV1()` must not return partial data.

Add explicit regression coverage.

---

# 45. Strict Unknown-Field Sweep

Create representative unknown-field tests at multiple depths:

- root
- metadata
- dependency
- input
- constraints
- layer
- transform
- keyframe
- transition
- aspect override
- duration variant
- audio track
- effect object

Every unknown field should fail where canonical object is strict.

---

# 46. Prototype / JSON Safety

Test safe rejection/behavior for suspicious object shapes where practical.

Do not execute code.

Ensure canonical parsing does not depend on:

- class instances
- functions
- Map
- Set
- Date

For JSON-facing fixtures, plain JSON remains the canonical format.

If prototype-pollution-specific object creation is tested, do so safely and without introducing a security dependency.

---

# 47. Remote URL / SSRF Boundary

Create clear regression tests proving canonical template data cannot directly encode remote media/font/device URLs.

Reject direct URLs in fields that should only contain IDs/source unions.

This helps preserve later SSRF boundary.

Do not perform any network request in tests.

---

# 48. Filesystem Path Boundary

Test Windows and POSIX-style path attempts in source/resource-reference contexts where canonical identifier grammar forbids them.

Examples:

```text
C:\Windows\...
..\secret
../../secret
/etc/passwd
file:///...
```

Do not access the filesystem.

---

# 49. Executable Expression Boundary

Test representative attempts such as:

```text
{{appName}}
${appName}
javascript:...
eval(...)
<script>...</script>
```

only in fields where such constructs should fail due to strict structure/identifier/source rules.

Do not overclaim that arbitrary plain user text fields can never contain punctuation that happens to resemble code.

Important distinction:

- executable schema mechanisms are forbidden
- plain TextInput/TextLayer literal user-facing content may contain ordinary characters as plain text unless the canonical spec forbids them

Do not incorrectly ban harmless text content.

---

# 50. Compatibility Fixture Metadata

Each valid fixture should have a short test description of which contract it demonstrates.

Avoid adding undocumented fields inside the fixture itself solely for test metadata.

Use test code/file naming for descriptions.

---

# 51. Fixture Loader

If helpful, create a small test-only fixture loader.

Requirements:

- test-only
- safe JSON parse
- no production dependency
- deterministic paths
- no network

Do not expose fixture loader from package public API.

---

# 52. JSON Fixture Validation

Add a test that discovers all JSON files under:

```text
fixtures/valid
```

and requires every one to validate.

Similarly, invalid fixture tests should assert each expected invalid fixture fails, preferably with an expected code/category mapping.

Do not rely only on filename without checking meaningful failure.

---

# 53. Invalid Fixture Expected Codes

Maintain a test-side mapping such as conceptually:

```text
fixtureName → expected validation code(s)
```

This prevents invalid fixtures from "passing" merely because they fail for an unrelated accidental reason.

Do not put expected codes into canonical fixture JSON itself unless useful.

---

# 54. Package Dependency Audit

Audit:

```text
packages/template-schema/package.json
```

At Task 10 completion, package must NOT depend on:

```text
react
next
fastify
pg
@app-promo/database
@app-promo/storage
@app-promo/queue
@app-promo/billing
ffmpeg wrappers
browser rendering libraries
```

Expected external runtime validation dependency may remain:

```text
zod
```

No new third-party dependency should be necessary.

---

# 55. Import Boundary Test

If practical and low-cost, add a test/script check ensuring `packages/template-schema/src` does not import forbidden architecture packages.

Do not build a complex static-analysis system.

A focused test/check is enough if repository tooling already makes this easy.

---

# 56. Public API Audit

Verify public exports remain deliberate.

Canonical public API should include the approved schema types/parsers/helpers needed downstream.

Do not accidentally export:

- test fixtures
- validation lookup indexes
- internal graph traversal state
- fixture loader
- internal mutation helpers

---

# 57. Structural Intermediate Clarity

If `TemplateStructureV1` remains public:

Add tests/docs proving:

```text
TemplateStructureV1 structural success
```

does NOT necessarily mean:

```text
TemplateV1 semantic validity
```

Do not encourage production callers to bypass `parseTemplateV1()` / `validateTemplateV1()`.

If it is no longer needed publicly, internalize it if safe and non-breaking within the repository.

Report any API cleanup.

---

# 58. Performance Smoke

Add a modest bounded performance smoke test or benchmark-like assertion only if it can remain non-flaky.

Goal:

A near-limit but valid template should parse/validate without pathological behavior.

Do NOT use strict millisecond thresholds that are unstable across CI machines.

Prefer:

- completion without timeout
- bounded generated test size
- no excessive recursion/stack overflow

---

# 59. Group Cycle Depth Safety

Generate a reasonably deep but bounded acyclic nested group chain.

Verify validation succeeds without recursion failure.

Then introduce a cycle and verify deterministic rejection.

Stay comfortably within total-layer limit.

---

# 60. Semantic Error Aggregation

Create an invalid document with multiple independent semantic issues.

Verify:

- multiple actionable errors can be returned
- no duplicate explosion
- order deterministic
- no unsafe TemplateV1 returned

Do not require every possible downstream error after one missing root reference if cascade suppression is intentionally implemented.

---

# 61. No Warning Invention

Task 10 should not add product-quality warnings merely to exercise the warning field.

If canonical V1 currently has no warning-producing semantic conditions:

- keep warnings empty in valid fixtures
- test the shape/behavior already provided

Do not invent QA policy.

---

# 62. No External Resources

All Task 10 tests must run offline.

No:

- web requests
- font downloads
- device catalog calls
- storage reads
- database
- queue

---

# 63. No Binary Assets

Fixtures store IDs/references only.

Do not add actual:

- images
- videos
- audio
- fonts

to Template Schema test fixtures.

---

# 64. No Golden Visual Snapshots

Do NOT add visual render snapshots.

There is no Scene Renderer yet.

Task 10 is schema compatibility, not visual rendering.

---

# 65. No Schema-Version Migration Yet

Do not implement future:

```text
1.1
2.0
```

migration logic.

Only `"1.0"` is supported.

You may test unsupported versions fail.

---

# 66. No Fingerprint/Hash Contract Yet

Do not introduce cryptographic canonical JSON or render-cache fingerprinting.

Round-trip semantic stability is enough for Phase 1.

Fingerprint canonicalization belongs later.

---

# 67. Production Code Changes Allowed Only For Bugs

Task 10 should mainly change:

```text
tests
fixtures
test helpers
possibly small source fixes discovered by tests
```

If source is changed:

- identify the exact canonical bug
- keep fix minimal
- add regression test
- report it clearly

Do not refactor large working sections for style.

---

# 68. Required Root Quality Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run the template-schema package test suite directly.

Report exact counts.

---

# 69. No Infrastructure Changes

Do not modify:

```text
packages/database
packages/storage
packages/queue
apps/worker
```

No migrations.

No server config.

---

# 70. CURRENT_STATE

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
Task 7 — Animations and Keyframes
Task 8 — Transitions, Aspect/Duration Variants and Audio Timeline
Task 9 — Dependency Cross-Reference and Semantic Validation
Task 10 — Limits, Security/Compatibility Fixtures and Round-Trip Tests

Next:
Task 11 — Final Schema Audit and Phase 1 Closure
```

Also record:

- fixture counts
- valid fixture categories
- invalid fixture categories
- round-trip results
- near-limit results
- package dependency audit
- any source bugs fixed

Do not mark Phase 1 complete.

---

# 71. Canonical Documentation

Do not alter canonical semantics.

If tests uncover a documentation/code contradiction:

- stop if semantic choice is required
- report the contradiction
- do not invent a new rule

If code clearly violates already unambiguous docs:

- fix code minimally
- keep docs unchanged

---

# 72. Git Safety

Verify:

- fixtures contain no secrets
- no runtime/generated files staged
- no binary media accidentally added
- no huge unnecessary artifacts

Do not commit or push.

---

# 73. Task 10 Completion Gate

Task 10 is complete only if:

```text
[ ] all required valid fixture families exist
[ ] all valid fixtures pass canonical APIs
[ ] invalid fixture families cover major canonical rejection paths
[ ] invalid fixtures fail for expected reason/codes
[ ] root strictness deeply tested
[ ] executable schema mechanisms remain impossible
[ ] remote URL/source boundary tested
[ ] filesystem-path boundary tested
[ ] dependency/input/theme compatibility failures tested
[ ] group graph failures tested
[ ] transition failures tested
[ ] aspect/duration/audio failures tested
[ ] canonical limits boundary-tested
[ ] 500 total-layer global boundary tested
[ ] 50-scene boundary tested
[ ] 100-input boundary tested
[ ] 50-tag boundary tested
[ ] 500-keyframe boundary tested
[ ] 16-audio-track boundary tested
[ ] 3-aspect canonical set tested
[ ] 20-duration-variant boundary tested
[ ] 120000ms total-duration boundary tested
[ ] 1 MiB UTF-8 boundary tested
[ ] string-length boundaries tested
[ ] valid fixtures round-trip semantically
[ ] complex fixture repeated round-trip stable
[ ] canonical color normalization stable
[ ] validation does not mutate caller input
[ ] deterministic error codes/paths verified
[ ] no unsafe template returned on failure
[ ] template-schema package dependency boundary audited
[ ] no external IO/network/database required
[ ] Tasks 1–9 regressions pass
[ ] Task 10 tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# 74. Completion Report

Report exactly:

## Changed

List important files and fixture directories.

## Valid Fixtures

List valid fixture names and what each covers.

## Invalid Fixtures

Summarize invalid fixture categories and count.

## Limits

Report tested canonical boundaries and outcomes.

Mention the distinction between generic safety ceilings and lower natural semantic maxima where relevant.

## Round-Trip

Report:

- valid fixture round-trip result
- complex repeated round-trip result
- canonical normalization stability
- mutation behavior

## Security

Confirm tests for:

- executable schema mechanisms
- remote URLs
- filesystem paths
- base64/data URL direct sources
- custom shaders
- unsafe dependency/layer types

Do not claim full application security hardening.

## Compatibility

Report cross-feature compatibility fixture coverage.

## Package Boundary

Report template-schema dependencies and forbidden-import audit result.

## Source Fixes

List any production source bugs discovered/fixed.

If none, state:

```text
No production schema source fix was required.
```

## Tests

Report:

- template-schema test files/count
- template-schema test count
- full repository test count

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

- Scene Engine
- renderer
- visual snapshots
- schema v2/migration
- render fingerprinting
- external catalog lookup
- media probing
- Phase 1 final audit

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real remaining Task 10 limitations.

## Final Decision

Use exactly one:

**Phase 1 Task 10 complete. Task 11 may begin.**

or:

**Phase 1 Task 10 incomplete. Do not begin Task 11.**

Do not begin Task 11 automatically.
