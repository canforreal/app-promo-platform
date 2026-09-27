# Codex Task — Phase 2 Final Audit Findings Fix
## Compile-Boundary Segmenter Capability & Audio Binding Resolution

Phase 2 Task 11 final audit correctly stopped closure.

Current final-audit findings:

```text
Blocker: 0
High: 0
Medium: 2
Low: 0
```

The two semantic Medium findings are:

1. `Intl.Segmenter` capability failure occurs during resolve instead of compile.
2. Audio source bindings that are statically required by `audioTracks[]` are not resolved/validated during compile.

This task fixes ONLY those two findings.

Do NOT begin Phase 3.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/TEMPLATE_SCHEMA_V1.md`
6. `docs/architecture/SCENE_ENGINE.md`
7. `docs/plans/PHASE_2_SCENE_ENGINE.md`
8. `docs/tasks/phase-2/PHASE_2_TASK_11_FINAL_AUDIT_AND_CLOSURE.md`
9. current `packages/template-engine/src/engine/compiled-template.ts`
10. current `packages/template-engine/src/engine/compile-template.ts`
11. current `packages/template-engine/src/engine/resolve-scene-graph.ts`
12. current `packages/template-engine/src/text/*`
13. current `packages/template-engine/src/audio/*`
14. current `packages/template-engine/src/runtime/*`
15. current Template Engine tests relevant to:
    - public API
    - typewriter / grapheme segmentation
    - audio binding / audio resolution
    - determinism
16. only Template Schema source needed to verify text-reveal/typewriter and audio source binding contracts

Do not load unrelated renderer, database, storage, queue, billing or Phase 3 code.

---

# 0. Mandatory Preflight

BEFORE modifying implementation, verify the two final-audit findings directly against CURRENT canonical docs and current code.

Confirm:

## Finding A

Canonical docs require unavailable grapheme segmentation capability to fail no later than initialization/compilation.

Current public API has no separate engine initialization step.

Therefore the canonical public boundary for this implementation is:

```text
compileTemplateV1()
```

## Finding B

Canonical docs require statically referenced/bound values needed by rendering to be validated/resolved during compilation when they do not depend on `timeMs`.

Audio source binding identity is static with respect to time.

Therefore:

```text
audio source/binding resolution = compile-time
audio active/playback/fade/gain = resolve-time
```

If CURRENT canonical docs materially contradict either statement:

```text
STOP.
Do not change code.
Report exact contradiction.
```

Do not silently redefine canonical semantics.

---

# 1. Fix A — Segmenter Capability Ownership

Move the canonical `Intl.Segmenter` capability failure boundary to:

```text
compileTemplateV1()
```

The public compile API must fail with:

```text
unsupported_grapheme_segmenter
```

when the canonical template/runtime compilation requires typewriter grapheme segmentation capability and the required runtime capability is unavailable.

Do NOT defer first detection until:

```text
resolveSceneGraphAtTime()
```

---

# 2. Segmenter Capability Scope

Before implementing, inspect `SCENE_ENGINE.md` carefully and preserve its exact intended capability scope.

Use the narrowest canonical rule supported by the docs:

- If canonical docs require Segmenter for all Template Engine compilation, enforce it for every compile.
- If canonical docs require it only when the compiled template actually contains typewriter/text-reveal behavior needing grapheme segmentation, enforce it conditionally for those templates.

Do NOT invent a broader or narrower rule than the canonical document.

The completion report must explicitly state which rule the docs require.

---

# 3. No Third-Party Fallback

Still use exactly:

```text
Intl.Segmenter("und", { granularity: "grapheme" })
```

No:

- code-point fallback
- code-unit fallback
- regex fallback
- third-party grapheme package

---

# 4. Compile Error Contract

Compile-time Segmenter failure uses existing:

```text
TemplateEngineResult<CompiledTemplateV1>
```

with:

```text
code: "unsupported_grapheme_segmenter"
path: null
```

unless canonical docs explicitly require another path.

Do not throw for this expected capability error.

---

# 5. Resolve Behavior After Fix

For a successfully compiled artifact:

```text
resolveSceneGraphAtTime()
```

should not discover for the first time that the required Segmenter capability is unavailable.

Do not leave a second competing normal error boundary.

Internal defensive checks may remain only if needed for impossible runtime tampering/environment mutation, but they must not change the canonical compile-first public behavior.

If environment capability is removed after a successful compile, follow current canonical/internal invariant design; do not invent new product semantics.

---

# 6. Segmenter Test Update

Update existing public API regression that currently expects:

```text
compile succeeds
resolve → unsupported_grapheme_segmenter
```

to canonical behavior:

```text
compile → unsupported_grapheme_segmenter
```

No compiled artifact returned.

---

# 7. Segmenter Positive Regression

When capability is available:

```text
compile succeeds
resolve succeeds
```

for typewriter template.

Existing grapheme behavior must remain unchanged.

---

# 8. Compile Determinism and Capability

Capability checking must not introduce:

- locale dependence
- current time
- randomness
- async IO

Use only the canonical runtime capability presence.

---

# 9. Fix B — Audio Binding Ownership

Move static audio source binding validation/resolution into:

```text
compileTemplateV1()
```

Audio source identity is time-independent.

Resolve-time Task 8 must calculate only logical time-dependent state from already-compiled audio source identity.

---

# 10. Canonical Compile / Resolve Split for Audio

Final ownership:

```text
compileTemplateV1
  → validate/resolve AudioTrack source binding
  → store resolved ResolvedMediaSourceV1 identity
  → preserve static audio timing/config

resolveSceneGraphAtTime / Task 8
  → active interval
  → requestedPlaybackMs
  → loop passthrough
  → fade multipliers
  → gain
  → active-track filtering/order
```

Task 8 must NOT re-resolve runtime/template audio binding from raw runtime context per frame.

---

# 11. Compiled Audio Contract

Introduce or refine an INTERNAL compiled audio-track representation.

Conceptually:

```text
CompiledAudioTrackV1 {
  audioTrackId
  source: ResolvedMediaSourceV1
  startMs
  endMs
  sourceOffsetMs
  volume
  loop
  fadeInMs
  fadeOutMs
  originalIndex
}
```

Use exact canonical field optionality/default normalization already established by Phase 1/Task 8.

This is INTERNAL.

Do not add it to public Scene Graph.

Do not export it from package root unless canonical docs explicitly require it.

---

# 12. Audio Source Resolution Reuse

Compile MUST reuse Task 2 canonical media/source binding resolver.

Do NOT create a second audio binding algorithm.

Preserve:

- runtime audio input lookup
- template asset resolution
- media-type enforcement
- invalid explicit runtime value behavior
- optional/default semantics
- error codes
- segment-array paths

---

# 13. Bound Optional Audio Input

Critical regression:

If an `AudioTrackV1` binding references an optional AudioInput that has:

```text
no runtime value
no usable default
```

then because the audio track actually requires that value:

```text
compileTemplateV1()
```

must fail with:

```text
missing_required_runtime_input
```

and canonical path such as:

```text
["inputValues", "music"]
```

Use the actual referenced input ID from the fixture.

Do NOT wait for resolve.

---

# 14. Unbound Optional Audio Input

An optional AudioInput that exists in the template but is NOT referenced by any audio track or other binding must retain the canonical Task 2 unused-input behavior.

Do not fail compilation merely because such an unused optional declaration is empty.

---

# 15. Invalid Explicit Runtime Audio Value

If a bound audio input has an explicitly supplied invalid runtime value:

```text
compileTemplateV1()
```

must fail using Task 2 canonical error:

```text
invalid_runtime_input_value
```

or the precise existing Task 2 error for that defect.

Do NOT silently fall back.

Do NOT defer to resolve.

---

# 16. Wrong Runtime Input Family

If audio binding targets an AudioInput but runtime value uses wrong family/media type:

compile must preserve Task 2 canonical error behavior.

Do not create Task 8-specific error codes.

---

# 17. Template Asset Audio Source

If AudioTrack source resolves to a valid template asset:

compile stores canonical:

```text
ResolvedMediaSourceV1 {
  source: "templateAsset",
  ...
}
```

identity.

No storage/network lookup.

---

# 18. Runtime Audio Source

If runtime AudioInput resolves successfully:

compile stores canonical:

```text
ResolvedMediaSourceV1 {
  source: "runtimeMedia",
  media: {
    mediaId,
    mediaType: "audio"
  }
}
```

No URL/path/raw data.

---

# 19. Audio Media Type Invariant

Compiled audio source must be audio.

Impossible post-validation mismatch:

```text
engine_invariant_violation
```

Do not coerce image/video.

---

# 20. Task 8 Refactor

Refactor current Task 8 audio resolver so its normal input consumes:

```text
compiled audio tracks with resolved source identity
```

rather than raw source binding + runtime context.

Preserve ALL Task 8 timing semantics unchanged.

---

# 21. Task 8 Semantics Must Not Change

After refactor, retain exactly:

```text
effectiveEndMs = endMs ?? totalDurationMs
active interval = [startMs, effectiveEndMs)
requestedPlaybackMs = sourceOffsetMs + (timeMs - startMs)
loop = passthrough
fade-in = linear
fade-out = linear
fade overlap = min()
gain = volume * fadeMultiplier
inactive tracks omitted
active zero-gain tracks retained
original audioTracks[] relative order retained
open-ended track inactive at final endpoint
```

No semantic change.

---

# 22. Original Audio Order

Preserve compile-time original audio track index/order so Task 8 output remains canonical even after moving source resolution to compile.

Do not sort by ID.

---

# 23. No Time Work During Compile

Moving audio source resolution into compile MUST NOT move these to compile:

- active interval evaluation at a specific time
- requestedPlaybackMs
- fade multipliers
- gain
- active/inactive filtering

Those remain resolve-time.

---

# 24. No Runtime Context in Resolve

After this fix, audio resolve should no longer require raw runtime context for source binding.

This strengthens canonical:

```text
compile = runtime dependent
resolve = time dependent
```

split.

---

# 25. Compiled Snapshot Isolation

Resolved audio source identity stored in compiled artifact must obey existing snapshot guarantees.

Regression:

1. compile with runtime audio media ref
2. mutate original caller runtime media object
3. resolve
4. output source identity remains compiled snapshot

---

# 26. Compile Error Ordering

Adding audio-binding compile validation must preserve deterministic compile error ordering.

Do not reorder unrelated Task 2/3 errors nondeterministically.

Before implementation, inspect current compile pipeline order.

If canonical docs specify ordering, preserve it.

If not explicitly documented, preserve the existing deterministic grouping/order as much as possible and place audio binding errors at the deterministic stage corresponding to static binding resolution.

Do not introduce duplicate errors for one defect.

---

# 27. Avoid Duplicate Audio Binding Errors

If general Task 2 validation has already emitted a specific error for the same bound audio input defect, audio compile validation must not add a duplicate equivalent error.

One defect → one canonical error where possible.

---

# 28. Compile Failure Means No Artifact

If audio source binding cannot resolve:

```text
ok: false
```

No `CompiledTemplateV1`.

Do not create partially valid compiled artifact.

---

# 29. Resolve Regression — Missing Audio Must No Longer Be First Detected There

Update/add test based on current:

```text
complex-reference-template.json
```

or equivalent fixture.

Previously:

```text
compile succeeds
resolve → missing_required_runtime_input
```

After fix:

```text
compile → missing_required_runtime_input
```

Resolve is never reached for that invalid compile.

---

# 30. Resolve Positive Audio Regression

For valid compiled audio source:

resolve must still produce exact Task 8:

```text
ResolvedAudioTrackV1 {
  audioTrackId
  source
  requestedPlaybackMs
  gain
  loop
}
```

No public shape change.

---

# 31. Scene Graph Version

Do NOT change:

```text
SCENE_GRAPH_VERSION = "1.0"
```

No public schema change is required.

---

# 32. Public API Signatures

Do NOT change signatures:

```text
compileTemplateV1({ template, runtimeContext })
resolveSceneGraphAtTime({ compiled, timeMs })
```

This fix aligns implementation with those semantics.

---

# 33. No New Public Error Codes

Do not add error codes.

Use existing:

```text
unsupported_grapheme_segmenter
missing_required_runtime_input
invalid_runtime_input_type
invalid_runtime_input_value
engine_invariant_violation
```

as applicable.

---

# 34. No Canonical Documentation Rewrite

Do NOT change canonical docs simply to preserve current buggy timing.

The final audit identified implementation drift.

Fix implementation to canonical docs.

Only update status/completion documentation after successful correction.

---

# 35. Existing Task 1–10 Regression

All previous tests must remain green except tests intentionally updated because they encoded the two now-confirmed wrong boundaries.

Do not weaken unrelated tests.

---

# 36. Segmenter Regression Matrix

At minimum cover:

### Typewriter template + Segmenter unavailable

```text
compile fails:
unsupported_grapheme_segmenter
```

### Typewriter template + Segmenter available

compile succeeds.

### Resolve after successful compile

normal typewriter behavior unchanged.

If canonical docs require global Segmenter capability for every compile, adapt the non-typewriter test accordingly and report that rule.

---

# 37. Audio Compile Regression Matrix

At minimum cover:

### Bound runtime audio provided

compile succeeds.

### Bound template audio asset

compile succeeds.

### Bound optional audio input missing and no default

compile fails:
`missing_required_runtime_input`.

### Bound explicit invalid runtime audio

compile fails with Task 2 canonical invalid-value/type error.

### Unused optional audio input missing

does not fail solely for that reason.

---

# 38. Audio Resolve Regression Matrix

For successfully compiled tracks cover:

- before start
- exact start
- fractional playback
- fade in
- fade out
- overlap min()
- exact end
- final endpoint
- multiple active tracks order
- zero-gain active

All existing Task 8 semantics unchanged.

---

# 39. Mutation Isolation Regression

Compile valid audio runtime source.

Mutate original input after compile.

Resolve remains unchanged.

---

# 40. Determinism Regression

Same valid compile inputs and resolve time continue to produce deep-equal output.

The new compile-time validation must not introduce nondeterministic capability/error ordering.

---

# 41. Prototype Safety

Do not regress Task 10 null-prototype/safe dictionary hardening while refactoring compile pipeline.

`__proto__`, `constructor`, inherited-key tests remain green.

---

# 42. Public Export Boundary

Do not export new internal compiled-audio helpers from package root.

Public operational API remains:

```text
compileTemplateV1
resolveSceneGraphAtTime
```

---

# 43. No New Dependencies

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No grapheme library.

No audio library.

---

# 44. No IO

Still no:

- filesystem
- network
- media probing
- source duration lookup
- font loading
- renderer

---

# 45. No Phase 3

Do not implement:

- renderer
- Canvas
- SVG
- WebGL
- Chromium
- FFmpeg
- preview/export

---

# 46. Quality Gates

After fixes run:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Template Engine:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 47. Security Gates

Re-run existing relevant:

- secret scan
- dependency audit
- package/import boundary check

because this fix touches compile/runtime boundaries before final audit.

Report exact results.

---

# 48. CURRENT_STATE Update

After both findings are fixed and all gates pass, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Tasks 1–10 — Complete
Task 11 — Final audit pending re-run
```

Also record:

- final-audit Medium 1 fixed:
  Segmenter capability now fails at compile boundary
- final-audit Medium 2 fixed:
  audio source binding now resolves/validates during compile
- Task 8 resolve now consumes compiled audio source identity
- test/gate counts
- next action: re-run Task 11 final audit

Do NOT mark Phase 2 complete.

---

# 49. Completion Audit

Do NOT create:

```text
PHASE_2_COMPLETION_AUDIT.md
```

in this fix task.

That belongs to the re-run of Task 11 if the independent audit is clean.

---

# 50. docs/index.md

No Phase 2 completion status change yet.

Do not edit unless an actual formatting/status error exists.

---

# 51. Completion Gate

This fix task is complete only if:

```text
[ ] preflight confirms both audit findings
[ ] canonical Segmenter capability boundary implemented at compile
[ ] no third-party grapheme fallback
[ ] compile returns unsupported_grapheme_segmenter as canonical structured error
[ ] old resolve-first Segmenter regression updated
[ ] typewriter positive behavior unchanged
[ ] audio source bindings resolved during compile
[ ] bound missing optional audio input fails compile
[ ] invalid bound runtime audio fails compile
[ ] template asset audio resolves during compile
[ ] runtime audio resolves during compile
[ ] unused optional audio input remains allowed when truly unused
[ ] no duplicate binding errors
[ ] CompiledTemplateV1 stores resolved audio source identity internally
[ ] Task 8 resolve consumes compiled audio source
[ ] Task 8 timing/fade/gain semantics unchanged
[ ] audio output public shape unchanged
[ ] audio order unchanged
[ ] compiled snapshot isolation preserved
[ ] no public API signature changes
[ ] no Scene Graph version change
[ ] no new public error codes
[ ] no new dependencies
[ ] Task 10 security hardening preserved
[ ] Task 1–10 regressions pass
[ ] Template Schema regressions pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] full tests pass
[ ] build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] CURRENT_STATE updated
[ ] Phase 2 remains In Progress
[ ] Phase 3 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm both final-audit findings were reproduced/verified before implementation.

## Segmenter Capability

Report:

- canonical capability scope
- compile-time behavior
- error code/path
- updated regression behavior
- resolve behavior after successful compile

## Audio Compile Boundary

Report:

- which audio binding/source work moved to compile
- compiled audio representation
- Task 2 resolver reuse
- missing/invalid bound input behavior
- unused optional input behavior

## Audio Resolve Boundary

Confirm resolve now performs only time-dependent audio logic:

- active interval
- playback position
- loop
- fades
- gain
- filtering/order

and does not re-resolve source binding.

## Public API / Scene Graph

Confirm:

- public signatures unchanged
- Scene Graph version still 1.0
- ResolvedAudioTrackV1 public shape unchanged

## Determinism / Mutation

Report snapshot and repeated resolve regressions.

## Tests

Report:

- Template Engine test files/count
- Template Schema test files/count
- repository test count
- updated/new regressions for both audit findings

## Quality / Security Gates

Report:

- format
- lint
- typecheck
- test
- build
- secret scan
- dependency audit
- package/import boundary

## Dependencies

List changes.

Expected:

```text
none
```

## Scope Check

Confirm these were NOT implemented:

- renderer
- Phase 3
- new Scene Graph fields
- new public error codes
- media probing
- audio playback/mixing
- DB/storage/queue
- Task 11 completion closure

## Documentation

Confirm `CURRENT_STATE.md` update and Phase 2 remains In Progress.

## Known Issues

List any remaining issue related to these two audit findings.

## Final Decision

Use exactly one:

**Final audit findings fixed. Re-run Phase 2 Task 11.**

or:

**Final audit findings remain. Do not re-run Task 11 yet.**

Do not begin Phase 3.
