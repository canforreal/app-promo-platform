# Codex Task — Phase 4 / Task 8
## Minimal Web Preview Integration & Functional Fixtures

Phase 4 Task 1 — COMPLETE
Phase 4 Task 2 — COMPLETE
Phase 4 Task 3 — COMPLETE
Phase 4 Task 4 — COMPLETE
Phase 4 Task 5 — COMPLETE
Phase 4 Task 6 — COMPLETE
Phase 4 Task 7 — COMPLETE

Current canonical checkpoint:

```text
Phase 4 — Browser Live Preview
Status: IN PROGRESS

Next:
Task 8 — Minimal Web Preview Integration & Functional Fixtures
```

Task 8 owns ONLY:

```text
minimal Next.js / React web integration
DOM Canvas attachment
DOM viewport/container measurement
ResizeObserver integration if canonical
same-realm browser environment wiring
Task 7 host-controller lifecycle in React
minimal playback/quality controls needed for functional verification
deterministic functional preview fixtures
browser integration tests for Task 3–7 composition
```

Do NOT begin Task 9.

Task 9 remains:

```text
Determinism, Security, Performance & Browser Integration Hardening
```

Task 10 remains final audit / phase closure.

---

# 1. Verified Baseline

Expected pre-Task-8 baseline:

```text
Browser Live Preview:
9 test files
219 tests

Scene Renderer:
21 test files
344 tests

Scene Renderer visual gate:
21 assertions

Template Engine:
33 test files
422 tests

Template Schema:
22 test files
470 tests

Repository:
102 test files
1550 tests

Workspaces:
18
```

Use the actual repository as source of truth.

Task 7 completed:

```text
BrowserLivePreviewHostControllerV1
one private owned Task 6 controller
Auto / Low / Medium / High quality
RAF cadence decorator
reduced-motion MediaQueryList policy
explicit caller-owned viewport
presentation contain sizing
Task-7-owned capability policy
immutable/referentially-stable host snapshot
host subscription/disposal
```

Do not reimplement Task 7.

---

# 2. Required Reading Order

Read exactly in this order:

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
11. all current `packages/browser-live-preview/src/`
12. all current `packages/browser-live-preview/test/`
13. Browser Live Preview public declarations/exports
14. exact Task 7 host-controller public API
15. existing web app/package structure under `apps/`
16. exact installed Next.js and React versions from manifests/lockfile
17. existing app-router/pages-router conventions
18. existing test stack for web/browser integration
19. Phase 4 Task 8 section in the plan

Do NOT assume:

```text
Next App Router
Pages Router
React version
Strict Mode setting
testing-library
Playwright
Vitest browser mode
jsdom
happy-dom
ResizeObserver availability
```

Verify actual repository state first.

---

# 3. FINAL TASK-8 PRE-IMPLEMENTATION AUDIT

IMPORTANT:

```text
Do NOT stop at the first blocker.
```

Before writing production code:

1. audit the ENTIRE Task 8 integration surface,
2. collect ALL implementation-significant blockers,
3. perform a second independent pass.

Only then:

```text
zero blockers on both passes
→ implementation may begin

one or more blockers
→ do not implement
→ report ALL blockers together
```

No partial workaround.

---

# 4. Frozen Lower-Layer Contracts

Do NOT change:

```text
Template Schema
Template Engine
Scene Graph 1.1
Scene Renderer
Task 3 Canvas foundation
Task 4 resource session
Task 5 render controller
Task 6 playback controller
Task 7 host controller
Task 7 quality policy
Task 7 reduced-motion policy
Task 7 explicit viewport contract
Task 7 presentation semantics
```

Task 8 is an adapter/integration layer.

No lower-layer semantic fixes hidden inside React components.

---

# 5. Ownership Audit

Canonical ownership:

```text
Task 7:
framework-independent host controller
quality
reduced motion
viewport input
presentation math
capability policy

Task 8:
React/Next lifecycle
DOM Canvas ref
DOM viewport measurement
ResizeObserver / DOM measurement adapter
browser-realm environment construction
minimal integration UI
functional fixtures

Task 9:
hardening
performance budgets
browser integration robustness
security stress
determinism stress

Task 10:
final audit / phase closure
```

No Task 9 hardening scope may leak into Task 8 unless required to make the
minimal integration functional.

---

# 6. Exact Web Integration Location

Use exactly:

```text
workspace: apps/web
router: App Router
route: /dev/live-preview
route module: apps/web/app/dev/live-preview/page.tsx
policy: internal development-only functional verification
```

Do NOT invent a second web app.

The server route renders the client fixture only when:

```text
process.env.NODE_ENV === "development"
```

Every other runtime uses Next `notFound()` before controller, browser adapter,
or fixture creation. Do NOT use `/`, add product navigation, sitemap/SEO links,
or create a public/authenticated product feature page.

---

# 7. React / Next Boundary

Task 8 must use the repository's actual framework conventions.

Verify:

```text
App Router vs Pages Router
server vs client component boundaries
current React version
Strict Mode behavior
existing CSS/layout conventions
test environment
```

The preview runtime MUST execute only in a browser/client context.

No access to:

```text
window
document
ResizeObserver
HTMLCanvasElement
matchMedia
navigator
```

during server rendering or module import.

---

# 8. Client Component Rule

The component that owns:

```text
Canvas ref
DOM container ref
ResizeObserver
Task 7 controller
browser environment
```

must be a client-only React component according to the repository's exact Next
model.

Do NOT make architecture/docs/source dependent on Next-specific APIs inside
`@app-promo/browser-live-preview`.

Framework-specific integration stays in the web app.

---

# 9. Controller Ownership in React

Exactly ONE Task 7 host controller per mounted preview instance.

The React integration owns it.

Lifecycle:

```text
mount with usable DOM refs
→ construct browser adapters
→ create exactly one Task 7 host controller
→ subscribe exactly once
→ apply initial viewport
→ use controller until inputs that require instance replacement actually change
→ cleanup subscription/environment observer
→ dispose controller exactly once
```

Do NOT create a controller during render.

Do NOT create one on every React render.

---

# 10. Strict Mode Audit

Development React Strict Mode may:

```text
mount
run effects
cleanup
mount again
```

Task 8 MUST remain correct.

Required:

```text
no leaked Task 7 controller
no leaked ResizeObserver
no duplicate MediaQueryList listener beyond each live controller
no duplicate visibility listener beyond each live Task 6
no duplicate RAF after cleanup
no reuse of disposed controller on remount
```

Do not attempt to defeat Strict Mode globally.

---

# 11. Construction Failure

Task 7 factory may synchronously return:

```text
ok:false
diagnostic
```

React integration must handle this without:

```text
throwing during render
leaking controller/listeners
mutating lower-layer state
```

The minimal preview surface should expose a sanitized development/integration
error state sufficient for verification.

Do not invent product-level error UX.

---

# 12. Canvas Ownership

Task 8 supplies one actual DOM:

```text
HTMLCanvasElement
```

as the final display target expected by lower layers.

Task 8 does NOT:

```text
draw directly with CanvasRenderingContext2D
resize Canvas backing for viewport layout
apply DPR multiplication
duplicate Task 3 target logic
```

Backing dimensions remain lower-layer-owned.

---

# 13. DOM Container Ownership

Task 8 owns the preview viewport container DOM element.

The container provides display viewport size.

Task 7 remains caller-input based and does NOT gain ResizeObserver.

---

# 14. ResizeObserver Ownership

The `/dev/live-preview` Task 8 integration requires exactly ONE
`ResizeObserver` per mounted outer preview container. Observe that outer
container with `box: "content-box"`; never observe the Canvas.

Callback obtains a finite CSS-pixel viewport size and calls:

```text
Task7.setViewportSize(...)
```

Task 7 remains presentation-only.

If `ResizeObserver` is missing, construction throws, or `observe()` throws:

```text
clean partial resources
publish sanitized resize_observer_unavailable integration state
do not retry automatically
```

Do not add `window.resize`, polling, timer, or mutation-observer fallback.

---

# 15. Viewport Measurement Source

The one canonical viewport is:

```text
outer viewport container content box
→ width/height in CSS pixels
→ Task 7 viewport input
```

For observer callbacks use:

```text
entry.contentBoxSize array → first fragment inlineSize/blockSize
entry.contentBoxSize legacy object → its inlineSize/blockSize
→ entry.contentRect width/height only when contentBoxSize is unavailable
```

Freeze the fixture container to `writing-mode: horizontal-tb`, so inline size
is width and block size is height. Never use border/device-pixel box or Canvas
dimensions. Suppress an update equal to the last forwarded tuple.

---

# 16. Initial Viewport

Task 7 construction requires initial viewport.

Before controller creation call one tested helper with this exact semantic:

```text
getBoundingClientRect border-box width/height
- computed border left/right/top/bottom
- computed padding left/right/top/bottom
= content-box width/height in fractional CSS pixels
```

Reject thrown/non-finite measurement and publish the sanitized
`viewport_measurement_failed` integration state. Clamp only a finite subtraction
result to zero to absorb floating-point/layout noise. Do not use
`clientWidth/clientHeight`; they are rounded and include padding.

Initial measurement and later observer updates therefore have exactly the same
content-box semantics.

---

# 17. Finite / Nonpositive DOM Size

Task 7 already owns:

```text
finite nonpositive
→ zero display
→ valid

nonfinite
→ controller_input
```

Task 8 should only pass measured numeric values.

Do not normalize a legitimate zero viewport into arbitrary 1px.

Do not clamp negative values unless the chosen DOM measurement API guarantees
nonnegative values.

---

# 18. Presentation Application

Task 7 snapshot provides presentation values.

Task 8 applies them to DOM/CSS.

Canonical visual requirements:

```text
centered
contain
no crop
no stretch
letterbox/pillarbox allowed
```

Do NOT recompute contain math in React.

Use:

```text
snapshot.presentation.displayWidth
snapshot.presentation.displayHeight
```

and/or canonical scale field directly.

---

# 19. CSS vs Canvas Attributes

Task 8 may set CSS presentation size:

```text
style width/height
or equivalent classes/variables
```

Task 8 MUST NOT set Canvas DOM attributes:

```text
canvas.width
canvas.height
```

for viewport scaling.

Those are backing-store dimensions owned below Task 8.

---

# 20. Host Snapshot Subscription

React integration observes Task 7 via:

```text
getSnapshot()
subscribe()
```

Use React 19 `useSyncExternalStore` through one stable app-local bridge with:

```text
getSnapshot()
getServerSnapshot()
subscribe()
attachHost(controller)
detachHost()
```

The bridge's server and initial client snapshot is the same immutable
`initializing` integration state. `attachHost` connects the real Task 7
`getSnapshot`/`subscribe` source after mount; `detachHost` disconnects it before
host disposal. Hooks are never conditional.

Do NOT manually create a polling loop.

Do NOT mirror Task 7 snapshot fields into independent React state.

---

# 21. Server Snapshot

Task 8 MUST avoid hydration mismatch. Server render and the first client render
both consume the bridge's immutable `initializing` snapshot. Host construction,
attachment, and dynamic preview publication occur only after client mount and
usable refs.

Do NOT invent server-side browser capability values.

---

# 22. Controller Re-Creation Audit

Ordinary template/runtime/fixture document changes require exactly:

```text
Task7.setDocument(...)
```

and preserve lower-layer time semantics. Quality updates call `setQuality` and
viewport updates call `setViewportSize`.

Controller recreation is allowed only when a construction dependency that
cannot change in place changes:

```text
display Canvas target identity
browser environment identity
resource session construction ownership if frozen that way
```

Do not recreate controller for ordinary document edits.

---

# 23. Resource Mappings / Fixtures

Functional fixtures must use the actual Task 4 authorized resource registry
contracts.

No:

```text
arbitrary remote URL
data URL
filesystem path
SVG active content
```

Fixture resources must be deterministic, local/trusted and compatible with the
current browser resource session.

---

# 24. Functional Fixtures Goal

Create the minimum fixture set needed to prove the full chain:

```text
Template Schema
→ Template Engine
→ Scene Renderer
→ Task 3 Canvas
→ Task 4 browser resources
→ Task 5 render controller
→ Task 6 playback
→ Task 7 host policy
→ Task 8 React/DOM integration
```

Do NOT turn fixtures into Template Studio.

---

# 25. Fixture Coverage

Before implementation, define the exact fixture list.

At minimum cover:

```text
A. static visual fixture
B. animated fixture
C. responsive/aspect fixture
D. media/resource fixture if deterministic browser test support exists
E. device fixture if deterministic support exists
```

Do not add fixture types merely to increase count.

Use existing canonical TemplateV1 fixtures where possible.

---

# 26. Functional Controls

Minimal integration controls may include only what is needed to verify:

```text
play
pause
replay
seek
quality selection
document/fixture switching if needed
```

No editor controls.

No timeline editor.

No property inspector.

No drag/drop.

No template authoring UI.

---

# 27. Reduced Motion UI

Task 8 does NOT create a fake reduced-motion toggle as product behavior unless
it is explicitly a test harness control isolated to fixtures.

Real runtime preference remains browser-driven through Task 7.

Do not override user preference in production integration.

---

# 28. Quality UI

A minimal fixture/integration selector may call:

```text
setQuality(auto|low|medium|high)
```

It must not contain its own hardwareConcurrency logic.

Display effective quality only from Task 7 snapshot if needed for verification.

---

# 29. Seek Input

Minimal seek test UI must obey Task 6/7 command-result behavior.

Do not clamp invalid values in React in a way that hides controller validation
unless the UI input itself restricts valid range intentionally.

For functional verification, include exact endpoint capability.

---

# 30. Error Display

Fixture/integration error display may show only sanitized canonical:

```text
domain
code
path
message
```

Never raw:

```text
stack
DOMException
Blob/File
private URL
Canvas/context object
authorization metadata
```

---

# 31. Same-Realm Browser Environment

All default browser adapters used for one preview instance must come from the
same mounted page/window realm.

Do NOT mix:

```text
globalThis from one realm
canvas.ownerDocument.defaultView from another realm
```

without explicit canonical translation.

Required integration:

derive Window/Document from the mounted Canvas/container ownerDocument where
possible so all browser timing, visibility, matchMedia and DOM objects belong to
the same realm.

Precisely derive `document = canvas.ownerDocument` and
`window = document.defaultView`; require the outer container to have the same
owner document. Null `defaultView` or a realm mismatch is a sanitized Task 8
integration failure with no partial controller tree.

If current lower-layer browser adapters take global Window/Document differently,
audit compatibility before coding.

---

# 32. iframe / Cross-Realm

Task 8 does NOT need to support cross-origin iframe preview hosts unless already
canonical.

But same-realm assumptions must be explicit and tests must not accidentally mix
realms.

No cross-realm hardening in Task 8.

Task 9 may harden later.

---

# 33. Browser Adapter Construction

Reuse the existing document Canvas and browser resource factories. Tasks 6–7
expose scheduler and host-environment interfaces but no competing default DOM
factory; Task 8 therefore constructs only the minimal app-local scheduler,
visibility, hardware-concurrency, and reduced-motion bindings from the mounted
Canvas realm.

Do not duplicate:

```text
document Canvas environment
resource environment
playback scheduler environment
host reduced-motion environment
```

Do not add a React/Next export to `@app-promo/browser-live-preview` or redefine
Task 3–7 policy.

Do not create competing adapters.

---

# 34. Capability Failure Surface

If browser integration cannot establish required lower-layer capability:

```text
show sanitized integration error
do not retry loop automatically
do not create partial controller tree
```

Map failures exactly:

```text
ResizeObserver missing/constructor/observe failure
→ resize_observer_unavailable

initial or callback measurement throw/non-finite
→ viewport_measurement_failed

same-realm failure or thrown/unclassifiable host construction failure
→ host_controller_creation_failed

Task 7 ok:false creation result
→ display only its canonical domain/code/path/message
```

Task 9 will own hardening/recovery stress.

---

# 35. Resize Loop Prevention

Task 8 DOM styling + ResizeObserver must not create a self-amplifying resize
loop.

Audit:

```text
container size drives Task 7 viewport
Task 7 display size drives Canvas CSS size
Canvas CSS size must not redefine the observed container's layout in a feedback
loop unless stable by construction
```

Preferred structure:

```text
outer viewport container has independently defined size
inner centered Canvas receives presentation size
```

Do not observe the Canvas if the Canvas's own Task 7-controlled CSS size would
feed back into its observation.

Observe the outer viewport container.

---

# 36. Zero-Size Container

When container is temporarily:

```text
0 × N
N × 0
0 × 0
```

Task 8 forwards zero viewport.

Task 7 displays zero-size presentation.

Do not dispose/recreate controller.

When size becomes positive again:

```text
setViewportSize
→ presentation returns
```

No render required solely because of viewport recovery.

---

# 37. Hidden DOM vs Page Visibility

CSS-hidden/zero-size container is NOT the same as Page Visibility hidden state.

Task 8 must not synthesize Task 6 visibility events from:

```text
display:none
zero ResizeObserver dimensions
offscreen layout
```

Task 6 visibility remains Page Visibility API only.

---

# 38. React Render Purity

React render phase must not:

```text
construct controllers
subscribe
dispose
mutate Canvas
set viewport
register observers
```

Use lifecycle/effect APIs according to actual React version.

---

# 39. Effect Cleanup

Cleanup must be complete even if:

```text
controller construction succeeded but subscription setup later fails
ResizeObserver creation fails
component unmounts during pending render
Strict Mode immediately cleans up
```

Do not leak lower-layer controllers.

---

# 40. Async Race Audit

Even though lower-layer controllers handle async render races, React lifecycle
may unmount/recreate around them.

After component cleanup:

```text
no stale callback may call setState / publish into the new mounted instance
```

Use instance-local cleanup state or external-store unsubscribe semantics.

Do not add a second render-generation system.

---

# 41. Document Prop Update

For a mounted live controller:

```text
new TemplateV1/runtime input
→ Task7.setDocument(...)
```

Do not dispose/recreate solely for ordinary document updates.

Preserve Task 5/6 canonical current-time behavior.

---

# 42. Resource Replacement

If Task 4 mappings/resource session updates are exposed to the integration,
follow the existing authorized registry API.

Do not create a second React-side resource cache.

Fixture resource replacement must use existing session/controller ownership
model.

If resource update entry point through Task 7 is not public/canonical:

do not invent it in Task 8; restrict fixture to construction-time resources.

---

# 43. Functional Test Strategy Audit

The canonical Task 8 automated proof uses the installed Node/Vitest and Next
toolchain only. Add no browser/DOM test dependency. The required three layers
are:

```text
Layer A: deterministic app-local content-box, observer and lifecycle harness tests
Layer B: focused source/import boundary tests for the actual React client integration
Layer C: apps/web lint + typecheck + Next production build
```

Layer A uses plain-object fakes and proves mount A → cleanup A → mount B,
one-host/one-observer ownership, stale callback rejection, cleanup, delegation,
zero/equal resize behavior, and failure unwinding. Layer B prohibits direct
Template Engine, Scene Renderer, Task 5/6, contain, Canvas backing, DPR,
timer-playback, and arbitrary-fetch ownership. Layer C is the SSR/import and
route integration proof. Do not claim a real-browser Strict Mode run; Task 9
owns later browser automation if separately approved.

---

# 44. Test Doubles

Where true browser APIs are unavailable in unit tests, use deterministic local
fakes that satisfy frozen interfaces.

Do NOT fake lower-layer logic itself.

Examples:

```text
fake ResizeObserver wrapper
fake host environment
existing fake playback scheduler
existing fake resource environment
```

---

# 45. No Pixel Golden Change

Task 8 does NOT replace Scene Renderer command-trace visual oracle.

No new browser pixel oracle unless canonical plan explicitly assigns it here.

Task 9/10 may add browser integration regression/hardening later.

---

# 46. Functional Fixture Determinism

Fixtures must not rely on:

```text
network
current date/time
randomness
remote CDN
system-installed arbitrary font
user-specific files
```

Use repository-owned deterministic assets/data.

---

# 47. Accessibility / Semantics

Minimal controls should use ordinary semantic HTML controls where present:

```text
button
select
range input
```

Do not begin a full accessibility/product polish phase.

No custom design system work unless required by existing app conventions.

---

# 48. Styling Scope

Minimal styling only:

```text
preview viewport
centered Canvas
simple control row
diagnostic/fixture labels if needed
```

Do not create final Template Studio UI.

---

# 49. Public Route Exposure

The only Task 8 route is `/dev/live-preview`. It is development-only and
non-product. Non-development execution calls server-side `notFound()` before
the fixture component can instantiate browser state.

Do not add it to navigation, sitemap, SEO/public marketing behavior, an
authenticated editor, or product entitlement flows.

---

# 50. Security Boundary

Task 8 must not add:

```text
eval
Function constructor
HTML/SVG injection
arbitrary URL fetch
filesystem browser access
dangerouslySetInnerHTML for template content
```

All media stays through Task 4 authorized resources.

---

# 51. No Production Render Pipeline

Task 8 does NOT implement:

```text
PNG/JPG/WebP export
MP4 export
Headless Chromium production rendering
FFmpeg
queue
worker
RenderJob
CreditReservation
storage artifact persistence
Store Validator
```

---

# 52. FULL PRE-IMPLEMENTATION MATRIX

Before coding, audit all of these categories completely.

## React lifecycle

```text
first mount
Strict Mode cleanup/remount
normal unmount
construction failure
DOM ref unavailable
controller disposed during cleanup
document prop change
fixture change
```

## DOM viewport

```text
positive initial
zero initial
resize positive→positive
positive→zero
zero→positive
rapid multiple observer notifications
same-size notification
```

## Task 7 observation

```text
initial snapshot
playback publication
quality publication
reduced-motion publication
presentation publication
terminal disposal
```

## Controller commands

```text
play
pause
replay
seek
quality
setDocument
setViewportSize
```

## Errors

```text
factory controller_input
factory capability
Task 6/Task 5 async diagnostic
disposed command rejection
observer failure if applicable
```

## Fixtures

```text
static
animated
responsive
authorized resource path
```

Every reachable cell must have one deterministic integration behavior.

---

# 53. SECOND FULL PASS BEFORE CODING

After the first complete audit:

```text
if blockers exist:
    do not implement
    report ALL blockers together

if zero blockers:
    perform a second independent pass
```

Second pass must re-check:

```text
route/location
Next/React actual versions
client/server boundary
controller ownership
Strict Mode
Canvas target
same realm
initial viewport
ResizeObserver box semantics
resize feedback loop
useSyncExternalStore / observation
document updates
fixture assets
test framework
external dependencies
Task 9 boundary
```

Only if second pass also finds zero blockers may implementation begin.

---

# 54. Implementation Placement

Use the existing web workspace.

Do not create another app.

Keep framework-specific code outside core browser-live-preview package unless a
minimal missing browser adapter is explicitly canonical for that package.

---

# 55. Suggested Component Boundary

Only if consistent with existing app conventions, prefer one small component
conceptually equivalent to:

```text
BrowserLivePreviewFixture
or
BrowserLivePreviewSurface
```

Do not expose this naming requirement if the repo already has a canonical name.

No component hierarchy explosion.

---

# 56. Controller Hook

A tiny app-local hook may be used if it improves lifecycle correctness.

It must:

```text
own one controller per mounted preview instance
subscribe safely
dispose safely
avoid render-phase side effects
```

Do not publish it as a new general framework library unless canonical.

---

# 57. ResizeObserver Adapter

Keep DOM measurement code isolated.

One outer-container observer.

No direct Canvas backing writes.

Forward finite CSS pixel size to Task 7.

---

# 58. Functional Route / Surface

The integration surface must prove:

```text
frame appears
viewport contain works
play works
pause works
replay works
seek works
quality selection works
fixture/document switching works if included
reduced motion is observable through snapshot/runtime behavior
```

Do not require visual polish.

---

# 59. Functional Fixture Assertions

Tests should verify observable contracts, not implementation internals.

Examples:

```text
controller created once per mount instance
Strict Mode cleanup leaves no live old instance
viewport update calls Task 7 only
Canvas backing not set by React integration
playback commands delegated
quality delegated
document update uses setDocument
snapshot changes update UI/presentation
zero viewport does not recreate
cleanup disposes exactly once
```

---

# 60. Same-Realm Assertion

Where testable, assert adapters derive timing/visibility/reduced-motion context
from the same Window/Document associated with mounted preview DOM.

No cross-realm object mix.

---

# 61. Resize Feedback Test

Simulate:

```text
container resize
→ Task7 presentation changes
→ Canvas CSS changes
```

and ensure the chosen observed outer container does not enter an unbounded
ResizeObserver callback loop.

---

# 62. SSR / Import Safety Test

Prove all of the following:

```text
server route has no browser-global access
server and initial client output use the same deterministic initializing shell
Next production build passes while non-development route resolves notFound()
```

Client-only integration may use browser globals only after refs exist. Focused
boundary tests supplement the required web typecheck/build proof.

---

# 63. Strict Mode Test

Use the required deterministic lifecycle-equivalence harness:

```text
mount A → host/observer A
cleanup A → observer disconnected, bridge detached, host disposed once
mount B → distinct host/observer B
stale A callbacks cannot affect B
```

Together with the actual thin React binding boundary and Next build, this is
the complete Task 8 Strict Mode proof. Do not add a framework or claim a real
browser DOM mount; stronger execution belongs to Task 9.

---

# 64. Functional Asset Safety Test

If a resource fixture exists:

assert it enters through Task 4 authorized resource contracts.

No arbitrary URL path.

---

# 65. Public Package Boundary

Task 8 normally should NOT add React exports to:

```text
@app-promo/browser-live-preview
```

unless architecture explicitly says the core package includes React bindings.

Default expectation:

```text
React integration remains app-local.
```

Core package remains framework-independent.

---

# 66. Dependencies

Expected:

```text
new external dependencies: none
```

Use existing Next/React/testing packages.

If a new external dependency appears necessary:

```text
STOP implementation
report blocker
```

unless the task plan explicitly pre-approved it.

---

# 67. Documentation Updates

After successful implementation:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
→ Task 8 Complete

docs/plans/CURRENT_STATE.md
→ next Task 9
```

Update `docs/index.md` only if status/AVAILABLE references require it.

Do not change LIVE_PREVIEW semantics to fit implementation.

---

# 68. Task 9 Boundary

Do NOT implement Task 9 items such as:

```text
stress/performance budgets
resource churn torture tests
massive resize churn hardening
security fuzzing
long-duration playback soak
cross-browser manual matrix automation
browser pixel golden system
large fixture catalog
production telemetry
```

Task 8 proves minimal functional integration only.

---

# 69. Browser Live Preview Gates

Run package:

```text
lint
typecheck
test
build
```

---

# 70. Web Workspace Gates

Run the affected web workspace:

```text
lint
typecheck
test if present
build
```

Use exact repository commands.

---

# 71. Repository-Wide Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

# 72. Regression Gates

Keep green:

```text
Browser Live Preview Tasks 3–7
Scene Renderer tests
Scene Renderer read-only visual gate
Template Engine
Template Schema
```

---

# 73. Security / Boundary Gates

Run:

```text
secret scan
dependency audit
package/import boundary
public-export boundary
```

Also verify React/Next did not leak into framework-independent package source
unless already canonical.

---

# 74. Completion Gate

Task 8 is complete only if:

```text
[ ] first full audit completed
[ ] all blockers collected together
[ ] second full pass passed
[ ] exact web workspace/route resolved
[ ] actual Next/React versions verified
[ ] client/server boundary exact
[ ] no eager browser globals during SSR/import
[ ] one Task7 controller per mounted instance
[ ] no render-phase side effects
[ ] Strict Mode lifecycle safe
[ ] Canvas target exact
[ ] no React Canvas drawing
[ ] no viewport-driven Canvas backing writes
[ ] same-realm browser environment
[ ] viewport outer container ownership exact
[ ] initial viewport box exact
[ ] ResizeObserver box exact
[ ] one observer
[ ] zero-size behavior exact
[ ] no ResizeObserver feedback loop
[ ] Task7 presentation reused, not recalculated
[ ] no DPR scaling
[ ] Task7 subscription integration exact
[ ] no polling
[ ] no duplicate controller recreation on document updates
[ ] setDocument used for document updates
[ ] quality delegated
[ ] playback delegated
[ ] deterministic fixtures
[ ] authorized resource fixtures only
[ ] no network/random/time dependence
[ ] no Template Studio scope
[ ] no production render/export scope
[ ] existing test stack used
[ ] no new external dependency
[ ] functional integration tests pass
[ ] Browser Live Preview regression passes
[ ] Scene Renderer visual gate passes
[ ] repository gates pass
[ ] security/boundary gates pass
[ ] Task 8 Complete
[ ] Task 9 not started
```

---

# 75. Completion Report

Report EXACTLY these sections:

## Changed

List source/test/fixture/docs files changed.

## Preflight Full Audit

Report ALL blockers from the first pass.

If none:

```text
No implementation-significant Task 8 blocker found.
```

## Second Full Pass

Use exactly one:

**PASS — Task 8 integration contract is implementation-ready.**

or:

**FAIL — Task 8 still has integration blockers.**

## Web / React Integration Boundary

Report:

- actual web workspace
- router model
- React/Next versions relevant to implementation
- client/server boundary
- SSR/import safety.

## Controller Lifecycle

Report construction, ownership, subscription, Strict Mode and disposal behavior.

## Canvas / Same-Realm Wiring

Report DOM Canvas ownership, same-realm adapters and absence of backing/DPR
writes.

## Viewport / ResizeObserver

Report:

- authoritative observed container
- exact measurement source/box
- initial measurement
- zero-size handling
- feedback-loop avoidance
- Task 7 viewport delegation.

## Snapshot / React Observation

Report useSyncExternalStore or exact equivalent and hydration/client behavior.

## Functional Fixtures

List exact fixtures and what each proves.

## Functional Controls

Report minimal controls and confirm no editor/Template Studio scope.

## Task 7 Integration

Confirm playback/quality/reduced-motion/presentation logic was delegated rather
than duplicated.

## Tests

Report:

- Task 8 integration test files/count
- Browser Live Preview test count
- affected web workspace tests
- Scene Renderer
- Template Engine
- Template Schema
- repository total.

## Quality / Security Gates

Report all package/web/repository/security/boundary gates.

## Dependencies

State:

```text
new external dependencies: none
```

and manifest/lockfile status.

## Scope Check

Confirm Task 9 hardening, production export/render pipeline and Template Studio
were not implemented.

## Documentation

Confirm Task 8 status and CURRENT_STATE next task.

## Known Issues

For successful Task 8:

```text
None within Task 8 scope.
```

## Final Decision

Use exactly one:

**Phase 4 Task 8 complete. Task 9 may begin.**

or:

**Phase 4 Task 8 incomplete. Do not begin Task 9.**

Do not begin Task 9 automatically.
