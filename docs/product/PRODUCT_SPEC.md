# PRODUCT_SPEC.md

# Application Promotion Asset Platform

## Frozen V1 Product Specification

**Status:** V1 Feature Freeze
**Scope:** Consolidated product decisions
**Brand:** Temporary / configurable
**Primary platform:** Web
**Future platform:** Native mobile using the same backend
**Primary audience:** Mobile/web application developers, indie makers, agencies and product teams

---

# 1. Product Vision

The platform enables users to create professional promotional images and videos for:

* Apple App Store,
* Google Play,
* social media,
* application landing pages,
* promotional campaigns.

The product is designed specifically for application marketing assets.

It is not intended to be a general-purpose design platform.

The primary promise is:

> Upload your application assets, choose a suitable template, edit everything live, and export store-ready promotional assets without needing to write prompts or learn professional video software.

---

# 2. Core User Experience

The default user flow is:

```text
Create Account
    ↓
Create Project
    ↓
Application Name
    ↓
Upload Logo
    ↓
Upload 3–5 Screenshots
    ↓
Optional Video / Screen Recording / Music
    ↓
Automatic Category Detection
    ↓
Recommended Templates
    ↓
Choose Template
    ↓
Live Editing
    ↓
Store Validation
    ↓
Image / Video Export
```

The user should not be required to describe the application in a long text prompt.

---

# 3. Product Positioning

The product is not:

* Canva,
* Adobe After Effects,
* a general video editor,
* an AI prompt platform,
* a code-generation tool.

The product is:

> A specialized application-promotion asset creation platform.

Positioning messages may use controlled wording such as:

> This is not a general design tool — it is built specifically for application promotion assets.

Do not overuse this messaging.

---

# 4. Supported V1 Outputs

## 4.1 Image

Supported formats:

* PNG
* JPG
* WebP

## 4.2 Video

Supported format:

* MP4

## 4.3 Primary Aspect Ratios

* 9:16
* 1:1
* 16:9

Additional store-specific dimensions must be handled through export presets.

## 4.4 Quality Tiers

The product supports plan-controlled export quality.

Example capability structure:

### Free

* limited resolution,
* watermark,
* limited number of exports.

### Creator

* 1080p,
* no watermark,
* increased rendering limits.

### Pro

* 1080p,
* optional 4K where supported,
* optional 60 FPS where supported,
* higher limits and priority.

Exact limits must come from the entitlement system rather than hard-coded UI conditions.

---

# 5. Projects

A project represents one application promotion workspace.

A project may contain:

* application name,
* logo,
* Brand Kit,
* screenshots,
* screen recordings,
* music,
* selected template,
* selected template version,
* editing values,
* export history,
* render history,
* Store Validator results.

Supported project states include:

* Draft
* Preparing
* Render Queued
* Ready
* Archived

---

# 6. Project Creation

The initial onboarding should remain short.

Required starting information:

* application name,
* logo,
* 3–5 screenshots.

Optional:

* screen recording,
* video,
* music.

The user should not be forced to complete a long questionnaire before reaching templates.

---

# 7. Automatic Application Classification

The system should classify an application using multiple signals, including:

* application name,
* logo,
* screenshot visual content,
* available screenshot text,
* existing metadata where applicable.

The system must not depend solely on logo color.

Classification should return confidence values.

Example:

```text
Technology      48%
Productivity    41%
Business        11%
```

When confidence is low, multiple relevant category suggestions should be shown rather than forcing one category.

The user can manually change the suggested category.

---

# 8. Categories

Categories are hierarchical.

Example:

```text
Technology
  ├─ AI
  ├─ Developer Tools
  └─ Productivity

Health
  ├─ Fitness
  └─ Wellness

Finance
Gaming
Education
Art
E-Commerce
Music
Travel
```

The system must allow additional categories and subcategories without redesigning the database.

---

# 9. Tags

Templates may also contain searchable tags.

Examples:

* dark
* light
* minimal
* glass
* neon
* modern
* clean
* gaming
* elegant
* corporate
* iPhone
* Android
* 3D
* fast
* cinematic

Tags may be generated automatically but must remain editable by admins.

---

# 10. Template Discovery

Users must be able to discover templates using:

* category,
* subcategory,
* tags,
* visual style,
* duration,
* aspect ratio,
* device type,
* platform,
* template tier.

The system may also personalize results using:

* current project category,
* Brand Kit colors,
* previous template usage,
* previous favorites,
* previous exports.

Users must be able to reset recommendation history.

---

# 11. Template Access Tiers

Templates are divided into access tiers such as:

* Free
* Creator
* Pro

Locked templates should still be visible in preview form.

Users should be able to understand what they gain by upgrading.

---

# 12. Template Card Behavior

Template cards should show a static thumbnail by default.

On hover or tap:

* play a short optimized preview loop.

Do not autoplay full videos for every card simultaneously.

Template detail pages may show the full demonstration.

---

# 13. Template Ratings

Users may:

* rate templates,
* submit short feedback,
* report problems.

Metrics may include:

* views,
* selections,
* favorites,
* exports,
* completion/conversion,
* ratings.

This data may influence Template Factory decisions.

---

# 14. Template Problem Reports

Users may report template problems using categories such as:

* visual problem,
* text overflow,
* broken animation,
* inappropriate content,
* incorrect store formatting,
* other.

Reports must be visible to administrators.

---

# 15. Favorites and Collections

Users can:

* favorite templates,
* view recently used templates,
* create custom collections.

---

# 16. Live Editor

The customer-facing editor must remain intentionally simple.

Users may edit only the fields exposed by the template.

Typical editable values:

* logo,
* screenshot,
* video,
* application name,
* title,
* subtitle,
* CTA copy,
* theme colors,
* allowed fonts.

Users should not be required to manipulate advanced timeline/keyframe controls.

---

# 17. Locked Template Design

The template designer may lock:

* element positions,
* element sizes,
* animations,
* transitions,
* scene durations,
* layer structure,
* device layout.

This prevents end users from unintentionally breaking the visual design.

---

# 18. Live Preview

All editable user inputs must update the preview immediately.

Examples:

* typing one character updates immediately,
* changing a screenshot updates immediately,
* changing a color updates immediately,
* changing a font updates immediately.

Ordinary preview updates must not require a server render.

Browser Live Preview starts paused at logical time zero and renders the initial frame. It does not
autoplay and does not automatically loop. Play from an ended preview and explicit Replay both
restart from zero and play forward. Seeking while already playing continues playback from the
selected time; seeking while paused remains paused. Reaching the exact timeline endpoint stops
playback in an ended state.

When the browser document is hidden, logical preview progression is suspended. Returning to a
visible document resumes from the retained time only when playback was active and the user did not
pause in the meantime. Hidden time is never applied as a catch-up jump.

When `prefers-reduced-motion: reduce` becomes active during playback, Browser Live Preview pauses at
the current logical time and does not resume automatically. Explicit Play, Replay, and Seek remain
available and retain the template's canonical animation semantics. Returning to no-preference does
not autoplay.

---

# 19. Local Media Preview

Where safe and appropriate, local browser object URLs may be used so selected media appears in
preview before upload completes.

The file may upload in the background.

Browser Live Preview V1 accepts PNG, JPEG, and WebP images; MP4 and WebM video containers; and
WOFF2, WOFF, TTF, and OTF custom fonts. These preview input formats do not change the separate
production export output formats. SVG and non-allowlisted preview inputs are unsupported.

Browser Live Preview V1 accepts images up to `25 MiB`, `8192 px` per axis, and `40,000,000` total
pixels; videos up to `256 MiB`, `3840 x 2160`, `8,294,400` total pixels, and `300,000 ms`; and fonts
up to `10 MiB`. Video source FPS must be at most 60 when reliable metadata is available; missing
reliable FPS metadata alone does not reject the source. Current local `Blob`/`File` mappings total at
most `512 MiB` encoded bytes per preview session. Oversized sources are rejected for preview rather
than silently downscaled, transcoded, trimmed, compressed, or frame-rate changed. These limits do
not define upload, storage, or export policy.

---

# 20. Preview Quality

The system supports exactly these preview quality modes.

Canonical modes:

* Auto
* Low
* Medium
* High

Auto mode should adapt to the user's device performance.

Final export quality must not be affected by preview quality.

Preview quality changes only continuous visual-playback sampling cadence:

* Low accepts at most 15 playback render intents per second.
* Medium accepts at most 30 playback render intents per second.
* High may accept every eligible browser animation-frame callback and has no separate 60 FPS cap.
* Auto maps `navigator.hardwareConcurrency` once per selection: 4 or fewer logical processors use
  Low, 5–7 use Medium, 8 or more use High, and missing/invalid values use Medium.

Initial frames, edits, explicit seeks, pause/replay frames, visibility resume, resource replacement,
and logical Canvas-size changes are not delayed by this cadence. Quality modes do not change Scene
Graph semantics, Canvas backing dimensions, CSS viewport fit, resource/decode quality, or export
FPS. They do not downsample preview resources or use render-duration benchmarks.

The preview Canvas uses centered CSS contain fit. The entire logical Canvas remains visible without
stretching or cropping; unused container space is letterbox/pillarbox presentation area. Canvas
backing dimensions remain the exact logical Scene Graph dimensions and are not multiplied by
device-pixel ratio.

Browser Live Preview V1 supports current stable plus the previous two major releases of Google
Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari on desktop. Capability detection remains
authoritative; the preview does not change rendering semantics based on browser-name/version
sniffing.

---

# 21. Brand Kit

Users may define a global Brand Kit.

Possible Brand Kit values:

* application name,
* logo,
* primary color,
* secondary color,
* accent color,
* preferred font,
* slogan.

A project inherits Brand Kit values.

Project-level overrides are allowed.

---

# 22. Theme Tokens

Templates should use semantic theme tokens rather than exposing every layer color.

Core examples:

* Primary
* Secondary
* Accent
* Background
* Text

Optional additional tokens may exist when required.

Changing a token may update:

* buttons,
* glow,
* card borders,
* indicators,
* selected shapes,
* highlights.

---

# 23. User Text Fields

Template text inputs should support:

* character limits,
* line limits,
* examples/placeholders,
* automatic font shrinking where defined,
* overflow warnings.

The product should avoid silent text overflow.

---

# 24. Text Suggestions

Templates may offer predefined category-based text suggestions.

Examples:

* productivity headlines,
* finance headlines,
* fitness CTAs.

Optional AI assistance may later suggest alternative copy.

Core functionality must never depend on paid AI services.

---

# 25. Fonts

The platform includes an approved font library.

Fonts should:

* be suitable for commercial use,
* support the required language characters,
* behave consistently between preview and export.

Pro users may upload custom fonts where allowed.

Users uploading custom fonts must confirm they have rights to use them.

---

# 26. User Media

Supported user media may include:

* logo,
* screenshots,
* images,
* screen recordings,
* videos,
* audio/music,
* custom fonts for eligible plans.

---

# 27. Media Optimization

Images should be safely processed using:

* metadata cleanup,
* safe re-encoding,
* resizing where appropriate,
* optimized working copies,
* thumbnails.

Videos should be inspected for:

* codec,
* resolution,
* FPS,
* duration,
* file integrity.

Unsupported media should be normalized/transcoded where possible.

---

# 28. Media Privacy

All user source media is private by default.

Private source files must not become public through predictable URLs.

Public showcase pages must not expose original source files unnecessarily.

User media must not be sent to analytics platforms.

---

# 29. Media Retention

Raw/orphan uploads may be automatically cleaned after 30 days.

Working assets required by active projects must not be deleted if deletion would break the project.

Final rendered export binaries are retained for approximately 7 days unless policy changes.

Expired outputs may be regenerated.

---

# 30. Template Studio

The Template Studio is an advanced tool for administrators and authorized Template Editors.

It supports:

* canvas,
* layers,
* property editing,
* timeline,
* keyframes,
* easing,
* responsive variants,
* masks,
* blur,
* glow,
* gradient,
* shape layers,
* text layers,
* image layers,
* video layers,
* device layers,
* reusable components,
* animation presets,
* transitions,
* autosave,
* undo/redo,
* version history.

A full professional 3D editor is outside V1.

---

# 31. Template Schema

Templates are declarative, versioned data.

Templates must not contain executable arbitrary user code.

The canonical template format is Template Schema v1.

It represents:

* metadata,
* categories,
* tags,
* access tier,
* scenes,
* layers,
* inputs,
* theme tokens,
* responsive variants,
* duration variants,
* animations,
* transitions,
* dependencies,
* validation rules.

---

# 32. Responsive Templates

Templates should support different compositions for:

* portrait,
* square,
* landscape.

Do not blindly stretch a portrait layout into landscape.

Example:

Portrait:

* title top,
* phone center.

Landscape:

* title left,
* phone right.

---

# 33. Template Duration Variants

Templates may support several predefined duration variants.

Example:

* 8 seconds,
* 12 seconds,
* 15 seconds,
* 20 seconds.

Users should choose supported variants rather than arbitrary timeline lengths unless a template explicitly permits otherwise.

---

# 34. Device Mockups

Templates can contain device mockups.

Device definitions are stored in a Device Library.

A device may define:

* frame,
* screen mask,
* aspect ratio,
* safe area,
* perspective presets.

A screenshot or screen recording may be bound to the device screen.

---

# 35. Device Library

Admins can manage Device Library entries.

New devices should be addable without redesigning the template engine.

---

# 36. Reusable Components

Template Studio includes reusable components such as:

* Floating Phone
* Triple Phone
* Glass Feature Card
* Number Card
* CTA
* Scene Counter
* Browser Shell
* Glow
* Dot Pattern
* Outro

Reusable components are versioned where necessary.

---

# 37. Animation System

Core supported animated properties include:

* x,
* y,
* scale,
* rotation,
* opacity,
* blur.

The system supports timeline-based keyframes.

---

# 38. Animation Presets

Approved animation presets may include:

* Fade
* Fade Up
* Fade Down
* Slide Left
* Slide Right
* Zoom In
* Zoom Out
* Pop
* Bounce
* Blur Reveal
* Typewriter
* Phone Float
* Device Rise
* Rotate
* Mask Reveal

Preset data must be safely converted into Template Schema animation data.

---

# 39. Scene Transitions

Supported transitions may include:

* fade,
* slide,
* wipe,
* zoom,
* blur,
* push.

Transition timing is part of template design.

---

# 40. Template Factory

The platform includes an automatic Template Factory.

Its purpose is to reduce the need to manually create every template.

The factory creates templates using:

* approved components,
* approved fonts,
* approved devices,
* approved assets,
* design recipes,
* Design DNA,
* responsive rules,
* animation presets,
* deterministic/random seed rules.

The factory output is valid Template Schema data.

---

# 41. Template Factory Restrictions

Template Factory must not:

* generate arbitrary JavaScript,
* execute generated code,
* install packages,
* download uncontrolled assets,
* automatically publish without review.

---

# 42. Category Design DNA

Each category may define a visual Design DNA.

Examples:

Technology:

* modern,
* dark,
* glass,
* blue/purple,
* glow,
* medium/fast motion.

Finance:

* trustworthy,
* structured,
* clean,
* navy/green,
* controlled motion.

Health:

* soft,
* bright,
* green/blue,
* smooth transitions.

Gaming:

* high contrast,
* neon,
* energetic motion.

Design DNA is guidance, not a fixed visual clone.

---

# 43. Design Recipes

Admins may create reusable design recipes.

Examples:

* Tech Dark Promo
* Minimal Finance
* Gaming Neon
* Soft Health
* Clean Productivity

Template Factory may use these recipes as starting points.

---

# 44. Template Similarity

Automatically generated templates must be compared against existing templates.

Similarity should consider:

* scene structure,
* layout,
* device positions,
* components,
* timing,
* animation,
* transitions,
* typography.

A template that differs only by color should not count as new.

---

# 45. Template QA

Before publication, templates must pass quality checks.

Checks may include:

* text overflow,
* overlapping elements,
* safe areas,
* missing dependencies,
* broken media,
* animation timing,
* contrast,
* readability,
* flashing risks,
* color accessibility,
* similarity,
* successful test render.

---

# 46. Template Publication Flow

Automatic templates follow:

```text
Draft
  ↓
Automated QA
  ↓
Admin Review
  ↓
Review & Polish
  ↓
Published
```

No automatic direct publication in V1.

---

# 47. Template Review & Polish

Admins may quickly adjust:

* typography,
* spacing,
* timing,
* animation,
* colors,
* layer positions,
* responsive behavior.

---

# 48. Template Versioning

Published templates are versioned.

Existing projects remain linked to their selected template version.

A template update must not silently alter an existing project.

Users may optionally upgrade when compatible.

---

# 49. Component and Device Versioning

Reusable components and devices may also be versioned.

Existing templates should remain stable when newer component/device versions are published.

---

# 50. Template Compatibility

When Template Engine changes, published templates should undergo automated compatibility/render testing.

Broken templates may be temporarily hidden from new users.

Existing project compatibility should be protected where possible.

---

# 51. Render Pipeline

Heavy rendering occurs asynchronously.

A render that requires credits follows this canonical flow:

```text
User Export Request
        ↓
Authentication / Ownership Validation
        ↓
Template / Export Validation
        ↓
Entitlement Check
        ↓
Available Credit Check
        ↓
Atomic Render Creation
        ↓
Render Job + Credit Reservation
        ↓
Queue
        ↓
Worker
        ↓
Template Engine
        ↓
Scene Renderer
        ↓
FFmpeg when video
        ↓
Storage
        ↓
Successful Finalization
        ↓
Credit Consumption
```

The Render Job and credit reservation must be created as one atomic logical operation.

The user must never lose credits because only half of the creation operation succeeded.

---

# 52. Render Job States

Canonical render states are:

```text
credit_reserved
queued
processing
finalizing
completed
failed
cancelled
```

Typical successful lifecycle:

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

A job requiring credits cannot become worker-processable unless its credit reservation is valid.

If queue publication temporarily fails after reservation, the system must retry or reconcile the job rather than permanently losing the reserved credit.

---

# 53. Render Credits

Render credits use reservation semantics.

The canonical credit lifecycle is:

```text
available
    ↓
reserved
    ↓
processing
```

Successful render:

```text
reserved
   ↓
consumed
```

Failed or safely cancelled render:

```text
reserved
   ↓
released
```

Credit reservation and render-job creation must be transactionally consistent.

The system must prevent:

* negative balances,
* duplicate reservation,
* duplicate consumption,
* duplicate release,
* render execution without required reservation.

All important credit changes must remain traceable through the immutable Credit Ledger.

Stale reservations must be detected and reconciled automatically.

---

# 54. Render Cancellation

Queued renders are cancellable.

Running renders may be cancelled where safely supported.

Reserved credits must be released after valid cancellation.

---

# 55. Render Retry

Failed render jobs may retry automatically.

Retries must not duplicate permanent credit consumption.

---

# 56. Render Cache

Identical render requests may reuse valid existing output.

Fingerprint inputs may include:

* template version,
* asset fingerprints,
* project values,
* export dimensions,
* FPS,
* theme,
* other render settings.

---

# 57. Render Queue Priority

Render priority can vary by plan.

Example:

Pro > Creator > Free

However, scheduling must remain fair enough to avoid permanent starvation of lower-tier users.

---

# 58. Image Export

Supported:

* PNG
* JPG
* WebP

Preview and export should match as closely as technically possible.

---

# 59. Video Export

Supported:

* MP4

Initial primary profiles:

* 720p
* 1080p
* 30 FPS

Architecture should remain ready for:

* 4K,
* 60 FPS.

Access to higher quality depends on entitlement.

---

# 60. Store Validator

Store Validator is a required V1 product capability for store-targeted exports.

When a user selects an App Store or Google Play export target, the system must validate the output against the currently configured requirements for that selected platform/preset.

Validation may include:

* width,
* height,
* aspect ratio,
* file size,
* file format,
* safe area,
* platform-specific requirements,
* other admin-configured rules.

Store validation rules must be data-driven and admin-manageable.

Do not hard-code platform rules independently across multiple UI components.

---

## 60.1 Required Behavior

For App Store or Google Play targeted exports:

```text id="yqjaox"
Store Validator = required
```

The user must receive validation before final store-targeted export completion.

The system should clearly report:

```text id="d6ycu9"
Ready ✓
```

or actionable errors.

---

## 60.2 Non-Store Exports

Store Validator is not required for exports that do not target a supported application store.

Examples may include:

* generic social-media export,
* generic marketing image,
* non-store video,
* custom generic preset.

Other format/export validation still applies.

---

## 60.3 Missing or Unknown Preset

If the user chooses a platform/preset for which validation rules do not exist or are disabled:

* do not falsely claim the output is store-ready,
* clearly state that store validation could not be completed,
* require the user to choose a valid supported preset or proceed only through an explicitly non-store/generic export path.

The system must not silently skip validation while presenting the result as App Store / Google Play compliant.

---

## 60.4 Admin Rules

Admins may manage Store Validator rules.

Rule changes must be auditable where appropriate.

Store rules should be versionable or historically traceable when changes could affect project/export behavior.

---

## 60.5 V1 Acceptance Requirement

V1 cannot be considered complete unless a user can:

1. select a supported App Store or Google Play export preset,
2. run Store Validator,
3. receive a clear validation result,
4. correct or understand failures,
5. successfully export a compliant asset when all required rules pass.


---

# 61. Store Validation Result

The user should receive a clear result:

```text
Ready ✓
```

or actionable problems such as:

> This image is too small for the selected App Store preset.

Where possible, the user should be told how to fix the issue.

---

# 62. Export Packs

Users may export:

* individual assets,
* Store Pack,
* Social Pack,
* Full Pack.

ZIP files should organize outputs into platform folders.

Example:

```text
AppStore/
GooglePlay/
Social/
Video/
```

---

# 63. Export File Naming

Export file names should use predictable naming.

Example:

```text
fitlife_appstore_iphone_01.png
fitlife_googleplay_featuregraphic.png
fitlife_reels_1080x1920.mp4
```

Users may customize the naming pattern where supported.

---

# 64. Plans

V1 commercial model includes:

* Free
* Creator
* Pro
* one-time additional credit packs.

Monthly and annual subscriptions are supported.

---

# 65. Credits

Credit usage is based on rendering cost rather than treating every export identically.

Image and video exports may have different credit costs.

Video cost may depend on:

* duration,
* resolution,
* FPS.

Exact values must be configurable.

---

# 66. Subscription Credit Rollover

Unused subscription credits may roll forward for a limited period.

Target behavior:

* approximately one or two months of rollover maximum.

Exact limits are entitlement/config driven.

---

# 67. Purchased Credit Packs

Purchased additional credits use a separate credit ledger category.

They may remain valid indefinitely or for a long period defined by product policy.

They should not disappear simply because a monthly subscription renews.

---

# 68. Credit Ledger

Credit activity must remain traceable.

Types may include:

* subscription grant,
* purchased credits,
* render reservation,
* render consumption,
* render release,
* refund,
* admin adjustment,
* expiration.

---

# 69. Entitlements

Plan behavior must be controlled centrally.

Possible entitlements:

* max projects,
* export resolution,
* 4K access,
* 60 FPS access,
* custom fonts,
* template tier,
* concurrent renders,
* history depth,
* render priority,
* storage limits.

Do not spread hard-coded plan conditions through UI code.

---

# 70. Entitlement Snapshot

Important entitlements are snapshotted when the user purchases a plan.

The platform supports:

* grandfathering,
* controlled entitlement migration.

---

# 71. Plan Upgrade

Upgrade should normally:

* activate immediately,
* calculate prorated price,
* show the user the exact change before confirmation.

---

# 72. Plan Downgrade

Downgrade normally applies at the end of the current paid period.

Existing projects are not deleted.

Future actions are limited according to the new plan.

---

# 73. Subscription Cancellation

Cancellation does not immediately remove already-paid access.

Access continues until the current paid period ends.

The account then falls back to the appropriate lower/free state.

---

# 74. Failed Subscription Renewal

Failure flow:

```text
Payment failed
  ↓
Retry
  ↓
Grace period
  ↓
User notified
  ↓
Payment method update
  ↓
Downgrade if unresolved
```

---

# 75. Billing Center

Users can manage:

* plan,
* renewal date,
* payment method,
* invoices/documents,
* credit history,
* extra credit purchases,
* upgrades,
* downgrades,
* cancellation,
* refunds where available.

---

# 76. Billing Profile

Users may maintain:

* individual or company profile,
* name/company name,
* billing email,
* country,
* address,
* VAT/tax number,
* applicable local tax fields.

Fields may vary by country.

---

# 77. Regional Pricing

Initial currency regions include:

* TRY
* USD
* EUR

Pricing is admin-controlled.

Do not rely only on automatic FX conversion.

---

# 78. Payment Provider

V1 should support a provider-neutral billing layer.

Initial provider may be:

* iyzico.

Future providers may include Stripe where operationally appropriate.

---

# 79. Refunds

The product supports:

* automatic refund where policy permits,
* admin-reviewed refund otherwise.

Refund policy must be documented.

---

# 80. Chargebacks

Disputes should:

* be recorded,
* alert admins,
* influence risk state,
* optionally restrict credit/export temporarily.

Do not automatically delete accounts without review.

---

# 81. Free Plan

Free users should be able to experience real product value.

Example:

* a limited number of image exports,
* one low-resolution video export,
* watermark on final free output,
* limited template library,
* limited premium trial access.

Live preview remains watermark-free.

---

# 82. Watermark

Watermarks appear on Free final exports according to product policy.

Paid eligible exports are watermark-free.

---

# 83. Authentication

Supported V1 login methods:

* email/password,
* Google,
* GitHub.

---

# 84. Email Verification

Email/password accounts require email verification.

Verified provider identities may not need duplicate verification.

---

# 85. Account Linking

Different verified login providers can link to one user account.

The system must avoid unintended duplicate accounts.

Users can manage linked identities.

---

# 86. Email Change

Email change flow should include:

* current account authentication,
* new email verification,
* optional 2FA verification,
* security notification to old email.

---

# 87. User 2FA

Normal users may enable optional TOTP-based 2FA.

Recovery codes must be supported.

---

# 88. Admin 2FA

Admin 2FA is mandatory.

Critical admin actions may require re-authentication.

---

# 89. Security Center

User Security Center includes:

* active sessions,
* device/session history,
* linked accounts,
* password,
* 2FA,
* data export,
* account deletion.

---

# 90. Sessions

Users may have multiple sessions.

They should be able to:

* see active sessions,
* revoke selected sessions,
* sign out all devices.

Suspicious session events may trigger warnings.

---

# 91. User Activity Log

Users may view important personal account activity.

Examples:

* login,
* linked provider,
* plan change,
* credit purchase,
* render completed,
* payment,
* security changes.

Filtering should be supported.

---

# 92. Usage & Limits

The dashboard should clearly show:

* remaining credits,
* reserved credits,
* rollover credits,
* project usage,
* storage usage,
* render concurrency,
* next renewal date.

Warn users as they approach important limits.

---

# 93. Notification Preferences

Notification preferences should be granular.

Mandatory service notifications may include:

* security,
* payment,
* account actions.

Optional notifications may include:

* render completed,
* template releases,
* weekly summaries,
* campaigns.

Future push support should remain possible.

---

# 94. Project Duplication

Users can duplicate projects.

They may choose what is copied where appropriate.

Examples:

* Brand Kit,
* media,
* template,
* text,
* colors.

---

# 95. Project Trash

Deleted projects enter Trash for 7 days before final deletion.

Users may restore within the retention window.

---

# 96. Account Deletion

Account deletion includes a 7-day recovery window.

After the recovery period:

* private data is removed according to policy,
* legally required financial records may remain where required.

---

# 97. Data Export

Users can export their personal/account/project data.

The platform's internal Template Schema/source assets are not part of user data export unless explicitly required.

---

# 98. Locale

Users may control:

* language,
* timezone,
* date format,
* number format,
* currency display preference.

Initial product languages:

* Turkish
* English.

---

# 99. Support

Authenticated users have access to a ticket system.

Support tickets include:

* category,
* status,
* user messages,
* admin responses,
* timestamps.

---

# 100. Support Response Targets

Different plans may display different target response times.

Use wording such as:

> Target response time

Do not present unrealistic response guarantees.

---

# 101. Public Contact

Non-authenticated visitors can use a contact page.

Fields:

* name,
* email,
* topic,
* message.

The system must use:

* rate limiting,
* spam protection,
* clear success/failure status.

---

# 102. Public Showcase

Projects remain private by default.

Users may explicitly publish selected projects to the public showcase.

Public publishing is opt-in.

---

# 103. Showcase SEO

Public showcase items may be indexed.

Private projects must remain noindex/private.

---

# 104. Showcase Template Link

Public showcase items should include:

> Use this template

where appropriate.

---

# 105. Showcase Store Links

Users may optionally attach:

* App Store URL,
* Google Play URL

to public showcase items.

---

# 106. Showcase Moderation

Public content is subject to:

* automated risk checks,
* user reports,
* admin moderation,
* temporary hiding where necessary.

---

# 107. Copyright Declaration

Users uploading:

* logos,
* screenshots,
* videos,
* music,
* fonts

must confirm that they have the necessary rights or permissions.

The declaration should appear in:

* Terms,
* relevant upload contexts,
* public publication flow where appropriate.

---

# 108. Intellectual Property Complaints

The site must provide a rights-infringement reporting process.

Workflow may include:

```text
Report
 ↓
Evidence
 ↓
Admin Review
 ↓
Temporary Hide if required
 ↓
User Response
 ↓
Decision
 ↓
Audit Log
```

---

# 109. Testimonials

Only real user testimonials may be shown as genuine testimonials.

Use verified-user indicators where meaningful.

Publication requires permission.

---

# 110. Case Studies

Case studies may contain:

* user/project context,
* previous marketing material,
* chosen template,
* generated output,
* measurable result where genuinely available,
* testimonial.

Never fabricate measurable results.

---

# 111. Public Statistics

All statistics displayed as real product statistics must come from real system data.

Examples:

* templates published,
* projects created,
* successful exports,
* public showcase count.

Do not use fabricated user counts.

---

# 112. Avatar Stacks

Avatar stacks must use:

* real, permitted user images,
* fallback initials/brand avatars when no permitted image exists.

Any accompanying user count must reflect real data.

---

# 113. Counter Animation

Statistics may animate from zero when first entering the viewport.

Animation should run once.

Respect `prefers-reduced-motion`.

---

# 114. Public Website Structure

Public website includes:

* Home
* Pricing
* Templates
* Categories
* Template Details
* Showcase
* Case Studies
* Blog/Guides
* FAQ
* About
* Contact
* Legal pages
* Status page.

---

# 115. Home Hero

The hero should be approximately full-screen on initial load.

Use modern viewport behavior rather than unsafe hard-coded viewport assumptions.

Hero typically contains:

* pill badge,
* H1,
* supporting text,
* primary CTA,
* secondary CTA,
* product visual/demo,
* subtle scroll cue.

---

# 116. Pill Badge

Use a consistent Design System badge above major hero headings where appropriate.

Badge dimensions, padding and typography should remain consistent.

Do not place a badge above every section.

---

# 117. CTA

Primary and secondary CTA structure should be clear.

Example anonymous user:

* Primary: Start Free
* Secondary: View Templates

Example authenticated user:

* Primary: Create New Project

CTA behavior may change according to user state.

---

# 118. Mobile Sticky CTA

Public/marketing pages may use a mobile sticky CTA.

Do not use persistent sales CTAs inside authenticated editing/dashboard areas.

Respect safe-area insets.

---

# 119. How It Works

Public website includes a clear 1–2–3 flow.

Example:

1. Upload your application.
2. Choose your template.
3. Edit live and export.

Use real mini product demonstrations where possible.

---

# 120. FAQ

FAQ uses an accordion structure with plus/expand behavior.

FAQ content may be categorized.

Examples:

* General
* Payments
* Credits
* Templates
* Rendering
* App Store
* Privacy

FAQ is admin-manageable.

---

# 121. Pricing Page

Pricing page includes:

* Free
* Creator
* Pro
* monthly/yearly toggle,
* credit amounts,
* project limits,
* quality differences,
* template access,
* render priority,
* history limits,
* support targets.

The page should also include a detailed plan comparison.

---

# 122. 404 Page

A custom 404 page includes:

* clear error explanation,
* homepage link,
* template discovery,
* dashboard link where appropriate,
* search,
* popular template recommendations where available.

---

# 123. Payment Success Page

After successful payment, show a dedicated result page.

Example:

```text
Payment successful ✓
Pro activated ✓
50 credits added ✓
```

Provide next-step CTA:

> Create your first project

---

# 124. Breadcrumbs

Use breadcrumbs on relevant public pages such as:

* category,
* template detail,
* blog,
* case study.

Do not force breadcrumbs into all authenticated app screens.

---

# 125. Internal Linking

Public content should link contextually between:

* categories,
* templates,
* related templates,
* guides,
* showcase items,
* case studies.

Internal linking may use category/relevance data.

---

# 126. Public SEO

Every important public page should have:

* unique H1,
* SEO title,
* meta description,
* canonical,
* Open Graph,
* appropriate structured data where relevant.

---

# 127. H1

Every indexable page should have one meaningful primary H1.

Avoid meaningless marketing-only headings.

---

# 128. SEO Title

SEO title may differ from H1.

Support:

* dynamic rules,
* manual override,
* duplicate detection.

---

# 129. Meta Description

Meta descriptions support:

* automatic generation,
* manual override,
* duplicate checking,
* length checking.

---

# 130. Alt Text

Meaningful images should have appropriate alt text.

Decorative images should use empty alt text.

Dynamic content may use automatically suggested alt text with manual override.

---

# 131. Robots

robots.txt is environment aware.

Staging/test should be blocked from indexing.

Private routes should not be crawled.

Production robots.txt should reference sitemap.

---

# 132. XML Sitemap

Sitemap generation is automatic.

Support:

* sitemap index,
* content-type-specific sitemap files,
* lastmod,
* automatic updates.

Private/non-indexable routes must be excluded.

---

# 133. Analytics

Admin settings may configure:

* Google Analytics,
* Google Tag Manager,
* Google Search Console verification.

Staging must not send production analytics.

---

# 134. Cookie Preferences

Users can manage consent categories:

* Required
* Analytics
* Marketing
* Preferences

Users may:

* accept all,
* reject optional,
* customize,
* reopen settings later.

---

# 135. Social Media

Admin can configure official social links.

Public pages may provide share actions.

Open Graph assets may be generated automatically.

---

# 136. About Page

About page may include:

* product story,
* problem being solved,
* product principles,
* trust/security approach,
* real company details,
* real team details where applicable,
* CTA.

Do not create fake team members.

---

# 137. Legal Pages

V1 legal pages may include:

* Privacy Policy,
* Terms of Use,
* KVKK disclosure,
* Cookie Policy,
* Refund/Cancellation Policy,
* applicable digital-service/sales documents,
* licensing/commercial-use conditions.

---

# 138. Legal Variables

Legal documents may use centralized variables:

* brand name,
* legal company name,
* domain,
* support email,
* address,
* tax details.

Historical accepted versions remain immutable.

---

# 139. Legal Acceptance

Record:

* user,
* legal document,
* document version,
* acceptance time.

New versions may require re-acceptance when legally/product-wise necessary.

---

# 140. Accessibility

Target:

**WCAG 2.2 AA**

Requirements include:

* keyboard navigation,
* visible focus,
* semantic HTML,
* accessible labels,
* adequate contrast,
* reduced motion,
* skip link,
* modal focus management,
* accessible errors,
* screen reader naming.

Use automated and manual QA.

---

# 141. Responsive Design

Support:

* mobile,
* tablet,
* desktop,
* wide desktop.

Use shared spacing/grid/breakpoint rules.

---

# 142. Safe Areas

Support modern mobile safe-area insets.

Critical areas:

* header,
* sticky CTA,
* bottom sheet,
* modal,
* toast,
* fullscreen preview.

---

# 143. Dark and Light Modes

Support:

* system preference,
* manual override.

Dark mode must have separately optimized tokens.

Test:

* text,
* cards,
* inputs,
* borders,
* shadows,
* glow,
* loading,
* disabled states.

---

# 144. Cards

Cards in the same component group should remain visually aligned.

Use:

* equal grid behavior,
* min-height,
* line clamp,
* consistent media ratios.

Do not force every card across the entire product to the same global height.

---

# 145. Bento Layout

Use bento layouts selectively for:

* product features,
* showcase,
* capability sections.

On mobile, bento layouts should become simple linear layouts.

---

# 146. Button Variants

Use semantic variants:

* Primary
* Secondary
* Success
* Warning
* Danger
* Ghost.

Do not randomly assign button colors.

---

# 147. Hover / Focus / Active

Interactive components must define:

* hover,
* focus,
* active,
* disabled.

Essential functionality must not rely only on hover.

Touch fallbacks are required.

---

# 148. Empty States

Do not show meaningless text such as:

> No records found.

Use contextual guidance.

Example:

> You do not have a project yet. Upload your first application to begin.

Include an appropriate CTA.

---

# 149. Errors

Known errors should explain:

* what happened,
* likely cause,
* what the user can do.

Where useful include:

* retry,
* support link,
* error code,
* correlation ID.

Do not expose technical stack traces.

---

# 150. Loading States

Use contextual loading patterns:

* skeletons,
* progress bars,
* inline button spinners,
* upload percentages,
* render queue progress,
* descriptive status messages.

Avoid one generic spinner for every operation.

---

# 151. Visual Language

Approved visual tools include controlled use of:

* glow,
* dot patterns,
* subtle grids,
* accent strips,
* browser shells,
* device shells,
* arrows,
* shadows.

Do not apply every visual effect everywhere.

---

# 152. Glow

Use glow selectively in:

* hero,
* major CTA,
* Studio showcase,
* pricing highlight,
* dark-mode transitions.

Reduce intensity on weaker/mobile devices when necessary.

---

# 153. Dot/Grid Background

Use subtle pattern components where appropriate.

Examples:

* hero,
* major feature sections,
* CTA sections.

Patterns must not reduce readability.

---

# 154. Animated Arrows

Use only where arrows meaningfully direct attention.

Examples:

* scroll hint,
* step progression,
* product demo.

Respect reduced motion.

---

# 155. Browser / Device Shells

Media can use one of:

* Desktop Browser Shell
* Mobile Device Shell
* Plain Media

depending on content.

Do not wrap every decorative image in a fake browser.

---

# 156. Shadows

Use a Design System shadow scale.

Example:

* shadow-sm
* shadow-md
* shadow-lg
* glow

Use shadows semantically rather than under every element.

---

# 157. Radius

Use Design System radius tokens.

Example:

* radius-sm
* radius-md
* radius-lg
* radius-xl
* radius-full

Pills use full radius.

Do not make every element excessively rounded.

---

# 158. Icons

Use Lucide as the primary icon library.

Maintain consistent:

* stroke,
* size,
* alignment.

Custom SVG only where necessary.

---

# 159. Emojis

Emojis may be used selectively in:

* onboarding,
* empty states,
* success messages,
* friendly marketing copy.

Do not use emoji excessively in professional product UI.

---

# 160. Typography

Use appropriate free commercially suitable fonts.

Prefer a controlled pairing such as:

* display font,
* interface/body font.

Avoid excessive font families.

---

# 161. Public Statistics

When displaying numbers, use real database values.

Animated counters may count from zero on first viewport entry.

Respect reduced-motion preference.

---

# 162. Browser Support

Target current versions and approximately the last two major versions of:

* Chrome,
* Edge,
* Safari,
* Firefox.

Use feature detection.

Show compatibility messaging when required functionality is unavailable.

---

# 163. Security

The product must implement:

* server-side authorization,
* secure sessions,
* rate limiting,
* upload validation,
* secret isolation,
* admin 2FA,
* audit logging,
* security headers,
* risk-based bot protection.

Detailed rules belong in the security documentation.

---

# 164. Security Headers

Production should use appropriate:

* CSP,
* HSTS,
* X-Content-Type-Options,
* Referrer Policy,
* Permissions Policy,
* Secure cookies,
* strict CORS.

Release checks should validate these.

---

# 165. Secrets

API keys and secrets must not exist hard-coded in application source.

Use environment configuration.

Secret scans should run:

* before commit where practical,
* in CI,
* before production release.

---

# 166. Rate Limits

Rate limits should protect:

* login,
* registration,
* reset password,
* uploads,
* render creation,
* contact forms,
* sharing,
* sensitive API actions.

---

# 167. Bot Protection

Use risk-based bot/challenge behavior.

Do not force visible CAPTCHA on every normal user action.

---

# 168. Admin

Admin system supports RBAC.

Possible roles:

* Super Admin
* Template Editor
* Support
* Finance.

Permissions should be granular.

---

# 169. Admin Functions

Admin may manage:

* users,
* projects,
* templates,
* categories,
* tags,
* components,
* devices,
* fonts,
* renders,
* packages,
* credits,
* payments,
* coupons,
* tickets,
* moderation,
* analytics,
* legal pages,
* system configuration,
* health.

---

# 170. Audit Logs

Critical admin actions require append-only audit records.

Examples:

* price changes,
* entitlement changes,
* user credits,
* template publication,
* moderation decisions,
* legal document changes.

---

# 171. Status Page

A public status page shows summarized service health.

Possible components:

* Web App
* API
* Render System
* Payments
* Email
* Storage

Support incident history.

Users may subscribe to status updates where supported.

---

# 172. Environment Separation

Environments:

* local
* staging
* production.

Staging must not contain live production user data.

---

# 173. Backups

Target:

* daily incremental backup,
* weekly full backup,
* periodic restore verification.

Backups should cover critical database and persistent content.

---

# 174. Database Migrations

Use versioned migrations.

Production migration requires:

* pre-check,
* backup/safety check,
* migration,
* verification.

High-risk migration should have rollback/recovery strategy.

---

# 175. Release Gate

Production release must pass relevant checks:

* tests,
* migration checks,
* security scan,
* secret scan,
* accessibility checks,
* responsive QA,
* render smoke test,
* payment sandbox check,
* health checks.

Final manual approval is required.

---

# 176. Code Review

Critical code changes require review.

Review should consider:

* security,
* data integrity,
* migrations,
* performance,
* accessibility,
* SEO,
* responsive behavior,
* render compatibility.

Critical modules require a second reviewer where operationally possible.

---

# 177. Public Beta

Before public launch:

* controlled beta,
* approximately 20–50 users,
* real product usage,
* feedback collection,
* bug fixes,
* launch gate.

---

# 178. Feature Freeze

This document defines the frozen V1 product scope.

Do not add undocumented features to V1.

New ideas belong to:

* V1.1
* V1.2
* V2

unless they fix:

* a security vulnerability,
* data loss,
* a critical regression,
* a blocking architecture defect.

---

# 179. Explicitly Outside V1

The following are not required for V1:

* full professional 3D scene editor,
* real-time multiplayer editing,
* template marketplace,
* public developer API,
* enterprise SSO/SAML,
* advanced offline editing,
* native mobile application,
* executable user templates,
* AI-dependent core functionality,
* advanced email deliverability infrastructure,
* mandatory external object storage.

---

# 180. V1 Success Criteria

The product is considered functionally successful when a user can:

1. create an account,
2. create an application project,
3. upload logo/screenshots,
4. receive category/template suggestions,
5. choose a template,
6. edit allowed content live,
7. see changes immediately,
8. validate store requirements,
9. export a professional image/video,
10. manage credits and plan,
11. reuse the Brand Kit in future projects.

An admin must be able to:

1. create/edit templates,
2. run Template Factory,
3. review generated templates,
4. publish approved templates,
5. manage categories/components/devices,
6. manage plans/credits/pricing,
7. manage users/support,
8. manage moderation,
9. inspect system health,
10. perform controlled releases.

---

# 181. Development Priority

Do not build public marketing polish first.

The first technical milestone is:

```text
Template Schema
  ↓
Scene Engine
  ↓
Live Preview
```

Then prove:

```text
same Scene Engine
  ↓
Image Export
  ↓
Video Export
```

The first proof step is the non-user-facing **Local/Test Image Output Validation** phase. It uses a
PNG-only technical validation baseline and does not implement or narrow the V1 production
PNG/JPG/WebP export requirement. User-facing image export remains dependent on the documented
production render job, queue, worker, authorization, entitlement/credit, and storage architecture.

Only after the technical product core is proven should the project expand into secondary commercial and marketing systems.

---

# 182. Final Product Principle

The platform should feel simple to the customer even though the internal system is technically advanced.

The end user's experience should remain:

> Upload → Choose → Edit Live → Export

Complexity belongs inside the platform, not in the user's workflow.
