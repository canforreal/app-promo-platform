# Codex Task — Phase 6 Task 0: Template Studio Architecture & Implementation Plan Preparation
## Documentation-first preparation only — no Template Studio implementation

## Purpose

Prepare the canonical architecture and implementation plan for the next product phase:

```text
Phase 6 — Template Studio
```

This task is documentation-only.

It must create the architecture and dependency-ordered implementation plan required before any
Template Studio production implementation begins.

The repository baseline has completed and closed Phase 5:

```text
Phase 5 — Local/Test Image Output Validation — COMPLETE AND CLOSED
```

Final Phase 5 closure commit:

```text
dfe91d7cd01fd6a5a8a8163570b63f3453d8726e
```

Hosted CI #10:

```text
run id = 36437899196
run number = 10
conclusion = SUCCESS
```

The next implementation phase MUST NOT start until Template Studio architecture and its
pre-implementation review are clean.

This task must NOT implement Template Studio.

Do NOT create editor React components.
Do NOT create API endpoints.
Do NOT add database migrations.
Do NOT add dependencies.
Do NOT modify Template Schema, Engine, Renderer, Browser Live Preview, or Phase 5 runtime behavior.
Do NOT start Template Factory.
Do NOT start production Render Pipeline.
Do NOT commit or push automatically.

---

# 1. Required source-of-truth reading order

Read first:

```text
AGENTS.md
docs/index.md
docs/plans/CURRENT_STATE.md
ARCHITECTURE.md
docs/product/PRODUCT_SPEC.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/architecture/SCENE_ENGINE.md
docs/architecture/SCENE_RENDERER.md
docs/architecture/LIVE_PREVIEW.md
docs/plans/PHASE_5_COMPLETION_AUDIT.md
docs/security/SECURITY.md
docs/architecture/DATABASE.md
docs/architecture/PROVIDERS.md
```

Then inspect the actual current public contracts and package state required to design the phase,
including at minimum:

```text
packages/template-schema/**
packages/template-engine/**
packages/scene-renderer/**
packages/browser-live-preview/**
packages/component-library/**
packages/device-library/**
packages/auth/**
apps/web/**
apps/api/**
```

Read only additional documents/files that are concretely needed.

Do not treat PLANNED future documents as repository defects merely because they do not exist.

---

# 2. Baseline facts that must remain true

The architecture must preserve the completed technical chain:

```text
Template Schema
→ Template Engine
→ Scene Renderer
→ Browser Live Preview
→ Local/Test Image Output Validation
→ Template Studio
→ Production Render Infrastructure
```

Template Studio must author valid declarative Template Schema data.

It must NOT create a second render/layout/animation engine.

It must NOT bypass Template Schema validation.

It must NOT introduce arbitrary executable code.

It must NOT redefine completed lower-layer timing/render semantics.

The completed Phase 1–5 public contracts are inputs to Template Studio architecture, not an
invitation to redesign them.

If the required Studio design cannot be expressed without changing a completed lower-layer public
contract:

```text
STOP
record the exact blocking contract
do not silently modify the lower layer
```

---

# 3. Product boundary

The canonical product specification establishes that Template Studio is an advanced authoring tool
for:

```text
administrators
authorized Template Editors
```

It is NOT the simple customer-facing Live Editor.

The customer-facing Live Editor remains intentionally limited to template-exposed fields.

Template Studio V1 must cover the documented authoring capabilities, including:

```text
canvas
layers
property editing
timeline
keyframes
easing
responsive variants
masks
blur
glow
gradient where representable by the canonical schema/product contract
shape layers
text layers
image layers
video layers
device layers
reusable components
animation presets
transitions
autosave
undo/redo
version history
```

A professional 3D editor remains outside V1.

Do not silently add a general-purpose design/video editor feature set.

---

# 4. Schema-authoring boundary

Template Schema v1 remains the canonical persisted render document.

The architecture must explicitly preserve these facts:

```text
schemaVersion = "1.0"
TemplateV1 is strict declarative JSON
no arbitrary JS/TS/functions/HTML/scripts/shaders/path expressions
1 MiB persisted JSON limit
published projects bind to exact templateId + templateVersion
unknown fields fail
Template Studio must persist required layer id/type/transform explicitly
```

The Studio must use the canonical:

```text
parseTemplateV1()
validateTemplateV1()
```

boundary or the exact current public equivalent.

Do not define an alternate Studio-only renderer schema that bypasses TemplateV1.

---

# 5. Editor-only metadata boundary

Template Schema explicitly states that editor-specific state is outside Template Schema
persistence.

Reusable components are authoring-library entities.

Template Studio expands an exact reusable-component version to concrete canonical layers before
TemplateV1 persistence.

Runtime component dependencies are forbidden.

Optional component provenance belongs to separate editor metadata.

The new architecture MUST define an explicit editor-metadata boundary for data such as, where
needed:

```text
editor selection
panel state
viewport state
authoring provenance
component insertion provenance
draft-only metadata
history metadata
autosave metadata
collaboration/concurrency metadata if V1 needs it
```

The document must make clear which values:

```text
A. belong to canonical TemplateV1
B. belong to persisted Studio/editor metadata
C. are ephemeral browser UI state
D. belong to server/database records
```

Do not let editor UI state leak into TemplateV1 unknown fields.

---

# 6. Draft, save, validation, and publication model

The architecture MUST define one unambiguous authoring lifecycle.

At minimum resolve:

```text
new draft creation
draft loading
local working state
dirty state
explicit save
autosave
validation before persistence
validation before review
admin review
review/polish
published immutable version
editing after publication
new version creation
existing-project version stability
```

Preserve the product publication flow:

```text
Draft
→ Automated QA
→ Admin Review
→ Review & Polish
→ Published
```

No direct automatic publication in V1.

Published template versions must be immutable.

Editing a published template must never silently mutate an existing published version.

Existing projects remain bound to their selected exact version.

The architecture must define whether a mutable draft has:

```text
draft ID
template ID
working revision/version token
published version relationship
```

using the repository's existing domain conventions where possible.

Do not invent database tables before inspecting `DATABASE.md` and current persistence code.

---

# 7. Concurrency and lost-update protection

Autosave/version-history design MUST define a concrete lost-update strategy.

The architecture must address at minimum:

```text
two browser tabs editing the same draft
stale save request
out-of-order autosave response
retry after network failure
reopening an older browser state
publishing while another stale editor is open
```

Use an explicit optimistic-concurrency/version/revision contract or another equally deterministic
repository-compatible mechanism.

Client-side last-write-wins without server verification is not acceptable for admin authoring.

Do not choose hidden silent conflict resolution.

---

# 8. Autosave contract

The architecture must define:

```text
what constitutes a dirty mutation
when autosave may run
what autosave sends
what response proves
how autosave failure is surfaced
what happens while another save is in flight
how a newer local change is protected from an older response
how retry works
whether explicit Save is still available
```

Do not make autosave correctness depend on a magic debounce duration.

A debounce may be an implementation detail, but correctness must come from revision/ownership
semantics.

If a concrete debounce value is frozen, document it as UX scheduling only, not consistency
authority.

---

# 9. Undo / redo contract

Define one canonical undo/redo model for V1.

It must specify:

```text
what mutations create history entries
what does not create history entries
transaction/grouping boundary
undo order
redo invalidation after a new edit
history bound
interaction with autosave
interaction with server revisions
interaction with scene/layer deletion
interaction with component insertion
interaction with responsive variants
interaction with timeline/keyframes
```

Undo/redo is an authoring-state feature.

It must not mutate immutable published history.

Undoing locally must not be confused with restoring a historical published template version.

---

# 10. Version history contract

Version history is distinct from undo/redo.

Define:

```text
draft revision history
published template versions
restore/duplicate-from-history behavior
immutable publication records
who may create a new published version
audit-log relationship
```

A historical published version must never be rewritten in place.

If V1 does not retain every autosave as a user-visible history entry, state exactly what is retained.

Do not use vague "version history exists" wording.

---

# 11. RBAC and admin security

Template Studio is an administrative surface.

The architecture must use server-side authorization.

The product defines granular RBAC with roles including:

```text
Super Admin
Template Editor
Support
Finance
```

Do not infer that all admin roles may edit/publish templates.

The architecture must define permission capabilities rather than hard-coding a single UI role check.

At minimum separate permissions such as:

```text
template draft read
template draft create
template draft edit
template review
template publish
template version create
component read/use
component manage
device read/use
device manage
font/asset library read/use where relevant
```

Exact permission naming is an architecture decision and must be documented consistently.

Critical publication actions must create append-only audit records.

Admin 2FA/re-auth requirements remain governed by the security architecture.

Do not rely on hidden buttons for authorization.

---

# 12. Studio route and web boundary

Define the web ownership boundary.

The architecture must establish:

```text
admin-only route/surface location
server authorization gate
client editor boundary
loading/error/not-authorized states
browser-only APIs ownership
same-origin API calls
```

Do not implement the route in this task.

Do not reuse the development-only `/dev/live-preview` route as Template Studio.

Do not expose Phase 5 private validation routes/bridges to Studio.

---

# 13. Preview integration

Template Studio must reuse Browser Live Preview.

The architecture must define the editor-to-preview flow.

The intended dependency shape is:

```text
Studio working document
→ canonical TemplateV1 validation/normalization boundary
→ Template Engine
→ Browser Live Preview
```

Do NOT:

```text
draw editor preview with custom React/CSS geometry
create a parallel Canvas renderer
create a second timing engine
reimplement transition interpolation
reimplement responsive resolution
```

Selection overlays, handles, rulers, guides, snapping UI, and authoring chrome may be DOM/UI
overlays, but the rendered template image must remain owned by the existing preview/render stack.

Define how the overlay coordinate system maps to the logical Canvas without changing Canvas
backing dimensions or Scene Graph semantics.

---

# 14. Canvas authoring interaction

Document the V1 editor Canvas interaction contract.

At minimum define:

```text
selection
multi-select: supported or explicitly not supported in V1
move
resize
rotation
anchor behavior
z-order/layer order
locked layer behavior
visible layer behavior
group interaction
zoom/pan
snap/guides: supported or explicitly deferred
keyboard nudging if included
responsive/aspect-variant editing
```

All authoring mutations must produce values valid under Template Schema constraints.

Define how invalid intermediate pointer movement is handled:

```text
clamp for transient UI only?
reject?
preview transient state then validate on commit?
```

Do not silently persist invalid schema values.

The architecture must distinguish:

```text
transient gesture state
committed editor working state
persisted draft state
```

---

# 15. Layer panel model

Document layer-panel semantics using existing TemplateV1 scene/layer/group rules.

Resolve:

```text
scene selection
layer ordering
zIndex vs layers[] ordering
equal-zIndex ordering
rename
visibility
editor lock flag
duplicate
delete
group membership
nested groups
global unique layer IDs
```

Preserve canonical renderer ordering:

```text
lower zIndex draws first
higher zIndex later
equal zIndex uses scene layers[] array order
```

Do not introduce a hidden contradictory ordering model.

Remember:

```text
locked is editor control, not authorization
```

---

# 16. Property editing model

Define property editors from the existing eight canonical layer variants and their strict fields.

The architecture should prefer schema-driven/editor-config-driven controls rather than scattering
independent validation rules through React components.

Document ownership for:

```text
transform
opacity
active range
text/font fields
image/video sources
device dependency and screen source
shape fields
card fields
effects
group children
theme bindings
input bindings
```

Do not duplicate canonical schema validation.

UI affordances may constrain entry earlier, but final authority remains canonical validation.

---

# 17. Timeline / keyframe model

Template Studio must map exactly to the canonical timing semantics.

Preserve:

```text
scene-local integer milliseconds
no persisted FPS/frame indices
keyframes strictly ascending
unique timeMs
one animation track per animatable property
animatable properties =
x, y, scaleX, scaleY, rotationDeg, opacity, blur
canonical easing =
linear, easeIn, easeOut, easeInOut
```

Document:

```text
playhead
scene timeline
transition overlap visualization
activeRange visualization/editing
track creation/removal
keyframe creation/move/delete
property-track uniqueness
endpoint behavior
timeline selection
```

Do not invent additive/blended animation semantics.

Do not invent arbitrary cubic-bezier or spring persistence in V1.

Animation presets are authoring conveniences that expand into concrete canonical tracks.

---

# 18. Scene and transition editing

Define:

```text
scene create
scene duplicate
scene reorder
scene delete
scene duration editing
adjacent transition creation/edit/delete
transition overlap presentation
validation after scene reorder/delete
```

Preserve Template Schema transition constraints.

The Studio must not silently repair invalid transition/timing data without a documented user-facing
operation.

---

# 19. Responsive/aspect variant editing

Canonical aspect variants are:

```text
portrait
square
landscape
```

The architecture must define how the editor switches between:

```text
base composition
aspect variants
```

and how it visually communicates:

```text
base-inherited value
variant override
reset-to-base
```

Only fields allowed by `AspectVariantV1` may be overridden.

Do not allow variant editing to mutate forbidden fields such as:

```text
layer type
binding
dependency
animation
content
z-index
active range
```

unless the canonical schema is explicitly changed in a future separately reviewed phase.

---

# 20. Duration variants

Define the authoring UX/architecture for duration variants.

Preserve:

```text
complete sceneDurationsMs map
no partial fallback
transition durations are not automatically rescaled
all timing constraints revalidate
```

The architecture must define whether V1 Studio creates/edits/deletes duration variants directly.

If supported, define how invalid variant timing is surfaced and corrected.

Do not auto-normalize canonical timing behind the author's back.

---

# 21. Reusable component authoring/use boundary

`packages/component-library` currently exists as a workspace marker with product behavior deferred.

Do not implement it in this task.

Architecture must define the future Template Studio integration boundary.

Required rule:

```text
select exact component version
→ expand to concrete canonical TemplateV1 layers
→ optionally persist editor provenance separately
→ renderer/runtime never requires the component library
```

Resolve:

```text
ID collision handling
grouping of inserted layers
placement transform
component version pinning
component provenance
what happens if a newer component version is published
```

Existing templates must remain stable.

Do not use mutable "latest" component references in persisted render data.

---

# 22. Device Library boundary

`packages/device-library` currently exists as a workspace marker with product behavior deferred.

Template Schema already persists exact-version device dependencies.

Architecture must define:

```text
Studio browsing/selecting approved devices
exact version insertion
deviceDependency creation/update
screen source binding
future newer device version behavior
```

Do not make an existing template follow a newer device version automatically.

Do not implement Device Library management in this task unless the future Phase 6 plan explicitly
assigns a later task after independent review.

---

# 23. Fonts/assets/media boundary

Template Studio authoring must use approved/authorized resources.

Document how the Studio references:

```text
approved font dependencies
approved assets
image/video bindings
device resources
```

Do not store arbitrary remote URLs or local filesystem paths in TemplateV1.

Uploaded user media behavior belongs to the customer/project flow unless explicitly needed for
admin template authoring.

Do not silently expand Studio scope into full media-library implementation.

---

# 24. Theme tokens and inputs authoring

Define authoring for:

```text
core theme tokens
custom theme tokens
input definitions
input constraints
binding fields
default values
```

Preserve semantic token usage.

The Studio must allow template authors to expose controlled end-user editability without turning
the customer Live Editor into a freeform layout editor.

Document how a Studio author marks a value as:

```text
static
input-bound
theme-bound
```

where supported by the existing schema.

---

# 25. Template metadata / catalog fields

Define ownership for editing:

```text
template name
description
locale
category/subcategory
tags
access tier
template version/draft identity
canvas
```

Catalog existence and authorization are application-level concerns, not Template Schema structural
validation.

The architecture must distinguish:

```text
schema structural validation
application/catalog validation
publication QA
```

---

# 26. QA / review boundary

Template QA exists before publication.

The architecture and plan must define integration points for checks such as:

```text
schema validity
text overflow
overlap
safe areas
missing dependencies
broken media
animation timing
contrast/readability
flashing risk
accessibility
similarity
test render
```

Do NOT implement Template Factory or a full QA system in Task 0.

Separate:

```text
checks already available from current completed packages
checks that belong in later Template Studio tasks
checks that belong to future Template Factory
checks that belong to production rendering
```

No publication may bypass required checks merely because the UI says valid.

---

# 27. Persistence / API / database boundary

Inspect the existing database/API architecture before documenting persistence.

The architecture must define server-owned operations for at minimum:

```text
create draft
load draft
save draft with concurrency token
list/version history
submit for review
review state transition
create new version from published template
publish approved immutable version
```

Do not invent actual endpoint paths merely for appearance.

If exact endpoint naming is not needed for architecture, define request/response responsibilities
and authorization instead.

If new database tables/migrations will be required in Phase 6, the implementation plan must assign
them to a later explicit task with migration tests and rollback/recovery consideration.

Do not create migrations in Task 0.

---

# 28. Audit logging

Critical actions must be append-only audited.

At minimum plan audit events for:

```text
template publish
template unpublish/hide if supported by existing product rules
review approval/rejection
new published version creation
critical component/device management when those are in scope
```

Do not invent mutable audit history.

---

# 29. Error and diagnostic model

Define safe user-facing/editor error domains for:

```text
invalid authoring input
canonical schema validation
application/catalog validation
save conflict
save/network failure
authorization
resource unavailable
preview failure
publication-gate failure
```

Errors must not expose:

```text
stack traces
database internals
host filesystem paths
secrets
private source bytes
```

Do not collapse all failures into one vague generic error if an actionable domain is known.

---

# 30. Editor state architecture

The architecture must explicitly divide state ownership.

At minimum define:

```text
server-persisted draft state
server revision/concurrency state
client canonical working document
client editor metadata
ephemeral UI state
selection/focus
history stack
preview state
save/autosave state
validation state
review/publication state
```

Avoid one giant global mutable editor object.

Do not place server authorization or publication truth solely in browser state.

---

# 31. Performance / bounded-work model

Template Schema V1 allows up to:

```text
50 scenes
500 total layers
500 keyframes per track
32 defensive tracks/layer
120000 ms total duration
```

The architecture must discuss bounded editor work for large-but-valid templates.

At minimum cover:

```text
panel rendering
timeline rendering
history memory
validation scheduling
preview update scheduling
autosave serialization
large scene/layer selection
```

Do not invent premature virtualization libraries or dependencies.

The implementation plan may schedule performance hardening after basic correctness.

---

# 32. Accessibility and keyboard behavior

Template Studio is an advanced admin tool but still must respect the repository accessibility
requirements.

Document ownership for:

```text
keyboard access
focus visibility
panel semantics
dialog focus
form labels
error association
reduced motion
non-pointer alternatives for essential operations
```

Do not make essential authoring depend exclusively on drag/hover.

Do not create the planned generic `UI_UX_RULES.md` unless a concrete canonical requirement makes it
necessary for this phase.

If its absence is genuinely blocking:

```text
STOP
report the exact missing decision
```

rather than silently broadening this task.

---

# 33. Architecture package/module decision

The new architecture must decide and document where Template Studio code belongs.

Inspect current repository structure first.

Potential responsibilities may be split between:

```text
apps/web admin/editor UI
reusable editor-domain package(s) if justified
apps/api application services
database persistence
existing schema/engine/preview packages
```

Do NOT create a package merely because the name `template-studio` sounds convenient.

A new package is allowed in the future plan only if it creates a real reusable/testable domain
boundary.

Document dependency direction and forbidden imports.

Avoid circular dependency.

---

# 34. Required architecture document

Create:

```text
docs/architecture/TEMPLATE_STUDIO.md
```

This must become the canonical Phase 6 architecture.

Recommended section structure:

```text
1. Purpose and Scope
2. V1 Product Boundary
3. Source-of-Truth / Dependency Direction
4. Roles, RBAC, Trust Boundary
5. Studio State Model
6. Canonical TemplateV1 Authoring Boundary
7. Editor Metadata Boundary
8. Draft / Revision / Publication Lifecycle
9. Save / Autosave / Concurrency
10. Undo / Redo
11. Version History
12. Web / API / Persistence Ownership
13. Preview Integration
14. Canvas Interaction Model
15. Scene / Layer Panel Semantics
16. Property Editing
17. Timeline / Keyframes
18. Transitions
19. Aspect Variants
20. Duration Variants
21. Inputs / Theme Tokens / Bindings
22. Reusable Components
23. Device / Font / Asset Boundaries
24. Validation / QA / Publication Gates
25. Error / Diagnostic Model
26. Accessibility / Keyboard
27. Performance / Bounded Work
28. Security
29. Testing Strategy
30. Explicit Non-Goals
31. Frozen Decisions / Implementation Gate
```

The exact headings may vary, but every subject above must be resolved.

Do not leave implementation-significant statements as vague "should probably" language.

Use MUST/MUST NOT/REQUIRED where needed for canonical contracts.

---

# 35. Required implementation plan

Create:

```text
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
```

The plan must be dependency-ordered.

Do NOT predeclare implementation COMPLETE.

At minimum include:

```text
Task 0 — Architecture & Implementation Plan Preparation
Task 1 — Independent Documentation Review & Implementation Gate
```

Then derive later implementation tasks from the actual architecture.

The later tasks should be small enough to review independently.

A reasonable decomposition to evaluate — not blindly copy — includes:

```text
editor-domain/state foundation
draft persistence + concurrency/API
schema-driven property editing
canvas interaction/selection
scene/layer management
timeline/keyframes/transitions
responsive + duration variants
theme/input/binding authoring
component/device integration
autosave + undo/redo + version history
review/publication/RBAC/audit
web integration/accessibility
determinism/security/performance hardening
final audit & phase closure
```

Codex must reconcile this with actual repository package boundaries.

Each task must specify:

```text
scope
owned files/modules
dependencies
explicit non-goals
tests
acceptance criteria
documentation updates
completion gate
```

Do not mix all implementation into one task.

---

# 36. Independent documentation review gate

The Phase 6 plan must define a mandatory independent pre-implementation review.

No production Template Studio implementation may begin until the review reports:

```text
Blocker 0
High 0
Medium 0
Low 0
```

The review must compare:

```text
TEMPLATE_STUDIO.md
PHASE_6_TEMPLATE_STUDIO.md
PRODUCT_SPEC.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
SCENE_RENDERER.md
LIVE_PREVIEW.md
ARCHITECTURE.md
SECURITY.md
DATABASE.md
actual current public TypeScript contracts
actual repository package boundaries
```

Do not create a fake PASS result in Task 0.

The actual review is the NEXT separate task.

---

# 37. Documentation index update

Update:

```text
docs/index.md
```

After `TEMPLATE_STUDIO.md` is actually created and complete enough for review, change:

```text
/docs/architecture/TEMPLATE_STUDIO.md
REQUIRED BEFORE PHASE
```

to:

```text
AVAILABLE
```

Add:

```text
/docs/plans/PHASE_6_TEMPLATE_STUDIO.md
```

as:

```text
AVAILABLE
```

with purpose such as:

```text
Phase 6 documentation preparation; implementation gated by independent review
```

Update the progressive documentation sequence so Template Studio includes:

```text
TEMPLATE_STUDIO.md
PHASE_6_TEMPLATE_STUDIO.md
independent documentation review before implementation
```

Do not mark Template Studio implementation as started merely because its docs exist.

---

# 38. CURRENT_STATE update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Keep:

```text
Phase 5 — COMPLETE AND CLOSED
```

Record only concise new current status, for example:

```text
Next phase preparation — Template Studio
Architecture/implementation-plan documentation prepared
Implementation — NOT STARTED
Independent documentation review — PENDING
```

Do not call Phase 6 implementation "in progress" if no production implementation has begun.

Recommended next task must become:

```text
Run the independent Template Studio documentation / pre-implementation review.
Do not begin implementation until Blocker 0 / High 0 / Medium 0 / Low 0.
```

Keep `CURRENT_STATE.md` concise.

Do not add another long historical changelog.

---

# 39. Product/spec contradiction rule

Task 0 is not authorized to silently change frozen product behavior.

If the architecture work reveals a conflict among:

```text
PRODUCT_SPEC
Template Schema
completed lower-layer architecture
Security
Database
actual public contracts
```

then:

```text
STOP
report the conflict
do not "fix" PRODUCT_SPEC or completed architecture in the same task
```

A separate decision/remediation task is required.

Small non-semantic index/status alignment is allowed only where explicitly listed in this task.

---

# 40. Allowed files

Expected documentation-only change set:

```text
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
docs/index.md
docs/plans/CURRENT_STATE.md
docs/tasks/phase-6/PHASE_6_TASK_0_TEMPLATE_STUDIO_DOCUMENTATION_PREPARATION.md
```

The last file is this task record if copied into the repository.

Do not modify any other file unless a strict documentation link/status requirement makes it
unavoidable.

If another file appears necessary:

```text
STOP
report exact reason
```

---

# 41. Forbidden files / scope

Do NOT modify:

```text
AGENTS.md
ARCHITECTURE.md
docs/product/PRODUCT_SPEC.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/architecture/SCENE_ENGINE.md
docs/architecture/SCENE_RENDERER.md
docs/architecture/LIVE_PREVIEW.md
docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
docs/plans/PHASE_5_*.md
.github/workflows/**
apps/**
packages/**
test/**
scripts/**
package.json
pnpm-lock.yaml
turbo.json
database/**
migrations/**
```

No production code.
No test code.
No config.
No dependency.
No migration.

---

# 42. Documentation quality gates

Run:

```text
pnpm format:check
git diff --check
```

Verify:

```text
docs/index AVAILABLE targets exist
changed-document local links resolve
no duplicate canonical ownership
Template Studio implementation remains NOT STARTED
Phase 5 remains COMPLETE AND CLOSED
TEMPLATE_STUDIO.md is AVAILABLE
PHASE_6_TEMPLATE_STUDIO.md is AVAILABLE
independent review remains PENDING
no Template Factory start
no Render Pipeline start
```

Also scan the two new documents for unresolved implementation-significant markers such as:

```text
TBD
TODO
FIXME
maybe
probably
later decide
```

A deliberate future non-goal is acceptable.

An unresolved V1 implementation decision is not.

---

# 43. Mandatory self-review before reporting

Before completion report, independently re-read the new architecture and plan for contradictions.

At minimum perform a second pass over:

```text
TemplateV1/editor metadata separation
component expansion rule
published-version immutability
autosave/lost-update semantics
undo/redo vs version history
RBAC/publication authorization
preview reuse
timeline/keyframe semantics
aspect variants
duration variants
API/database ownership
security/error redaction
public package dependency direction
future Template Factory/Render Pipeline boundary
```

If a contradiction is found:

```text
fix the documentation within Task 0 scope
rerun documentation gates
```

Do not report success while known architecture ambiguity remains.

---

# 44. Required completion report

Return exactly these sections.

## Baseline

Report:

```text
HEAD
Phase 5 status
CI #10 status
worktree pre-state
```

## Canonical Sources Reviewed

## Documents Created

Must include:

```text
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
```

## Documents Changed

## Architecture Decisions Frozen

Summarize the implementation-significant decisions.

## Phase 6 Task Breakdown

List every planned task and dependency order.

## TemplateV1 / Editor Metadata Boundary

## Draft / Autosave / Concurrency Model

## Undo / Redo / Version History Model

## Preview Integration

## Component / Device Boundary

## RBAC / Publication Boundary

## Explicit Non-Goals

## Documentation Consistency

Report:

```text
AVAILABLE targets
local links
Phase 5 status
Template Studio implementation status
review status
```

## Local Documentation Gates

## Scope Audit

Confirm:

```text
documentation-only
no implementation change
no test change
no API change
no migration
no dependency/lockfile change
no lower-layer contract change
no Template Factory implementation
no production render/export implementation
```

## Git Status

State that documentation remains uncommitted for human review.

## Known Issues / Open Decisions

If none:

```text
No known implementation-significant documentation ambiguity remains before the independent review.
```

Do NOT claim the independent review passed.

## Next Action

Use exactly:

**Review this documentation-preparation result, then run a separate independent Template Studio documentation/pre-implementation audit. Do not begin Phase 6 production implementation until that audit returns Blocker 0 / High 0 / Medium 0 / Low 0.**

## Final Decision

Use exactly:

**Template Studio architecture and the Phase 6 implementation plan are prepared for independent review. Phase 5 remains COMPLETE AND CLOSED. Template Studio production implementation has NOT STARTED.**
