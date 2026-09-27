# Codex Task — Phase 4 / Task 10
## Final Audit & Phase Closure

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE
Phase 4 Task 4 — COMPLETE
Phase 4 Task 5 — COMPLETE
Phase 4 Task 6 — COMPLETE
Phase 4 Task 7 — COMPLETE
Phase 4 Task 8 — COMPLETE
Phase 4 Task 9 — COMPLETE

Current canonical checkpoint:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Next:
Task 10 — Final Audit & Phase Closure
```

Task 10 owns ONLY:

```text
independent final Phase 4 audit
cross-document consistency
public API / package-boundary verification
full regression verification
security / dependency / secret / boundary verification
browser-preview integration closure
historical amendment consistency
Phase 4 completion audit artifact
CURRENT_STATE / docs index / phase-plan closure
```

Task 10 MUST NOT add a new product feature.

Task 10 MUST NOT begin the next product phase automatically.

---

# 1. Purpose

This is NOT another implementation task.

This is the independent closure gate for the entire Browser Live Preview phase.

Do not assume Tasks 1–9 are correct merely because their individual reports
passed.

Re-audit the final repository state from source, tests, public declarations,
canonical docs and package boundaries.

A clean Task 10 result means:

```text
Phase 4 can be declared COMPLETE
```

A non-clean result means:

```text
Phase 4 remains OPEN
```

---

# 2. Expected Final Baseline Before Audit

Use the actual repository as source of truth.

Expected post-Task-9 baseline from the completion report:

```text
Browser Live Preview:
9 test files
226 tests

Web workspace:
5 test files
28 tests

Scene Renderer:
21 test files
344 tests

Scene Renderer visual gate:
21 / 21 assertions

Template Engine:
33 test files
422 tests

Template Schema:
22 test files
470 tests

Repository:
106 test files
1582 tests

Workspaces:
18
```

Task 9 production fix:

```text
apps/web/app/dev/live-preview/live-preview-integration.ts

hostile ownerDocument/defaultView access
→ sanitized host_controller_creation_failed
```

No public API change was intended.

Verify all of this independently.

---

# 3. Required Reading Order

Read exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `README.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/plans/CURRENT_STATE.md`
7. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
8. `docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`
9. `docs/architecture/LIVE_PREVIEW.md`
10. `docs/architecture/SCENE_ENGINE.md`
11. `docs/architecture/SCENE_RENDERER.md`
12. `docs/security/SECURITY.md`
13. `docs/plans/PHASE_2_COMPLETION_AUDIT.md`
14. `docs/plans/PHASE_3_COMPLETION_AUDIT.md`
15. every Phase 4 task file under:
    `docs/tasks/phase-4/`
16. all current `packages/browser-live-preview/src/`
17. all current `packages/browser-live-preview/test/`
18. all Task 8/9 web preview integration source/tests under `apps/web`
19. Browser Live Preview package manifest
20. web package manifest
21. root manifest / workspace config
22. relevant lockfile importer sections
23. public generated declarations / public-export tests
24. repository security / boundary / audit scripts

Do not read unrelated future-phase implementation areas unless required to prove
scope did not leak.

---

# 4. Audit Method — Mandatory

Task 10 MUST perform the ENTIRE audit before deciding pass/fail.

Do NOT stop at the first problem.

Collect ALL findings first.

Classify every finding:

```text
Blocker
High
Medium
Low
```

Definitions:

```text
Blocker:
Phase 4 cannot be safely considered complete.

High:
Major canonical/public-contract/security/determinism violation that must be
fixed before closure.

Medium:
Material inconsistency, missing required verification, or closure/documentation
defect that must be fixed before Phase 4 closure.

Low:
Non-semantic cleanup/documentation clarity issue that may be fixed in Task 10
only if it cannot alter frozen behavior.
```

Final closure requires:

```text
Blocker = 0
High = 0
Medium = 0
Low = 0
```

Do not close Phase 4 with known findings.

---

# 5. Task 10 Fix Policy

Task 10 is primarily an audit.

It MAY directly fix ONLY:

```text
non-semantic documentation typo
stale status/reference
broken internal doc link
incorrect completion marker
missing docs/index reference
completion-audit wording
```

Task 10 MUST NOT silently fix production behavior.

If audit finds any source/test/public-contract defect:

```text
do not patch production code in Task 10
record the finding
leave Phase 4 OPEN
create/recommend a dedicated remediation task
```

This keeps the final audit independent.

---

# 6. Phase Task Status Audit

Verify Phase 4 plan contains exactly the intended Task 1–10 sequence.

Expected:

```text
Task 1 — Canonical Browser Preview Contract Documentation
Task 2 — Independent Preview Documentation Review & Implementation Gate
Task 3 — Browser Preview Host Foundation & Canvas Adapters
Task 4 — Browser Resource Provider & Media Lifecycle
Task 5 — Compile / Resolve / Render Preview Controller
Task 6 — Visual Playback Scheduler & Interaction Lifecycle
Task 7 — Preview Quality, Capability & Viewport Behavior
Task 8 — Minimal Web Preview Integration & Functional Fixtures
Task 9 — Determinism, Security, Performance & Browser Integration Hardening
Task 10 — Final Audit & Phase Closure
```

Verify Tasks 1–9 are marked Complete.

Task 10 is marked Complete ONLY after every Task 10 gate passes.

---

# 7. Canonical Architecture Chain Audit

Verify the final repository still obeys:

```text
Template Schema
→ Template Engine
→ Scene Renderer
→ Browser Live Preview
→ Local/Test Image Output Validation
→ Template Studio
→ Production Render Infrastructure
```

Phase 4 MUST NOT have implemented later nodes.

---

# 8. Package Dependency Direction

Verify:

```text
template-schema
→ template-engine
→ scene-renderer
→ browser-live-preview
```

Browser Live Preview may depend on existing lower layers as frozen.

No reverse import.

No direct schema dependency from Browser Live Preview unless already explicitly
canonical.

Verify actual package manifests and imports.

---

# 9. Framework Boundary

Verify:

```text
packages/browser-live-preview
```

remains framework-independent.

It MUST NOT import:

```text
react
react-dom
next
```

Task 8 React/Next integration remains under:

```text
apps/web
```

---

# 10. Public API Inventory

Independently enumerate actual public exports of:

```text
@app-promo/browser-live-preview
```

Compare against frozen Task 3–7 public APIs.

Verify:

```text
no accidental cache internals
no RAF handles
no anchor timestamps
no pending queues
no AbortController internals
no MediaQueryList
no React bindings
no Task 8 app-local integration state
no fixture-only helpers
no Task 9 test helpers
```

Any accidental public export is at least High.

---

# 11. Task 3 Contract Audit

Verify final Task 3 invariants:

```text
caller-owned display Canvas
exact logical backing dimensions
no DPR
same-size setter no-op
finite nonpositive viewport helper → zero display
nonfinite viewport → controlled invalid input
synchronous detached Canvas surface factory
independent surfaces
stable release semantics
```

No Task 7/8 change may have weakened them.

---

# 12. Task 4 Resource Audit

Verify frozen Task 4 semantics remain:

```text
authorized typed resource registry
no arbitrary URL/path/data/blob-string source
image/video/font/device allowlists
resource byte/dimension/duration limits
512 MiB aggregate current-local-mapping limit
borrow-safe retirement
one render scope per renderer Promise
video snapshot semantics
object URL lazy creation
revoke at most once
sanitized resource diagnostics
no direct fetch/XHR/WebSocket/filesystem/storage
```

Task 9 stress fixes must not change the contract.

---

# 13. Task 5 Controller Audit

Verify:

```text
controller-local compile cache
getCompiledTemplateDurationMsV1
time-only compile reuse
setDocument preserve+clamp
one active + one newest pending
stale result suppression
freshness before Canvas resize
one Task 4 scope per renderer Promise
scope settlement exactly once
7-domain diagnostics
synchronous command-result contract
immutable referentially-stable snapshot
getSnapshot / subscribe
terminal idempotent disposal
```

No regression from later tasks.

---

# 14. Duration Accessor Amendment Audit

Verify public Engine API remains:

```ts
getCompiledTemplateDurationMsV1(
  compiled: CompiledTemplateV1
): number
```

Verify:

```text
CompiledTemplateV1 remains opaque
same internal duration source as resolve
exact endpoint valid
Scene Graph remains 1.1
Template Schema unchanged
```

---

# 15. Task 6 Playback Audit

Verify:

```text
playbackState = paused | playing | ended
visibilityState = visible | hidden
same-realm monotonic scheduler
command nowMonotonicMs
RAF timestamp sampling
visibility Event.timeStamp
1x anchor model
one RAF outstanding
no hidden catch-up
play/pause/replay/seek exact behavior
endpoint final frame
no automatic loop
render error → paused/no retry
document replacement policy
Task 6 owns exactly one private Task 5
Task 6 disposal exact
```

No Task 7 quality policy leaked into core playback semantics.

---

# 16. Task 7 Host Audit

Verify:

```text
BrowserLivePreviewHostControllerV1 family
Task 7 owns exactly one private Task 6
Auto | Low | Medium | High
effective low | medium | high
Auto:
  1..4 low
  5..7 medium
  8+ high
  invalid/missing/non-integer medium

Low:
  1000/15
Medium:
  1000/30
High:
  every eligible RAF

delta >= interval
scheduler-decoration seam
static render intents bypass cadence
matchMedia reduced motion
event-driven/no polling
change-to-reduce while playing → Task 6 pause
no-preference return → no autoplay
explicit play/replay/seek allowed under reduce
explicit caller-owned viewport
logical size from lastRenderedFrame receipt
contain helper reuse
no backing/DPR scaling
Task-7-owned reduced-motion capability only
```

No later task may have changed these.

---

# 17. Task 8 Web Integration Audit

Verify:

```text
route = /dev/live-preview
workspace = apps/web
App Router
development-only
non-development = server-side notFound()
no product navigation / sitemap / marketing exposure
client component owns browser integration
same realm from ownerDocument/defaultView
one host per mount
one subscription
one outer ResizeObserver
content-box viewport semantics
contentBoxSize primary
contentRect fallback
zero-size supported
same-size dedupe
Canvas CSS width/height only
no Canvas backing writes
no DPR
useSyncExternalStore bridge or frozen equivalent
deterministic initializing SSR snapshot
document updates use setDocument
static / animated / responsive deterministic fixtures
minimal controls only
```

Task 9 hardening fix must preserve this.

---

# 18. Task 9 Hardening Audit

Verify independent evidence for:

```text
determinism
Task 4 resource churn
Task 5 burst bounds
Task 6 RAF/visibility churn
Task 7 quality/reduced-motion/viewport churn
Task 8 lifecycle/resize/fixture churn
security/redaction
bounded growth
production route protection
same-realm safety
SSR/import safety
```

Verify no arbitrary wall-clock performance budget was added.

---

# 19. Task 9 Production Fix Audit

Inspect the actual hardening fix around:

```text
ownerDocument
defaultView
```

Verify:

```text
hostile getter/proxy/browser access errors
→ sanitized host_controller_creation_failed

no raw exception leakage
no public API change
same-realm invariant preserved
regression test exists
```

If the fix changes canonical behavior beyond sanitization:

record finding.

---

# 20. Scene Graph Freeze Audit

Verify:

```text
Scene Graph version = 1.1
```

No Phase 4 task altered Scene Graph shape/version beyond already-approved
Phase 2 amendment.

---

# 21. Scene Renderer Freeze Audit

Verify no Phase 4 task altered Scene Renderer public contracts.

Renderer still owns:

```text
prepare-then-commit
target preservation semantics
surface release semantics
resource provider contracts
visual oracle
```

Task 8/9 must not bypass renderer.

---

# 22. Visual Oracle Audit

Run:

```text
Scene Renderer read-only visual gate
```

Verify:

```text
21/21 expected assertions
```

or actual repository canonical count if updated legitimately.

No visual-update command should run during final audit.

Do NOT rewrite goldens.

---

# 23. Browser Preview Test Inventory

Enumerate Browser Live Preview test files.

Verify tests cover:

```text
Task 3 foundation
Task 4 resources
Task 5 controller
Task 6 playback
Task 7 host
public boundary
Task 9 hardening additions
```

No required phase behavior is supported only by a report with no test/document
evidence.

---

# 24. Web Test Inventory

Enumerate Task 8/9 web tests.

Verify coverage for:

```text
fixture determinism
lifecycle
Strict-Mode-equivalent cleanup
content-box measurement
ResizeObserver adapter
route guard
security/boundary
hardening same-realm failure
```

---

# 25. Determinism Audit

Run/review tests proving:

```text
same inputs/event streams
→ same observable state / command sequence
```

No uncontrolled:

```text
Date.now
Math.random
network
current locale dependence
current system date
```

in deterministic preview fixtures/tests.

---

# 26. Time / Clock Audit

Search Browser Live Preview production source for:

```text
Date.now
new Date
setInterval
setTimeout
Math.random
```

Task 6 playback MUST use only frozen scheduler abstractions.

If a listed API is present for an unrelated safe purpose:

document exact use.

No silent playback clock fallback.

---

# 27. Browser Global Import Safety

Search framework-independent packages for eager browser-global access:

```text
window
document
navigator
ResizeObserver
matchMedia
```

Imports must be safe in non-browser contexts.

Browser globals may be used only inside explicit browser adapter construction/use
paths.

---

# 28. SSR Safety Audit

Verify:

```text
apps/web production build passes
/dev/live-preview server route does not instantiate preview in production
browser-only component is client-bounded
server module evaluation does not require browser globals
```

---

# 29. Development Route Exposure Audit

Verify:

```text
development:
  /dev/live-preview usable

production:
  /dev/live-preview → notFound/404
```

Verify:

```text
no nav link
no sitemap entry
no public marketing link
```

---

# 30. Security Search Audit

Search production code for:

```text
eval(
new Function
dangerouslySetInnerHTML
XMLHttpRequest
WebSocket
fetch(
data:
javascript:
file:
```

Classify each occurrence.

No unsafe preview resource path may exist.

Do not treat unrelated legitimate repository usage as a Phase 4 failure without
context.

---

# 31. Arbitrary Resource URL Audit

Verify preview resources still cannot enter through:

```text
arbitrary URL
arbitrary file path
raw blob-string URL
data URL
active SVG/HTML
```

Task 8 fixtures must not bypass Task 4.

---

# 32. Diagnostic Redaction Audit

Test/review all public diagnostic boundaries.

No leak of:

```text
raw Error
stack
cause
Blob
File
private blob URL
Canvas
CanvasRenderingContext2D
Window
Document
MediaQueryList
authorization metadata
resource handle
```

Task 9 hostile ownerDocument/defaultView fix is part of this audit.

---

# 33. Secret Audit

Run repository secret scan.

Verify fixture/dev route additions did not include:

```text
tokens
API keys
passwords
private URLs
real credentials
```

---

# 34. Dependency Audit

Run dependency/security audit.

Expected:

```text
no known vulnerability
```

If audit tooling reports environment/network limitations:

report accurately.

Do not claim clean if command could not execute.

---

# 35. Dependency / Manifest Audit

Verify final Phase 4 dependency changes are only intended internal workspace
links.

Expected:

```text
new external dependencies introduced by Phase 4 Tasks 3–9 = none
```

Compare:

```text
packages/browser-live-preview/package.json
apps/web/package.json
pnpm-lock.yaml
```

against task reports/source.

Any unexpected external dependency is a finding.

---

# 36. Lockfile Audit

Verify every manifest dependency is synchronized in lockfile.

No stale importer.

No unexplained package.

---

# 37. Public Export Audit

Run package/public-export boundary tests.

Verify generated declarations.

No test-only/app-local symbol exported from Browser Live Preview core.

---

# 38. Import Boundary Audit

Run repository package/import boundary checks.

Verify web can consume Browser Live Preview but core does not import web/React.

---

# 39. Source Scope Audit

Search for accidental implementation of later phases:

```text
Template Studio
editor layer manipulation
timeline authoring
PNG/JPG/WebP export
MP4 export
Headless Chromium production rendering
FFmpeg
RenderJob
CreditReservation
production queue export
artifact storage
Store Validator
billing
auth
```

Documentation references are allowed.

Production implementation in Phase 4 is not.

---

# 40. UI Scope Audit

`/dev/live-preview` must remain a fixture/integration surface.

No:

```text
save project
template authoring
drag/drop layer editor
property inspector
timeline editor
billing
export UI
```

---

# 41. Resource Lifecycle Final Audit

Verify Task 9 stress proves:

```text
object URL create/revoke balance
borrow-safe retirement
video transient cleanup
font cleanup
session disposal
no post-dispose work
```

Review exact assertions, not only report text.

---

# 42. Controller Boundedness Audit

Verify Task 5:

```text
active <= 1
pending <= 1
```

Task 6:

```text
RAF <= 1
```

Task 7:

```text
cadence state O(1)
```

Task 8:

```text
one controller
one subscription
one observer per mount
```

No unbounded history.

---

# 43. Performance Method Final Audit

Verify Phase 4 did NOT invent unstable elapsed-time CI requirements.

Expected proof style:

```text
operation counts
bounded queues
bounded resources
exact cleanup counts
deterministic RAF eligibility
```

Any numeric wall-clock budget must have a canonical source.

---

# 44. Reduced Motion Final Audit

Verify no later integration accidentally:

```text
auto-pauses every explicit play while reduce is already active
changes Template Engine animations
autoplays when preference returns
polls matchMedia
```

Only transition-to-reduce while playing forces pause.

---

# 45. Viewport Final Audit

Verify:

```text
Task 7 viewport caller-owned
Task 8 container measured
content box
Task 7 contain math reused
viewport resize does not render
viewport resize does not backing-resize
no DPR
```

Task 8 does not duplicate contain formula.

---

# 46. Same-Realm Final Audit

Verify:

```text
container.ownerDocument === canvas.ownerDocument
window = canvas.ownerDocument.defaultView
```

and hostile property access is sanitized.

No cross-realm support expansion.

---

# 47. Strict Mode / Lifecycle Final Audit

Review Task 8 lifecycle-equivalence proof.

Verify:

```text
mount A
cleanup A
mount B
```

cannot allow A callbacks/resources to mutate B.

No old ResizeObserver callback.

No old controller callback.

---

# 48. Browser Automation Claim Audit

Task 9 report states interactive smoke was executed.

Audit evidence available in report/logs if repository stores it.

If no durable automated browser proof exists:

record manual/interactive verification accurately as supplemental only.

Do NOT convert it into an automated cross-browser claim.

No requirement to add new tooling in Task 10.

---

# 49. Manual Verification Honesty

Completion audit must distinguish:

```text
automated test
production build proof
interactive/manual smoke
not executed
```

No overclaim.

---

# 50. Cross-Document Terminology Audit

Search active docs for stale/conflicting terminology such as:

```text
visibility_suspended
Task 6 owns reduced motion
Task 7 borrowed Task 6
Task 8 optional ResizeObserver
Task 8 public product route
RAF-only event-time clock
unknown duration source
cleanup failure observable from settle()
```

Historical review sections may mention old findings if clearly marked historical
and superseded by amendments.

Active canonical instructions must be consistent.

---

# 51. Task Filename Audit

Verify canonical task files:

```text
PHASE_4_TASK_5_COMPILE_RESOLVE_RENDER_PREVIEW_CONTROLLER.md
PHASE_4_TASK_6_VISUAL_PLAYBACK_SCHEDULER_INTERACTION_LIFECYCLE.md
PHASE_4_TASK_7_PREVIEW_QUALITY_CAPABILITY_VIEWPORT.md
PHASE_4_TASK_8_MINIMAL_WEB_PREVIEW_INTEGRATION_FUNCTIONAL_FIXTURES.md
PHASE_4_TASK_9_DETERMINISM_SECURITY_PERFORMANCE_BROWSER_HARDENING.md
PHASE_4_TASK_10_FINAL_AUDIT_PHASE_CLOSURE.md
```

Also verify prior accidental REPORT LABELS such as:

```text
PHASE_0_TASK_6_VISUAL_PLAYBACK...
PHASE_0_TASK_8_MINIMAL_WEB_PREVIEW...
```

did NOT become real repository file/reference names.

Legitimate Phase 0 Task 6 files are not an error.

---

# 52. Task Amendment File Audit

List all Phase 4 remediation/freeze task files.

Verify they are:

```text
historically understandable
not conflicting active canonical sources
not accidentally marked as the next task
```

Do not delete them merely for cleanliness unless repository docs policy says
completed task artifacts remain.

---

# 53. LIVE_PREVIEW Canonical Audit

`LIVE_PREVIEW.md` must be sufficient to explain final Phase 4 architecture
without relying on temporary task prompts.

Verify it includes final canonical semantics for:

```text
ownership
render controller
duration metadata
command results
snapshot model
playback
visibility
monotonic clocks
quality
reduced motion
viewport
Task 8 web integration appendix
security/lifecycle constraints
```

If a final behavior exists ONLY in task files and not canonical architecture
where required:

Medium or higher finding.

---

# 54. Phase 4 Plan Audit

Verify Phase plan accurately reflects:

```text
Task 1–9 Complete
Task 10 current until audit passes
Task 8/9 scope
reduced-motion ownership
implementation ordering
```

No stale "next Task 6/7/8/9" text remains after final closure.

---

# 55. CURRENT_STATE Audit

Before closure, CURRENT_STATE should say Task 10 is the next/current action.

After clean closure, update it to:

```text
Phase 4 — COMPLETE
```

and identify ONLY the next already-approved phase according to the repository
roadmap.

Do NOT invent a new phase or feature.

If the next approved phase name is ambiguous in canonical plans:

state:

```text
next phase requires planning/confirmation
```

rather than guessing.

---

# 56. docs/index Audit

Verify all canonical Phase 4 architecture/plan/completion docs are indexed
according to repository convention.

After closure add:

```text
PHASE_4_COMPLETION_AUDIT.md
```

to the appropriate AVAILABLE/current section if repository convention requires.

No stale status.

---

# 57. Completion Audit Artifact

Create:

```text
docs/plans/PHASE_4_COMPLETION_AUDIT.md
```

ONLY if the final audit is clean.

It must be a closure artifact, not a marketing summary.

Include:

```text
scope
final architecture
tasks 1–10 status
public package boundary
test baseline
quality/security gates
dependency status
frozen contracts
explicit non-goals
known issues
final decision
```

---

# 58. Completion Audit Historical Amendments

Document, concisely, major integration amendments that occurred during Phase 4:

```text
Engine compiled-duration accessor
Task 5 controller-contract clarifications
Task 6 playback/clock contract freezes
Task 7 host contract freeze
Task 8 integration contract freeze
Task 9 hardening
```

Do not reproduce every task prompt.

Explain that these amendments resolved blockers without broadening V1 scope.

---

# 59. Completion Audit Known Issues

For a clean Phase 4 closure:

```text
Known Issues:
None within Phase 4 Browser Live Preview scope.
```

Do not hide:

```text
manual-only browser checks
deferred real cross-browser automation
future Task 9/other scope
```

Task 9 is already complete, so any intentionally deferred browser automation
must be described as a non-blocking future hardening/infrastructure item ONLY if
canonical docs treat it as non-blocking.

Do not call a required missing proof non-blocking.

---

# 60. Full Quality Gates

Run exact repository-supported commands for:

```text
format
lint
typecheck
test
build
```

Expected:

```text
18/18 workspaces typecheck
18/18 workspaces build
```

or actual final workspace count if legitimately changed.

---

# 61. Browser Live Preview Package Gates

Run package-level:

```text
lint
typecheck
test
build
```

Record exact:

```text
test files
test count
```

---

# 62. Web Workspace Gates

Run:

```text
lint
typecheck
test
Next production build
```

Record exact counts.

---

# 63. Scene Renderer Gates

Run:

```text
tests
read-only visual gate
```

Do NOT run/update visual goldens.

Record exact counts.

---

# 64. Template Engine / Schema Gates

Run full tests.

Record exact counts.

---

# 65. Security Gates

Run:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

Record actual result.

---

# 66. Git Diff Sanity

Run:

```text
git diff --check
```

If Git repository history/status is unavailable or unusual:

report accurately.

Do not fabricate commit history.

Git history itself is NOT a Phase 4 functional criterion unless repo policy says
so.

---

# 67. Generated Artifact / Build Output Audit

Ensure no unintended generated build artifacts are tracked/left as source
changes if repository policy excludes them.

Do not delete legitimate checked-in fixtures/goldens.

---

# 68. No Dependency Drift

Verify:

```text
new external dependencies during Task 10 = none
```

Task 10 should not modify manifest/lockfile.

Any change is a finding unless purely caused by an explicitly documented
repository normalization requirement, which must be reported.

---

# 69. No Production Source Changes

A CLEAN Task 10 should require:

```text
production source changes = none
test changes = none
```

except documentation/status/completion-audit updates AFTER audit passes.

If final audit discovers a code/test defect:

```text
do not fix it inside Task 10
leave Phase 4 open
```

---

# 70. Final Two-Pass Requirement

After the first complete audit and all quality gates:

perform a SECOND independent full pass over:

```text
canonical docs
public exports
task status
security
scope
test evidence
completion artifact draft
```

If any finding appears:

```text
FAIL
Phase 4 remains open
```

Only second-pass zero findings permits closure.

---

# 71. Closure Updates — Only After PASS

Only after:

```text
Blocker 0
High 0
Medium 0
Low 0
all required gates PASS
second pass PASS
```

perform:

```text
1. create PHASE_4_COMPLETION_AUDIT.md
2. mark Task 10 Complete
3. mark Phase 4 Complete
4. update CURRENT_STATE
5. update docs/index if required
6. keep next phase unstarted
```

---

# 72. Phase 4 Completion Audit Required Sections

`PHASE_4_COMPLETION_AUDIT.md` must include exactly these top-level sections:

```text
# Phase 4 Completion Audit

## Scope

## Canonical Architecture

## Task Status

## Final Public API Boundary

## Browser Integration Boundary

## Determinism / Security / Lifecycle

## Tests

## Quality / Security Gates

## Dependencies

## Frozen Contracts

## Explicit Non-Goals

## Historical Integration Amendments

## Known Issues

## Final Decision
```

---

# 73. Final Public API Boundary Section

List actual public Browser Live Preview exports by category, not necessarily
every type if excessive:

```text
Task 3 Canvas foundation
Task 4 resource session/environment
Task 5 render controller
Task 6 playback controller
Task 7 host controller
```

Explicitly confirm:

```text
React/Next Task 8 integration is NOT exported from core package
Task 9 added no public API
```

---

# 74. Explicit Non-Goals Section

Confirm Phase 4 did NOT implement:

```text
Template Studio/editor
project persistence
production image export
production video export
Headless Chromium production worker
FFmpeg pipeline
RenderJob/CreditReservation
production queue/worker export
artifact storage/persistence
Store Validator implementation
billing/auth
mobile application
new Scene Graph version
new Template Schema features
```

---

# 75. Final Decision Wording

If and ONLY if clean:

```text
Phase 4 Browser Live Preview is COMPLETE and CLOSED.
```

If not clean:

```text
Phase 4 Browser Live Preview remains OPEN.
Do not begin the next phase.
```

---

# Completion Gate

Task 10 closes Phase 4 only if:

```text
[ ] complete audit performed before fixes/status changes
[ ] all findings collected
[ ] Blocker = 0
[ ] High = 0
[ ] Medium = 0
[ ] Low = 0
[ ] Tasks 1–9 independently verified
[ ] Task 3 contract intact
[ ] Task 4 contract intact
[ ] Task 5 contract intact
[ ] duration accessor intact
[ ] Task 6 contract intact
[ ] Task 7 contract intact
[ ] Task 8 integration intact
[ ] Task 9 hardening evidence intact
[ ] Scene Graph remains 1.1
[ ] Scene Renderer contracts unchanged
[ ] package dependency direction valid
[ ] core package framework-independent
[ ] public exports exact
[ ] no accidental internals exported
[ ] dev route exact
[ ] production dev route blocked
[ ] same-realm enforcement exact
[ ] no Canvas DPR/backing regression
[ ] no reduced-motion regression
[ ] no arbitrary resource URL regression
[ ] diagnostics redacted
[ ] deterministic fixtures remain deterministic
[ ] boundedness evidence passes
[ ] no later-phase implementation
[ ] LIVE_PREVIEW canonical and self-sufficient
[ ] Phase 4 plan consistent
[ ] CURRENT_STATE consistent
[ ] docs/index consistent
[ ] canonical task filenames valid
[ ] remediation files non-conflicting
[ ] Browser Live Preview package gates pass
[ ] Web workspace gates pass
[ ] Scene Renderer tests pass
[ ] Scene Renderer read-only visual gate passes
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
[ ] public-export boundary passes
[ ] git diff --check passes
[ ] no Task 10 production source changes
[ ] no Task 10 test changes
[ ] no Task 10 dependency/lockfile changes
[ ] second independent pass finds zero issues
[ ] PHASE_4_COMPLETION_AUDIT.md created only after PASS
[ ] Task 10 marked Complete only after PASS
[ ] Phase 4 marked Complete only after PASS
[ ] next phase not started
```

---

# Completion Report

Report EXACTLY these sections:

## Findings

Report counts:

```text
Blocker:
High:
Medium:
Low:
```

Then list every finding, if any.

## First Full Audit

Summarize independently verified Task 1–9 state.

## Canonical Contract Audit

Report:

- architecture chain,
- dependency direction,
- Scene Graph version,
- Engine duration accessor,
- Renderer freeze,
- Task 3–9 frozen contracts.

## Public API / Package Boundary

Report actual core package boundary and framework separation.

## Web Integration Audit

Report:

- `/dev/live-preview`,
- development-only exposure,
- production 404/notFound,
- same-realm,
- ResizeObserver/content-box,
- SSR/import safety,
- Task 9 hostile-ownerDocument/defaultView hardening.

## Determinism / Security / Boundedness

Report evidence.

## Scope Audit

Confirm no later-phase/product scope leaked in.

## Documentation Consistency

Report LIVE_PREVIEW, Phase 4 plan, review amendments, task filenames,
CURRENT_STATE and docs/index.

## Tests

Report exact:

- Browser Live Preview files/tests
- Web files/tests
- Scene Renderer files/tests
- visual assertions
- Template Engine files/tests
- Template Schema files/tests
- repository files/tests.

## Quality / Security Gates

Report format, lint, typecheck, build, tests, visual, secrets, dependency audit,
package/import boundary, public-export boundary and git diff check.

## Dependencies

State:

```text
new external dependencies in Task 10: none
```

Report final manifest/lockfile status.

## Task 10 Changes

For a clean closure, expected:

```text
production source changes: none
test changes: none
documentation/status changes only
```

List exact docs changed/created.

## Phase 4 Completion Audit

Confirm whether:

```text
docs/plans/PHASE_4_COMPLETION_AUDIT.md
```

was created.

## Second Full Pass

Use exactly one:

**PASS — zero unresolved Phase 4 findings remain.**

or:

**FAIL — Phase 4 still has unresolved findings.**

## Known Issues

For clean closure:

```text
None within Phase 4 Browser Live Preview scope.
```

## Final Decision

Use exactly one:

**Phase 4 Browser Live Preview is COMPLETE and CLOSED. Do not start the next phase automatically.**

or:

**Phase 4 Browser Live Preview remains OPEN. Do not begin the next phase.**

Do not begin the next phase automatically.
