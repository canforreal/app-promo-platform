# Codex Task — Phase 5 / Task 0
## Local/Test Image Output Validation — Scope Recovery, Canonical Contract & Documentation Freeze

Phase 4 — Browser Live Preview is COMPLETE and CLOSED.

Canonical implementation order after Phase 4:

```text
Template Schema
→ Template Engine
→ Scene Renderer
→ Browser Live Preview
→ Local/Test Image Output Validation
→ Template Studio
→ Production Render Infrastructure
```

Therefore the next phase is:

```text
Phase 5 — Local/Test Image Output Validation
```

This task is DOCUMENTATION / PLANNING ONLY.

Do NOT implement Phase 5 runtime code yet.

Do NOT begin Template Studio.

Do NOT begin Production Render Infrastructure.

---

# 1. Purpose

Recover and freeze the exact Phase 5 scope from the existing repository before
any implementation task is written.

Phase 5 exists to prove that the already-completed:

```text
Template Schema
→ Template Engine
→ Scene Renderer
→ Browser-hosted rendering stack
```

can produce valid still-image outputs in LOCAL / TEST validation workflows.

Phase 5 is NOT a user-facing export feature.

Phase 5 is NOT the production render pipeline.

---

# 2. Frozen High-Level Boundary

The following separation is mandatory:

```text
LOCAL / TEST IMAGE OUTPUT VALIDATION
≠
PRODUCTION EXPORT
```

Phase 5 may validate rendering/output behavior locally or in tests.

Production still-image/video export remains later:

```text
API
→ authorization/project/template/export validation
→ entitlement/credit
→ RenderJob + CreditReservation transaction
→ queue
→ worker
→ renderer / FFmpeg
→ storage
→ consume/release
```

Phase 5 MUST NOT bypass that future architecture by turning a local validation
helper into a user-facing export API.

---

# 3. Explicit Non-Goals

Phase 5 MUST NOT implement:

```text
Template Studio
editor UI
timeline authoring
project persistence
public sharing
production PNG/JPG/WebP export endpoints
MP4 export
production Headless Chromium worker
FFmpeg pipeline
queue/worker render infrastructure
RenderJob
CreditReservation
billing
credits
artifact persistence/storage
Store Validator implementation
auth
mobile application
new Template Schema feature
new Scene Graph version
new Scene Renderer semantic
```

Store Validator remains required later for App Store / Google Play production
exports, but is NOT implemented in Phase 5.

---

# 4. Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `README.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/plans/CURRENT_STATE.md`
7. `docs/plans/PHASE_4_COMPLETION_AUDIT.md`
8. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
9. `docs/architecture/LIVE_PREVIEW.md`
10. `docs/architecture/SCENE_RENDERER.md`
11. `docs/architecture/SCENE_ENGINE.md`
12. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
13. `docs/architecture/PROVIDERS.md`
14. `docs/security/SECURITY.md`
15. current Browser Live Preview public API and tests
16. current Scene Renderer public API and visual-test infrastructure
17. current Template Engine public API and tests
18. current web `/dev/live-preview` fixture integration
19. root/workspace manifests and existing test/tool scripts
20. existing references to:
    - local image rendering
    - test image output
    - PNG
    - JPEG / JPG
    - WebP
    - Headless Chromium
    - screenshot
    - export
    - visual regression
    - image validation

Do not load unrelated future implementation code.

---

# 5. Mandatory Full Audit — Do Not Stop At First Ambiguity

Audit the ENTIRE Phase 5 surface before editing documentation.

Collect ALL implementation-significant ambiguities together.

At minimum audit:

```text
P1 — exact Phase 5 goal
P2 — exact supported local/test output formats
P3 — browser/headless execution environment
P4 — encoding API / ownership
P5 — deterministic validation strategy
P6 — byte equality vs decoded-pixel equality
P7 — PNG/JPEG/WebP determinism expectations
P8 — alpha/background semantics
P9 — output dimensions
P10 — color / browser codec expectations
P11 — resource/font/media readiness
P12 — local/test output file ownership
P13 — artifact directory / cleanup
P14 — path security
P15 — CI behavior
P16 — binary golden policy
P17 — fixture policy
P18 — public API boundary
P19 — production-export boundary
P20 — Headless Chromium ownership
P21 — external dependency policy
P22 — security/redaction
P23 — failure taxonomy
P24 — phase task sequence
P25 — Phase 5 completion criteria
```

Do NOT stop at the first blocker.

---

# 6. Source-of-Truth Rule

Existing frozen repository decisions win.

If active canonical docs already define a Phase 5 behavior:

```text
preserve it
```

If docs conflict:

```text
record the conflict
```

If docs are silent:

```text
do NOT silently invent implementation behavior
```

Instead freeze the minimum decision needed in the Phase 5 architecture/plan.

---

# 7. Core Phase 5 Question

The planning docs must answer:

> What exactly proves that local/test still-image output is valid without
> becoming a production export path?

The answer must be explicit and testable.

---

# 8. Output Format Audit

Determine from canonical product/architecture docs whether Phase 5 validates:

```text
PNG only
or
PNG + JPEG/JPG + WebP
```

Do NOT assume that because V1 product export supports PNG/JPG/WebP, local/test
validation must necessarily validate all three in the same way.

If all three are required, document format-specific validation semantics.

If only PNG is required as the deterministic validation baseline, explain how
JPG/WebP remain future production-export concerns.

No ambiguity may remain.

---

# 9. Byte Determinism vs Image Determinism

This decision is mandatory.

Audit whether validation means:

```text
A. encoded bytes must be identical
B. decoded pixel content must be identical
C. structural image validity + dimension/MIME checks
D. a combination by format
```

Do NOT automatically require exact encoded byte equality for lossy/implementation-
dependent codecs.

If PNG byte equality is used, prove the chosen encoder/runtime makes that
contract stable.

If decoded pixels are authoritative, define exact decode/compare ownership.

---

# 10. Existing Phase 3 Visual Oracle Boundary

Phase 3 canonical visual oracle is:

```text
Deterministic Canvas Command-Trace Golden
```

Phase 5 MUST NOT silently replace it.

Planning must explain the relationship:

```text
Phase 3:
renderer command-trace determinism

Phase 5:
actual local/test still-image output validation
```

If Phase 5 introduces pixel/image fixtures, they are a separate validation
layer.

---

# 11. Headless Browser Audit

Determine whether Phase 5 is expected to use:

```text
existing browser integration only
a local/test Headless Chromium path
or
both
```

Important:

```text
local/test Headless Chromium validation
≠
production Headless Chromium render worker
```

If Headless Chromium is required, define:

```text
who launches it
how it is invoked
whether existing installed tooling supports it
whether a new external dependency is needed
whether CI can run it
```

Do NOT add a browser automation dependency in Task 0.

If the requirement cannot be met with current approved dependencies, record it.

---

# 12. No Production Worker Leakage

Even if a local/test headless browser is used, Phase 5 MUST NOT create:

```text
production worker service
queue consumer
RenderJob
credit flow
storage artifact flow
production retry system
production export endpoint
```

Local/test tooling must be clearly non-production.

---

# 13. Encoding Ownership

Freeze which layer owns still-image encoding.

Candidate boundaries to audit:

```text
browser/local-test adapter
validation harness
Scene Renderer
Browser Live Preview
```

Preferred architecture should avoid adding export/encoding responsibility to
Scene Renderer if Scene Renderer is canonically draw-only.

Do not alter Scene Renderer public contract merely to make Phase 5 easier.

---

# 14. Canvas Source

Determine the authoritative image source for validation:

```text
final display Canvas
dedicated validation Canvas
headless browser Canvas
Task 3 target
```

Do not take screenshots of unrelated DOM chrome unless that is explicitly
canonical.

The output must represent renderer pixels, not the development UI around them.

---

# 15. Logical Dimensions

Image output dimensions must be tied to the canonical Scene Graph / renderer
logical dimensions.

No:

```text
DPR multiplication
CSS viewport scaling
Task 7 presentation dimensions
browser window size
```

unless explicitly required by the output contract.

Phase 5 must prove that Task 8 presentation scaling does not alter encoded
logical output size.

---

# 16. Alpha / Background Semantics

Freeze per-format behavior.

Audit:

```text
PNG alpha
WebP alpha if used
JPEG no-alpha behavior
```

Do NOT silently flatten transparent pixels to arbitrary black/white.

If JPEG validation is included, canonical background/flattening ownership must
be explicit.

If no canonical background exists:

that is an implementation blocker for JPEG output validation.

---

# 17. Color / Browser Codec Scope

Do not invent color-management guarantees the current renderer/browser stack
does not own.

Planning must distinguish:

```text
what Phase 5 validates
what is browser/codec implementation behavior
what remains outside V1 guarantee
```

No false cross-browser byte-identical claim.

---

# 18. Resource Readiness

Image output capture must occur only after the existing render Promise and
resource scope semantics say the frame is complete.

Do not:

```text
capture before Task 4 resource preparation finishes
capture stale previous frame
capture while Task 5 generation is superseded
```

Reuse existing controller/render receipt semantics where appropriate.

---

# 19. Animation Time

For animated templates, still-image validation must use an explicit logical
`timeMs`.

No wall-clock-dependent capture.

Required deterministic examples should include:

```text
time 0
mid-animation
exact endpoint if meaningful
```

Use Engine/Task 5 exact-time semantics.

---

# 20. Fixture Ownership

Prefer existing deterministic fixtures from:

```text
Scene Renderer
Browser Live Preview
Task 8 dev integration
```

Do not create a large duplicate fixture catalog.

Planning should identify the minimum representative fixture set.

At minimum audit coverage for:

```text
static
text/font
shape/effect
image
video frame if still validation requires it
device frame
group/nested transforms
transition / two-scene frame
responsive/aspect variant
animation at explicit time
```

Only include categories supported deterministically with current resources.

---

# 21. Binary Golden Policy

Decide whether Phase 5 checks in binary image goldens.

Possible outcomes:

```text
no binary goldens
PNG goldens only
decoded-pixel expected data
generated ephemeral artifacts only
```

Must be explicit.

If binary goldens are checked in:

define:

```text
update command
read-only CI command
review policy
platform/browser stability assumptions
```

Do NOT invent a golden-update workflow without documentation.

---

# 22. Validation Artifact Location

If Phase 5 writes files locally/tests, freeze path ownership.

Requirements:

```text
repository-controlled validation output directory
no arbitrary caller path traversal
no user-controlled absolute path
cleanup policy
not production storage
```

Determine whether outputs are:

```text
temporary only
or
explicit local developer artifacts
```

No ambiguity.

---

# 23. Filesystem Boundary

Browser Live Preview core must remain browser-safe/framework-independent.

If Node filesystem is required for validation artifacts:

put it in a Node/local-test harness layer.

Do NOT import:

```text
fs
path
process filesystem operations
```

into browser-live-preview production source.

---

# 24. Security

Phase 5 local/test harness must preserve:

```text
authorized resources only
no arbitrary network fetch
no active SVG/HTML content
no executable template code
no raw private URL leakage
no unsafe output path
```

Any local filesystem writer must prevent traversal outside the canonical output
root.

---

# 25. Failure Taxonomy

Planning must freeze Phase 5 validation failure categories.

At minimum distinguish:

```text
template compile failure
scene resolve failure
renderer failure
browser/resource failure
encoding failure
decode/validation failure
dimension mismatch
MIME mismatch
pixel/golden mismatch if applicable
filesystem/output failure if applicable
capability failure
```

Do not overload production export errors.

Phase 5 errors are validation-tooling errors, not production RenderJob status.

---

# 26. Public API Boundary

Expected default:

```text
Task 5 should add NO user-facing/public runtime export API.
```

Local/test helpers may live in:

```text
test utilities
scripts
dedicated validation package/module if architecture requires
```

Audit repository conventions.

Do not expose a convenient `exportImage()` API from Browser Live Preview unless
canonical architecture explicitly requires it.

That could accidentally become a production-export bypass.

---

# 27. External Dependency Audit

Inspect current installed tooling.

Determine whether Phase 5 can be implemented with existing:

```text
browser/Next runtime
Canvas APIs
Node
test runner
existing image tools/codecs
```

Do NOT add an external image/browser dependency in Task 0.

If a new dependency appears necessary:

record it as a planning decision/blocker.

---

# 28. CI Audit

Determine whether the final validation path is expected to run:

```text
on every CI
on a dedicated visual/validation command
locally only
both local + CI
```

Do not assume browser/codec availability in CI.

Define exact command ownership later in the Phase 5 plan.

---

# 29. Cross-Platform Stability

Audit Windows/local development and CI behavior.

Do not define a validation oracle that is known to vary across:

```text
OS
browser engine/version
codec implementation
font rasterizer
GPU
```

unless the architecture intentionally pins the environment.

If environment pinning is required, document it.

---

# 30. Font Determinism

Phase 5 image output validation must avoid accidental system-font dependence.

Use:

```text
approved/bundled deterministic font resources
```

where pixel/image output is compared.

If current fixtures use browser/system fallback:

identify whether those fixtures are suitable for image golden validation.

---

# 31. Video Frame Determinism

If Phase 5 validates still output containing video:

freeze whether validation uses:

```text
pre-prepared deterministic frame
existing Task 4 snapshot fake
actual browser video decode
```

Do not claim deterministic cross-platform video decode if not proven.

Video output validation may be excluded from deterministic image golden scope
while keeping resource-path tests elsewhere.

---

# 32. Device Determinism

Device frame assets must be trusted/deterministic if included.

No network dependency.

---

# 33. Effect Determinism

Grain/dot/grid renderer effects already have deterministic semantics.

Audit whether image output validation should include at least one effect case.

No random seed outside frozen renderer behavior.

---

# 34. Transition Determinism

If image output validation includes scene transition frames:

use explicit exact logical time.

No RAF/wall-clock.

---

# 35. Local Validation Interface

Planning must decide the intended developer workflow.

Possible canonical shape to audit:

```text
pnpm <validation-command>
```

that:

```text
renders selected fixtures
validates outputs
optionally writes developer artifacts
returns nonzero on failure
```

Do not implement command yet.

Freeze command naming only after checking repository script conventions.

---

# 36. Update Workflow

If expected images/goldens exist, define explicit update workflow.

Required split:

```text
read-only validation command
explicit update command
```

Never silently rewrite expected artifacts during ordinary tests/CI.

This mirrors the Scene Renderer visual-golden discipline.

---

# 37. Test Scope vs Developer Artifact Scope

Separate:

```text
automated pass/fail validation
developer-inspection output
```

A developer screenshot/output directory is not automatically the test oracle.

---

# 38. Completion Criteria

Phase 5 completion must prove, at minimum:

```text
renderer pixels can be captured/encoded through the approved local/test path
output logical dimensions are correct
selected format(s) are structurally valid
deterministic oracle is stable under the frozen environment
explicit logical time works
resource readiness is respected
validation cannot become production export bypass
security/path boundaries hold
CI/local commands are deterministic and documented
```

Exact format-specific criteria must be frozen by the Phase 5 plan.

---

# 39. Phase 5 Documentation Deliverables

Task 0 should create/update ONLY documentation.

Required new plan:

```text
docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

Required independent review task:

```text
docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md
```

If architecture requires a dedicated canonical document, create:

```text
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
```

ONLY if this matches repository architecture-doc conventions.

If equivalent architecture content belongs in an existing document instead:

use that existing canonical document.

Do not create duplicate authorities.

---

# 40. Phase 5 Task Sequence

The Phase 5 plan must define a complete task sequence BEFORE implementation.

Do not invent an unnecessarily long phase.

The task sequence must cover, as needed:

```text
canonical output contract
local/test capture/encoding foundation
deterministic fixtures/oracle
validation command/tooling
security/path/artifact lifecycle
CI/regression integration
hardening
final audit/closure
```

Task numbers/titles must be exact and dependency ordered.

No Template Studio task belongs in Phase 5.

---

# 41. Mandatory Independent Documentation Review

Before Phase 5 implementation begins:

```text
Phase 5 canonical docs
→ independent documentation review
→ zero Blocker / High / Medium / Low
→ implementation gate opens
```

Follow the successful Phase 4 discipline.

Do NOT write implementation Task 1+ until Phase 5 documentation review is
clean, unless the plan itself defines Task 1 as documentation and Task 2 as the
review gate.

---

# 42. Findings Severity

The Phase 5 documentation review must use:

```text
Blocker
High
Medium
Low
```

Implementation may start only at:

```text
0 / 0 / 0 / 0
```

---

# 43. CURRENT_STATE

After Task 0 planning passes:

record:

```text
Phase 4 — COMPLETE AND CLOSED

Phase 5 — Local/Test Image Output Validation
Status: Documentation / Planning

Implementation not started.

Next action:
Phase 5 independent documentation review
```

Use exact repository style.

---

# 44. docs/index

Add Phase 5 canonical plan/architecture/review docs according to repository
index conventions.

Do not mark implementation docs AVAILABLE before they actually exist if the
index distinguishes planned vs available.

---

# 45. ARCHITECTURE / PRODUCT SPEC Consistency

Audit that Phase 5 docs preserve:

```text
local/test validation
vs
production export pipeline
```

If `ARCHITECTURE.md` or `PRODUCT_SPEC.md` still has wording that could imply
local image validation is a production export path:

record and fix documentation-only ambiguity.

Do not broaden product scope.

---

# 46. No Source/Test Changes

Task 0 MUST NOT modify:

```text
packages/* source
apps/* source
tests
fixtures
package manifests
pnpm-lock.yaml
database
migrations
```

Documentation only.

---

# 47. Pre-Submission Consistency Audit

Before finishing Task 0, independently verify:

```text
phase name
scope
non-goals
architecture ordering
output-format decision
determinism oracle decision
headless/browser decision
encoding ownership
logical dimensions
alpha/background semantics
fixture policy
golden policy
filesystem/artifact policy
security/path policy
dependency policy
CI policy
task sequence
review gate
completion criteria
next-phase boundary
CURRENT_STATE
docs/index
```

No field may remain implementation-significant and ambiguous.

If one remains:

```text
Task 0 incomplete
do not open implementation
```

---

# 48. Documentation Gates

Run:

```text
pnpm format:check
pnpm lint
pnpm security:secrets
docs/index AVAILABLE-target consistency
local documentation-link consistency
```

Run any repository-native docs audit.

No implementation/test/build gate is required unless repository policy mandates
it for docs-only tasks.

---

# Completion Gate

Task 0 is complete only if:

```text
[ ] full Phase 5 audit completed
[ ] all ambiguities collected before editing
[ ] exact Phase 5 goal frozen
[ ] local/test vs production export boundary frozen
[ ] output formats frozen
[ ] encoding owner frozen
[ ] browser/headless ownership frozen
[ ] byte-vs-pixel validation frozen
[ ] logical dimension source frozen
[ ] alpha/background behavior frozen
[ ] cross-platform/browser determinism claims bounded
[ ] font determinism frozen
[ ] video/device inclusion/exclusion frozen
[ ] fixture set policy frozen
[ ] binary golden policy frozen
[ ] artifact directory/cleanup frozen
[ ] path security frozen
[ ] error taxonomy frozen
[ ] public API boundary frozen
[ ] no production export bypass
[ ] external dependency policy frozen
[ ] CI/local workflow frozen
[ ] explicit read-only/update command separation frozen if goldens exist
[ ] Phase 5 task sequence complete
[ ] independent documentation review defined
[ ] implementation gate = 0/0/0/0
[ ] completion criteria complete
[ ] Template Studio remains later
[ ] production render infrastructure remains later
[ ] CURRENT_STATE synchronized
[ ] docs/index synchronized
[ ] architecture/product docs consistent
[ ] no source/test/manifest/lockfile changes
[ ] documentation gates pass
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

## Recovered Canonical Order

Confirm:

```text
Browser Live Preview
→ Local/Test Image Output Validation
→ Template Studio
→ Production Render Infrastructure
```

## Full Phase 5 Audit

List ALL implementation-significant ambiguities found before edits.

## Phase 5 Goal

State exactly what Phase 5 validates.

## Explicit Non-Goals

## Output Formats

Report exact local/test formats in scope.

## Encoding / Execution Environment

Report encoding owner and browser/headless decision.

## Determinism Oracle

Report:

- byte vs pixel vs structural checks,
- format-specific behavior,
- cross-platform/browser assumptions,
- relationship to Phase 3 command-trace goldens.

## Dimensions / Alpha / Color

## Fixtures / Resources

## Artifact / Filesystem Policy

## Security / Failure Taxonomy

## Public API Boundary

Confirm whether Phase 5 adds any user-facing/public runtime API.

## Dependencies

State expected external dependency policy.

## CI / Developer Workflow

Report planned validation/update command separation.

## Phase 5 Task Sequence

List exact planned Task numbers and titles.

## Independent Documentation Review

Confirm review file/gate and `0/0/0/0` requirement.

## Documentation Status

Report created/updated canonical files, CURRENT_STATE and docs/index.

## Gates

## Known Issues

For successful Task 0:

```text
None within Phase 5 planning/documentation scope.
```

## Final Decision

Use exactly one:

**Phase 5 planning complete. Run the Phase 5 independent documentation review before implementation.**

or:

**Phase 5 planning incomplete. Do not begin implementation.**

Do not begin Phase 5 implementation automatically.
