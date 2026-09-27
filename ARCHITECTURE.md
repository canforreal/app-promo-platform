# ARCHITECTURE.md

## 1. Purpose

This document defines the high-level architecture of the application-promotion asset platform.

The product allows users to upload application branding and screenshots/videos, select or receive recommended templates, edit them with live preview, validate them against store requirements, and export final image/video assets.

The core technical chain is:

```text
Template Schema
    ↓
Scene Engine
    ↓
Live Preview
    ↓
Render Pipeline
    ↓
Image / Video Export
```

This architecture must remain the foundation of the product.

---

# 2. High-Level System Overview

```text
                        ┌─────────────────────┐
                        │      Browser        │
                        │  Next.js Web App    │
                        └─────────┬───────────┘
                                  │
                                  │ HTTPS / API
                                  ▼
                        ┌─────────────────────┐
                        │       API App       │
                        │  Node.js / Fastify  │
                        └───────┬─────┬───────┘
                                │     │
                  ┌─────────────┘     └─────────────┐
                  ▼                                 ▼
        ┌───────────────────┐             ┌───────────────────┐
        │    PostgreSQL     │             │   Local Storage   │
        │                   │             │ StorageProvider   │
        └───────────────────┘             └───────────────────┘
                  │
                  │ jobs
                  ▼
        ┌───────────────────┐
        │ Queue / Scheduler │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │   Render Worker   │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │   Scene Renderer  │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │      FFmpeg       │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │ Exported Assets   │
        │ PNG/JPG/WebP/MP4  │
        └───────────────────┘
```

---

# 3. Monorepo Structure

The project should use a modular monorepo.

Expected structure:

```text
/apps
  /web
  /api
  /worker

/packages
  /template-schema
  /template-engine
  /scene-renderer
  /template-factory
  /component-library
  /device-library
  /store-validator
  /auth
  /billing
  /storage
  /queue
  /shared
  /testing

/docs
```

Responsibilities must remain separated.

Avoid circular dependencies between packages.

---

# 4. apps/web

The web application is responsible for:

* public marketing pages,
* authentication UI,
* user dashboard,
* project management UI,
* template discovery,
* live editor,
* live preview player,
* billing center UI,
* security center,
* account settings,
* admin UI where appropriate.

The web app must not own critical business rules.

It should call the API for:

* persisted project changes,
* billing,
* credits,
* permissions,
* renders,
* admin actions,
* user management.

Client-side state may be used for instant preview and editor interaction.

---

# 5. apps/api

The API application is the central backend service.

Responsibilities include:

* authentication,
* authorization,
* project CRUD,
* template access,
* user profile,
* Brand Kit,
* media metadata,
* render job creation,
* entitlement checks,
* billing,
* credits,
* support,
* analytics events,
* admin operations,
* public content APIs.

The API must remain stateless where practical.

Heavy rendering must never occur inside API request handlers.

---

# 6. apps/worker

The worker application handles asynchronous and expensive tasks.

Responsibilities include:

* image processing,
* video normalization,
* template preview generation,
* image export,
* MP4 rendering,
* FFmpeg processing,
* scheduled cleanup,
* template factory jobs,
* test renders,
* email jobs if later moved async,
* background validation tasks.

Workers consume jobs from the central queue.

Jobs must be safely retryable where practical.

---

# 7. Template Schema Package

`/packages/template-schema`

This package defines the canonical template data format.

Responsibilities:

* root template schema,
* metadata,
* layer definitions,
* scene definitions,
* animation definitions,
* transitions,
* responsive variants,
* user-editable inputs,
* theme tokens,
* dependency references,
* validation,
* schema versioning.

Templates are declarative data.

No executable template code is allowed.

---

# 8. Template Engine Package

`/packages/template-engine`

The Template Engine compiles validated `TemplateV1` data plus a validated
`TemplateRuntimeContextV1`, then resolves that compiled template at a logical `timeMs` into a
resolved logical scene representation. Application/project state is converted to the runtime
context before the engine is called.

Responsibilities:

* template input resolution,
* application-provided runtime input/theme/font override resolution,
* Theme Token resolution,
* responsive variant selection,
* user binding resolution,
* dependency resolution,
* animation preparation,
* validation before rendering.

The Template Engine should not be tightly coupled to browser DOM rendering.

---

# 9. Scene Renderer Package

`/packages/scene-renderer`

The Scene Renderer consumes resolved Scene Engine output.

It should support both:

1. browser live preview,
2. final frame/image rendering.

The renderer-visible Scene Graph contains exactly seven visual node types:

* text,
* image,
* video,
* shape,
* device,
* card,
* effect.

Template Schema `GroupLayer` records are resolved and flattened by the Template Engine. The Scene
Renderer never receives a `group` render node and MUST NOT traverse Template Schema group graphs.

Preview and final render must share the same layout and animation logic as much as technically possible.

---

# 9A. Scene Engine Terminology and Ownership

The term **Scene Engine** is an architectural concept, not a separate package.

There is intentionally no standalone:

```text
/packages/scene-engine
```

package in V1.

The Scene Engine is implemented through the collaboration of:

```text
/packages/template-engine
+
/packages/scene-renderer
```

These packages have different responsibilities and must not duplicate each other.

---

## 9A.1 Template Engine Responsibility

`/packages/template-engine` owns the logical resolution of a validated template.

Its canonical two-stage inputs are:

```text
compileTemplateV1:
  TemplateV1 + TemplateRuntimeContextV1
  → CompiledTemplateV1

resolveSceneGraphAtTime:
  CompiledTemplateV1 + timeMs
  → ResolvedSceneGraphV1
```

Resolution produces a **renderer-neutral resolved Scene Graph**.

There is no separate raw Project/User Inputs argument. The Application/Project Layer converts
project/user and Brand Kit state into `TemplateRuntimeContextV1` before compilation. Phase 2 has no
public FPS, frame-index, raw Brand Kit, or runtime-random-seed Template Engine input.

The Template Engine owns:

* template input binding,
* validation and deterministic application of provided runtime input/theme/font overrides,
* Theme Token resolution,
* responsive variant selection,
* template dependency resolution,
* scene selection,
* layer visibility resolution,
* layer ordering data,
* transform resolution,
* animation/keyframe evaluation,
* easing/interpolation,
* deterministic logical-time evaluation,
* renderer-neutral Scene Graph creation.

The Application/Project Layer owns Brand Kit persistence, loading, inheritance, project/user
override selection, authorization, entitlement, and workspace/project ownership. It converts those
authorized values into `TemplateRuntimeContextV1.inputValues`, `themeOverrides`, and
`fontSelections` as applicable. The Template Engine MUST NOT receive a raw Brand Kit aggregate and
does not own Brand Kit persistence or business rules.

The Template Engine must not depend on:

* browser DOM APIs,
* Canvas implementation details,
* FFmpeg,
* Headless Chromium,
* React component rendering,
* final video codecs.

---

## 9A.2 Scene Renderer Responsibility

`/packages/scene-renderer` owns the visual realization of an already resolved Scene Graph.

It receives:

```text
Resolved Scene Graph
```

and renders it for a specific output environment.

Possible renderer targets include:

```text
Browser Live Preview
Image Frame Renderer
Headless Chromium Renderer
Future Renderer Adapter
```

The Scene Renderer owns:

* translating resolved layers into visual output,
* text drawing/layout realization,
* image drawing,
* device-frame rendering,
* masks,
* clipping,
* visual effects,
* browser preview output,
* deterministic frame rendering for export.

The Scene Renderer must not independently reimplement:

* user input binding,
* Theme Token business rules,
* responsive-template selection,
* entitlement logic,
* template-version selection,
* animation/keyframe interpolation rules.

Those belong to the Template Engine.

---

## 9A.3 Canonical Scene Engine Flow

The canonical architecture is:

```text
Template Schema
      ↓
Validation
      ↓
Template Engine
      ↓
Resolved Scene Graph
      ↓
Scene Renderer
     ├───────────────┐
     ↓               ↓
Live Preview     Export Rendering
                     ↓
                   FFmpeg
                     ↓
                 PNG / MP4
```

When product documentation uses the term:

```text
Scene Engine
```

it refers collectively to:

```text
Template Engine + Scene Renderer
```

unless a more specific package is explicitly named.

---

## 9A.4 Scene Graph Ownership

The canonical Scene Graph type/model belongs to the Template Engine domain.

The Scene Renderer consumes the Scene Graph but must not define a competing incompatible Scene Graph model.

Shared renderer-neutral Scene Graph types may physically live in:

```text
/packages/template-engine
```

or a narrowly scoped shared internal module if required to avoid package cycles.

Do not create duplicate Scene Graph definitions.

---

## 9A.5 Animation Ownership

Animation semantics belong to the Template Engine.

For any specific logical `timeMs`, the Template Engine resolves values such as:

```text
x
y
scale
rotation
opacity
blur
```

The Scene Renderer receives the resolved values.

The renderer must not independently calculate a different animation result.

This is required so that:

```text
Live Preview
```

and:

```text
Final Export
```

produce matching motion.

---

## 9A.6 Responsive Layout Ownership

Responsive template variant selection belongs to the Template Engine.

For example:

```text
portrait
square
landscape
```

selection and associated layout resolution happen before renderer-specific output.

The Scene Renderer MUST NOT independently choose a different template variant.

---

## 9A.7 User Input Ownership

Bindings such as:

```text
{{applicationName}}
{{logo}}
{{screenshot1}}
{{primaryColor}}
```

are resolved by the Template Engine.

The renderer consumes already resolved data.

Renderer implementations must not contain separate product-specific input-binding logic.

---

## 9A.8 Determinism

Canonical deterministic resolution identity is:

```text
TemplateV1
+ TemplateRuntimeContextV1
+ timeMs
= ResolvedSceneGraphV1
```

For the compiled flow, `TemplateV1 + TemplateRuntimeContextV1` deterministically produces the
opaque `CompiledTemplateV1`, and `CompiledTemplateV1 + timeMs` deterministically produces the
Scene Graph. There are no hidden inputs. A future renderer/export layer may convert FPS and frame
index to `timeMs` before calling the engine. Any effect randomness uses persisted Template Schema
values such as `grain.seed`; the Template Engine accepts no independent runtime seed.

Renderer differences should be minimized and must not change product logic.

---

## 9A.9 Package Dependency Direction

Preferred dependency direction:

```text
template-schema
      ↓
template-engine
      ↓
scene-renderer
```

Avoid:

```text
template-engine
      ↔
scene-renderer
```

circular dependencies.

`scene-renderer` may depend on renderer-neutral output/types from the Template Engine.

The Template Engine must not depend on a concrete renderer implementation.

---

## 9A.10 Naming Rule

Use the following terminology consistently in documentation and code:

### Template Schema

Declarative persisted template format.

### Template Engine

Resolves templates, inputs, responsive behavior and animation into a Scene Graph.

### Scene Graph

Renderer-neutral resolved representation of a scene at a specific logical state/frame.

### Scene Renderer

Turns the Scene Graph into visible browser/export output.

### Scene Engine

High-level architectural term covering:

```text
Template Engine + Scene Renderer
```

Do not create a separate `scene-engine` package unless a future documented architecture decision explicitly changes this model.

---

# 10. Scene Graph

The Scene Engine should generate a deterministic scene graph.

Example conceptual model:

```text
Scene
 ├─ Layer
 │   ├─ transform
 │   ├─ opacity
 │   ├─ zIndex
 │   ├─ bindings
 │   └─ animations
 │
 ├─ Layer
 └─ Group
     ├─ Layer
     └─ Layer
```

A scene graph must be renderer-neutral.

---

# 11. Live Preview

Live Preview runs in the browser.

It must not require server rendering for ordinary editing.

Flow:

```text
User Input
   ↓
Local Editor State
   ↓
Template Engine
   ↓
Scene Graph
   ↓
Live Preview
```

Changes such as:

* text,
* color,
* logo,
* screenshot,
* font,
* Brand Kit values

must appear immediately.

Local object URLs may be used for instant file previews before upload completes.

---

# 12. Preview Quality Modes

Live Preview may use reduced quality for low-performance devices.

Example modes:

* Auto
* Low
* Medium
* High

Preview quality must not change final export quality.

Performance detection must use feature/capability checks where possible.

---

# 13. Template Studio

The Template Studio is primarily for admins and Template Editors.

Architecture:

```text
Template Studio UI
       ↓
Editor State
       ↓
Template Schema Model
       ↓
Validation
       ↓
Save Template Version
```

The editor must never save invalid template data.

Major areas:

* canvas,
* layers panel,
* property editor,
* timeline,
* keyframes,
* responsive variants,
* preview,
* component library.

---

# 14. Editor State vs Template State

Editor-only state should not pollute the core Template Schema.

Examples of editor-only state:

* selected layer,
* open panel,
* canvas zoom,
* temporary guides,
* UI selection state.

These should be stored separately from persisted template data.

---

# 15. Animation Architecture

Animations resolve using deterministic logical `timeMs` evaluation. Frame/FPS conversion belongs
to a future renderer/export layer and is not a public Template Engine input.

Core supported values:

* x,
* y,
* scale,
* rotation,
* opacity,
* blur.

Animation evaluation must be deterministic.

Use shared easing functions.

Preview and final render must use the same interpolation rules.

---

# 16. Animation Presets

Animation presets are reusable definitions that generate safe schema-compatible animation data.

Examples:

* Fade,
* Fade Up,
* Slide Left,
* Slide Right,
* Zoom In,
* Pop,
* Blur Reveal,
* Typewriter,
* Phone Float,
* Device Rise,
* Mask Reveal.

Presets must not execute arbitrary code.

---

# 17. Component Library

`/packages/component-library`

Contains reusable higher-level visual components.

Examples:

* Floating Phone,
* Triple Device,
* Glass Card,
* Feature Card,
* Number Card,
* CTA Outro,
* Scene Counter,
* Browser Shell,
* Glow Layer,
* Dot Pattern.

Components must be versioned where compatibility requires it.

---

# 18. Device Library

`/packages/device-library`

Defines reusable device mockups.

Each device may contain:

* device ID,
* version,
* screen aspect ratio,
* mask geometry,
* frame asset,
* safe area,
* perspective presets,
* supported orientations.

Templates reference device IDs/versions rather than hard-coding frames.

---

# 19. Template Factory

`/packages/template-factory`

The Template Factory automatically produces new valid templates.

Input sources:

* category Design DNA,
* design recipes,
* approved components,
* approved fonts,
* approved devices,
* approved assets,
* animation presets,
* responsive rules,
* category demand metrics,
* random seed.

Output:

validated Template Schema.

---

# 20. Template Factory Safety

The factory must not:

* execute generated code,
* create arbitrary JavaScript,
* install dependencies,
* download uncontrolled remote assets,
* publish directly without review.

Generated templates enter:

```text
Draft
 ↓
Automated QA
 ↓
Admin Review
 ↓
Polish
 ↓
Published
```

---

# 21. Template Similarity

Template Factory should produce a structural fingerprint.

Similarity may consider:

* scene order,
* device layout,
* component selection,
* animation selection,
* transition selection,
* timing,
* font pairing,
* spatial composition.

High similarity may cause automatic rejection.

Color changes alone must not count as a unique template.

---

# 22. Design DNA

Each category may define a Design DNA profile.

Example:

```text
Technology
  preferredMotion: medium-fast
  preferredLayouts:
    - device-center
    - triple-device
  preferredVisuals:
    - glow
    - grid
    - glass
  preferredTypography:
    - modern
    - geometric
```

Design DNA is guidance, not a fixed template.

---

# 23. Project Domain

A project represents one user's application-promotion workspace.

A project may contain:

* application identity,
* Brand Kit,
* media assets,
* selected template version,
* editor values,
* render history,
* Store Validator state,
* project status.

Project status examples:

```text
Draft
Preparing
RenderQueued
Ready
Archived
```

---

# 24. Brand Kit Domain

Brand Kit may exist at account level.

A project inherits account Brand Kit values.

Project-level override is supported.

Brand Kit examples:

* app name,
* logo,
* primary color,
* secondary color,
* accent color,
* preferred font,
* slogan.

---

# 25. Media Domain

User media includes:

* images,
* screenshots,
* videos,
* screen recordings,
* audio/music,
* custom fonts where allowed.

Media records should separate:

* original upload,
* normalized working version,
* thumbnail/preview,
* metadata.

---

# 26. Media Processing

Media normalization happens asynchronously where processing is expensive.

Image workflow:

```text
Upload
 ↓
Validation
 ↓
Metadata cleanup
 ↓
Safe re-encode
 ↓
Optimized working copy
 ↓
Thumbnail
```

Video workflow:

```text
Upload
 ↓
Validation
 ↓
Probe codec/FPS/duration
 ↓
Normalize if required
 ↓
Working video
```

---

# 27. StorageProvider

`/packages/storage`

All persistent file operations use StorageProvider.

Conceptual interface:

```text
put()
get()
delete()
exists()
createSignedAccess()
move()
copy()
```

V1 implementation:

LocalDiskStorage.

Future implementations may include:

S3Storage
R2Storage.

Business modules must not directly depend on local filesystem paths.

---

# 28. Queue Architecture

`/packages/queue`

Queue must support:

* enqueue,
* retry,
* scheduled jobs,
* job status,
* cancellation signals,
* worker ownership,
* stale job recovery.

V1 may use PostgreSQL-backed queue infrastructure.

The Phase 0 implementation uses a single generic `queue_jobs` table. Eligible jobs are claimed
atomically with `FOR UPDATE SKIP LOCKED`; ownership-checked transitions prevent a stale worker
from completing another worker's claim. Processing heartbeats support bounded stale-claim
recovery. Job payloads are declarative, JSON-safe, and size-bounded; the queue is not media
storage.

The interval scheduler uses UTC occurrence timestamps. A transaction-scoped PostgreSQL advisory
lock coordinates scheduler actors, while a persistent unique occurrence key prevents duplicate
enqueueing after a restart. No product job types, handlers, or schedules are registered during
Phase 0.

Architecture must allow later replacement without rewriting business domains.

---

# 29. Render Job State Machine

Render jobs must use a controlled state machine.

The canonical states are:

```text
credit_reserved
      ↓
queued
      ↓
processing
      ↓
finalizing
      ↓
completed
```

Terminal alternatives include:

```text
failed
cancelled
```

A render requiring credits must never become worker-processable before a valid credit reservation exists.

Clients must not be allowed to set render job states directly.

State transitions must be performed by trusted application/worker services.

---

## 29.1 Render Creation Atomicity

Render-job creation and credit reservation are one logical operation.

The canonical creation flow is:

```text
Validate Render Request
        ↓
Validate Project / Ownership
        ↓
Validate Entitlements
        ↓
Validate Available Credits
        ↓
BEGIN DATABASE TRANSACTION
        ↓
Create Render Job
        ↓
Create Credit Reservation Ledger Entry
        ↓
Set Job State = credit_reserved
        ↓
COMMIT TRANSACTION
```

If any transaction step fails:

```text
ROLLBACK
```

and neither:

* a committed render job,
* nor a committed credit reservation

may remain.

This rule prevents:

* jobs without credits,
* credits without jobs,
* partially-created financial state.

---

## 29.2 Queue Transition

Only after the render creation transaction has committed successfully may the job be made available to the queue.

Canonical flow:

```text
credit_reserved
      ↓
enqueue
      ↓
queued
```

The queue/worker system must never process an uncommitted render job.

---

## 29.3 Enqueue Failure Recovery

It is possible for the database transaction to commit successfully but queue publication to fail.

In that situation the job remains:

```text
credit_reserved
```

and must not lose the user's credits permanently.

A recovery/reconciliation process must detect stale `credit_reserved` jobs.

It may:

1. retry enqueueing the job, or
2. cancel the job safely and release the credit reservation.

Do not leave stale credit reservations indefinitely.

---

## 29.4 Processing

A worker may claim only a valid queued job.

Canonical transition:

```text
queued
   ↓
processing
```

Worker ownership/claiming must prevent two workers from processing the same job simultaneously.

---

## 29.5 Finalization

After rendering succeeds:

```text
processing
    ↓
finalizing
```

Finalization may include:

* writing final output,
* verifying output integrity,
* storing render metadata,
* completing credit consumption.

Only after successful finalization:

```text
finalizing
    ↓
completed
```

---

## 29.6 Successful Credit Consumption

On successful render completion, the corresponding credit reservation becomes consumed.

The reservation must not be consumed twice.

The operation should be transactional where necessary.

---

## 29.7 Render Failure

If rendering fails permanently after retries:

```text
processing
    ↓
failed
```

The reserved credit must be released unless documented product policy explicitly determines otherwise.

Failure handling must be idempotent.

Repeated failure callbacks must not release the same reservation multiple times.

---

## 29.8 Render Cancellation

A valid cancellation may transition:

```text
credit_reserved → cancelled
queued          → cancelled
processing      → cancelled
```

Processing cancellation is allowed only where safe cancellation is technically possible.

A successfully cancelled render releases its unused credit reservation.

---

# 30. Render Pipeline

The canonical production render flow is:

```text
User requests export
        ↓
API validates authentication
        ↓
API validates project ownership
        ↓
API validates template/export settings
        ↓
Entitlement validation
        ↓
Available-credit validation
        ↓
BEGIN DATABASE TRANSACTION
        ↓
Create Render Job
        ↓
Create Credit Reservation
        ↓
Job State = credit_reserved
        ↓
COMMIT
        ↓
Queue Publication
        ↓
Job State = queued
        ↓
Worker Claims Job
        ↓
Job State = processing
        ↓
Template Engine
        ↓
Resolved Scene Graph
        ↓
Scene Renderer
        ↓
Frame / Image Output
        ↓
FFmpeg when video
        ↓
Job State = finalizing
        ↓
Store Final Output
        ↓
Consume Credit Reservation
        ↓
Job State = completed
```

Failure paths must release or reconcile reserved credits correctly.

---

## 30.1 Canonical Ownership

The API owns:

* request validation,
* authorization,
* entitlement validation,
* initial render-job transaction.

The Queue owns:

* scheduling,
* delivery,
* retry coordination.

The Worker owns:

* processing,
* rendering,
* finalization requests.

The Billing/Credit domain owns:

* reservation,
* consumption,
* release.

The StorageProvider owns:

* final binary persistence.

No module should silently duplicate another module's responsibility.

---

## 30.2 No Render Without Reservation

If an export requires credits:

```text
No valid reservation
=
No render processing
```

Workers must not bypass credit state.

Free operations that cost zero credits may still use the same job lifecycle with an explicitly zero-cost reservation/authorization model if this simplifies consistency.

---

## 30.3 Reconciliation

A scheduled reconciliation job must eventually handle abnormal states such as:

* `credit_reserved` but never queued,
* queued job with no worker progress for too long,
* processing job whose worker died,
* completed output with unresolved credit reservation,
* failed/cancelled job with unreleased reservation.

Reconciliation must favor financial consistency and traceability.


---

# 31. Image Export

Supported final image formats:

* PNG,
* JPG,
* WebP.

Export must use the same Scene Engine layout model as preview.

---

# 32. Video Export

Video export uses:

* Scene Engine,
* scene/frame evaluation,
* rendering,
* FFmpeg encoding.

V1 supports MP4.

Quality presets are entitlement-controlled.

---

# 33. Render Cache

Render cache fingerprint should include:

* template version,
* project values,
* media fingerprints,
* export dimensions,
* FPS,
* duration,
* theme values,
* relevant render settings.

Identical valid renders may reuse cached output.

---

# 34. Store Validator

`/packages/store-validator`

Store validation rules are data-driven.

Do not hard-code all rules throughout UI code.

Possible rule types:

* width,
* height,
* aspect ratio,
* filesize,
* file type,
* safe area,
* platform-specific requirements.

Rules may be maintained through admin tools.

---

# 35. Template Discovery

Template discovery uses:

* category,
* subcategory,
* tags,
* style,
* aspect ratio,
* duration,
* device,
* plan accessibility,
* current project,
* historical preferences.

Initial search uses PostgreSQL full-text and structured filters.

---

# 36. Recommendation Engine

V1 recommendations can use deterministic/rule-based scoring.

Signals may include:

* detected category,
* Brand Kit colors,
* current project media,
* previous favorites,
* previous exports,
* template performance.

AI must not be required for core recommendations.

---

# 37. Authentication Domain

`/packages/auth`

Supported identities:

* email/password,
* Google,
* GitHub.

Identity and user account are separate concepts.

Multiple verified identities may belong to one user.

---

# 38. Session Architecture

Sessions should support:

* multiple devices,
* revocation,
* suspicious login detection,
* account-level security events.

Admin sessions have stricter requirements.

---

# 39. Authorization Architecture

Authorization is enforced server-side.

Typical checks:

```text
User
  ↓
Resource ownership
  ↓
Workspace/role permission
  ↓
Entitlement
  ↓
Operation allowed
```

Never rely on frontend visibility as authorization.

---

# 40. Billing Architecture

`/packages/billing`

Billing business logic is provider-neutral.

Domains include:

* plans,
* subscriptions,
* entitlement snapshots,
* credits,
* credit ledger,
* billing profile,
* refunds,
* coupons,
* regional pricing.

---

# 41. PaymentProvider

Provider abstraction supports operations such as:

* checkout/payment creation,
* verification,
* subscription creation,
* subscription cancellation,
* refunds,
* webhook verification.

V1 may use iyzico.

Provider-specific implementation stays behind adapter boundaries.

---

# 42. Credit Ledger

Credit changes are immutable transactions.

Example types:

```text
subscription_grant
credit_purchase
render_reservation
render_consumption
render_release
refund
admin_adjustment
expiration
```

Current balance is derived or maintained transactionally from ledger state.

---

# 43. Entitlement Engine

Feature access uses centralized entitlement checks.

Example:

```text
canExport4K(user)
canUseCustomFont(user)
maxProjects(user)
maxConcurrentRenders(user)
templateTier(user)
```

Do not duplicate entitlement logic across UI and API.

---

# 44. Notification Architecture

Notification types include:

* security,
* billing,
* render completion,
* support reply,
* template news,
* campaigns,
* system status.

Channels may include:

* in-app,
* email,
* future push.

Mandatory operational/security notifications cannot be disabled.

---

# 45. MailProvider

`MailProvider` abstracts SMTP/mail provider implementation.

V1 uses SMTP-based provider.

Advanced deliverability systems are not required in V1.

---

# 46. Support Domain

Support includes:

* ticket creation,
* ticket category,
* user reply,
* admin reply,
* status,
* timestamps,
* response target metadata.

Public contact form is separate from authenticated support tickets.

---

# 47. Admin Domain

Admin is protected by RBAC.

Possible roles:

* Super Admin,
* Template Editor,
* Support,
* Finance.

Permissions must be granular.

---

# 48. Audit Domain

Audit logs record important admin/security events.

Audit entries should include:

* actor,
* action,
* target,
* timestamp,
* relevant metadata,
* correlation ID where useful.

Audit records are append-only.

---

# 49. Analytics Architecture

Product analytics are separate from operational logs.

Analytics events must not include private user media content.

Examples:

* onboarding completed,
* template viewed,
* template selected,
* template favorited,
* render completed,
* render failed,
* plan converted.

Consent must be respected.

---

# 50. Public Website Architecture

Public pages include:

* home,
* pricing,
* templates,
* categories,
* template detail,
* showcase,
* case studies,
* blog/guides,
* FAQ,
* about,
* contact,
* legal pages,
* status page.

Public marketing pages must not load the heavy editor bundle unnecessarily.

---

# 51. SEO Architecture

Indexable content should support:

* title,
* H1,
* meta description,
* canonical,
* Open Graph,
* structured data,
* breadcrumbs,
* sitemap,
* robots policy.

Private dashboard and project pages must be noindex/private.

---

# 52. Theme Architecture

Design System defines light and dark theme token sets.

Theme state sources:

1. user override,
2. system preference,
3. default theme.

Theme must be persisted for authenticated users where appropriate.

---

# 53. Responsive Architecture

Shared breakpoints should be centralized.

Typical groups:

* mobile,
* tablet,
* desktop,
* wide.

Individual pages should not invent incompatible breakpoint systems.

---

# 54. Accessibility Architecture

Accessibility is treated as a system concern.

Components should implement:

* semantic structure,
* keyboard access,
* focus states,
* screen reader labels,
* reduced-motion handling,
* contrast compliance.

Accessibility checks belong in the release process.

---

# 55. Configuration Architecture

Application configuration is separated into:

* public runtime config,
* private server config,
* secrets.

Do not accidentally expose private config to browser bundles.

Environment validation must happen at startup.

---

# 56. Environment Model

Three primary deployment environments:

```text
local
staging
production
```

Automated verification uses a separate `test` environment. It must use dedicated test-only
database, storage, and configuration boundaries and must never target staging or production.

Each has independent:

* database,
* secrets,
* storage namespace,
* OAuth config,
* mail config where possible,
* analytics settings.

Staging must not use production user data.

---

# 57. Health Architecture

Health monitoring should expose internal checks for:

* API,
* database,
* queue,
* worker,
* disk/storage,
* mail,
* payments where safe.

Public status page must expose only appropriate summarized information.

---

# 58. Backup Architecture

Backups include:

* database,
* critical template data,
* required persistent storage.

Policy:

* daily incremental,
* weekly full,
* periodic restore verification.

A backup is not considered reliable unless restoration has been tested.

---

# 59. Migration Architecture

Schema changes use versioned migrations.

Production migration flow:

```text
Pre-check
 ↓
Backup / safety verification
 ↓
Migration
 ↓
Application deployment
 ↓
Health checks
```

Rollback/recovery strategy must be known before high-risk migrations.

---

# 60. Deployment Architecture

Deployment pipeline concept:

```text
Code
 ↓
Static checks
 ↓
Tests
 ↓
Build
 ↓
Migration check
 ↓
Deploy
 ↓
Health check
 ↓
Render smoke test
 ↓
Manual approval
```

Critical failures block release.

---

# 61. Feature Flags

Feature flags allow safe module-level control.

Examples:

* video export,
* Template Factory,
* showcase,
* payments,
* experimental feature.

Feature flags must not be used as a substitute for proper authorization.

---

# 62. Cache Architecture

Different content types require different strategies.

Public content:

cache-friendly.

Sensitive/private content:

user-scoped or no-store.

Payment/auth:

normally no-store.

Invalidation should use:

* version,
* tags,
* explicit events,
* TTL where appropriate.

---

# 63. Security Boundary

The system must assume:

* browser input is untrusted,
* uploads are untrusted,
* external provider responses can fail,
* users may tamper with IDs,
* repeated webhooks may occur,
* render workers may crash mid-job.

Architecture must recover safely from these conditions.

---

# 64. Public vs Private Data

Public data examples:

* published templates,
* public showcase items,
* public blog posts.

Private data examples:

* user projects,
* source media,
* billing,
* private Brand Kits,
* security events.

Private data must never become public solely because a predictable ID is known.

---

# 65. Legal Architecture

Legal documents are versioned entities.

User acceptance references a specific legal-document version.

Current public legal content may use dynamic company variables.

Accepted historical snapshots remain immutable.

---

# 66. Moderation Architecture

Moderation applies primarily to user-published public showcase content.

Flow may include:

```text
content submitted
 ↓
risk check
 ↓
published / held
 ↓
user report
 ↓
admin review
 ↓
action
```

Actions must be auditable.

---

# 67. Dependency Boundaries

Avoid dependency direction such as:

```text
billing → web UI
template-schema → database
scene-renderer → admin UI
```

Prefer domain packages that can run independently of specific presentation layers.

---

# 68. Dependency Direction

Preferred conceptual direction:

```text
UI
 ↓
API / Application Services
 ↓
Domain Packages
 ↓
Infrastructure Adapters
```

Template Schema and core domain types should be among the most stable, low-dependency modules.

---

# 69. Failure Recovery

System design must consider:

* worker crash,
* database transaction failure,
* upload interruption,
* provider timeout,
* duplicate webhook,
* partial render,
* disk full,
* email failure.

Failure must not silently corrupt billing/project state.

---

# 70. Initial V1 Development Order

The architecture should be implemented in the following order.

The distinction between **renderer validation** and **production export** is important.

## Step 1 — Repository Foundation

Establish:

* monorepo,
* configuration,
* database foundation,
* migration foundation,
* API foundation,
* worker foundation,
* provider boundaries,
* tests.

No product rendering yet.

---

## Step 2 — Template Schema v1

Implement:

* root template schema,
* scenes,
* layers,
* inputs,
* theme tokens,
* responsive variants,
* animation definitions,
* validation,
* versioning.

Do not begin Template Studio before the schema is stable enough for implementation.

---

## Step 3 — Template Engine / Scene Engine Core

Implement:

* input resolution,
* responsive variant selection,
* Theme Token resolution,
* deterministic Scene Graph,
* layer evaluation,
* animation/keyframe evaluation.

---

## Step 4 — Browser Live Preview

Implement browser rendering from the resolved Scene Graph.

Validate:

* text,
* image,
* shape,
* device,
* user-input changes,
* theme changes,
* deterministic frame evaluation.

Live Preview should update without server-side rendering for ordinary editing.

---

## Step 5 — Local/Test Image Output Validation

Before building the production render queue, prove that the same Scene Engine can generate deterministic image output.

This step is a technical renderer validation only.

It may use:

* local development tooling,
* test harnesses,
* render fixtures,
* snapshot/reference outputs.

The purpose is to verify:

```text id="b8rso2"
Template Schema
      ↓
Template Engine
      ↓
Scene Graph
      ↓
Scene Renderer
      ↓
Image Output
```

This is NOT yet the public production export feature.

Do not expose this local/test renderer as the final user export pipeline.

The canonical Phase 5 contract is
`/docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md`. Phase 5 validates PNG only through one
digest-pinned authoritative Linux OCI browser profile (including when launched from a Windows
host). Its active isolation model is sanitized deterministic command context → Docker build from
the exact official Playwright base → verified derived image ID → runtime from that ID with
`--network none`, read-only root, bounded temporary storage, and no source/input mounts. The
image-supplied Chromium and exact matching Playwright package are used without browser download.
V1 production PNG/JPG/WebP export remains Step 9 work.
Phase 5 adds no public export API, RenderJob, queue/worker, storage, credit, or production Headless
Chromium path.

---

## Step 6 — Template Studio Foundation

Implement:

* canvas,
* layer selection,
* properties,
* save/load,
* basic transforms.

---

## Step 7 — Timeline / Keyframes / Animation Editing

Implement:

* timeline,
* playhead,
* keyframes,
* easing,
* animation presets,
* responsive editing.

---

## Step 8 — Production Queue / Worker Infrastructure

Before enabling user-facing production export, implement:

```text id="e8l4u1"
API
 ↓
Render Job
 ↓
Credit Reservation when required
 ↓
Queue
 ↓
Worker
 ↓
Renderer
 ↓
Storage
```

Production export must use this path.

---

## Step 9 — Production Image Export

After queue/worker infrastructure exists, integrate deterministic image rendering into the production render pipeline.

Supported formats include:

* PNG
* JPG
* WebP

User-facing image export must not bypass production queue/worker rules merely because image rendering is lighter than video rendering.

A future documented optimization may allow selected lightweight operations to use another safe path, but V1 production behavior uses the render pipeline.

---

## Step 10 — MP4 Render Pipeline

Add:

* frame generation,
* FFmpeg,
* MP4 encoding,
* retries,
* cancellation,
* output validation,
* render cache.

---

## Step 11 — Projects / Brand Kit / Media

Implement product domains for:

* projects,
* media,
* Brand Kit,
* working assets,
* project state.

---

## Step 12 — Template Discovery

Implement:

* categories,
* tags,
* filters,
* search,
* recommendations.

---

## Step 13 — Store Validator

Implement required store validation behavior.

---

## Step 14 — Template Factory

Implement:

* Design DNA,
* recipes,
* procedural generation,
* similarity,
* QA,
* review workflow.

---

## Step 15 — Authentication / Security

Complete:

* authentication,
* sessions,
* OAuth,
* Security Center,
* user 2FA,
* admin 2FA,
* authorization.

Foundation security remains active before this phase; this step completes the product feature set.

---

## Step 16 — Plans / Credits / Billing

Implement:

* plans,
* entitlements,
* credit ledger,
* subscriptions,
* payment provider,
* Billing Center.

---

## Step 17 — Admin / Support / Moderation

Implement:

* RBAC,
* support,
* admin management,
* moderation,
* legal workflows.

---

## Step 18 — Public Website / SEO

Implement:

* landing pages,
* pricing,
* templates,
* showcase,
* case studies,
* blog,
* SEO infrastructure.

---

## Step 19 — Production Hardening

Complete:

* security hardening,
* backup automation,
* staging,
* release gates,
* monitoring,
* accessibility QA,
* browser QA.

---

## Step 20 — Closed Beta

Run the documented controlled beta before public launch.

---

## Production Export Rule

The key distinction is:

```text id="7rw11l"
Local/Test Image Output Validation
≠
Production Image Export
```

A local/test renderer may be developed before queue/worker infrastructure in order to prove Scene Engine correctness.

Its Phase 5 PNG output is validation evidence only. It is not a downloadable product artifact and
does not implement the V1 production PNG/JPG/WebP format set.

However:

> No user-facing production image or video export should be considered complete until it uses the production render job / queue / worker architecture.

This resolves the apparent conflict between renderer development order and production-render architecture.


---

# 71. Architecture Success Criteria

The architecture is considered fundamentally validated when:

1. a valid template can be represented by Template Schema v1,
2. invalid templates are reliably rejected,
3. Scene Engine resolves the template deterministically,
4. user inputs update Live Preview instantly,
5. the same scene model can produce a final image export,
6. video rendering can consume the same animation model,
7. old projects remain stable across template version changes.

Until these are demonstrated, avoid premature expansion into secondary product areas.
