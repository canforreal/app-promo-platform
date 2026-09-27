# Codex Task — Phase 3 Task 10 Visual Regression Oracle Documentation Fix
## Canonicalize Deterministic Canvas Command-Trace Goldens for Phase 3

Phase 3 Task 10 preflight correctly stopped before implementation.

No implementation code was changed.

Verified blocker:

```text
VR1 — Phase 3 visual-regression oracle is not canonical.
```

Current documentation leaves multiple incompatible choices:

```text
golden PNG
or
pixel hash
```

but the repository currently has:

```text
no browser pixel harness
no pinned browser runtime
no deterministic test-font asset protocol
no media/device pixel fixture protocol
no golden-baseline update contract
```

At the same time, Phase 3 explicitly excludes Headless Chromium orchestration and Task 10 expects no new dependency.

This documentation fix resolves the conflict by making the Phase 3 oracle:

```text
DETERMINISTIC CANVAS COMMAND-TRACE GOLDENS
```

Browser-pixel visual regression is explicitly deferred to the later browser/headless-render integration phase.

This task is DOCUMENTATION ONLY.

Do NOT implement Task 10 automatically.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_10_DETERMINISM_SECURITY_PERFORMANCE_VISUAL_REGRESSION_HARDENING.md`
7. current Scene Renderer fake Canvas/test context utilities
8. current Task 4 text-metrics test fixtures
9. current Task 6 prepared media/device fixtures
10. current Task 8 transition tests
11. current Task 9 integrated renderer fixtures

Do not load unrelated application code.

---

# 0. Mandatory Preflight

Before editing documentation, independently re-verify:

- architecture currently leaves visual oracle as PNG OR pixel hash,
- repository has no canonical browser/pixel harness,
- no browser version is pinned for Scene Renderer tests,
- no deterministic browser font/media fixture loading protocol exists,
- Phase 3 excludes Headless Chromium orchestration,
- Task 10 requires no new dependency unless already canonical.

If any premise is false:

```text
STOP.
Do not duplicate an existing canonical oracle.
Report the exact source.
```

---

# 1. Canonical Phase 3 Decision

Phase 3 V1 visual regression uses exactly ONE oracle:

```text
Deterministic Canvas Command-Trace Golden
```

No Phase 3 PNG oracle.

No Phase 3 pixel-hash oracle.

No browser screenshot comparison.

No perceptual image diff.

---

# 2. Why This Oracle

Document the architectural reason:

> Phase 3 validates the framework-independent Scene Renderer core without
> introducing a browser-runtime dependency. The renderer's deterministic
> Canvas command stream is the canonical Phase 3 visual contract oracle.
> Browser rasterization/pixel parity is a later integration concern.

This is not a downgrade of renderer semantics.

It separates:

```text
Phase 3:
renderer-command determinism

Later browser/headless integration:
browser rasterization determinism
```

---

# 3. Browser-Pixel Regression Deferred

Explicitly state:

```text
Golden PNG
pixel hash
browser screenshot diff
```

are NOT Phase 3 gates.

They are deferred until the project introduces its canonical pinned browser/headless rendering environment.

Do not name a future phase number unless current roadmap already names it.

Do not promise a specific tool such as Playwright/Puppeteer.

---

# 4. No Headless Chromium in Phase 3

Phase 3 Task 10 MUST NOT add:

```text
Chromium
Chrome
Playwright
Puppeteer
browser download scripts
browser version pinning
browser CI service
```

because these belong to a later browser integration layer.

---

# 5. No New Dependency

The command-trace oracle must use the current test/runtime stack.

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

No Canvas emulation library.

No image library.

---

# 6. Oracle Artifact

The canonical golden artifact is a deterministic UTF-8 JSON file.

Use extension:

```text
.json
```

not PNG.

Each golden stores normalized Canvas command records for ONE logical fixture.

---

# 7. Golden Location

Canonical location:

```text
packages/scene-renderer/test/goldens/
```

Use human-readable file names.

Examples:

```text
core-nodes.json
media-device.json
text-edge.json
effects.json
transition-fade.json
transition-slide.json
transition-wipe.json
transition-zoom.json
transition-blur.json
transition-push.json
```

Exact final set may combine related fixtures only if readability is preserved.

Do not create a single monolithic golden.

---

# 8. Fixture Source Location

Canonical fixture builders remain in Scene Renderer test scope, for example:

```text
packages/scene-renderer/test/fixtures/
```

or existing equivalent test-fixture directory if already present.

Do not export fixtures from package root.

---

# 9. Trace Source

The trace must come from the existing deterministic fake/recording Canvas 2D test context, extended only as necessary.

The recorder captures semantically relevant Canvas operations performed by renderer code.

No DOM/browser rasterization.

---

# 10. Canonical Trace Record Shape

Use one stable JSON record format per operation.

Conceptual form:

```json
{
  "op": "drawImage",
  "args": [...]
}
```

State-setting operations use equivalent explicit records.

The exact implementation type may follow existing test utilities.

The important rule:

```text
operation name
+
ordered canonical arguments
```

must be preserved.

---

# 11. Operations That Must Be Observable

Golden tracing must preserve operations relevant to rendered output, including where used:

```text
save
restore
setTransform / transform
clearRect
beginPath
rect
roundRect equivalent path operations
moveTo
lineTo
arc
ellipse
clip
fill
stroke
fillRect
drawImage
fillText
globalAlpha
globalCompositeOperation
filter
fillStyle
strokeStyle
lineWidth
lineCap
lineJoin
font
textAlign
textBaseline
direction
shadowColor
shadowBlur
shadowOffsetX
shadowOffsetY
```

Use actual Canvas API calls/current recorder conventions.

Do not invent commands renderer never performs.

---

# 12. DrawImage Resource Identity

Command traces MUST NOT serialize raw object identity, memory address, browser handle, blob URL or object stringification.

Prepared drawable test fixtures must expose deterministic TEST-ONLY labels such as:

```text
image:hero
video:frame-1
device:phone-frame
```

The recorder resolves fixture drawable identity to those stable labels.

This labeling exists only in test utilities.

Production contracts do not change.

---

# 13. Font Determinism

Phase 3 visual goldens MUST NOT depend on host-installed font rasterization.

Text layout uses the existing deterministic fake Canvas measurement behavior.

Prepared font fixtures use deterministic:

```text
cssFamily
ready
```

values already accepted by Task 2/Task 4 tests.

No binary `.ttf/.otf/.woff` asset is required for Phase 3 command goldens.

---

# 14. Text Metrics Oracle

The fake Canvas context must return deterministic metrics for canonical test strings.

Use existing Task 4 fake metrics behavior if available.

Do NOT change production text semantics merely to simplify goldens.

If a new fixture text is needed, extend test-only deterministic metric mapping.

---

# 15. Media Determinism

Image/video/device screen content in Phase 3 goldens uses prepared fake drawable handles with:

```text
stable intrinsic dimensions
stable test label
originClean = true
```

No binary image/video file is required.

No decoding.

No browser media stack.

---

# 16. Device Determinism

Prepared Device asset fixtures use deterministic:

```text
frame drawable test label
screen geometry ratios
intrinsic dimensions where applicable
```

No physical device PNG asset is required for Phase 3 oracle.

---

# 17. Numeric Serialization

Golden JSON numbers are serialized from the exact JavaScript numeric values emitted to the recording context.

Do NOT round semantically relevant values solely for snapshot stability.

No locale formatting.

No exponential-to-decimal rewriting unless standard JSON serialization naturally performs it.

---

# 18. Allowed Normalization

Phase 3 command-trace normalization is intentionally minimal.

Allowed normalization:

```text
test-only drawable object → stable fixture label
```

and, only if existing fake context produces them:

```text
undefined optional record fields omitted consistently
```

No other semantic normalization is allowed by default.

---

# 19. Forbidden Normalization

MUST NOT normalize away or round:

```text
coordinates
matrix components
alpha
blur values
filter strings
crop rectangles
clip rectangles
path order
draw order
font string
text content
lineWidth
shadow values
transition progress-derived values
effect sample coordinates
effect color/alpha
```

A changed semantic Canvas command must change the golden.

---

# 20. No Object-Key Instability

Golden serializer uses deterministic object shapes created by test recorder code.

Do not serialize arbitrary external objects.

If metadata objects are stored in a trace record, keys must be explicitly constructed in fixed order.

---

# 21. JSON Formatting

Golden files use:

```text
UTF-8
2-space indentation
final newline
```

No minified golden files.

This keeps reviews human-readable.

---

# 22. Golden Comparison

Tests compare:

```text
actual deterministic trace structure
```

against parsed checked-in golden JSON.

Preferred comparison:

```text
deep equality of parsed JSON
```

rather than raw text equality.

Raw textual formatting is not renderer semantics.

---

# 23. Golden Generation

Provide a TEST-ONLY explicit baseline generation script or repository-supported test utility.

It must NOT run automatically during normal test execution.

Normal tests:

```text
read baseline
compare
fail on mismatch
```

They MUST NOT rewrite baselines.

---

# 24. Canonical Update Command

Use one explicit repository command.

Preferred canonical command:

```text
pnpm --filter @app-promo/scene-renderer test:visual:update
```

ONLY if this can be added as a package script without a new dependency and matches repository conventions.

Normal visual gate:

```text
pnpm --filter @app-promo/scene-renderer test:visual
```

If repository package-script conventions require different names, use the closest equivalent but document exactly one read-only gate and exactly one explicit update command.

---

# 25. Baseline Update Safety

The update command must require deliberate invocation.

No environment-variable auto-accept such as:

```text
UPDATE_SNAPSHOTS=1
```

unless repository already has a canonical equivalent.

Prefer explicit script name.

---

# 26. Baseline Update Output

When update command writes baselines, it must report:

```text
created
updated
unchanged
```

golden file counts or equivalent clear summary.

It must not silently rewrite unrelated baselines.

---

# 27. Review Rule

Any golden change must be reviewed together with the renderer/test code change that caused it.

Documentation must state:

> A changed golden is evidence of changed Canvas behavior; do not accept baseline
> changes solely to make CI green.

---

# 28. No Production Baseline Writer

Golden generation/update code lives under test tooling only.

Production package code MUST NOT:

```text
read goldens
write goldens
know golden paths
```

---

# 29. Canonical Fixture Set

Phase 3 Task 10 must create a compact golden set protecting at least:

## Core nodes

```text
text
image
shape
card
```

## Media/device

```text
video
device
```

## Effects

```text
glow
grain
dotPattern
gridPattern
```

## Transitions

```text
fade
slide
wipe
zoom
blur
push
```

## Text edge behavior

At least:

```text
nonzero letterSpacing
wrapping
ellipsis
shrink or caret/typewriter
```

## Image cover

At least one centered source-crop case.

---

# 30. Fixture Granularity

Prefer several small, reviewable goldens.

Do NOT put all Scene Renderer behavior into one huge trace.

Suggested logical groups:

```text
core-nodes
media-device
text-edge
effects
transition-fade
transition-slide
transition-wipe
transition-zoom
transition-blur
transition-push
```

Exact file count may vary modestly if current tests make another readable grouping better.

---

# 31. Transition Golden Progress

Use the existing nontrivial canonical Task 8 representative progress where already present.

If Task 8 consistently uses:

```text
0.25
or
0.5
```

for its command assertions, reuse one of those existing values.

Do NOT create a new arbitrary progress solely for Task 10.

Record the chosen existing value in Task 10 report.

---

# 32. Grain Golden

Grain golden uses:

```text
fixed canonical seed
small node dimensions
```

so the trace is readable.

Do NOT use near-budget cell counts in a golden.

Complexity-limit tests remain separate unit tests.

---

# 33. Pattern Goldens

Dot/Grid goldens use small dimensions and spacing that make:

```text
origin
row-major ordering
boundary exclusion
single fill/stroke lifecycle
```

visible in the trace.

---

# 34. Image Cover Golden

Use deterministic intrinsic source dimensions and target dimensions that produce an observable centered source crop.

The trace must expose 9-argument `drawImage` crop coordinates.

---

# 35. Device Golden

Use prepared deterministic fake Device frame + screen drawable.

Trace must make observable:

```text
screen clip
screen draw
restore
frame draw
```

order.

---

# 36. Text Golden

Use fake deterministic metrics.

The trace must protect the exact Task 4 behavior without depending on real font rasterization.

---

# 37. Single-Scene / Transition Integration

At least one golden should originate through:

```text
renderSceneGraphToCanvasV1
```

rather than only lower-level helpers.

This protects Task 9 integration command behavior.

Other focused goldens may use lower-level internal test helpers when that makes semantic review clearer.

---

# 38. What Phase 3 Goldens Prove

Document precisely:

Phase 3 command goldens protect:

```text
Canvas operation selection
Canvas state values
operation ordering
geometry/math
resource draw identity
text command behavior under deterministic fake metrics
transition/effect command semantics
```

They do NOT prove:

```text
browser antialiasing parity
font rasterization parity
GPU/backend pixel equivalence
video decoder pixel parity
OS text rendering parity
```

---

# 39. Later Pixel Oracle

Document a future integration requirement without implementing it:

> When the production/headless browser renderer environment is introduced, add
> a separately canonicalized browser-pixel regression layer with pinned browser,
> real deterministic fonts/media, and browser-specific baseline policy.

Do not select browser/vendor/version now.

That decision belongs to the later integration phase.

---

# 40. Remove Current Ambiguity

Update active canonical docs to remove Phase 3 wording equivalent to:

```text
golden PNG or pixel-hash
```

as alternative Phase 3 choices.

Replace with:

```text
deterministic Canvas command-trace golden
```

for Phase 3.

---

# 41. SCENE_RENDERER.md

Update `Testing and Visual Regression Contract` to define:

- command-trace oracle,
- trace scope,
- drawable labeling,
- fake deterministic metrics,
- normalization,
- golden location,
- read-only gate,
- explicit update command,
- review policy,
- later pixel regression boundary.

---

# 42. PHASE_3_SCENE_RENDERER.md

Update Task 10 and Testing Strategy so acceptance requires:

```text
[ ] command-trace goldens
[ ] no PNG/pixel-hash Phase 3 gate
[ ] no browser dependency
[ ] deterministic fake text metrics
[ ] deterministic fake media/device drawables
[ ] explicit baseline update command
[ ] normal tests never rewrite goldens
```

---

# 43. Task 10 Instruction

Update:

```text
docs/tasks/phase-3/PHASE_3_TASK_10_DETERMINISM_SECURITY_PERFORMANCE_VISUAL_REGRESSION_HARDENING.md
```

to remove its preflight ambiguity.

It must now explicitly instruct:

```text
use deterministic Canvas command-trace goldens
```

and MUST NOT ask implementer to choose PNG/pixel hash/browser oracle.

---

# 44. Task 10 Visual Gate

Task 10 implementation must expose the exact visual test commands selected during documentation synchronization.

Preferred if compatible:

```text
pnpm --filter @app-promo/scene-renderer test:visual
pnpm --filter @app-promo/scene-renderer test:visual:update
```

Do NOT execute/update baselines as part of this documentation-only task.

---

# 45. Test Script Ownership

If package scripts do not yet exist, they are to be added during Task 10 IMPLEMENTATION, not this documentation fix.

This fix only documents the canonical names/behavior.

---

# 46. No Binary Assets

Phase 3 Task 10 must NOT add:

```text
font binaries
PNG fixture images
video fixture files
device frame binaries
```

solely for command-trace regression.

Deterministic fake handles/metrics are sufficient.

---

# 47. No Copyrighted Fixture Media

Because no binary media is needed, do not introduce third-party media assets.

---

# 48. CURRENT_STATE

Update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Task 10 preflight stopped correctly.
Phase 3 visual-regression oracle ambiguity fixed.
Canonical Phase 3 oracle: deterministic Canvas command-trace goldens.
Task 10 remains incomplete.
Next action: re-run Phase 3 Task 10.
```

Use repository style.

---

# 49. No Implementation Code Changes

This documentation fix MUST NOT modify:

```text
packages/scene-renderer/src/*
packages/scene-renderer/test/*
packages/*/package.json
pnpm-lock.yaml
```

No test code.

No golden files yet.

No dependencies.

---

# 50. Documentation Self-Audit

After edits, search active Phase 3 renderer docs/tasks for phrases equivalent to:

```text
golden PNG or pixel hash
PNG oracle
pixel hash oracle
choose visual oracle
browser version for Phase 3
real test font required for Phase 3 command goldens
```

No active Phase 3 ambiguity may remain.

Historical notes may remain only if clearly marked obsolete/history.

---

# 51. Canonical Oracle Table

Final docs must contain or clearly imply:

| Concern | Phase 3 canonical rule |
|---|---|
| visual oracle | deterministic Canvas command-trace golden |
| artifact | human-readable JSON |
| location | `packages/scene-renderer/test/goldens/` |
| production browser required | no |
| browser version pinned | not applicable in Phase 3 |
| real font binary required | no |
| real media binary required | no |
| drawable identity | stable test-only label |
| numeric normalization | none beyond normal JSON serialization |
| semantic value rounding | forbidden |
| normal gate | explicit read-only visual test command |
| baseline update | explicit separate command |
| auto-update during tests | forbidden |
| browser-pixel regression | deferred |

---

# Completion Gate

This documentation fix is complete only if:

```text
[ ] original visual-oracle ambiguity reproduced
[ ] Phase 3 single oracle chosen
[ ] oracle = deterministic Canvas command-trace golden
[ ] PNG/pixel-hash alternatives removed from active Phase 3 contract
[ ] browser requirement removed from Phase 3
[ ] no browser version required in Phase 3
[ ] no new browser dependency required
[ ] no real font binary required
[ ] fake deterministic text metrics exact
[ ] fake deterministic media/device fixture policy exact
[ ] artifact format = JSON
[ ] golden location exact
[ ] normalization policy exact
[ ] semantic rounding forbidden
[ ] drawable identity labeling exact
[ ] read-only visual gate documented
[ ] explicit update command documented
[ ] normal tests cannot rewrite baselines
[ ] review policy documented
[ ] future browser-pixel layer explicitly separated
[ ] SCENE_RENDERER.md synchronized
[ ] PHASE_3_SCENE_RENDERER.md synchronized
[ ] Task 10 instruction synchronized
[ ] CURRENT_STATE synchronized
[ ] no implementation/test/dependency/manifest/lockfile changes
[ ] Task 10 remains incomplete
[ ] Task 11 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## Blocker Verified

Describe why the old PNG/pixel-hash choice was not implementation-ready.

## Canonical Phase 3 Oracle

State exactly:

```text
Deterministic Canvas Command-Trace Golden
```

## Golden Artifact Contract

Report:

- JSON format,
- location,
- trace source,
- stable drawable labels,
- deterministic fake text metrics,
- deterministic fake media/device handles.

## Normalization

Report exactly what may and may not be normalized.

## Visual Test Commands

Report the canonical read-only gate and explicit update command.

## Baseline Review Policy

Confirm normal tests never rewrite baselines and golden changes require explicit review.

## Browser / Pixel Boundary

Confirm Phase 3 requires no browser pinning/Chromium/PNG/pixel hash and browser-pixel regression is deferred.

## Architecture Semantics

Confirm renderer visual semantics, Scene Graph 1.1 and public API were not changed.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles, golden files or binary assets were changed.
```

## Implementation Status

State exactly:

```text
Phase 3 Task 1 is complete.
Phase 3 Task 2 is complete.
Phase 3 Task 3 is complete.
Phase 3 Task 4 is complete.
Phase 3 Task 5 is complete.
Phase 3 Task 6 is complete.
Phase 3 Task 7 is complete.
Phase 3 Task 8 is complete.
Phase 3 Task 9 is complete.
Phase 3 Task 10 is not complete.
```

## Known Issues

List any remaining Task 10 visual-regression ambiguity.

## Final Decision

Use exactly one:

**Task 10 visual-regression oracle fixed. Re-run Phase 3 Task 10.**

or:

**Task 10 visual-regression oracle remains ambiguous. Do not re-run Task 10 yet.**

Do not begin Task 10 implementation automatically.
