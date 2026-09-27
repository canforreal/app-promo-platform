# Codex Task — Phase 3 Task Ownership Documentation Fix
## Align Task 1, Task 2 and Task 9 Public API Ownership

Phase 3 Task 1 preflight correctly stopped before implementation.

No code was changed.

The verified canonical ownership conflict is:

- `PHASE_3_SCENE_RENDERER.md` currently assigns the public async operation/full render input to Task 1.
- The same plan assigns the integrated public renderer operation to Task 9.
- The Task 1 implementation instruction correctly forbids implementing the integrated renderer operation.
- `SceneRendererRenderInputV1` requires `SceneRendererResourceProviderV1`.
- Resource-provider contracts are owned by Task 2.
- Therefore Task 1 cannot correctly implement the complete render input or operational API without violating Task 2/Task 9 ownership.

This task is DOCUMENTATION ONLY.

Do NOT write renderer implementation code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_1_PACKAGE_PUBLIC_CONTRACTS_CANVAS_FOUNDATION.md`
7. existing `packages/scene-renderer` workspace marker/package metadata only

Do not load unrelated project areas.

---

# 0. Mandatory Preflight

Before modifying documentation, verify the ownership conflict still exists in CURRENT repository state.

Confirm:

```text
Task 1 currently owns too much:
- public async render operation and/or full SceneRendererRenderInputV1
```

while:

```text
Task 2 owns resource-provider contracts
Task 9 owns integrated public renderer operation
```

If the conflict no longer exists:

```text
STOP.
Do not modify documentation.
Report why this fix task is obsolete.
```

---

# 1. Goal

Make Phase 3 task ownership strictly non-overlapping and implementation-ready.

Final canonical ownership MUST be:

```text
Task 1
→ package foundation
→ renderer error/result/receipt contracts
→ Canvas target contract
→ temporary surface factory contract
→ Canvas capability/validation primitives
→ transparent clear/state-isolation primitives
→ Scene Graph 1.1 compatibility foundation
```

```text
Task 2
→ SceneRendererResourceProviderV1
→ prepared image/video/font/device contracts
→ provider failure contracts/reasons
→ provider/resource validation helpers
```

```text
Task 9
→ SceneRendererRenderInputV1
→ renderSceneGraphToCanvasV1(...)
→ integrated resource + scene + transition + cancellation pipeline
→ public operational renderer API
```

This division is normative.

---

# 2. Task 1 Must NOT Own Full Render Input

Update:

```text
docs/plans/PHASE_3_SCENE_RENDERER.md
```

so Task 1 does NOT require implementation/export of:

```text
SceneRendererRenderInputV1
```

because that type depends on the Task 2 provider contract and represents the integrated renderer call boundary.

Task 1 may define lower-level/public foundation types that do NOT depend on Task 2.

---

# 3. Task 1 Must NOT Own Public Operational Function

Task 1 MUST NOT implement or export:

```text
renderSceneGraphToCanvasV1(...)
```

Task 1 MUST NOT create:

- fake stub
- placeholder throw
- temporary alternative operation
- partially implemented operational function

The public operational function belongs exclusively to Task 9.

---

# 4. Task 1 Public Contracts

Task 1 owns only the canonical public contracts that can exist independently of the Task 2 provider and Task 9 integrated pipeline.

This includes the exact current canonical equivalents of:

```text
SceneRendererErrorCodeV1
SceneRendererErrorV1
SceneRendererResult<T>
SceneRendererRenderReceiptV1
SceneRendererCanvasTargetV1
SceneRendererSurfaceFactoryV1
SceneRendererAcquiredSurfaceV1
```

Use exact names from `SCENE_RENDERER.md`.

Do not invent new aliases.

---

# 5. Task 1 Internal Foundation

Task 1 also owns internal primitives for:

- target validation
- Canvas capability validation
- surface-factory result validation
- transparent clear
- Canvas save/restore state isolation
- safe foundation error creation/mapping
- Scene Graph 1.1 compatibility guard if canonical

These remain internal unless `SCENE_RENDERER.md` explicitly marks one public.

---

# 6. Task 2 Owns Resource Provider Contract

Task 2 exclusively owns:

```text
SceneRendererResourceProviderV1
```

and all prepared resource contracts required by it.

At minimum current canonical categories:

- prepared image
- prepared video frame
- prepared font
- prepared device
- provider failure reason/result types

Task 1 MUST NOT create placeholder versions.

---

# 7. Task 2 Provider Error Mapping Ownership

The canonical operation/reason → renderer error mapping is architecturally documented already.

Implementation ownership belongs to Task 2 for provider-domain mapping primitives.

Task 9 may consume/reuse Task 2 mapping during integrated rendering.

Do not duplicate provider mapping in Task 9.

---

# 8. Task 9 Owns Full Render Input

Task 9 exclusively implements/exports the exact canonical:

```text
SceneRendererRenderInputV1
```

because only at that point all required contracts exist:

```text
graph
target
resourceProvider
surfaceFactory
signal?
```

Use exact fields from `SCENE_RENDERER.md`.

Do not move resource-provider implementation into Task 9; Task 9 composes prior contracts.

---

# 9. Task 9 Owns Public Operational Renderer API

Task 9 exclusively implements/exports:

```text
renderSceneGraphToCanvasV1(...)
```

It owns integration of already-completed Tasks 1–8:

- graph validation
- target validation
- resource preparation
- scene rendering
- temporary surfaces
- transitions
- cancellation checkpoints
- prepare-then-commit target behavior
- exactly-once temporary-surface release
- public result/receipt

Task 9 MUST reuse prior task primitives.

---

# 10. Architecture Document Must Remain Canonical

`docs/architecture/SCENE_RENDERER.md` already defines the FINAL public API.

Do NOT remove:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1(...)
```

from the architecture merely because implementation occurs later.

Architecture describes final V1 contract.

Phase plan describes implementation ownership/order.

---

# 11. No Architecture Semantic Change

Do NOT change:

- renderer API fields
- async behavior
- result model
- cancellation semantics
- Canvas semantics
- provider operations
- transition behavior
- text behavior
- Scene Graph 1.1 contract

This task changes task OWNERSHIP only.

---

# 12. Task 1 Acceptance Criteria

Rewrite/synchronize Task 1 acceptance criteria so they require:

```text
[ ] @app-promo/scene-renderer package foundation active
[ ] Scene Graph 1.1 dependency/boundary established
[ ] renderer error contract implemented
[ ] stable error-code union implemented
[ ] result union implemented
[ ] render receipt implemented
[ ] Canvas target contract implemented
[ ] synchronous surface factory contract implemented
[ ] acquired-surface contract implemented
[ ] target/surface validation foundation implemented
[ ] transparent clear primitive implemented
[ ] Canvas state-isolation primitive implemented
[ ] public/internal export boundary tested
[ ] no resource provider contract implemented
[ ] no full SceneRendererRenderInputV1 implemented
[ ] no renderSceneGraphToCanvasV1 implemented
[ ] no node rendering implemented
```

Use exact repository style.

---

# 13. Task 1 Exclusions

Task 1 explicitly excludes:

```text
SceneRendererResourceProviderV1
prepared resource contracts
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
node rendering
text rendering
effects
transitions
integrated cancellation orchestration
```

No ambiguity.

---

# 14. Task 2 Acceptance Criteria

Synchronize Task 2 to require:

```text
[ ] SceneRendererResourceProviderV1 exact
[ ] prepared image contract exact
[ ] prepared video-frame contract exact
[ ] prepared font contract exact
[ ] PreparedDeviceAssetV1 exact
[ ] provider failure reason/result contract exact
[ ] provider error mapping primitives exact
[ ] ownership/lifetime rules tested
[ ] no full integrated renderer operation implemented
```

---

# 15. Task 2 Exclusions

Task 2 explicitly excludes:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
full scene rendering
node rendering
transition composition
target commit orchestration
```

unless a lower-level provider helper is directly required.

---

# 16. Task 9 Acceptance Criteria

Synchronize Task 9 so it explicitly owns:

```text
[ ] SceneRendererRenderInputV1 implemented/exported
[ ] renderSceneGraphToCanvasV1 implemented/exported
[ ] graph validation
[ ] target validation reuse
[ ] Task 2 resource provider integration
[ ] Tasks 3–8 drawing pipeline integration
[ ] cancellation checkpoints
[ ] prepare-then-commit semantics
[ ] target unchanged before commit
[ ] exactly-once surface release integration
[ ] safe public error/result mapping
[ ] render receipt
[ ] no duplicate engine semantics
```

---

# 17. Public Package Evolution

Document expected public package evolution:

After Task 1 package root may export foundation contracts only.

After Task 2 package root may additionally export provider/prepared-resource contracts if canonical public.

Only after Task 9 does package root expose:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

This staged export is intentional and MUST NOT be treated as incomplete API during Tasks 1–8.

---

# 18. No Fake Forward Declarations

Do not require placeholder declarations for Task 2/Task 9 contracts merely to match final architecture early.

The repository should expose a contract only when its owning task implements it completely.

---

# 19. Task Dependency Chain

Make the plan dependency chain explicit:

```text
Task 1
→ Task 2
→ Task 3
→ Task 4
→ Task 5
→ Task 6
→ Task 7
→ Task 8
→ Task 9
→ Task 10
→ Task 11
```

Task 9 public operation depends on Tasks 1–8.

---

# 20. No Circular Task Ownership

Verify after edits:

- Task 1 does not require Task 2 types.
- Task 2 does not require Task 9 operation.
- Tasks 3–8 can consume completed Task 1/2 contracts as needed.
- Task 9 does not redefine prior contracts.

---

# 21. Task 1 Implementation File Compatibility

Re-read:

```text
docs/tasks/phase-3/PHASE_3_TASK_1_PACKAGE_PUBLIC_CONTRACTS_CANVAS_FOUNDATION.md
```

after plan edits.

The task file and canonical plan MUST now agree.

Do NOT change the Task 1 file unless a residual direct wording contradiction remains after the plan fix.

If a change is required, make only the minimum documentation edit needed.

---

# 22. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 — Documentation Preparation / implementation gate repair
Phase 3 implementation — Not started
```

Record:

- Task 1 preflight stopped correctly
- ownership conflict found
- Task 1/2/9 ownership corrected
- next action: re-run Phase 3 Task 1 preflight/implementation

Use repository style.

Do NOT mark Task 1 complete.

---

# 23. docs/index.md

No expected change.

Do not edit unless a real status/discoverability issue exists.

---

# 24. Phase 2 Documents

Do NOT modify:

```text
PHASE_2_COMPLETION_AUDIT.md
SCENE_ENGINE.md
```

No Phase 2 semantic change is required.

---

# 25. No Code Changes

This task MUST NOT modify:

```text
packages/scene-renderer/*
packages/template-engine/*
packages/template-schema/*
apps/*
```

except reading package marker metadata.

No implementation code.

No tests.

No dependencies.

No manifest/lockfile changes.

---

# 26. Documentation Self-Audit

After edits, search Phase 3 plan for contradictory ownership statements involving:

```text
Task 1
Task 2
Task 9
SceneRendererRenderInputV1
SceneRendererResourceProviderV1
renderSceneGraphToCanvasV1
public async operation
integrated renderer
```

There must be exactly one owner for each implementation concern.

---

# 27. Completion Gate

This task is complete only if:

```text
[ ] original ownership conflict reproduced
[ ] Task 1 no longer owns full render input
[ ] Task 1 no longer owns public operational function
[ ] Task 1 owns error/result/receipt + Canvas/surface foundation
[ ] Task 2 exclusively owns resource-provider/prepared-resource contracts
[ ] Task 9 exclusively owns SceneRendererRenderInputV1
[ ] Task 9 exclusively owns renderSceneGraphToCanvasV1
[ ] Task 9 integrates Tasks 1–8
[ ] architecture final API remains unchanged
[ ] no renderer semantics changed
[ ] staged public exports documented
[ ] no fake forward declarations required
[ ] task dependency order is explicit
[ ] Task 1 task file agrees with canonical plan
[ ] CURRENT_STATE updated
[ ] Task 1 remains incomplete/not started
[ ] Phase 3 implementation remains not started
[ ] no code/tests/dependencies/manifests/lockfiles changed
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Conflict Verified

Describe the original Task 1 / Task 2 / Task 9 ownership contradiction.

## Task 1 Ownership

List exact final Task 1-owned contracts/primitives.

Confirm Task 1 does NOT own:

```text
SceneRendererResourceProviderV1
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

## Task 2 Ownership

List exact provider/prepared-resource ownership.

## Task 9 Ownership

Confirm Task 9 owns:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

and integrated pipeline composition.

## Public API Evolution

Summarize staged package-root exports across Tasks 1, 2 and 9.

## Architecture Semantics

Confirm `SCENE_RENDERER.md` final V1 API/semantics were not changed.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 3 implementation has not started.
Phase 3 Task 1 has not been completed.
```

## Known Issues

List any remaining Task ownership ambiguity.

## Final Decision

Use exactly one:

**Task ownership conflict fixed. Re-run Phase 3 Task 1.**

or:

**Task ownership conflict remains. Do not re-run Task 1 yet.**

Do not begin Task 1 implementation automatically.
