# Codex Task — Phase 1 Documentation Fixes Round 2
## Close Remaining Template Schema Documentation Findings

This is a documentation-only correction task.

Do NOT:

- write application code
- modify TypeScript source
- install dependencies
- modify package manifests
- modify migrations
- add tests
- implement Template Schema
- begin Phase 1 implementation
- begin Scene Engine

The goal is to close the remaining findings from the second Phase 1 documentation review.

---

# Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`
8. `docs/tasks/phase-1/PHASE_1_DOCUMENTATION_REVIEW.md`

Do not load unrelated documentation unless needed to resolve a direct contradiction.

---

# Current Review Status

The latest documentation review reported:

## High

1. Common layer fields contain a required/optional wording contradiction.
2. Font input semantics do not support authorized project-owned custom fonts required by Product Spec.

## Medium

3. Dependency foundation is scheduled after models that already reference dependency IDs.

## Low

4. Custom theme-token scope is not explicit enough in the Phase 1 task plan.

All four findings must be closed before Phase 1 implementation may begin.

---

# 1. Common Layer Required / Optional Contradiction

Update:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

The canonical rule MUST be:

## Always required on every layer

```text
id
type
transform
```

These fields MUST NOT be optional and MUST NOT receive implicit absence defaults.

## Optional in input with canonical defaults

Only the following common fields are optional in input:

```text
visible
locked
zIndex
opacity
animations
```

Canonical normalized defaults:

```text
visible    → true
locked     → false
zIndex     → 0
opacity    → 1
animations → []
```

Optional without default:

```text
name
activeRange
```

Remove or rewrite any sentence that could imply:

```text
id
type
transform
```

are optional.

The wording should explicitly say:

> The following common fields are optional in input and normalize to canonical defaults.

rather than:

> These fields are optional in input.

No ambiguity may remain.

---

# 2. Transform Remains Required

Confirm and document explicitly:

```text
transform
```

is always required on every layer variant.

Template Studio must persist a complete `TransformV1`.

Do not make the entire transform optional merely because individual transform subfields have defaults.

The canonical `TransformV1` rules remain:

Required:

```text
x
y
width
height
```

Optional with normalization:

```text
scaleX      → 1
scaleY      → 1
rotationDeg → 0
anchorX     → 0.5
anchorY     → 0.5
```

---

# 3. Font Model — Separate Template Dependency From Project Font Selection

Update the font model in:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
```

The schema must support BOTH:

1. template-declared approved font dependency
2. authorized project-owned custom font selected through a FontInput

Do not weaken template dependency immutability.

---

# 4. TextLayer Font Contract — Canonical Rule

Use this model:

```text
TextLayerV1
```

MUST contain:

```text
fontDependencyId
```

This is the template's fallback/base font.

Rules:

- required
- references a declared `DependencyV1` with `type="font"`
- exact version required
- must resolve to a platform-managed approved font dependency

TextLayer MAY additionally contain:

```text
fontInputId
```

Rules:

- optional
- references an existing `FontInputV1`
- when present, the resolved project value overrides `fontDependencyId`
- when absent, `fontDependencyId` is always used

Do not make `fontDependencyId` optional.

This guarantees deterministic base-template rendering.

---

# 5. FontInputV1 — Canonical Value Semantics

Clarify that `FontInputV1` defines an editable font slot.

Its default value MAY reference only:

```text
declared template font dependency
```

The persisted template document does NOT directly store a user's uploaded font.

Conceptual:

```text
FontInputV1.defaultValue = DependencyId
```

where the dependency is:

```text
type="font"
```

This default is part of the template contract.

---

# 6. Project-Level Font Selection — Explicitly Outside Template Schema Persistence

Document the distinction clearly.

At project runtime/editing time, a `FontInputV1` value may resolve to one of:

```text
ApprovedCatalogFontRef
AuthorizedProjectCustomFontRef
```

Conceptual project-layer union:

```text
ProjectFontSelection =
  | { kind: "catalogFont"; fontRef: ... }
  | { kind: "projectCustomFont"; fontRef: ... }
```

IMPORTANT:

This union is NOT required to be fully implemented in Phase 1.

It is documented only so Template Schema does not incorrectly constrain FontInput values to template dependencies forever.

Phase 1 only needs to model:

- FontInput definition
- template default font dependency
- the fact that runtime/project resolution may legally override it

Do not invent project persistence structures beyond what is needed to make this boundary explicit.

---

# 7. Custom Font Security Boundary

Document that custom font support requires later application-level checks.

These are OUTSIDE Phase 1 Template Schema:

- upload authorization
- plan entitlement
- MIME/file validation
- font parsing/sanitization
- licensing policy
- virus/malware scanning where applicable
- storage lifecycle
- project ownership checks
- deletion behavior

Template Schema must not perform these checks.

However, the schema documentation MUST explicitly allow a FontInput's resolved project value to be an authorized project-owned custom font reference.

---

# 8. Template Dependency Integrity Remains Strict

Do NOT allow arbitrary custom font IDs inside:

```text
dependencies[]
```

Canonical runtime template dependencies remain platform-managed:

```text
font
device
asset
```

`dependencies[]` is not the place to inject project-owned custom fonts.

This preserves:

- immutable published template versions
- reproducible template defaults
- stable dependency versioning

---

# 9. TextLayer Font Resolution Order

Document one canonical resolution order:

```text
1. If fontInputId exists:
   resolve project value for that FontInput.

2. If the project value is a valid authorized catalog/custom font:
   use it.

3. Otherwise:
   use fontDependencyId fallback.

4. If fontDependencyId is invalid/missing:
   template validation fails before runtime.
```

Do not allow arbitrary raw family-name strings.

Do not allow remote URLs.

Do not silently fall back to browser/system fonts.

---

# 10. FontInput Cross-Reference Validation

Phase 1 document-wide validation MUST verify:

```text
fontInputId
```

references an existing input with:

```text
type="font"
```

It MUST also verify:

```text
fontDependencyId
```

references a declared dependency with:

```text
type="font"
```

Do NOT attempt to validate future project custom-font ownership in Template Schema validation.

That belongs to project/application validation.

---

# 11. Clarify Schema vs Project Value Validation

Add an explicit section or note:

## Template Schema Validation

Validates:

- FontInput definition
- fallback dependency
- fontInputId reference type

## Project Input Validation

Later validates:

- selected catalog font exists
- selected custom font belongs to project/user/workspace
- entitlement permits custom fonts
- selected font asset is usable

This separation must be explicit.

---

# 12. Product Spec Consistency

Check the Product Spec requirement for:

```text
Pro / eligible users can upload custom fonts
```

Do not remove or weaken this requirement.

The documentation should now be consistent with it.

No Product Spec change is required unless current wording directly contradicts the clarified schema boundary.

Prefer modifying Template Schema documentation only.

---

# 13. Dependency Foundation Task Order

Update:

```text
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

The dependency identity/union foundation must be implemented BEFORE inputs/layers that refer to dependencies.

Do not wait until the old Task 8 to define `DependencyV1`.

---

# 14. Revised Phase 1 Task Order

Use this canonical sequence unless an existing task number must be preserved for documentation continuity:

```text
Task 1 — Package and Root Schema Foundation

Task 2 — Dependency Identity & Core Runtime Dependency Union

Task 3 — Inputs, Bindings and Theme Tokens

Task 4 — Scene and Common Layer Foundation

Task 5 — Text/Image/Video/Shape Layers

Task 6 — Device/Card/Effect/Group Layers

Task 7 — Animations and Keyframes

Task 8 — Transitions, Aspect Variants, Duration Variants & Audio Timeline

Task 9 — Dependency Cross-Reference Validation & Semantic Validation

Task 10 — Defensive Limits, Security Fixtures, Compatibility Fixtures & Round-Trip Tests

Task 11 — Final Schema Audit & Phase 1 Closure
```

The exact title wording may differ slightly, but the dependency identity/union foundation MUST precede models that reference it.

Do not expand the phase beyond 11 tasks unless necessary.

---

# 15. Task 2 — Dependency Identity & Core Runtime Dependency Union

Add a dedicated normative task.

It should implement only structural dependency foundations:

```text
DependencyId
DependencyV1 discriminated union
font dependency
device dependency
asset dependency
exact SemVer
unique dependencyId
basic strict validation
```

Do NOT perform document-wide reference validation yet.

Do NOT perform external catalog lookups.

Do NOT implement component dependency.

---

# 16. Later Dependency Validation Task

The later dependency task should focus on cross-reference semantics:

- TextLayer fontDependencyId → font dependency
- DeviceLayer deviceDependencyId → device dependency
- asset sources → compatible asset dependency
- FontInput defaultValue → font dependency
- duplicate/conflicting references
- wrong dependency type
- missing dependency

This separation resolves the previous task-order ambiguity.

---

# 17. Custom Theme Tokens — Phase Plan Must Be Explicit

Update the Inputs/Bindings/Theme task to explicitly include:

```text
core theme tokens:
primary
secondary
accent
background
text
```

and:

```text
bounded custom theme tokens:
maximum 32
```

Also include:

- custom token identifier validation
- collision rejection with core token names
- unknown token reference validation

Do not let Task 3 be considered complete with only the five core tokens.

---

# 18. Theme Token Reference Validation Placement

Basic token identifier/type structure may be implemented in the Inputs/Theme task.

Document-wide validation of layer bindings must verify referenced theme token existence.

This may happen in the later semantic/cross-reference validation task if that keeps tasks cleaner.

The plan must make this division clear.

---

# 19. Update Phase 1 Acceptance Checklist

Ensure the acceptance checklist includes:

```text
[ ] id/type/transform are unambiguously required on every layer
[ ] optional common layer defaults are explicitly defined
[ ] TextLayer has required fallback fontDependencyId
[ ] optional fontInputId can override fallback
[ ] FontInput default references declared template font dependency
[ ] project-owned custom font resolution is explicitly permitted outside schema persistence
[ ] custom font entitlement/ownership validation is application-level
[ ] DependencyV1 foundation is implemented before dependent models
[ ] max 32 custom theme tokens are modeled
[ ] unknown custom theme token references are rejected
```

---

# 20. Update Security / Invalid Fixture Planning

Add planned invalid fixtures for:

```text
layer missing id
layer missing type
layer missing transform
TextLayer missing fontDependencyId
fontDependencyId referencing non-font dependency
fontInputId referencing non-font input
FontInput default referencing non-font dependency
duplicate custom theme token
custom theme token colliding with core token
unknown theme token binding
```

Do NOT add a fixture that rejects authorized project-owned custom fonts at Template Schema level.

That would contradict the corrected boundary.

---

# 21. Do Not Implement ProjectFontSelection Yet

This documentation fix may describe the conceptual runtime/project value shape only.

Phase 1 implementation should not create:

- user font tables
- upload APIs
- font storage
- entitlement checks
- project persistence
- font catalog database
- custom font file parser

Those belong to later phases.

---

# 22. No Browser/System Font Fallback

Document explicitly:

A template must never depend on an undeclared browser/system font as its canonical fallback.

The fallback is always:

```text
fontDependencyId
```

This preserves deterministic rendering.

---

# 23. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

Documentation status only.

Recommended wording:

```text
Current Phase:
Phase 1 — Documentation Preparation

Implementation:
Not started

Latest Review:
Second review found two High findings and two non-blocking documentation issues.
All remaining findings were addressed in documentation.

Next:
Re-run Phase 1 documentation review.
```

Do NOT mark Phase 1 implementation started.

---

# 24. docs/index.md

Verify:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

remain:

```text
AVAILABLE
```

No implementation-status change is required.

---

# 25. Files Allowed To Change

Expected documentation files:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
docs/plans/CURRENT_STATE.md
```

Optionally:

```text
docs/index.md
```

only if a status/reference correction is actually necessary.

Do NOT change application or package source code.

---

# 26. Final Documentation Check

Before completing, verify all four latest findings:

## High 1

Common layer required/optional contradiction is gone.

Expected final truth:

```text
required:
id
type
transform

optional/defaulted:
visible
locked
zIndex
opacity
animations

optional/no default:
name
activeRange
```

## High 2

Custom font model is compatible with Product Spec.

Expected final truth:

```text
template fallback:
declared exact-version font dependency

editable project override:
catalog font OR authorized project-owned custom font

custom font security/ownership:
application-level, later phase
```

## Medium

Dependency structural model is scheduled before dependent inputs/layers.

## Low

Phase plan explicitly includes max-32 custom theme tokens and validation.

---

# 27. No Implementation

Confirm at completion:

- no `.ts` files changed
- no package manifests changed
- no dependencies installed
- no tests changed
- no migrations changed
- Phase 1 implementation remains not started

Formatting documentation may be checked.

---

# Completion Report

Report exactly:

## Documents Changed

List changed docs.

## High Findings

For each:

- CLOSED
- PARTIALLY CLOSED
- OPEN

## Medium Finding

State status.

## Low Finding

State status.

## Font Contract

Summarize:

- fallback dependency
- FontInput override
- project custom-font boundary

## Phase Task Order

Print the final Phase 1 task order.

## Implementation Status

State exactly:

```text
Phase 1 implementation has not started.
```

## Known Issues

List any remaining documentation ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 1 documentation review.**

or:

**Documentation fixes incomplete. Do not re-run review yet.**

Do not begin Phase 1 implementation.
