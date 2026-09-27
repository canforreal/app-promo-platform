# Codex Task — Phase 4 / Task 9
## Determinism, Security, Performance & Browser Integration Hardening

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE
Phase 4 Task 4 — COMPLETE
Phase 4 Task 5 — COMPLETE
Phase 4 Task 6 — COMPLETE
Phase 4 Task 7 — COMPLETE
Phase 4 Task 8 — COMPLETE

Current canonical checkpoint:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Next:
Task 9 — Determinism, Security, Performance & Browser Integration Hardening
```

Task 9 owns ONLY:

```text
hardening of completed Task 3–8 browser preview stack
determinism stress
lifecycle/resource churn stress
security boundary stress
performance characterization / canonical budget enforcement
rapid interaction / resize / replacement stress
browser integration robustness
fixture/integration resilience
cross-layer invariant verification
```

Do NOT begin Task 10.

Task 10 remains:

```text
Final Audit & Phase Closure
```

---

# 1. Verified Baseline

Expected pre-Task-9 baseline:

```text
Task 8 integration:
4 files / 22 tests

Web workspace:
5 files / 25 tests

Browser Live Preview:
9 files / 219 tests

Scene Renderer:
21 files / 344 tests

Scene Renderer visual oracle:
21 assertions

Template Engine:
33 files / 422 tests

Template Schema:
22 files / 470 tests

Repository:
106 files / 1572 tests

Workspaces:
18
```

Use the actual repository state as source of truth.

Task 8 completed:

```text
development-only /dev/live-preview route
App Router client/server split
same-realm browser adapter wiring
one Task 7 host per mounted preview instance
content-box ResizeObserver integration
useSyncExternalStore bridge
Strict-Mode-equivalent lifecycle tests
deterministic static/animated/responsive fixtures
minimal play/pause/replay/seek/quality/fixture controls
production Next build
```

Do not reimplement Task 8.

---

# 2. Required Reading Order

Read exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`
8. `docs/architecture/LIVE_PREVIEW.md`
9. `docs/architecture/SCENE_ENGINE.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `docs/security/SECURITY.md`
12. current Browser Live Preview Task 3–8 source
13. current Browser Live Preview Task 3–8 tests
14. current web Task 8 integration source/tests
15. current public exports/declarations
16. current scripts / quality / security / audit tooling
17. current installed test/browser tooling from manifests/lockfile
18. Phase 4 Task 9 section in the plan

Do NOT assume a browser automation framework exists.

Verify actual repository state.

---

# 3. FINAL TASK-9 PRE-IMPLEMENTATION AUDIT

IMPORTANT:

```text
Do NOT stop at the first blocker.
```

Before writing hardening code/tests:

1. audit the ENTIRE Task 9 surface,
2. collect ALL implementation-significant blockers together,
3. perform a second independent pass.

Only then:

```text
zero blockers on both passes
→ implementation may begin

one or more blockers
→ do not implement
→ report ALL blockers together
```

No ad-hoc hardening behavior.

No arbitrary performance thresholds.

---

# 4. Frozen Lower-Layer Contracts

Do NOT change:

```text
Template Schema
Template Engine
Scene Graph 1.1
Scene Renderer public contracts
Task 3 Canvas contracts
Task 4 resource-session contracts
Task 5 render-controller contracts
Task 6 playback contracts
Task 7 host contracts
Task 8 integration route/lifecycle semantics
```

Task 9 hardens these contracts.

It does NOT redefine them.

---

# 5. Ownership Audit

Canonical:

```text
Task 9:
stress/hardening/proof
performance budgets if already canonical
browser integration robustness
security/determinism stress
longer-duration / repeated-operation verification

Task 10:
final audit / phase closure
```

Task 9 MUST NOT silently turn into:

```text
new product features
Template Studio
production export/render pipeline
browser support expansion beyond frozen policy
new media formats
new quality tiers
new playback modes
```

---

# 6. Hardening Categories Audit

Before coding, audit ALL of these categories:

```text
H1 — determinism
H2 — Task 4 resource lifecycle churn
H3 — Task 5 single-flight/generation stress
H4 — Task 6 scheduler/visibility stress
H5 — Task 7 cadence/reduced-motion/viewport stress
H6 — Task 8 React/DOM lifecycle stress
H7 — security/redaction/boundary stress
H8 — performance budgets / measurement methodology
H9 — browser automation / integration proof capability
H10 — long-running / repeated cleanup
H11 — public API / import / SSR hardening
H12 — regression and fixture determinism
```

Do not stop after discovering one blocker.

---

# 7. Performance Budget Preflight

Task 9 MUST NOT invent arbitrary budgets.

Search canonical docs for exact performance budgets for:

```text
controller construction
initial preview render
continuous RAF handling
quality cadence overhead
viewport update
setDocument update
resource preparation
memory growth
listener/resource leak bounds
```

If exact numeric budgets are already frozen:

```text
use them
```

If no numeric performance budget exists:

DO NOT invent one.

Instead determine whether canonical Task 9 performance scope is:

```text
A. regression / bounded-growth / algorithmic hardening only
or
B. requires new documentation decision before implementation
```

If this is ambiguous:

```text
record blocker
continue full audit
```

---

# 8. Measurement Method Audit

If performance tests are required, define canonical measurement source.

Do NOT use unstable wall-clock benchmarks in normal CI without explicit
tolerance/budget design.

Prefer deterministic assertions such as:

```text
bounded queue size
bounded listener count
bounded retained resources
bounded number of provider calls
bounded number of renders
no unbounded arrays/maps
O(1) pending intent
no duplicate observer/controller instances
quality cadence call-count bounds
```

If true timing benchmarks are canonical, verify:

```text
environment
warmup
sample count
threshold
variance handling
CI stability
```

before implementation.

---

# 9. Browser Automation Preflight

Verify whether current repo now has:

```text
Playwright
Vitest Browser
WebDriver
browser-mode test runner
```

Task 8 added no external dependency.

If no real-browser runner exists:

do NOT add one unless Task 9 canonical docs explicitly approve new external
dependency.

Determine whether Task 9 can complete using:

```text
deterministic integration harness
Next production build
existing browser abstractions
manual browser checklist
```

or whether real browser automation is mandatory.

If ambiguous:

```text
record blocker
continue full audit
```

---

# DETERMINISM HARDENING

# 10. Repeated Compile / Resolve / Render Determinism

For identical:

```text
TemplateV1
runtime inputs
timeMs
authorized resource state
quality/viewport state
```

verify stable observable results across repeated runs.

Do not require object identity where contracts only guarantee value equality.

---

# 11. Playback Determinism

With deterministic fake scheduler:

same:

```text
commands
timestamps
visibility events
Task 5 async completions
```

must produce the same:

```text
playback states
intended times
Task 5 command sequence
snapshot publications
```

No random ordering.

---

# 12. Quality Determinism

Same RAF timestamp sequence + same quality state:

```text
same eligible/skipped frame decisions
```

for Low/Medium/High.

No environment timing dependence.

---

# 13. Reduced-Motion Determinism

Same deterministic preference event sequence:

```text
same Task 6 pause calls
same playback state
same snapshot publications
```

No polling.

---

# 14. Viewport Determinism

Same:

```text
viewport input
lastRenderedFrame receipt
```

produces same presentation values.

No DOM-dependent hidden calculations in Task 7.

---

# 15. Task 8 Fixture Determinism

Static/Animated/Responsive fixtures:

```text
parse identically
compile identically
produce stable controller-visible metadata for same inputs
```

No network/random/current-time input.

---

# RESOURCE / CLEANUP HARDENING

# 16. Repeated Controller Create / Dispose

Stress repeated creation/disposal for:

```text
Task 5
Task 6
Task 7
Task 8 lifecycle harness
```

Verify:

```text
no duplicate disposal
no retained subscribers
no retained RAF
no retained visibility listener
no retained reduced-motion listener
no retained ResizeObserver
no post-dispose callback mutation
```

Use deterministic counters.

---

# 17. Task 4 Resource Churn

Stress:

```text
replace image
remove image
replace video
remove video
replace font
remove font
session dispose
active borrow during replacement
```

Preserve:

```text
borrow-safe retirement
transient settlement
object URL revoke-at-most-once
aggregate byte accounting
```

Do not add new media semantics.

---

# 18. Object URL Churn

Repeated Blob mapping replacement/removal must not:

```text
leak active object URLs
double revoke
expose URL value in diagnostic
```

Use fake resource environment.

No browser network.

---

# 19. Font Lifecycle Churn

Repeated approved/local font add/replace/remove:

```text
no stale borrow finalization
no silent fallback
no double removal
```

---

# TASK 5 HARDENING

# 20. Burst Render Intent Stress

Large deterministic burst:

```text
A active
B..N incoming
```

must maintain:

```text
active <= 1
pending <= 1 newest
```

No queue growth.

No old generation publication.

---

# 21. Burst setDocument Stress

Rapid document revisions:

```text
old compile success/failure
old resolve success/failure
old renderer success/failure
new revision
```

must never publish stale revision state.

---

# 22. Resize + Render Race Stress

Rapid logical dimension changes + render failures:

verify Task 5 lastRenderedFrame semantics remain canonical.

No stale frame metadata after backing clear.

---

# TASK 6 HARDENING

# 23. RAF Churn

Stress deterministic:

```text
play/pause
play/replay
seek repeatedly
visibility hide/show
document replacement
endpoint crossing
```

Verify:

```text
outstanding RAF <= 1
stale RAF ignored
anchor never reused after invalidation
no hidden catch-up
```

---

# 24. Visibility Churn

Rapid:

```text
visible/hidden
hidden/visible
```

with command interleaving:

```text
seek
pause
replay
setDocument
```

must preserve frozen state matrix.

---

# 25. Error Churn

Repeated Task 5 async errors during playback:

```text
playing → paused
no auto retry
no stale old error
```

---

# TASK 7 HARDENING

# 26. Cadence Churn

Rapid:

```text
auto
low
medium
high
auto
```

during playing.

Verify:

```text
no immediate render solely for quality
cadence reset rules exact
one underlying RAF max
static intents bypass
```

---

# 27. Auto Reselection Churn

Rapid hardwareConcurrency fake changes + explicit Auto reselection:

verify only explicit Auto selection re-reads.

No polling.

---

# 28. Reduced-Motion Churn

Rapid:

```text
no-preference → reduce → no-preference
```

during:

```text
visible playing
hidden playing
paused
ended
```

No duplicate pause.

No autoplay.

---

# 29. Viewport Churn

Large deterministic sequence of viewport updates:

```text
positive
same
zero
restore
fractional
rapid alternation
```

Verify:

```text
no render solely from viewport
no backing mutation
no unbounded history
```

---

# TASK 8 HARDENING

# 30. ResizeObserver Churn

Fake rapid observer notifications.

Verify:

```text
same-size dedupe
zero handling
stale callback suppression after cleanup
no feedback loop in lifecycle model
```

---

# 31. Strict-Mode-Equivalent Repetition

Repeat:

```text
mount A
cleanup A
mount B
cleanup B
...
```

many times.

Verify exact acquire/release counts.

No old callback affects new mount.

---

# 32. Fixture Switch Churn

Rapid deterministic fixture switching:

must use:

```text
setDocument
```

without host recreation unless frozen construction dependency changes.

No resource/cache duplication.

---

# 33. Route Guard Hardening

Verify:

```text
development → fixture available
production → notFound path
test/non-development policy exact
```

No browser controller construction in production route path.

---

# SECURITY HARDENING

# 34. No Arbitrary URL Regression

Search and tests must prove Task 8/9 did not introduce:

```text
fetch arbitrary template URL
image.src = caller URL
video.src = caller URL
data URL acceptance
filesystem path
blob-string mapping
```

All resources still enter through Task 4 authorized contracts.

---

# 35. Active Content Regression

No SVG/HTML active-content path added.

No:

```text
dangerouslySetInnerHTML
eval
Function
script injection
```

in preview integration.

---

# 36. Diagnostic Redaction Stress

Inject hostile/sensitive values into fake lower-layer errors.

Verify no Task 5–8 public observable diagnostic leaks:

```text
stack
cause
Blob/File
private URL
Canvas/context
MediaQueryList
Window/Document
authorization metadata
resource handle
```

---

# 37. Hostile Getter / Proxy Regression

Where current lower layers already defend hostile getters/proxies, ensure Task 8
wrappers do not unwrap/re-expose them unsafely.

Do not duplicate lower-layer validation.

---

# 38. Prototype Safety Regression

No new plain-object dictionaries vulnerable to prototype-key pollution in Task
8/9 additions.

If dictionaries are added in tests/helpers:

use repository-safe patterns.

---

# 39. Secret / Fixture Safety

No secrets in:

```text
fixtures
dev route
test snapshots
error output
```

---

# PERFORMANCE / BOUNDED-GROWTH HARDENING

# 40. Bounded Structures

Verify no unbounded growth in:

```text
Task 5 pending
Task 6 RAF bookkeeping
Task 7 cadence state
Task 7 subscribers
Task 8 lifecycle state
Task 8 viewport history
diagnostic history
fixture history
resource retirement structures after settlement
```

Every retained collection must have a canonical lifecycle/bound.

---

# 41. Provider Call Bounds

For deterministic fixture/sample sequences, assert provider/resource preparation
calls are not duplicated beyond frozen ordering/borrowing contracts.

Do not introduce cross-render dedup if lower layer does not guarantee it.

---

# 42. Resize Cost Bounds

Task 8 pure viewport resize must produce:

```text
zero compile
zero resolve
zero renderer
zero Canvas backing change
```

Stress this over many viewport updates.

---

# 43. Quality Sampling Bounds

For a fixed RAF stream:

assert Low/Medium issue no more than canonical interval permits.

High forwards every eligible RAF.

No hidden background frame forwarding.

---

# 44. No Timing Benchmark Unless Canonical

Do NOT add tests such as:

```text
expect(render < 16ms)
expect(controller creation < 5ms)
```

unless exact canonical docs already freeze those budgets.

Prefer operation-count/bounded-growth proofs.

---

# BROWSER INTEGRATION HARDENING

# 45. Same-Realm Regression

Task 8 same-realm adapters:

```text
container.ownerDocument === canvas.ownerDocument
window === ownerDocument.defaultView
```

remain enforced.

Cross-realm mismatch fails safely.

No cross-origin/iframe support expansion.

---

# 46. SSR / Import Regression

No module-import-time access to:

```text
window
document
navigator
ResizeObserver
matchMedia
```

in server route/core packages.

Production Next build remains required.

---

# 47. Production Route Regression

Production `/dev/live-preview` path:

```text
notFound
no controller construction
no fixture execution
```

Verify through static/server helper/build-compatible tests.

---

# 48. Cleanup Regression

Unmount/cleanup while lower-layer render is active:

Task 8 lifecycle must rely on Task 7/6/5 disposal.

No stale UI mutation.

No second cancellation system.

---

# 49. Browser Support Policy

Frozen support target remains:

```text
current stable + previous 2 majors:
Chrome
Edge
Firefox
Safari
```

Task 9 does not browser-sniff.

Runtime capability detection remains authoritative.

If real cross-browser automation is unavailable, do not claim it ran.

---

# REAL-BROWSER / MANUAL PROOF

# 50. Real Browser Automation Decision

Preflight must decide from canonical docs + installed tools:

```text
required for Task 9?
optional?
deferred to later infrastructure?
```

If Task 9 canonical scope REQUIRES real browser automation but no approved tool
exists and adding dependency is not pre-approved:

```text
block implementation
report all blockers
```

Do not silently substitute Node harness if canonical requirement says real
browser.

---

# 51. Manual Browser Checklist

If no browser automation is available but manual verification is allowed,
maintain a concise checklist:

```text
/dev/live-preview dev route
static fixture
animated play/pause/replay
seek endpoint
quality change
resize
zero-size recover
fixture switch
reduced motion OS/browser setting
production route inaccessible
```

Report manual items honestly as:

```text
executed
or
not executed
```

Do not claim browser verification unless actually performed.

---

# TEST STRATEGY

# 52. Existing Stack First

Use current repository test stack.

Expected:

```text
new external dependencies: none
```

If Task 9 cannot meet canonical hardening proof without new dependency:

```text
report blocker
```

Do not add one silently.

---

# 53. Deterministic Stress Sizes

Before coding, verify whether canonical docs define stress iteration counts.

If none exist:

do NOT invent huge arbitrary values.

Use small-but-meaningful deterministic counts sufficient to prove bounded
invariants, and document rationale.

Examples of acceptable invariant-oriented sizes only if no canonical count
exists:

```text
dozens/hundreds rather than millions
```

Avoid slow/flaky CI.

If exact count affects acceptance meaningfully and is ambiguous:

record blocker.

---

# 54. No Real Sleep

No test should rely on actual:

```text
setTimeout sleep
wall-clock waiting
browser frame waiting
```

unless using an approved real-browser test runner with deterministic control.

Use fake scheduler/environment.

---

# 55. Failure Injection

Use deterministic fake lower layers/environments to inject:

```text
compile failure
resolve failure
renderer failure
resource failure
capability failure
ResizeObserver failure
Task 7 creation failure
disposed state
```

Verify public behavior without raw errors.

---

# 56. Regression Matrix

At minimum retain green:

```text
Task 3 Canvas tests
Task 4 resource tests
Task 5 controller tests
Task 6 playback tests
Task 7 host tests
Task 8 integration tests
Scene Renderer tests
Scene Renderer visual oracle
Template Engine
Template Schema
```

---

# PRE-IMPLEMENTATION BLOCKER INVENTORY

# 57. Required Questions

Before implementation, explicitly answer:

```text
Q1. Are there canonical numeric performance budgets?
Q2. Is timing benchmarking required or are bounded-operation proofs sufficient?
Q3. Is real browser automation required?
Q4. Is a new external dependency allowed?
Q5. What stress iteration sizes are canonical?
Q6. Which hardening tests belong in browser-live-preview vs apps/web?
Q7. Is Task 9 allowed to modify production source to fix discovered defects, or
    only tests/docs?
Q8. What severity of discovered defect requires rollback vs targeted fix?
Q9. Are manual browser checks required for completion?
Q10. Does Task 9 add any new public API? Expected answer should be no unless
     canonical docs explicitly require it.
```

If any answer is implementation-significant and unresolved:

```text
collect blocker
continue complete audit
```

---

# 58. Production Fix Policy

Task 9 MAY modify existing production source ONLY to fix a demonstrated
hardening defect that violates an already-frozen Task 3–8 contract.

It MUST NOT change the contract.

For every production fix:

```text
add a regression test reproducing the defect
keep public API unchanged
document the violated frozen invariant
```

If fixing requires public-contract change:

```text
STOP
report blocker
do not patch around it
```

---

# 59. No New Public API

Expected:

```text
Task 9 adds no new public runtime API
```

Test helpers/fakes remain test-internal.

If hardening seems to require new public API:

```text
record blocker
```

---

# 60. Documentation Changes

After successful Task 9:

```text
PHASE_4_BROWSER_LIVE_PREVIEW.md
→ Task 9 Complete

CURRENT_STATE.md
→ next Task 10
```

If hardening fixes a documented invariant defect without semantic change:

clarify implementation notes only if needed.

Do NOT rewrite LIVE_PREVIEW semantics to fit bugs.

---

# 61. Second Full Pass

After first full audit:

```text
if any blockers:
  do not implement
  report ALL blockers

if zero blockers:
  perform second independent pass
```

Second pass must re-audit:

```text
determinism
resource churn
Task 5 stress
Task 6 stress
Task 7 stress
Task 8 stress
security
redaction
bounded growth
performance methodology
browser automation requirement
manual verification
dependencies
public API
Task 10 boundary
```

Only a second-pass PASS permits implementation.

---

# IMPLEMENTATION / TESTS

# 62. Determinism Test Group

Add focused tests for repeated identical inputs and event streams.

No randomness unless seeded and canonical.

Prefer explicit deterministic sequences.

---

# 63. Resource Churn Test Group

Task 4 replacements/removals/disposal/borrow safety.

Do not duplicate Task 4 unit tests blindly; add stress combinations that cross
existing lifecycle paths.

---

# 64. Controller Stress Test Group

Task 5 burst intents and revisions.

Assert bounded active/pending state through observable effects/counters, not
private-field access unless current test style explicitly permits private test
hooks.

---

# 65. Playback Stress Test Group

Task 6 repeated scheduler/visibility/interaction sequences with fake clock.

---

# 66. Host Policy Stress Test Group

Task 7 quality/reduced-motion/viewport rapid transitions.

---

# 67. Web Lifecycle Stress Test Group

Task 8 deterministic lifecycle harness:

```text
repeated mount/cleanup
observer churn
fixture churn
same-realm mismatch
construction failure
production route guard
```

---

# 68. Security Regression Test Group

Boundary/source tests for:

```text
no arbitrary URL
no active-content path
no raw diagnostic leakage
no eval/dangerouslySetInnerHTML
no browser globals at server import
```

---

# 69. Bounded-Operation Test Group

Assert operation counts rather than elapsed milliseconds where canonical.

---

# 70. Public Boundary Regression

Verify Task 9 did not add public exports.

---

# QUALITY / SECURITY GATES

# 71. Browser Live Preview

Run:

```text
lint
typecheck
test
build
```

---

# 72. Web Workspace

Run:

```text
lint
typecheck
test
build
```

---

# 73. Repository-Wide

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 74. Renderer Regression

Run:

```text
Scene Renderer tests
Scene Renderer read-only visual gate
```

---

# 75. Engine / Schema Regression

Run:

```text
Template Engine tests
Template Schema tests
```

---

# 76. Security / Boundary

Run:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

Any current repository-native security commands also run.

---

# 77. Dependency Rule

Expected:

```text
new external dependencies: none
```

Report manifest/lockfile changes exactly.

Task 9 should normally need neither.

---

# 78. Completion Gate

Task 9 is complete only if:

```text
[ ] first full audit completed
[ ] ALL blockers collected together
[ ] second full pass passed
[ ] no arbitrary performance budget invented
[ ] performance methodology canonical
[ ] browser automation requirement resolved
[ ] dependency policy resolved
[ ] stress counts deterministic/reasonable
[ ] production-fix policy followed
[ ] no public API added
[ ] determinism stress passes
[ ] Task4 resource churn passes
[ ] Task5 bounded single-flight stress passes
[ ] Task6 RAF/visibility churn passes
[ ] Task7 quality/reduced-motion/viewport churn passes
[ ] Task8 lifecycle/resize/fixture churn passes
[ ] object URL lifecycle remains bounded
[ ] listener/observer/RAF cleanup bounded
[ ] no stale callback after disposal
[ ] no arbitrary URL regression
[ ] no active-content regression
[ ] diagnostics remain redacted
[ ] no eval/Function/dangerouslySetInnerHTML regression
[ ] prototype-safety regression passes where relevant
[ ] viewport stress triggers zero render/backing changes
[ ] quality cadence bounds pass
[ ] production dev route remains inaccessible
[ ] SSR/import safety passes
[ ] same-realm checks remain enforced
[ ] no real sleep in deterministic tests
[ ] real-browser/manual claims honest
[ ] all package/web/repository regression gates pass
[ ] Scene Renderer visual gate passes
[ ] security/audit/boundary gates pass
[ ] Task 9 marked Complete
[ ] Task 10 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List source/test/docs files changed.

## Preflight Full Audit

List ALL blockers found in first pass.

If none:

```text
No implementation-significant Task 9 blocker found.
```

## Second Full Pass

Use exactly one:

**PASS — Task 9 hardening contract is implementation-ready.**

or:

**FAIL — Task 9 still has hardening blockers.**

## Performance Methodology

Report:

- numeric budgets found or absent,
- timing benchmark policy,
- bounded-operation strategy,
- stress iteration rationale.

## Browser Automation / Manual Verification

Report:

- installed browser tooling,
- whether real browser automation is required,
- whether any manual browser checklist was executed.

Do not overclaim.

## Determinism Hardening

## Resource Lifecycle Hardening

## Task 5 Stress

## Task 6 Stress

## Task 7 Stress

## Task 8 / React Integration Stress

## Security / Redaction Hardening

## Bounded-Growth / Performance Results

Report operation/count invariants and any canonical timing budgets if they exist.

## Production Fixes

For every production-source fix, report:

```text
violated frozen invariant
regression test
public API unchanged
```

If none:

```text
No production-source hardening fix was required.
```

## Public Package Boundary

Confirm no new public API.

## Tests

Report:

- Task 9 added test files/count
- Browser Live Preview
- Web workspace
- Scene Renderer
- Template Engine
- Template Schema
- repository total.

## Quality / Security Gates

## Dependencies

State:

```text
new external dependencies: none
```

and report manifest/lockfile status.

## Scope Check

Confirm Task 10 final audit, Template Studio and production render/export
pipeline were not implemented.

## Documentation

Confirm Task 9 status and CURRENT_STATE next task.

## Known Issues

For successful Task 9:

```text
None within Task 9 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 9 complete. Task 10 may begin.**

or:

**Phase 4 Task 9 incomplete. Do not begin Task 10.**

Do not begin Task 10 automatically.
