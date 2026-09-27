# Codex Task — Phase 1 Documentation Review
## Template Schema v1 Pre-Implementation Audit

This is a documentation-only review task.

Do not write application code.

Do not install dependencies.

Do not implement Template Schema.

Do not begin Phase 1 implementation.

---

# Reading Order

Read in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/product/PRODUCT_SPEC.md`
6. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
7. `docs/plans/PHASE_1_TEMPLATE_SCHEMA.md`

Read other documents only if needed to resolve a specific conflict.

---

# Review Goal

Determine whether Phase 1 Template Schema implementation can begin safely.

Check that:

- schema responsibilities are clear
- renderer concerns are excluded
- database/billing concerns are excluded
- Scene Engine ownership remains consistent with Architecture
- V1 product requirements can be represented
- security boundaries are explicit
- versioning is unambiguous
- timing model is unambiguous
- bindings are non-executable
- aspect/duration variants are representable
- dependency versioning supports old projects
- defensive limits are sufficient
- cross-reference validation is defined
- Phase 1 task plan matches the schema document

---

# Required Checks

## 1. Schema vs Architecture

Check for contradictions with:

- Template Engine responsibility
- Scene Renderer responsibility
- Scene Engine terminology
- dependency direction

---

## 2. Schema vs Product Spec

Confirm the schema can represent V1 needs for:

- images
- video
- text
- devices
- theme tokens
- user-editable fields
- locked layouts
- animations
- transitions
- responsive variants
- duration variants
- component/device/font dependencies

Do not add new product features.

---

## 3. Executable-Code Safety

Confirm no schema field requires arbitrary:

- JavaScript
- expression evaluation
- remote script
- shell command
- package import

If ambiguity exists, report it.

---

## 4. Timing

Check whether:

- milliseconds are canonical
- keyframes are deterministic
- FPS remains renderer/export concern
- duration variants have clear semantics
- invalid timing behavior is defined

---

## 5. Layer Model

Check all V1 layer types:

```text
text
image
video
shape
device
card
effect
group
```

Identify missing common fields or ownership ambiguity only if necessary for implementation.

Do not redesign the schema for hypothetical V2 needs.

---

## 6. Bindings

Check explicit structured bindings for:

- static
- user input
- theme token

Confirm there is no need for arbitrary template expressions in V1.

---

## 7. Responsive Model

Check:

- base canvas
- portrait/square/landscape variants
- override behavior
- missing-override fallback
- layer-reference validation

---

## 8. Duration Model

Check:

- base scene durations
- duration variants
- keyframe interaction
- transition interaction
- invalid variant handling

---

## 9. Dependency Model

Check exact-version references for:

- fonts
- devices
- components
- assets

Confirm this supports stable old projects.

---

## 10. Validation

Check clear separation of:

1. structural validation
2. field constraints
3. cross-reference validation
4. semantic/timing validation
5. dependency declaration validation

---

## 11. Defensive Limits

Review the proposed initial limits for obvious V1 problems.

Do not increase them merely because larger values are possible.

Flag only practical blockers.

---

## 12. Phase Plan

Confirm `PHASE_1_TEMPLATE_SCHEMA.md` tasks are:

- reasonably sized
- correctly ordered
- non-overlapping enough
- not prematurely implementing Scene Engine

---

# Findings

Classify findings:

- Blocker
- High
- Medium
- Low

For every finding include:

- document
- section
- problem
- impact
- minimum correction

Do not propose unrelated features.

---

# Existing Document Status

Verify that both required Phase 1 documents exist:

```text
docs/architecture/TEMPLATE_SCHEMA_V1.md
docs/plans/PHASE_1_TEMPLATE_SCHEMA.md
```

Also verify `docs/index.md` should now mark them as `AVAILABLE`.

If the index still marks them `REQUIRED BEFORE PHASE`, report this as a documentation status issue.

Do not edit files in this review task.

---

# Final Decision

End with exactly one:

**Phase 1 implementation may begin.**

or:

**Phase 1 implementation must not begin.**

If implementation must not begin, list only blocking corrections after the decision.

Do not write code.
