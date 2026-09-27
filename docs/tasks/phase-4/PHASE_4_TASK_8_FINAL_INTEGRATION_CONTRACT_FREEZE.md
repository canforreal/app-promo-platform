# Codex Task — Phase 4 Task 8 Final Integration Contract Freeze
## Internal Route, Viewport Measurement, ResizeObserver Policy & Deterministic React Lifecycle Proof

Phase 4 Task 8 full preflight correctly stopped before implementation.

The first complete audit found ALL implementation-significant blocker groups
together:

```text
B1 — exact internal integration route / exposure policy undefined
B2 — viewport / ResizeObserver measurement + failure contract undefined
B3 — required browser-functional React/DOM test proof unavailable with current
     dependencies while new external dependencies are forbidden
```

This task resolves B1–B3 in ONE documentation-only final contract-freeze pass.

Do NOT implement Task 8 in this task.

Do NOT begin Task 9.

After synchronization, perform a second complete Task 8 audit from scratch.
Only a PASS permits the canonical Task 8 implementation task to be re-run.

---

# 1. Current Canonical Checkpoint

```text
Phase 4 Task 1 — Complete
Phase 4 Task 2 — Complete
Phase 4 Task 3 — Complete
Phase 4 Task 4 — Complete
Phase 4 Task 5 — Complete
Phase 4 Task 6 — Complete
Phase 4 Task 7 — Complete
Phase 4 Task 8 — Incomplete / integration contract blocked
Phase 4 Task 9 — Not Started
```

Verified Task 8 preflight facts:

```text
web workspace = apps/web
package = @app-promo/web
Next.js = 16.3.5
React / React DOM = 19.3.0
router = App Router
core browser-live-preview package remains framework-independent
```

Use actual repository state as source of truth.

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
9. all current Browser Live Preview Task 3–7 public source/contracts
10. all current Browser Live Preview Task 3–7 tests
11. `apps/web/package.json`
12. `apps/web/app/`
13. root `package.json`
14. current test configuration(s)
15. `pnpm-lock.yaml` only for installed test/framework capability verification
16. canonical Task 8 task:
    `docs/tasks/phase-4/PHASE_4_TASK_8_MINIMAL_WEB_PREVIEW_INTEGRATION_FUNCTIONAL_FIXTURES.md`

Do not load Task 9 implementation areas except to verify scope boundary.

---

# 3. Frozen Lower-Layer Contracts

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
Task 7 explicit caller-owned viewport contract
Task 7 presentation contract
Task 7 quality/reduced-motion/capability semantics
```

Task 8 is framework/DOM integration only.

---

# B1 — INTERNAL ROUTE / EXPOSURE POLICY

# 4. Exact Route

Task 8 minimal functional preview surface lives at:

```text
/dev/live-preview
```

in the existing:

```text
apps/web
```

App Router workspace.

Canonical file location:

```text
apps/web/app/dev/live-preview/page.tsx
```

with app-local child components/helpers as needed.

Do NOT create a second web app.

Do NOT use the root `/` route for this integration.

Do NOT create a public product/editor route.

---

# 5. Route Purpose

`/dev/live-preview` is an INTERNAL DEVELOPMENT / FUNCTIONAL VERIFICATION route.

It is NOT:

```text
Template Studio
product navigation
marketing page
customer-facing preview editor
public API
production feature surface
```

Its sole purpose in Phase 4 is to prove Task 3–7 browser integration.

---

# 6. Environment Exposure

Canonical:

```text
development runtime:
  route is usable

production runtime:
  route must not expose the preview fixture surface
```

Implementation must guard the route using the repository/Next-supported
server-side environment boundary.

Preferred behavior:

```text
if process.env.NODE_ENV !== "development"
→ return Next notFound()
```

or the exact repository-compatible equivalent.

Do not rely solely on hiding a client component after route HTML is served.

Do not put the fixture into public navigation.

---

# 7. Production Build Compatibility

The route source MAY exist in the production build output if required by Next
routing/build mechanics, but runtime behavior in non-development mode MUST be:

```text
404 / not found
```

and MUST NOT instantiate:

```text
Task 7 controller
browser preview environment
fixture assets
```

Production build must still pass.

No requirement to physically erase route source from the bundle if Next build
does not support route-tree exclusion cleanly.

---

# 8. Route Server/Client Split

Canonical structure:

```text
page.tsx
→ server boundary
→ development guard
→ renders one client preview fixture component only in development
```

The browser-owned component contains:

```text
"use client"
```

and owns DOM refs/controller lifecycle.

This prevents browser API access on the server.

---

# 9. No Product Navigation

Task 8 MUST NOT add `/dev/live-preview` to:

```text
main navigation
marketing links
sitemap
SEO metadata intended for public discovery
product sidebar
```

No auth/product entitlement work is introduced.

---

# B2 — VIEWPORT / RESIZEOBSERVER CONTRACT

# 10. Outer Viewport Container

Task 8 owns exactly one OUTER preview viewport container per mounted preview
instance.

This outer element:

```text
defines available CSS layout space
is the observed element
is NOT resized by Task 7 presentation output
```

The Canvas is an inner child.

Do NOT observe the Canvas itself.

This prevents presentation-size feedback loops.

---

# 11. Canonical Box Semantics

Task 8 viewport means:

```text
outer container CONTENT BOX
in CSS pixels
```

Both initial and subsequent measurements MUST represent that same semantic box.

No border-box semantics.

No device-pixel semantics.

No DPR multiplication.

---

# 12. ResizeObserver Requirement

For the development fixture integration, ResizeObserver is REQUIRED.

Task 8 does NOT add:

```text
window.resize fallback
polling
setInterval
MutationObserver sizing
```

If ResizeObserver is unavailable or cannot be constructed/attached:

```text
sanitized integration failure state
no automatic retry loop
```

Do not mutate Task 7 capability taxonomy; this is a Task 8 integration failure,
not a new core host capability.

---

# 13. Initial Measurement

Before creating Task 7 host controller, Task 8 must obtain one finite initial
CONTENT-BOX measurement from the mounted outer container.

Use one helper whose semantics are explicitly:

```text
measurePreviewContentBox(element)
→ { width, height } in CSS pixels
```

The helper may use DOM APIs internally, but its output semantics must match the
ResizeObserver content-box update semantics exactly.

Canonical implementation preference:

```text
computed content-box width/height from the same element
```

Do NOT mix an initial border-box measurement with later content-box updates.

---

# 14. Initial Measurement Implementation Rule

Because browser APIs differ in how border/padding are exposed, implement the
helper deterministically.

Preferred algorithm:

```text
1. read element.getBoundingClientRect() for border-box size
2. read computed style
3. subtract:
   border-left/right
   border-top/bottom
   padding-left/right
   padding-top/bottom
4. clamp resulting finite content-box width/height to >= 0 only to account for
   floating-point/layout subtraction noise
```

Use CSS-pixel numeric values.

If repository conventions already provide an equivalent tested helper, reuse it
instead.

Do NOT use:

```text
clientWidth/clientHeight
```

as canonical initial measurement because they are integer-rounded and include
padding, which would not match content-box semantics.

---

# 15. ResizeObserver Update Source

Observe:

```text
outerViewportElement
```

with:

```text
box: "content-box"
```

where supported by the current TypeScript/DOM API.

For each callback:

Canonical preferred source order:

```text
1. entry.contentBoxSize
2. entry.contentRect as compatibility fallback
```

Both represent content-box semantics.

Never use:

```text
borderBoxSize
devicePixelContentBoxSize
Canvas dimensions
```

for Task 7 viewport input.

---

# 16. contentBoxSize Normalization

If:

```text
entry.contentBoxSize
```

is an array:

use its first fragment for the ordinary non-fragmented preview container.

Read:

```text
inlineSize
blockSize
```

with writing-mode considerations.

For the Phase 4 fixture container, freeze CSS:

```text
writing-mode: horizontal-tb
```

so canonical mapping is:

```text
width = inlineSize
height = blockSize
```

Do not add fragmented/multi-column support in Task 8.

Task 9 may harden later.

---

# 17. contentRect Fallback

If `contentBoxSize` is unavailable:

```text
entry.contentRect.width
entry.contentRect.height
```

is the fallback.

Do not fallback to border-box or `getBoundingClientRect()` in the observer
callback.

---

# 18. Observer Callback Validation

Measured width/height:

```text
finite
>= 0 under normal DOM semantics
```

Forward them unchanged to:

```text
Task7.setViewportSize(...)
```

If a malformed/fake observer produces non-finite values:

```text
do not call setViewportSize
publish sanitized Task 8 integration failure
```

This protects fixture integration without changing Task 7 core semantics.

---

# 19. Zero-Size

Valid:

```text
0 × N
N × 0
0 × 0
```

Forward zero to Task 7.

No controller recreation.

No arbitrary minimum size.

When positive again:

```text
setViewportSize
```

only.

No render solely due to viewport recovery.

---

# 20. Same-Size Resize Notification

If ResizeObserver reports the same content-box width/height already sent:

```text
do not call Task7.setViewportSize again
```

Task 8 maintains only the last forwarded viewport tuple for this dedupe.

Do not create an unbounded resize history.

---

# 21. Resize Feedback Prevention

Layout structure MUST ensure:

```text
outer container size
→ Task 7 viewport
→ Task 7 presentation
→ inner Canvas CSS size
```

does NOT feed back to redefine the outer container's own content box.

Required CSS/layout principle:

```text
outer container has size determined independently by parent/layout
inner canvas is centered within it
canvas width/height do not size the outer viewport
```

Use containment/overflow/layout rules only as minimally necessary.

Do not observe the inner Canvas.

---

# 22. Canvas CSS Presentation

Task 8 applies Task 7 presentation values only to Canvas CSS:

```text
style.width = displayWidth CSS px
style.height = displayHeight CSS px
```

or exact equivalent.

Task 8 MUST NOT set:

```text
canvas.width
canvas.height
```

for viewport presentation.

No:

```text
devicePixelRatio
```

multiplication.

---

# 23. Integration Failure Model

Task 8 app-local integration state may be:

```ts
type LivePreviewIntegrationStateV1 =
  | { readonly status: "initializing" }
  | { readonly status: "ready" }
  | {
      readonly status: "error";
      readonly diagnostic:
        LivePreviewIntegrationDiagnosticV1;
    };
```

This type remains app-local unless existing architecture explicitly requires
otherwise.

Do NOT export it from `@app-promo/browser-live-preview`.

---

# 24. Integration Diagnostic

Minimum sanitized app-local shape:

```ts
interface LivePreviewIntegrationDiagnosticV1 {
  readonly code:
    | "resize_observer_unavailable"
    | "viewport_measurement_failed"
    | "host_controller_creation_failed";
  readonly message: string;
}
```

If wrapping canonical Task 7 create diagnostic:

render its safe:

```text
domain
code
path
message
```

directly rather than embedding raw error objects.

No stack/cause/DOM object.

---

# 25. ResizeObserver Failure

These are Task 8 integration failures:

```text
ResizeObserver missing
constructor throws
observe() throws
initial content-box measurement throws or yields non-finite
```

Behavior:

```text
do not create or keep a partially usable preview controller tree
cleanup any resources already created
show sanitized development fixture error
no automatic retry loop
```

If observer setup occurs after host construction due lifecycle ordering:

cleanup/dispose that host immediately on failure.

Prefer setup ordering that minimizes partial construction.

---

# B3 — TEST PROOF WITHOUT NEW EXTERNAL DEPENDENCY

# 26. No New Browser-Test Dependency In Task 8

Confirmed current repo does NOT have:

```text
React Testing Library
react-test-renderer
jsdom
happy-dom
Playwright
Vitest Browser
```

Task 8 MUST NOT add any of them.

Expected:

```text
new external dependencies: none
```

Real-browser automation belongs to Task 9 hardening if later approved.

---

# 27. Canonical Automated Proof Strategy

Task 8 automated proof uses THREE layers with existing dependencies only:

```text
Layer A — deterministic app-local lifecycle/DOM-adapter harness tests
Layer B — static/import/boundary tests for the actual React client integration
Layer C — actual Next production build/typecheck/lint
```

Together these are the required automated Task 8 proof.

A real DOM mount runner is NOT required for Task 8 completion.

This is an explicit canonical test decision, not a temporary omission.

---

# 28. Layer A — App-Local Lifecycle Harness

Extract only the lifecycle logic that can be deterministic and framework-neutral
within `apps/web`.

Examples:

```text
content-box measurement normalization helper
ResizeObserver adapter wrapper
same-size viewport dedupe
controller construction/cleanup coordinator if needed
fixture selection/document update coordinator if needed
```

Test with plain Vitest/Node using local fakes.

Do NOT duplicate React itself.

Do NOT duplicate Task 7 logic.

---

# 29. Lifecycle Harness Purpose

The harness tests proof obligations React would exercise:

```text
construct once
cleanup once
cleanup before replacement
no use-after-cleanup
observer disconnect
Task 7 dispose
same-size dedupe
zero-size forwarding
document updates use setDocument
quality delegates
command forwarding
construction failure cleanup
observer failure cleanup
```

The actual React component remains a thin binding over these tested helpers.

---

# 30. Strict Mode Proof Contract

Task 8 cannot execute React Strict Mode mount behavior in current Node-only test
stack without a DOM renderer.

Therefore the REQUIRED automated proof is deterministic equivalent lifecycle
simulation:

```text
mount A
→ construct host A
→ attach observer A
→ cleanup A
→ observer A disconnected
→ host A disposed

mount B
→ create new host B
→ attach observer B
→ ensure no A callback affects B
```

The actual React component MUST use lifecycle structure consistent with this
model.

Task 8 completion report must clearly state:

```text
Strict Mode behavior was proven through deterministic lifecycle-equivalence
tests plus Next build, not through a real browser DOM mount runner.
```

Do NOT claim real-browser Strict Mode execution.

Task 9 may add it later.

---

# 31. React Source Boundary Test

Using existing test/tooling, verify actual client component source/bundle
boundary does not:

```text
write canvas.width
write canvas.height
call devicePixelRatio
implement contain math
access Template Engine directly
access Scene Renderer directly
create Task 5/6 separately
use setInterval/setTimeout playback
use arbitrary fetch
```

Prefer AST/import-level or focused source-boundary testing consistent with
existing repository style.

Avoid brittle full-source snapshots.

---

# 32. SSR / Import Safety Proof

Required automated proof:

```text
importing the server route/module path in the supported build/typecheck context
does not eagerly execute browser-only globals
```

Primary proof:

```text
Next production build passes
```

Supplement with existing static boundary test if practical.

Do not invent a fake browser global on server.

---

# 33. Real Browser Manual Verification

Task 8 MAY include a documented manual development verification checklist for:

```text
open /dev/live-preview
Canvas visible
resize viewport
play/pause/replay/seek
quality selector
fixture switch
reduced-motion browser preference behavior
Strict Mode no obvious duplicate live controller behavior
```

But manual verification is SUPPLEMENTAL.

It is not a replacement for automated Layer A/B/C proof.

No claim that a manual check ran unless Codex actually ran it through available
browser tooling.

---

# 34. Task 9 Future Browser Automation

Task 9 may later introduce/approve stronger browser integration hardening such
as:

```text
real-browser mount
Playwright/browser-mode
resize churn
Strict Mode live DOM
long-running playback
cross-browser verification
```

Task 8 MUST NOT add dependencies for these.

---

# TASK 8 COMPLETE INTEGRATION CONTRACT

# 35. Actual Web Location

Freeze:

```text
workspace:
apps/web

route:
/dev/live-preview

router:
App Router

route policy:
development-only / non-product
```

---

# 36. Route Files

Expected minimal structure, adapt to existing conventions:

```text
apps/web/app/dev/live-preview/page.tsx
apps/web/app/dev/live-preview/LivePreviewFixture.tsx
```

Optional app-local helpers/tests nearby or under existing web test convention.

Do not create a large feature module unless repo conventions require it.

---

# 37. Server Route Guard

`page.tsx` is server-safe.

Canonical:

```text
non-development
→ notFound()

development
→ render client fixture component
```

Do not reference browser globals in `page.tsx`.

---

# 38. Client Component

`LivePreviewFixture.tsx`:

```text
"use client"
```

Owns:

```text
outer viewport ref
Canvas ref
Task 7 controller lifecycle
Task 7 subscription
ResizeObserver lifecycle
minimal controls
fixture selection
```

No render-phase side effects.

---

# 39. Controller Creation Timing

Do NOT create Task 7 until BOTH:

```text
outer container DOM element exists
Canvas DOM element exists
```

and initial content-box measurement succeeds.

Then:

```text
derive same-realm Window/Document from ownerDocument/defaultView
construct canonical lower-layer browser adapters
construct Task 7 host once
subscribe once
observe outer container once
```

---

# 40. Same Realm

For one preview instance derive:

```text
document = canvas.ownerDocument
window = document.defaultView
```

and verify outer container belongs to the same document.

Use this Window/Document for all web adapters that require a realm.

If:

```text
defaultView == null
or container.ownerDocument !== canvas.ownerDocument
```

Task 8 integration fails safely.

No cross-realm translation.

---

# 41. Existing Browser Adapters

Reuse all existing Task 3–7 adapters.

Do not duplicate:

```text
Canvas environment
resource environment
scheduler environment
reduced-motion environment
```

If Task 7's environment requires a small web adapter not yet implemented,
Task 8 may construct the documented adapter from same-realm Window APIs, but
must not redefine Task 7 policy.

---

# 42. Task 7 Observation In React

Preferred:

```text
useSyncExternalStore
```

if compatible with the chosen mount-after-ref lifecycle.

Because Task 7 controller does not exist during SSR/server render, the
integration must not invent browser state for SSR.

Canonical allowed pattern:

```text
before client controller creation:
render integration "initializing" shell

after controller creation:
subscribe to Task 7 external store and render real snapshot
```

If hook rules make conditional subscription unsafe, use a stable app-local
external-store bridge whose server/initial snapshot is the deterministic
integration shell and whose client source is attached after mount.

Do not call React hooks conditionally.

---

# 43. External-Store Bridge

If required, app-local bridge may expose:

```text
getSnapshot()
getServerSnapshot()
subscribe()
attachHost(controller)
detachHost()
```

Its server snapshot is STATIC and contains only app-local:

```text
initializing
```

state.

It MUST NOT pretend to know:

```text
quality effective tier
reduced-motion preference
viewport presentation
playback state
```

before browser host construction.

---

# 44. No Hydration Mismatch

Server/initial client render:

```text
same deterministic initializing shell
```

Dynamic preview snapshot appears only after mount/host attachment.

No browser capability-derived HTML on server.

---

# 45. Document Updates

Ordinary fixture/document change on live instance:

```text
Task7.setDocument(...)
```

Do NOT recreate host.

If fixture construction requires different immutable construction-time resource
mappings and current public host cannot update them:

use separate deterministic fixtures that share construction-time resources OR
recreate only when that frozen construction dependency truly changes.

Document exact behavior.

Do not invent new resource-update APIs.

---

# 46. Functional Fixtures

Minimum deterministic set:

```text
Fixture A — Static
Fixture B — Animated
Fixture C — Responsive / aspect variant
```

Add media/device fixture ONLY if it can use existing construction-time trusted
resources deterministically with current test/runtime support.

No requirement to add D/E if doing so would add browser-test dependency or
network reliance.

---

# 47. Fixture Data

Prefer repository-owned TemplateV1 fixture objects.

No remote assets.

No current date/time.

No randomness.

No system fonts unless already approved/bundled deterministic dependency path.

---

# 48. Minimal Controls

Allowed:

```text
Play
Pause
Replay
Seek
Quality selector
Fixture selector
```

No:

```text
editor
timeline editor
drag/drop
layer inspector
template property editor
save/export
billing/auth
```

---

# 49. Reduced Motion

No production fake toggle.

Display current Task 7 reduced-motion preference only if useful.

Runtime remains browser-controlled.

---

# 50. Error Display

Development fixture may render sanitized:

```text
integration diagnostic
or
Task 7/Task 6/Task 5 safe diagnostic
```

No raw Error stack.

---

# 51. Styling

Minimum:

```text
outer viewport with independently constrained size
inner centering layer
Canvas CSS presentation size
simple control row
status/diagnostic text
```

Do not begin product design work.

---

# 52. CSS Layout Contract

Outer viewport MUST have independently determined dimensions.

Example canonical layout principles:

```text
width: 100%
finite demo height/min-height or aspect-independent parent sizing
position/display layout suitable for centering
overflow: hidden or equivalent containment
```

Inner Canvas:

```text
max constraints are NOT used to recalculate contain
Task 7 dimensions are authoritative CSS width/height
```

Avoid Canvas intrinsic size affecting outer size.

---

# 53. ResizeObserver Setup Order

Canonical mount sequence:

```text
1. refs become available
2. validate same realm
3. measure initial content box
4. create Task 7 host using initial viewport
5. attach external-store bridge/subscription
6. create ResizeObserver
7. observe outer container content-box
8. process later size changes
```

If step 6/7 fails:

```text
detach subscription
dispose Task 7 host
publish app-local sanitized error
```

No partial live preview.

---

# 54. ResizeObserver Callback After Cleanup

Cleanup state prevents old observer callback from reaching disposed host.

Disconnect observer before/while disposing host according to exact lifecycle
helper ordering.

No stale old mount callback affects remounted instance.

---

# 55. Cleanup Order

Canonical app integration cleanup:

```text
1. mark mount/lifecycle instance inactive
2. disconnect ResizeObserver
3. detach React external-store bridge / unsubscribe app-local subscription
4. dispose Task 7 host exactly once
5. clear instance references
```

Lower layers then own their nested disposal.

---

# 56. Construction / Cleanup Failure Safety

Use try/finally style lifecycle helper.

Any failure after acquiring a resource must clean earlier resources.

Never leak:

```text
ResizeObserver
Task 7 host
subscription
```

---

# DETERMINISTIC TEST CONTRACT

# 57. No Browser DOM Runner Required

Task 8 automated completion does NOT require a true DOM renderer/browser runner.

This decision closes B3.

Use existing Node/Vitest stack only.

---

# 58. Measurement Helper Tests

Plain deterministic tests cover:

```text
content-box calculation
border subtraction
padding subtraction
fractional CSS px
zero content box
non-finite measurement rejection
contentBoxSize normalization
contentRect fallback
same-size dedupe
```

Use plain object fakes.

No jsdom needed.

---

# 59. Resize Adapter Tests

Fake observer factory proves:

```text
one observer
correct observed target
content-box option
callback normalization
same-size suppression
zero forwarding
nonfinite failure
disconnect exactly once
stale callback ignored after cleanup
```

---

# 60. Lifecycle Harness Tests

Fake Task 7 host factory/controller proves:

```text
mount acquire
initial measurement before host creation
one host
one observer
document updates delegate
quality delegates
playback commands delegate
construction failure cleanup
observer setup failure cleanup
normal cleanup
double cleanup
Strict-Mode-equivalent mount A/cleanup A/mount B
old callbacks cannot affect B
```

---

# 61. React Boundary Tests

Using current repo test style, verify actual client source imports/uses the
lifecycle helpers and core public Task 7 API without forbidden lower-layer
imports.

Verify source does NOT directly own:

```text
Template Engine
Scene Renderer
Task 5
Task 6
contain math
Canvas backing
DPR
arbitrary fetch
```

Avoid brittle whole-file snapshots.

---

# 62. Route Guard Tests

Where feasible under existing Node tools, isolate/test a small pure helper:

```text
isLivePreviewDevRouteEnabled(nodeEnv)
```

or equivalent.

At minimum:

```text
development → enabled
production → disabled
test → disabled unless canonical local fixture test requires otherwise
```

Production Next build remains final route/server integration proof.

---

# 63. External Store Bridge Tests

If bridge exists, test:

```text
server snapshot stable initializing
client initial snapshot same
attach host
host snapshot publication
detach
no stale publication
reattach new host
subscriber order/re-entry if app-local bridge owns listeners
```

Do not duplicate Task 7 subscriber semantics unnecessarily.

---

# 64. SSR / Build Proof

Required:

```text
apps/web typecheck
apps/web build
repository build
```

Production build proves browser globals are not eagerly used during server
module evaluation/render.

---

# 65. Manual Dev Checklist

Add a concise Task 8 completion checklist, not production docs:

```text
pnpm dev
open /dev/live-preview
verify static fixture
play/pause/replay/seek
change quality
switch fixtures
resize outer viewport
zero/restore container if fixture exposes test layout
toggle OS/browser reduced-motion preference
```

Codex must report this as:

```text
not executed
```

unless it actually has an approved browser interaction tool in that run.

Do not fake completion.

---

# FULL CONTRACT AUDIT BEFORE IMPLEMENTATION

# 66. First Pass Must Audit All

Before coding the eventual Task 8 implementation, audit:

```text
route/exposure
server/client split
React hook correctness
controller creation
Strict Mode lifecycle equivalence
same-realm adapters
Canvas ownership
initial content-box measurement
ResizeObserver content-box semantics
feedback loop
zero size
external-store bridge
SSR/hydration
document updates
resource fixtures
test harness
route guard
cleanup
Task 9 boundary
dependencies
```

Do not stop at first issue.

---

# 67. Second Pass

After this documentation freeze, run the ENTIRE Task 8 preflight again from
scratch.

If ANY ambiguity remains:

```text
FAIL
list ALL remaining blockers together
Task 8 implementation remains blocked
```

If none:

```text
PASS — Task 8 integration contract is fully frozen.
```

Do NOT implement automatically in this documentation task.

---

# DOCUMENTATION SYNCHRONIZATION

# 68. LIVE_PREVIEW.md

Add/clarify Task 8 integration appendix/section for:

```text
/dev/live-preview
development-only
server/client split
outer content-box viewport
initial content-box measurement
ResizeObserver required in Task8 route
contentBoxSize/contentRect fallback
Task8 sanitized integration failure
no browser-DOM test dependency
deterministic lifecycle-equivalence test strategy
Task9 real-browser hardening boundary
```

Do not turn core architecture into Next-specific product architecture; label
these as Phase 4 Task 8 web integration decisions.

---

# 69. Phase 4 Plan

Record:

```text
Task 8 full audit found B1–B3 together.
B1–B3 final integration contracts resolved.
Task 8 remains incomplete.
Re-run implementation only after second full PASS.
Task 9 remains not started.
```

---

# 70. Independent Review Amendment

Append a historical amendment:

```text
Task 8 implementation preflight later clarified:
- exact dev-only route,
- content-box ResizeObserver semantics,
- deterministic no-new-dependency integration proof strategy.
```

Do not rewrite earlier review history.

---

# 71. Canonical Task 8 File

Synchronize:

```text
docs/tasks/phase-4/PHASE_4_TASK_8_MINIMAL_WEB_PREVIEW_INTEGRATION_FUNCTIONAL_FIXTURES.md
```

Remove wording that leaves:

```text
route choice
route exposure
ResizeObserver optionality
box semantics
initial measurement choice
test-framework proof requirement
```

implementation-defined.

Future Task 8 must consume this freeze exactly.

---

# 72. CURRENT_STATE

Record:

```text
Phase 4 Task 8 full preflight found three integration blockers:
B1 route/exposure
B2 viewport/ResizeObserver
B3 browser-functional test proof

All three were resolved documentation-only.

Task 8 remains incomplete.
Next action: re-run Task 8 implementation after final integration freeze PASS.
Task 9 not started.
```

---

# 73. docs/index

Update only if canonical status/task references require it.

Do not add the internal dev route as a product feature index item.

---

# 74. No Production Changes

This task MUST NOT change:

```text
apps/* source
packages/* source
tests
fixtures
package manifests
pnpm-lock.yaml
migrations
```

Documentation only.

---

# 75. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
canonical Task8 filename audit
```

Run any repo-native docs consistency gate.

---

# 76. Final Second-Pass Acceptance

Complete only if second pass verifies one exact answer for:

```text
route = /dev/live-preview
dev-only exposure
production = notFound/no controller
App Router server guard
client component ownership
Task7 one-host-per-mount
same realm
outer container
content-box semantics
initial measurement
ResizeObserver required
contentBoxSize primary
contentRect fallback
zero size
same-size dedupe
feedback-loop prevention
Canvas CSS only
integration failure contract
no new test dependency
lifecycle-equivalence test strategy
Strict Mode equivalent proof
SSR/build proof
manual check supplemental
Task9 browser-hardening boundary
```

---

# Completion Gate

Complete only if:

```text
[ ] B1–B3 independently re-verified
[ ] exact route frozen
[ ] dev-only policy frozen
[ ] production runtime not-found policy frozen
[ ] no product navigation
[ ] server/client split exact
[ ] outer viewport container exact
[ ] content-box semantics exact
[ ] ResizeObserver required for Task8 route
[ ] no window.resize fallback
[ ] initial measurement matches content-box semantics
[ ] clientWidth/clientHeight rejected as canonical measurement
[ ] contentBoxSize primary
[ ] contentRect fallback
[ ] horizontal-tb fixture writing mode frozen
[ ] zero-size exact
[ ] same-size dedupe exact
[ ] feedback-loop prevention exact
[ ] Canvas CSS only
[ ] no Canvas backing writes
[ ] integration failure state exact
[ ] ResizeObserver failure exact
[ ] no new browser-test dependency
[ ] three-layer automated proof frozen
[ ] Strict Mode lifecycle-equivalence proof frozen
[ ] real-browser DOM runner not required for Task8
[ ] Task9 may harden with real browser later
[ ] same-realm creation exact
[ ] external-store bridge semantics exact
[ ] SSR initializing shell exact
[ ] no hydration fake browser state
[ ] document updates use setDocument
[ ] functional fixtures minimum exact
[ ] controls minimum exact
[ ] no Template Studio
[ ] no production render/export
[ ] cleanup order exact
[ ] stale callback prevention exact
[ ] future Task8 test requirements exact
[ ] LIVE_PREVIEW synchronized
[ ] Phase4 plan synchronized
[ ] review amendment added
[ ] canonical Task8 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] second full pass complete
[ ] no integration-significant ambiguity remains
[ ] docs gates pass
[ ] no production/test/manifest/lockfile changes
[ ] Task8 remains incomplete
[ ] Task9 remains not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Preflight Re-Verification

Confirm B1–B3.

## Route / Exposure Freeze

Report:

- route,
- workspace,
- router,
- development behavior,
- production behavior,
- navigation/public exposure.

## Viewport / ResizeObserver Freeze

Report:

- observed element,
- content-box semantics,
- initial measurement algorithm,
- contentBoxSize primary,
- contentRect fallback,
- zero-size behavior,
- same-size dedupe,
- feedback-loop prevention,
- Canvas CSS-only rule.

## Integration Failure Contract

Report ResizeObserver/measurement/host-creation failure behavior.

## Test Strategy Freeze

Report:

- no new dependency,
- Layer A lifecycle/adapter harness,
- Layer B React source/boundary proof,
- Layer C Next build/typecheck/lint,
- Strict Mode lifecycle-equivalence proof,
- real-browser automation deferred to Task 9.

## Same-Realm / React Lifecycle

Report server/client split, ownerDocument/defaultView, host construction and
cleanup order.

## Functional Fixture Boundary

Report minimum fixtures and controls and confirm no editor scope.

## Task 9 Boundary

## Frozen Lower Layers

Confirm Tasks 3–7 unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

## Gates

## Second Full Pass

Use exactly one:

**PASS — Task 8 integration contract is fully frozen.**

or:

**FAIL — Task 8 integration contract still has blockers.**

If FAIL, list ALL blockers together.

## Final Decision

Use exactly one:

**Phase 4 Task 8 final integration freeze passed. Re-run Task 8 implementation.**

or:

**Phase 4 Task 8 final integration freeze failed. Do not implement Task 8 yet.**

Do not implement Task 8 automatically.
