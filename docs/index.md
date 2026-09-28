# Project Documentation Index

This directory is the source of truth for the project documentation.

Documents marked as PLANNED in this index are future documentation targets and are not expected to exist until their required development phase.

Codex should not read every document for every task.

Use this index to identify only the documentation relevant to the current task.

Always begin by reading:

* `/AGENTS.md`
* `/docs/plans/CURRENT_STATE.md`

---

# Documentation Availability

Not every document listed in this index exists from the first day of the project.

Documentation is created progressively before the development phase that requires it.

Codex must use the status table below before attempting to open a referenced document.

## Status Definitions

### AVAILABLE

The document exists and may be read now.

### PLANNED

The document is intentionally not created yet.

Do not treat this as a broken repository reference.

Do not invent the missing document's contents.

The document must be created before the phase that depends on it begins.

### REQUIRED BEFORE PHASE

The document may not exist yet, but implementation of the stated phase must not begin until the document has been created and reviewed.

---

# Current Documentation Status

| Document                                   | Status                | Required Before                                        |
| ------------------------------------------ | --------------------- | ------------------------------------------------------ |
| `/AGENTS.md`                               | AVAILABLE             | All implementation                                     |
| `/ARCHITECTURE.md`                         | AVAILABLE             | All implementation                                     |
| `/docs/index.md`                           | AVAILABLE             | All implementation                                     |
| `/docs/product/PRODUCT_SPEC.md`            | AVAILABLE             | All implementation                                     |
| `/docs/plans/PHASE_0_FOUNDATION.md`        | AVAILABLE             | Phase 0                                                |
| `/docs/plans/PHASE_0_COMPLETION_AUDIT.md`  | AVAILABLE             | Phase 0 completion                                     |
| `/docs/plans/CURRENT_STATE.md`             | AVAILABLE             | All implementation                                     |
| `/docs/architecture/DATABASE.md`           | AVAILABLE             | Phase 0                                                |
| `/docs/architecture/PROVIDERS.md`          | AVAILABLE             | Phase 0                                                |
| `/docs/security/SECURITY.md`               | AVAILABLE             | Phase 0                                                |
| `/docs/operations/BACKUP_RESTORE.md`       | AVAILABLE             | Phase 0                                                |
| `/docs/product/USER_FLOWS.md`              | PLANNED               | User-product implementation phase                      |
| `/docs/product/PLANS_AND_BILLING.md`       | PLANNED               | Billing / credits phase                                |
| `/docs/product/UI_UX_RULES.md`             | PLANNED               | Product UI / public-site implementation                |
| `/docs/architecture/TEMPLATE_SCHEMA_V1.md` | AVAILABLE             | Phase 1 — Template Schema                              |
| `/docs/architecture/SCENE_ENGINE.md`       | AVAILABLE             | Phase 2 implementation                                |
| `/docs/plans/PHASE_2_SCENE_ENGINE.md`      | AVAILABLE             | Phase 2 implementation                                |
| `/docs/plans/PHASE_2_COMPLETION_AUDIT.md`  | AVAILABLE             | Phase 2 closure                                        |
| `/docs/architecture/SCENE_RENDERER.md`     | AVAILABLE             | Phase 3 implementation                                |
| `/docs/plans/PHASE_3_SCENE_RENDERER.md`    | AVAILABLE             | Phase 3 implementation                                |
| `/docs/plans/PHASE_3_COMPLETION_AUDIT.md`  | AVAILABLE             | Phase 3 closure                                       |
| `/docs/architecture/LIVE_PREVIEW.md`       | AVAILABLE             | Phase 4 implementation                                |
| `/docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md` | AVAILABLE          | Phase 4 planning and implementation                   |
| `/docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md` | AVAILABLE   | Phase 4 implementation gate evidence                  |
| `/docs/plans/PHASE_4_COMPLETION_AUDIT.md` | AVAILABLE             | Phase 4 closure                                       |
| `/docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md` | AVAILABLE | Phase 5 documentation review and implementation       |
| `/docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md` | AVAILABLE | Phase 5 COMPLETE AND CLOSED; Tasks 2–5 complete/live-certified; Task 6 complete |
| `/docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md` | AVAILABLE          | Phase 5 pre-implementation gate evidence; independent review passed 0/0/0/0 |
| `/docs/plans/PHASE_5_COMPLETION_AUDIT.md` | AVAILABLE             | Phase 5 closure                                         |
| `/docs/architecture/TEMPLATE_STUDIO.md`    | AVAILABLE             | Phase 6 review passed 0/0/0/0; Tasks 0–1 complete; Task 2 and production implementation not started |
| `/docs/plans/PHASE_6_TEMPLATE_STUDIO.md`   | AVAILABLE             | Phase 6 review passed 0/0/0/0; Tasks 0–1 complete; Task 2 and production implementation not started |
| `/docs/plans/PHASE_6_DOCUMENTATION_REVIEW.md` | AVAILABLE          | Phase 6 pre-implementation gate evidence; independent review passed 0/0/0/0 |
| `/docs/architecture/TEMPLATE_FACTORY.md`   | REQUIRED BEFORE PHASE | Template Factory implementation                        |
| `/docs/architecture/RENDER_PIPELINE.md`    | REQUIRED BEFORE PHASE | Production render pipeline                             |
| `/docs/seo/SEO_AND_PUBLIC_SITE.md`         | PLANNED               | Public site / SEO phase                                |
| `/docs/operations/DEPLOYMENT.md`           | PLANNED               | Staging / production deployment                        |
| `/docs/operations/RELEASE_CHECKLIST.md`    | PLANNED               | Production release preparation                         |
| `/docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`   | AVAILABLE             | Phase 1                                                |
| `/docs/decisions/DECISIONS.md`             | PLANNED               | Before major architecture decisions begin accumulating |

---

# Missing-Document Rule

Before opening a document referenced elsewhere in this index:

1. Check the Documentation Status table.
2. If the document is `AVAILABLE`, read it when relevant.
3. If it is `PLANNED`, do not report it as a repository error unless the current task already requires it.
4. If it is `REQUIRED BEFORE PHASE`, do not begin that implementation phase until the document exists.
5. Do not create missing documents automatically unless the current task explicitly requests their creation.
6. Do not infer detailed architecture for a planned document when a source-of-truth document has not yet been written.

---

# Phase 0 Required Documentation

Phase 0 implementation currently requires the following documents:

```text
/AGENTS.md
/ARCHITECTURE.md
/docs/index.md
/docs/product/PRODUCT_SPEC.md
/docs/plans/PHASE_0_FOUNDATION.md
/docs/plans/CURRENT_STATE.md
/docs/architecture/DATABASE.md
/docs/architecture/PROVIDERS.md
/docs/security/SECURITY.md
/docs/operations/BACKUP_RESTORE.md
```

All of these documents must be `AVAILABLE` before Phase 0 implementation begins.

Documents belonging to later phases are not Phase 0 blockers merely because they do not exist yet.

---

# Progressive Documentation Rule

Documentation should be created shortly before the phase that depends on it.

Preferred sequence:

```text
Phase 0
→ Foundation documents

Phase 1
→ TEMPLATE_SCHEMA_V1.md
→ PHASE_1_TEMPLATE_SCHEMA.md

Scene Engine phase
→ SCENE_ENGINE.md
→ PHASE_2_SCENE_ENGINE.md

Scene Renderer phase
→ SCENE_RENDERER.md
→ PHASE_3_SCENE_RENDERER.md

Browser Live Preview phase
→ LIVE_PREVIEW.md
→ PHASE_4_BROWSER_LIVE_PREVIEW.md
→ PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md
→ PHASE_4_COMPLETION_AUDIT.md

Local/Test Image Output Validation phase
→ LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
→ PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md
→ PHASE_5_DOCUMENTATION_REVIEW.md
→ PHASE_5_COMPLETION_AUDIT.md

Template Studio phase
→ TEMPLATE_STUDIO.md
→ PHASE_6_TEMPLATE_STUDIO.md
→ PHASE_6_DOCUMENTATION_REVIEW.md

Render phase
→ RENDER_PIPELINE.md

Template Factory phase
→ TEMPLATE_FACTORY.md

Billing phase
→ PLANS_AND_BILLING.md

Public site phase
→ UI_UX_RULES.md
→ SEO_AND_PUBLIC_SITE.md

Production phase
→ DEPLOYMENT.md
→ RELEASE_CHECKLIST.md
```

This prevents speculative documentation from drifting away from the actual implementation.

---


Then read only the documents required for the task being implemented.

---

# Product Documentation

## `/docs/product/PRODUCT_SPEC.md`

Contains the complete frozen V1 product specification.

Read when:

* implementing a V1 feature,
* checking whether a feature belongs in V1,
* resolving product-behavior ambiguity,
* validating user-facing flows,
* confirming plan or template behavior.

Do not silently expand V1 beyond this specification.

---

## `/docs/product/USER_FLOWS.md`

Contains the main end-to-end user flows.

Expected flows include:

* registration,
* login,
* onboarding,
* application/project creation,
* Brand Kit,
* media upload,
* template discovery,
* live editing,
* Store Validator,
* export/render,
* billing,
* credits,
* account security,
* sharing,
* public showcase,
* support.

Read before implementing multi-step user-facing workflows.

---

## `/docs/product/PLANS_AND_BILLING.md`

Contains:

* Free / Creator / Pro definitions,
* credits,
* credit rollover,
* one-time credit packs,
* entitlement rules,
* subscriptions,
* upgrades,
* downgrades,
* regional pricing,
* refunds,
* billing profiles,
* payment-provider behavior.

Read before modifying:

* billing,
* credits,
* plans,
* payment,
* entitlement logic.

---

## `/docs/product/UI_UX_RULES.md`

Contains shared UX and design rules.

Includes:

* responsive behavior,
* dark/light mode,
* CTA rules,
* cards,
* hover/focus states,
* loading states,
* empty states,
* error messages,
* typography,
* radius,
* shadows,
* icons,
* accessibility,
* safe-area behavior.

Read before implementing or redesigning public or authenticated UI.

---

# Architecture Documentation

## `/ARCHITECTURE.md`

Contains the high-level system architecture.

Read when:

* creating a new module,
* changing module boundaries,
* modifying system communication,
* introducing infrastructure,
* evaluating dependency direction.

---

## `/docs/architecture/TEMPLATE_SCHEMA_V1.md`

Defines the canonical template format.

This is a critical compatibility contract.

Read before modifying:

* template root structure,
* scenes,
* layers,
* inputs,
* theme tokens,
* animations,
* responsive variants,
* transitions,
* dependencies,
* validation,
* template versions.

Do not change the schema without tests and compatibility consideration.

---

## `/docs/architecture/SCENE_ENGINE.md`

Defines how validated Template Schema data becomes a resolved scene graph.

Read before modifying:

* Scene Engine,
* live preview,
* layer evaluation,
* transforms,
* theme resolution,
* user bindings,
* responsive layout resolution,
* animation interpolation.

---

## `/docs/architecture/LIVE_PREVIEW.md`

Defines the browser Live Preview host/controller boundary.

It is the canonical Phase 4 contract. The independent Task 2 review and Phase 4 implementation and
closure gates have passed. Read before modifying:

* browser preview orchestration,
* preview logical time or playback scheduling,
* browser renderer resource/surface adapters,
* local media preview lifecycle,
* preview quality or capability behavior,
* preview cancellation, disposal, or error states.

---

## `/docs/architecture/TEMPLATE_STUDIO.md`

Defines the canonical Phase 6 administrator/authorized-Template-Editor architecture, including
TemplateV1/editor-metadata separation, draft revision and publication lifecycle, concurrency,
history, RBAC, preview reuse, authoring semantics, and explicit future-phase boundaries.

Read before modifying:

* canvas,
* layers panel,
* properties panel,
* timeline,
* keyframes,
* responsive template editing,
* component insertion,
* template save/load,
* editor-specific state.

---

## `/docs/plans/PHASE_6_TEMPLATE_STUDIO.md`

Defines dependency-ordered Phase 6 Tasks 0–17. Tasks 0–1 are complete and the independent
documentation review passed at Blocker/High/Medium/Low `0/0/0/0`. Task 2 and Template Studio
production implementation are `NOT STARTED`; the clean gate authorizes only the next
dependency-ordered task.

Read after `TEMPLATE_STUDIO.md` and before reviewing or implementing any Phase 6 task.

---

## `/docs/plans/PHASE_6_DOCUMENTATION_REVIEW.md`

Records the canonical Phase 6 pre-implementation gate evidence. The final independent review
passed at `0/0/0/0`; Task 0 and Task 1 are complete, while Task 2 and Template Studio production
implementation remain not started.

Read after `PHASE_6_TEMPLATE_STUDIO.md` and before beginning Task 2.

---

## `/docs/architecture/TEMPLATE_FACTORY.md`

Defines automatic template generation.

Read before modifying:

* Design DNA,
* design recipes,
* automatic template generation,
* template similarity,
* structural fingerprints,
* automated QA,
* template review queues,
* category balancing.

---

## `/docs/architecture/RENDER_PIPELINE.md`

Defines image/video rendering.

Read before modifying:

* render jobs,
* queue,
* worker,
* retries,
* render cancellation,
* credit reservation,
* image export,
* FFmpeg,
* video export,
* render cache,
* output retention.

---

## `/docs/architecture/DATABASE.md`

Defines database domains and persistence rules.

Read before:

* adding tables,
* modifying database boundaries,
* changing indexes,
* changing ownership relationships,
* introducing migrations,
* changing data-retention behavior.

---

## `/docs/architecture/PROVIDERS.md`

Defines infrastructure-provider abstractions.

Includes:

* StorageProvider,
* MailProvider,
* PaymentProvider,
* future optional provider interfaces.

Read before adding or changing third-party integrations.

---

# Security Documentation

## `/docs/security/SECURITY.md`

Contains security requirements.

Read before modifying:

* authentication,
* authorization,
* sessions,
* 2FA,
* uploads,
* public sharing,
* admin features,
* rate limiting,
* security headers,
* secrets,
* billing security,
* user deletion,
* public moderation.

If a task handles sensitive user or financial data, this document is mandatory reading.

---

# SEO and Public Website

## `/docs/seo/SEO_AND_PUBLIC_SITE.md`

Contains public-site requirements.

Includes:

* landing pages,
* H1/title/meta rules,
* sitemap,
* robots.txt,
* breadcrumbs,
* structured data,
* Open Graph,
* internal linking,
* showcase,
* case studies,
* FAQ,
* blog/guides,
* about,
* contact,
* public status page.

Read before modifying indexable public pages.

---

# Operations Documentation

## `/docs/operations/DEPLOYMENT.md`

Contains:

* local environment,
* staging,
* production,
* deployment order,
* health checks,
* rollback expectations,
* feature flags.

Read before deployment-related changes.

---

## `/docs/operations/BACKUP_RESTORE.md`

Contains:

* backup policy,
* database backup,
* storage backup,
* restore procedures,
* restore verification.

Read before changing persistent data or backup systems.

---

## `/docs/operations/RELEASE_CHECKLIST.md`

Contains the mandatory release gate.

Includes:

* automated tests,
* migration checks,
* security checks,
* secret scans,
* accessibility checks,
* responsive QA,
* render smoke tests,
* billing checks,
* health checks,
* manual approval.

Read before preparing any production release.

---

# Execution Plans

## `/docs/plans/PHASE_0_FOUNDATION.md`

Defines the repository and engineering foundation phase.

Read when working on:

* monorepo setup,
* TypeScript,
* environment validation,
* database connection foundation,
* migration foundation,
* API skeleton,
* worker skeleton,
* linting,
* formatting,
* testing,
* CI basics.

Do not begin product features while this phase is incomplete.

---

## `/docs/plans/PHASE_0_COMPLETION_AUDIT.md`

Records the final Phase 0 checklist evidence, remaining non-blocking maintenance items, and the
formal completion decision.

---

## `/docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`

Defines implementation tasks for Template Schema v1.

Read only after Phase 0 is complete.

---

## `/docs/plans/PHASE_2_SCENE_ENGINE.md`

Defines the ordered implementation and verification tasks for the renderer-neutral Template Engine
and Resolved Scene Graph.

Read only after Phase 1 is complete and the Phase 2 Scene Engine documentation has passed its
pre-implementation review.

---

## `/docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`

Defines the documentation-first, dependency-ordered plan for connecting the completed Template
Engine and Scene Renderer to Browser Live Preview without beginning Template Studio or production
export infrastructure.

Read only after Phase 3 is complete. Phase 4 Task 1 creates the required canonical Live Preview
architecture document, and Task 2 independently reviews it before production implementation.

---

## `/docs/plans/PHASE_4_PREVIEW_DOCUMENTATION_REVIEW.md`

Records the independent Phase 4 Browser Live Preview documentation review, resolved findings,
frozen-contract verification, and the Task 3 implementation-gate decision.

Read after the Phase 4 plan and `LIVE_PREVIEW.md`, before beginning Phase 4 implementation.

---

## `/docs/plans/PHASE_4_COMPLETION_AUDIT.md`

Records the independent final audit evidence, public/package and web boundaries, quality/security
gates, frozen contracts, explicit non-goals, known-issue count, and Phase 4 closure decision.

Read after the Phase 4 plan, canonical Live Preview architecture, and documentation review when
verifying the closed Phase 4 baseline or planning the next phase.

---

## `/docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`

Defines the single self-contained Phase 5 normative V1 PNG-only local/test validation contract:
Playwright `1.63.0`, the exact digest-pinned v1.63.0 Noble OCI index, separately frozen
Linux/amd64 manifest and config digests, and the closed `{index, manifest, config}` cross-store
local-ID set; exact platform pull/compound-reference inspect and buildx
Linux/amd64/load/iidfile/tag flow; sanitized command-specific directory contexts with
common physical bootstrap, separate exact file/directory sets, manifest-semantic identity,
platform-independent path ordering, and Linux mode normalization; dependency-install-only build network;
networkless later build steps; exact local derived-image proof; private runtime entrypoint; preserved
base operational environment plus sanitized
browser/Next environments and validation-route gate; runtime `--network none`, read-only root,
root UID/GID `0:0`, bounded tmpfs/shared memory, and no source/input mounts; stdout-only profile attestation; all active
control-file, inherited-label, timed run-root/CID/tag cleanup, and comparison-aware Private Browser Bridge V1
schemas; direct Node/verified Next CLI launch; public Canvas adapter reuse; exact-six fixtures;
same-realm expected/actual PNG/RGBA comparison, conditional three/four-file inspect artifacts, and diff oracle; resource/finalizer/quiescence; Golden
Manifest V1; safe host write-back; exhaustive private failures; and production-export separation.
No V1 implementation rule depends on a historical appendix or remediation report.

Read before reviewing or implementing any Phase 5 task.

---

## `/docs/plans/PHASE_5_LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`

Defines dependency-ordered Phase 5 Tasks 0–6 against the consolidated normative V1 authority,
including Task 2 immutable image/private bridge foundation, Task 3 deterministic resources/oracles/
profile, Task 4 sole safe writer and initial goldens, and Task 5 CI/security hardening.

The independent review passed at `0/0/0/0`. Task 2 is
`COMPLETE AND LIVE-CERTIFIED`; Task 3 is `COMPLETE AND LIVE-CERTIFIED`; and Task 4 is `COMPLETE AND
LIVE-CERTIFIED`. Task 4's four mandatory-preflight documentation blockers and seven pre-live
implementation/audit blockers remain resolved. Its user-host Docker/Chromium sequence passed the
initial eight-PNG update, validate, both matching inspect runs, the controlled shadow-projection
mismatch proof, final validate, and exact cleanup checks. Task 5's private
security/determinism/lifecycle hardening and authoritative CI workflow were subsequently certified.
The final fail-fast user-host sequence
passed prepare, raw-byte-identical probes, validate 8/8, external-request rejection, frozen-identity
immutability, and corrected cleanup verification. Hosted CI run `36426191848` (run number 8) passed
all 25 authoritative steps on final implementation commit
`eba3f5852aa34b4fe60f0db0649994ad9e061259`. Task 5 is `COMPLETE AND LIVE-CERTIFIED` and Z2 is
satisfied. The final Task 6 independent A–AF audit passed at `0/0/0/0`; Task 6 is `COMPLETE` and
Phase 5 is `COMPLETE AND CLOSED`.

---

## `/docs/plans/PHASE_5_DOCUMENTATION_REVIEW.md`

Defines the independent Phase 5 documentation review protocol and implementation-gate evidence for
the repaired normative V1 contract. The source-of-truth review recorded final unresolved
Blocker/High/Medium/Low counts of `0/0/0/0`, which opened Task 2 implementation; Task 2 subsequently
completed its user-host live certification. Task 3 subsequently completed its user-host live
certification; Task 4 subsequently completed its user-host live certification. Task 5 subsequently
completed its final fail-fast user-host certification and passed hosted CI run `36426191848` on the
final implementation commit. Task 5 is `COMPLETE AND LIVE-CERTIFIED` and Z2 is satisfied. The later
post-implementation Task 6 audit passed at `0/0/0/0`; Task 6 is `COMPLETE` and Phase 5 is
`COMPLETE AND CLOSED`.

---

## `/docs/plans/PHASE_5_COMPLETION_AUDIT.md`

Records the independent A–AF final audit, frozen environment/profile/resource/fixture/golden
identities, hosted and user-host evidence, final quality/security gates, public boundary, and the
`0/0/0/0` decision that closed Phase 5 without starting Template Studio or production export work.

Read after the Phase 5 plan, canonical Local/Test Image Output Validation architecture, and
documentation review when verifying the closed Phase 5 baseline or planning the next phase.

---

## `/docs/plans/CURRENT_STATE.md`

This is the concise current implementation status.

Codex must read this before meaningful implementation work.

It should contain:

* current phase,
* completed work,
* current work,
* last important migration,
* test status,
* known issues,
* next recommended task.

Update it after meaningful implementation tasks.

Do not turn it into a long historical changelog.

---

# Decisions

## `/docs/decisions/DECISIONS.md`

Contains important product and architectural decisions that should not be silently reversed.

Use it when:

* an old architectural decision is questioned,
* a major tradeoff is changed,
* an implementation appears to conflict with a frozen decision.

Major changes should include:

* previous decision,
* new decision,
* reason,
* compatibility impact.

---

# Documentation Reading Rules

Codex should follow these rules:

1. Do not read all documentation for every task.
2. Start with `AGENTS.md` and `CURRENT_STATE.md`.
3. Use this index to locate relevant documents.
4. Read the full product specification only when product scope or behavior requires it.
5. Read architecture documents only for affected subsystems.
6. Do not infer undocumented behavior when the source-of-truth document is available.
7. If two documents conflict, follow the priority rules in `AGENTS.md`.
8. Update documentation when implementation changes documented behavior.
9. Do not silently create a second architecture parallel to documented modules.
10. Preserve V1 Feature Freeze.

---

# Typical Task Examples

## Example: Template Schema task

Read:

* `AGENTS.md`
* `CURRENT_STATE.md`
* `TEMPLATE_SCHEMA_V1.md`

Possibly:

* `PRODUCT_SPEC.md`

Do not automatically read billing or SEO documentation.

---

## Example: Render Worker task

Read:

* `AGENTS.md`
* `CURRENT_STATE.md`
* `ARCHITECTURE.md`
* `RENDER_PIPELINE.md`
* relevant Template/Scene docs if needed

Do not load public-site documentation.

---

## Example: Pricing task

Read:

* `AGENTS.md`
* `CURRENT_STATE.md`
* `PRODUCT_SPEC.md`
* `PLANS_AND_BILLING.md`
* `PROVIDERS.md`

---

## Example: Public landing page

Read:

* `AGENTS.md`
* `CURRENT_STATE.md`
* `UI_UX_RULES.md`
* `SEO_AND_PUBLIC_SITE.md`
* relevant parts of `PRODUCT_SPEC.md`

---

## Example: Authentication change

Read:

* `AGENTS.md`
* `CURRENT_STATE.md`
* `SECURITY.md`
* relevant database/auth documentation

---

# Final Principle

Documentation exists to reduce ambiguity and repeated context loading.

The project should not require Codex to rediscover the architecture from the entire repository on every task.

Use the smallest relevant set of documentation necessary to implement each task safely.
