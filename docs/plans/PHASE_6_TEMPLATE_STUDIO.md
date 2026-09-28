# Phase 6 — Template Studio

## Status

Documentation/pre-implementation gate: **PASSED — 0 Blocker / 0 High / 0 Medium / 0 Low**.

Production implementation: **NOT STARTED**.

Task 0: **COMPLETE**. Task 1: **COMPLETE**. Task 2: **NOT STARTED**.

First independent documentation/pre-implementation review: **FAILED — 2 Blocker / 3 High / 4
Medium / 0 Low**.

Second independent documentation/pre-implementation review: **FAILED — 0 Blocker / 0 High / 3
Medium / 0 Low**.

Final independent documentation/pre-implementation review: **PASSED — 0 Blocker / 0 High / 0
Medium / 0 Low**.

Canonical gate evidence: [Phase 6 Documentation Review](./PHASE_6_DOCUMENTATION_REVIEW.md).

Phase 5 remains **COMPLETE AND CLOSED**. This plan does not reopen or modify any completed Phase
1–5 contract.

## Goal

Build the administrator/authorized-Template-Editor authoring system defined by
[Template Studio Architecture](../architecture/TEMPLATE_STUDIO.md). The phase produces validated
TemplateV1 drafts, deterministic preview through the existing Browser Live Preview stack, secure
review/QA, and immutable published versions. It does not build Template Factory or production
render/export infrastructure.

## Canonical Inputs

Implementation must read, in order of relevance:

- [Product Specification](../product/PRODUCT_SPEC.md)
- [Template Studio Architecture](../architecture/TEMPLATE_STUDIO.md)
- [Template Schema V1](../architecture/TEMPLATE_SCHEMA_V1.md)
- [Scene Engine](../architecture/SCENE_ENGINE.md)
- [Scene Renderer](../architecture/SCENE_RENDERER.md)
- [Browser Live Preview](../architecture/LIVE_PREVIEW.md)
- [Security](../security/SECURITY.md)
- [Database](../architecture/DATABASE.md)
- [Providers](../architecture/PROVIDERS.md)
- actual current public TypeScript declarations and repository package boundaries

When prose and public source differ in an implementation-significant way, the task must stop and
report the conflict. It must not invent a workaround or silently change a completed lower layer.

## Phase-Wide Rules

- Task 1 has passed at `Blocker 0 / High 0 / Medium 0 / Low 0`; Phase 6 may proceed only with the
  next dependency-ordered task.
- Every task begins with a focused canonical/public-contract preflight.
- A task owns only the files/modules named by its approved task instruction.
- Template Schema 1.0 remains strict and unmodified. Task 2 must choose the separate versioned
  gradient-extension identity, and only Task 3 may implement that reviewed identity while
  preserving 1.0 compatibility. Studio metadata remains separate from every render-document
  version.
- Rendered preview must use Browser Live Preview; DOM is authoring chrome only.
- Server authorization, revision checks, QA state, and publication are authoritative.
- Published versions and audit events are immutable.
- No new dependency is added without a separate need/license/maintenance review.
- Database changes use versioned migrations plus integration and recovery evidence.
- Each task updates documentation/status only after its own acceptance criteria pass.
- Completion reports must identify actual commands run; unrun gates must be reported as unrun.

## Dependency Order

```text
Task 0 Documentation Preparation
  → Task 1 Independent Documentation Review
  → Task 2 Gradient Contract Documentation and Independent Review
  → Task 3 Gradient Cross-Layer Implementation and Certification
  → Task 4 Studio Domain and Metadata Contracts
  → Task 5 Admin Authentication Foundation Prerequisite
  → Task 6 Draft Persistence, Revisions, and Migrations
  → Task 7 Protected Draft API, RBAC, Concurrency, and Audit Foundation
  → Task 8 Admin Route, Shell, and Preview Composition
  → Task 9 Schema-Driven Properties, Inputs, Themes, and Dependencies
  → Task 10 Canvas, Scene, Layer, and Group Authoring
  → Task 11 Timeline, Keyframes, Transitions, and Logical Audio Authoring
  → Task 12 Aspect and Duration Variants
  → Task 13 Component, Device, Font, and Asset Libraries
  → Task 14 Autosave, Undo/Redo, Checkpoints, and Conflict UX
  → Task 15 Manual QA, Review, Publication, and Immutable Versioning
  → Task 16 Accessibility, Security, Determinism, and Performance Hardening
  → Task 17 Final Independent Audit and Phase Closure
```

Tasks 2–3 are cross-layer prerequisites: Task 2 freezes/version-reviews the missing V1 linear-
gradient contract, and Task 3 implements/certifies it across completed lower layers before the
Studio authoring domain begins. Task 5 is a security prerequisite and must pass independent
security review before Tasks 7–8 expose protected API/route behavior. Tasks 9–13 depend on the
route/preview and domain/API foundations. Task 14 integrates all completed mutation surfaces. Task
15 solely owns QA/review/publication. Task 16 hardens the integrated system. Task 17 changes closure
status only if every audit finding is zero.

Task classification is explicit: Task 2 is the cross-layer documentation/review prerequisite;
Task 3 is the cross-layer implementation/certification prerequisite; Task 5 is the security
prerequisite; Tasks 4 and 6–15 are Studio implementation; Task 16 is final hardening; and Task 17 is
the independent closure gate.

## Task 0 — Architecture and Implementation Plan Preparation

**Status:** COMPLETE.

**Scope**

- Create the canonical Template Studio architecture and this dependency-ordered plan.
- Synchronize documentation availability and current status.

**Owned files/modules**

- `docs/architecture/TEMPLATE_STUDIO.md`
- `docs/plans/PHASE_6_TEMPLATE_STUDIO.md`
- documentation index/current-state status only

**Dependencies**

- Phase 5 COMPLETE AND CLOSED.
- Current Product Spec and completed Phase 1–5 contracts.

**Explicit non-goals**

- Any production source, tests, routes, API, migration, package, dependency, or CI change.
- Claiming the independent review passed.

**Tests/gates**

- Documentation formatting, links, status, scope, and cross-document consistency.

**Acceptance criteria**

- Both documents are self-contained and leave no known implementation-significant ambiguity for
  the independent review.
- At Task 0 completion, implementation remained NOT STARTED and review was PENDING; subsequent
  remediation and a fresh independent review produced the final clean Task 1 result.

**Documentation updates**

- `docs/index.md` and `docs/plans/CURRENT_STATE.md` only.

**Completion gate**

- Local documentation gates pass; human review is requested without opening Task 2.

## Task 1 — Independent Documentation Review and Implementation Gate

**Status:** COMPLETE — independent review passed `0/0/0/0`.

**Scope**

- Independently compare the architecture and plan with Product Spec, Template Schema, Engine,
  Renderer, Browser Live Preview, Security, Database, Providers, actual public TypeScript
  contracts, applications, and package boundaries.
- Inspect all draft, concurrency, history, component/device, RBAC, preview, QA, and publication
  decisions for implementability and contradictions.
- Report all Blocker/High/Medium/Low findings in one pass.

**Owned files/modules**

- Review evidence document and non-semantic status links only, as authorized by the future task.

**Dependencies**

- Task 0.

**Explicit non-goals**

- Production implementation or silently resolving a new product/architecture decision.

**Tests/gates**

- Link/status/authority audit and public-contract/package-boundary comparison.

**Acceptance criteria**

- Final unresolved result is exactly `Blocker 0 / High 0 / Medium 0 / Low 0`.

**Documentation updates**

- Record independent evidence and open the implementation gate only on a clean result.

**Completion gate**

- Any finding keeps Tasks 2–17 CLOSED and requires a dedicated documentation remediation followed
  by a fresh independent review.

## Task 2 — Gradient Contract Documentation and Independent Review

**Classification:** cross-layer prerequisite; documentation and review only.

**Status:** NOT STARTED.

**Scope**

- Freeze the minimum V1 linear-gradient paint for Shape fill and Card background: finite logical
  angle, two through eight strictly ascending stops in `[0, 1]`, and approved canonical color-value
  sources.
- Decide the new Template Schema version identity, 1.0 backward compatibility, parse/validate and
  upgrade behavior, paint/binding shape, Engine/Scene Graph representation, Renderer/Browser Live
  Preview semantics, Phase 5 impact, public compatibility, and test plan.
- Run a separate independent gradient-contract review.

**Owned files/modules**

- New/revised canonical documentation and review evidence only; exact files require the dedicated
  task's allowlist.

**Dependencies**

- Fresh Task 1 PASS.

**Explicit non-goals**

- Schema, Engine, Renderer, Preview, Phase 5, or Studio implementation; radial/conic/text/stroke/
  effect gradients; animated stops; CSS strings; shaders.

**Tests/gates**

- Cross-document/public-contract/versioning audit and documentation gates.

**Acceptance criteria**

- The cross-layer gradient contract is self-contained and its independent review reports
  `Blocker 0 / High 0 / Medium 0 / Low 0`.

**Documentation updates**

- Versioned schema/engine/renderer/preview/validation plan and compatibility decision.

**Completion gate**

- Task 3 remains closed until the dedicated independent gradient review is clean.

## Task 3 — Gradient Cross-Layer Implementation and Certification

**Classification:** cross-layer prerequisite implementation.

**Scope**

- Implement only the reviewed versioned linear-gradient contract across Template Schema, Template
  Engine, Scene Graph, Scene Renderer, Browser Live Preview, and affected Phase 5 validation.
- Preserve Schema 1.0 parsing and published-project compatibility exactly as Task 2 specifies.

**Owned files/modules**

- Only lower-layer source/tests/docs explicitly named by the reviewed gradient task; no Studio UI.

**Dependencies**

- Task 2 clean review.

**Explicit non-goals**

- Template Studio implementation, unsupported gradient families, arbitrary CSS/shaders, Template
  Factory, or production export.

**Tests/gates**

- Version compatibility, schema parse/validation, Engine resolution, Scene Graph, Renderer command
  trace, Browser Live Preview, Phase 5 image-validation impact, public declarations, and all
  repository quality/security gates required by the reviewed contract.

**Acceptance criteria**

- The reviewed linear-gradient representation is implemented/certified without changing Schema
  1.0 meaning or regressing completed Phase 1–5 behavior.

**Documentation updates**

- Actual version/public-contract and regression evidence.

**Completion gate**

- Task 4 remains closed until certification and an independent post-implementation audit are clean.

## Task 4 — Studio Domain and Metadata Contracts

**Scope**

- Add the justified transport-neutral Studio authoring domain boundary.
- Implement immutable authoring commands, globally unique ID allocation, transaction grouping,
  strict Studio metadata, component provenance, state classifications, and bounded history data
  structures.
- Reuse public Template Schema parsing/validation; do not clone schema rules.

**Owned files/modules**

- `packages/template-studio` (`@app-promo/template-studio`), its unit tests, exports, and package
  documentation.

**Dependencies**

- Task 3 certification PASS.

**Explicit non-goals**

- React/DOM, API, database, preview, autosave scheduling, library persistence, review, or publish.

**Tests**

- Command/inverse round trips; metadata strictness/cleanup; ID collision handling; history count and
  byte bounds; invalid candidate rejection; TemplateV1 round trips and size limits.

**Acceptance criteria**

- Pure APIs cannot produce an invalid committed TemplateV1 or leak metadata into it.
- Package dependency direction is acyclic and excludes app/browser/database imports.

**Documentation updates**

- Package boundary and exported contracts in this plan/architecture if actual names differ from
  the reviewed choice without changing semantics.

**Completion gate**

- Focused tests and repository format/lint/typecheck/test/build/import-boundary gates pass.

## Task 5 — Admin Authentication Foundation Prerequisite

**Classification:** security prerequisite implementation.

**Scope**

- Implement the minimum reusable server/admin security foundation required by Studio: authenticated
  principal extraction, server session resolution, default-deny capability evaluation, admin
  role/capability source, 2FA-qualified admin-session state, recent re-auth state, session-revocation
  awareness, exact `template.review.override` availability/default-deny evaluation, and safe
  unauthorized/forbidden handling.
- Complete a separate independent security review before protected Studio APIs/routes are reachable.

**Owned files/modules**

- `packages/auth` and narrowly required server session/security adapters, tests, and canonical auth
  documentation named by the dedicated task.

**Dependencies**

- Task 1 PASS. It may follow Task 4 in the linear plan but does not depend on Studio UI behavior.

**Explicit non-goals**

- Full customer authentication, Google/GitHub OAuth, account linking, customer login UI, Studio
  draft/API/route implementation, or weakening mandatory admin 2FA/re-auth requirements.

**Tests**

- Principal/session authenticity, default deny, capability source, 2FA qualification, recent
  re-auth, revocation, override absent-by-default and server mapping, override without base-review
  denial, forged client identity/capability rejection, unauthorized/forbidden safety, redaction,
  and security-boundary tests.

**Acceptance criteria**

- Server code can identify an authenticated and non-revoked 2FA-qualified admin principal and
  evaluate capabilities/re-auth without trusting browser claims; `template.review.override` is
  distinct, server-owned, and default-deny; the independent security review is clean.

**Documentation updates**

- Exact principal/session/capability/2FA/re-auth/revocation contracts and broader-auth non-goals.

**Completion gate**

- Tasks 7 and 8 remain blocked until implementation and independent security review pass.

## Task 6 — Draft Persistence, Revisions, and Migrations

**Scope**

- Add PostgreSQL migrations and repositories for drafts, accepted ordinary-save revisions/mutation
  receipts, immutable user-visible checkpoints with authoritative snapshot bytes, append-only
  review/QA records/comments, immutable published versions, and audit events.
- Implement transaction-safe expected-revision comparison, idempotent mutation receipts,
  the 500-entry ordinary-save retention bound, canonical checkpoint snapshot/hashes and immutable
  receipts, retry identity constraints, uniqueness, immutable published rows, and practical
  recovery/rollback documentation.

**Owned files/modules**

- Database migrations, database repositories, persistence contracts, migration/integration tests,
  and database documentation assigned by the task.

**Dependencies**

- Task 4 contracts and current Database architecture.

**Explicit non-goals**

- HTTP endpoints, UI, preview, publication policy decisions, or production data backfill beyond the
  reviewed migration.

**Tests**

- Forward migration, clean rollback/recovery where practical, constraints, transaction isolation,
  two-writer conflict, mutation retry and pruned-receipt conflict, transactional ordinary-save
  pruning, canonical checkpoint bytes/hash integrity, exact label bounds, idempotent receipt/
  divergent-payload rejection, checkpoint survival after revision pruning, preserved review/audit
  history, immutable publication, ownership joins, and pagination.

**Acceptance criteria**

- Stale writes cannot overwrite a newer revision; identical mutation retry returns the original
  receipt; autosave and explicit Save share one ordinary persistence class; checkpoints are
  separate immutable snapshot-byte authorities that neither change workflow state nor increment
  draft revision and never depend on retained ordinary revisions; published rows/audits cannot be
  updated by Studio repositories.

**Documentation updates**

- Database table ownership, migration/recovery notes, and CURRENT_STATE migration list.

**Completion gate**

- PostgreSQL integration and migration gates plus repository-wide quality gates pass.

## Task 7 — Protected Draft API, RBAC, Concurrency, and Audit Foundation

**Scope**

- Implement protected draft create/load/list, autosave/explicit Save, separate Create-checkpoint,
  checkpoint-history/restore, and draft-from-published application commands/queries without
  freezing cosmetic endpoint names.
- Enforce the completed Task 5 principal/session/capability authority, resource authorization,
  expected revision, mutation idempotency, safe conflict/diagnostic responses, correlation IDs, and
  the canonical content-mutation state rules and non-publication draft audit events.

**Owned files/modules**

- `apps/api` draft application/transport modules, authorization/API tests, and API documentation.

**Dependencies**

- Tasks 4–6 and the current Security architecture.

**Explicit non-goals**

- Authentication implementation; client editor/preview; submit-for-review; review decisions;
  approval; QA orchestration; publication; immutable published-version transaction; publication
  audit; component/device catalog implementation; or automatic publication.

**Tests**

- Draft capability/ownership matrix; cross-resource access; stale revisions; identical/divergent
  mutation IDs; autosave/explicit Save equivalence; separate idempotent checkpoint creation;
  checkpoint only after acknowledged save; exact label trim/bounds; canonical snapshot/hash and
  receipt fields; divergent retry rejection; checkpoint restore as a new content revision without
  restoring workflow/claim/evidence or mutating the checkpoint; closed content-mutation workflow
  guards; safe conflicts; draft audit append; redaction/error envelopes.

**Acceptance criteria**

- No operation trusts client IDs or browser state; Support/Finance have no implicit access; no
  review/approval/publication endpoint or transaction exists in this task; explicit Save never
  creates a checkpoint; checkpoint creation targets an exact acknowledged server revision and
  stores its own authoritative immutable canonical snapshot bytes.

**Documentation updates**

- Actual command/query contracts and security/audit mappings.

**Completion gate**

- API integration/security tests and repository gates pass with no unresolved authorization
  foundation gap.

## Task 8 — Admin Route, Shell, and Preview Composition

**Scope**

- Add `/admin/templates/[draftId]/studio` with server authorization, client editor shell, loading/
  not-found/not-authorized/error states, and one owned Browser Live Preview host controller.
- Implement same-realm Canvas/resource adapters, subscription/disposal, validated `setDocument`,
  viewport presentation, and overlay coordinate mapping.

**Owned files/modules**

- `apps/web` Studio route/shell/preview composition and focused web tests.

**Dependencies**

- Tasks 5 and 7 plus completed Browser Live Preview public contracts.

**Explicit non-goals**

- Parallel renderer/timing, Phase 5 private bridge/routes, authoring property/canvas/timeline logic,
  or Task 15 publication UI.

**Tests**

- Server gate, SSR/import safety, Strict Mode lifecycle equivalence, one controller/subscription,
  same-realm adapters, setDocument update, overlay mapping/letterboxing, disposal, safe errors.

**Acceptance criteria**

- Rendered pixels are owned only by Browser Live Preview; the route is absent/unreachable until
  Task 5 passes; unauthorized, revoked, non-2FA-qualified, or insufficient-capability users never
  mount the client editor or resolve private resources.

**Documentation updates**

- Route/composition proof and public-contract references.

**Completion gate**

- Web functional tests, Browser Live Preview regressions, accessibility smoke, and repository
  gates pass.

## Task 9 — Schema-Driven Properties, Inputs, Themes, and Dependencies

**Scope**

- Implement editor registries and controls for root metadata/canvas, all eight layer variants,
  common properties, masks/effects, active ranges, approved dependencies, inputs, theme tokens, and
  canonical static/input/theme binding forms.

**Owned files/modules**

- Studio domain editor configuration and `apps/web` property/input/theme/dependency panels.

**Dependencies**

- Tasks 3, 4, 7, and 8.

**Explicit non-goals**

- Gradient behavior outside the certified Task 3 contract, further schema changes, arbitrary URLs/
  filesystem paths, customer media upload, or component/device management.

**Tests**

- Field registry exhaustiveness against layer discriminators; certified linear-gradient controls;
  source-mode changes; defaults/constraints; immutable input/token/dependency IDs; referenced-delete
  rejection; compatible atomic replacement; incompatible replacement rollback; unreferenced delete;
  invalid local buffers; final validator authority.

**Acceptance criteria**

- Every exposed mutation produces a validated working document and every canonical field in scope
  has one owner; no React-local shadow validation becomes authoritative.

**Documentation updates**

- Editor registry/field coverage evidence.

**Completion gate**

- Focused UI/domain tests, Template Schema regressions, and repository gates pass.

## Task 10 — Canvas, Scene, Layer, and Group Authoring

**Scope**

- Implement single selection, overlay hit/transform controls, move/resize/rotate/anchor, keyboard
  alternatives, zoom/pan, scene/layer create/duplicate/delete/reorder, visibility/lock, z-index and
  equal-z array ordering, group/ungroup, and globally unique ID rewrites.

**Owned files/modules**

- Studio domain commands plus `apps/web` Canvas overlay and scene/layer panels.

**Dependencies**

- Tasks 4, 8, and 9.

**Explicit non-goals**

- Multi-select, snapping, persistent guides, custom render geometry, or renderer changes.

**Tests**

- Transient/commit/persist separation; pointer and keyboard parity; transform bounds; ordering;
  duplicate ID/reference rewrites; group cycles/parentage; delete restore; lock semantics.

**Acceptance criteria**

- No invalid transient candidate reaches preview/save and Canvas ordering exactly matches renderer
  rules.

**Documentation updates**

- Interaction/accessibility matrix and command ownership.

**Completion gate**

- Domain, web, accessibility, preview regression, and repository gates pass.

## Task 11 — Timeline, Keyframes, Transitions, and Logical Audio Authoring

**Scope**

- Implement scene-local millisecond timeline, playhead integration, active ranges, unique property
  tracks, keyframe CRUD/move, four canonical easings, preset expansion, adjacent transitions, and
  canonical audio-track authoring for `id`, `source`, `startMs`, optional `endMs`, `sourceOffsetMs`,
  `volume`, `loop`, `fadeInMs`, and `fadeOutMs`.
- Support audio create/select/edit/delete, timeline visualization, validation diagnostics, and
  duration-variant revalidation while clearly labeling Browser Live Preview as silent for audio.

**Owned files/modules**

- Studio timeline domain commands and `apps/web` timeline/audio panels.

**Dependencies**

- Tasks 4 and 8–10.

**Explicit non-goals**

- Persisted FPS, arbitrary curves/springs, additive animation, interpolation/timing
  reimplementation, audio audition/playback, Browser Live Preview/Renderer audio changes, or
  production audio/video export.

**Tests**

- Integer times; ascending uniqueness; one track/property; endpoints; scene/transition constraints;
  reorder/delete invalidation; preset expansion; every AudioTrackV1 field; source/range/fade/
  duration-variant validation; silent-preview labeling; keyboard/non-drag alternatives.

**Acceptance criteria**

- Template Engine remains timing authority, all timeline/audio commands round-trip through Template
  Schema, and no preview-audio behavior is introduced.

**Documentation updates**

- Timeline/preset ownership and tested matrix.

**Completion gate**

- Timeline/domain tests, Engine regressions, preview integration, and repository gates pass.

## Task 12 — Aspect and Duration Variants

**Scope**

- Implement base/portrait/square/landscape mode, allowed override editors, inherited/override/reset
  display, and complete duration-variant map create/edit/delete behavior.

**Owned files/modules**

- Studio variant domain commands and `apps/web` variant controls.

**Dependencies**

- Tasks 9–11.

**Explicit non-goals**

- Forbidden aspect override fields, partial duration fallback, timing auto-normalization, transition
  rescaling, or responsive behavior outside Template Schema.

**Tests**

- Exact override allowlist; reset removes keys; base isolation; all scene-map completeness; scene
  add/delete propagation; transition/active/keyframe/audio revalidation; preview resolution.

**Acceptance criteria**

- Variants serialize exactly to canonical contracts and invalid timing is blocking/actionable.

**Documentation updates**

- Variant coverage and inheritance UX contract.

**Completion gate**

- Schema/Engine/preview variant regressions and repository gates pass.

## Task 13 — Component, Device, Font, and Asset Libraries

**Scope**

- Implement the exact approved/versioned component artifact and authoring-library contracts defined
  by the architecture.
- Add authorized browse/use and, where product-authorized, capability-gated management for reusable
  components and devices; add approved font/asset browse/use.
- Atomically allocate/remap/merge component-local layers, inputs, dependencies, custom theme
  tokens, group references, bindings, device/media/font references, and optional aspect overrides;
  then validate and commit self-contained TemplateV1 output.

**Owned files/modules**

- `packages/component-library`, `packages/device-library`, related server persistence/API modules,
  Studio integration, migrations/tests, and library documentation as approved by the task.

**Dependencies**

- Tasks 4–7 and 9–12.

**Explicit non-goals**

- Runtime component dependency, mutable `latest`, automatic or in-place component-instance upgrade,
  arbitrary remote resources, customer media library, Template Factory, or broad asset-management
  product expansion.

**Tests**

- Exact-version artifact validation; deterministic expansion/placement/grouping; complete remap
  table and collision rewrites; root-collection all-or-nothing merge; unsupported-reference
  rejection; custom-token/core-token policy; aspect override remap; informational provenance;
  newer-version availability leaves an existing insertion unchanged; a second insertion of the
  newer exact version is independent; ordinary reference-safe manual edit/delete; device
  dependency/screen source; capability matrix; library update does not alter existing templates.

**Acceptance criteria**

- Persisted TemplateV1 renders without either library, all resources are approved/authorized, and
  Phase 6 exposes no component-instance upgrade command.

**Documentation updates**

- Actual library contracts, migrations, permissions, and version rules.

**Completion gate**

- Library/API/database/Studio/security tests and repository gates pass.

## Task 14 — Autosave, Undo/Redo, Checkpoints, and Conflict UX

**Scope**

- Integrate the canonical one-flight save queue, dirty generations, autosave and explicit Save,
  separate Create-checkpoint UX, mutation-ID retry, conflict pause/resolution, bounded undo/redo,
  and version-history UI across all completed authoring mutations.

**Owned files/modules**

- Studio client orchestration/history UI and API integration tests; no new lower-layer behavior.

**Dependencies**

- Tasks 4 and 6–13.

**Explicit non-goals**

- Automatic merge, collaborative editing, silent last-write-wins, published-history mutation, or
  retaining UI state in TemplateV1.

**Tests**

- Two tabs; stale saves; out-of-order/lost responses; same/different mutation retry; edits during
  flight; explicit-save drain without checkpoint creation; dirty-state save-before-checkpoint;
  idempotent checkpoint creation against acknowledged revision; checkpoint label trim/bounds;
  snapshot hash verification; checkpoint restore creates a new content revision without restoring
  workflow history; ordinary-save pruning cannot remove checkpoint bytes; connectivity retry;
  history bounds/grouping/redo invalidation;
  exact canonical UTF-8 history-byte accounting/eviction/oversized diagnostic; deletion/component/
  variant/timeline undo; reload/new-draft conflict choices; clean navigation; dirty and in-flight
  internal-navigation guard; older-generation acknowledgment; beforeunload registration/removal;
  failed/conflicted save and explicit discard behavior.

**Acceptance criteria**

- No newer local mutation is cleared by an older receipt, no stale browser can overwrite a newer
  draft, explicit Save never creates a checkpoint, checkpoint creation never captures unknown dirty
  browser state, and no Studio-controlled navigation silently discards an unacknowledged
  generation.

**Documentation updates**

- State/save/history matrices and observed conflict UX.

**Completion gate**

- Deterministic orchestration tests, API/database concurrency regressions, and repository gates
  pass.

## Task 15 — Manual QA, Review, Publication, and Immutable Versioning

**Scope**

- Implement the complete mandatory manual-template machine QA matrix: schema; catalog/references;
  missing dependencies/resources; overflow; overlap/safe areas; animation/timing; contrast/
  readability; flashing risk; color accessibility; deterministic structural similarity; and
  deterministic test-render/local-validation evidence.
- Implement the closed `draft | qa_pending | qa_failed | review_ready | in_review |
  changes_requested | approved | published` event/state matrix, append-only standalone
  `add_review_comment`, decision comments, claim/release, change requests, approval, exact
  claim-owner-or-base-review-plus-override authorization, recent re-auth/2FA enforcement, exact
  evidence-subject revision/hash binding, semantic-version validation, immutable publication, and
  append-only audit evidence.

**Owned files/modules**

- Studio QA/review UI, API application services, QA adapters, publication transaction, and tests.

**Dependencies**

- Tasks 5–14.

**Explicit non-goals**

- Automatic/direct publication, Template Factory generation/Design DNA/recipes/candidate
  exploration, production render/export, unpublish/hide unless separately canonicalized, or
  changing existing project bindings.

**Tests**

- Every listed and unlisted event/state pair; content-mutation reset from all allowed states;
  mutation rejection while QA-pending/published; exact workflow revision increments; stale QA
  rejection; QA pass/fail; sole review claim; claim-owner success; non-owner base-review denial;
  base-review-plus-override success; override-without-base-review denial; no normal claim stealing;
  override audit evidence and forged browser capability rejection; standalone comment only in
  `in_review`; stale revision/changed claim denial; exact subject binding; comment retry and
  divergent-payload conflict; no comment revision/state/claim/evidence change; decision-comment
  atomicity; request changes; approval;
  every mandatory machine QA check including deterministic manual-template structural similarity;
  unavailable/failing-check publication block; human review cannot bypass; stale QA/review/
  publication; re-auth/2FA/revocation; version uniqueness/order; atomic final draft revision,
  immutable bytes, publication record and publication audit; changes after approval invalidate
  approval; existing project version stability.

**Acceptance criteria**

- This is the sole review/QA/approval/publication owner. Only the exact machine-QA-passed and
  human-approved evidence-subject revision/hash can publish once; every unlisted state/event pair
  rejects; claim override requires both review capabilities and is audited; standalone comments are
  immutable retry-safe records with no draft mutation; old versions and projects remain unchanged.

**Documentation updates**

- QA coverage/deferrals, workflow, audit events, and publication evidence.

**Completion gate**

- End-to-end API/web/database/security/publication tests and repository gates pass.

## Task 16 — Accessibility, Security, Determinism, and Performance Hardening

**Scope**

- Audit the integrated Studio for WCAG 2.2 AA interaction, keyboard equivalence, focus/errors,
  strict input/resource security, redaction, authorization, bounded history/validation/render/save,
  deterministic ordering, large-valid-template behavior, and lifecycle cleanup.

**Owned files/modules**

- Only Phase 6 defects and hardening tests in their responsible modules; no public redesign.

**Dependencies**

- Tasks 2–15.

**Explicit non-goals**

- New product features, speculative dependencies, lower-layer public-contract changes, Template
  Factory, production rendering, or arbitrary numeric latency thresholds without evidence.

**Tests**

- Full keyboard/focus/error matrix; hostile JSON/resources/IDs; cross-user/capability boundaries;
  redaction; 50-scene/500-layer/track-limit cases; coalescing/history bounds; lifecycle leak checks;
  deterministic command/save/publish outcomes; dependency/secret/import boundaries.

**Acceptance criteria**

- All discovered Phase 6 defects are fixed at their owner without broadening scope and all required
  gates pass.

**Documentation updates**

- Measured evidence, security/accessibility coverage, and remaining explicit non-goals.

**Completion gate**

- Package/web/API/database/repository quality, security, accessibility, visual, migration, secret,
  dependency, boundary, and diff gates pass.

## Task 17 — Final Independent Audit and Phase Closure

**Scope**

- Independently audit Tasks 1–16 from final source, tests, declarations, manifests, migrations,
  lockfile, canonical docs, authorization/audit behavior, and quality/security evidence without
  trusting completion reports.
- Classify every real finding as Blocker, High, Medium, or Low.

**Owned files/modules**

- Audit evidence and status/index closure only after a clean result.

**Dependencies**

- Tasks 1–16 complete.

**Explicit non-goals**

- Silent substantive fixes, Template Factory, production render/export, deployment, or the next
  phase.

**Tests/gates**

- All affected package/app/database tests; migrations; format/lint/typecheck/build; preview/render
  regressions; accessibility; security/secret; dependency; import/public export; lockfile; links;
  `git diff --check`; and a second independent full pass.

**Acceptance criteria**

- Final unresolved counts are exactly `Blocker 0 / High 0 / Medium 0 / Low 0`.

**Documentation updates**

- Create the Phase 6 completion audit and mark Phase 6 closed only after the clean audit.

**Completion gate**

- Any finding keeps Phase 6 open and requires dedicated remediation plus a fresh audit. A clean
  audit may close Phase 6 but MUST NOT start Template Factory or production rendering.

## Independent Review Gate

Task 0 does not open implementation. Task 1 must independently compare this plan and
`TEMPLATE_STUDIO.md` with Product Spec, Template Schema V1, Scene Engine, Scene Renderer, Browser
Live Preview, root Architecture, Security, Database, actual TypeScript contracts, and repository
boundaries.

The final Task 1 gate is:

```text
Final independent review: PASSED (0 Blocker / 0 High / 0 Medium / 0 Low)
Task 0: COMPLETE
Task 1: COMPLETE
Task 2: NOT STARTED
Documentation/pre-implementation gate: PASSED
Template Studio production implementation: NOT STARTED
```

The independent evidence is recorded in
[Phase 6 Documentation Review](./PHASE_6_DOCUMENTATION_REVIEW.md). The clean result authorizes only
starting Task 2. Task 2 must pass its own documentation review before Task 3; Task 3 must complete
and certify the versioned gradient contract before ordinary Studio authoring work that depends on
that contract.

## Phase-Wide Explicit Non-Goals

- Product Spec changes or silent/unversioned mutation of completed Phase 1–5 contracts; only the
  separately reviewed versioned Task 2–3 gradient extension is authorized.
- Customer free-form Live Editor, customer media management, or collaboration.
- Gradient families outside the Task 2–3 certified V1 linear-gradient contract.
- Template Factory, automatic publishing, or AI-dependent generation.
- Queue/worker production image/video export and delivery.
- Billing/credits, marketplace, public developer API, native mobile Studio, or production deploy.

## Final Phase Decision

Phase 6 Task 1 is COMPLETE and the documentation/pre-implementation gate is PASSED at Blocker 0 /
High 0 / Medium 0 / Low 0. Task 2 is NOT STARTED. Template Studio production implementation is NOT
STARTED; Phase 6 may proceed only with Task 2 and the dependency order above.
