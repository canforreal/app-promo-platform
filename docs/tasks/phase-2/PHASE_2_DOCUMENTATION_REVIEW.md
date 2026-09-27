# Codex Task — Phase 2 Documentation Review
## Scene Engine Pre-Implementation Audit

This is a documentation-only review task.

Do NOT:

- write application code
- modify TypeScript source
- install dependencies
- begin Phase 2 implementation
- begin Scene Renderer

---

# Reading Order

Read exactly:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/architecture/SCENE_ENGINE.md`
7. `docs/plans/PHASE_2_SCENE_ENGINE.md`
8. Template Schema public API if needed to confirm boundaries

Do not load unrelated product documents unless required to resolve a direct contradiction.

---

# Goal

Determine whether Phase 2 Scene Engine implementation may begin safely.

Audit the documentation itself.

Do not assume the proposed engine decisions are correct merely because they are written.

---

# 1. Architecture Boundary

Verify:

```text
template-schema
→ template-engine
→ scene-renderer
```

Confirm:

- template-engine does not depend on scene-renderer
- scene-renderer owns drawing later
- Template Engine owns resolution/evaluation
- renderer must not reimplement bindings/animations/timeline semantics

---

# 2. Phase Scope

Confirm Phase 2 includes only:

- Template Engine
- Resolved Scene Graph

and excludes:

- DOM/canvas/WebGL renderer
- Chromium
- FFmpeg
- exports
- preview UI
- render queue jobs

---

# 3. Runtime Context

Check whether runtime input/theme/font/media selection contract is sufficiently clear.

Confirm no database/storage/entitlement behavior leaks into Template Engine.

---

# 4. Scene Graph Contract

Check whether Scene Graph responsibilities are precise enough for a renderer to consume later.

Confirm it contains resolved values, not unresolved Template Schema binding semantics.

Flag missing identity/timing/layer information if implementation would otherwise have to invent it.

---

# 5. Scene Graph Version

Verify an explicit internal Scene Graph version is defined and separate from Template Schema version.

---

# 6. Time Model

Confirm:

- canonical engine input uses template-global milliseconds
- scene-local timing conversion is defined
- no wall clock
- no timing accumulation
- FPS is not persisted Template Schema time

If frame convenience API is proposed, check deterministic conversion strategy.

---

# 7. Animation Semantics

Audit all animation decisions.

Must be unambiguous:

- allowed properties
- before-first behavior
- exact-keyframe behavior
- between-keyframes behavior
- after-last behavior
- one-keyframe behavior
- base blur value
- easing formulas
- which keyframe owns easing for a segment

Any ambiguity here is Blocker/High.

---

# 8. Easing Math

Check exact formulas for:

```text
linear
easeIn
easeOut
easeInOut
```

must be written precisely enough for tests and future renderer parity.

---

# 9. Transform / Group Composition

This is a critical audit.

Check whether documentation defines unambiguously:

- coordinate meaning of x/y
- anchor behavior
- width/height interaction
- transform order
- parent-child composition
- nested group composition
- whether group creates stacking context
- group z-order vs child z-order
- flattening result

If implementation would need to guess transform multiplication/order, Phase 2 MUST NOT begin.

---

# 10. Z-Order

Confirm deterministic rule remains compatible with Template Schema:

```text
lower zIndex first
higher later
equal → scene array order
```

Check how groups interact.

No conflicting ordering rule may remain.

---

# 11. Visibility / Active Range

Check:

- `visible=false`
- inactive range
- omitted vs explicit invisible nodes in Scene Graph

One canonical output policy should be chosen before implementation.

---

# 12. Transition Semantics

Confirm:

- active scene calculation
- two scenes during overlap
- transition raw progress
- easing
- resolved progress
- from/to identity
- scene layer ordering inside each active scene

Renderer should not need raw Template Schema timing math.

---

# 13. Typewriter

Check:

- start behavior
- characters-per-second
- Unicode segmentation
- grapheme strategy
- cursor before start
- blink phase
- behavior after full text reveal

If portability/fallback for `Intl.Segmenter` is unresolved, classify accordingly.

---

# 14. Audio Logical State

Check:

- template-global timing
- source playback position
- fade curve
- loop boundary
- lack of source duration knowledge
- what Scene Graph should contain for renderer/export later

Do not require actual audio playback.

---

# 15. Video Logical State

Check requested playback position semantics.

Ensure loop cannot be fully resolved without media duration and that engine does not probe media.

---

# 16. Runtime Input Behavior

Must be unambiguous:

- required runtime input missing
- default use
- wrong type
- unknown input ID
- theme overrides
- unknown theme override
- FontInput override

---

# 17. Error Contract

Check engine resolution errors are structured and do not expose raw stack traces.

No application logger hard dependency.

---

# 18. Determinism

Confirm no:

- random
- wall clock
- mutable global engine state
- accumulated frame drift

---

# 19. Compilation Model

Review proposed:

```text
compileTemplate
resolveAtTime
```

separation.

Ensure it does not lock in renderer concerns.

Check whether changes in runtime inputs/theme require recompilation and whether docs should state this.

---

# 20. Public API

Determine whether proposed public API is sufficiently narrow.

Flag if multiple competing APIs are left undecided in a way that would cause implementation drift.

---

# 21. Package Boundary

Confirm `packages/template-engine` is canonical.

Check no new unnecessary package is proposed.

---

# 22. Testing Plan

Verify tasks cover:

- unit math
- binding resolution
- timeline
- animation
- typewriter
- group transforms
- transitions
- audio state
- integrated fixtures
- determinism
- no mutation
- renderer-neutral snapshots

---

# 23. Task Order

Confirm Tasks 1–11 are correctly ordered.

In particular:

- Scene Graph contract before engine outputs
- runtime resolution before integrated compile API
- transform semantics before group implementation
- transition/audio after timeline
- hardening before final closure

---

# 24. Findings

Classify:

```text
Blocker
High
Medium
Low
```

For each include:

- document
- section
- problem
- impact
- minimum correction

Do not propose Phase 3 renderer features as Phase 2 requirements.

---

# 25. Approval Rule

Phase 2 implementation may begin only if:

```text
Blocker = 0
High = 0
```

Any Medium issue affecting:

- transform determinism
- animation timing
- Scene Graph contract
- runtime binding semantics
- transition timing
- audio timing
- security boundary

must also be fixed before implementation.

---

# 26. Document Status

Verify these exist:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/PHASE_2_SCENE_ENGINE.md
```

Verify `docs/index.md` should mark them `AVAILABLE`.

If still marked `REQUIRED BEFORE PHASE`, report a documentation-status issue.

Do not edit files during this review.

---

# Final Report

Use exactly these sections:

## Document Status

## Architecture Boundary

## Runtime / Scene Graph

## Animation / Timing

## Transform / Groups

## Transition / Typewriter / Audio

## Task Plan

## Findings

Group by:

- Blocker
- High
- Medium
- Low

If none:

```text
None.
```

## Implementation Status

State:

```text
Phase 2 implementation has not started.
```

## Final Decision

End with exactly one:

**Phase 2 implementation may begin.**

or:

**Phase 2 implementation must not begin.**

Do not write code.
