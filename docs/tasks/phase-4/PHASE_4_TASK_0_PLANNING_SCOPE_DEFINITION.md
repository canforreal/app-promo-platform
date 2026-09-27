# Codex Task — Phase 4 / Task 0
## Planning & Canonical Scope Definition

Phase 3 — Scene Renderer is COMPLETE and CLOSED.

Final Phase 3 verified baseline:

```text
Scene Graph:
1.1

Scene Renderer:
21 test files
344 tests passed

Template Engine:
419 tests passed

Template Schema:
470 tests passed

Repository:
1328 tests passed

Visual Regression:
10 fixtures
10 JSON goldens
21 assertions

Typecheck:
17/17 workspaces

Build:
17/17 workspaces

Final Phase 3 unresolved findings:
Blocker: 0
High:    0
Medium:  0
Low:     0
```

Canonical Phase 3 closure document:

```text
docs/plans/PHASE_3_COMPLETION_AUDIT.md
```

Phase 4 scope has NOT yet been canonically defined.

This task defines the next phase before any implementation begins.

Do NOT implement Phase 4 functionality.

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
8. `docs/plans/PHASE_3_COMPLETION_AUDIT.md`
9. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
10. `docs/architecture/SCENE_ENGINE.md`
11. `docs/architecture/SCENE_RENDERER.md`
12. `docs/architecture/PROVIDERS.md`
13. `docs/architecture/DATABASE.md`
14. `docs/security/SECURITY.md`
15. `docs/operations/BACKUP_RESTORE.md`
16. every existing roadmap/phase-plan document under `docs/plans/`
17. any existing document explicitly mentioning:
    - Phase 4
    - render worker
    - Headless Chromium
    - FFmpeg
    - export pipeline
    - RenderJob
    - CreditReservation
    - storage
    - render queue
    - production rendering

Do not inspect unrelated product/UI implementation unless a planning dependency requires it.

---

# 0. Mandatory Preflight

Before editing any plan, determine whether the repository ALREADY contains a canonical Phase 4 title/scope.

Search active documentation for:

```text
Phase 4
PHASE_4
next phase
next canonical phase
Headless Chromium
render worker
production rendering
render/export pipeline
```

There are two valid outcomes.

## Outcome A — Existing canonical Phase 4 exists

If an explicit Phase 4 title/scope already exists:

```text
do not rename it
do not replace it
do not invent a competing plan
```

Use and refine the existing canonical phase.

## Outcome B — No canonical Phase 4 exists

Create a Phase 4 plan only after deriving the next dependency-safe phase from existing architecture/product documents.

Do NOT choose a phase merely because it sounds logical.

---

# 1. Planning Principle

The next phase must follow dependency order.

Phase 3 delivered:

```text
ResolvedSceneGraphV1
→ deterministic Canvas 2D Scene Renderer
```

The next phase must consume this completed boundary rather than reopening it.

Do NOT plan work that duplicates:

```text
Template Schema
Scene Engine
Scene Renderer
```

unless a genuine architectural blocker is discovered.

---

# 2. Evidence-Driven Scope Selection

Determine the next phase from existing repository evidence.

Potential downstream topics may include:

```text
Headless Chromium host
production render worker
render queue integration
image export
video frame rendering
FFmpeg encoding
storage integration
RenderJob lifecycle
CreditReservation lifecycle
export validation
download artifacts
```

These are CANDIDATES only.

Do not include any candidate unless supported by existing canonical product/architecture docs.

---

# 3. No Scope Guessing

Do NOT infer that Phase 4 must be:

```text
Headless Chromium
FFmpeg
render worker
```

unless repository documents support that ordering.

If multiple plausible next phases exist and the repository does not resolve precedence:

```text
STOP.
Report a Roadmap Blocker.
Do not invent precedence.
```

---

# 4. Dependency Graph

Create a concise dependency graph from current architecture showing:

```text
what is complete
what consumes Phase 3
what must exist before later systems
```

At minimum distinguish:

```text
Template Schema
Template Engine
Scene Renderer
browser/headless renderer host
image export
video export
FFmpeg
render worker
queue
storage
billing/credits
API/UI
```

Only include components supported by existing docs.

---

# 5. Phase Boundary Rule

A good phase must have:

```text
one coherent architectural objective
clear inputs
clear outputs
clear non-goals
clear public/internal boundaries
finite tasks
independent completion audit
```

Do not make Phase 4 a catch-all for every remaining product feature.

---

# 6. V1 Feature Freeze

Respect existing V1 freeze.

Do NOT add:

```text
3D
new Scene Graph node types
new transition types
new effects
new editor feature families
new pricing model
new auth provider
new output format beyond current product contract
```

unless already canonical.

---

# 7. Preserve Phase 3 Contracts

Phase 4 planning MUST treat these as frozen dependencies:

```text
Scene Graph version 1.1
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
SceneRendererResourceProviderV1
SceneRendererSurfaceFactoryV1
Deterministic Canvas Command-Trace Golden
```

Any proposed change to them is a planning blocker requiring explicit architecture amendment.

Do not silently include such changes in Phase 4.

---

# 8. Browser/Headless Boundary

If existing docs support browser/headless integration as next phase, define the boundary carefully:

```text
Scene Renderer remains browser-first core
headless host adapts environment
host must not reimplement renderer semantics
```

The host may provide:

```text
Canvas
resource provider
surface factory
font/media readiness
```

only if canonical docs support it.

Do not let the host recompute Scene Engine semantics.

---

# 9. FFmpeg Boundary

If FFmpeg belongs in the next phase or a later phase, document exact ownership.

FFmpeg must never become the Scene Renderer.

It may only consume deterministic rendered frames/audio inputs according to future export architecture.

Do not merge Canvas rendering and encoding responsibilities without canonical evidence.

---

# 10. Production Render Pipeline

If repository architecture already specifies production render sequence, preserve it exactly.

Previously documented conceptual flow may resemble:

```text
validate/auth/project/template/export/entitlement/credit
→ transaction RenderJob + CreditReservation
→ queue
→ worker
→ renderer / FFmpeg
→ storage
→ consume/release
```

Re-read actual docs and use ONLY the canonical version.

Do not treat this conceptual reminder as authority over repository files.

---

# 11. Credits / Billing Boundary

If the next phase touches production rendering:

determine whether:

```text
CreditReservation
reserve
consume
release
```

belongs in the same phase or a later integration phase.

Do not mix billing into low-level renderer-host work unless dependency/order docs require it.

---

# 12. Queue Boundary

Determine whether Phase 4 should include:

```text
queue contracts only
worker execution
or neither
```

based on repository architecture.

Do not add queue implementation merely because production rendering eventually needs it.

---

# 13. Storage Boundary

Determine whether output artifact storage belongs in Phase 4.

If not necessary to validate the next architectural layer, defer it explicitly.

---

# 14. Image vs Video Export

Current product supports:

```text
PNG
JPG
WebP
MP4
```

Planning must distinguish:

```text
still-image rendering/export
video frame rendering
video encoding
```

Do not treat these as one operation unless architecture does.

---

# 15. Quality / Resolution Contract

If next phase covers export, capture existing canonical:

```text
720
1080
4K
30 fps
60 fps
```

rules only where already documented.

Do not invent codec/bitrate/color-space settings without source support.

Any missing encoding decision should become a documentation blocker/task rather than guessed implementation.

---

# 16. Store Export Validation Boundary

Existing architecture says Store Validator applies only to store exports.

If Phase 4 touches exports, decide whether Store Validator:

```text
belongs in Phase 4
is consumed as an existing/future dependency
or is explicitly deferred
```

based on docs.

Do not broaden it to social exports.

---

# 17. Resource Provider Evolution

If browser/headless integration needs concrete provider implementations:

plan them as adapters implementing existing:

```text
SceneRendererResourceProviderV1
```

Do NOT modify provider interface unless a real blocker is found.

---

# 18. Surface Factory Evolution

Likewise, concrete browser/headless surface support must implement existing:

```text
SceneRendererSurfaceFactoryV1
```

No Scene Renderer public contract redesign.

---

# 19. Real Browser Pixel Regression

Phase 3 explicitly deferred browser-pixel regression.

If a browser/headless host becomes part of Phase 4, evaluate whether this is the appropriate phase to introduce:

```text
pinned browser runtime
real deterministic fonts
deterministic media fixtures
browser pixel/PNG regression
```

Do NOT automatically include it.

The plan must state:

```text
included
or
deferred
```

with dependency rationale.

---

# 20. Dependency Policy

Planning should prefer existing repository dependencies.

Do NOT install anything during Task 0.

If a future Phase 4 task likely requires a new dependency, record it as:

```text
candidate dependency requiring task-level approval
```

not as already approved.

---

# 21. Security Planning

Phase 4 plan must identify relevant security boundaries from `SECURITY.md`.

Depending on scope, consider:

```text
untrusted template/project inputs
browser process isolation
file path safety
media decoding
FFmpeg argument safety
temporary files
storage keys
signed URLs
queue payload validation
SSRF
local file access
resource exhaustion
zip/path traversal if applicable
```

Only include relevant items.

---

# 22. Determinism Planning

Any next rendering layer must preserve:

```text
same resolved graph
same resources
same export configuration
→ reproducible renderer behavior
```

Document what additional nondeterminism the new layer could introduce.

Examples only if relevant:

```text
browser version
font files
media decoder
FFmpeg version
codec settings
frame stepping
```

---

# 23. Performance Planning

Do not define wall-clock SLAs without existing product requirements.

Prefer structural limits:

```text
frame count
resolution
duration
fps
memory/surface count
concurrency
file size
```

where repository docs already define them.

---

# 24. Failure Semantics Planning

The Phase 4 plan must identify likely failure domains and ownership.

Examples if in scope:

```text
browser startup failure
page/context failure
resource readiness failure
frame render failure
encoder failure
storage failure
worker cancellation
timeout
queue retry
```

Do not invent public error codes during planning unless an existing contract already defines them.

---

# 25. Cancellation Planning

If next phase introduces long-running jobs, explicitly determine where cancellation belongs.

Do not reuse Scene Renderer `AbortSignal` semantics blindly for distributed jobs.

Scene Renderer cancellation remains local renderer behavior.

---

# 26. Retry Planning

If worker/queue becomes in scope, distinguish:

```text
retryable infrastructure failure
deterministic render/input failure
billing/credit cleanup
```

but only at planning level.

No implementation.

---

# 27. Artifact Retention

Existing product retention includes:

```text
raw/orphan assets: 30 days
final render: 7 days
active working assets retained
```

If relevant to next phase, preserve those rules.

Do not reinterpret retention.

---

# 28. Phase 4 Deliverables

The final Phase 4 plan must define:

```text
objective
architecture boundary
inputs
outputs
task list
acceptance gates
security gates
test strategy
completion audit
explicit non-goals
```

---

# 29. Task Count

Choose a finite task count based on actual architecture.

Do NOT force Phase 4 to have 10 or 11 tasks merely because Phase 3 did.

Use the minimum coherent number.

Each task should be independently reviewable.

---

# 30. Task Naming

Task names must describe architectural deliverables rather than vague activity.

Good pattern:

```text
Package & Contracts
Host Environment
...
Final Audit & Phase Closure
```

Do not use meaningless:

```text
More Rendering
Miscellaneous
Polish
Other
```

---

# 31. Documentation Blocker Tasks

If planning discovers unresolved architecture choices necessary before implementation, place documentation-amendment tasks BEFORE implementation tasks.

Examples if genuinely missing:

```text
encoding contract
browser pinning
frame timing
output dimensions
resource resolution
artifact ownership
```

Do not leave blockers hidden inside implementation tasks.

---

# 32. Final Audit Task

Phase 4 plan MUST end with an independent:

```text
Final Audit & Phase Closure
```

task or repository-equivalent closure task.

Closure requires zero unresolved severity findings.

---

# 33. Completion Severity Model

Reuse Phase 3-style closure categories unless repository has another canonical standard:

```text
Blocker
High
Medium
Low
```

Phase closure only at:

```text
0 / 0 / 0 / 0
```

---

# 34. Test Strategy

Define test levels appropriate to the chosen Phase 4 scope.

Possible categories only where relevant:

```text
unit
contract
integration
determinism
security
resource lifecycle
process lifecycle
visual/pixel
encoding
artifact validation
failure/retry
```

Do not create tests for out-of-scope components.

---

# 35. Existing Gate Preservation

Phase 4 work must preserve all prior gates:

```text
Template Schema tests
Template Engine tests
Scene Renderer tests
Scene Renderer visual command-trace goldens
repository format
lint
typecheck
test
build
secret scan
dependency audit
package/import boundaries
```

The Phase 4 plan must state these remain regression gates.

---

# 36. No Phase 3 Reopening

Do not create Phase 4 tasks whose normal implementation edits Phase 3 core semantics.

Adapters/integrations may consume Phase 3 public API.

If a Phase 3 change appears required:

```text
mark as Architecture Blocker
do not silently plan around it
```

---

# 37. Naming the Phase

After evidence review, choose the Phase 4 title.

The title must reflect ONE coherent objective.

Examples are NOT instructions:

```text
Production Render Host
Export Pipeline Foundation
Headless Render Runtime
```

Use only the title supported by repository evidence.

---

# 38. Phase 4 Plan File

If no canonical Phase 4 plan exists, create:

```text
docs/plans/PHASE_4_<CANONICAL_SLUG>.md
```

Use uppercase repository naming conventions.

Do not create multiple competing Phase 4 plan files.

---

# 39. Phase 4 Task Directory

Create:

```text
docs/tasks/phase-4/
```

only if repository conventions expect task-file tracking.

During Task 0, create ONLY the planning task file if it is not already tracked.

Do NOT pre-create every future Task 1..N implementation prompt unless repository convention explicitly does so.

The plan may enumerate them.

---

# 40. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

only after Phase 4 plan is coherent.

Record:

```text
Phase 3 — COMPLETE
Phase 4 — PLANNED / NOT STARTED
```

with exact canonical Phase 4 title.

Next action:

```text
Phase 4 Task 1 — <canonical title>
```

Do not mark Task 1 started.

---

# 41. docs/index.md

Add the Phase 4 plan to `docs/index.md` if repository convention indexes active plans.

Use appropriate status:

```text
PLANNED
```

or repository-equivalent.

---

# 42. ARCHITECTURE.md

Do NOT rewrite architecture during planning unless a missing cross-component boundary must be documented for the Phase 4 plan to be implementable.

If a new architecture decision is required rather than merely documented from existing evidence:

STOP and report a Planning Blocker.

---

# 43. PRODUCT_SPEC.md

Do not expand product scope.

If Phase 4 plan exposes a missing product decision:

record the blocker.

Do not invent a value.

---

# 44. Decision Register

The Phase 4 plan should include a concise section:

```text
Canonical Decisions Reused
```

listing decisions inherited from Phases 0–3.

It should also include:

```text
New Decisions Introduced By This Plan
```

This second list should preferably be empty or limited to scope/ownership decisions directly supported by existing docs.

---

# 45. Open Questions

A Phase 4 plan is implementation-ready only if:

```text
Open implementation-blocking questions = 0
```

Non-blocking later-product questions may be listed separately but must not affect Task 1.

---

# 46. Planning Risk Register

Include concise Phase 4 risks only if relevant:

```text
determinism
resource exhaustion
external process safety
browser drift
encoder drift
storage lifecycle
job retry/idempotency
credit leakage
```

Tie each risk to a planned task/gate.

---

# 47. No Code Changes

Task 0 MUST NOT modify:

```text
packages/*
apps/*
services/*
workers/*
migrations/*
package.json
pnpm-lock.yaml
```

unless the repository stores only documentation metadata in a package manifest, which is unlikely.

Expected:

```text
documentation only
```

---

# 48. No Dependency Changes

Expected:

```text
new dependencies: none
```

---

# 49. Documentation Validation

Run repository-supported documentation formatting/lint checks.

If normal repository gates are cheap and standard, run them.

At minimum:

```text
format check
documentation link/index consistency if available
```

Do not claim implementation tests prove the plan.

---

# 50. Planning Self-Audit

Before completion, independently ask:

```text
Does Phase 4 reopen Phase 3?
Is the phase too broad?
Are dependencies ordered?
Are any implementation blockers hidden?
Does every task have a concrete output?
Are security/determinism gates represented?
Is there a final independent audit?
Is Task 1 truly executable without another architecture decision?
```

If not:

do not mark planning complete.

---

# Completion Gate

Phase 4 Task 0 is complete only if:

```text
[ ] existing Phase 4 references searched
[ ] existing canonical Phase 4 reused if present
[ ] no competing phase plan created
[ ] next-phase dependency graph documented
[ ] phase objective coherent
[ ] phase title evidence-based
[ ] inputs defined
[ ] outputs defined
[ ] public/internal boundaries defined
[ ] Phase 3 contracts treated as frozen
[ ] V1 feature freeze preserved
[ ] task list finite and dependency ordered
[ ] documentation blockers placed before implementation tasks
[ ] security strategy defined
[ ] determinism strategy defined
[ ] performance/bounded-work strategy defined
[ ] test strategy defined
[ ] prior regression gates preserved
[ ] explicit non-goals defined
[ ] final audit task included
[ ] open implementation-blocking questions = 0
[ ] no production implementation started
[ ] no dependencies added
[ ] Phase 4 plan file created/updated
[ ] CURRENT_STATE updated
[ ] docs/index updated if required
[ ] Task 1 identified but not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Existing Roadmap Evidence

Report every existing source that materially determined Phase 4 scope.

## Canonical Phase 4

Report:

```text
Title:
Objective:
Status: PLANNED / NOT STARTED
```

## Why This Phase Is Next

Explain dependency ordering from completed Phase 3 to Phase 4.

## Architecture Boundary

Report:

- Phase 4 inputs,
- Phase 4 outputs,
- consumed frozen Phase 3 contracts,
- components explicitly not owned by Phase 4.

## Task Plan

List every Phase 4 task in order with a one-sentence deliverable.

## Security / Determinism / Performance

Summarize planned gates.

## Test Strategy

Summarize planned unit/integration/regression/security gates.

## Explicit Non-Goals

List excluded work.

## Open Questions

State exactly:

```text
Implementation-blocking open questions: 0
```

or list blockers and do NOT mark planning complete.

## Phase 3 Contract Status

Confirm Scene Graph 1.1 and Phase 3 renderer contracts remain frozen and unchanged.

## Code / Dependencies

State exactly if true:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report:

- Phase 4 plan path,
- CURRENT_STATE update,
- docs/index update,
- identified next Task 1.

## Known Issues

List real planning issues only.

## Final Decision

Use exactly one:

**Phase 4 planning complete. Phase 4 Task 1 may begin.**

or:

**Phase 4 planning incomplete. Do not begin Phase 4 implementation.**

Do not begin Phase 4 Task 1 automatically.
