# Codex Task — Phase 2 / Task 8
## Audio Logical State Resolution

Phase 2 Task 7 is complete.

Verified current state:

```text
Template Engine tests: 311 passed
Repository tests: 876 passed
Template Schema tests: 470 passed
Typecheck: 17/17
Build: 17/17
```

Implement only:

**Phase 2 — Task 8: Audio Logical State Resolution**

Do not begin Task 9.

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
8. current `packages/template-engine/src/runtime/*`
9. current `packages/template-engine/src/compilation/*`
10. current `packages/template-engine/src/timeline/*`
11. current Task 1 Scene Graph/audio contracts
12. existing Template Engine tests
13. only Template Schema source modules needed to verify AudioTrackV1 and audio source/binding fields

Do not load unrelated renderer, billing, database, storage, queue, admin or deployment documentation.

---

# 0. Mandatory Preflight Contract Gate

BEFORE writing code, verify CURRENT canonical docs, current Phase 1 AudioTrack schema and existing Task 1–7 implementation agree on exact audio semantics.

Check exact field names/shapes for:

```text
AudioTrackV1
audio track id
audio source/binding
startMs
endMs
sourceOffsetMs
volume
loop
fadeInMs
fadeOutMs
audioTracks[]
```

Verify canonical defaults/optionality for:

```text
endMs
sourceOffsetMs
volume
loop
fadeInMs
fadeOutMs
```

Verify exact source forms allowed by AudioTrackV1:

```text
template asset
runtime AudioInput
or other canonical managed source variant, if present
```

Verify canonical behavior for:

```text
template-global timing
effective end
half-open active interval
requested playback position
fractional time
loop without source duration
linear fade-in
linear fade-out
fade overlap using min()
final gain
active-track output ordering
final template endpoint
```

Verify ownership:

```text
Task 2 = source/binding identity resolution
Task 7 = public logical time validation/per-time timeline
Task 8 = audio logical state
Task 9 = integrated public compile/resolve
```

If a genuine contradiction exists requiring a semantic choice:

```text
STOP.
Do not modify implementation.
Do not modify tests.
Do not modify dependencies.
Report exact conflicting files/sections and minimum documentation fix.
```

Do not silently choose a side.

---

# Goal

Implement deterministic renderer-neutral logical state resolution for root/template audio tracks.

Task 8 must resolve, for a supplied valid logical template-global time:

- whether each audio track is active
- its managed resolved source identity
- requested source playback position
- loop flag
- fade multiplier
- final logical gain
- deterministic output order

Task 8 DOES NOT:

- play audio
- decode/probe media
- know source media duration
- perform modulo looping
- mix PCM/audio buffers
- apply codecs
- invoke FFmpeg
- calculate loudness
- implement ducking
- implement cross-track normalization
- implement public compile/resolve APIs
- create final Scene Graph root

---

# 1. Audio Uses Template-Global Time

Audio tracks are evaluated against template-global:

```text
timeMs
```

They do NOT use:

```text
sceneLocalTimeMs
```

Do not bind root audio timing to active scene local time.

---

# 2. Task 7 Time Validation Reuse

Task 7 is authoritative for canonical logical time validation:

```text
finite number
0 <= timeMs <= totalDurationMs
```

Task 8 MUST NOT create a competing public time-validation algorithm.

Preferred ownership:

- Task 9 obtains/uses Task 7's validated per-time state
- Task 8 consumes the already-valid template-global time

If the current internal architecture requires Task 8 to defend against invalid internal input, use existing invariant conventions rather than introducing another public `invalid_time` implementation.

Preflight must confirm the cleanest reuse path.

---

# 3. Fractional Time

Valid:

```text
timeMs
```

may be fractional.

Do NOT round before:

- active interval checks
- requested playback calculation
- fade calculation

---

# 4. Total Duration Input

Task 8 uses the already-compiled:

```text
totalDurationMs
```

from Task 3 static timeline metadata.

Do NOT recompute total duration.

If impossible inconsistent/non-finite total duration reaches Task 8:

```text
engine_invariant_violation
```

---

# 5. Audio Track Order

Canonical output order is the original:

```text
TemplateV1.audioTracks[]
```

order after inactive tracks are omitted.

Do NOT sort by:

- track ID
- startMs
- volume
- source

This order must remain deterministic.

---

# 6. Effective End

Canonical:

```text
effectiveEndMs =
track.endMs ?? totalDurationMs
```

Use exact canonical field optionality after preflight.

Do not mutate the track to insert an end value.

---

# 7. Active Interval

A track is active on:

```text
[startMs, effectiveEndMs)
```

Half-open.

Therefore:

```text
timeMs == startMs
→ active
```

and:

```text
timeMs == effectiveEndMs
→ inactive
```

---

# 8. Before Start

If:

```text
timeMs < startMs
```

the track is inactive and omitted from resolved active audio output.

Do not emit it with gain 0.

---

# 9. Exact Start

At:

```text
timeMs == startMs
```

the track is active.

Requested playback position begins at the canonical source offset.

Fade-in may make final gain 0 at exact start.

---

# 10. Exact End

At:

```text
timeMs == effectiveEndMs
```

the track is inactive.

Do NOT emit a logical audio state at exact end merely to produce fade multiplier 0.

The active interval is half-open.

---

# 11. Final Template Endpoint

If a track has:

```text
endMs == null
```

therefore:

```text
effectiveEndMs = totalDurationMs
```

then at:

```text
timeMs == totalDurationMs
```

it is inactive.

This is intentionally different from the final-scene visual endpoint rule.

Add a required regression test.

---

# 12. Explicit End Before Template End

If:

```text
endMs < totalDurationMs
```

the track becomes inactive at its own exact end.

No tail state is emitted after end.

---

# 13. Requested Playback Position

For an ACTIVE track:

```text
requestedPlaybackMs =
sourceOffsetMs
+
(timeMs - startMs)
```

Use exact canonical `sourceOffsetMs` default if omitted.

No rounding.

---

# 14. Requested Playback at Exact Start

At:

```text
timeMs == startMs
```

expected:

```text
requestedPlaybackMs = sourceOffsetMs
```

---

# 15. Fractional Playback Position

Fractional template time produces fractional requested playback time.

Example:

```text
sourceOffsetMs = 100
startMs = 1000
timeMs = 1016.6667
```

Expected:

```text
116.6667
```

within normal floating precision.

---

# 16. No Modulo

Template Engine does NOT know source media duration.

Therefore even when:

```text
loop = true
```

do NOT compute:

```text
requestedPlaybackMs % mediaDuration
```

Output logical requested playback position unchanged.

---

# 17. Loop Flag

Resolved audio state carries canonical:

```text
loop
```

boolean.

The later renderer/media subsystem uses:

```text
loop
+
requestedPlaybackMs
+
known source duration
```

to map actual playback.

Task 8 does not.

---

# 18. Source Duration Is Unknown

Do NOT add:

```text
sourceDurationMs
mediaDurationMs
probeDuration
```

to Template Engine runtime/audio contracts.

No file/media probing.

---

# 19. Volume

Canonical track:

```text
volume
```

is the base logical gain factor.

Use exact Template Schema default and valid range.

Expected canonical range:

```text
[0,1]
```

but preflight must verify.

Do not convert to decibels.

---

# 20. Fade Curve

Canonical V1 fade curve is:

```text
linear
```

No easing enum.

No cosine/exponential/logarithmic curve.

---

# 21. Fade-In Disabled

If:

```text
fadeInMs == 0
```

then:

```text
fadeInMultiplier = 1
```

for an active track.

Do not divide by zero.

---

# 22. Fade-In Enabled

If:

```text
fadeInMs > 0
```

canonical:

```text
fadeInMultiplier =
clamp(
  (timeMs - startMs) / fadeInMs,
  0,
  1
)
```

At exact start:

```text
0
```

At/after fade-in completion:

```text
1
```

while track remains active.

---

# 23. Fade-Out Disabled

If:

```text
fadeOutMs == 0
```

then:

```text
fadeOutMultiplier = 1
```

for an active track.

---

# 24. Fade-Out Start

For:

```text
fadeOutMs > 0
```

canonical:

```text
fadeOutStartMs =
effectiveEndMs - fadeOutMs
```

Do not alter the track's actual active interval.

---

# 25. Fade-Out Multiplier

Canonical:

```text
fadeOutMultiplier =
clamp(
  (effectiveEndMs - timeMs) / fadeOutMs,
  0,
  1
)
```

for active tracks.

Near the end it approaches zero.

At exact end the track is already inactive and omitted.

---

# 26. Fade Overlap

If fade-in and fade-out periods overlap, combine using:

```text
fadeMultiplier =
min(
  fadeInMultiplier,
  fadeOutMultiplier
)
```

Do NOT multiply them.

Do NOT average them.

Do NOT pick fade-in priority.

This regression is REQUIRED.

---

# 27. Final Gain

Canonical:

```text
gain =
volume * fadeMultiplier
```

where:

```text
fadeMultiplier =
min(fadeInMultiplier, fadeOutMultiplier)
```

Final resolved gain must be finite and canonical.

Expected range:

```text
[0,1]
```

for valid canonical input.

---

# 28. Volume Zero

An ACTIVE track with:

```text
volume = 0
```

remains structurally active and may be emitted with:

```text
gain = 0
```

Do NOT omit it solely because gain is zero.

Emission is controlled by active interval, not gain.

---

# 29. Fade Gain Zero at Exact Start

An active track at exact start with nonzero fade-in may have:

```text
gain = 0
```

It is still active and emitted.

Do not equate zero gain with inactivity.

---

# 30. Source Resolution Ownership

Reuse Task 2 canonical media binding/source resolution primitives.

Do NOT reimplement:

- runtime input lookup
- media type matching
- template asset dependency lookup
- security filtering

Task 8 needs a final:

```text
ResolvedMediaSourceV1
```

for each active audio track.

---

# 31. Audio Source Media Type

Resolved audio track source MUST represent:

```text
mediaType = "audio"
```

or the equivalent canonical type-safe branch.

If impossible mismatched media type reaches Task 8 after valid TemplateV1/runtime processing:

```text
engine_invariant_violation
```

Do not silently coerce image/video to audio.

---

# 32. Runtime Audio Source

If AudioTrack source is backed by an AudioInput and runtime media wins, resolved source must remain:

```text
{
  source: "runtimeMedia",
  media: {
    mediaId,
    mediaType: "audio"
  }
}
```

No URL/path.

---

# 33. Template Asset Audio Source

If source resolves to declared template audio asset, use existing Task 1:

```text
ResolvedMediaSourceV1
```

template-asset branch.

Do not query registry/storage.

---

# 34. Missing Required Audio Input

Use Task 2's canonical binding/default/error semantics.

Do NOT invent a Task 8-specific missing-input rule.

If Task 2 returns structured runtime resolution error, propagate/reuse that result.

---

# 35. Invalid Explicit Runtime Audio Value

Do NOT silently fall back to template default if an explicit runtime value is invalid.

Task 2 already owns this rule.

Do not bypass it.

---

# 36. Resolved Audio Contract

Reuse Task 1 public contract:

```text
ResolvedAudioTrackV1 {
  audioTrackId
  source
  requestedPlaybackMs
  gain
  loop
}
```

Do not add fields such as:

```text
startMs
endMs
fadeInMs
fadeOutMs
volume
sourceOffsetMs
debug
```

to the public resolved audio object unless canonical Task 1 contract already includes them.

These are input/calculation details, not resolved renderer state.

---

# 37. Internal Audio State

Task 8 MAY internally calculate:

```text
effectiveEndMs
fadeInMultiplier
fadeOutMultiplier
fadeMultiplier
```

for testing/debugging within internal non-public structures.

Do not expose them as public Scene Graph fields.

---

# 38. Only Active Tracks in Output

The resolved audio array contains ONLY active tracks.

Inactive tracks are omitted.

Do not emit:

```text
active: false
```

objects.

---

# 39. Output Ordering

After filtering inactive tracks, preserve original:

```text
audioTracks[]
```

relative order.

Example:

```text
[A inactive, B active, C active]
```

output:

```text
[B, C]
```

not sorted.

---

# 40. Multiple Simultaneous Tracks

Multiple tracks may be active simultaneously.

Task 8 returns all active logical track states.

Do NOT:

- mix them
- normalize sum gain
- duck one
- enforce one-track limit

---

# 41. No Crossfade Semantics Beyond Per-Track Fades

If two tracks overlap, each track's gain is resolved independently.

Do not infer automatic crossfade relationships.

---

# 42. No Clipping of Aggregate Gain

Task 8 does not sum tracks.

Therefore no aggregate master gain/clipping calculation.

Each track has independent:

```text
gain ∈ [0,1]
```

---

# 43. No Scene Coupling

Audio timing is template-global.

Do NOT:

- pause audio at scene transitions
- restart audio on new scene
- convert audio start to scene-local time

unless canonical AudioTrack schema explicitly represents a scene-relative track, which preflight must verify.

Current canonical Phase 2 contract treats root audio as global.

---

# 44. Duration Variant Interaction

Task 3 duration selection changes:

```text
totalDurationMs
```

and therefore affects:

```text
effectiveEndMs
```

for tracks whose `endMs` is omitted.

It does NOT automatically scale:

- audio startMs
- explicit endMs
- sourceOffsetMs
- fadeInMs
- fadeOutMs

unless canonical docs explicitly say otherwise.

No normalization.

---

# 45. Explicit End Beyond Selected Total Duration

Preflight must verify Phase 1/Phase 2 canonical validity rules.

If valid TemplateV1 plus selected duration can produce an audio explicit `endMs` beyond selected total duration, follow the canonical rule exactly.

Do NOT invent a clamp.

If canonical docs guarantee this cannot happen after selected-duration validation, treat impossible state as invariant failure.

This must be resolved in preflight before coding if ambiguous.

---

# 46. Fade Longer Than Track Duration

Preflight must verify whether canonical schema permits:

```text
fadeInMs > track active duration
fadeOutMs > track active duration
fadeInMs + fadeOutMs > active duration
```

Do not invent rejection if schema permits them.

Canonical overlap formula:

```text
min(fadeInMultiplier, fadeOutMultiplier)
```

must handle permitted overlap deterministically.

---

# 47. No Fade Repair

Do NOT:

- shorten fades
- rescale fades
- force fadeIn+fadeOut <= duration
- change track end

unless canonical docs explicitly require such validation.

---

# 48. Finite Safety

For active tracks, require calculated:

```text
requestedPlaybackMs
fade multipliers
gain
```

to be finite.

Impossible non-finite internal result:

```text
engine_invariant_violation
```

Do not let generic clamp hide NaN/Infinity.

---

# 49. Playback Non-Negative

Canonical valid values should produce:

```text
requestedPlaybackMs >= 0
```

If impossible negative result reaches Task 8:

```text
engine_invariant_violation
```

Do not clamp to zero unless canonical docs explicitly require.

---

# 50. No Mutation

Do not mutate:

- TemplateV1
- audioTracks
- runtime context
- Task 2 resolved media references
- Task 3 compiled metadata
- Task 7 per-time result

Add regression tests.

---

# 51. Determinism

Same:

```text
audio tracks
resolved runtime inputs
totalDurationMs
timeMs
```

must always produce deep-equal active audio state.

No current-time/environment/randomness dependence.

---

# 52. Suggested Module Organization

Follow repository conventions.

Conceptually:

```text
packages/template-engine/src/
  audio/
    contracts.ts
    resolve-track.ts
    resolve-audio.ts
    index.ts
```

Do not force exact layout.

Keep source resolution reuse cleanly separated from gain/timing math where practical.

---

# 53. Internal API Boundary

Task 8 resolver should remain internal.

Task 9 later reuses it.

Do not unnecessarily export low-level audio helpers from package root.

Task 1 `ResolvedAudioTrackV1` remains public contract.

---

# 54. No Public Scene Graph Assembly

Do NOT create full:

```text
ResolvedSceneGraphV1
```

Task 9 owns root integration.

Task 8 returns only audio logical-state array/result.

---

# 55. No Public Compile / Resolve

Do not implement:

```text
compileTemplateV1()
resolveSceneGraphAtTime()
```

Task 9 owns integration.

---

# 56. No Renderer / Playback

No:

- HTMLAudioElement
- Web Audio API
- AudioContext
- media element
- FFmpeg
- decode
- mux
- mix
- file IO

Pure logical state only.

---

# 57. Exact-Start Test

Track:

```text
startMs = 1000
sourceOffsetMs = 250
fadeInMs = 0
volume = 1
```

At:

```text
timeMs = 1000
```

Expected:

```text
active
requestedPlaybackMs = 250
gain = 1
```

---

# 58. Before-Start Test

At:

```text
timeMs < startMs
```

track omitted.

---

# 59. Exact-End Test

At:

```text
timeMs == effectiveEndMs
```

track omitted.

---

# 60. Final-Endpoint Test

Track with no explicit end.

At:

```text
timeMs == totalDurationMs
```

track omitted.

This regression is REQUIRED.

---

# 61. Fractional Playback Test

Use fractional `timeMs`.

Verify requested playback remains fractional.

---

# 62. Loop Test

With:

```text
loop = true
```

and large requested playback:

verify NO modulo occurs.

Output keeps large requested position and loop flag true.

---

# 63. Fade-In Tests

Test:

- exact start
- midpoint
- fade-in completion
- after fade-in

Known expected multipliers/gain.

---

# 64. Fade-Out Tests

Test:

- before fade-out begins
- exact fade-out start
- midpoint
- just before end
- exact end omitted

---

# 65. Fade Overlap Regression

Construct a short active interval where fade-in and fade-out overlap.

At a representative time compute both multipliers.

Expected:

```text
fadeMultiplier = min(...)
```

Explicitly prove it is NOT the product.

This regression is REQUIRED.

---

# 66. Volume Tests

Test:

```text
volume = 0
volume = 0.5
volume = 1
```

Gain must equal:

```text
volume * fadeMultiplier
```

---

# 67. Zero-Gain Active Test

At exact fade-in start or volume 0:

track remains emitted if interval active.

---

# 68. Multiple Active Tracks Order Test

Use at least three tracks with different IDs/start times.

Filter inactive tracks.

Verify surviving output preserves original template array order.

---

# 69. Multiple Tracks No Mixing Test

Verify Task 8 returns independent gains and does not produce:

```text
masterGain
mixedGain
```

or normalize values.

---

# 70. Runtime Audio Source Test

Use Task 2 runtime AudioInput path.

Verify resolved source is runtime managed identity.

No URL/path.

---

# 71. Template Audio Asset Test

Use declared audio asset dependency.

Verify resolved template asset identity.

---

# 72. Wrong Media Type Invariant

Bypass canonical earlier validation if practical.

Attempt image/video source as audio.

Expected:

```text
engine_invariant_violation
```

No coercion.

---

# 73. Missing Runtime Binding Regression

Use canonical Task 2 error path for an actually required audio input with no usable value/default.

Task 8 must propagate/reuse Task 2 semantics, not create a different error code.

---

# 74. Invalid Runtime Value Regression

Explicit invalid runtime audio value must not silently fall back.

Task 2 rule remains intact.

---

# 75. Effective-End Test

No explicit end:

```text
effectiveEndMs = totalDurationMs
```

Explicit end:

```text
effectiveEndMs = endMs
```

No mutation.

---

# 76. Duration Variant Interaction Test

Use two compiled total durations if practical.

For a track without explicit end:

verify active interval end follows selected:

```text
totalDurationMs
```

without scaling track start/fade/sourceOffset.

---

# 77. Fade-Overlap-With-Duration Test

If canonical schema permits fades longer than/overlapping active duration, add explicit regression proving min-combination behavior.

If schema forbids it, test the canonical valid boundary instead and report that preflight confirmed the restriction.

---

# 78. Non-Finite Internal Arithmetic Test

Where practical bypass validation to produce non-finite internal audio timing/math.

Expected:

```text
engine_invariant_violation
```

No NaN/Infinity output.

---

# 79. Output Strictness Test

Resolved audio objects must contain exactly canonical Task 1 fields.

Reject/avoid extra public fields:

```text
effectiveEndMs
fadeMultiplier
volume
debug
```

---

# 80. JSON Compatibility

Resolved audio array must be plain JSON-compatible data.

Round-trip representative output.

No classes/Map/Set/Date/URL object.

---

# 81. No Mutation Test

Freeze/copy inputs.

Resolve audio.

Inputs unchanged.

---

# 82. Determinism Test

Resolve identical inputs repeatedly.

Deep-equal output.

---

# 83. Task 1 Regression

Scene Graph/audio contract tests remain green.

---

# 84. Task 2 Regression

Runtime/media/binding tests remain green.

Task 8 must reuse source resolution semantics.

---

# 85. Task 3 Regression

Static timeline/total-duration tests remain green.

---

# 86. Task 4 Regression

Animation/easing tests remain green.

Audio fades are LINEAR and do NOT use Task 4 easing.

Do not accidentally route audio fades through animation easing.

---

# 87. Task 5 Regression

Typewriter/visibility tests remain green.

---

# 88. Task 6 Regression

Group/matrix/flattening tests remain green.

---

# 89. Task 7 Regression

Per-time timeline/time validation tests remain green.

Do not duplicate/alter canonical global time ownership.

---

# 90. Template Schema Regression

All Phase 1 Template Schema tests remain green.

Do not modify Template Schema implementation unless preflight discovers a real canonical contradiction.

If so:

```text
STOP before coding.
```

---

# 91. Package Boundary

Do not add dependencies on:

```text
scene-renderer
React
Next
Fastify
database
storage
queue
worker
billing
FFmpeg
Web Audio
media probing libraries
```

Expected dependency changes:

```text
none
```

---

# 92. No IO

No filesystem/network/media probing/playback.

Pure deterministic logical audio state.

---

# 93. Quality Gates

Run:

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

# 94. CURRENT_STATE Update

After Task 8 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 2 — In Progress
Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete
Task 5 — Complete
Task 6 — Complete
Task 7 — Complete
Task 8 — Complete
Next: Task 9 — Integrated Engine API / Scene Graph Assembly
```

Use the exact canonical Task 9 title from current plan.

Record:

- global audio active interval
- requested playback position
- loop passthrough/no modulo
- linear fades
- fade overlap min()
- final gain
- source resolution reuse
- output order
- test/gate counts

Do not mark Phase 2 complete.

---

# 95. docs/index.md

No status change expected.

Do not modify unless a real index issue exists.

---

# 96. Canonical Documentation Drift

Do NOT modify:

```text
ARCHITECTURE.md
TEMPLATE_SCHEMA_V1.md
SCENE_ENGINE.md
PHASE_2_SCENE_ENGINE.md
```

to fit implementation convenience.

If preflight finds a genuine contradiction:

```text
STOP and report.
```

---

# 97. Completion Gate

Task 8 is complete only if:

```text
[ ] preflight passes
[ ] audio uses template-global time
[ ] Task 7 time ownership not duplicated
[ ] fractional time preserved
[ ] totalDurationMs reused from Task 3
[ ] effectiveEndMs = endMs ?? totalDurationMs
[ ] active interval is [start,end)
[ ] exact start active
[ ] exact end inactive
[ ] final template endpoint inactive for open-ended track
[ ] requestedPlaybackMs formula exact
[ ] no modulo
[ ] loop flag preserved
[ ] source duration not introduced
[ ] volume semantics preserved
[ ] fade-in linear formula exact
[ ] fade-out linear formula exact
[ ] fade overlap uses min(), not multiplication
[ ] final gain = volume * fadeMultiplier
[ ] zero-gain active track still emitted
[ ] Task 2 source resolution reused
[ ] runtime audio identity correct
[ ] template audio asset identity correct
[ ] media type audio enforced
[ ] only active tracks emitted
[ ] output preserves audioTracks[] relative order
[ ] multiple tracks not mixed/normalized
[ ] duration variant only affects implicit end through totalDuration
[ ] no audio timing repair/scaling
[ ] finite arithmetic enforced
[ ] output matches Task 1 ResolvedAudioTrackV1
[ ] no extra public audio fields
[ ] no mutation
[ ] deterministic output
[ ] no final Scene Graph assembly
[ ] no public compileTemplateV1
[ ] no public resolveSceneGraphAtTime
[ ] no renderer/playback/FFmpeg
[ ] no IO
[ ] no new dependencies
[ ] Task 1–7 regressions pass
[ ] Template Schema regressions pass
[ ] package tests pass
[ ] format passes
[ ] lint passes
[ ] typecheck passes
[ ] repository tests pass
[ ] build passes
[ ] CURRENT_STATE updated
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important changed files.

## Preflight

Confirm canonical audio contract preflight passed.

If it failed, stop there and report exact contradiction.

## Active Interval

Report:

- effectiveEnd formula
- half-open interval
- exact start
- exact end
- final template endpoint

## Playback Position

Report:

- sourceOffset formula
- fractional support
- loop passthrough
- no modulo

## Fade / Gain

Report exact:

- fade-in formula
- fade-out formula
- overlap min()
- final gain formula
- zero-gain active behavior

## Source Resolution

Report:

- Task 2 reuse
- runtime audio identity
- template asset identity
- media-type enforcement

## Output

Report:

- exact ResolvedAudioTrackV1 fields
- only active tracks
- preserved template track order
- multiple-track independent state

## Internal API

List internal audio primitives added.

Confirm no unnecessary package-root exports.

## Invariants

Report behavior for:

- wrong media type
- invalid static audio timing
- non-finite arithmetic
- impossible selected-duration/audio mismatch if relevant

## Tests

Report:

- Template Engine test file count
- Template Engine test count
- repository test count
- Template Schema test count
- prior Task 1–7 regressions

## Quality Gates

Report:

- format
- lint
- typecheck
- test
- build

## Dependencies

List dependency changes.

Expected:

```text
none
```

## Scope Check

Confirm these were NOT implemented:

- audio playback/decoding
- source-duration probing
- modulo looping
- audio mixing/normalization
- layer/scene resolution changes
- final Scene Graph assembly
- public `compileTemplateV1` behavior
- public `resolveSceneGraphAtTime` behavior
- renderer
- database/storage/queue integration

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List only real Task 8 limitations.

## Final Decision

Use exactly one:

**Phase 2 Task 8 complete. Task 9 may begin.**

or:

**Phase 2 Task 8 incomplete. Do not begin Task 9.**

Do not begin Task 9 automatically.
