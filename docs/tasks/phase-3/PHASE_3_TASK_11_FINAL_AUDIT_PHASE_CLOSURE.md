# Codex Task — Phase 3 / Task 11
## Final Audit & Phase Closure

Phase 3 Task 10 is complete.

Verified baseline before this task:

```text
Scene Graph:
1.1

Scene Renderer:
21 test files
339 tests passed

Template Engine:
32 test files
419 tests passed

Template Schema:
22 test files
470 tests passed

Repository:
1323 tests passed

Visual Regression:
10 fixtures
10 JSON goldens
21 visual assertions

Typecheck:
17/17 workspaces

Build:
17/17 workspaces

Dependencies added in Phase 3 Task 10:
none
```

Completed:

```text
Task 1  — Package, Public Renderer Contracts & Canvas Foundation
Task 2  — Resource Provider & Prepared Resource Contracts
Task 3  — Canvas State, Matrix, Clipping & Common Node Pipeline
Task 4  — Text Layout & Text Rendering
Task 5  — Image, Shape & Card Rendering
Task 6  — Device & Video Rendering
Task 7  — Effect Rendering
Task 8  — Scene Surfaces & Transition Compositor
Task 9  — Integrated Public Renderer API & Fixtures
Task 10 — Determinism, Security, Performance & Visual Regression Hardening
```

Implement only:

**Phase 3 — Task 11: Final Audit & Phase Closure**

Do NOT begin Phase 4 implementation.

This task is primarily an independent audit and closure task.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_0_COMPLETION_AUDIT.md`
7. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
8. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
9. `docs/architecture/SCENE_ENGINE.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `docs/plans/PHASE_3_SCENE_RENDERER.md`
12. all Phase 3 task files under `docs/tasks/phase-3/`
13. `packages/scene-renderer/package.json`
14. `packages/scene-renderer/src/index.ts`
15. all Scene Renderer public-contract source
16. all Scene Renderer internal source
17. all Scene Renderer tests
18. `packages/scene-renderer/test/goldens/`
19. Template Engine public Scene Graph contracts
20. repository CI/security/boundary scripts relevant to Phase 3

Do not load unrelated application implementation unless a repository-wide gate identifies a real dependency or boundary issue.

---

# 0. Mandatory Preflight

Before editing code or documentation, independently verify that Task 11 itself is canonical.

Confirm:

```text
Task 11 = final audit + phase closure
```

and NOT:

```text
new renderer feature
new Scene Graph feature
new export system
browser/headless integration
FFmpeg integration
audio implementation
Phase 4 implementation
```

Confirm Phase 3 has exactly Tasks 1–11 in the current canonical plan.

If the canonical plan differs:

```text
STOP.
Report the exact conflict.
Do not mark Phase 3 complete.
```

---

# 1. Audit Philosophy

Task 11 must audit Phase 3 as if reviewing an external implementation.

Do NOT assume earlier completion reports are correct.

Re-verify from:

```text
source
tests
public exports
architecture docs
package manifests
generated declaration output
quality/security gates
```

Completion reports are evidence, not authority.

---

# 2. Severity Model

Classify every audit finding as exactly one:

```text
Blocker
High
Medium
Low
```

Use these meanings:

## Blocker

Phase 3 cannot be considered functionally/canonically complete.

Examples:

- documented public API not implemented,
- renderer can violate prepare-then-commit,
- target can be corrupted on pre-commit failure,
- Scene Graph contract mismatch,
- missing node/transition support,
- lifecycle leak,
- visual regression oracle not functioning.

## High

Serious correctness/security/determinism problem requiring Phase 3 fix.

Examples:

- raw hostile exception can escape,
- wrong resource playback semantics,
- incorrect transition math,
- cancellation contract violation,
- surface release not exactly once,
- public internals exposed.

## Medium

Meaningful implementation/documentation/test gap.

Examples:

- canonical edge behavior not adequately tested,
- package boundary inconsistency,
- stale active documentation,
- incomplete visual regression coverage required by Phase 3.

## Low

Non-functional but real Phase 3 quality inconsistency.

Examples:

- stale wording,
- inaccurate status text,
- small documentation drift,
- confusing test/fixture naming that contradicts current canonical terminology.

---

# 3. Closure Requirement

Phase 3 may be marked COMPLETE only when final unresolved counts are:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

No known issue may be deferred merely to make Phase 3 complete.

---

# 4. Fix Policy

During Task 11, minimal Phase-3-local fixes ARE allowed when they:

```text
restore already-canonical behavior
correct a test/documentation gap
fix a real implementation bug
do not expand product scope
do not change public architecture
```

After every fix, rerun all relevant tests/gates.

However, STOP instead of fixing silently if resolution would require any of:

```text
Scene Graph version change
new public API
public contract redesign
new dependency
new renderer feature
new provider capability
architecture behavior choice not already canonical
browser/headless integration
Phase 4 work
```

Report such a finding as unresolved and do NOT close Phase 3.

---

# 5. No Severity Suppression

Do not downgrade a real finding because:

```text
tests currently pass
the bug is unlikely
a later phase could fix it
the code is internal
```

Classify by actual Phase 3 impact.

---

# SECTION A — DOCUMENTATION CONSISTENCY AUDIT

# 6. Canonical Document Agreement

Verify these agree:

```text
ARCHITECTURE.md
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
CURRENT_STATE.md
Phase 3 task files
package public API
actual implementation
```

No active contradictory statements.

---

# 7. Scene Graph Version

Every active Phase 3 document/source must agree:

```text
SCENE_GRAPH_VERSION = "1.1"
```

No active V1.0 renderer assumption.

Historical V1.0 references are allowed only when clearly historical.

---

# 8. Dependency Direction

Verify actual imports preserve:

```text
template-schema
→ template-engine
→ scene-renderer
```

Scene Renderer may depend on Template Engine public contracts.

Scene Renderer MUST NOT import Template Schema directly.

No reverse dependency.

---

# 9. Renderer Responsibility Boundary

Verify docs + code agree:

Scene Renderer:

```text
consumes ResolvedSceneGraphV1
draws deterministic Canvas output
prepares resources only through injected provider
does not recompute engine semantics
```

It must NOT recompute:

```text
bindings
theme
responsive variants
font fallback
active ranges
animations
timeline
easing
typewriter state
group flattening
video playback time
Device playback time
audio timing
```

---

# 10. Browser-First Boundary

Verify Phase 3 remains:

```text
browser-first Canvas 2D renderer core
framework independent
```

and does NOT include:

```text
Headless Chromium orchestration
FFmpeg
React/Next integration
worker/export pipeline
```

---

# 11. Audio Boundary

Verify Scene Renderer validates but visually ignores graph audio state.

No Web Audio / playback / mixing added.

---

# SECTION B — PUBLIC API AUDIT

# 12. Sole Operational API

Verify exactly one public renderer operation exists:

```text
renderSceneGraphToCanvasV1
```

No competing:

```text
renderFrame
renderScene
renderToCanvas
createRenderer
Renderer class
```

---

# 13. Render Input

Verify canonical public:

```text
SceneRendererRenderInputV1
```

matches `SCENE_RENDERER.md` exactly.

No undocumented fields.

---

# 14. Result / Receipt

Verify success result contains exact canonical receipt fields only:

```text
sceneGraphVersion
renderedTimeMs
width
height
```

No timestamp/debug/performance/resource-count extras.

---

# 15. Public Error Shape

Verify public errors expose only:

```text
code
path
message
```

No:

```text
stack
cause
rawError
context
provider
surface
graph dump
```

---

# 16. Public Error Codes

Audit the actual stable error-code union against canonical docs.

At minimum verify all currently canonical codes are present and used in their intended domain, including:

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

and all other previously canonical Task 1/2 renderer error codes.

No undocumented public code.

---

# 17. Root Export Audit

Verify package root exports only intended public contracts/API.

Internal helpers MUST remain internal, including:

```text
node renderers
common-node pipeline
resource-preparation helpers
semantic graph validator
surface lifecycle helpers
transition compositor
effect helpers
visual-regression utilities
fixture helpers
```

---

# 18. Declaration Audit

Inspect built:

```text
dist/index.d.ts
```

or repository-equivalent declaration output.

No accidental internal declaration re-export.

---

# SECTION C — PUBLIC INPUT VALIDATION AUDIT

# 19. Validation Pipeline

Verify actual public validation boundary is:

```text
entry cancellation
→ Scene Graph runtime validation
→ renderer semantic cross-field validation
→ version compatibility
→ target/environment validation
→ later orchestration
```

using exact current canonical ordering.

---

# 20. Cross-Field Semantic Rules

Verify:

```text
transition == null
→ activeScenes.length == 1

transition != null
→ activeScenes.length == 2
→ transition.fromSceneId == activeScenes[0].sceneId
→ transition.toSceneId == activeScenes[1].sceneId
```

Failures:

```text
invalid_scene_graph
```

with canonical paths.

---

# 21. No Side Effects on Invalid Graph

Invalid structural or semantic graph:

```text
zero provider calls
zero surface acquisition
zero target mutation
```

---

# 22. Target Validation

Verify exact logical backing dimensions and Canvas environment rules.

No:

```text
DPR scaling
implicit resize
CSS-size inference
```

---

# SECTION D — RESOURCE PROVIDER AUDIT

# 23. Provider Operations

Verify exactly current provider operations:

```text
prepareImage
prepareVideoFrame
prepareFont
prepareDevice
```

No hidden direct IO.

---

# 24. Provider Traversal

Verify actual ordering:

```text
activeScenes[]
→ layers[]
→ node-specific operation order
```

Sequential.

No `Promise.all`.

---

# 25. Device Provider Order

Verify:

```text
Device image:
prepareDevice
→ prepareImage

Device video:
prepareDevice
→ prepareVideoFrame
```

If `prepareDevice` fails, screen preparation must not run.

---

# 26. No Renderer Dedup

Verify Phase 3 V1 does NOT perform renderer-owned cross-node resource dedup/cache.

Duplicate node occurrence:

```text
provider invoked per occurrence
```

Provider may cache internally.

---

# 27. Video Pass-Through

Verify ordinary video request uses already-resolved:

```text
requestedPlaybackMs
loop
muted
```

without recomputation.

---

# 28. Device Video Pass-Through

Verify Device video uses:

```text
screenPlayback.requestedPlaybackMs
screenPlayback.loop
screenPlayback.muted
```

without recomputation.

---

# 29. Prepared Resource Safety

Audit success validation, hostile getters, proxies, throws/rejections/thenables.

No raw hostile exception may escape.

---

# SECTION E — SURFACE LIFECYCLE AUDIT

# 30. Ownership

Verify:

```text
Task 1 contracts
Task 3 scene/scratch population
Task 8 composition
Task 9 acquisition/release orchestration
```

remain non-overlapping.

---

# 31. Acquisition Count

One active scene:

```text
scratch
scene A
```

Two active scenes:

```text
scratch
scene A
scene B
```

No extra full-size surface.

---

# 32. Acquisition Order

Exact:

```text
scratch
→ scene A
→ scene B
```

when scene B exists.

---

# 33. Immediate Cleanup Tracking

Every successful acquisition must be tracked before subsequent failure can occur.

---

# 34. Release Order

Exact LIFO:

Two scenes:

```text
scene B
→ scene A
→ scratch
```

One scene:

```text
scene A
→ scratch
```

---

# 35. Exactly Once

Every acquired surface:

```text
release attempted exactly once
```

on success and every failure path.

---

# 36. Cleanup Continuation

If one release fails:

```text
remaining releases still attempted
```

---

# 37. Error Precedence

Verify:

```text
primary renderer error/cancellation
beats
release failure
```

Release-only failure after successful commit:

```text
renderer_invariant_violation
```

plus canonical committed-target cleanup.

---

# SECTION F — TASK 3 COMMON PIPELINE AUDIT

# 38. Scene Clear

Scene surface cleared exactly once before active-scene population.

---

# 39. Scratch Clear

Reusable full-size scratch cleared before every node.

---

# 40. Scratch Stage

Verify node callback renders on scratch with:

```text
world transform
scratch alpha = 1
filter = none
source-over
```

according to canonical Task 3 semantics.

---

# 41. Scene Composite Stage

Verify completed scratch is composited to scene at identity with:

```text
node.opacity
common node.blur
source-over
```

---

# 42. Layer Ordering

Use exact `activeScene.layers[]` order.

No renderer sorting.

---

# SECTION G — NODE RENDERER AUDIT

# 43. Seven Visual Types

Verify integrated dispatcher covers exactly:

```text
text
image
video
shape
device
card
effect
```

No Group render node.

---

# 44. Text

Audit Task 4 canonical rules, including:

```text
lineHeight multiplier
CR/LF normalization
TAB = four U+0020
only U+0020 soft-wrap opportunities
letterSpacing = 0 whole-line behavior
nonzero letterSpacing grapheme behavior
LTR Canvas state
ellipsis
1/64 shrink lattice
caret
zero display capacity
```

No drift.

---

# 45. Image

Audit:

```text
fill
contain
centered-source-crop cover
local clip
mask rules
```

Cover must remain 9-argument centered source crop.

---

# 46. Shape

Audit:

```text
rect/rounded rect
ellipse
line
inset stroke
stroke omission when geometry collapses
```

No unintended alpha duplication.

---

# 47. Card

Verify one shadow-enabled background fill, shadow reset, then inset border.

No duplicate background/shadow pass.

---

# 48. Video

Verify it consumes prepared frame only.

No playback recomputation.

---

# 49. Device

Verify:

```text
prepared geometry
rounded screen clip
screen draw
restore
frame draw
```

and image/video screen playback contract.

No frame-fit recompute.

---

# 50. Effects

Audit exactly:

```text
glow
grain
dotPattern
gridPattern
```

No extra effect.

---

# 51. Glow

Verify one shadow-enabled fill and separation of:

```text
effect.blur
node common blur
```

---

# 52. Grain

Verify:

```text
row-major
fixed canonical xorshift32 behavior
one PRNG advance per cell
deterministic seed handling
```

---

# 53. Dot

Verify:

```text
origin (0,0)
strict < bounds
row-major
one beginPath
one fill
```

---

# 54. Grid

Verify:

```text
origin (0,0)
strict < bounds
verticals first
horizontals second
one beginPath
one stroke
butt / miter
```

---

# 55. Effect Complexity

Verify exact constants:

```text
MAX_GRAIN_CELLS_V1 = 8_388_608
MAX_PATTERN_PRIMITIVES_V1 = 1_048_576
```

and:

```text
effect_complexity_exceeded
```

before effect-specific draw.

No clamp/subsample/partial pattern.

---

# SECTION H — TRANSITION AUDIT

# 56. Transition Types

Exactly:

```text
fade
slide
wipe
zoom
blur
push
```

---

# 57. Progress

Renderer uses:

```text
easedProgress
```

directly.

No easing recompute.

---

# 58. Fade

Verify:

```text
from alpha = 1-p
to alpha = p
```

from then to.

---

# 59. Slide

Verify incoming from right:

```text
fromX = 0
toX = (1-p) * width
```

---

# 60. Push

Verify:

```text
fromX = -p * width
toX = (1-p) * width
```

---

# 61. Wipe

Verify left-to-right:

```text
clipWidth = p * width
```

with isolated clip.

---

# 62. Zoom

Verify:

```text
fromScale = 1 - 0.05*p
fromAlpha = 1-p

toScale = 1.05 - 0.05*p
toAlpha = p
```

center pivot.

---

# 63. Blur

Verify:

```text
MAX_TRANSITION_BLUR_PX = 20

fromBlur = 20*p
toBlur = 20*(1-p)

fromAlpha = 1-p
toAlpha = p
```

Node blur remains baked into scene surfaces.

---

# 64. Transition State Isolation

No transform/filter/alpha/clip leakage.

---

# SECTION I — CANCELLATION / COMMIT AUDIT

# 65. A–E Checkpoints

Verify exact canonical A–E cancellation model:

```text
A. function entry
B. after graph/target/environment validation
C. after each awaited provider operation
D. before scene-surface drawing after async resource work
E. immediately before caller-target commit
```

Use exact architecture wording if it differs cosmetically.

---

# 66. No Extra Checkpoints

No cancellation polling:

```text
after synchronous surface acquisition
mid-node
mid-scene
inside transition composition
inside synchronous commit
```

---

# 67. Prepare-Then-Commit

Before checkpoint E passes:

```text
caller target unchanged
```

Renderer-owned temporary surfaces may be mutated.

---

# 68. First Target Mutation

First caller-target pixel mutation:

```text
transparent clear
```

inside final synchronous commit.

---

# 69. Abort After E

Abort after final check during uninterrupted synchronous commit does NOT cancel current commit.

---

# 70. Commit Failure

After target clear begins, commit failure must:

```text
best-effort reset
best-effort transparent clear
renderer_invariant_violation
```

No intentional partial frame.

---

# SECTION J — DETERMINISM / SECURITY AUDIT

# 71. No Nondeterministic Inputs

Production Scene Renderer must not depend on:

```text
Date.now
new Date
performance.now
Math.random
default locale
timezone
devicePixelRatio
```

except canonical `Intl.Segmenter("und", ...)`.

---

# 72. No Global Mutable Render State

No module-global cache/state retaining:

```text
graph
target
provider
prepared resources
surfaces
last transition
last frame
```

---

# 73. Input Immutability

Graph/input/provider-owned handles must not be mutated.

---

# 74. Error Path Isolation

Returned path arrays must be safely isolated.

---

# 75. Prototype Safety

No unsafe attacker-controlled dictionary keys.

---

# 76. Dangerous Execution / IO

No production:

```text
eval
Function
innerHTML
document.write
fetch
XMLHttpRequest
WebSocket
node:fs
child_process
```

---

# 77. Resource URL Boundary

Renderer does not resolve/fetch arbitrary URL schemes itself.

---

# 78. Hostile Boundary Coverage

Verify tests exist for representative hostile:

```text
provider
thenable
prepared resource
Proxy/getter
target/context
surface factory
surface release
Canvas method
```

behaviors.

---

# SECTION K — PERFORMANCE / BOUNDED WORK AUDIT

# 79. No Wall-Clock Contract

No timing-based correctness tests.

---

# 80. Surface Bound

Exact 2 or 3 temporary full-size surfaces depending on one/two active scenes.

---

# 81. Scratch Reuse

One scratch reused across all nodes and scenes.

---

# 82. No Per-Node Full Canvas Allocation

Audit source.

---

# 83. Resource Complexity

Provider calls remain:

```text
O(resource-bearing active node occurrences)
```

---

# 84. Layer Complexity

No layer sorting or nested full-layer rescans in hot path.

---

# 85. Text Shrink Bound

Still finite with:

```text
STEP = 1/64
```

---

# 86. Effect Bound

Tiny spacing/huge finite derived counts fail safely before large loops.

---

# SECTION L — VISUAL REGRESSION AUDIT

# 87. Single Canonical Oracle

Verify Phase 3 uses only:

```text
Deterministic Canvas Command-Trace Golden
```

No active Phase 3 PNG/pixel-hash alternative.

---

# 88. Golden Contract

Verify:

```text
UTF-8 JSON
2-space indent
final newline
```

under:

```text
packages/scene-renderer/test/goldens/
```

---

# 89. Golden Count

Current baseline expected:

```text
10 fixtures
10 goldens
21 visual assertions
```

Audit actual values.

If counts legitimately increased due Task 11 regression fix, report actual final counts.

---

# 90. Golden Coverage

Verify visual regression protects:

```text
all seven node types
text edge behavior
image cover centered crop
Device video
glow
grain
dotPattern
gridPattern
fade
slide
wipe
zoom
blur
push
```

---

# 91. Stable Drawable Labels

No raw object identity/address in goldens.

---

# 92. Deterministic Fake Metrics

No host font rasterization dependency.

---

# 93. Normalization

Only canonical allowed normalization.

No semantic numeric rounding.

---

# 94. Read-Only Gate

Verify:

```text
pnpm --filter @app-promo/scene-renderer test:visual
```

cannot update baselines.

---

# 95. Explicit Update Gate

Verify:

```text
pnpm --filter @app-promo/scene-renderer test:visual:update
```

is separate and deliberate.

Do NOT run the update command as part of ordinary audit unless a real canonical baseline fix was intentionally made and reviewed during this task.

---

# 96. No Browser Dependency

No Chromium/Playwright/Puppeteer/pixel harness dependency introduced.

---

# SECTION M — TEST / BUILD / SECURITY GATES

# 97. Scene Renderer Tests

Run full Scene Renderer suite.

Baseline before Task 11:

```text
21 files
339 tests
```

Report final actual count.

---

# 98. Template Engine

Run:

```text
419 tests
```

or final actual count.

---

# 99. Template Schema

Run:

```text
470 tests
```

or final actual count.

---

# 100. Repository Tests

Baseline:

```text
1323 tests
```

Report final actual total.

---

# 101. Format

Run repository format check.

---

# 102. Lint

Run repository lint plus package-local Scene Renderer lint if separate.

---

# 103. Typecheck

Run repository typecheck.

Expected baseline:

```text
17/17 workspaces
```

---

# 104. Build

Run repository build.

Expected baseline:

```text
17/17 workspaces
```

---

# 105. Secret Scan

Run repository-standard secret scan.

Report actual file count/results.

---

# 106. Dependency Audit

Run canonical dependency-security audit.

No known vulnerability allowed for closure unless repository policy explicitly marks an accepted exception.

If an unresolved relevant vulnerability exists:

do NOT close Phase 3.

---

# 107. Import Boundary

Run package/import boundary checks.

---

# 108. Public Export Boundary

Run public-export boundary checks.

Inspect generated declarations.

---

# 109. Visual Regression Gate

Run:

```text
pnpm --filter @app-promo/scene-renderer test:visual
```

Read-only.

Must pass without modifying golden files.

---

# 110. Dirty-Golden Check

Verify ordinary tests/read-only visual gate did not rewrite checked-in goldens.

Use repository/VCS status if available.

Do not require a clean entire working tree if unrelated user changes exist.

Only verify Task 11 did not cause unintended golden rewrites.

---

# SECTION N — PHASE 3 COMPLETION AUDIT DOCUMENT

# 111. Completion Audit File

After all findings are resolved and ALL gates pass, create:

```text
docs/plans/PHASE_3_COMPLETION_AUDIT.md
```

If this file already exists as an incomplete draft, update it rather than creating a duplicate.

---

# 112. Completion Audit Structure

The audit document must contain at least:

```text
Title
Audit date
Phase
Scope
Canonical architecture summary
Final public API
Scene Graph version
Task 1–10 status
Audit methodology
Audit findings by severity
Validation/resource/surface audit
Node renderer audit
Transition audit
Cancellation/commit audit
Determinism/security audit
Performance/bounded-work audit
Visual regression audit
Test/build/security gate results
Dependency status
Known issues
Final closure decision
```

Use repository documentation style.

---

# 113. Audit Date

Use the actual current local date available in environment/repository workflow.

Do not invent an old phase date.

---

# 114. Findings Table

Final audit document MUST include exact final unresolved counts:

```text
Blocker: 0
High:    0
Medium:  0
Low:     0
```

Phase completion is forbidden otherwise.

If findings were discovered and fixed during Task 11, include a concise:

```text
Findings discovered and resolved during Task 11
```

section with evidence.

---

# 115. Baseline Evidence

Record final actual:

```text
Scene Renderer test files/tests
Template Engine tests
Template Schema tests
repository total
visual fixtures/goldens/assertions
workspace typecheck
workspace build
secret scan
dependency audit
boundary checks
```

---

# 116. Public API Evidence

Completion audit must explicitly record:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

and the exact receipt fields.

---

# 117. Architecture Evidence

Record:

```text
Scene Graph 1.1
Template Engine → Scene Renderer boundary
provider injection
prepare-then-commit
Task 3 scratch pipeline
Task 8 scene-surface composition
Task 9 lifecycle orchestration
Task 10 command-trace oracle
```

---

# SECTION O — DOCUMENTATION CLOSURE

# 118. Phase Plan Status

Only after final audit reaches zero findings, update:

```text
docs/plans/PHASE_3_SCENE_RENDERER.md
```

to clearly record Phase 3 as:

```text
COMPLETE
```

using repository style.

Do not rewrite historical task details.

---

# 119. CURRENT_STATE

Only after zero findings and all gates pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to show:

```text
Phase 3 — Scene Renderer
Status: COMPLETE

Task 1  — Complete
Task 2  — Complete
Task 3  — Complete
Task 4  — Complete
Task 5  — Complete
Task 6  — Complete
Task 7  — Complete
Task 8  — Complete
Task 9  — Complete
Task 10 — Complete
Task 11 — Complete
```

Use exact existing formatting conventions.

---

# 120. Next Phase Wording

Do NOT invent an unapproved Phase 4 title or scope.

If the repository already has a canonical Phase 4 plan/title:

reference its exact name.

If no canonical Phase 4 plan/title exists:

record only that Phase 3 is complete and the next step is:

```text
Phase 4 planning / next canonical roadmap phase
```

or repository-equivalent neutral wording.

Do NOT start it.

---

# 121. docs/index.md

If repository convention indexes completion audits/plans, add:

```text
PHASE_3_COMPLETION_AUDIT.md
```

to `docs/index.md`.

Do not reorganize unrelated docs.

---

# 122. Architecture Docs

Do NOT alter canonical renderer behavior merely for closure.

Only fix stale status/cross-reference wording if necessary.

---

# SECTION P — FINAL SCOPE AUDIT

# 123. Confirm Not Implemented

Phase 3 must end WITHOUT implementing:

```text
Headless Chromium orchestration
FFmpeg
MP4 encoding
production render worker
render queue integration
storage integration
billing/credit orchestration
audio playback/mixing
React editor UI
Next.js renderer integration
Remotion adapter
3D
Phase 4 features
```

---

# 124. Dependency Freeze

No Task 11 dependency addition is expected.

If a new dependency seems necessary:

```text
STOP.
Report finding.
Do not add it during final audit.
```

---

# 125. Lockfile

Expected:

```text
pnpm-lock.yaml unchanged
```

unless a legitimate pre-existing Phase 3 fix requires otherwise.

Any lockfile change must be explained.

---

# 126. No Baseline Acceptance Shortcut

Do NOT run visual update merely because the read-only golden test fails.

First determine whether:

```text
implementation regressed
or
golden is stale against canonical behavior
```

Only a verified canonical behavior change/fix may justify explicit baseline update.

Since Task 11 is an audit, unexplained golden drift is at least a Medium finding until resolved.

---

# 127. No Test Deletion Shortcut

Do not delete/skip/weaken tests to achieve closure.

No:

```text
.skip
.only
todo
expected failure
```

for unresolved Phase 3 behavior.

Audit existing skipped tests if any exist in Scene Renderer.

Any Phase 3 test intentionally skipped must have canonical justification or be a finding.

---

# 128. No Type Escape Shortcut

Do not introduce:

```text
any
ts-ignore
ts-expect-error
eslint-disable
```

merely to close Phase 3.

Existing intentional exceptions must be audited against repository policy.

---

# 129. No Security Suppression Shortcut

Do not suppress dependency/secret/boundary findings merely to pass gates.

---

# 130. Final Independent Re-Read

After all fixes/gates/doc updates:

Re-read:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
CURRENT_STATE.md
PHASE_3_COMPLETION_AUDIT.md
```

and compare them to actual public exports/source/tests one final time.

If any discrepancy remains:

do NOT close Phase 3.

---

# Completion Gate

Task 11 is complete only if ALL are true:

```text
[ ] canonical Task 11 preflight passed
[ ] Tasks 1–10 independently re-audited
[ ] Scene Graph version = 1.1 everywhere active
[ ] dependency direction correct
[ ] sole public renderer operation exact
[ ] public input contract exact
[ ] receipt exact
[ ] public error shape exact
[ ] error-code taxonomy exact
[ ] package root boundary exact
[ ] dist declaration boundary exact
[ ] graph structural validation exact
[ ] graph semantic validation exact
[ ] invalid graph has zero provider/surface/target side effects
[ ] target validation exact
[ ] provider operations exact
[ ] provider traversal exact
[ ] Device provider order exact
[ ] no renderer-owned resource dedup
[ ] video playback pass-through exact
[ ] Device playback pass-through exact
[ ] hostile prepared-resource boundaries safe
[ ] Task 3/8/9 surface ownership exact
[ ] exact surface acquisition count/order
[ ] exactly-once LIFO release
[ ] cleanup continues after release failure
[ ] error precedence exact
[ ] Task 3 scene/scratch clear exact
[ ] common node pipeline exact
[ ] layer order exact
[ ] all seven node types exact
[ ] text canonical edge semantics exact
[ ] image cover exact
[ ] shape/card semantics exact
[ ] Device/video semantics exact
[ ] four effect semantics exact
[ ] effect complexity constants exact
[ ] six transition semantics exact
[ ] easedProgress only
[ ] transition state isolation exact
[ ] A–E cancellation checkpoints exact
[ ] no unofficial cancellation checkpoint
[ ] prepare-then-commit exact
[ ] first target mutation transparent clear
[ ] abort-after-E rule exact
[ ] commit failure cleanup exact
[ ] deterministic/no clock-random-DPR dependence
[ ] no global mutable renderer state
[ ] input immutability exact
[ ] prototype/error-path safety exact
[ ] no dangerous dynamic execution/direct IO
[ ] hostile boundary tests adequate
[ ] bounded surface/resource/layer/text/effect work exact
[ ] no wall-clock correctness assertions
[ ] command-trace oracle is sole Phase 3 visual oracle
[ ] 10+ canonical goldens readable and deterministic
[ ] all required node/effect/transition visual behaviors protected
[ ] read-only visual gate passes
[ ] no unintended golden rewrite
[ ] Scene Renderer full tests pass
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] repository tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] import boundary passes
[ ] public-export boundary passes
[ ] no unresolved skipped Phase 3 tests
[ ] no new dependency
[ ] no Phase 4 functionality
[ ] PHASE_3_COMPLETION_AUDIT.md created/updated
[ ] Phase 3 plan marked COMPLETE
[ ] CURRENT_STATE marks Task 11 + Phase 3 complete
[ ] docs/index updated if repository convention requires it
[ ] final independent re-read passes
[ ] unresolved Blocker = 0
[ ] unresolved High = 0
[ ] unresolved Medium = 0
[ ] unresolved Low = 0
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List all files changed during Task 11 and whether each was:

```text
audit documentation
status documentation
minimal Phase 3 fix
test/regression fix
```

## Preflight

Confirm Task 11 final-audit scope was canonical.

## Audit Findings

Report initial findings found during Task 11 as:

```text
Blocker:
High:
Medium:
Low:
```

For every nonzero initial category, list concise finding and resolution.

Then report final unresolved:

```text
Blocker: 0
High: 0
Medium: 0
Low: 0
```

Phase may not close otherwise.

## Architecture / Public API

Report:

- Scene Graph version,
- dependency direction,
- sole renderer operation,
- public input,
- success receipt,
- public error shape,
- package/declaration boundary.

## Validation / Resource Preparation

Report structural + semantic graph validation, provider order, Device order, no dedup and video pass-through.

## Surface Lifecycle / Commit

Report acquisition/release order, exactly-once cleanup, prepare-then-commit, cancellation A–E and commit failure behavior.

## Node Rendering

Report audit result for all seven node types and major canonical edge rules.

## Effects / Transitions

Report four effects, complexity constants and six transitions.

## Determinism / Security / Performance

Report isolation, hostile-boundary safety, prototype/error safety and bounded-work audit.

## Visual Regression

Report:

- oracle,
- fixture count,
- golden count,
- assertion count,
- coverage,
- read-only visual gate result,
- unintended golden rewrite status.

## Tests

Report final actual:

- Scene Renderer test files
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total.

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- build
- secret scan
- dependency audit
- package/import boundary
- public-export boundary
- visual regression gate.

## Dependencies

Report:

```text
new dependencies: none
```

and manifest/lockfile status.

## Completion Audit

Confirm:

```text
docs/plans/PHASE_3_COMPLETION_AUDIT.md
```

was created/updated and summarize its final closure decision.

## Documentation / Status

Confirm:

- Phase 3 plan marked COMPLETE,
- CURRENT_STATE marks Task 11 + Phase 3 COMPLETE,
- docs/index status,
- next phase wording without inventing scope.

## Scope Check

Confirm Phase 4, Headless Chromium, FFmpeg, export worker, audio and UI implementation were not started.

## Known Issues

For successful closure state exactly:

```text
None within Phase 3 scope.
```

If any known issue remains, Phase 3 MUST NOT be declared complete.

## Final Decision

Use exactly one:

**Phase 3 Scene Renderer complete. Phase 3 is closed.**

or:

**Phase 3 final audit failed. Phase 3 remains open.**

Do not begin Phase 4 automatically.
