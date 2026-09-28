# Template Studio Architecture

## 1. Purpose and Scope

This document is the canonical Phase 6 architecture for Template Studio. Template Studio is the
advanced authoring surface used by administrators and authorized Template Editors to create,
validate, review, and publish immutable versions of declarative templates.

Template Studio is not the customer-facing Live Editor. The Live Editor may expose only the inputs
and theme choices deliberately declared by a template author; it does not expose free-form layout,
timeline, dependency, or publication controls.

Phase 6 consumes the completed rendering chain without redefining it:

```text
Template Schema 1.0
→ Template Engine
→ Scene Renderer
→ Browser Live Preview
→ Local/Test PNG validation
→ Template Studio authoring
```

Production render/export infrastructure remains a later phase.

## 2. V1 Product Boundary

Template Studio V1 provides:

- canonical TemplateV1 metadata, canvas, scene, layer, property, input, theme-token, dependency,
  transition, aspect-variant, duration-variant, and audio authoring;
- visual canvas interaction and a scene/layer panel;
- a scene-local millisecond timeline, canonical keyframes, easing, and animation presets that
  expand to concrete tracks;
- approved component, device, font, and asset selection at exact versions;
- autosave, explicit save, bounded undo/redo, draft checkpoints, review, QA, and immutable
  publication;
- Browser Live Preview as the only rendered visual preview;
- capability-based administrative authorization and append-only critical-action audit records.

Image masks, blur, glow, and other effects are exposed only where the active Template Schema has a
corresponding canonical field. Product V1 requires **linear-gradient fills for Shape fill and Card
background authoring**. The minimum product meaning is `type = linear`, a finite logical
`angleDeg`, and an ordered list of two through eight stops. Each stop has an `offset` in `[0, 1]`
and an approved canonical color value source; offsets are strictly ascending.

Template Schema 1.0 cannot represent this paint and MUST NOT be silently widened. Before ordinary
Studio implementation, Phase 6 therefore requires two explicit cross-layer prerequisites:

1. a gradient-contract documentation/versioning task and independent `0/0/0/0` review; then
2. a gradient Schema/Engine/Scene Graph/Renderer/Browser Preview implementation and regression
   certification task.

The documentation prerequisite must choose a new schema-version identity and freeze backward
compatibility with 1.0, parsing/validation, migration or explicit-upgrade behavior, paint/binding
shape, resolved Engine and Scene Graph representation, renderer semantics, Browser Live Preview,
Phase 5 validation/golden impact, public API compatibility, and tests. Studio gradient controls
remain blocked until both prerequisites pass. Radial/conic/text/stroke/effect gradients, animated
stops, arbitrary CSS gradient strings, and shader code remain outside V1.

Template Studio is not a general-purpose design application. Professional 3D editing, arbitrary
paths, arbitrary shaders, executable scripts, arbitrary CSS/HTML, arbitrary easing curves,
collaborative real-time editing, the customer media library, Template Factory, and production
render/export are outside Phase 6.

## 3. Source of Truth and Dependency Direction

The active authorities, in dependency order, are:

1. [Product Specification](../product/PRODUCT_SPEC.md) for V1 behavior and role boundaries.
2. [Template Schema V1](./TEMPLATE_SCHEMA_V1.md) and `@app-promo/template-schema` for persisted
   render-document shape and validation.
3. [Scene Engine](./SCENE_ENGINE.md) and `@app-promo/template-engine` for compilation, timing, and
   scene resolution.
4. [Scene Renderer](./SCENE_RENDERER.md) and `@app-promo/scene-renderer` for Canvas rendering.
5. [Browser Live Preview](./LIVE_PREVIEW.md) and `@app-promo/browser-live-preview` for browser
   resource, viewport, quality, playback, and lifecycle behavior.
6. This document for Template Studio authoring, draft, history, review, and publication behavior.

The dependency direction is one-way:

```text
apps/web Studio UI
  → planned transport-neutral Studio authoring domain
  → @app-promo/template-schema

apps/web Studio preview
  → @app-promo/browser-live-preview
  → Template Engine / Scene Renderer

apps/api Studio application services
  → Template Schema validation
  → database repositories
```

The planned `packages/template-studio` workspace (`@app-promo/template-studio`) is justified because
immutable editing commands, authoring transactions, history entries, and editor-metadata contracts
must be tested without React, DOM, HTTP, or database dependencies. It will be added only after the
gradient representation is documented, implemented, and certified. It MUST NOT import `apps/*`,
React, Browser Live Preview, database code, or provider adapters. Existing lower-layer packages
MUST NOT import Studio code.

`apps/web` owns presentation, interaction, browser lifecycle, and local editor state. `apps/api`
owns authorization and application commands/queries. The database layer owns persistence and
transactions. React components MUST NOT become the authority for schema validity, concurrency,
review state, or publication eligibility.

## 4. Roles, RBAC, and Trust Boundary

Every Studio route, API operation, draft, library record, review transition, and publication action
requires server-side authorization. Hidden or disabled controls are not authorization.

The current repository has no real authenticated principal/session implementation. A dedicated
**Admin Authentication Foundation prerequisite** MUST complete and pass an independent security
review before any protected Studio API or `/admin/...` route is reachable. It provides a
server-authenticated principal, server-side session resolution, default-deny capability source,
admin role/capability resolution, 2FA-qualified admin-session state, recent re-auth state for
critical actions, session-revocation awareness, and safe unauthorized/forbidden handling. This is
the minimum Studio admin-security foundation, not the later full email/password, Google/GitHub,
account-linking, or customer-auth product phase.

Browser state, client role text, route visibility, and client-provided principal/role/capability
are never authority. Until this prerequisite is complete, protected Studio handlers and pages MUST
remain absent or unreachable; a default-deny interface by itself is not completion.

The canonical capability names are:

```text
template.draft.read
template.draft.create
template.draft.edit
template.review
template.review.override
template.publish
template.version.create
component.read
component.use
component.manage
device.read
device.use
device.manage
font.read
font.use
asset.read
asset.use
```

Role defaults are:

- `Super Admin`: all listed capabilities, subject to Security requirements for critical actions.
- `Template Editor`: draft read/create/edit, version creation, review submission, and approved
  component/device/font/asset read/use. Review approval or publication requires its separate
  capability and is not implied by this role.
- `Support` and `Finance`: no Template Studio capability by default.

Review capability may be granted to selected Template Editors by the central authorization model.
Submitting an editable draft for QA/review requires `template.draft.edit`; `template.review` owns
review claim, comment, approval, and change-request decisions. `template.review.override` is a
separate default-deny capability and is never sufficient without `template.review`. For an
operation normally owned by the active reviewer claim, the actor MUST have `template.review` and
MUST either own the authoritative active claim or also have `template.review.override`. Ordinary
review capability cannot bypass another reviewer's claim. Claim creation itself requires
`template.review` and no conflicting active claim; the override capability cannot silently steal or
transfer a claim through that command.

Workflow commands authorize capabilities and claim ownership from server state, never from a role
name, browser claim, or route visibility. Role-to-capability mapping is server-owned policy. The
highest-trust administrative role may be configured to receive `template.review.override`, but no
operation hard-codes that role name and the capability remains denied when no mapping grants it.
Publication is a critical administrative action. It requires `template.publish`, the Security
architecture's 2FA/re-authentication policy, a current approved revision, and an append-only audit
record. Component or device management similarly requires the matching `manage` capability.

The server re-evaluates capabilities for every command. A capability loss invalidates a current
browser's next command even if the UI has not refreshed.

## 5. Studio State Model

State is divided into four non-overlapping classes.

### A. Canonical TemplateV1

The render document contains only fields accepted by `parseTemplateV1()` / `validateTemplateV1()`:
schema version, identity/version, metadata, category, tags, access tier, canvas, theme tokens,
inputs, dependencies, scenes and canonical layers, transitions, aspect variants, duration variants,
and audio tracks.

### B. Persisted Studio metadata

Studio metadata is stored separately from TemplateV1 and may contain:

- authoring provenance for expanded component instances;
- draft title/notes not represented by TemplateV1;
- the last accepted client mutation receipt needed for idempotent save recovery.

Component provenance records the exact component identity/version and the concrete inserted layer
IDs. It is advisory authoring information. Removing or corrupting provenance MUST NOT make the
TemplateV1 document unrenderable.

### C. Ephemeral browser state

Selection, focus, open panels, viewport zoom/pan, hover, drag handles, transient field buffers,
playhead, preview playback/quality, active gesture, local undo/redo stacks, validation display,
save-in-flight state, and unsaved dirty state are browser-local and MUST NOT be added to TemplateV1.
They are not restored across a full reload unless a later explicitly reviewed preference contract
allows a non-rendering preference.

### D. Server/database records

The server stores draft identity, template identity, base published version, mutable revision,
workflow state, canonical document, Studio metadata, accepted save receipts/revisions, checkpoints,
append-only review comments and decisions, immutable published versions, authorization
relationships, and append-only audit events. Browser state is never publication truth.

No class may be serialized into another by adding unknown TemplateV1 fields.

## 6. Canonical TemplateV1 Authoring Boundary

The working render document is strict declarative JSON with `schemaVersion: "1.0"`. Unknown fields,
functions, executable code, HTML, scripts, shader code, path expressions, and arbitrary package
references are forbidden. Persisted canonical JSON MUST remain within the 1 MiB Template Schema
limit.

All required IDs, layer types, transforms, and values are explicit. The Studio MUST use the public
`parseTemplateV1()` or `validateTemplateV1()` boundary:

- after draft load, before accepting the document as working state;
- before a working mutation is committed;
- before every save request;
- before review submission; and
- again on the server in the save, review, and publication transaction.

Client validation improves feedback but never replaces server validation. The Studio MUST NOT
persist an alternate editor schema and translate it only at render time.

The eight canonical layer variants are text, image, video, shape, device, card, effect, and group.
Property controls are generated from an explicit, versioned editor configuration tied to exported
Template Schema fields. Controls may narrow entry earlier, but they MUST NOT duplicate or weaken
the canonical validator.

## 7. Editor Metadata Boundary

Persisted Studio metadata has its own server-validated contract and version. Its top-level fields
MUST be strict and MUST NOT be forwarded to Template Engine or Browser Live Preview.

Component insertion provenance is keyed by a Studio instance ID and records the selected exact
component version plus the final concrete layer IDs. Standalone review comments and decision
comments are separate append-only server review-history records, not mutable Studio metadata, and
do not alter rendering. Checkpoint labels and authors belong to their separate immutable checkpoint
records, not Studio metadata. Selection, panel arrangement, zoom/pan, active gesture, and local
history never belong in persisted metadata.

If metadata references a layer or scene removed by a valid edit, the same authoring transaction
must remove the stale metadata reference. Metadata cannot resurrect deleted render content.

## 8. Draft, Revision, and Publication Lifecycle

A mutable draft has:

```text
draftId                    stable public draft identifier
templateId                 stable template family identifier
basePublishedVersion       exact source version or null for a new template
revision                   monotonically increasing server concurrency token
workflowState              server-owned state
document                   canonical TemplateV1
studioMetadata             separate strict metadata
```

The closed workflow-state set is:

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

`draft` is mutable authoring state with no current valid QA approval. `qa_pending` means mandatory
machine QA is running for one exact evidence-subject revision/hash. `qa_failed` records one or more
mandatory failures. `review_ready` means mandatory QA passed for the exact current evidence-subject
revision/hash and no
reviewer owns a claim. `in_review` has one active authorized reviewer claim. `changes_requested`
records a review decision requiring authoring changes. `approved` binds human approval to the exact
QA-passed revision/hash. `published` means the immutable version for that approved revision/hash
exists. This state machine implements the Product flow “Draft → Automated QA → Admin Review →
Review & Polish → Published”; those labels are not additional states.

The following event/state matrix is closed; every unlisted source/event pair is rejected:

| Event | Allowed source | Destination | Atomic evidence/claim behavior |
| --- | --- | --- | --- |
| content/metadata mutation | `draft`, `qa_failed`, `review_ready`, `in_review`, `changes_requested`, `approved` | `draft` | authorize and validate expected revision; apply validated mutation; increment revision once; clear current QA evidence, active claim, and current review/approval evidence; preserve append-only history |
| submit QA | `draft`, `qa_failed`, `changes_requested` | `qa_pending` | require canonical document plus application/catalog prechecks and matching expected revision; increment revision once; bind idempotent request to draft/subject-revision/hash |
| apply QA pass | `qa_pending` | `review_ready` | accept only exact still-current draft/subject-revision/hash and matching expected revision; increment revision once; append immutable QA evidence |
| apply QA fail | `qa_pending` | `qa_failed` | accept only exact still-current draft/subject-revision/hash and matching expected revision; increment revision once; append immutable QA evidence |
| claim review | `review_ready` | `in_review` | require `template.review` and no active claim; increment revision once; atomically create the sole active reviewer claim; override cannot steal/transfer a claim |
| release review | `in_review` | `review_ready` | require `template.review` and either claim ownership or additional `template.review.override`; increment revision once; clear only the active claim and retain current QA-pass evidence |
| add_review_comment | `in_review` | `in_review` | require `template.review` and either claim ownership or additional `template.review.override`; verify current revision, claim, and subject pair; append one immutable retry-safe comment record; do not change draft revision, state, claim, or evidence |
| request changes | `in_review` | `changes_requested` | require `template.review` and either claim ownership or additional `template.review.override`; increment revision once; append immutable decision and optional decision comment, clear claim, and retain QA evidence as historical only |
| approve | `in_review` | `approved` | require `template.review` and either claim ownership or additional `template.review.override`, current QA pass, and exact subject-revision/hash equality; increment revision once; append immutable approval and optional decision comment, then clear claim |
| publish | `approved` | `published` | Task 15-only transaction described below; complete the final draft revision and create publication records atomically |

Content/metadata mutation is rejected from `qa_pending` and `published`; a successful mutation from
any other allowed state always returns to `draft` and never auto-runs QA. A stale QA result cannot
change state. Submit-QA retry for the identical draft/revision/hash is idempotent and cannot create
a conflicting workflow transition. A content mutation from `changes_requested` returns to `draft`;
whether or not another edit was necessary, re-review always requires a new QA cycle before review
can resume.

Server `revision` represents the complete mutable draft record: canonical document, persisted
Studio metadata, workflow state, and active claim state. Every successful event that mutates that
record uses `expectedRevision` and increments revision exactly once. `add_review_comment` also
requires the current `expectedRevision`, but creates only a separate immutable review-history record
and therefore does not increment draft revision. Publication atomically
increments the draft to its final revision, moves it to `published`, creates the immutable published
version and publication record, and appends the publication audit event. There is no in-place
`published → draft`; further editing creates a new mutable draft with a new `draftId` and explicit
`basePublishedVersion`.

QA/review evidence separately records `subjectRevision`, meaning the server revision produced by
the most recent content/metadata mutation, plus its canonical document hash. Workflow-only events
increment the mutable record `revision` but preserve this subject pair. “Exact revision/hash” for
QA, review, approval, and publication means the unchanged `subjectRevision + documentHash`; API
concurrency always compares `expectedRevision` with the current complete-record `revision`. A
content mutation sets a new subject revision to its resulting server revision and invalidates all
current evidence for the old pair.

`add_review_comment` accepts `draftId`, `expectedRevision`, the current active-claim identity, the
current `subjectRevision + documentHash`, a retry identity, and a plain-text comment. It is allowed
only in `in_review`. After rejecting null bytes, the body must contain 1 through 2000 Unicode code
points and has no executable HTML or Markdown semantics. The server rejects a stale revision,
changed claim, changed subject pair, or non-`in_review` state. A successful command preserves state,
claim, QA/approval evidence, subject pair, TemplateV1, Studio metadata, and draft revision. A
standalone comment is review history only and is not publication evidence by itself.

Standalone comment idempotency is scoped by draft plus actor/session plus `clientMutationId` or an
equivalent retry key. An identical canonical payload returns the original immutable receipt; reuse
of the same scoped key with different canonical payload rejects as an idempotency conflict. The
receipt contains `commentId`, `draftId`, `subjectRevision`, `documentHash`, and `createdAt`, and a
valid retry never creates a duplicate. `request changes` and `approve` may instead carry an optional
decision comment inside their own atomic workflow transaction. Such a comment follows its parent
event's revision/state effects and is immutable decision history; it is not implemented by calling
`add_review_comment`.

Every claim-owner workflow action records normal append-only workflow/audit evidence with
`overrideUsed = false`. Every successful use of `template.review.override` records append-only
security/workflow audit evidence containing actor principal ID, draft ID, workflow event, previous
claim owner where applicable, subject revision/hash, server timestamp, and
`overrideUsed = true`; full template bytes are excluded.

New template-family draft creation returns a server-generated `draftId`, a stable `templateId`,
revision `1`, and a valid minimal TemplateV1 document whose initial `templateVersion` is `1.0.0`.
Creating a version from a published template requires `template.version.create` plus an exact target
semantic version, copies that immutable version into a new draft with a new `draftId`, writes the
target into the working TemplateV1, and records `basePublishedVersion`. The server requires the
target to be valid, unique within the template family, and greater than every published version.
An authorized author may change the draft's target semantic version before review; doing so is a
normal validated mutation and invalidates earlier QA/approval like any other render-document edit.

Published versions are immutable. Publication takes the exact semantic version already present in
the approved TemplateV1, rechecks validity/uniqueness/order in a single transaction, records its
canonical document hash and source draft revision, and appends its audit event. Publication never
rewrites an existing version. Projects remain bound to their exact
`templateId + templateVersion` until an explicit project upgrade flow outside this phase.

There is no automatic publication and no save operation against a published record.

## 9. Save, Autosave, and Concurrency

Every accepted working-document mutation marks the client dirty. Selection, focus, hover, panel,
zoom/pan, playhead, preview playback, validation-display, and save-status changes do not.

Every save request contains:

```text
draftId
expectedRevision
clientMutationId
validated TemplateV1 document
validated Studio metadata
saveKind = autosave | explicit
```

`autosave` is scheduler/dirty-state initiated; `explicit` is an immediate user request. Their
consistency, revision, idempotency, and receipt semantics are otherwise identical. Neither creates
a user-visible checkpoint.

`clientMutationId` is unique per draft mutation. The server transaction authorizes, validates,
compares `expectedRevision`, and either:

- accepts exactly once, increments `revision`, stores the accepted mutation receipt, and returns
  `clientMutationId`, previous/new revisions, canonical document hash, and saved timestamp;
- returns the original receipt when the same mutation ID and identical request hash is retried; or
- rejects a reused mutation ID with a different request hash.

The server retains the newest 500 ordinary save revision/receipt records per active draft across
autosave and explicit Save. Checkpoints, review/QA decisions, restores, publication records, and
audit records are separate history classes and do not count against that limit. On accepting entry
501, the transaction removes the oldest ordinary-save entry after the new revision is durable. A
retry whose receipt has already been pruned receives a stale-revision conflict and is never
reapplied. This bounds operational persistence history while preserving user-visible and audit
history.

The client has exactly one save in flight per draft. New local mutations are coalesced into the
newest still-dirty snapshot and sent only after the in-flight request settles. A response clears
dirty state only when its mutation ID and saved document generation match the last sent snapshot;
it cannot clear newer changes. Explicit Save uses the same queue and waits until the latest dirty
generation is acknowledged. Debounce timing is UX scheduling only and is not a consistency rule.

Revision mismatch produces a visible conflict. The server never applies stale last-write-wins.
Autosave pauses and the author chooses one of two V1 operations:

1. reload the server draft, after explicit confirmation that local unsaved changes will be
   discarded; or
2. create a new draft from the validated local snapshot, if authorized.

V1 performs no automatic merge. A browser reopened with an older revision receives the same
conflict behavior. Review submission and publication include `expectedRevision`; another accepted
save makes the old operation stale.

Validation, authorization, and conflict failures are not automatically retried. A transport
failure retains the same mutation ID and may be retried explicitly by the author or once when the
browser reports connectivity restored. There is no unbounded background retry. Save failure is
always visible and dirty state remains true.

### Navigation, reload, and close

The editor is **clean** only when no save is in flight and the acknowledged server revision covers
the current local document generation. Clean navigation/reload/close proceeds without a Studio
data-loss warning.

Internal Studio/application navigation is guarded whenever the current generation is not
server-acknowledged or a save is in flight. The author may choose `Stay` or explicitly discard
local unsaved changes and leave. The UI may wait for the current single in-flight save, but it MUST
NOT navigate after an unacknowledged failure or conflict. A save receipt for an older generation
does not make a newer generation clean.

While dirty or save-in-flight, reload, tab close, and window close register/use the browser's
available `beforeunload` protection. No custom browser warning text is relied upon; this is
best-effort lifecycle protection, not persistence authority. A save failure or conflict keeps the
working state in memory while the page remains open, shows an actionable state, and requires
explicit discard before internal navigation.

## 10. Undo and Redo

Undo/redo is browser-local authoring history, separate from server revision history. The pure
authoring domain records one reversible transaction for:

- one committed property/form edit;
- one pointer gesture from start through pointer-up/cancel resolution;
- one keyboard nudge sequence while the same key remains pressed;
- one create, duplicate, delete, reorder, group, or ungroup command;
- one component insertion;
- one scene, transition, aspect-variant, duration-variant, input, token, dependency, track, or
  keyframe command; or
- one explicit preset expansion.

Selection, focus, hover, panel state, playhead movement, preview playback, save/validation state,
and server receipts create no history entry. A cancelled or schema-invalid transaction creates no
entry.

History contains validated forward and inverse authoring commands. Both normative bounds apply:
at most 100 retained undo entries and at most 16 MiB of retained history payload, with the first
reached bound controlling effective capacity.

For each entry, the counted payload is the UTF-8 byte length of canonical compact JSON for exactly:

```json
{"forward":<canonical forward authoring command>,"inverse":<canonical inverse authoring command>}
```

Canonical compact JSON has no whitespace or trailing line feed, preserves array order, and sorts
object keys by ascending Unicode code-unit order recursively. Labels, timestamps, UI descriptions,
and other non-replay metadata are excluded. The shared repository canonical-JSON/UTF-8 approach is
reused when available; Studio MUST NOT define a conflicting platform encoding.

For a new non-redo edit, redo is cleared, the new undo entry is appended, and then the oldest undo
entries are evicted while count exceeds 100 **or** total retained payload exceeds 16 MiB. The new
entry is never discarded in favor of older entries. If the new entry alone exceeds 16 MiB, the
validated authoring mutation may commit, both history stacks are cleared, the oversized entry is
not retained, and a safe non-fatal `history_capacity` diagnostic is shown. This diagnostic does not
invalidate or roll back TemplateV1.

Undo applies the most recent inverse command, redo reapplies its forward command, and a new edit
after undo clears redo. Deleting a group or component-created subtree records enough canonical
content and metadata to restore that exact subtree. Variant and timeline operations are undone as
their original atomic transaction.

Undo/redo changes the local working document, marks it dirty, and saves as a new server revision.
It never decrements a server revision and never mutates published history. History is cleared on
draft switch, server reload/conflict resolution, successful publication, or full page reload.

## 11. Version History

Every accepted autosave or explicit Save has an immutable server draft-revision record used for
concurrency, idempotency, audit correlation, and recovery. Neither kind is listed as a normal
user-visible version-history item. User-visible draft history consists of:

- explicit checkpoints created by the separate `Create checkpoint` command;
- review submissions and review decisions;
- restore operations; and
- publication snapshots.

`Create checkpoint` accepts `draftId`, `expectedRevision`, an optional user-visible label, and a
retry-safe mutation identity. It may run only against the exact current acknowledged server
revision. If local state is dirty, the client first completes Save and then targets the resulting
acknowledged revision. The sole restore authority is the checkpoint's own immutable canonical
UTF-8 snapshot bytes; `sourceRevision` is provenance, not restore authority, and no retained
ordinary revision is required.

The canonical snapshot object contains exactly the normalized TemplateV1 as `template` and the
persisted authoring metadata as `studioMetadata`. It excludes workflow state, reviewer claim, QA or
approval evidence, review comments, audit records, autosave UI state, undo/redo, selection, panels,
zoom/pan, playhead, and preview state. Snapshot bytes use compact JSON, recursively ascending
Unicode code-unit object-key ordering, preserved array order, UTF-8, and no trailing line feed.

The immutable checkpoint record binds `checkpointId`, `draftId`, `sourceRevision`,
`templateDocumentHash`, `studioMetadataHash`, `checkpointSnapshotHash`, `createdAt`,
`actorPrincipalId`, optional label, and the snapshot bytes. `checkpointSnapshotHash` hashes the
complete canonical snapshot bytes. Database column/storage split is Task 6-owned, but these logical
authorities cannot vary. `templateDocumentHash` hashes the canonical normalized TemplateV1 bytes;
`studioMetadataHash` hashes the canonical persisted-authoring-metadata bytes.

When present, the server trims leading/trailing Unicode whitespace from the checkpoint label before
validation/storage. The stored plain-text label must then contain 1 through 120 Unicode code points,
at least one non-whitespace character, and no null byte; an empty trimmed value rejects. Labels have
no HTML/executable semantics and are never identifiers.

Checkpoint creation atomically verifies authorization and current `expectedRevision`, obtains the
exact normalized template and authoring metadata, canonicalizes and hashes the snapshot, creates
the immutable record, and returns its receipt. It does not use `saveKind`, mutate TemplateV1 or
Studio metadata, change workflow state, or increment mutable draft revision. Idempotency is scoped
to draft plus actor/session plus checkpoint `clientMutationId` or an equivalent retry key: the same
scoped key and canonical request returns the same immutable receipt and `checkpointId`; the same
key with a different request rejects. The receipt contains `checkpointId`, `draftId`,
`sourceRevision`, all three hashes, stored label, and `createdAt`.

Restoring a draft checkpoint first verifies its immutable snapshot bytes and hash, then copies the
snapshot template and Studio metadata into the current draft as a validated new content mutation
with `expectedRevision`. It increments to a new revision, transitions to `draft`, clears the active
claim, and invalidates current QA/review/approval evidence. It never rewinds server revision,
rewrites the checkpoint, or restores historical workflow/claim/QA/approval state. Restoring a
published version
means creating a new draft based on that exact version. Only an actor with
`template.version.create` may create such a draft, and only an actor with `template.publish` may
create the next immutable published version. Published records and publication audit events are
never edited or deleted by Studio commands.

V1 ordinary save cleanup may prune old ordinary revision records but cannot delete user-created
checkpoint snapshot bytes. Because those bytes are the sole restore authority, no revision pin is
required and revision pruning cannot make a checkpoint unrestorable. Any future checkpoint
retention/deletion policy requires a separately reviewed product and data-retention decision.
Review/audit records and published versions likewise remain outside ordinary-save retention.

## 12. Web, API, and Persistence Ownership

After the Admin Authentication Foundation prerequisite is implemented and independently
security-reviewed, the canonical web route family is App Router
`/admin/templates/[draftId]/studio`. Before then, no protected Studio route or mutation API is
reachable. A server component or server-side route guard resolves the server session, 2FA-qualified
principal, revocation state, and `template.draft.read` capability before protected data or the
browser editor is loaded. Unauthorized requests render the administrative not-authorized state;
missing drafts render not-found; loading and safe error states remain distinct. The client editor
owns browser-only Canvas, pointer, keyboard, ResizeObserver, and preview adapters.

Studio never reuses `/dev/live-preview`, Phase 5 validation routes, the Private Browser Bridge, or
Phase 5 Docker/oracle infrastructure. Same-origin authenticated API calls are used for Studio
commands and queries. CSRF and session behavior follow the Security architecture.

The server operations are defined by responsibilities, not frozen URL spellings:

- create/load/list drafts;
- autosave or explicitly Save a draft with expected revision and mutation ID, with identical
  persistence semantics and no implicit checkpoint creation;
- separately create/list immutable checkpoints, list published versions, and restore a checkpoint
  as a new content revision;
- submit the current revision for QA/review;
- claim/release review, add standalone review comments, and approve/request changes;
- create a new draft from an immutable published version; and
- publish the exact approved revision as a new immutable version.

Phase 6 persistence requires dedicated migrations and repositories in a later task. They will store
drafts, draft revisions/receipts, checkpoints, review state/comments, published versions, and audit
records with foreign keys, uniqueness, and transactions. Table and endpoint names are not frozen
by this architecture. Migration work MUST include forward migration, practical recovery/rollback
documentation, repository integration tests, and PostgreSQL transaction/concurrency tests.

## 13. Preview Integration

The preview flow is:

```text
validated Studio working TemplateV1
+ authorized runtime input/theme/resource context
→ BrowserLivePreviewHostControllerV1.setDocument()
→ Template Engine
→ Scene Renderer
→ display Canvas
```

One mounted editor owns one private **Phase 4 Task 7** Browser Live Preview host controller, one
subscription, and its browser resources. Document changes call `setDocument()`; they do not
recreate the controller unless an immutable construction dependency changes. Playback, visibility,
reduced-motion, quality, viewport, resource, and disposal semantics remain owned by the completed
Browser Live Preview contracts.

Studio MUST NOT draw the rendered template with React/CSS, implement another Canvas renderer,
resolve timing, interpolate transitions, or resolve responsive variants itself. DOM overlays may
draw selection outlines, handles, labels, rulers, and other authoring chrome only.

The overlay uses the host snapshot's logical presentation rectangle. A browser pointer is mapped
from the Canvas/container content-box CSS-pixel coordinate into logical template coordinates by
subtracting the rendered content origin (including contain letterboxing) and dividing by the
presentation scale. The mapping clamps only hit testing to the visible logical bounds; it does not
change Canvas backing dimensions, device-pixel ratio ownership, or Scene Graph coordinates.

Only fully valid committed working documents are sent to the preview controller. A transient
gesture may be shown by DOM overlay before commit; it MUST NOT send invalid TemplateV1 data.

## 14. Canvas Interaction Model

V1 supports one selected layer at a time. Multi-select and batch transforms are explicitly outside
V1. The author may select through Canvas hit targets or the layer panel, move, resize, rotate,
edit the anchor, reorder, lock/unlock, show/hide, group/ungroup, zoom, pan, and use keyboard
alternatives.

The three state stages are:

1. **Transient gesture:** browser-local pointer/key deltas and overlay only.
2. **Committed working state:** one pure authoring transaction produces a candidate TemplateV1;
   the public validator must accept it before replacing the working document.
3. **Persisted draft:** the save protocol accepts the validated document at a new server revision.

Move/resize/rotation candidates are clamped only to the canonical field limits before commit. If a
valid value cannot be produced, commit is rejected and the overlay returns to the last committed
state with an actionable field error. Text fields may hold an invalid local input buffer, but that
buffer does not replace the canonical working value or reach preview/save until valid.

Zoom and pan affect only presentation. V1 does not persist guides and does not provide magnetic
snapping. Essential transforms have form controls and keyboard alternatives. Arrow nudges move one
logical unit; Shift+Arrow moves ten. Resize, rotation, anchor, and z-order have labeled numeric or
command controls for non-pointer use.

Aspect-variant mode edits only the chosen variant's allowed overrides; base mode edits the base
document. The UI always labels the active mode.

## 15. Scene and Layer Panel Semantics

Exactly one scene is active for authoring. Scene operations create, duplicate with new globally
unique IDs, reorder, or delete a scene. Deleting or reordering requires transition, duration-map,
audio/timing, group-reference, and global-reference validation; the Studio never silently repairs
invalid references.

Layers render by lower `zIndex` first, higher `zIndex` later, and equal `zIndex` by their order in
`scene.layers[]`. The panel displays that canonical order and provides explicit z-index and array-
order commands. There is no separate hidden stacking model.

Layer IDs are globally unique across the template. Duplicate generates fresh IDs for the layer and
all duplicated descendants, then rewrites internal group references. Rename edits the optional
authoring name only. Visibility writes canonical `visible`. Lock writes canonical `locked` and
blocks Studio manipulation, but lock is not authorization and does not change renderer security.

Groups use canonical `childLayerIds`. A layer may have at most one effective parent; cycles,
self-membership, missing children, and invalid nesting are rejected by the canonical boundary.
Group selection may enter the group or select a child, but group transforms remain the existing
Template Engine behavior. Delete presents the exact affected subtree and commits one transaction.

## 16. Property Editing

Property editors are a registry keyed by schema version, layer discriminator, and canonical field
path. The registry owns labels, widgets, early input bounds, and static/input/theme source choices;
Template Schema remains final authority.

Common controls cover transform, opacity, visibility, lock, z-index, active range, and animation
tracks. Variant controls cover:

- text content source, font dependency, typography, layout, wrapping, and color;
- image/video approved source, fit, and the canonical image-mask fields;
- device dependency and canonical screen source;
- shape geometry/fill/stroke fields;
- card appearance fields;
- effect discriminator and exact effect parameters;
- group child membership.

Bindings are edited only through the canonical value-source unions. A field is visibly marked as
static, input-bound, or theme-bound when its schema supports that source. Changing source mode is
an explicit transaction; discarded static/binding data is not kept in hidden TemplateV1 fields.

## 17. Timeline and Keyframes

The timeline uses scene-local integer milliseconds. Persisted FPS and frame indices are forbidden.
The playhead is ephemeral preview state and is clamped by Browser Live Preview to the compiled
duration.

Canonical animatable properties are exactly:

```text
x, y, scaleX, scaleY, rotationDeg, opacity, blur
```

There is at most one track per property per layer. Keyframes have unique, strictly ascending
`timeMs` and use only `linear`, `easeIn`, `easeOut`, or `easeInOut`. Creating or moving a keyframe
that would collide or leave the scene-local valid range is rejected with an actionable error; the
Studio does not silently offset it. Track removal and keyframe deletion are explicit reversible
commands. Endpoint behavior is the existing Template Engine contract.

The timeline visualizes scene duration, layer `activeRange`, tracks, keyframes, and the adjacent
transition overlap. It does not implement interpolation. Animation presets are exact-version
authoring recipes that expand once into concrete canonical tracks; no runtime preset dependency is
persisted. Additive/blended animation, springs, and arbitrary cubic-bezier persistence are outside
V1.

### Audio-track authoring

Studio V1 logically authors every canonical `AudioTrackV1` field: `id`, `source`, `startMs`,
optional `endMs`, `sourceOffsetMs`, `volume`, `loop`, `fadeInMs`, and `fadeOutMs`. It supports
create, select, edit, delete, timeline visualization, field/timing diagnostics, and duration-variant
revalidation. Source/type, total-duration, effective-range, fade, and ordering constraints remain
owned by Template Schema and Template Engine.

Browser Live Preview and Scene Renderer do not play or mix audio. Phase 6 Studio therefore presents
a clearly labeled **silent visual preview** for authored audio; Phase 6 Task 11 MUST NOT add audio
audition to those completed lower layers. Canonical audio-track authoring and non-audition
validation may still pass publication QA. Future in-editor audition requires a separate reviewed
preview-audio contract.

## 18. Transitions

Transitions are authored only between adjacent scenes using the canonical transition union and
duration constraints. Create, edit, and delete are explicit transactions. Scene reorder or delete
does not silently move or resize transitions: the proposed operation displays invalidated
transitions and requires the author to remove or replace them in the same explicit transaction.

Transition overlap is displayed on both adjacent scene edges, but the Template Engine remains the
only timing authority. Duration variants do not automatically rescale transition duration.

## 19. Aspect Variants

The exact variant IDs are `portrait`, `square`, and `landscape`. Each variant has its canonical
canvas and `layerOverrides` map. Studio shows base, inherited, and overridden values distinctly.
“Reset to base” removes the override key rather than copying the current base value.

Only these canonical override fields are editable:

```text
transform.x, transform.y, transform.width, transform.height,
transform.scaleX, transform.scaleY, transform.rotationDeg,
transform.anchorX, transform.anchorY,
visible, fontSize, maxLines, minFontSize
```

Layer type, content/source, bindings, dependency IDs, effects, z-index, active range, animation,
and group membership cannot be overridden. Variant editing cannot mutate base values implicitly.

## 20. Duration Variants

V1 Studio can create, rename, edit, and delete duration variants. Each variant must contain a
complete `sceneDurationsMs` map for every current scene and no unknown scene. Creating a variant
starts from an explicit copy of all current base scene durations. Adding or deleting a scene
requires every duration map to be updated in the same transaction.

Transition durations are not rescaled. The validator rechecks transitions, active ranges,
keyframes, audio ranges, and total-duration limits. Invalid timing remains visible as a blocking
validation result; the Studio never auto-normalizes it behind the author.

## 21. Inputs, Theme Tokens, and Bindings

Studio authors core and custom theme tokens, input definitions, constraints, defaults, and the
binding-capable fields that consume them. Input IDs, custom theme-token IDs, and dependency IDs are
immutable after creation. Display labels may change only where the canonical schema provides a
label field. Core theme-token IDs cannot be renamed or deleted.

Deleting a referenced input, custom token, or dependency is rejected. There is no silent dangling
reference and no silent cascade. An unreferenced non-core item may be deleted if the complete result
validates. Where Studio offers replacement, it is one explicit atomic command: select a compatible
replacement, rewrite every affected reference, revalidate the full TemplateV1, optionally remove
the now-unreferenced old item, and commit all-or-nothing. Compatibility follows canonical types,
including font-to-font, image-to-image, text-input-to-text-input, and color-input-to-color-input.
An incompatible replacement or any failed rewrite leaves the document unchanged.

For each binding-capable property the UI exposes only source forms exported by Template Schema:
static, input-bound, and theme-bound where supported. Input defaults must satisfy their declared
type and constraints. This is how authors define controlled customer editability; it does not grant
the customer Live Editor arbitrary layer access.

## 22. Reusable Components

`@app-promo/component-library` is currently a marker and gains behavior only in its dedicated
Phase 6 task. Runtime TemplateV1 documents never depend on it. Its authoring-only artifact is an
approved exact-version record with:

```text
componentId
componentVersion (exact SemVer; never mutable "latest")
display metadata
component-local canonical layers
component-local input requirements
component-local dependency requirements
component-local custom theme-token requirements
optional aspect-variant override fragments for component-owned layers
root insertion/group metadata
```

Core semantic tokens are host-owned and are never duplicated. Component custom-token requirements
receive deterministic collision-safe host IDs when needed, and all component references are
rewritten to the resulting host token IDs.

Insertion is deterministic:

```text
load and validate one approved exact component artifact
→ allocate fresh host IDs for every local layer
→ allocate fresh host IDs for every required local input, dependency, and custom token
→ construct one complete remap table
→ merge required root collections and rewrite every internal reference
→ apply insertion placement/grouping
→ validate the complete resulting TemplateV1
→ commit all changes atomically or commit nothing
```

Reference rewriting covers group `childLayerIds`, text font dependency/input references,
image/video/audio asset or input sources, device dependency and screen source, all other input and
theme-token bindings, aspect-variant layer-override keys, and every dependency/input reference in
inserted layers. A local collision never overwrites a host record: a fresh valid host identifier is
allocated, recorded in the remap table, and used by every affected reference. Unsupported or
unmappable references reject the entire insertion without partial root-collection changes.

Insertion computes the canonical fragment bounds and applies one uniform x/y delta to its root
layers so that the fragment center lands at the current logical viewport center; dimensions,
scale, rotation, and anchors otherwise remain unchanged. When multiple roots need a fresh group,
that group has an identity transform and the same translated roots, preventing double transforms.
A single-root component remains a single layer unless its definition already includes a group. ID
allocation uses a server/client-safe canonical ID generator and collision-checks the entire
document before commit.

Publishing a newer component version does not mutate existing drafts or templates. Phase 6 V1 has
no automatic or in-place component-instance upgrade command. To use a newer component, the author
inserts that exact version as a new independent atomic insertion and then explicitly removes or
edits old content through ordinary reference-safe Studio commands. There is no automatic diff,
rewrite, or migration between component versions.

Informational provenance records `componentId`, exact `componentVersion`, an insertion/instance
identifier, and final inserted layer IDs. It may retain diagnostic remap data, but it is never
render or dependency-resolution authority and never implies upgrade authority. An absent component
record does not break the self-contained expanded template.

## 23. Device, Font, Asset, and Media Boundaries

`@app-promo/device-library` is currently a marker. A dedicated Phase 6 task may add approved,
versioned catalog behavior. Studio selection always writes an exact-version device dependency and
the layer's canonical `deviceDependencyId` plus `screenSource`. Newer device versions never replace
an existing dependency automatically.

Fonts and assets are selected only from server-authorized approved records and become canonical
exact dependencies/bindings. TemplateV1 MUST NOT contain arbitrary remote URLs or local filesystem
paths. Preview resource mapping uses Browser Live Preview's authorized image/video/font/device
contracts and same-origin authenticated resolution.

Admin-template fixtures/assets are distinct from private customer media. Building the customer
media library or upload workflow is outside Phase 6. If later Studio authoring needs uploads, that
requires its own reviewed security and storage task.

## 24. Metadata, Validation, QA, and Publication Gates

Studio edits canonical template name, description, locale, category reference, tags, access tier,
template identity/version candidate, and canvas. Category/subcategory existence, catalog access,
version uniqueness, and authorization are application checks rather than Template Schema structural
checks.

Validation has three layers:

1. **Structural/semantic schema validation:** the current public Template Schema validator.
2. **Application/catalog validation:** authorized category, dependency, asset, version, and review
   relationships.
3. **Publication QA:** required machine checks plus human review/polish, all bound to the exact
   draft revision/document hash.

For manually authored Studio templates, Phase 6 Task 15 solely owns the mandatory publication
matrix: canonical schema validity; application/catalog reference validity; missing dependency and
resource checks; text overflow; overlap and safe-area checks where canonical data supports them;
animation/timing validity; contrast/readability; flashing risk; color accessibility; deterministic
structural similarity; and required deterministic test-render/local-validation evidence. Every
mandatory machine check must pass; unavailable or failing evidence blocks publication and cannot be
overridden by a warning or human button.

The manual-template similarity gate is a deterministic structural fingerprint/comparison service
owned by Phase 6 QA. It is independent of Template Factory generation. Future Template Factory may
reuse and extend these checks for generated candidates, but Design DNA, recipes, automatic
candidate generation, and automatic similarity exploration remain outside Phase 6. Production
codec/export proof belongs to production rendering.

Human review/polish follows successful machine checks and does not replace them. A publication
transaction requires successful QA evidence bound to the same document hash and evidence-subject
revision that was reviewed and approved, plus the current complete-record expected revision for
concurrency. A UI “valid” badge cannot bypass the server gate.

## 25. Error and Diagnostic Model

User-facing failures retain an actionable domain:

```text
authoring_input
schema_validation
catalog_validation
save_conflict
save_transport
authorization
resource_unavailable
preview
qa_gate
publication_gate
```

Each safe response includes a stable domain/code, user-safe message, correlation ID where the
server is involved, retryability, and field/path details only when safe. Schema issue paths may be
shown. Stack traces, SQL details, internal table names, host filesystem paths, secrets, tokens,
private bytes, and provider internals are never returned or logged. Preview/provider diagnostics
are mapped to the nearest Studio domain without erasing their safe retry/action meaning.

## 26. Accessibility and Keyboard Behavior

The Studio targets WCAG 2.2 AA within the constraints of an advanced editor. Panels use semantic
landmarks and labeled controls; focus is visible; dialogs trap and restore focus; errors are
associated with fields; status changes use appropriate live regions; and color is not the only
signal for selection, validation, or inheritance.

Every essential pointer action has a command or numeric-field alternative. Layer and scene lists
support keyboard selection and explicit move commands. Timeline keyframes can be created, selected,
moved by numeric time, and deleted without drag. Reduced motion uses the Browser Live Preview host
policy and Studio chrome avoids unnecessary animation.

## 27. Performance and Bounded Work

Valid TemplateV1 documents may contain 50 scenes, 500 total layers, 32 defensive tracks per layer,
500 keyframes per track, and 120,000 ms total duration. Studio work remains bounded:

- panels render only the active scene's expanded rows, with collapsed groups excluding children;
- timeline rendering is windowed by visible time and active tracks using repository-native code
  before any new virtualization dependency is considered;
- history is bounded by entry count and bytes as defined above;
- validation is generation-tagged and coalesced; stale results are discarded;
- preview updates are coalesced to the newest validated document and use existing controller
  single-flight behavior;
- autosave serializes only the newest dirty generation after the current save settles; and
- search/filter operations are linear in the documented bounded collections and never recurse
  without canonical group-depth checks.

Performance optimization cannot skip validation, change deterministic ordering, or drop author
changes. Exact numeric latency budgets require later measured evidence and are not invented here.

## 28. Security

All template, metadata, and library inputs are untrusted. The server validates strict JSON size,
shape, references, capabilities, draft ownership, revision, workflow state, resource authorization,
and publication prerequisites. Templates never carry executable code.

Studio uses same-origin authenticated requests, the repository's CSRF/session protections, safe
upload/resource policies, and no public source-media URLs. Private assets are not sent to analytics.
Logs redact document/resource content where it could reveal private media or secrets. Draft and
published records are authorized independently of client-provided IDs.

Publication, approval/rejection, new published version creation, and in-scope component/device
management append immutable audit events with actor, capability, target, prior/new workflow state,
revision/document hash, timestamp, and correlation ID. Unpublish/hide is not introduced by Phase 6;
if a later canonical product rule adds it, it also requires capability, re-authentication, and an
append-only audit event.

## 29. Testing Strategy

Phase 6 implementation tasks require proportionate tests:

- pure domain unit/property tests for commands, IDs, history, variants, transitions, components,
  and metadata cleanup;
- Template Schema regression and round-trip tests;
- PostgreSQL repository, transaction, optimistic-concurrency, idempotency, and migration tests;
- API authorization, stale-revision, review-state, audit, and publication tests;
- Browser Live Preview integration tests proving no parallel renderer/timing behavior;
- React route, lifecycle, keyboard, focus, and accessibility tests;
- deterministic large-valid-document bounded-work tests;
- security tests for unauthorized access, stale publication, malicious JSON/resources, error
  redaction, and cross-user/admin boundaries; and
- final repository format, lint, typecheck, test, build, visual, secret, dependency, import/export,
  migration, and diff gates applicable at that time.

Published-version stability tests must prove that component/device/library updates and later draft
edits do not alter existing published bytes or exact project bindings.

## 30. Explicit Non-Goals

Phase 6 does not include:

- customer Live Editor expansion into free-form design;
- arbitrary code, HTML, CSS, shaders, plugins, or remote package execution;
- silent or unversioned changes to completed Template Schema 1.0, Template Engine, Scene Renderer,
  Browser Live Preview, or Phase 5 contracts; the separately reviewed and certified versioned
  linear-gradient prerequisite is the only authorized cross-layer extension in this plan;
- multi-select, persistent guides, magnetic snapping, collaborative editing, or offline editing;
- radial/conic/text/stroke/effect gradients, animated stops, arbitrary CSS gradient strings, or
  shader-based gradient authoring outside the certified V1 linear-gradient prerequisite;
- 3D editing, arbitrary paths, springs, arbitrary cubic-bezier, or additive animation;
- customer media-library/upload implementation;
- Template Factory, automatic template publication, or AI-dependent authoring;
- production image/video render jobs, queue/worker/export, or storage delivery;
- billing, credits, public marketplace, or native-mobile Studio; or
- production deployment.

## 31. Frozen Decisions and Implementation Gate

The following decisions are frozen for Phase 6 implementation unless a separate canonical
remediation explicitly changes them:

- TemplateV1 is the only render document; Studio metadata is separate.
- Completed Phase 1–5 public contracts are dependencies, not redesign targets.
- V1 linear-gradient authoring remains required and is blocked on the separately reviewed and
  certified versioned cross-layer gradient prerequisites.
- Browser Live Preview is the only rendered preview.
- Draft saves use server revision comparison plus idempotent mutation IDs and no automatic merge.
- Autosave and explicit Save are ordinary persistence operations; Create checkpoint is a separate
  immutable user-visible history command that does not itself increment draft revision.
- Undo/redo is bounded client authoring history; ordinary server save revisions, checkpoints,
  review/audit records, and published versions are distinct history classes.
- Components expand exact versions into concrete layers; devices/fonts/assets use approved exact
  dependencies.
- Phase 6 V1 has no automatic or in-place component-instance upgrade; newer exact versions are
  independent insertions and provenance remains informational only.
- Input, custom-token, and dependency IDs are immutable; referenced deletion rejects and compatible
  replacement is explicit and atomic.
- Studio audio authoring covers canonical AudioTrackV1 fields while Browser Live Preview remains a
  silent visual preview.
- Review, QA, approval, and publication bind to the same evidence-subject revision/document hash;
  mutable workflow concurrency uses the current complete-record revision.
- Published versions are immutable and existing projects remain exact-version bound.
- Authorization and publication truth are server-owned and capability-based.
- Reviewer-claim overrides require both `template.review` and the default-deny
  `template.review.override`; standalone comments are append-only review records and never mutate
  draft state/revision/evidence.
- Checkpoints own immutable canonical snapshot bytes as their sole restore authority and survive
  ordinary revision pruning.
- The Admin Authentication Foundation prerequisite supplies a real server principal/session,
  capability authority, 2FA-qualified state, recent re-auth state, and revocation awareness before
  any Studio route/API is reachable; full customer/provider auth remains its later product phase.
- Database/API names are assigned only in their implementation task; their required transactional
  behavior is fixed here.

Production implementation is **NOT STARTED**. The final independent Phase 6 documentation review
**PASSED — 0 Blocker / 0 High / 0 Medium / 0 Low**. Task 0 and Task 1 are **COMPLETE**; Task 2 is
**NOT STARTED**. The documentation/pre-implementation gate is **PASSED**, authorizing only the next
dependency-ordered task. Task 2 must pass its own documentation review before Task 3, and Task 3
must implement and certify the versioned gradient contract before ordinary Studio authoring work
that depends on it. Canonical gate evidence is recorded in
[`PHASE_6_DOCUMENTATION_REVIEW.md`](../plans/PHASE_6_DOCUMENTATION_REVIEW.md):

```text
Blocker 0
High 0
Medium 0
Low 0
```
