# Codex Task — Phase 6 Task 1 Documentation Remediation Round 1
## Resolve all findings from the first independent Template Studio documentation review

## Purpose

Remediate the complete finding set from the first independent Phase 6 Template Studio
documentation/pre-implementation review.

The review result was:

```text
Blocker: 2
High: 3
Medium: 4
Low: 0
```

Findings:

```text
P6D-B01 — Product Spec gradient requirement is not representable by current Template Schema 1.0
P6D-B02 — real server-authenticated admin principal / 2FA / re-auth prerequisite is absent

P6D-H01 — review/publication ownership overlaps between Task 4 and Task 12
P6D-H02 — reusable component artifact/reference expansion contract is incomplete
P6D-H03 — mandatory publication QA / similarity ownership is ambiguous

P6D-M01 — autosave navigation/reload/tab-close lifecycle is undefined
P6D-M02 — undo/redo byte-accounting algorithm is undefined
P6D-M03 — audio authoring / preview boundary is undefined
P6D-M04 — input/theme/dependency rename-delete reference semantics are undefined
```

This is DOCUMENTATION REMEDIATION ONLY.

Do NOT implement Template Studio.
Do NOT modify production code.
Do NOT add tests.
Do NOT add migrations.
Do NOT add dependencies.
Do NOT modify lockfile.
Do NOT implement auth.
Do NOT implement gradient.
Do NOT implement components.
Do NOT implement QA.
Do NOT start Template Factory.
Do NOT start production Render Pipeline.
Do NOT commit or push automatically.

After remediation, the full independent Task 1 audit must be rerun from the beginning.

The implementation gate remains CLOSED until a reviewed:

```text
Blocker 0 / High 0 / Medium 0 / Low 0
```

result exists.

---

# 1. Baseline

Expected stable Task 0 commit:

```text
ad9476da28b7240c68ac91fc1a06523ca36fa695
```

Expected status:

```text
Phase 5 — COMPLETE AND CLOSED
Template Studio production implementation — NOT STARTED
Phase 6 independent documentation review — FAILED
Phase 6 implementation gate — CLOSED
```

The Task 1 audit task file may be untracked before this remediation.

If HEAD differs:

```text
inspect exact ancestry and changed scope
do not assume equivalence
```

If unrelated tracked changes exist:

```text
STOP
report them before editing
```

---

# 2. Canonical sources

Read:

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
docs/security/SECURITY.md
docs/architecture/DATABASE.md
docs/architecture/PROVIDERS.md
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
docs/tasks/phase-6/PHASE_6_TASK_1_TEMPLATE_STUDIO_DOCUMENTATION_REVIEW.md
```

Inspect actual current package/public-contract state where needed.

Do not modify completed lower-layer canonical documents in this remediation.

---

# 3. Remediation strategy

The remediation must preserve frozen product intent rather than deleting requirements.

Specifically:

```text
DO NOT remove "gradient" from PRODUCT_SPEC.md.
DO NOT claim current Template Schema 1.0 already supports gradient.
DO NOT weaken admin security.
DO NOT make publication optional merely to avoid QA work.
DO NOT hide unresolved prerequisites behind vague future wording.
```

Instead, make the Phase 6 architecture and plan dependency-safe.

A prerequisite may be documented before Studio implementation when a V1 requirement depends on a
missing lower-layer capability.

---

# 4. P6D-B01 — Gradient capability / schema compatibility

## Problem

Product Spec requires Template Studio V1 gradient support.

Current Template Schema 1.0 cannot represent a canonical gradient paint.

Current Phase 6 docs incorrectly place general gradient schema expansion outside Phase 6.

This is a blocker.

## Required canonical decision

Preserve the V1 gradient requirement.

Freeze the minimum V1 gradient product meaning as:

```text
Template Studio V1 supports LINEAR GRADIENT fills for Shape and Card background authoring.
```

V1 gradient does NOT include:

```text
radial gradient
conic gradient
text gradient
stroke gradient
effect-color gradient
animated gradient stops
arbitrary CSS gradient strings
arbitrary shader code
```

The minimum canonical linear-gradient semantics to be designed by the prerequisite are:

```text
type = linear
angleDeg = finite logical angle
stops = ordered list, minimum 2, maximum 8
each stop has:
  offset in [0,1]
  a canonical color value source compatible with the approved paint contract
stop offsets are strictly ascending
```

Do not silently add these fields to Schema 1.0 in this remediation.

## Required versioning decision

The docs must state that gradient persistence requires a separately reviewed **versioned Template
Schema extension**, because changing the set of accepted persisted values under the already frozen
Schema 1.0 without a compatibility/version decision is not allowed.

The Phase 6 plan must add prerequisite work BEFORE Studio feature implementation:

```text
Gradient Contract Task A — documentation/specification freeze and independent review
Gradient Contract Task B — schema/engine/renderer/preview implementation and regression certification
```

Exact task numbers may be chosen by the plan, but ordering must be explicit.

The Gradient Contract documentation task must decide:

```text
new schema version identity
backward compatibility with Schema 1.0
parse/validate behavior
migration/upgrade behavior if any
paint type shape
binding semantics
Engine resolved representation
Scene Graph representation
Renderer semantics
Browser Live Preview behavior
Phase 5 validation/golden impact
public API compatibility
tests
```

The implementation task must not start until its own documentation gate is clean.

Template Studio gradient authoring remains blocked until the cross-layer gradient contract is
implemented and certified.

## Important

Do NOT modify:

```text
PRODUCT_SPEC.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
SCENE_RENDERER.md
LIVE_PREVIEW.md
```

in this remediation.

This task only corrects Phase 6 architecture/plan ownership and prerequisite sequencing.

---

# 5. P6D-B02 — Real admin authentication prerequisite

## Problem

Current repository state has:

```text
packages/auth = marker only
no real server session principal extraction
no real RBAC authority
no admin 2FA-qualified principal
no recent re-auth authority
```

A default-deny capability interface alone does not make Studio usable.

## Required canonical decision

Phase 6 MUST NOT expose any protected Studio API or `/admin/...` Studio route until a real
authentication prerequisite is complete.

Add an explicit prerequisite gate before protected API/route implementation:

```text
Admin Authentication Foundation prerequisite
```

The prerequisite must provide, at minimum:

```text
server-authenticated principal
server-side session resolution
default-deny capability evaluation
admin-role/capability source
2FA-qualified admin-session state
recent re-auth state for critical actions
session revocation awareness
safe unauthorized/forbidden handling
```

The architecture must make clear:

```text
browser state is never auth authority
client role text is never auth authority
route visibility is never auth authority
client-provided principal/role/capability is ignored
```

## Scope decision

Do NOT implement authentication in this documentation remediation.

The plan must either:

```text
A. add an explicit prerequisite implementation task before protected Studio API/route tasks,
```

or:

```text
B. state that those tasks remain BLOCKED on a separately completed Authentication foundation phase.
```

Choose ONE model and use it consistently.

Preferred model for this Phase 6 plan:

```text
Add an explicit prerequisite implementation task before the first protected Studio API/route task.
```

That task must be security-reviewed independently before routes become reachable.

Do not pretend Google/GitHub/full customer auth is already implemented.

The prerequisite may establish only the server/admin security foundation required by Studio, while
later broader product-auth work remains separate.

The plan must define the exact boundary so this prerequisite is not accidentally treated as the
full product authentication phase.

---

# 6. P6D-H01 — Review/publication ownership overlap

## Problem

Current plan gives Task 4 review/publish orchestration responsibilities and later Task 12 again owns
review/QA/publication.

This creates duplicate ownership and premature publication behavior.

## Required correction

Task 4 must be narrowed to:

```text
draft CRUD/application service
save mutation
revision compare
idempotency
server-side authorization seam
safe conflict response
draft read/write API foundation
```

Task 4 MUST NOT implement:

```text
submit-for-review
review decision
approval
publication
new published version transaction
publication audit event
QA orchestration
```

A single later task must exclusively own:

```text
review workflow
QA evaluation
approval/rejection
changes requested
publication transaction
immutable version creation
publication audit
```

Use Task 12 as the sole owner unless the revised dependency order renumbers it.

Update all dependencies, acceptance criteria, non-goals, tests, and wording to remove overlap.

---

# 7. P6D-H02 — Reusable component artifact / expansion contract

## Problem

Current docs define only a vague canonical-layer fragment.

That is insufficient for real components that may contain:

```text
device layers
asset/font dependencies
input bindings
theme bindings
groups
aspect-specific overrides
```

## Required canonical component artifact

Define an authoring-only exact-version component artifact.

It must NOT become a Template Schema runtime dependency.

At architecture level freeze fields/concepts equivalent to:

```text
componentId
componentVersion = exact SemVer
display metadata

local layers
local input requirements
local dependency requirements
local custom theme-token requirements
optional aspect-variant override fragments for component-owned layers
root insertion/group metadata where required
```

Do not use mutable `latest`.

## Insertion transaction

Component insertion must be one atomic authoring transaction:

```text
1. load one approved exact component version
2. validate artifact
3. allocate fresh host IDs for every component-local layer
4. allocate fresh host IDs for every component-local input/dependency/custom token as required
5. remap every internal reference
6. merge required root collections
7. apply insertion placement/grouping
8. validate complete resulting TemplateV1
9. commit only if the complete result is valid
```

## Reference remap coverage

The architecture must explicitly include all relevant references, including at minimum:

```text
group childLayerIds
text fontDependencyId
text fontInputId
image/video/audio source dependency/input IDs
deviceDependencyId
device screen-source input/dependency IDs
input bindings
theme-token references
aspect-variant layer override keys
any dependency/input references contained in inserted layers
```

## Theme-token policy

Freeze this policy:

```text
core semantic tokens remain the host template's core tokens and are not duplicated
component custom tokens are exact artifact requirements and receive collision-safe deterministic
host IDs when needed
all component references are remapped to the resulting host token IDs
```

## Collision policy

No silent overwrite.

For any local ID/name collision:

```text
allocate a new valid host identifier
record it in the insertion remap table
update all references in the same atomic transaction
```

If a component contains an unsupported/unmappable reference:

```text
reject insertion
do not partially insert
```

## Provenance

Component provenance may be stored in editor metadata:

```text
componentId
exact componentVersion
insertion event / instance provenance
```

It must never be runtime authority.

After insertion, the TemplateV1 render document is self-contained.

A future new component version does not mutate existing inserted templates.

---

# 8. P6D-H03 — Manual Studio QA / similarity ownership

## Problem

Similarity is listed as mandatory publication QA but current docs defer similarity to Template
Factory.

That leaves manual Studio publication ambiguous.

## Required QA split

Define two separate concerns:

### Phase 6 manual Studio publication QA

Required before publication of a manually authored Studio template.

Phase 6 publication owner must have an exact owner for:

```text
canonical schema validity
application/catalog reference validity
missing dependency/resource checks
text overflow
overlap/safe-area checks where canonical data supports them
animation/timing validity
contrast/readability checks
flashing-risk check
color accessibility check
deterministic structural similarity check
required test-render/local validation evidence
```

### Future Template Factory QA

Template Factory may reuse and extend these checks for automatically generated templates.

Template Factory generation, Design DNA, recipe generation, automatic candidate creation, and
automatic similarity exploration remain outside Phase 6.

## Similarity decision

Phase 6 must own a **manual-template publication similarity gate**.

It may use a deterministic structural fingerprint/comparison service, but it must NOT depend on
Template Factory generation existing.

The Phase 6 plan must assign this gate to the sole QA/review/publication task.

If a mandatory QA check is unavailable or fails:

```text
publication is blocked
```

No "warn and publish anyway" bypass for a mandatory gate.

The architecture must distinguish mandatory machine checks from human review/polish.

---

# 9. P6D-M01 — Autosave navigation / reload / tab-close policy

Freeze exact behavior.

## Clean state

When:

```text
local generation is fully acknowledged by server
and no save is in flight
```

navigation/reload/close proceeds without Studio data-loss warning.

## Dirty state

When local changes are not server-acknowledged:

```text
internal Studio/app navigation is guarded
```

The editor must offer:

```text
Stay
Discard local unsaved changes and leave
```

If a save can still complete safely, the UI may first wait for the current single in-flight save,
but it must not navigate on an unacknowledged failure/conflict.

## Save-in-flight

Navigation remains guarded until:

```text
the acknowledged server revision covers the current local generation
```

or the user explicitly confirms discard.

An older save success that does not cover newer local changes does not make the editor clean.

## Browser reload/tab close/window close

While dirty or save-in-flight:

```text
register/use the browser beforeunload protection available to the platform
```

No custom browser message text is relied upon.

The browser lifecycle warning is best-effort platform behavior, not persistence authority.

## Conflict/error

If save fails or conflicts:

```text
do not silently navigate
keep local working state in memory while page remains open
show actionable conflict/save state
```

Explicit discard is required to leave through app navigation.

Document this in architecture and Task 11 tests/acceptance criteria.

---

# 10. P6D-M02 — Undo/redo deterministic byte accounting

Current limits:

```text
maximum 100 retained undo entries
maximum 16 MiB retained history payload
```

Freeze that BOTH limits apply and the effective bound is whichever is reached first.

## Exact accounting

Define one canonical history-entry accounting payload.

Use architecture wording equivalent to:

```text
history payload bytes =
UTF-8 byte length of canonical compact JSON for:
{
  "forward": <canonical forward authoring command>,
  "inverse": <canonical inverse authoring command>
}
```

Rules:

```text
no whitespace
stable lexical object-key ordering at every serialized object
array order preserved
no trailing LF included in byte count
labels/timestamps/UI descriptions are excluded
only replay-required command data is included
```

Use the repository's shared UTF-8 byte-length/canonicalization approach where possible rather than a
second ad hoc encoding.

## Eviction

After adding a new history entry:

```text
1. clear redo stack for a new non-redo edit
2. append the new undo entry
3. while count > 100 OR total retained payload bytes > 16 MiB:
     evict the oldest undo entry
```

Never evict the new entry in favor of older entries.

Given TemplateV1's 1 MiB document limit, a single >16 MiB command payload is not expected.
Nevertheless define defensive behavior:

```text
if one entry alone exceeds the history payload limit:
the authoring mutation may commit,
undo/redo history is cleared,
that oversized entry is not retained,
and a safe non-fatal history-capacity diagnostic is exposed.
```

This diagnostic must not invalidate the TemplateV1 mutation.

---

# 11. P6D-M03 — Audio authoring / preview boundary

Phase 6 Task 8 includes audio authoring.

Freeze exact Studio V1 audio editing support for canonical `AudioTrackV1` fields:

```text
id
source
startMs
endMs
sourceOffsetMs
volume
loop
fadeInMs
fadeOutMs
```

Studio must support:

```text
create
select
edit
delete
timeline visualization
validation errors
duration-variant revalidation
```

Preserve all Template Schema timing/source constraints.

## Preview decision

Current Browser Live Preview / Scene Renderer does NOT own audio playback.

Therefore:

```text
Phase 6 Studio V1 authors audio logically but does NOT audition/play audio in Browser Live Preview.
```

The Studio UI must clearly indicate that the visual preview is silent for authored audio.

Do NOT extend Browser Live Preview audio behavior inside Task 8.

If future in-editor audio audition is desired:

```text
it requires a separate reviewed lower-layer preview-audio contract
```

This does not block canonical audio-track authoring or publication when all required non-audition
validation passes.

Update Task 8 scope/tests/acceptance criteria accordingly.

---

# 12. P6D-M04 — Input/theme/dependency reference mutation policy

Freeze exact authoring rules.

## IDs are immutable after creation

For existing:

```text
input IDs
custom theme-token IDs
dependency IDs
```

the identifier itself is NOT directly renameable.

Display labels/names may change where the canonical schema supports them.

Core theme-token IDs cannot be renamed or deleted.

## Delete policy

Deleting a referenced input/custom token/dependency:

```text
is rejected
```

until references are explicitly removed/replaced.

No silent dangling references.

No silent cascade delete.

## Replace operation

Where Studio offers replace, it is an explicit atomic authoring command:

```text
1. choose compatible replacement
2. rewrite every affected reference
3. revalidate full TemplateV1
4. optionally remove old unreferenced item
5. commit all-or-nothing
```

Compatibility must respect canonical type constraints.

Examples:

```text
font dependency → font dependency
image dependency → compatible image dependency
text input → text input
color input → color input
```

## Delete unreferenced

An unreferenced non-core item may be deleted normally if the resulting TemplateV1 validates.

Update Task 6 tests to cover:

```text
referenced-delete rejection
explicit compatible replacement
incompatible replacement rejection
atomic rollback/no partial rewrite
unreferenced delete
```

Do not describe generic "rename/delete then revalidate" behavior anymore.

---

# 13. Phase 6 task dependency remediation

Revise `PHASE_6_TEMPLATE_STUDIO.md` so prerequisites are explicit and no task assumes missing
authority.

The exact final numbering may change, but the dependency order must satisfy:

```text
Task 0 — documentation preparation
Task 1 — independent documentation review

THEN, before ordinary Studio production implementation:

Gradient contract documentation/review prerequisite
Gradient cross-layer implementation/certification prerequisite

Studio pure authoring-domain foundation may begin only when the gradient representation needed by
its public authoring contract is known.

Before any protected Studio API/route becomes reachable:

Admin authentication/session/2FA/re-auth prerequisite must be complete and independently reviewed.

Draft persistence/revision foundation
Protected API/save/concurrency foundation
Admin route/shell/preview composition
Schema-driven property/input/theme/dependency editing
Canvas/scene/layer/group editing
Timeline/keyframe/transition/audio editing
Aspect/duration variants
Component/device/font/asset integration
Autosave/undo/redo/checkpoints/conflict UX
QA/review/publication/immutable versioning
Accessibility/security/determinism/performance hardening
Final independent audit/closure
```

The plan must clearly name which tasks are:

```text
cross-layer prerequisite
security prerequisite
Studio implementation
final hardening/closure
```

Do not hide prerequisites inside unrelated tasks.

---

# 14. Current-state wording

Update `docs/plans/CURRENT_STATE.md` only if needed to reflect the failed review and remediation
state.

Preferred concise status:

```text
Phase 5 — COMPLETE AND CLOSED
Template Studio architecture/plan — PREPARED, UNDER REMEDIATION
Independent documentation review — FAILED (2 Blocker / 3 High / 4 Medium / 0 Low)
Phase 6 implementation gate — CLOSED
Template Studio production implementation — NOT STARTED
```

Recommended next task:

```text
Rerun the full independent Template Studio documentation review after remediation.
```

Do not add a long historical narrative.

---

# 15. docs/index status

Keep:

```text
TEMPLATE_STUDIO.md = AVAILABLE
PHASE_6_TEMPLATE_STUDIO.md = AVAILABLE
```

Do not mark Phase 6 implementation active.

If `docs/index.md` currently states review pending, it may be updated to:

```text
independent review failed; remediation in progress; implementation gate closed
```

only if necessary for current-status consistency.

Do not change unrelated status rows.

---

# 16. Allowed files

Expected remediation scope:

```text
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-6/PHASE_6_TASK_1_DOCUMENTATION_REMEDIATION_ROUND_1.md
```

The Task 1 audit task file remains separate historical evidence:

```text
docs/tasks/phase-6/PHASE_6_TASK_1_TEMPLATE_STUDIO_DOCUMENTATION_REVIEW.md
```

Do not rewrite the audit instruction as though it originally passed.

If another file appears necessary:

```text
STOP
report exact reason before editing
```

---

# 17. Forbidden files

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
scripts/**
test/**
package.json
pnpm-lock.yaml
turbo.json
database/**
migrations/**
```

No source/test/config/dependency/schema implementation changes in this remediation.

---

# 18. Required self-review

Before reporting, re-read the full revised architecture and plan and verify every original finding
is actually closed.

Mandatory checklist:

```text
P6D-B01 gradient prerequisite/versioning ownership closed
P6D-B02 real admin-auth prerequisite closed
P6D-H01 publication owner unique
P6D-H02 component artifact/remap/merge exact enough
P6D-H03 manual Studio QA/similarity owner exact
P6D-M01 navigation lifecycle exact
P6D-M02 history bytes/eviction exact
P6D-M03 audio fields + silent-preview decision exact
P6D-M04 reference mutation policy exact
```

Also recheck for new contradictions introduced by task renumbering.

---

# 19. Documentation gates

Run:

```text
pnpm format:check
git diff --check
```

Verify:

```text
all AVAILABLE targets exist
changed-document local links resolve
Phase 5 remains COMPLETE AND CLOSED
Template Studio production implementation remains NOT STARTED
Phase 6 implementation gate remains CLOSED
no forbidden file changed
no unresolved implementation-significant TBD/TODO/FIXME
```

Search revised docs for stale task numbers/references after dependency reordering.

---

# 20. Completion report

Return exactly these sections.

## Baseline

## Documents Changed

## P6D-B01 — Gradient

Report the exact frozen V1 gradient meaning and prerequisite task ownership.

## P6D-B02 — Admin Authentication

Report the exact prerequisite and route/API gating rule.

## P6D-H01 — Publication Ownership

Report the single owner.

## P6D-H02 — Component Artifact

Summarize artifact + atomic remap/merge contract.

## P6D-H03 — QA / Similarity

Report manual Studio QA matrix ownership and similarity decision.

## P6D-M01 — Navigation Lifecycle

## P6D-M02 — History Accounting

## P6D-M03 — Audio Authoring

## P6D-M04 — Reference Mutation

## Revised Phase 6 Task Order

List every task in final dependency order.

## Documentation Consistency

## Local Documentation Gates

## Scope Audit

Confirm:

```text
documentation-only
no production code change
no test change
no API implementation
no migration
no dependency/lockfile change
no completed lower-layer contract change
no auth implementation
no gradient implementation
no Template Factory implementation
no production render/export implementation
```

## Git Status

State that remediation remains uncommitted for human review.

## Remaining Findings

Use:

```text
Known findings addressed by this remediation:
P6D-B01
P6D-B02
P6D-H01
P6D-H02
P6D-H03
P6D-M01
P6D-M02
P6D-M03
P6D-M04

Final finding count is NOT asserted here.
A full independent Phase 6 documentation re-audit is still required.
```

## Gate Status

Use:

```text
PHASE 6 IMPLEMENTATION GATE — CLOSED
```

## Next Action

Use exactly:

**Review and commit this documentation remediation, then rerun the full independent Template Studio documentation/pre-implementation audit. Do not begin Phase 6 production implementation.**

## Final Decision

Use exactly:

**All nine findings from the first independent Template Studio documentation review have been addressed in the documentation plan. The Phase 6 implementation gate remains closed until the complete independent review is rerun and returns Blocker 0 / High 0 / Medium 0 / Low 0.**
