# Codex Task — Phase 2 / Task 10
## Determinism, Performance & Security Hardening

Phase 2 Task 9 is complete.

Verified current state:

```text
Template Engine tests: 370 passed
Repository tests: 935 passed
Template Schema tests: 470 passed
Task 1–9: Complete
```

Implement only:

**Phase 2 — Task 10: Determinism, Performance & Security Hardening**

Do not begin Task 11.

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
8. `packages/template-engine/package.json`
9. `packages/template-engine/src/index.ts`
10. current `packages/template-engine/src/engine/*`
11. current runtime/compilation/animation/visibility/text/transform/groups/timeline/audio modules
12. existing Template Engine tests
13. existing repository CI/security/package-boundary patterns only as needed

Do not load unrelated renderer implementation, billing, database, storage, queue, admin or deployment code.

---

# 0. Mandatory Preflight Hardening Gate

BEFORE changing code, verify the CURRENT canonical Task 10 requirements in:

```text
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

against the Task 1–9 implementation.

Check specifically:

```text
deterministic compile/resolve
no hidden mutable state
no caller mutation
JSON-safe public graph
strict public contracts
no executable template content
no remote/path-based runtime resource identity
package dependency direction
canonical schema limits
compiled artifact lifecycle
public/internal export boundary
performance expectations
```

If the docs contain a genuine semantic contradiction requiring a new architecture decision:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report the exact conflicting files/sections and minimum documentation fix.
```

Do not silently change semantics during hardening.

---

# Goal

Harden the already-complete Task 1–9 Scene Engine implementation without adding product features.

Task 10 owns:

- determinism regression coverage
- mutation/isolation hardening
- prototype/pollution-safe dictionary handling where applicable
- public contract strictness regressions
- executable-content/security boundary audit
- package/import boundary audit
- canonical-limit stress coverage
- compile-once / resolve-many stress coverage
- pathological-but-valid input performance inspection
- obvious algorithmic inefficiency correction when semantics remain unchanged
- compiled artifact integrity hardening
- error/data leakage checks
- final Task 10 test/quality evidence

Task 10 DOES NOT own:

- new Scene Graph fields
- new layer types
- new animation properties
- renderer implementation
- rendering cache/product cache
- DB/storage/queue
- billing
- external media loading
- Phase 3 work

---

# 1. No New Product Semantics

Task 10 MUST NOT add or change canonical behavior for:

```text
runtime inputs
aspect variants
duration variants
animations
typewriter
groups
transitions
audio
video playback
Scene Graph fields
error codes
```

unless fixing a demonstrated implementation bug where existing code contradicts canonical docs.

Any such bug fix must be:

- narrowly scoped
- covered by regression test
- explicitly reported

Do not redesign contracts.

---

# 2. Deterministic Compile

Repeated calls with semantically identical:

```text
TemplateV1
TemplateRuntimeContextV1
```

must produce semantically equivalent compiled artifacts.

Do not require object identity.

No compiled result may depend on:

- Date.now()
- performance.now()
- random numbers
- process uptime
- environment locale
- object insertion accidents outside canonical ordering
- filesystem/network state

Add direct regression tests.

---

# 3. Deterministic Resolve

For the same:

```text
CompiledTemplateV1
timeMs
```

repeated resolves MUST produce deep-equal:

```text
ResolvedSceneGraphV1
```

including ordering of:

- activeScenes
- layers
- audio
- errors where applicable

---

# 4. Cross-Time Isolation

Resolving a compiled artifact at time A MUST NOT influence resolution at time B.

Required regression:

```text
resolve(A)
resolve(B)
resolve(A)
```

First and third A graph must deep-equal.

No hidden "last frame" state.

---

# 5. Cross-Compiled Isolation

Compile two different templates/runtime contexts.

Interleave resolves:

```text
A1
B1
A2
B2
```

Outputs must not leak state across compiled artifacts.

No module-global mutable caches keyed incorrectly.

---

# 6. Caller Mutation Isolation — Compile Inputs

After successful compile, mutate ORIGINAL caller-owned:

- template object
- runtime context
- runtime input nested values
- font selections
- theme overrides

where practical.

Compiled behavior MUST remain unchanged according to the canonical compiled-snapshot contract.

If existing implementation already snapshots compile inputs, prove it.

If not, harden narrowly without changing public semantics.

---

# 7. Caller Mutation Isolation — Resolve Output

Mutating a previously returned:

```text
ResolvedSceneGraphV1
```

must NOT corrupt:

- compiled artifact
- subsequent resolve output

Required regression:

```text
graph1 = resolve(t)
mutate graph1
graph2 = resolve(t)
graph2 must equal canonical unmutated result
```

---

# 8. Caller Mutation Isolation — Errors

If returned error arrays/objects are mutable caller data, mutating one failure result must not alter future failures.

No reused mutable singleton error objects.

---

# 9. Compiled Artifact Opaqueness

`CompiledTemplateV1` is public but opaque.

Verify ordinary package consumers cannot access internal implementation fields through intended public typing.

Do not expose internal:

- indexes
- parent maps
- source-layer caches
- normalized runtime maps
- mutable helper state

through package-root public API.

Runtime JavaScript cannot provide absolute secrecy, but the supported TypeScript/public contract must remain opaque.

---

# 10. No Public Internal Helpers

Audit package root exports.

The package root MUST NOT accidentally export low-level internals such as:

```text
evaluateEasingV1
flattenSceneVisualLayersV1
resolveTimelineAtTimeV1
resolveAudioAtTimeV1
segmentGraphemesV1
internal binding helpers
matrix multiplication helpers
group graph builders
```

unless canonical docs explicitly mark one public.

Add/strengthen public-boundary regression coverage.

---

# 11. Stable Public API

Expected top-level public operational API remains:

```text
compileTemplateV1
resolveSceneGraphAtTime
```

plus intended public contracts/constants/schemas.

Do not add new public operational entry points.

---

# 12. Public Result Strictness

Successful public resolve output MUST continue to pass strict:

```text
ResolvedSceneGraphV1
```

validation.

Failure results MUST continue to follow exact:

```text
TemplateEngineResult<T>
TemplateEngineError
```

contracts.

No debug or stack fields.

---

# 13. Error Data Leakage Audit

Public errors MUST NOT expose:

- stack trace
- filesystem path
- storage path
- URL
- raw media object
- raw custom-font asset contents
- full source TemplateV1 dump
- compiled internal object
- secret/environment values

Inspect messages created by Tasks 2–9.

Messages may be useful but must remain safe.

---

# 14. Error Path Determinism

Repeat invalid compile/resolve inputs multiple times.

Ensure:

- same error codes
- same segment-array paths
- same deterministic ordering

No dependence on unstable dictionary traversal.

---

# 15. No Executable Template Content

Audit Template Engine source and integration paths to ensure no use of:

```text
eval
new Function
Function(...)
vm execution
dynamic import controlled by template data
script injection
HTML execution
```

Template strings are data only.

Do not execute user/template strings.

---

# 16. No Renderer Code Execution

No DOM/Canvas/SVG/WebGL/Chromium/FFmpeg execution may have entered Template Engine during Tasks 1–9.

Audit imports and package dependencies.

No renderer dependency.

---

# 17. No Network / Filesystem Runtime Access

Template Engine MUST remain pure data computation.

Audit for:

```text
fs
node:fs
http
https
fetch
undici
axios
filesystem path resolution
media probing
font file reading
```

None should be used by engine runtime.

Test/static audit as practical.

---

# 18. Managed Resource Identity Boundary

Runtime/template resolved resource contracts must remain identity-only.

Public/runtime contracts MUST NOT accept or emit:

```text
url
filePath
storagePath
base64
rawBytes
Blob
File
```

where canonical strict contracts prohibit them.

Strengthen regression tests if gaps exist.

---

# 19. Prototype Pollution / Dangerous Key Handling

Audit all runtime record/map handling for keys such as:

```text
"__proto__"
"prototype"
"constructor"
```

especially:

```text
inputValues
themeOverrides
fontSelections
compiled lookup dictionaries
layer lookup dictionaries
```

Requirements:

- no prototype mutation
- no inherited-property confusion
- no cross-object pollution
- no crash
- canonical unknown/invalid-key behavior still applies

Use safe own-property iteration / null-prototype dictionaries / Map internally where appropriate.

Do NOT globally reject a string merely because it is "constructor" if canonical identifier rules legitimately permit it and contextual rules would handle it safely.

Security fix must preserve canonical semantics.

---

# 20. Own-Property Semantics

Runtime validation and resolution must not treat inherited enumerable properties as caller-provided runtime entries.

Required test using crafted object/prototype where practical.

Only own canonical entries count.

---

# 21. No Object-Key Collision Corruption

Compile/index code using plain object dictionaries must not mis-handle keys colliding with Object prototype names.

Audit:

- layer IDs
- scene IDs
- input IDs
- dependency IDs
- theme token names

Use current identifier constraints and safe data structures.

---

# 22. JSON Round-Trip Security

For supported public JSON input/output contracts, verify JSON round-tripped objects behave identically.

No reliance on custom prototypes/classes.

---

# 23. Canonical Limits — Stress Coverage

Use canonical Template Schema limits from Phase 1 docs/code.

At minimum identify and exercise representative upper-bound or near-upper-bound cases for:

```text
scenes
total layers
inputs
tags where relevant to compile
animation keyframes
audio tracks
aspect variants
duration variants
```

Do not invent new limits.

Do not duplicate every Phase 1 schema limit test; focus on engine behavior at valid large sizes.

---

# 24. Maximum Scene / Layer Stress

Create a deterministic valid stress fixture near canonical maximum:

```text
up to 50 scenes
up to 500 total layers
```

according to current schema limits.

It need not combine every maximum feature simultaneously if that creates an unrealistic combinatorial fixture.

Goal:

- compile completes
- representative resolve completes
- graph is valid
- no stack overflow
- no accidental quadratic explosion obvious from measurement

---

# 25. Deep Group Stress

Construct the deepest valid nested group chain practical under canonical layer limits.

Verify:

- no stack overflow
- deterministic matrix composition
- exactly-once leaf emission
- no cycle false positives

If implementation recursion depth is safe under canonical max, document it.

If not, harden with iterative/memoized approach without semantic changes.

---

# 26. Wide Group Stress

One or more groups with many valid children.

Verify:

- parent indexing
- flattening
- final ordering
- no duplicates

within canonical child/layer limits.

---

# 27. Animation Stress

Use representative layer(s) with maximum or near-maximum canonical keyframe count where practical.

Resolve at:

- before first
- middle
- after last

Verify no mutation and deterministic numeric output.

Do not create a benchmark that runs thousands of expensive repetitions unnecessarily in ordinary unit test suite.

---

# 28. Audio Stress

Use canonical maximum audio track count:

```text
16
```

if current schema limit remains 16.

Resolve with multiple simultaneously active tracks.

Verify order and gain semantics.

---

# 29. Aspect / Duration Variant Stress

Exercise maximum/near-maximum declared variants using valid selection.

Do not iterate every variant during every resolve if compile already indexes selections.

Confirm explicit lookup does not accidentally depend on array-order scanning in a pathological repeated frame loop if an obvious easy optimization exists.

Do not over-optimize without evidence.

---

# 30. Compile-Once / Resolve-Many Stress

Compile one representative complex template once.

Resolve at many deterministic timestamps.

Purpose:

- expose state leakage
- verify no accumulated mutation
- inspect repeated-work hotspots
- prove reuse architecture

Choose a practical test count that keeps CI fast.

Do not establish an arbitrary product FPS guarantee.

---

# 31. Performance Measurement Policy

Do NOT invent hard pass/fail millisecond thresholds unless canonical docs already define them.

Environment timing is noisy.

Task 10 may add:

- diagnostic benchmark script/test excluded from strict CI threshold, or
- controlled relative/regression assertions based on operation counts/data structures, or
- test-suite timeout safety using repository defaults

Report observed local timings only as informational if measured.

Correctness and bounded algorithmic behavior are the gate.

---

# 32. No Arbitrary "60 FPS" Requirement

Do NOT claim Template Engine is certified for:

```text
16.67ms
60 FPS
```

from local unit tests unless canonical docs explicitly specify a benchmark methodology.

Renderer performance is Phase 3 concern.

---

# 33. Algorithmic Complexity Audit — Compile

Inspect obvious loops/indexes for:

- repeated full dependency scans per layer
- repeated full input scans per binding
- repeated parent-map rebuilds
- repeated duration/aspect scans where compiled indexes already exist

Fix only clear avoidable inefficiencies while preserving semantics.

Prefer:

- precomputed maps/indexes in opaque compiled artifact
- one-time compile work
- resolve-time direct lookup

---

# 34. Algorithmic Complexity Audit — Resolve

Inspect obvious repeated work per active scene/time:

- rebuilding group indexes already compiled
- recomputing static layer data
- revalidating runtime context every frame
- re-parsing template schema every frame
- repeatedly scanning unrelated scenes/audio data unnecessarily

Task 9 architecture should already avoid most of these.

Strengthen if a clear regression exists.

---

# 35. No Global Cache

Do NOT add global mutable caches keyed by:

- template ID
- user
- project
- object identity

Task 10 should keep compiled artifact self-contained.

A module-level immutable constant/Intl.Segmenter as already canonical is fine where deterministic.

---

# 36. No Unbounded Cache

No per-resolve cache that grows indefinitely across calls.

Per-call/local memoization is fine.

Opaque compiled indexes are bounded by template size.

---

# 37. Intl.Segmenter Determinism

Retest grapheme-sensitive typewriter through the full public resolve API.

Confirm:

- canonical `"und"` locale
- no environment locale dependence
- unsupported Segmenter error remains stable

Do not add third-party fallback.

---

# 38. Floating-Point Determinism

Use JavaScript number semantics consistently.

Do not introduce decimal libraries.

Regression coverage should avoid brittle exact equality for trig/non-exact decimals where closeness is appropriate.

Public JSON should never contain:

```text
NaN
Infinity
-Infinity
```

---

# 39. Non-Finite Output Guard

Add/strengthen integrated tests ensuring public graph contains only finite numeric fields.

Cover representative:

- matrix
- opacity
- blur
- time
- progress
- requested playback
- gain
- layout numerics

A successful graph with non-finite value is forbidden.

---

# 40. Negative Zero Policy

Audit whether calculations can produce:

```text
-0
```

in public Scene Graph numeric fields.

Do NOT invent normalization unless canonical docs specify it.

If current strict JSON round-trip naturally converts `-0` to `0`, document behavior if relevant.

Only fix if it causes deterministic/contract mismatch.

---

# 41. Stable Ordering Audit

Verify deterministic ordering for:

```text
compile errors
resolve errors
activeScenes
layers
audio
```

No accidental Set/object-key iteration changing canonical order.

---

# 42. Theme/Input/Font Map Ordering

These maps are semantic key-value sets.

Error ordering must remain canonical/deterministic.

Resolved graph should not expose these maps.

---

# 43. Compiled Internal Index Safety

If `CompiledTemplateV1` stores internal Maps, Sets or object indexes:

- they remain opaque/internal
- not serialized into Scene Graph
- not leaked through public typing
- caller cannot mutate them through supported API

If the compiled artifact is intentionally plain-data only per current docs, preserve that instead.

Preflight/docs win.

---

# 44. Strict Unknown Field Regression

Re-test public runtime schemas and Scene Graph schemas reject unknown fields.

Representative:

```text
debug
metadata
url
filePath
extensions
locked
rawTemplate
```

Do not loosen `.strict()` behavior.

---

# 45. Path / URL Injection Strings as Text

Security boundary distinguishes:

- a text input containing characters like `https://...` as ordinary text content
- a media/resource object attempting to supply unauthorized URL/path fields

Do NOT block ordinary text merely because it resembles URL/code.

Strictness applies to structured resource contracts.

---

# 46. Script-Like Text Is Data

TextInput may contain:

```text
<script>alert(1)</script>
${...}
javascript:...
```

as literal text if it satisfies text constraints.

Template Engine MUST return it as text data, never execute/evaluate it.

Add focused regression test.

Renderer escaping belongs to renderer, but engine execution safety belongs here.

---

# 47. Prototype-Like Text Is Data

Ordinary TextInput value:

```text
"__proto__"
```

remains text content when used as value.

Do not confuse dangerous dictionary keys with text values.

---

# 48. Resource ID Safety

Resource identifiers must continue satisfying canonical identifier rules.

Do not broaden them to paths/URLs during hardening.

---

# 49. Dependency Audit

`@app-promo/template-engine` dependencies should remain minimal.

Expected direct dependencies:

```text
@app-promo/template-schema
zod
```

plus anything already legitimately present.

Do not add:

- lodash
- deep-clone libraries
- immutable libraries
- benchmarking packages
- security sanitizers
- renderer packages

without canonical need.

Expected Task 10 dependency changes:

```text
none
```

---

# 50. Import Boundary Audit

Search Template Engine production source imports.

Forbidden architecture dependencies remain forbidden:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
worker
billing
FFmpeg
Chromium
```

Add/strengthen a lightweight boundary regression if existing package boundary check is insufficient.

Do not build a large custom linter.

---

# 51. Template Schema Direction

Template Engine may depend on:

```text
@app-promo/template-schema
```

Template Schema MUST NOT depend back on Template Engine.

Verify no reverse dependency was introduced.

---

# 52. No App Imports

Package production source must not import from:

```text
apps/*
```

No web/API/worker coupling.

---

# 53. No Environment Configuration Dependence

Scene Engine semantics must not depend on environment variables.

Audit for:

```text
process.env
```

in Template Engine production source.

None should be needed.

If an existing build-only constant uses environment state unexpectedly, investigate and report.

---

# 54. No Logging of Sensitive Runtime Payloads

Template Engine preferably should not log at all.

Audit for:

```text
console.log
console.error
logger
```

in production engine paths.

Do not log runtime text/media/font payloads.

Tests may use normal test runner output.

---

# 55. No Throw Leakage for Caller Errors

Public compile/resolve must continue returning structured result for expected caller errors.

Hardening should test representative invalid caller inputs do NOT throw.

Programmer/unexpected bugs are separate.

---

# 56. Internal Invariant Safety

`engine_invariant_violation` messages must remain safe.

Do not stringify/dump whole template/compiled artifact into public message.

---

# 57. Compiled Artifact Tampering

Because JavaScript callers may intentionally cast/forge objects at runtime, add representative tests for corrupted/forged compiled artifacts if public resolve accepts an opaque object.

Expected:

- fail closed
- `engine_invariant_violation`
- no crash/hang
- no arbitrary code execution

Do not attempt cryptographic authenticity.

---

# 58. Branded/Opaque Identity Validation

If `CompiledTemplateV1` uses a private symbol/brand/internal WeakMap pattern, audit that it remains deterministic and does not introduce serialization/public API assumptions contrary to docs.

If it uses plain hidden structure, preserve canonical implementation.

Do not redesign solely for theoretical opacity.

---

# 59. Frozen Output Is Not Required Unless Canonical

Do not automatically deep-freeze every graph unless docs require it.

Mutation isolation is required across calls; caller convenience/immutability policy is separate.

Avoid large performance cost without canonical need.

---

# 60. Memory Growth Check

Run a practical repeated-resolve loop on a compiled template and inspect implementation for obvious retained per-call structures.

No strict RSS threshold required.

Ensure no module-global accumulation/listener registration.

---

# 61. No Async Resource Retention

Compile/resolve remain synchronous/pure.

No timers, intervals, listeners, handles or pending promises.

---

# 62. Error Volume Bounds

Runtime error accumulation is bounded by canonical runtime input/theme/font map sizes.

Ensure malformed objects cannot cause unbounded recursive traversal outside schema limits.

Do not add recursive arbitrary-object walking.

---

# 63. Deep Nesting Bound

Group depth bounded by layer limit.

Cycle protection must remain fail-closed.

No user-controlled recursion outside canonical graph structures.

---

# 64. Canonical 1 MiB Template Limit

Phase 1 Template Schema has canonical UTF-8 persisted template size limit.

Task 10 MUST NOT add a different Template Engine template-size limit.

Public compile should rely on the canonical accepted `TemplateV1` contract according to Task 9 preflight/API.

Do not create duplicate size policy.

---

# 65. Runtime Context Size

Do not invent arbitrary byte-size limits for runtime context in Task 10 unless canonical docs define one.

Use input counts/string constraints inherited from Template Schema/runtime contracts.

---

# 66. Large Text / Grapheme Stress

Use a valid near-limit TextInput/string where practical.

Typewriter segmentation/resolution should:

- complete
- remain deterministic
- not split graphemes
- not mutate text

Do not create massive memory-heavy CI fixture beyond canonical limits.

---

# 67. Repeated JSON Validation Cost

Task 9 may validate final graph through strict schema.

Do not remove this safety boundary solely for micro-performance without canonical approval.

If profiling shows duplication, report it rather than weaken correctness.

---

# 68. Public Graph Strictness Wins Over Micro-Optimization

Task 10 performance work MUST NOT bypass:

- strict graph validation
- canonical invariant checks
- security boundaries

unless docs explicitly authorize an optimized validated internal path.

No unsafe fast path.

---

# 69. Performance Observability Report

If you measure local compile/resolve timing, report:

- fixture size
- number of iterations
- environment caveat
- median or simple representative timing if easily available

Do NOT make the task fail solely due to machine-specific milliseconds unless a canonical threshold exists.

---

# 70. Test Runtime Discipline

Hardening/stress tests must remain suitable for normal CI.

Avoid:
- minute-long benchmarks
- massive random property tests
- nondeterministic fuzzing

Use deterministic representative fixtures.

---

# 71. Deterministic Fuzz-Like Matrix Without Randomness

If useful, create a small fixed table of edge-case values/timestamps rather than random fuzzing.

No random seed needed.

---

# 72. Compile Snapshot Test — Runtime Media

Compile with runtime media ref.

Mutate original runtime media object after compile.

Resolved graph source identity must remain compiled snapshot.

---

# 73. Compile Snapshot Test — Font Selection

Compile with catalog/project custom font selection.

Mutate original selection object.

Resolved text font must remain unchanged.

---

# 74. Compile Snapshot Test — Theme Override

Compile with theme override.

Mutate original override.

Resolved colors remain compiled snapshot.

---

# 75. Compile Snapshot Test — Template Layer

Compile then mutate original layer transform/content/binding.

Resolved graph remains based on compiled snapshot.

This is important.

---

# 76. Resolve Output Mutation Test — Nested Data

Mutate nested returned graph fields such as:

```text
activeScenes[0].layers[0].worldTransform.tx
audio[0].gain
```

Then resolve again.

No contamination.

---

# 77. Invalid Runtime Object With Inherited Key

Craft inputValues object inheriting an enumerable invalid key.

Engine should not treat inherited key as explicit runtime input.

Follow current runtime schema behavior exactly.

---

# 78. `__proto__` Key Test

Using JSON-parsed object where possible:

```json
{"__proto__": {...}}
```

verify:
- no prototype pollution
- no global object mutation
- canonical unknown-key handling

Be careful: JavaScript object literal semantics for `__proto__` differ from JSON.parse.

Use a test construction that actually exercises own property safely.

---

# 79. Constructor Key Test

If identifier lexical rules allow:

```text
constructor
```

as a declared input/token ID, ensure internal indexing can handle it safely.

If canonical identifier rules reject it, test rejection path instead.

Preflight decides; do not assume.

---

# 80. Group ID Collision Test

Likewise verify scene/layer/group indexes safely handle canonical identifiers near object prototype property names when allowed.

No object-prototype collision.

---

# 81. Strict Media Object Injection Test

Attempt runtime media payload with:

```text
url
filePath
data
```

Strict validation rejects extra structured fields.

---

# 82. Custom Font Injection Test

Attempt project custom font selection with extra:

```text
url
cssFamily
path
```

Strict validation rejects them.

---

# 83. Scene Graph Leak Test

Serialize final complex graph and verify it does not contain internal terms/fields such as:

```text
runtimeContext
sourceLayer
groupParent
keyframes
fontInputId
dependencyIndex
layerIndex
compiled
```

Use targeted structural checks rather than brittle raw substring checks where text content could legitimately contain same words.

---

# 84. Error Leak Test

Representative errors should not carry caller objects in hidden enumerable fields.

Strict error schema should guarantee only:

```text
code
path
message
```

---

# 85. No Stack in JSON Error

JSON serialization of failure must not include stack.

---

# 86. Invalid Compiled Artifact No Throw

Forge/corrupt a compiled artifact at runtime via type cast in test.

`resolveSceneGraphAtTime` should fail safely according to current invariant/error design.

If current opaque artifact authenticity makes this unreachable without private internals, test the practical supported failure surface instead.

Do not weaken opacity for testability.

---

# 87. Reuse Same Compiled Artifact Concurrently Conceptually

Even though APIs are synchronous, interleaved resolves must have no shared mutable frame state.

Test alternating times.

No `lastTimeMs`.

---

# 88. Maximum Transition Boundary Stress

Use many scenes/transitions within valid limits.

Resolve exact starts/ends.

No boundary drift from accumulated floating operations because static boundaries are integer ms.

---

# 89. Fractional Timestamp Stress

Resolve a set of fractional timestamps around boundaries:

```text
start - epsilon
start
start + epsilon
end - epsilon
end
end + epsilon
```

within valid domain.

Verify canonical half-open behavior.

Use deterministic epsilon, e.g. `0.001`, where meaningful.

---

# 90. Final Endpoint Repetition

Resolve exact final endpoint repeatedly.

Must always produce:

- final scene only
- transition null
- open-ended audio inactive

No special-state mutation.

---

# 91. Zero-Opacity / Zero-Gain Retention Regression

Hardening must preserve canonical structural behavior:

- visual node with opacity 0 remains emitted if visibility/active gates pass
- audio track with gain 0 remains emitted if active interval passes

Do not "optimize away" these states.

---

# 92. Empty Visible Text Regression

Typewriter may yield:

```text
visibleText = ""
```

while text node remains structurally emitted.

Do not omit node due to empty text.

---

# 93. Ordering Must Not Be Optimized Away

Performance changes must preserve:

```text
layers: zIndex → original scene index
audio: original audioTracks relative order
activeScenes: canonical timeline order
errors: canonical deterministic order
```

Add regression coverage where useful.

---

# 94. No Semantic Memoization by `timeMs` Globally

Do not add global scene-graph cache in Task 10.

Render cache fingerprint is a later product/render concern, not Template Engine hardening here.

---

# 95. No Object Identity Semantics

Results must not differ because caller supplied structurally-equal but different object identities.

Compile two deep-equal inputs separately and compare semantic outputs.

---

# 96. Package Build Output Audit

Verify package build does not accidentally bundle forbidden app/server dependencies.

Use existing workspace tooling.

No new bundler configuration unless required.

---

# 97. Type-Only Imports

Where possible, use `import type` for pure types to avoid accidental runtime coupling, following repository lint/style.

Do not churn files unnecessarily.

---

# 98. Dead Code / Duplicate Logic Audit

Inspect Tasks 2–9 for obvious duplicated canonical algorithms:

- easing
- time validation
- source resolution
- group flattening
- audio fades
- video playback

If duplicate code can diverge semantically, consolidate to existing canonical primitive.

Do not perform broad refactor unrelated to hardening.

Every refactor requires regressions green.

---

# 99. Video Playback Hardening

Re-verify integrated video uses only:

```text
startOffsetMs
sceneLocalTimeMs
activeRange.startMs ?? 0
```

No accidental global time.

No modulo.

No non-finite public result.

---

# 100. Audio Hardening

Re-verify integrated audio:

- template-global time
- `sourceOffsetMs`
- no modulo
- min fade overlap
- source field name
- no final-end emission

---

# 101. Font Hardening

Re-verify exact fallback:

```text
runtime font selection
→ FontInput default dependency
→ TextLayer fontDependencyId
```

No hardening refactor may reintroduce required-FontInput failure before fallback.

---

# 102. Aspect/Animation Ordering Hardening

Re-verify:

```text
base
→ aspect override
→ animation
→ group composition
```

No optimization may bypass this.

---

# 103. Typewriter Time Hardening

Re-verify typewriter uses scene-local time only.

No global `timeMs` regression in integration.

---

# 104. Security Source Scan

Use repository-appropriate lightweight search/check for production Template Engine source for forbidden patterns/imports.

Examples:

```text
eval(
new Function
node:fs
fetch(
scene-renderer
```

Do not rely solely on string scan; inspect false positives.

Report findings.

---

# 105. Secret Scan

Run existing repository secret check if part of normal root quality/CI commands.

Do not add secrets.

Task 10 should not introduce credentials.

---

# 106. Dependency Audit Command

Run the repository-standard dependency audit used in previous phases if available.

Report result.

Do not run auto-fix that mutates lockfile unexpectedly.

If audit failure is unrelated/pre-existing, report exact status.

---

# 107. Full Test Suite

All Task 1–9 Template Engine tests must remain green.

All Template Schema tests remain green.

Full repository tests remain green.

---

# 108. New Task 10 Test Organization

Prefer focused files such as conceptually:

```text
engine-determinism.test.ts
engine-mutation-isolation.test.ts
engine-security-boundary.test.ts
engine-limits-stress.test.ts
engine-performance-regression.test.ts
```

Follow current repository conventions.

Do not create one giant test file.

---

# 109. Performance Test Stability

If adding timing observations:

- do not fail on absolute milliseconds
- avoid CPU-sensitive flaky assertions
- keep benchmarks separate from correctness assertions

Algorithmic regression tests are preferred.

---

# 110. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

unless a genuine preflight issue proves otherwise.

Do not add performance/security libraries.

---

# 111. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also run direct Template Engine:

- lint
- typecheck
- test
- build

Also run existing relevant repository checks for:

- secrets
- dependency audit
- package boundary, if separate

Report exact counts/results.

---

# 112. CURRENT_STATE Update

After Task 10 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Task 1 — Complete
...
Task 9 — Complete
Task 10 — Complete
Next: Task 11 — Final Audit & Closure
```

Use exact current Task 11 title from canonical plan.

Record:

- determinism hardening
- mutation isolation
- security boundary
- prototype-safe map/index handling if changed
- canonical-limit stress coverage
- performance findings/optimizations
- package boundary
- test counts
- quality/security/audit results

Do not mark Phase 2 complete.

---

# 113. docs/index.md

No status change expected.

Do not modify unless a real index error exists.

---

# 114. Canonical Documentation Drift

Do NOT modify canonical:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit hardening implementation.

If preflight finds a canonical contradiction:

```text
STOP and report.
```

---

# 115. Hardening Bug Fix Rule

If Task 10 uncovers a real code bug against already-canonical semantics:

You MAY fix it in Task 10 if:

- canonical expected behavior is unambiguous
- fix is within Template Engine
- regression test is added
- no new product semantics are introduced

Report it explicitly under:

```text
Hardening Fixes
```

If expected behavior is ambiguous:

STOP and request documentation correction instead.

---

# 116. Completion Gate

Task 10 is complete only if:

```text
[ ] preflight passes
[ ] no new product semantics introduced
[ ] compile determinism verified
[ ] resolve determinism verified
[ ] cross-time isolation verified
[ ] cross-compiled isolation verified
[ ] compile input mutation isolation verified
[ ] resolve output mutation isolation verified
[ ] error result mutation isolation verified
[ ] public CompiledTemplateV1 remains opaque
[ ] no accidental internal root exports
[ ] public API remains compile + resolve only
[ ] strict graph/result contracts preserved
[ ] error leakage audited
[ ] no executable template evaluation
[ ] no renderer dependency
[ ] no filesystem/network runtime access
[ ] resource identity remains URL/path/raw-byte free
[ ] prototype pollution risk audited
[ ] inherited-property handling safe
[ ] object-key collisions safe
[ ] canonical upper-bound stress coverage added
[ ] deep-group stress covered
[ ] wide-group stress covered
[ ] animation stress covered
[ ] audio stress covered
[ ] compile-once/resolve-many stress covered
[ ] no arbitrary timing threshold introduced
[ ] obvious compile inefficiencies audited
[ ] obvious resolve inefficiencies audited
[ ] no global/unbounded cache introduced
[ ] Intl.Segmenter determinism preserved
[ ] no non-finite public graph numerics
[ ] stable ordering preserved
[ ] no environment variable semantics
[ ] no production sensitive logging
[ ] caller errors remain structured, non-throwing
[ ] invariant messages remain safe
[ ] corrupted artifact fails closed where practical
[ ] no semantic optimization removes zero-opacity/gain states
[ ] integrated video/audio/font/aspect/typewriter regressions preserved
[ ] security source scan completed
[ ] dependency audit completed
[ ] secret scan completed if repository provides it
[ ] no new dependencies
[ ] Task 1–9 regressions pass
[ ] Template Schema regressions pass
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm Task 10 hardening preflight passed.

If it failed, stop there and report exact contradiction.

## Determinism

Report:

- compile determinism
- resolve determinism
- cross-time isolation
- cross-compiled isolation

## Mutation Isolation

Report:

- caller template/runtime mutation after compile
- returned graph mutation
- error-result mutation

## Security Boundary

Report:

- executable-content audit
- filesystem/network audit
- resource identity strictness
- prototype/inherited-key safety
- error data leakage
- production logging audit

## Public / Package Boundary

Report:

- public root exports
- CompiledTemplate opacity
- forbidden dependency/import audit

## Limits / Stress

Report tested canonical/near-canonical sizes:

- scenes
- layers
- group depth/width
- animation keyframes
- audio tracks
- variants where exercised
- repeated resolves

## Performance

Report:

- algorithmic findings
- any narrow optimization made
- optional informational local timing if measured
- explicitly state that no machine-specific absolute performance threshold was used unless canonical docs define one

## Hardening Fixes

List any actual Task 1–9 implementation bugs discovered and fixed.

If none:

```text
None.
```

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- new Task 10 test coverage

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- test
- build
- secret scan
- dependency audit
- package/import boundary check

## Dependencies

List dependency changes.

Expected:

```text
none
```

## Scope Check

Confirm these were NOT implemented:

- new Scene Graph fields
- new layer/input/animation features
- renderer
- DOM/Canvas/WebGL/SVG
- Chromium
- FFmpeg
- media loading/probing
- database/storage/queue
- billing/credits
- Phase 3 functionality
- Task 11 final audit/closure

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real remaining Task 10 limitations or measured concerns.

## Final Decision

Use exactly one:

**Phase 2 Task 10 complete. Task 11 may begin.**

or:

**Phase 2 Task 10 incomplete. Do not begin Task 11.**

Do not begin Task 11 automatically.
