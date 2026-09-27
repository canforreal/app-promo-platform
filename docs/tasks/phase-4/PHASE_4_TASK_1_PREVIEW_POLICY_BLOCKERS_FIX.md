# Codex Task — Phase 4 Task 1 Preview Policy Blockers Fix
## Playback, Visibility, Reduced Motion, Viewport Fit & Quality Semantics

Phase 4 Task 1 preflight correctly stopped before creating `LIVE_PREVIEW.md`.

No repository files were changed.

Verified implementation-blocking gaps:

```text
P1 — Playback interaction policy incomplete.
P2 — Hidden-tab policy undefined.
P3 — Reduced-motion host policy undefined.
P4 — Viewport fit policy undefined.
P5 — Auto/Low/Medium/High preview-quality semantics undefined.
```

This task resolves ONLY those five canonical decisions.

This is DOCUMENTATION ONLY.

Do NOT create `LIVE_PREVIEW.md` during this fix.

Do NOT implement Browser Live Preview code.

After this fix, Phase 4 Task 1 must be re-run.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `ARCHITECTURE.md`
4. `docs/product/PRODUCT_SPEC.md`
5. `docs/plans/CURRENT_STATE.md`
6. `docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md`
7. `docs/architecture/SCENE_ENGINE.md`
8. `docs/architecture/SCENE_RENDERER.md`
9. `docs/tasks/phase-4/PHASE_4_TASK_1_CANONICAL_BROWSER_PREVIEW_CONTRACT_DOCUMENTATION.md`
10. current security/provider docs relevant to browser preview

Do not load unrelated implementation code.

---

# 0. Mandatory Preflight

Before editing documentation, independently re-verify P1–P5.

Confirm current canonical sources still do NOT provide exact answers for:

- seek while playing,
- play from ended,
- replay,
- pause/in-flight render behavior,
- automatic looping,
- hidden-tab logical progression,
- reduced-motion host behavior,
- CSS viewport fit,
- exact Auto/Low/Medium/High behavior.

If any rule is already canonical:

```text
preserve it;
do not overwrite it with this amendment;
report any conflict.
```

If an existing rule directly conflicts with a decision below:

```text
STOP.
Do not silently choose.
Report exact source conflict.
```

---

# 1. Scope of This Amendment

Synchronize the following active Phase 4 documentation:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
docs/product/PRODUCT_SPEC.md
docs/tasks/phase-4/PHASE_4_TASK_1_CANONICAL_BROWSER_PREVIEW_CONTRACT_DOCUMENTATION.md
docs/plans/CURRENT_STATE.md
```

Modify `PRODUCT_SPEC.md` only in the existing Live Preview / reduced-motion / preview-quality area.

Do not reorganize unrelated product requirements.

Do NOT create:

```text
docs/architecture/LIVE_PREVIEW.md
```

yet.

That remains the original Task 1 deliverable after this blocker fix.

---

# P1 — PLAYBACK INTERACTION POLICY

# 2. Initial Preview State

Canonical initial behavior after a valid Template/runtime input is available:

```text
logicalTimeMs = 0
playback = paused
```

The controller requests/renders the initial frame at exact logical time:

```text
0
```

There is NO automatic playback merely because a template becomes ready.

---

# 3. Automatic Looping

Browser Live Preview V1 has:

```text
automatic timeline loop = OFF
```

Reaching timeline end does NOT automatically restart playback.

Do not introduce a loop toggle in Phase 4.

---

# 4. `play()` From Paused Middle State

If current logical time satisfies:

```text
0 <= logicalTimeMs < totalDurationMs
```

then `play()`:

```text
keeps current logical time
establishes a new browser-time playback anchor
starts RAF scheduling
enters playing state
```

No reset to zero.

---

# 5. `play()` From Initial State

At:

```text
logicalTimeMs = 0
```

`play()` starts forward playback from zero.

The already-visible initial frame does not need to be semantically changed before playback begins.

---

# 6. `play()` From Ended State

If:

```text
logicalTimeMs == totalDurationMs
```

and the controller is in the ended state, `play()` behaves as restart-and-play:

```text
set logicalTimeMs = 0
invalidate preview generation
request the time-0 frame
establish playback anchor at logical 0
enter playing state
continue forward playback
```

Thus:

```text
play() from ended == replay()
```

at the semantic level.

---

# 7. `replay()`

Canonical `replay()`:

```text
1. cancel/supersede existing preview work using normal generation rules
2. set logicalTimeMs = 0
3. request the exact time-0 preview frame
4. enter playing state
5. continue forward playback from logical 0
```

Replay is an explicit user action and automatically starts playback.

There is no separate "rewind but remain paused" meaning for `replay()`.

A caller wanting paused time zero uses:

```text
seek(0)
```

while paused.

---

# 8. `seek(timeMs)` Valid Range

Use the existing Engine canonical domain:

```text
0 <= timeMs <= totalDurationMs
```

Preview controller accepts only finite values in this domain.

Out-of-range or non-finite programmatic seek input is rejected as a preview-controller input/diagnostic error.

Do NOT silently wrap.

Do NOT modulo.

Do NOT invent epsilon behavior.

UI controls are expected to constrain user-originated values before calling the controller.

---

# 9. Seek While Paused

When paused:

```text
seek(t)
→ logicalTimeMs = t
→ increment generation
→ supersede/abort stale work
→ resolve/render exact t
→ remain paused
```

If:

```text
t == totalDurationMs
```

the observable playback state becomes:

```text
ended
```

after the exact endpoint frame is the current intended frame.

A subsequent seek away from the endpoint returns to:

```text
paused
```

not playing.

---

# 10. Seek While Playing

When playing:

```text
seek(t)
→ logicalTimeMs = t
→ increment generation
→ supersede/abort stale work
→ resolve/render exact t
```

If:

```text
t < totalDurationMs
```

playback CONTINUES.

A fresh playback anchor is established from:

```text
logical = t
browser timestamp = next/current canonical scheduler anchor point
```

No forced pause.

If:

```text
t == totalDurationMs
```

the controller renders/intends the exact endpoint and transitions to:

```text
ended
```

with no automatic loop.

---

# 11. Pause Logical Time Capture

When `pause()` is invoked while playing:

```text
1. compute/capture the current canonical logical time from the playback anchor
2. clamp only according to the already-canonical timeline endpoint rule
3. cancel future RAF scheduling
4. increment generation
5. abort/supersede any in-flight playback render
6. request/coalesce one exact render for the captured paused logical time
7. enter paused state immediately at the controller level
```

The final paused frame may settle asynchronously.

Superseded cancellation is normal control flow.

---

# 12. Pause While Already Paused

`pause()` while already paused is idempotent.

It does not:

```text
reset time
start a new playback session
create an unbounded render intent
```

If the latest intended paused frame is already current and no relevant invalidation exists, no extra render is required.

---

# 13. Pause From Ended

`pause()` in ended state leaves:

```text
logicalTimeMs = totalDurationMs
state = ended
```

It does not convert ended back to ordinary paused.

---

# 14. Timeline End Detection

During playback, scheduler-generated candidate logical time is bounded by the exact Engine endpoint:

```text
totalDurationMs
```

When candidate time first reaches or exceeds the endpoint:

```text
1. logicalTimeMs becomes exactly totalDurationMs
2. enqueue/coalesce the exact endpoint render intent
3. stop future RAF scheduling
4. no loop occurs
5. playback intent becomes ended
```

Do not resolve a logical time greater than the Engine maximum.

---

# 15. Ended Observable State

The controller has an explicit:

```text
ended
```

playback state.

At ended:

```text
logicalTimeMs = totalDurationMs
RAF scheduling = stopped
automatic loop = off
```

`play()` or `replay()` restarts from zero.

`seek(t < totalDurationMs)` produces paused state unless the caller was actively playing before an explicit playing-state seek, as specified above.

---

# 16. Endpoint Render Failure

If the exact final endpoint render fails:

- automatic scheduling remains stopped,
- logical intent remains at the endpoint,
- preview diagnostic reflects the failure,
- controller does not auto-loop.

The visible Canvas follows existing last-good-frame / backing-size rules.

Task 1 `LIVE_PREVIEW.md` must describe this without changing Engine/Renderer errors.

---

# P2 — HIDDEN TAB POLICY

# 17. Canonical Visibility Policy

Browser Live Preview V1 uses:

```text
hidden tab = logical playback SUSPENDED
```

Logical playback progression does NOT continue while:

```text
document.visibilityState === "hidden"
```

There is no wall-clock jump on return.

---

# 18. Entering Hidden State While Playing

When document becomes hidden during playback:

```text
1. capture current logical time from playback anchor
2. stop/cancel RAF scheduling
3. mark playback as visibility-suspended
4. increment generation
5. abort/supersede in-flight playback frame work where possible
6. retain captured logical time
```

No background logical-time accumulation.

---

# 19. Visibility-Suspended State

Visibility suspension is an INTERNAL controller condition.

It is not a new Scene Graph state.

It must remember whether playback was actively playing before suspension.

No new public Scene Renderer state is introduced.

---

# 20. Returning Visible

When document becomes visible again:

If playback was visibility-suspended AND the user did not explicitly pause/end/dispose in the meantime:

```text
1. keep the same logical time
2. request/coalesce a frame for that retained logical time if needed
3. establish a fresh browser-time playback anchor
4. resume RAF playback
```

There is no elapsed hidden-time catch-up.

---

# 21. User Pause While Hidden

If the user/application invokes `pause()` while visibility-suspended:

```text
visibility auto-resume is cancelled
state becomes paused
```

When visible again, playback remains paused.

---

# 22. Seek While Hidden

An explicit seek while hidden:

```text
updates logicalTimeMs
updates latest intended generation
does not start RAF
```

Resource/render work MAY be deferred/coalesced until visible.

The newest seek intent must be the one rendered when preview becomes active again.

No hidden FIFO render queue.

---

# 23. Template / Runtime Changes While Hidden

Template/runtime invalidations while hidden:

```text
update latest compile/render intent
do not accumulate frame work
```

Implementation may defer expensive preview rendering until visible, provided:

- latest intent is retained,
- compile/resource state remains safe,
- no stale generation can later become current.

Task 1 must make the exact controller policy implementation-ready.

---

# 24. Ended / Paused Visibility

If already:

```text
paused
ended
disposed
```

visibility transitions do not start playback.

---

# P3 — REDUCED MOTION POLICY

# 25. Source

Use:

```text
prefers-reduced-motion: reduce
```

through capability/media-query detection.

Do not modify TemplateV1 or Scene Graph based on this preference.

---

# 26. Core Rule

Reduced-motion mode changes PREVIEW HOST AUTO-PLAY behavior only.

It does NOT rewrite:

```text
animations
easing
transitions
typewriter
video requested time
Scene Graph
Template Engine results
Scene Renderer results
```

---

# 27. Initial Reduced-Motion Behavior

When reduced motion is active at preview/controller initialization:

```text
initial time = 0
initial frame = rendered
automatic playback = off
state = paused
```

This is consistent with the normal Phase 4 initial state; reduced motion forbids any future feature from auto-starting playback without explicit user action.

---

# 28. Explicit User Playback Remains Allowed

The user may explicitly invoke:

```text
play()
replay()
seek(...)
```

under reduced motion.

If the user explicitly starts playback:

```text
full canonical animation semantics are shown
```

The host does not replace them with static/alternate animations.

---

# 29. Preference Becomes Reduce During Playback

If media-query preference changes to:

```text
reduce
```

while playing:

```text
invoke canonical pause behavior at the current logical time
```

The user must explicitly press/play again to resume animation.

Do not auto-resume merely because playback was active before the preference change.

---

# 30. Preference Returns to No-Preference

If preference changes from reduce to no-preference:

```text
do not auto-play
```

Current logical time and paused/ended state are retained.

An explicit user action is required to start playback.

---

# 31. Reduced Motion + Visibility

If the user explicitly started playback while reduced motion is active, normal hidden-tab suspension/resume applies.

That visibility resume is treated as continuation of the same explicit playback session, not new autoplay.

If the preference itself changes to reduce while hidden, auto-resume must be cancelled and preview remains paused when visible.

---

# 32. Reduced Motion + Replay

`replay()` is explicit user intent and therefore:

```text
rewinds to 0
renders the start frame
starts playback
```

even while reduced motion is enabled.

No semantic animation reduction is performed.

---

# 33. No Reduced-Motion Scene Recompile

A reduced-motion preference change MUST NOT trigger Template Engine recompilation solely because of that preference.

It changes preview scheduling state only.

---

# P4 — VIEWPORT FIT POLICY

# 34. Canonical Fit

Browser Live Preview V1 uses CSS:

```text
contain
```

semantics.

The entire logical Canvas must remain visible.

No preview crop.

No aspect distortion.

---

# 35. Centering

The contained Canvas is centered in the available preview viewport on both axes.

Unused area becomes letterbox/pillarbox space owned by the preview presentation container.

The preview controller does not paint fake Scene content into those margins.

---

# 36. CSS Scale Formula

For positive viewport dimensions:

```text
scale =
min(
  viewportCssWidth / logicalCanvasWidth,
  viewportCssHeight / logicalCanvasHeight
)
```

Displayed CSS size:

```text
displayCssWidth  = logicalCanvasWidth  * scale
displayCssHeight = logicalCanvasHeight * scale
```

The scale may be below or above `1`.

This affects CSS presentation only.

---

# 37. Zero-Sized Viewport

If available CSS viewport width or height is zero/non-positive:

```text
displayed preview size = 0 for layout purposes
```

Do NOT change Canvas logical/backing dimensions.

Do NOT render a scaled Scene Graph.

When the viewport becomes positive again, recompute CSS contain sizing.

---

# 38. Backing Dimensions

Canvas backing dimensions remain EXACTLY:

```text
ResolvedSceneGraphV1.canvas.width
ResolvedSceneGraphV1.canvas.height
```

No DPR multiplication.

No quality-mode scaling.

No CSS scale written back into Engine/Renderer geometry.

---

# 39. DPR

`devicePixelRatio` is NOT used to alter Scene Renderer target dimensions.

It may be relevant to browser raster appearance, but not to Phase 4 logical/backing geometry.

---

# 40. Logical Canvas Dimension Change

When a newly resolved graph requires backing dimensions different from the current display Canvas:

```text
1. ensure the new generation is still current
2. update host-owned Canvas width/height to exact new logical dimensions
3. accept that browser Canvas resize clears the old backing store
4. invoke Scene Renderer for the new graph
```

Canvas resize is a host-owned mutation required to satisfy the frozen Phase 3 target contract.

---

# 41. Last-Good-Frame Exception on Resize

Because changing Canvas backing dimensions clears it:

> Last-good-frame preservation is NOT guaranteed across a logical Canvas
> dimension change.

If the subsequent new-dimension render fails before renderer commit:

```text
the display Canvas may remain clear at the new dimensions
```

and the preview diagnostic reports the failure.

This exception must be explicit.

For renders where dimensions do NOT change, existing Phase 3 pre-commit target-preservation semantics remain authoritative.

---

# 42. CSS Container Resize

A pure CSS viewport/container resize:

```text
does NOT recompile
does NOT resolve a new Scene Graph
does NOT rerender solely for geometry
```

It recalculates CSS contain sizing only, unless another canonical invalidation is pending.

---

# 43. No Cover / Cropping

Do NOT use:

```text
cover
object-fit: cover
overflow crop as semantic preview fit
```

for the main preview Canvas.

Individual Image/Video nodes retain their Scene Renderer fit rules; this section concerns the outer preview viewport only.

---

# P5 — PREVIEW QUALITY MODES

# 44. Canonical Modes

Phase 4 V1 supports exactly:

```text
Auto
Low
Medium
High
```

No additional preview-quality mode.

---

# 45. Quality Ownership

Preview quality affects ONLY continuous PLAYBACK scheduling cadence in Phase 4 V1.

It does NOT alter:

```text
Scene Graph
Canvas backing dimensions
CSS fit
text layout
effect parameters
node/layer count
transition math
Engine resolution
image geometry
video playback time
font choice
resource identity
resource decode semantics
```

---

# 46. Static / Explicit Invalidations Bypass Cadence Limit

The following are rendered as soon as single-flight/coalescing permits and are NOT delayed merely to respect playback cadence:

```text
initial frame
template/runtime invalidation
explicit seek
pause final-frame intent
replay/start-frame intent
visibility-resume retained-time frame
logical Canvas dimension change
resource replacement invalidation
```

Quality cadence applies to continuous RAF-driven playback sampling only.

---

# 47. Low

Canonical `Low`:

```text
maximum playback render-intent cadence = 15 Hz
```

A new RAF-driven render intent is eligible only when at least:

```text
1000 / 15 ms
```

of RAF timestamp time has elapsed since the last accepted playback sample.

Single-flight/latest-intent rules still apply.

No frame backlog.

---

# 48. Medium

Canonical `Medium`:

```text
maximum playback render-intent cadence = 30 Hz
```

Eligibility interval:

```text
1000 / 30 ms
```

using RAF timestamps.

No frame backlog.

---

# 49. High

Canonical `High`:

```text
every eligible requestAnimationFrame callback may propose the newest playback
logical-time intent
```

There is no separate 60-Hz cap.

Actual render calls remain bounded by:

```text
one active render
+
at most one newest pending intent
```

Therefore High does not create an unbounded queue on high-refresh-rate displays.

---

# 50. No Quality-Specific Resource Downsampling

Phase 4 V1 quality modes do NOT request lower-resolution:

```text
images
video frames
Device frames
fonts
```

Resource preparation semantics remain the same across Low/Medium/High.

No preview derivative-generation system is introduced.

---

# 51. Auto — Capability Input

Canonical `Auto` uses only:

```text
navigator.hardwareConcurrency
```

as a coarse capability hint.

No wall-clock benchmark.

No previous render-duration heuristic.

No browser-name sniffing.

---

# 52. Auto — Exact Mapping

At controller creation, or when the user explicitly switches quality mode to `Auto`, resolve Auto as follows:

```text
hardwareConcurrency is finite integer <= 4
→ Low

hardwareConcurrency is finite integer 5..7
→ Medium

hardwareConcurrency is finite integer >= 8
→ High

missing / zero / invalid / inaccessible
→ Medium
```

Use the resolved mode for scheduling.

Do not continuously poll `hardwareConcurrency`.

---

# 53. Auto Stability

Once resolved, Auto remains at its resolved scheduling tier for that selection/session until:

```text
the user selects another mode
or
explicitly selects Auto again
```

No adaptive wall-clock promotion/demotion.

---

# 54. Quality Change While Playing

Changing quality mode while playing:

```text
does NOT recompile
does NOT alter current logical time
does NOT alter Scene Graph
```

It updates the playback sampling policy for subsequent RAF callbacks.

No immediate forced rerender is required solely because the quality label changed.

---

# 55. Quality Change While Paused

Changing quality while paused changes future playback cadence only.

No rerender required solely for the quality-mode change.

---

# 56. Quality + Reduced Motion

Quality tier and reduced-motion preference are separate concerns.

Reduced motion may pause/prevent autoplay as defined above.

If the user explicitly plays:

```text
the selected/resolved quality cadence applies normally
```

---

# 57. Quality + Hidden Tab

No playback samples are produced while visibility-suspended.

Quality cadence resumes with a fresh sampling anchor after visibility resume.

No hidden-time backlog.

---

# 58. Cadence Is Not Semantic FPS

Document explicitly:

> Preview quality cadence is a host-side sampling limit, not Scene Engine FPS
> and not export FPS.

It MUST NOT affect:

```text
logical time formulas
animation interpolation
requestedPlaybackMs
export 30/60 fps settings
```

---

# 59. No Correctness Wall-Clock SLA

The cadence limits are structural scheduling policies.

Do not assert:

```text
render must finish in 16.7ms
render must sustain 60fps
```

as correctness gates.

If renderer throughput is lower than sampling cadence, latest-intent coalescing skips intermediate preview frames.

---

# CROSS-POLICY INTERACTIONS

# 60. Precedence Order

For playback scheduling decisions, canonical precedence is:

```text
disposed
→ ended / explicit paused
→ reduced-motion forced pause after preference transition
→ visibility suspension
→ playing
→ quality cadence eligibility
→ single-flight/latest-intent coalescing
```

This is conceptual precedence, not an instruction to create one giant conditional.

---

# 61. Single-Flight Remains Authoritative

None of P1–P5 may weaken:

```text
max active render = 1
max pending intent = 1 newest
```

---

# 62. Frozen Engine / Renderer Semantics

P1–P5 are Browser Live Preview host/controller decisions.

They MUST NOT change:

```text
TemplateV1
TemplateRuntimeContextV1
Compiled Template Engine state
ResolvedSceneGraphV1
Scene Graph 1.1
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

---

# 63. React Boundary

These policies belong in framework-independent controller/host modules.

React may:

```text
invoke play/pause/seek/replay
select quality
show state
provide viewport container
```

React does not own the canonical scheduler/resource lifecycle implementation.

---

# DOCUMENT SYNCHRONIZATION

# 64. Update Phase 4 Plan

Update:

```text
docs/plans/PHASE_4_BROWSER_LIVE_PREVIEW.md
```

so Task 1 planning assumptions explicitly include P1–P5.

Do NOT mark Task 1 complete.

Record that the preflight blocker was resolved and Task 1 must be re-run.

---

# 65. Update PRODUCT_SPEC

In the existing Live Preview / preview quality / accessibility section, add concise canonical user-visible behavior:

```text
no autoplay
no automatic loop
seek while playing continues playback
play/replay from ended restarts
hidden tab pauses logical progression
reduced motion prevents automatic playback and pauses on preference change
viewport uses centered contain fit
Auto/Low/Medium/High cadence semantics
```

Do not copy internal generation/resource implementation details into PRODUCT_SPEC.

Keep implementation detail in Phase 4 plan / future LIVE_PREVIEW.md.

---

# 66. Update Task 1 Instruction

Update:

```text
docs/tasks/phase-4/PHASE_4_TASK_1_CANONICAL_BROWSER_PREVIEW_CONTRACT_DOCUMENTATION.md
```

so P1–P5 are explicit canonical inputs.

Remove wording that tells Task 1 to stop because those specific decisions are absent.

Task 1 must still stop for NEW contradictions or missing decisions.

---

# 67. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 4 Task 1 preflight stopped correctly.
Playback/visibility/reduced-motion/viewport/quality blockers fixed.
Task 1 remains incomplete.
Next action: re-run Phase 4 Task 1.
```

Use repository style.

---

# 68. docs/index

Do NOT mark `LIVE_PREVIEW.md` AVAILABLE.

It does not exist yet.

Keep its current required/pending status.

Only update index if needed to keep task/plan references accurate.

---

# 69. No LIVE_PREVIEW Yet

This amendment MUST NOT create:

```text
docs/architecture/LIVE_PREVIEW.md
```

The original Task 1 will create it after preflight passes.

---

# 70. No Implementation Code

Do NOT modify:

```text
apps/*
packages/*/src/*
packages/*/test/*
workers/*
services/*
migrations/*
package.json
pnpm-lock.yaml
```

Expected:

```text
documentation only
```

---

# 71. No Dependencies

Expected:

```text
new dependencies: none
```

---

# 72. Documentation Self-Audit

After edits, independently verify there is exactly one answer for:

```text
autoplay
automatic looping
play from ended
replay
seek while playing
pause active work
end state
hidden logical progression
visibility resume
reduced-motion initial behavior
reduced-motion change while playing
reduced-motion explicit play
viewport contain/cover
letterbox/crop
DPR
backing resize last-good exception
Low cadence
Medium cadence
High cadence
Auto capability source
Auto thresholds/fallback
quality resource/downsample behavior
quality interaction with hidden/reduced motion
```

No implementation-significant ambiguity may remain.

---

# 73. Documentation Gates

Run at minimum:

```text
format check
lint if docs are included
secret scan
docs/index reference consistency
```

Report actual results.

No implementation test is required merely because this is docs-only, unless repository standard always runs it.

---

# Completion Gate

This blocker fix is complete only if:

```text
[ ] P1 independently re-verified
[ ] initial preview is paused at time 0
[ ] autoplay off
[ ] automatic loop off
[ ] play paused-middle exact
[ ] play-from-ended exact
[ ] replay exact
[ ] seek-paused exact
[ ] seek-playing continues exact
[ ] pause captures time/aborts stale render exact
[ ] end state exact
[ ] endpoint exact
[ ] P2 independently re-verified
[ ] hidden logical progression suspended
[ ] no hidden wall-clock catch-up
[ ] visibility resume exact
[ ] hidden pause exact
[ ] hidden seek/invalidation bounded
[ ] P3 independently re-verified
[ ] reduced motion does not alter Scene semantics
[ ] explicit user playback allowed
[ ] preference-change-during-play pauses
[ ] no auto-resume when preference returns
[ ] visibility interaction exact
[ ] P4 independently re-verified
[ ] viewport fit = contain
[ ] centered
[ ] no outer preview crop
[ ] CSS scale formula exact
[ ] backing dimensions unchanged
[ ] DPR excluded from backing size
[ ] Canvas-dimension change behavior exact
[ ] last-good resize exception exact
[ ] pure CSS resize no re-render exact
[ ] P5 independently re-verified
[ ] modes exactly Auto/Low/Medium/High
[ ] quality only affects continuous playback cadence
[ ] explicit/static invalidations bypass cadence
[ ] Low = max 15 Hz
[ ] Medium = max 30 Hz
[ ] High = every eligible RAF
[ ] Auto uses hardwareConcurrency only
[ ] Auto <=4 Low
[ ] Auto 5..7 Medium
[ ] Auto >=8 High
[ ] Auto invalid/missing = Medium
[ ] no adaptive wall-clock quality
[ ] no resource downsampling
[ ] no Scene Graph/backing-size quality mutation
[ ] quality/reduced-motion interaction exact
[ ] quality/visibility interaction exact
[ ] Phase 4 plan synchronized
[ ] PRODUCT_SPEC synchronized
[ ] Task 1 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] LIVE_PREVIEW.md still absent
[ ] no production/test/dependency/manifest/lockfile changes
[ ] Task 1 remains incomplete
[ ] Task 2 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Preflight

Confirm P1–P5 were independently re-verified.

## Playback Policy

Report exact:

- initial state,
- autoplay,
- looping,
- play from paused,
- play from ended,
- replay,
- seek paused,
- seek playing,
- pause,
- endpoint/end state.

## Hidden-Tab Policy

Report exact suspension/resume semantics.

## Reduced-Motion Policy

Report exact initial, explicit-play and preference-change behavior.

## Viewport Policy

Report:

- contain,
- centering,
- CSS formula,
- backing/DPR rule,
- dimension-change behavior,
- last-good-frame exception.

## Quality Modes

Report exact:

```text
Low
Medium
High
Auto
```

cadence and Auto mapping.

## Cross-Policy Behavior

Report interactions among:

- single-flight,
- hidden tab,
- reduced motion,
- quality,
- ended/paused/disposed.

## Frozen Contracts

Confirm Scene Graph 1.1 and Phase 3 Engine/Renderer contracts were unchanged.

## Code / Dependencies

State exactly:

```text
No production code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Documentation Status

Report:

- Phase 4 plan update,
- PRODUCT_SPEC update,
- Task 1 instruction update,
- CURRENT_STATE update,
- LIVE_PREVIEW.md still not created.

## Gates

Report documentation format/lint/secret/reference results.

## Known Issues

List any remaining implementation-blocking Phase 4 Task 1 policy ambiguity.

## Final Decision

Use exactly one:

**Phase 4 Task 1 policy blockers fixed. Re-run Phase 4 Task 1.**

or:

**Phase 4 Task 1 policy blockers remain unresolved. Do not re-run Task 1 yet.**

Do not begin Task 1 implementation automatically.
