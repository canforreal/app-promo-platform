# Codex Task — Phase 6 Task 1 Documentation Remediation Round 2
## Resolve the three remaining Medium findings from the second independent Template Studio review

## Purpose

Resolve exactly the three findings reported by the second independent Phase 6 Template Studio
documentation/pre-implementation audit.

Second audit result:

```text
Blocker: 0
High: 0
Medium: 3
Low: 0
```

Remaining findings:

```text
P6D-M05 — workflow state/event matrix is incomplete
P6D-M06 — explicit Save vs checkpoint/version-history semantics are ambiguous
P6D-M07 — component in-place upgrade provenance/ownership is insufficient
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
Do NOT implement QA/publication.
Do NOT start Template Factory.
Do NOT start production Render Pipeline.
Do NOT commit or push automatically.

After this remediation, rerun the FULL independent Template Studio documentation review from the
new remediation HEAD.

The Phase 6 implementation gate remains CLOSED until a reviewed:

```text
Blocker 0 / High 0 / Medium 0 / Low 0
```

result exists.

---

# 1. Baseline

Expected remediation baseline:

```text
HEAD =
482331d5663f40c3e94040dbfeeeb849ea111e91
```

Observed status before this remediation:

```text
Phase 5 — COMPLETE AND CLOSED
Template Studio production implementation — NOT STARTED
Second independent review — FAILED
Finding counts — Blocker 0 / High 0 / Medium 3 / Low 0
Phase 6 implementation gate — CLOSED
```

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
docs/product/PRODUCT_SPEC.md
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
docs/tasks/phase-6/PHASE_6_TASK_1_TEMPLATE_STUDIO_DOCUMENTATION_REVIEW.md
docs/tasks/phase-6/PHASE_6_TASK_1_DOCUMENTATION_REMEDIATION_ROUND_1.md
```

Inspect additional completed lower-layer docs/contracts only when needed to confirm no contradiction.

Do not modify completed lower-layer canonical documents.

---

# 3. P6D-M05 — Freeze the complete workflow state machine

## Problem

The current docs define the main publication path but leave several mutation events ambiguous:

```text
review claim
review release
content edits after QA/review/approval evidence exists
save permissions by workflow state
evidence invalidation
```

Task 7 and Task 15 must not invent different state transitions.

## Required canonical workflow states

Freeze exactly these mutable/published workflow states:

```text
draft
qa_pending
qa_failed
review_ready
in_review
changes_requested
approved
published
```

Meaning:

```text
draft
  mutable authoring state; no current valid QA approval

qa_pending
  exact revision/hash is undergoing mandatory machine QA

qa_failed
  QA completed with one or more mandatory failures

review_ready
  mandatory machine QA passed for the exact current revision/hash; no active reviewer claim

in_review
  review_ready revision is claimed by one authorized reviewer

changes_requested
  reviewer rejected approval and requested authoring changes

approved
  human review approved the exact QA-passed revision/hash and it is eligible for publication

published
  immutable published template version exists for the exact approved revision/hash
```

Do not use vague aliases for current-state decisions.

Historical/product prose may continue to describe the user-facing flow as:

```text
Draft
→ Automated QA
→ Admin Review
→ Review & Polish
→ Published
```

The state machine above is the implementation contract behind that product flow.

---

# 4. P6D-M05 — Freeze the event/state matrix

Add a closed event/state matrix to `TEMPLATE_STUDIO.md`.

At minimum cover the following events.

## Content mutation / save

A successful TemplateV1 or persisted Studio-metadata content mutation:

```text
allowed from:
draft
qa_failed
review_ready
in_review
changes_requested
approved

rejected from:
qa_pending
published
```

For any allowed source state, the successful mutation MUST atomically:

```text
1. validate authorization/capability
2. validate expectedRevision
3. apply the mutation
4. increment the monotonic server revision
5. set workflow state = draft
6. clear current QA evidence
7. clear active review claim
8. clear review approval/rejection evidence that is bound to the previous revision
9. preserve append-only historical audit/review records
```

A successful content mutation from `draft` remains `draft`.

A mutation from `qa_failed`, `review_ready`, `in_review`, `changes_requested`, or `approved`
returns to `draft`.

Do NOT keep a draft `approved` after content changes.

Do NOT auto-run QA as part of a normal save.

## Submit / start QA

```text
draft -> qa_pending
qa_failed -> qa_pending
changes_requested -> qa_pending
```

Only allowed when:

```text
current TemplateV1 is canonical-valid
application/catalog prechecks required before QA pass
expectedRevision matches
```

The QA request is bound to:

```text
draftId
revision
canonical document hash
```

A duplicate/retry for the same exact QA request must not create conflicting workflow state.

## QA result: pass

```text
qa_pending -> review_ready
```

Only when the result matches the exact still-current:

```text
draftId
revision
document hash
```

Stale QA results do not change state.

Record immutable QA evidence.

## QA result: fail

```text
qa_pending -> qa_failed
```

Same exact revision/hash binding rule.

Record immutable QA evidence.

## Claim review

```text
review_ready -> in_review
```

Requires review capability.

Atomically records the reviewer claim.

Only one active reviewer claim exists per draft.

## Release review

```text
in_review -> review_ready
```

Requires:

```text
the current claim owner
or an explicitly authorized administrative override capability
```

Atomically clears only the active claim.

It does NOT invalidate the still-current QA-pass evidence because the document/revision did not
change.

## Request changes

```text
in_review -> changes_requested
```

Requires review capability and current claim ownership or documented authorized override.

Atomically:

```text
record immutable review decision/comment metadata
clear active claim
invalidate approval eligibility
preserve QA evidence as historical evidence only
```

A later content mutation moves `changes_requested -> draft`.

A re-review requires a new QA cycle for the resulting revision.

## Approve

```text
in_review -> approved
```

Requires:

```text
review capability
current claim ownership or documented authorized override
current valid mandatory QA pass
exact revision/hash equality
```

Atomically:

```text
record immutable approval evidence
clear active reviewer claim
bind approval to exact revision/hash
```

## Publish

```text
approved -> published
```

Only Task 15 owns this command.

Requires:

```text
publish capability
2FA-qualified admin session
recent re-authentication
same approved revision/hash
still-valid mandatory QA evidence
still-valid approval evidence
unique exact target template version
```

Publication transaction atomically creates:

```text
immutable published version
publication record
append-only publication audit event
workflow transition to published
```

No partial publication is allowed.

## Reopen published

There is NO in-place `published -> draft` mutation.

To edit published content:

```text
create a new mutable draft from the immutable published version
```

with a new draft identity and explicit basePublishedVersion.

---

# 5. P6D-M05 — Revision semantics for workflow events

Freeze one revision rule.

Use:

```text
server revision represents the complete mutable draft record,
including canonical document, persisted Studio metadata, and mutable workflow/claim state
```

Therefore every successful mutating event on a mutable draft increments revision exactly once,
including:

```text
content save
submit QA
QA pass/fail state application
review claim
review release
request changes
approve
checkpoint creation only if the checkpoint command changes mutable draft metadata
```

If the existing architecture intentionally models checkpoints as separate immutable records without
mutating the draft row, the checkpoint command MUST NOT increment the draft revision solely for
creating that separate record. Choose one rule and document it consistently with Section 7 below.

Publication creates immutable published records and completes the mutable draft workflow; its
transaction must define the final draft revision behavior explicitly.

All client/API mutations that target mutable draft state must use `expectedRevision`.

Do not leave per-event revision behavior implicit.

---

# 6. P6D-M06 — Separate Save from Checkpoint

## Required canonical decision

Freeze `Save` and `Checkpoint` as TWO DISTINCT operations.

### Save

There are exactly two save kinds:

```text
autosave
explicit
```

Remove `checkpoint` from any `saveKind` union/list.

Both save kinds:

```text
persist the current mutable draft document/metadata
use expectedRevision + clientMutationId
produce the normal draft mutation receipt
increment mutable draft revision on an actual accepted mutation
do not create a user-visible version-history checkpoint
```

Difference:

```text
autosave = scheduler/dirty-state initiated
explicit = user immediately requests persistence
```

Consistency semantics are otherwise identical.

An explicit Save is NOT a historical checkpoint.

### Checkpoint

Checkpoint is a separate explicit command:

```text
Create checkpoint
```

It does NOT use `saveKind`.

Required input conceptually includes:

```text
draftId
expectedRevision
optional user-visible label/description within documented bounds
clientMutationId or equivalent idempotency identity if the command can be retried
```

Checkpoint may be created only from the exact current server revision.

If local state is dirty:

```text
the client must first successfully save the current local generation
then create the checkpoint against the acknowledged revision
```

The server must never combine an unknown dirty browser state into a checkpoint.

---

# 7. P6D-M06 — Checkpoint storage / history semantics

Freeze this model:

```text
autosave revision
  internal draft persistence history / recovery evidence according to retention policy
  NOT shown as a normal user-visible version-history entry

explicit Save revision
  same persistence class as a normal draft save
  NOT automatically user-visible history

checkpoint
  immutable user-visible draft-history snapshot of an exact acknowledged revision

review decision
  immutable workflow/audit history entry

published version
  immutable published template version
```

A checkpoint stores/binds at minimum:

```text
checkpointId
draftId
sourceRevision
canonical document hash
createdAt
actor principal
optional label
```

If the system stores snapshot bytes or references an immutable revision snapshot, the architecture
must state which one is authority.

Checkpoint creation MUST NOT mutate the canonical TemplateV1.

Checkpoint creation MUST NOT silently change workflow state.

Recommended revision rule:

```text
checkpoint is a separate immutable record referencing the exact current draft revision and does
not increment mutable draft revision solely because the checkpoint was created
```

Use this rule unless the existing architecture has a stronger consistent reason otherwise.

## Restore checkpoint

Restoring a checkpoint:

```text
does NOT rewind server revision
does NOT mutate the checkpoint
does NOT rewrite published history
```

It is an explicit new authoring mutation:

```text
current draft
+ selected checkpoint snapshot
+ expectedRevision
→ new current draft revision
```

and follows the normal content-mutation workflow rule:

```text
state -> draft
current QA/review/approval evidence invalidated
```

---

# 8. P6D-M06 — Retention

Do not invent a retention duration if Product Spec/current architecture does not define one.

The architecture must distinguish:

```text
operational autosave/internal revisions
user-visible checkpoints
review/audit records
published versions
```

Published versions and append-only audit records are not governed by ordinary autosave-retention
cleanup.

If checkpoint retention policy is not yet a product requirement, freeze:

```text
V1 does not automatically delete user-created checkpoints as part of ordinary autosave revision
cleanup; any future retention/deletion policy requires a separately reviewed product/data-retention
decision.
```

This avoids conflating internal revision cleanup with user-visible version history.

Update Tasks 6, 7, 14, and 15 where their save/history responsibilities depend on this distinction.

---

# 9. P6D-M07 — Remove in-place component upgrade from Phase 6 V1

## Problem

Current provenance is sufficient for insertion/history display but not sufficient to safely
identify all component-owned non-layer root records after later host edits/shared references.

Product Spec requires versioned components and stability of existing templates when newer component
versions are published.

It does NOT require an automatic/in-place component-instance upgrade feature in V1.

## Required canonical decision

Remove in-place component upgrade from Phase 6 V1.

Freeze:

```text
Phase 6 supports exact-version component insertion.
Phase 6 does NOT support automatic or in-place upgrade of an existing inserted component instance.
```

After insertion:

```text
the resulting TemplateV1 is self-contained canonical render data
component provenance is informational editor metadata only
new component versions never mutate an existing insertion
runtime does not require the component library
```

## Newer component version behavior

When a newer component version exists:

```text
existing inserted content remains unchanged
```

To use the new component version, the author may:

```text
insert the new exact version as a new atomic insertion
then explicitly remove or edit old content using ordinary Studio authoring operations
```

There is no "Upgrade component instance" command in Phase 6 V1.

No automatic diff/rewrite/migration is performed.

---

# 10. P6D-M07 — Provenance after removing upgrade

Keep informational provenance sufficient for:

```text
componentId
exact componentVersion
insertion/instance provenance identifier
final inserted layer IDs
```

If current docs already persist additional insertion remap data for diagnostics/history, it may
remain, but it MUST NOT imply an upgrade authority.

Provenance:

```text
is not render authority
is not dependency resolution authority
does not cause automatic following of latest component version
```

Do not require the renderer/engine to access component provenance.

---

# 11. P6D-M07 — Task 13 update

Update component/device/library task acceptance criteria.

Remove:

```text
component upgrade command
component upgrade diff
in-place upgrade transaction
automatic old->new component rewrite tests
```

Replace with tests/acceptance criteria for:

```text
exact-version insertion
newer-version availability does not mutate old insertion
second insertion of newer exact version is independent
informational provenance is retained
manual deletion/edit follows ordinary reference-safe Studio rules
no runtime component dependency
```

Do not weaken the already-defined atomic insertion/remap/merge contract.

P6D-H02 remains closed.

---

# 12. Task ownership recheck

After applying M05/M06/M07, re-read Tasks 0–17 and synchronize all cross-references.

At minimum ensure:

```text
Task 6 persistence owns draft/checkpoint storage foundations
Task 7 protected API owns save/checkpoint commands and workflow-safe draft API foundation only
Task 14 owns browser autosave/explicit-save/checkpoint UX, undo/redo and conflict UX
Task 15 exclusively owns QA/review/approval/publication workflow commands
Task 13 owns exact-version component insertion but no upgrade command
```

If current numbering differs, preserve the revised 0–17 numbering from Round 1 and update stale
references rather than renumbering again without need.

---

# 13. CURRENT_STATE update

Update only concise current status.

Preferred status:

```text
Phase 5 — COMPLETE AND CLOSED
Template Studio production implementation — NOT STARTED
Second independent documentation review — FAILED
Finding counts — Blocker 0 / High 0 / Medium 3 / Low 0
Documentation remediation Round 2 — prepared
Phase 6 implementation gate — CLOSED
```

Next recommended task:

```text
Rerun the full independent Template Studio documentation/pre-implementation review from the new
remediation baseline.
```

Do not claim the three findings are finally closed until the independent audit reruns.

---

# 14. docs/index update

Only update if current review/gate status prose exists there.

Keep:

```text
TEMPLATE_STUDIO.md = AVAILABLE
PHASE_6_TEMPLATE_STUDIO.md = AVAILABLE
```

Do NOT mark implementation started.

Current review status may state:

```text
second independent review found 0 Blocker / 0 High / 3 Medium / 0 Low;
remediation prepared; implementation gate remains closed
```

Do not add an audit PASS.

---

# 15. Allowed files

Expected remediation scope:

```text
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-6/PHASE_6_TASK_1_DOCUMENTATION_REMEDIATION_ROUND_2.md
```

If `docs/index.md` does not need status alignment, leave it unchanged.

The existing audit/remediation task files remain historical evidence and must not be rewritten.

If another file appears necessary:

```text
STOP
report exact reason before editing
```

---

# 16. Forbidden files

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

No implementation/test/config/dependency change.

---

# 17. Mandatory self-review

Before reporting, re-read the full revised architecture and plan and verify:

```text
P6D-M05
  closed state set exists
  event/state matrix exists
  review release destination exists
  edits invalidate exact QA/review/approval evidence
  save permissions by state are exact
  stale QA cannot mutate current state
  publication remains Task 15 only

P6D-M06
  saveKind contains only autosave/explicit
  checkpoint is a separate command
  explicit Save does not automatically create checkpoint
  checkpoint history visibility is exact
  restore creates a new revision rather than rewinding
  retention classes are separated

P6D-M07
  no in-place upgrade remains in Phase 6
  no upgrade test/acceptance criterion remains
  exact-version insertion is unchanged
  newer component version does not mutate old insertion
```

Then perform a second semantic pass for newly introduced contradictions.

---

# 18. Documentation gates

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
no implementation-significant TBD/TODO/FIXME
Task 0–17 references remain consistent
```

Search revised docs for stale phrases such as:

```text
saveKind checkpoint
explicit Save creates checkpoint
upgrade component
component upgrade
release review with no destination
approved draft remains approved after edit
```

Classify historical examples carefully; active V1 wording must be clean.

---

# 19. Completion report

Return exactly these sections.

## Baseline

## Documents Changed

## P6D-M05 — Workflow State Machine

Report:

```text
states
content-mutation rule
QA transitions
review claim/release
changes requested
approval
publication
revision/evidence invalidation
```

## P6D-M06 — Save / Checkpoint / History

Report:

```text
save kinds
checkpoint command
history visibility
checkpoint receipt/identity
restore semantics
retention-class separation
```

## P6D-M07 — Component Version Lifecycle

Report:

```text
in-place upgrade = NOT IN PHASE 6 V1
exact-version insertion preserved
newer version does not mutate existing insertion
provenance remains informational
```

## Revised Task Ownership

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
no component implementation
no QA/publication implementation
no Template Factory implementation
no production render/export implementation
```

## Git Status

State that remediation remains uncommitted for human review.

## Remaining Findings

Use:

```text
Known findings addressed by this remediation:
P6D-M05
P6D-M06
P6D-M07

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

**The three Medium findings from the second independent Template Studio documentation review have been addressed in the documentation plan. The Phase 6 implementation gate remains closed until the complete independent review is rerun and returns Blocker 0 / High 0 / Medium 0 / Low 0.**
