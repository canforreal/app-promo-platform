# Codex Task — Phase 3 / Task 10
## Determinism, Security, Performance & Visual Regression Hardening

Phase 3 Task 9 is complete.

Verified baseline before this task:

```text
Scene Graph:
1.1

Scene Renderer:
19 test files
296 tests passed

Template Engine:
32 test files
419 tests passed

Template Schema:
22 test files
470 tests passed

Repository:
1280 tests passed

Typecheck:
17/17 workspaces

Build:
17/17 workspaces
```

Completed:

```text
Task 1 — Package, Public Renderer Contracts & Canvas Foundation
Task 2 — Resource Provider & Prepared Resource Contracts
Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline
Task 4 — Text Layout & Text Rendering
Task 5 — Image, Shape & Card Rendering
Task 6 — Device & Video Rendering
Task 7 — Effect Rendering
Task 8 — Scene Surfaces & Transition Compositor
Task 9 — Integrated Public Renderer API & Fixtures
```

Implement only:

**Phase 3 — Task 10: Determinism, Security, Performance & Visual Regression Hardening**

Do NOT begin Task 11.

This is a hardening task.

Do NOT add product features.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/SCENE_ENGINE.md`
6. `docs/architecture/SCENE_RENDERER.md`
7. `docs/plans/PHASE_3_SCENE_RENDERER.md`
8. `docs/security/SECURITY.md`
9. current Scene Renderer package root exports
10. Task 1–9 Scene Renderer source
11. Task 1–9 Scene Renderer tests
12. current integrated Task 9 fixtures
13. repository-standard security/boundary scripts

Do not load unrelated application features unless a repository-wide gate points to them.

---

# 0. Mandatory Preflight

Before modifying code, independently verify Task 10's canonical hardening contract.

Confirm the current canonical docs define enough information to harden:

```text
determinism
public input/error safety
provider/surface hostility
Canvas state isolation
bounded work
temporary-surface lifecycle
cross-call isolation
visual regression oracle/fixture strategy
```

Confirm the sole Phase 3 visual-regression oracle is the canonical:

```text
Deterministic Canvas Command-Trace Golden
```

Confirm its artifact, location, trace source, allowed normalization, deterministic fake text/media/
Device fixture rules, read-only gate, explicit update command, and review policy match
`SCENE_RENDERER.md`. Phase 3 does not require browser pixels, PNGs, pixel hashes, screenshot diffs,
browser pinning, real font binaries, or real media binaries. If any active canonical document still
contradicts that single oracle:

```text
STOP.
Do not modify implementation code.
Report a Documentation Blocker.
```

Do NOT introduce Playwright, Chromium, node-canvas, Sharp, image libraries, browser automation, or
binary fixture assets. Browser-pixel regression belongs to the later canonical browser/headless
integration layer.

---

# 1. Goal

Harden the ALREADY-IMPLEMENTED Phase 3 renderer without changing its visual contract.

Task 10 must improve confidence in:

```text
same valid input → same deterministic behavior
malformed/hostile input → safe canonical failure
bounded valid work → bounded renderer work
resource/surface failures → no leaks / safe precedence
visual behavior → protected by stable regression fixtures
```

No new rendering capability.

---

# 2. Public API Freeze

Task 10 MUST NOT add, remove or rename public renderer APIs.

Public runtime operation remains exactly:

```text
renderSceneGraphToCanvasV1
```

Public Task 9 input remains exactly:

```text
SceneRendererRenderInputV1
```

No second renderer API.

---

# 3. Public Contract Freeze

Do NOT change public shapes for:

```text
SceneRendererRenderInputV1
SceneRendererResultV1
SceneRendererErrorV1
SceneRendererRenderReceiptV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
prepared resource contracts
```

unless preflight finds a genuine security blocker that cannot be fixed internally.

If public contract change appears necessary:

```text
STOP.
Report blocker.
```

---

# 4. Scene Graph Freeze

Keep:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged.

Do not modify Template Engine Scene Graph contracts.

---

# 5. Visual Semantics Freeze

Do NOT intentionally change:

- text layout,
- whitespace normalization,
- typewriter-visible text consumption,
- image fit/crop,
- shape geometry,
- Card shadow,
- Device geometry,
- video playback,
- effects,
- transition formulas,
- Canvas ordering,
- opacity,
- blur,
- clipping.

Task 10 detects regressions; it does not redesign visuals.

---

# DETERMINISM

# 6. Determinism Matrix

Build a focused deterministic regression matrix covering at least:

```text
single scene
two-scene transition
all seven visual node types
text with nonzero letterSpacing
text with wrapping/ellipsis
image cover
Device video screen
Glow
Grain
Dot pattern
Grid pattern
fade
slide
wipe
zoom
blur
push
```

Use small deterministic fixtures.

---

# 7. Repeated-Render Determinism

For each representative fixture:

```text
render A
render A
render A
```

using fresh equivalent providers/surfaces/targets.

Assert the canonical visual regression artifact is identical on all runs.

Also assert:

```text
receipt equivalence
provider call order equivalence
surface acquire/release order equivalence
public error/result equivalence
```

where applicable.

---

# 8. Interleaving Determinism

Test:

```text
A
B
A
```

and:

```text
A
failure fixture
A
```

The first and last A must remain equivalent.

This protects against hidden mutable module state.

---

# 9. Cross-Target Isolation

Render the same graph to multiple independent target fixtures.

No Canvas state or temporary-resource state may leak between targets.

---

# 10. Cross-Provider Isolation

Equivalent fresh providers must produce equivalent renderer behavior.

Renderer must not retain provider-returned handles between calls.

---

# 11. Locale / Time / Randomness Independence

Production Scene Renderer source MUST remain independent of:

```text
Date.now
new Date
performance.now
Math.random
Intl default locale
navigator.language
devicePixelRatio
timezone
system clock
```

Exception:

```text
Intl.Segmenter("und", { granularity: "grapheme" })
```

is the already-canonical text behavior.

Search production renderer source.

Any newly discovered prohibited nondeterminism is a Task 10 bug.

---

# 12. Enumeration Determinism

Do not rely on object-property enumeration for semantically ordered renderer work.

Ordered behavior must continue using canonical arrays / explicit lists:

```text
activeScenes[]
layers[]
provider operation sequence
surface acquisition stack
surface release stack
effect loops
transition draw order
```

---

# 13. No Hash/Map Ordering for Visual Output

Internal `Map`/object structures may be used for lookup only where order is irrelevant.

Do not make visual/provider/release ordering depend on lookup-container iteration.

---

# 14. Float Determinism

Do not add environment-dependent rounding.

Preserve existing canonical formulas.

No:

```text
toLocaleString
Intl.NumberFormat
device-based epsilon
```

for Canvas values/filter strings.

---

# SECURITY / HOSTILE BOUNDARIES

# 15. Public Input Non-Mutation

Deep-freeze or snapshot representative Scene Graph fixtures and input wrappers.

After both success and failure:

```text
input graph unchanged
public input wrapper unchanged
transition unchanged
nodes unchanged
resource refs unchanged
```

Do not mutate caller arrays.

---

# 16. Error Path Isolation

Returned error path arrays must not alias mutable internal or caller arrays.

Test:

```text
receive error
mutate returned path
verify subsequent result/internal fixture unaffected
```

and vice versa where testable.

---

# 17. Safe Error Surface

No public renderer failure may expose:

```text
stack
cause
rawError
provider object
Canvas context
surface object
prepared drawable
full Scene Graph dump
```

Enumerated public error fields remain exactly:

```text
code
path
message
```

---

# 18. Hostile Provider Throw

Each provider operation must be tested with:

```text
synchronous throw
Promise rejection
malformed success
canonical failure result
```

Expected:

- raw exception never escapes,
- canonical mapping preserved,
- target unchanged pre-commit,
- cleanup exact if surfaces already acquired.

Use current canonical ordering.

---

# 19. Hostile Provider Thenables

If provider contract accepts Promise/awaitable results, add tests for hostile/nonstandard thenables only if JavaScript `await` semantics make them reachable and current contract does not prohibit them.

Do NOT broaden public provider types.

Any raw throw from thenable access/resolution must remain safely mapped.

If current provider wrappers already fully cover this, add only regression coverage.

---

# 20. Hostile Prepared Drawable Access

Where Task 2 prepared-resource validation reads drawable or metadata fields, verify hostile getters/proxies cannot leak raw exceptions.

If current validation does not protect property access and this is reachable from public provider output:

fix internally with safe canonical error mapping.

Do not weaken validation.

---

# 21. Hostile Surface Factory

Cover:

```text
factory throws
factory returns malformed object
factory returns Promise/thenable where sync required
surface getter throws
context getter throws
release getter throws
release throws
```

Use exact Task 1 canonical mapping.

No raw exception.

---

# 22. Canvas Getter/Method Failure

Representative Canvas failures must remain safe when they occur during:

```text
validation
temporary scene rendering
transition composition
final commit
best-effort cleanup
```

No raw browser exception escapes public API.

---

# 23. Prototype-Safety Audit

Audit renderer-created dictionaries/maps receiving external IDs/refs.

Do not use attacker-controlled strings as unsafe plain-object prototype keys.

Prefer:

```text
Map
Set
Object.create(null)
```

where a dictionary is actually needed.

Do NOT refactor arrays into maps unnecessarily.

---

# 24. Dangerous Dynamic Execution

Production Scene Renderer must not use:

```text
eval
Function
setTimeout(string)
setInterval(string)
innerHTML
document.write
```

---

# 25. No Direct IO

Production Scene Renderer must not use:

```text
fetch
XMLHttpRequest
WebSocket
fs
node:fs
child_process
dynamic remote import
```

Resource access remains provider-injected.

---

# 26. No URL Trust Expansion

Renderer must not start resolving or fetching:

```text
http:
https:
file:
data:
blob:
```

URLs on its own.

Prepared drawable/provider abstractions remain the boundary.

---

# 27. Cancellation Hardening

Re-test canonical A–E checkpoints.

Specifically ensure hostile provider/factory/cleanup failures do not cause extra unofficial cancellation checks.

No cancellation polling inside synchronous node loops or commit.

---

# 28. Abort Listener Safety

If Task 9 implementation uses event listeners on `AbortSignal`, ensure:

- no listener leak after return,
- no global listener,
- deterministic cleanup.

If implementation only reads `signal.aborted`, do NOT add listeners.

---

# PERFORMANCE / BOUNDED WORK

# 29. No Wall-Clock Performance Assertions

Task 10 MUST NOT assert:

```text
render < X ms
test completes < Y ms
```

CI timing is not canonical.

Performance hardening uses structural operation counts and complexity bounds.

---

# 30. Surface Count Bounds

Verify integration tests assert exact bounded temporary-surface acquisition:

```text
1 active scene:
scratch + scene A

2 active scenes:
scratch + scene A + scene B
```

No additional full-size hidden surfaces.

---

# 31. Surface Reuse

Verify one scratch surface is reused across all visual nodes and both active scenes.

Do not allocate scratch per node.

---

# 32. No Full-Scene Cloning

Audit production code for accidental:

```text
structuredClone(graph)
JSON stringify/parse graph cloning
full scene copies
pixel-buffer copies
```

during ordinary rendering.

Do not add such copies for hardening.

---

# 33. No Per-Node Full-Canvas Allocation

Task 3 already uses ONE reusable full-size node scratch.

Ensure Tasks 4–9 did not introduce additional per-node full-size Canvas allocations.

---

# 34. Resource Preparation Complexity

Provider calls must remain:

```text
O(number of resource-bearing active node occurrences)
```

with V1 no renderer-owned dedup.

Add structural test counting exact provider operations for a mixed fixture.

---

# 35. Scene Population Complexity

Layer traversal remains one pass per active scene.

Do not add:

```text
nested all-layer scans
find() over all nodes per node
sort() of layers
```

inside hot population path.

---

# 36. Text Shrink Bound

Re-verify Task 4 shrink search remains finite and canonical:

```text
STEP = 1/64
```

with bounded candidate count.

Add a regression around a large but valid shrink interval only if current schema bounds make it reasonable.

Do not use wall-clock assertions.

---

# 37. Effect Complexity Bounds

Re-test exactly:

```text
MAX_GRAIN_CELLS_V1 = 8_388_608
MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
```

Do NOT actually execute multi-million Canvas commands in unit tests merely to test limits.

Test count/guard logic with focused helpers/fixtures as already established.

---

# 38. Tiny Spacing Safety

Dot/Grid fixtures with extremely small positive spacing must deterministically fail:

```text
effect_complexity_exceeded
```

before effect-specific draw commands.

No floating-progress loop.

---

# 39. Giant Finite Geometry Safety

Use safe synthetic tests showing very large finite dimensions/count derivations fail through canonical guards where applicable.

Do not allocate giant surfaces or arrays in tests.

---

# 40. No Unbounded Error Accumulation

Public renderer uses canonical first-failure behavior.

Do not collect unbounded error lists.

---

# 41. No Unbounded Logging

Production Scene Renderer must not emit per-node/per-pixel logs.

Prefer zero production logging unless repository policy explicitly requires it.

---

# VISUAL REGRESSION HARDENING

# 42. Canonical Visual Oracle

Use ONLY:

```text
Deterministic Canvas Command-Trace Golden
```

The artifact is human-readable UTF-8 JSON under:

```text
packages/scene-renderer/test/goldens/
```

It comes from the deterministic fake/recording Canvas 2D test context. Each record preserves the
Canvas operation name and ordered canonical arguments. Tests compare parsed actual and checked-in
JSON with deep equality. Do not invent a second oracle.

---

# 43. Golden Fixture Principles

Visual regression fixtures must be:

```text
small
deterministic
reviewable
source-controlled
stable across machines under canonical environment
free of timestamps/random IDs/object addresses
```

No massive opaque snapshots.

---

# 44. Normalization Policy

Allowed normalization is limited to:

```text
test-only drawable object → stable fixture label
consistently absent optional record fields → omitted
```

Prepared fake image/video/Device drawables use stable test-only labels and intrinsic dimensions.
Text uses deterministic fake Canvas metrics and prepared font values. No raw object identity,
address, URL, browser handle, binary font, or binary media enters a golden.

Never normalize away semantically relevant:

```text
coordinates
matrix values
alpha
filter
draw order
clip bounds
font
text
source crop
transition progress
```

Do not round semantic numeric values. Use standard JSON number serialization without locale-based
formatting or exponential-to-decimal rewriting.

---

# 45. Golden — Core Node Scene

Add one compact representative golden fixture containing enough nodes to protect at least:

```text
text
image
shape
card
effect
```

Use deterministic fake prepared resources.

Keep fixture readable.

---

# 46. Golden — Media / Device Scene

Add a representative golden fixture protecting:

```text
video
Device image or video screen
Device frame order
screen clip
```

Prefer Device video if it covers more canonical behavior without making fixture brittle.

---

# 47. Golden — Transition Scene

Add a compact transition golden matrix protecting all six:

```text
fade
slide
wipe
zoom
blur
push
```

at a nontrivial progress such as canonical test value already used in Task 8.

Use exact existing canonical value where present.

Do not invent multiple arbitrary progress snapshots if one matrix is sufficient.

---

# 48. Golden — Text Edge Scene

Protect at least one difficult Task 4 behavior:

```text
nonzero letterSpacing
wrapping
ellipsis
shrink
caret/typewriter
```

Choose a compact combination that is deterministic in the canonical fake Canvas metrics.

Do not depend on host-installed fonts.

---

# 49. Golden — Effect Determinism

Protect Grain with a fixed seed and at least one pattern effect.

Ensure repeated snapshot generation is byte/string equivalent.

No `Math.random`.

---

# 50. Golden — Image Cover

Include source/destination aspect mismatch so centered source crop is observable.

A 1:1 → non-1:1 or equivalent deterministic fixture is sufficient.

---

# 51. Golden Baseline Update Policy

The read-only visual gate is exactly:

```text
pnpm --filter @app-promo/scene-renderer test:visual
```

The sole explicit update command is exactly:

```text
pnpm --filter @app-promo/scene-renderer test:visual:update
```

Task 10 implementation adds these package scripts without a new dependency. The update command is
test-only, requires deliberate invocation, reports created/updated/unchanged counts or an
equivalent clear summary, and does not rewrite unrelated baselines.

Normal tests and the read-only gate never rewrite baselines. No renderer production code may read
or write them. A changed golden is evidence of changed Canvas behavior; do not accept a baseline
change solely to make CI green.

---

# 52. Golden Failure Readability

When visual regression fails, test output should make the changed operation/fixture identifiable.

Avoid a single enormous monolithic snapshot covering every feature.

---

# 53. Browser / Pixel Boundary

Task 10 must not add:

```text
Playwright
Puppeteer
Chromium
Remotion
FFmpeg
node-canvas
Sharp
```

It also adds no PNG, pixel-hash, screenshot, perceptual-diff, browser-download, browser-version-pin,
font-binary, image-binary, video-binary, or Device-frame-binary gate. When the production/headless
browser environment is introduced, a separately canonicalized browser-pixel regression layer will
define its pinned browser, deterministic real fonts/media, and baseline policy.

Expected new dependency count:

```text
0
```

---

# INTEGRATED FAILURE MATRIX

# 54. Failure Matrix

Add a focused matrix spanning at least:

```text
invalid Scene Graph
semantic Scene Graph mismatch
invalid target
font unavailable
image unavailable
video frame unavailable
Device unavailable
resource type mismatch
unsafe resource
surface factory failure
surface release failure
Canvas render failure
effect complexity
entry cancellation
provider-phase cancellation
pre-scene cancellation
pre-commit cancellation
commit failure
```

Do not duplicate huge fixtures; table-driven tests are preferred if repository style supports them.

---

# 55. Target Mutation Matrix

For every PRE-COMMIT failure category:

```text
target unchanged
```

For commit/release-only failures:

verify exact canonical transparent cleanup behavior.

---

# 56. Cleanup Matrix

For failures after temporary surfaces are acquired:

assert:

```text
every acquired surface release attempted exactly once
LIFO order
cleanup continues after release failure
primary error precedence preserved
```

---

# 57. Provider Call Stop Matrix

For sequential provider failure:

assert no later provider operation occurs after first canonical failure/cancellation.

---

# 58. Public Error Taxonomy Regression

Protect exact distinction:

```text
invalid_scene_graph
render_cancelled
resource_unavailable
resource_type_mismatch
font_unavailable
video_frame_unavailable
effect_complexity_exceeded
renderer_invariant_violation
```

and any other already-public error codes.

Do not add new code.

---

# 59. Public Receipt Regression

Successful receipt remains EXACTLY:

```text
sceneGraphVersion
renderedTimeMs
width
height
```

No hidden/enumerable extras.

---

# 60. Public Export Regression

Package root must export only intended contracts/API.

Specifically keep internal:

```text
node renderers
transition compositor
effect helpers
surface lifecycle helpers
semantic graph validator
resource preparation helpers
node dispatcher
visual regression fixtures
```

---

# 61. Build Artifact Boundary

If package build emits declaration files, verify internal Task 3–10 helpers are not accidentally exposed through package root declaration exports.

---

# 62. Type-Level Hardening

Where useful, add compile-time exhaustiveness helpers for:

```text
seven node types
six transition types
provider-operation union
```

only if this does not change runtime semantics/public API.

No `any` escape merely to satisfy integration.

---

# 63. `unknown` at Hostile Boundaries

Raw thrown values should be treated as:

```text
unknown
```

and safely mapped.

Do not assume `Error`.

---

# 64. No Raw Error Stringification

Do not expose:

```text
String(rawError)
rawError.message
```

from hostile provider/Canvas/surface failures unless canonical safe mapping explicitly allows a fixed controlled message.

---

# 65. Test Fixture Safety

Fake resource handles and fake Canvas objects must remain local test utilities.

Do not export them from package root.

---

# 66. Test Fixture Determinism

No test fixture may depend on:

```text
random temp names
current date
wall clock
host locale
host DPR
unordered object IDs
```

---

# 67. Fuzz / Property Testing

Do NOT add a fuzz/property-testing dependency.

Small deterministic generated matrices are allowed using explicit fixed data.

No random test seeds.

---

# 68. Memory-Safety Structural Checks

Use structural tests/code inspection to protect against accidental retention:

After public render returns, no production module-global collection should contain:

```text
graph
target
provider
prepared resource
temporary surface
```

Do not use GC/timing-based tests.

---

# 69. Comments

Add comments only for non-obvious security/determinism invariants.

Do not add noisy comments restating code.

---

# 70. Refactoring Rule

Small internal refactors are allowed ONLY if necessary to:

- make hardening testable,
- centralize safe boundary logic,
- remove duplicated unsafe handling,
- preserve exact semantics.

Do not rewrite working renderer architecture for style.

---

# 71. Public Behavior Compatibility

All pre-Task-10 valid fixtures must remain behaviorally equivalent.

All 296 existing Scene Renderer tests must remain green unless one is demonstrably incorrect against canonical docs.

If an existing test conflicts with canonical docs:

```text
STOP.
Report blocker instead of silently rewriting expected behavior.
```

---

# 72. Security Search

Run repository/source searches covering at least:

```text
eval(
new Function
Function(
innerHTML
document.write
fetch(
XMLHttpRequest
WebSocket
node:fs
child_process
Math.random
Date.now
performance.now
devicePixelRatio
```

Limit conclusions to production Scene Renderer scope unless repository security script is broader.

---

# 73. Dependency Search

Confirm Scene Renderer still imports only permitted architecture dependencies.

No imports from:

```text
@app-promo/template-schema
react
react-dom
next
fastify
database
storage
queue
worker
billing
```

---

# 74. No New Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

If a dependency appears necessary:

STOP and report why rather than adding it.

---

# 75. Direct Scene Renderer Gates

Run package-local:

```text
lint
typecheck
test
build
```

using repository-supported commands.

---

# 76. Repository Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 77. Security / Boundary Gates

Run repository-standard:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

Report exact results.

---

# 78. Visual Regression Gate

Run the canonical read-only visual-regression gate:

```text
pnpm --filter @app-promo/scene-renderer test:visual
```

Report:

```text
fixture count
golden count
pass count
```

If repository uses another canonical structure, report that instead.

---

# 79. Regression Counts

Report final actual counts for:

```text
Scene Renderer test files
Scene Renderer tests
Template Engine tests
Template Schema tests
repository total tests
visual regression fixtures/goldens
```

---

# 80. CURRENT_STATE Update

After ALL Task 10 gates pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 — Scene Renderer
Implementation: In Progress

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Task 6 — Complete
Task 7 — Complete
Task 8 — Complete
Task 9 — Complete
Task 10 — Complete

Next:
Task 11 — Final Audit & Phase Closure
```

Use exact canonical Task 11 title from Phase 3 plan.

---

# 81. Canonical Architecture Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless preflight discovers a genuine Task 10 blocker/contradiction.

If a documentation blocker is found:

```text
STOP BEFORE IMPLEMENTATION.
Report exact missing/contradictory semantic.
```

Do not silently create new hardening semantics in code.

---

# 82. Scope Exclusions

Task 10 MUST NOT implement:

```text
new node type
new effect
new transition
new Scene Graph version
new public renderer operation
new resource provider method
audio playback/mixing
Headless Chromium
FFmpeg
video encoding
production render worker
export pipeline
Remotion
React/Next UI
DB/storage/queue/billing
Phase 4
```

---

# 83. Completion Gate

Task 10 is complete only if:

```text
[ ] preflight passed
[ ] canonical visual regression oracle confirmed
[ ] no public API change
[ ] no public contract change
[ ] Scene Graph remains 1.1
[ ] visual semantics unchanged
[ ] repeated-render determinism covered
[ ] A/B/A interleaving covered
[ ] cross-target isolation covered
[ ] cross-provider isolation covered
[ ] no clock/random/DPR/default-locale dependency
[ ] ordered work does not depend on unordered maps/objects
[ ] public inputs remain unmutated
[ ] error paths isolated
[ ] safe public error fields exact
[ ] hostile provider throw/reject/malformed cases covered
[ ] hostile surface factory cases covered
[ ] representative Canvas failures covered
[ ] prototype-safety audited
[ ] no dangerous dynamic execution
[ ] no direct IO
[ ] cancellation A–E regression covered
[ ] no unofficial cancellation checkpoints introduced
[ ] exact surface-count bounds covered
[ ] single scratch reuse covered
[ ] no per-node full-size allocation
[ ] provider operation-count bound covered
[ ] no layer sorting/nested rescans introduced
[ ] text shrink boundedness re-verified
[ ] effect complexity bounds re-verified
[ ] tiny spacing safe failure covered
[ ] no wall-clock performance assertions
[ ] canonical visual goldens added
[ ] core-node golden covered
[ ] media/device golden covered
[ ] all six transitions visually protected
[ ] text edge behavior visually protected
[ ] deterministic Grain visually protected
[ ] image cover crop visually protected
[ ] no browser/render dependency added
[ ] integrated failure matrix covered
[ ] pre-commit target immutability matrix covered
[ ] cleanup matrix covered
[ ] error taxonomy regression covered
[ ] receipt exactness covered
[ ] package public-export boundary covered
[ ] no global renderer cache/state
[ ] no new dependencies
[ ] all existing 296 Scene Renderer tests still pass
[ ] new Scene Renderer hardening tests pass
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] repository format passes
[ ] repository lint passes
[ ] repository typecheck passes
[ ] repository tests pass
[ ] repository build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] visual regression gate passes
[ ] CURRENT_STATE updated
[ ] Task 11 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm Task 10 preflight passed and identify the canonical visual-regression oracle used.

## Determinism

Report coverage for:

- repeated renders,
- A/B/A interleaving,
- cross-target isolation,
- cross-provider isolation,
- time/random/locale/DPR independence.

## Security Hardening

Report:

- hostile provider handling,
- hostile surface-factory handling,
- Canvas failure handling,
- prototype safety,
- safe error exposure,
- input immutability.

## Performance / Bounded Work

Report:

- exact temporary-surface bounds,
- scratch reuse,
- provider operation bound,
- text shrink boundedness,
- effect complexity limits,
- absence of wall-clock assertions.

## Visual Regression

Report:

- oracle type,
- fixture/golden files,
- fixture/golden count,
- protected rendering behaviors,
- baseline determinism.

## Failure / Cleanup Matrix

Report:

- pre-commit target immutability,
- LIFO exactly-once cleanup,
- cleanup continuation,
- primary/release precedence,
- commit/release-only cleanup behavior.

## Public API / Package Boundary

Confirm no public API/contract changes and no internal hardening helper leakage.

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- visual regression fixture/golden count.

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- tests
- build
- secret scan
- dependency audit
- package/import boundary
- public-export boundary
- visual regression gate.

## Dependencies

Expected:

```text
none
```

Report manifest/lockfile status.

## Scope Check

Confirm Task 11, export pipeline, Headless Chromium, FFmpeg, audio playback and Phase 4 work were not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 10 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 10 complete. Task 11 may begin.**

or:

**Phase 3 Task 10 incomplete. Do not begin Task 11.**

Do not begin Task 11 automatically.
