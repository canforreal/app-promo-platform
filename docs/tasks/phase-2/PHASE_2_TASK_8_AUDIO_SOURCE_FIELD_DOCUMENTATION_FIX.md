# Codex Task — Phase 2 / Task 8 Documentation Fix
## Canonicalize `ResolvedAudioTrackV1.source`

This is a DOCUMENTATION-ONLY correction task.

Do NOT:

- write application code
- modify TypeScript/JavaScript implementation
- modify tests
- install dependencies
- modify package manifests or lockfiles
- modify migrations
- begin Task 8 implementation
- begin Task 9

The purpose of this task is to resolve the single field-name contradiction that correctly blocked Phase 2 Task 8.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_ENGINE.md`
5. `docs/plans/PHASE_2_SCENE_ENGINE.md`
6. `docs/tasks/phase-2/PHASE_2_TASK_8_AUDIO_LOGICAL_STATE_RESOLUTION.md`
7. `packages/template-engine/src/scene-graph.ts`

Do not load unrelated documentation.

---

# Current Blocker

There is one exact canonical contradiction in the public audio result contract.

Current canonical architecture document says:

```text
ResolvedAudioTrackV1 {
  audioTrackId
  media: ResolvedMediaSourceV1
  requestedPlaybackMs
  gain
  loop
}
```

But the already-implemented Phase 2 Task 1 public contract uses:

```text
ResolvedAudioTrackV1 {
  audioTrackId
  source: ResolvedMediaSourceV1
  requestedPlaybackMs
  gain
  loop
}
```

The active Task 8 implementation task also correctly targets:

```text
source
```

Task 8 MUST NOT proceed while canonical documentation disagrees with the existing public contract.

---

# 1. Canonical Final Decision

The canonical Phase 2 public contract MUST be:

```text
ResolvedAudioTrackV1 {
  audioTrackId: EngineIdentifierV1
  source: ResolvedMediaSourceV1
  requestedPlaybackMs: number
  gain: number
  loop: boolean
}
```

The media field name is:

```text
source
```

NOT:

```text
media
```

This decision is final for Scene Graph V1.

---

# 2. Why `source` Is Canonical

Use `source` because:

- Task 1 already implemented and tested it as the public Scene Graph contract.
- Task 8 already uses `source`.
- Other resolved media-bearing node contracts already use source-oriented naming such as `source` / `screenSource`.
- `ResolvedMediaSourceV1` is the value type, so `source` is semantically precise.
- Renaming the implemented Task 1 public contract now would introduce unnecessary churn and regression risk.

Do not change implementation merely to match stale documentation.

---

# 3. SCENE_ENGINE.md Fix

Update:

```text
docs/architecture/SCENE_ENGINE.md
```

Every canonical `ResolvedAudioTrackV1` definition/example MUST use:

```text
source: ResolvedMediaSourceV1
```

Replace stale:

```text
media: ResolvedMediaSourceV1
```

Do not change unrelated audio semantics.

---

# 4. SCENE_ENGINE.md Consistency Sweep

Search the full file for:

```text
ResolvedAudioTrackV1
audioTrackId
requestedPlaybackMs
media:
source:
```

When referring to the field inside `ResolvedAudioTrackV1`, use only:

```text
source
```

Do not globally rename unrelated `media` concepts.

For example, these may legitimately remain:

```text
RuntimeMediaRefV1.media
runtime media
mediaType
media subsystem
```

Only fix the resolved audio-track field name.

---

# 5. PHASE_2_SCENE_ENGINE.md Verification

Inspect:

```text
docs/plans/PHASE_2_SCENE_ENGINE.md
```

If Task 8 or Scene Graph sections refer to:

```text
ResolvedAudioTrackV1.media
```

change them to:

```text
ResolvedAudioTrackV1.source
```

If already correct, do not edit unnecessarily.

Do not alter Task ownership.

---

# 6. Active Task 8 Verification

Inspect:

```text
docs/tasks/phase-2/PHASE_2_TASK_8_AUDIO_LOGICAL_STATE_RESOLUTION.md
```

It should continue to require:

```text
ResolvedAudioTrackV1 {
  audioTrackId
  source
  requestedPlaybackMs
  gain
  loop
}
```

If already correct:

```text
DO NOT change the contract.
```

Only update wording if any stray `media` field reference remains.

---

# 7. Task 1 Implementation Verification

Inspect:

```text
packages/template-engine/src/scene-graph.ts
```

Verify current public implementation is:

```text
source
```

Do NOT modify it.

This task is documentation-only.

---

# 8. Tests Must Not Change

Do NOT modify existing Task 1 tests.

They already validate the implemented public contract.

No new test code is needed for this documentation-only correction.

---

# 9. No Public Version Change

Do NOT change:

```text
SCENE_GRAPH_VERSION = "1.0"
```

This is a documentation correction to align the canonical contract with the already-implemented V1 contract.

It is NOT a Scene Graph version bump.

---

# 10. No Schema Migration

Do NOT:

- add migration
- introduce compatibility alias
- accept both `media` and `source`
- add deprecated field handling

Only:

```text
source
```

is canonical.

There is no need for dual-field compatibility because Phase 2 is not released/integrated yet and the code already uses `source`.

---

# 11. No Alias Field

Do NOT document:

```text
media
```

as an alias for:

```text
source
```

Do not allow both.

The public contract remains strict.

---

# 12. Task 8 Source Semantics Remain Unchanged

Task 8 still resolves:

```text
source: ResolvedMediaSourceV1
```

from Task 2 source/binding resolution.

This fix does NOT change:

- audio active interval
- sourceOffsetMs
- loop
- requestedPlaybackMs
- fade calculations
- gain
- output ordering

Only the field name contradiction is being corrected.

---

# 13. CURRENT_STATE Update

Update:

```text
docs/plans/CURRENT_STATE.md
```

Record:

```text
Phase 2 — In Progress
Task 1–7 — Complete
Task 8 — Pending implementation
```

Also record:

- Task 8 preflight correctly stopped before code changes
- `ResolvedAudioTrackV1` field-name contradiction was resolved
- canonical field is `source`
- no implementation code changed
- next action is to re-run Task 8

Do NOT mark Task 8 complete.

Do NOT start Task 9.

---

# 14. docs/index.md

No status change expected.

Verify canonical Phase 2 documents remain:

```text
AVAILABLE
```

Do not edit if already correct.

---

# 15. Files Expected To Change

Expected:

```text
docs/architecture/SCENE_ENGINE.md
docs/plans/CURRENT_STATE.md
```

Potentially:

```text
docs/plans/PHASE_2_SCENE_ENGINE.md
docs/tasks/phase-2/PHASE_2_TASK_8_AUDIO_LOGICAL_STATE_RESOLUTION.md
```

ONLY if they contain a stale `media` field reference for `ResolvedAudioTrackV1`.

Do not modify implementation files.

---

# 16. No Code Changes

At completion verify:

```text
no packages/template-engine source changed
no packages/template-engine tests changed
no packages/template-schema source changed
no package manifest changed
no lockfile changed
no dependency installed
no migration changed
```

Task 8 implementation must still not have started.

---

# 17. Consistency Search

Search relevant Phase 2 docs for:

```text
ResolvedAudioTrackV1
media: ResolvedMediaSourceV1
source: ResolvedMediaSourceV1
```

There must be one exact canonical contract:

```text
ResolvedAudioTrackV1.source: ResolvedMediaSourceV1
```

No competing `media` field may remain.

---

# 18. Documentation Formatting

Run documentation format/check only.

Do not run implementation tests as evidence for this docs-only fix.

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation/task files.

## Canonical Audio Contract

State exactly:

```text
ResolvedAudioTrackV1.source: ResolvedMediaSourceV1
```

## Removed Contradiction

Confirm:

```text
ResolvedAudioTrackV1.media
```

is no longer canonical anywhere in relevant Phase 2 documentation.

## Task 8 Synchronization

Confirm the active Task 8 file uses:

```text
source
```

and now agrees with both `SCENE_ENGINE.md` and Task 1 implementation.

## Scene Graph Version

Confirm:

```text
SCENE_GRAPH_VERSION remains "1.0".
```

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 2 Task 8 implementation has not started.
```

## Known Issues

List any remaining audio-contract ambiguity.

## Final Recommendation

Use exactly one:

**Re-run Phase 2 Task 8 implementation.**

or:

**Audio contract contradiction remains. Do not re-run Task 8 yet.**

Do not begin Task 9.
