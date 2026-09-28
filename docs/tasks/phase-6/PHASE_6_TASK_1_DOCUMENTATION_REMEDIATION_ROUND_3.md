# Codex Task — Phase 6 Task 1 Documentation Remediation Round 3
## Resolve the final High + two Medium findings from the third independent Template Studio review

## Purpose

Resolve exactly the three remaining findings from the latest independent Phase 6 Template Studio
documentation/pre-implementation audit.

Latest audit result:

```text
Blocker: 0
High: 1
Medium: 2
Low: 0
```

Remaining findings:

```text
P6D-H04 — reviewer administrative override authority is not exact/default-deny
P6D-M08 — standalone review-comment event/storage/revision semantics are missing
P6D-M09 — checkpoint authoritative snapshot model and retry/retention semantics are ambiguous
```

This task is DOCUMENTATION REMEDIATION ONLY.

Do NOT implement Template Studio.
Do NOT modify production code.
Do NOT add tests.
Do NOT add migrations.
Do NOT add dependencies.
Do NOT modify lockfile.
Do NOT implement auth.
Do NOT implement gradient.
Do NOT implement components.
Do NOT implement workflow/API/database behavior.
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

Expected latest review baseline:

```text
HEAD =
7232e8108ecba6c5e3cfd05f1425ffbf6732b0e2
```

Observed status:

```text
Phase 5 — COMPLETE AND CLOSED
Template Studio production implementation — NOT STARTED
Latest independent documentation review — FAILED
Finding counts — Blocker 0 / High 1 / Medium 2 / Low 0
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
docs/tasks/phase-6/PHASE_6_TASK_1_DOCUMENTATION_REMEDIATION_ROUND_2.md
```

Inspect actual current auth/database/API package state only as needed to confirm that this
remediation does not claim already-implemented infrastructure.

Do not modify completed lower-layer canonical documents.

---

# 3. P6D-H04 — Exact reviewer administrative override authority

## Problem

The current architecture permits certain review actions by:

```text
current claim owner
OR
authorized administrative override
```

but does not define the override as an exact server-owned capability.

This permits incompatible implementations such as:

```text
"Super Admin role means override"
"template.review means override"
"any reviewer can override"
```

The review workflow must remain default-deny.

---

# 4. P6D-H04 — Freeze one exact capability

Add exactly one dedicated capability:

```text
template.review.override
```

This capability is distinct from ordinary review capability.

The architecture must preserve the existing base review capability name currently used by the
canonical Template Studio document. If the existing capability is:

```text
template.review
```

then use that exact name.

If the architecture currently uses a more specific exact review capability name, preserve it and
add only:

```text
template.review.override
```

Do not rename unrelated capabilities in this remediation.

---

# 5. P6D-H04 — Exact authorization predicate

For workflow operations that normally require ownership of the active reviewer claim:

```text
release review
request changes
approve
standalone review comment, if comment ownership is claim-scoped by Section 8 below
```

freeze this predicate:

```text
actor MUST have the ordinary review capability

AND

(
  actor is the current active claim owner

  OR

  actor ALSO has template.review.override
)
```

Rules:

```text
template.review.override alone is insufficient without the ordinary review capability
ordinary review capability alone cannot bypass another reviewer's active claim
browser-supplied role/capability text is never authority
route visibility is never authority
claim ownership is read from authoritative server state
capability evaluation is server-owned and default-deny
```

For `claim review` itself:

```text
ordinary review capability is required
there must be no conflicting active claim
```

Do not use override to silently steal a claim through the normal claim command.

If administrative claim transfer/takeover is desired in the future, it requires a separately
defined explicit event; do NOT invent it in this remediation.

---

# 6. P6D-H04 — Role mapping boundary

Do NOT make role-name checks the operation-level authorization contract.

Freeze:

```text
workflow commands authorize by capability predicates
role -> capability mapping is server-owned configuration/domain policy
```

At the planned Admin Authentication Foundation stage, the default mapping MAY grant
`template.review.override` only to the highest-trust administrative role (for example Super Admin),
but the workflow architecture MUST NOT depend on a hard-coded role-name comparison.

Template Editor does NOT receive override authority merely because the role name is
`Template Editor`.

The capability remains default-deny when no server mapping grants it.

---

# 7. P6D-H04 — Override audit requirements

Every successful use of `template.review.override` MUST create append-only security/workflow audit
evidence recording at minimum:

```text
actor principal ID
draft ID
workflow event
previous active claim owner where applicable
subject revision/hash
server timestamp
override-used = true
```

Do NOT copy full sensitive template bytes into the audit record.

Ordinary claim-owner actions record their normal workflow/audit evidence with:

```text
override-used = false
```

Update Task 5/Task 15 documentation/tests/acceptance criteria so:

```text
Admin Authentication Foundation defines/evaluates the capability
Task 15 enforces the exact claim-owner-or-override predicate
```

No protected Studio API/route becomes reachable before Task 5 is complete and independently
security-reviewed.

---

# 8. P6D-M08 — Review comments are standalone append-only review records

## Problem

The current docs place review comments in persisted Studio metadata, but the closed workflow event
matrix does not define comment-only behavior.

Treating a comment as a generic Studio-metadata mutation would incorrectly return an `in_review`
draft to `draft` and invalidate QA/review evidence.

## Required classification

Remove standalone review comments from mutable persisted Studio/editor metadata.

Freeze:

```text
review comments are append-only review-history records
```

They are:

```text
server records
not TemplateV1
not Studio render metadata
not browser-only ephemeral state
not publication evidence by themselves
```

They may be displayed in the Studio review UI, but they are not renderer authority.

---

# 9. P6D-M08 — Add exact `add_review_comment` event

Add the following event to the CLOSED workflow matrix:

```text
event:
add_review_comment
```

Allowed source state:

```text
in_review
```

Rejected from all other states in V1.

Authorization:

```text
actor MUST have ordinary review capability

AND

(
  actor is current active claim owner
  OR actor also has template.review.override
)
```

Input/subject binding:

```text
draftId
expectedRevision
current active claim identity
current evidence-subject revision/hash
clientMutationId or equivalent retry identity
comment body
```

Comment body must be bounded plain text.

Freeze exact comment bound:

```text
1..2000 Unicode code points after rejecting null bytes
```

Do not permit executable HTML/Markdown behavior.

The UI may render text safely as plain text.

---

# 10. P6D-M08 — Revision/state/evidence effect

A successful standalone `add_review_comment`:

```text
does NOT change TemplateV1
does NOT change persisted authoring metadata
does NOT change workflow state
does NOT clear active reviewer claim
does NOT invalidate QA evidence
does NOT invalidate approval evidence
does NOT alter evidence-subject revision/hash
does NOT increment the mutable draft revision
```

It creates one immutable append-only review-comment record bound to the exact:

```text
draftId
expectedRevision
subjectRevision
documentHash
active claim
actor
timestamp
```

The server must reject the comment if:

```text
expectedRevision is stale
active claim changed
draft is no longer in_review
subject revision/hash no longer matches the review context
```

This preserves comment context without pretending the comment mutates the authored document.

---

# 11. P6D-M08 — Retry/idempotency

Standalone comment creation must be retry-safe.

Use the same Phase 6 mutation-idempotency principles, but the comment command has its own immutable
receipt.

Freeze conceptually:

```text
same draft + same actor/session scope + same clientMutationId + same canonical request payload
→ return the same comment receipt

same idempotency scope/key + different canonical payload
→ reject as idempotency conflict
```

Receipt includes at minimum:

```text
commentId
draftId
subjectRevision
documentHash
createdAt
```

No duplicate comment record is created on a valid retry.

---

# 12. P6D-M08 — Decision comments

`request changes` and `approve` MAY carry an optional decision comment as part of the same atomic
workflow decision transaction.

That decision comment is stored as immutable decision/review history, not as a standalone
`add_review_comment` event.

It follows the workflow event's own revision/state effects.

Do not execute a separate standalone-comment command inside the decision transaction.

This distinction must be explicit:

```text
standalone review comment
vs
decision comment attached to request-changes/approve
```

Task 15 owns both.

---

# 13. P6D-M09 — Choose snapshot bytes as the sole checkpoint authority

## Problem

The docs currently permit:

```text
immutable snapshot bytes
OR
immutable revision reference
```

This makes pruning and restore behavior ambiguous.

## Required canonical decision

Choose exactly:

```text
checkpoint authoritative state = immutable snapshot bytes
```

A checkpoint does NOT depend on an ordinary revision record remaining retained.

`sourceRevision` is provenance/subject identity, not restore authority.

Ordinary revision pruning therefore cannot make a checkpoint unrestorable.

---

# 14. P6D-M09 — Exact checkpoint snapshot payload

A checkpoint must capture the authoring state necessary to restore the draft.

Freeze a canonical checkpoint snapshot payload equivalent to:

```json
{
  "template": "<normalized TemplateV1 value>",
  "studioMetadata": "<persisted authoring metadata value>"
}
```

The actual JSON values are objects, not strings; the representation above is conceptual.

Exclude from the checkpoint snapshot:

```text
workflow state
reviewer claim
QA evidence
approval evidence
review comments
audit log
autosave UI state
undo/redo stacks
selection
panel state
zoom/pan
playhead
preview state
```

Checkpoint restore is an authoring-content restore, not a workflow-history restore.

---

# 15. P6D-M09 — Canonical bytes and hashes

Freeze checkpoint authority as canonical UTF-8 bytes.

Use the same repository canonical JSON rules documented for Phase 6 deterministic payloads:

```text
compact JSON
recursive Unicode code-unit object-key ordering
array order preserved
UTF-8
no trailing LF in the snapshot hash input
```

Store/bind at minimum:

```text
checkpointId
draftId
sourceRevision
templateDocumentHash
studioMetadataHash
checkpointSnapshotHash
createdAt
actorPrincipalId
optional label
immutable snapshot bytes
```

The exact database column/storage split may be decided in Task 6 implementation, but the logical
authority above may not vary.

`checkpointSnapshotHash` is computed from the full canonical checkpoint snapshot bytes.

---

# 16. P6D-M09 — Exact optional label contract

Checkpoint label is OPTIONAL.

When present:

```text
plain Unicode text
1..120 Unicode code points
must contain at least one non-whitespace character
null bytes forbidden
no HTML/executable semantics
```

Leading/trailing whitespace handling must be deterministic.

Freeze:

```text
server trims leading/trailing Unicode whitespace before validating/storing the label
```

If the trimmed result is empty:

```text
reject
```

The stored label is the trimmed value.

Do not use the label as an identifier.

---

# 17. P6D-M09 — Checkpoint creation transaction

Checkpoint creation requires:

```text
authenticated/authorized principal
draftId
expectedRevision
retry/idempotency identity
optional label
```

The server transaction must:

```text
1. load/lock the authoritative current draft as required by the persistence design
2. verify expectedRevision equals current mutable draft revision
3. obtain the exact normalized TemplateV1 + persisted authoring metadata for that revision
4. canonicalize snapshot bytes
5. compute hashes
6. create the immutable checkpoint record
7. return the checkpoint receipt
```

Checkpoint creation:

```text
does NOT mutate TemplateV1
does NOT mutate Studio authoring metadata
does NOT change workflow state
does NOT increment mutable draft revision solely for checkpoint creation
```

---

# 18. P6D-M09 — Retry receipt semantics

Checkpoint creation is retry-safe.

Freeze:

```text
same idempotency scope/key + exact same canonical checkpoint request
→ return the same checkpointId/receipt without a duplicate snapshot

same idempotency scope/key + different canonical request
→ reject as idempotency conflict
```

Receipt includes:

```text
checkpointId
draftId
sourceRevision
templateDocumentHash
studioMetadataHash
checkpointSnapshotHash
label
createdAt
```

The receipt is immutable.

---

# 19. P6D-M09 — Retention / pruning

Freeze:

```text
ordinary autosave/explicit-save revision retention may prune old ordinary revision records
checkpoint snapshot bytes are NOT pruned by ordinary revision cleanup
published versions are NOT governed by ordinary revision cleanup
append-only review/audit records are NOT governed by ordinary revision cleanup
```

Because checkpoint restore authority is its own immutable snapshot bytes:

```text
no revision pinning is required for checkpoint restorability
```

Any future checkpoint deletion/retention policy requires a separately reviewed product/data
retention decision.

Phase 6 V1 ordinary revision cleanup MUST NOT automatically delete user-created checkpoints.

---

# 20. P6D-M09 — Restore semantics

Restore checkpoint remains an explicit authoring mutation.

The restore command:

```text
loads and verifies immutable checkpoint snapshot bytes/hash
requires current draft expectedRevision
applies snapshot template + persisted authoring metadata as new current authoring state
validates the complete resulting TemplateV1
creates a new current mutable draft revision
does NOT rewind server revision
does NOT mutate the checkpoint
does NOT restore historical workflow/claim/QA/approval state
```

After successful restore:

```text
workflow state = draft
current QA/review/approval evidence for the pre-restore current draft is invalidated
active reviewer claim is cleared
append-only historical records remain historical
```

This must use the same safe content-mutation rules already frozen by Round 2.

---

# 21. Task ownership synchronization

After the three corrections, synchronize Tasks 0–17.

At minimum:

```text
Task 5
  owns Admin Authentication Foundation and server capability evaluation,
  including template.review.override availability/default-deny behavior

Task 6
  owns checkpoint immutable snapshot persistence model,
  hashes, ordinary-revision retention separation, and migration constraints

Task 7
  owns protected checkpoint create/restore application/API commands,
  expectedRevision and idempotency semantics

Task 14
  owns browser Save/checkpoint/history UX

Task 15
  owns:
    review claim/release
    standalone add_review_comment
    request changes
    approve
    publication
    reviewer override enforcement
    decision comments
    review/publication audit evidence
```

Do not shift QA/publication ownership away from Task 15.

Do not create a second workflow owner.

---

# 22. Required test/acceptance planning updates

Update Phase 6 plan tests/acceptance criteria to require future implementation coverage for:

## Override capability

```text
claim owner succeeds with ordinary review capability
non-owner with only ordinary review capability is denied
non-owner with ordinary review + template.review.override succeeds where override is allowed
override capability without ordinary review capability is denied
override use produces audit evidence
client role/capability claims cannot grant override
```

## Review comments

```text
standalone comment only in in_review
claim-owner comment succeeds
override-authorized non-owner comment succeeds
unauthorized non-owner denied
stale revision denied
changed claim denied
comment retry returns same receipt
same idempotency key with different payload rejected
comment does not change draft revision/state/evidence
decision comment follows its parent decision transaction
```

## Checkpoints

```text
checkpoint stores authoritative immutable canonical snapshot bytes
checkpoint survives ordinary revision pruning
checkpoint receipt retry is idempotent
same idempotency key + different payload rejected
label 1..120 code-point rule
trim/empty rejection
snapshot hash verification
restore creates a new revision
restore does not restore old workflow/claim/QA/approval state
restore does not mutate checkpoint
```

These are plan requirements only; do NOT add actual tests in this documentation task.

---

# 23. CURRENT_STATE update

Keep the status concise.

Preferred active state:

```text
Phase 5 — COMPLETE AND CLOSED
Template Studio production implementation — NOT STARTED
Latest independent documentation review — FAILED
Finding counts — Blocker 0 / High 1 / Medium 2 / Low 0
Documentation remediation Round 3 — prepared
Phase 6 implementation gate — CLOSED
```

Next recommended task:

```text
Rerun the full independent Template Studio documentation/pre-implementation review from the new
Round 3 remediation baseline.
```

Do not claim a clean review yet.

---

# 24. docs/index update

Only update current review/gate status prose if present.

Keep:

```text
TEMPLATE_STUDIO.md = AVAILABLE
PHASE_6_TEMPLATE_STUDIO.md = AVAILABLE
```

Do NOT hardcode an expected AVAILABLE count such as 27 or 29.

Instead verify:

```text
every row currently marked AVAILABLE resolves to an existing target
```

Report the actual table count produced by the canonical check at execution time.

Do NOT mark implementation started.

---

# 25. Allowed files

Expected remediation scope:

```text
docs/architecture/TEMPLATE_STUDIO.md
docs/plans/PHASE_6_TEMPLATE_STUDIO.md
docs/plans/CURRENT_STATE.md
docs/index.md
docs/tasks/phase-6/PHASE_6_TASK_1_DOCUMENTATION_REMEDIATION_ROUND_3.md
```

If `docs/index.md` does not require status alignment, leave it unchanged.

Existing audit/remediation task files remain historical evidence and must not be rewritten.

If another file appears necessary:

```text
STOP
report exact reason before editing
```

---

# 26. Forbidden files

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

# 27. Mandatory self-review

Before reporting, re-read the full revised architecture and plan and verify:

```text
P6D-H04
  template.review.override exists
  base review capability + override predicate is exact
  override alone is insufficient
  claim owner precedence is exact
  no normal claim stealing
  override usage is audited
  no browser role/capability authority

P6D-M08
  review comments are not mutable Studio metadata
  standalone add_review_comment exists in the closed matrix
  only in_review is allowed
  expectedRevision/claim/subject binding is exact
  standalone comment does not increment draft revision
  standalone comment does not invalidate QA/claim/state
  retry/idempotency is exact
  decision comments are distinct

P6D-M09
  snapshot bytes are sole checkpoint authority
  ordinary revision pruning cannot break checkpoint restore
  exact checkpoint payload/hashes exist
  label bound is exact
  checkpoint creation does not increment draft revision
  checkpoint receipt retry is exact
  restore produces new revision and resets workflow to draft
```

Then perform a second semantic pass for new contradictions with the Round 2 workflow matrix.

---

# 28. Documentation gates

Run:

```text
pnpm format:check
git diff --check
```

Verify:

```text
every AVAILABLE target currently listed in docs/index exists
changed-document local links resolve
Phase 5 remains COMPLETE AND CLOSED
Template Studio production implementation remains NOT STARTED
Phase 6 implementation gate remains CLOSED
no forbidden file changed
no implementation-significant TBD/TODO/FIXME
Task 0–17 references remain consistent
```

Search revised active docs for stale/ambiguous phrases such as:

```text
authorized administrative override
Super Admin can override        # if used as direct operation predicate
review comments in Studio metadata
checkpoint snapshot bytes or revision reference
saveKind checkpoint
component upgrade
```

Historical records may contain prior wording when clearly historical.

Active V1 contract must not.

---

# 29. Completion report

Return exactly these sections.

## Baseline

## Documents Changed

## P6D-H04 — Reviewer Override Authority

Report:

```text
override capability
base capability requirement
claim-owner predicate
default-deny behavior
audit behavior
```

## P6D-M08 — Review Comments

Report:

```text
storage class
event/state
authorization
revision effect
claim/evidence effect
idempotency
decision-comment distinction
```

## P6D-M09 — Checkpoint Authority

Report:

```text
authoritative snapshot model
snapshot contents/exclusions
hashes
label bound
creation revision effect
retry receipt
retention/pruning
restore behavior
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
P6D-H04
P6D-M08
P6D-M09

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

**The remaining High finding and two Medium findings from the latest independent Template Studio documentation review have been addressed in the documentation plan. The Phase 6 implementation gate remains closed until the complete independent review is rerun and returns Blocker 0 / High 0 / Medium 0 / Low 0.**
