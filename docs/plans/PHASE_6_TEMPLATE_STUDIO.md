# Phase 6 — Template Studio

## Status

Documentation preparation: COMPLETE FOR INDEPENDENT REVIEW.

Production implementation: **NOT STARTED**.

Independent documentation/pre-implementation review: **PENDING**.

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

- No task may begin before Task 1 passes at `Blocker 0 / High 0 / Medium 0 / Low 0`.
- Every task begins with a focused canonical/public-contract preflight.
- A task owns only the files/modules named by its approved task instruction.
- TemplateV1 remains strict schema `1.0`; Studio metadata remains separate.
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
  → Task 2 Studio Domain and Metadata Contracts
  → Task 3 Draft Persistence, Revisions, and Migrations
  → Task 4 API, RBAC, Concurrency, and Audit
  → Task 5 Admin Route, Shell, and Preview Composition
  → Task 6 Schema-Driven Properties, Inputs, Themes, and Dependencies
  → Task 7 Canvas, Scene, Layer, and Group Authoring
  → Task 8 Timeline, Keyframes, Transitions, and Audio Authoring
  → Task 9 Aspect and Duration Variants
  → Task 10 Component, Device, Font, and Asset Libraries
  → Task 11 Autosave, Undo/Redo, Checkpoints, and Conflict UX
  → Task 12 QA, Review, Publication, and Immutable Versioning
  → Task 13 Accessibility, Security, Determinism, and Performance Hardening
  → Task 14 Final Independent Audit and Phase Closure
```

Tasks 6–10 depend on the route/preview composition from Task 5 and domain/API foundations from
Tasks 2–4. Task 11 integrates completed mutation surfaces from Tasks 6–10. Task 12 depends on all
authoring and persistence behavior. Task 13 hardens the integrated system. Task 14 changes closure
status only if every audit finding is zero.

## Task 0 — Architecture and Implementation Plan Preparation

**Status:** COMPLETE FOR INDEPENDENT REVIEW.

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
- Implementation remains NOT STARTED and review remains PENDING.

**Documentation updates**

- `docs/index.md` and `docs/plans/CURRENT_STATE.md` only.

**Completion gate**

- Local documentation gates pass; human review is requested without opening Task 2.

## Task 1 — Independent Documentation Review and Implementation Gate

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

- Any finding keeps Tasks 2–14 CLOSED and requires a dedicated documentation remediation followed
  by a fresh independent review.

## Task 2 — Studio Domain and Metadata Contracts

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

- Task 1 PASS.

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

## Task 3 — Draft Persistence, Revisions, and Migrations

**Scope**

- Add PostgreSQL migrations and repositories for drafts, accepted revisions/mutation receipts,
  checkpoints, review records/comments, immutable published versions, and audit events.
- Implement transaction-safe expected-revision comparison, idempotent mutation receipts,
  the 500-entry autosave-class retention bound, uniqueness, immutable published rows, and practical
  recovery/rollback documentation.

**Owned files/modules**

- Database migrations, database repositories, persistence contracts, migration/integration tests,
  and database documentation assigned by the task.

**Dependencies**

- Task 2 contracts and current Database architecture.

**Explicit non-goals**

- HTTP endpoints, UI, preview, publication policy decisions, or production data backfill beyond the
  reviewed migration.

**Tests**

- Forward migration, clean rollback/recovery where practical, constraints, transaction isolation,
  two-writer conflict, mutation retry and pruned-receipt conflict, transactional autosave pruning,
  preserved checkpoints, immutable publication, ownership joins, and pagination.

**Acceptance criteria**

- Stale writes cannot overwrite a newer revision; identical mutation retry returns the original
  receipt; published rows/audits cannot be updated by Studio repositories.

**Documentation updates**

- Database table ownership, migration/recovery notes, and CURRENT_STATE migration list.

**Completion gate**

- PostgreSQL integration and migration gates plus repository-wide quality gates pass.

## Task 4 — API, RBAC, Concurrency, and Audit

**Scope**

- Implement server application commands/queries for create/load/save/history/restore, review
  transitions, draft-from-published, and publish orchestration contracts without freezing cosmetic
  endpoint names in this plan.
- Replace the current `packages/auth` marker with the minimal reusable, default-deny
  authenticated-principal/capability seam needed by Studio. Full email/password, OAuth, account
  linking, and login UI remain the later Authentication phase. A deployment without an approved
  server session resolver must deny Studio server/API access and must not mount the client editor.
- Enforce capability checks, resource authorization, expected revision, mutation idempotency,
  safe diagnostics, correlation IDs, and append-only audit writes.

**Owned files/modules**

- `packages/auth` principal/capability seam; `apps/api` Studio application/transport modules;
  `apps/web` server-route authorization adapter; authorization/API tests; and API documentation.

**Dependencies**

- Tasks 2–3 and the current Security architecture.

**Explicit non-goals**

- End-user login/provider/account flows, client editor/preview, component/device catalog
  implementation, QA algorithms, or automatic publication.

**Tests**

- Every capability and role default; cross-resource access; stale revisions; identical/divergent
  mutation IDs; workflow guards; publication stale race; audit append; redaction/error envelopes.

**Acceptance criteria**

- No operation trusts client IDs or browser state; Support/Finance have no implicit access;
  publication cannot bypass approval/QA/re-auth policy.

**Documentation updates**

- Actual command/query contracts and security/audit mappings.

**Completion gate**

- API integration/security tests and repository gates pass with no unresolved authorization
  foundation gap.

## Task 5 — Admin Route, Shell, and Preview Composition

**Scope**

- Add `/admin/templates/[draftId]/studio` with server authorization, client editor shell, loading/
  not-found/not-authorized/error states, and one owned Browser Live Preview host controller.
- Implement same-realm Canvas/resource adapters, subscription/disposal, validated `setDocument`,
  viewport presentation, and overlay coordinate mapping.

**Owned files/modules**

- `apps/web` Studio route/shell/preview composition and focused web tests.

**Dependencies**

- Task 4 and completed Browser Live Preview public contracts.

**Explicit non-goals**

- Parallel renderer/timing, Phase 5 private bridge/routes, authoring property/canvas/timeline logic,
  or Task 12 publication UI.

**Tests**

- Server gate, SSR/import safety, Strict Mode lifecycle equivalence, one controller/subscription,
  same-realm adapters, setDocument update, overlay mapping/letterboxing, disposal, safe errors.

**Acceptance criteria**

- Rendered pixels are owned only by Browser Live Preview and unauthorized users never mount the
  client editor or resolve private resources.

**Documentation updates**

- Route/composition proof and public-contract references.

**Completion gate**

- Web functional tests, Browser Live Preview regressions, accessibility smoke, and repository
  gates pass.

## Task 6 — Schema-Driven Properties, Inputs, Themes, and Dependencies

**Scope**

- Implement editor registries and controls for root metadata/canvas, all eight layer variants,
  common properties, masks/effects, active ranges, approved dependencies, inputs, theme tokens, and
  canonical static/input/theme binding forms.

**Owned files/modules**

- Studio domain editor configuration and `apps/web` property/input/theme/dependency panels.

**Dependencies**

- Tasks 2, 4, and 5.

**Explicit non-goals**

- General gradient fields, schema changes, arbitrary URLs/filesystem paths, customer media upload,
  or component/device management.

**Tests**

- Field registry exhaustiveness against layer discriminators; source-mode changes; defaults/
  constraints; reference rename/delete; invalid local buffers; final validator authority.

**Acceptance criteria**

- Every exposed mutation produces a validated working document and every canonical field in scope
  has one owner; no React-local shadow validation becomes authoritative.

**Documentation updates**

- Editor registry/field coverage evidence.

**Completion gate**

- Focused UI/domain tests, Template Schema regressions, and repository gates pass.

## Task 7 — Canvas, Scene, Layer, and Group Authoring

**Scope**

- Implement single selection, overlay hit/transform controls, move/resize/rotate/anchor, keyboard
  alternatives, zoom/pan, scene/layer create/duplicate/delete/reorder, visibility/lock, z-index and
  equal-z array ordering, group/ungroup, and globally unique ID rewrites.

**Owned files/modules**

- Studio domain commands plus `apps/web` Canvas overlay and scene/layer panels.

**Dependencies**

- Tasks 2, 5, and 6.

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

## Task 8 — Timeline, Keyframes, Transitions, and Audio Authoring

**Scope**

- Implement scene-local millisecond timeline, playhead integration, active ranges, unique property
  tracks, keyframe CRUD/move, four canonical easings, preset expansion, adjacent transitions, and
  canonical audio-track authoring.

**Owned files/modules**

- Studio timeline domain commands and `apps/web` timeline/audio panels.

**Dependencies**

- Tasks 2, 5–7.

**Explicit non-goals**

- Persisted FPS, arbitrary curves/springs, additive animation, interpolation/timing
  reimplementation, or production audio/video export.

**Tests**

- Integer times; ascending uniqueness; one track/property; endpoints; scene/transition constraints;
  reorder/delete invalidation; preset expansion; audio ranges; keyboard/non-drag alternatives.

**Acceptance criteria**

- Template Engine remains timing authority and all timeline commands round-trip through Template
  Schema.

**Documentation updates**

- Timeline/preset ownership and tested matrix.

**Completion gate**

- Timeline/domain tests, Engine regressions, preview integration, and repository gates pass.

## Task 9 — Aspect and Duration Variants

**Scope**

- Implement base/portrait/square/landscape mode, allowed override editors, inherited/override/reset
  display, and complete duration-variant map create/edit/delete behavior.

**Owned files/modules**

- Studio variant domain commands and `apps/web` variant controls.

**Dependencies**

- Tasks 6–8.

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

## Task 10 — Component, Device, Font, and Asset Libraries

**Scope**

- Implement the minimal approved/versioned authoring-library contracts required by Studio.
- Add authorized browse/use and, where product-authorized, capability-gated management for reusable
  components and devices; add approved font/asset browse/use.
- Expand exact component versions into concrete layers and write exact device/font/asset
  dependencies.

**Owned files/modules**

- `packages/component-library`, `packages/device-library`, related server persistence/API modules,
  Studio integration, migrations/tests, and library documentation as approved by the task.

**Dependencies**

- Tasks 2–4 and 6–9.

**Explicit non-goals**

- Runtime component dependency, mutable `latest`, automatic upgrades, arbitrary remote resources,
  customer media library, Template Factory, or broad asset-management product expansion.

**Tests**

- Exact-version pinning; deterministic expansion/placement/grouping; collision rewrites;
  provenance independence; upgrade diff/transaction; device dependency/screen source; capability
  matrix; library update does not alter existing templates.

**Acceptance criteria**

- Persisted TemplateV1 renders without either library and all resources are approved/authorized.

**Documentation updates**

- Actual library contracts, migrations, permissions, and version rules.

**Completion gate**

- Library/API/database/Studio/security tests and repository gates pass.

## Task 11 — Autosave, Undo/Redo, Checkpoints, and Conflict UX

**Scope**

- Integrate the canonical one-flight save queue, dirty generations, explicit Save/checkpoints,
  mutation-ID retry, conflict pause/resolution, bounded undo/redo, and version-history UI across all
  completed authoring mutations.

**Owned files/modules**

- Studio client orchestration/history UI and API integration tests; no new lower-layer behavior.

**Dependencies**

- Tasks 2–10.

**Explicit non-goals**

- Automatic merge, collaborative editing, silent last-write-wins, published-history mutation, or
  retaining UI state in TemplateV1.

**Tests**

- Two tabs; stale saves; out-of-order/lost responses; same/different mutation retry; edits during
  flight; explicit-save drain; connectivity retry; history bounds/grouping/redo invalidation;
  deletion/component/variant/timeline undo; reload/new-draft conflict choices.

**Acceptance criteria**

- No newer local mutation is cleared by an older receipt and no stale browser can overwrite or
  publish a newer draft.

**Documentation updates**

- State/save/history matrices and observed conflict UX.

**Completion gate**

- Deterministic orchestration tests, API/database concurrency regressions, and repository gates
  pass.

## Task 12 — QA, Review, Publication, and Immutable Versioning

**Scope**

- Integrate structural, catalog, resource, accessibility/readability/timing, and deterministic
  test-render checks available in Phase 6.
- Implement workflow transitions, review comments, change requests, approval, recent re-auth/2FA
  enforcement, exact revision/hash binding, semantic-version validation, immutable publication,
  and append-only audit evidence.

**Owned files/modules**

- Studio QA/review UI, API application services, QA adapters, publication transaction, and tests.

**Dependencies**

- Tasks 3–11.

**Explicit non-goals**

- Automatic/direct publication, Template Factory similarity generation, production render/export,
  unpublish/hide unless separately canonicalized, or changing existing project bindings.

**Tests**

- Complete workflow and permission matrix; QA failures; stale QA/review/publication; re-auth; version
  uniqueness/order; immutable bytes; audit append; changes after approval invalidate approval;
  existing project version stability.

**Acceptance criteria**

- Only the exact QA-passed and approved revision/hash can publish once; old versions and projects
  remain unchanged.

**Documentation updates**

- QA coverage/deferrals, workflow, audit events, and publication evidence.

**Completion gate**

- End-to-end API/web/database/security/publication tests and repository gates pass.

## Task 13 — Accessibility, Security, Determinism, and Performance Hardening

**Scope**

- Audit the integrated Studio for WCAG 2.2 AA interaction, keyboard equivalence, focus/errors,
  strict input/resource security, redaction, authorization, bounded history/validation/render/save,
  deterministic ordering, large-valid-template behavior, and lifecycle cleanup.

**Owned files/modules**

- Only Phase 6 defects and hardening tests in their responsible modules; no public redesign.

**Dependencies**

- Tasks 2–12.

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

## Task 14 — Final Independent Audit and Phase Closure

**Scope**

- Independently audit Tasks 1–13 from final source, tests, declarations, manifests, migrations,
  lockfile, canonical docs, authorization/audit behavior, and quality/security evidence without
  trusting completion reports.
- Classify every real finding as Blocker, High, Medium, or Low.

**Owned files/modules**

- Audit evidence and status/index closure only after a clean result.

**Dependencies**

- Tasks 1–13 complete.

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

The current gate is:

```text
Blocker: not yet independently assessed
High: not yet independently assessed
Medium: not yet independently assessed
Low: not yet independently assessed
Implementation gate: CLOSED
```

Only a separate review result of `0 / 0 / 0 / 0` opens Task 2. No phrase in this preparation plan
constitutes a review PASS.

## Phase-Wide Explicit Non-Goals

- Product Spec or completed Phase 1–5 public-contract changes.
- Customer free-form Live Editor, customer media management, or collaboration.
- General gradients or other data not representable by Template Schema 1.0.
- Template Factory, automatic publishing, or AI-dependent generation.
- Queue/worker production image/video export and delivery.
- Billing/credits, marketplace, public developer API, native mobile Studio, or production deploy.

## Final Phase Decision

Template Studio architecture and planning are ready for independent review only. Phase 6 production
implementation is NOT STARTED, and the implementation gate remains CLOSED until Task 1 reports
Blocker 0 / High 0 / Medium 0 / Low 0.
