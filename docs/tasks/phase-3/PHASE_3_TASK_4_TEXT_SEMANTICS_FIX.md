# Codex Task — Phase 3 Task 4 Text Semantics Documentation Fix
## Glyph Drawing, Canvas Text State, Height Ellipsis & Shrink Quantization

Phase 3 Task 4 preflight correctly stopped before implementation.

No code was changed.

The verified documentation blockers are:

```text
T1 — Glyph drawing / letter-spacing algorithm is incomplete.
T2 — Canvas textAlign / direction / maxWidth state is incomplete.
T3 — Ellipsis behavior for height overflow is incomplete.
T4 — Shrink 1/64 quantization candidate set is incomplete.
```

This task is DOCUMENTATION ONLY.

Do NOT implement Task 4 code.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `docs/architecture/SCENE_RENDERER.md`
5. `docs/plans/PHASE_3_SCENE_RENDERER.md`
6. `docs/tasks/phase-3/PHASE_3_TASK_4_TEXT_LAYOUT_TEXT_RENDERING.md`
7. current `ResolvedTextNodeV1`
8. current `PreparedFontV1`

Do not load unrelated rendering or application code.

---

# 0. Mandatory Preflight

Before editing documentation, independently verify all four blockers against CURRENT canonical docs.

If any blocker is already resolved canonically:

```text
do not duplicate or replace the existing rule;
report the exact canonical source and fix only the still-open blockers.
```

If a proposed rule below conflicts with an existing stronger canonical rule:

```text
STOP.
Do not silently overwrite architecture.
Report the conflict.
```

---

# 1. Goal

Make Task 4 implementation-selective ambiguity equal to zero.

After this task, two conforming implementations must not be able to choose different behavior for:

- glyph draw calls,
- manual letter spacing,
- Canvas text direction/alignment state,
- `fillText` maxWidth,
- height-constrained ellipsis,
- zero-visible-line ellipsis,
- shrink candidate generation.

---

# T1 — GLYPH DRAWING / LETTER SPACING

# 2. Two Canonical Draw Modes

Phase 3 V1 uses exactly two deterministic line-drawing modes:

## Mode A — `letterSpacing === 0`

Draw the complete visual line with exactly ONE:

```text
ctx.fillText(lineText, lineX, baselineY)
```

call.

Purpose:

- preserve browser Canvas shaping/kerning for the complete line,
- avoid unnecessary grapheme-by-grapheme shaping changes.

## Mode B — `letterSpacing !== 0`

Draw the line grapheme-by-grapheme using the canonical grapheme segmentation already defined by the text layout algorithm.

No other drawing mode is allowed.

---

# 3. Nonzero Letter-Spacing Draw Algorithm

For a visual line with graphemes:

```text
g[0], g[1], ..., g[n-1]
```

and starting X:

```text
cursorX = lineX
```

draw exactly:

```text
for i = 0 .. n-1:
    ctx.fillText(g[i], cursorX, baselineY)

    glyphWidth = ctx.measureText(g[i]).width

    if i < n - 1:
        cursorX += glyphWidth + letterSpacing
    else:
        cursorX += glyphWidth
```

There is NO trailing `letterSpacing` after the final grapheme.

---

# 4. Nonzero Letter-Spacing Measurement

For the same grapheme sequence:

```text
lineWidth =
sum(measureText(g[i]).width)
+
max(0, n - 1) * letterSpacing
```

The measurement algorithm and draw-advance algorithm MUST be the same semantic model.

Do not measure whole-line width and then draw per grapheme when letter spacing is nonzero.

---

# 5. Zero Letter-Spacing Measurement

When:

```text
letterSpacing === 0
```

measure the complete visual line using exactly:

```text
ctx.measureText(lineText).width
```

This matches the single `fillText(lineText, ...)` draw mode and preserves line shaping/kerning consistency.

---

# 6. Wrapping Measurement Uses the Same Mode

The wrapping/fit algorithm MUST use the same measurement rule that the final draw uses:

```text
letterSpacing === 0
→ whole-string measureText

letterSpacing !== 0
→ grapheme-width sum + inter-grapheme spacing
```

No third measurement model.

---

# 7. Ellipsis Measurement Uses the Same Mode

Ellipsis candidate width MUST be measured with the same effective letter-spacing rule.

For example, when nonzero spacing is active, the appended U+2026 ellipsis is simply the final grapheme in the candidate displayed line and therefore participates in spacing exactly like any other final grapheme:

- spacing exists between the preceding grapheme and ellipsis,
- no spacing exists after ellipsis.

Do not special-case a second spacing algorithm.

---

# 8. Caret X Uses the Same Advance Model

Caret X position at the end of the final displayed line MUST be the exact final `cursorX`/measured width produced by the same line measurement model.

No independent caret width estimate.

---

# 9. Empty Line Drawing

For:

```text
lineText === ""
```

Task 4 issues NO `fillText` call for text glyphs.

The empty visual line still contributes line geometry.

Caret may still render if `cursorVisible === true`.

---

# 10. Negative Letter Spacing

If current Scene Graph permits negative `letterSpacing`, the same formulas above apply exactly.

Do not clamp to zero.

If current Scene Graph forbids negative values, preserve that existing constraint.

Preflight actual schema decides.

---

# 11. Cross-Grapheme Shaping Limitation

Document explicitly:

> Phase 3 V1 preserves whole-line shaping when `letterSpacing === 0`.
> When nonzero manual letter spacing is requested, graphemes are drawn
> independently by design. Cross-grapheme shaping/kerning is therefore not
> preserved across the manually separated grapheme boundaries.

This is a V1 rendering semantic, not an implementation accident.

Do NOT introduce DOM/SVG shaping as a workaround.

---

# T2 — CANVAS TEXT STATE

# 12. Canonical Canvas Text State

Before text measurement/drawing, Task 4 MUST set deterministic Canvas text state:

```text
ctx.textAlign = "left"
ctx.textBaseline = "alphabetic"
ctx.direction = "ltr"
```

These values are normative for Phase 3 V1.

Do not inherit ambient Canvas state.

---

# 13. Why `textAlign = "left"`

Horizontal alignment is performed by renderer-computed numeric:

```text
lineX
```

Task 4 MUST NOT use Canvas:

```text
center
right
start
end
```

alignment modes to implement node alignment.

Node alignment is already resolved by line-position math.

---

# 14. Why `textBaseline = "alphabetic"`

Canonical baseline placement uses:

```text
actualBoundingBoxAscent
actualBoundingBoxDescent
```

and explicit alphabetic baseline Y coordinates.

Do not use:

```text
top
middle
bottom
hanging
ideographic
```

Canvas baselines.

---

# 15. Canonical `direction`

Phase 3 V1 sets:

```text
ctx.direction = "ltr"
```

explicitly for deterministic Canvas behavior.

Do not use:

```text
inherit
```

and do not infer direction from ambient document locale.

---

# 16. RTL / Bidi Scope

Document explicitly:

> Phase 3 V1 does not implement a separate renderer-owned bidi layout engine.
> Canvas receives canonical `direction = "ltr"`.
> With `letterSpacing === 0`, complete-line `fillText` still delegates glyph
> shaping/bidi behavior inside that line to the pinned Canvas/browser engine
> under the fixed LTR paragraph direction.
> With nonzero manual letter spacing, graphemes are emitted in the resolved
> string's grapheme sequence order.

Do not add locale-dependent direction inference in V1.

---

# 17. `fillText` maxWidth

Task 4 MUST NEVER pass Canvas `maxWidth` to `fillText`.

Allowed calls are exactly equivalent to:

```text
ctx.fillText(text, x, y)
```

No fourth argument.

Width fitting is handled entirely by renderer layout/wrap/ellipsis/shrink logic.

Canvas horizontal glyph scaling through `maxWidth` is forbidden.

---

# 18. Font State

Task 4 MUST set canonical:

```text
ctx.font = <PreparedFontV1 + effectiveFontSize canonical string>
```

before measurement and draw.

The exact existing font-string format remains unchanged.

---

# 19. State Set Before Measurement

The deterministic text state:

```text
font
textAlign
textBaseline
direction
```

must be established before any `measureText` call used by Task 4.

Do not measure under inherited text state.

---

# T3 — HEIGHT OVERFLOW / ELLIPSIS

# 20. Height Capacity Definition

For a candidate layout at effective font size:

```text
lineAdvancePx = effectiveFontSize * lineHeight
```

and canonical metrics:

```text
ascentPx
descentPx
```

define the block height of N visual lines, for `N >= 1`:

```text
blockHeight(N) =
ascentPx
+
descentPx
+
(N - 1) * lineAdvancePx
```

Define:

```text
heightCapacity =
largest integer N >= 1 such that blockHeight(N) <= node.height
```

If even:

```text
blockHeight(1) > node.height
```

then:

```text
heightCapacity = 0
```

This is normative.

---

# 21. maxLines Capacity

Define:

```text
maxLinesCapacity =
node.maxLines === null
  ? +Infinity
  : node.maxLines
```

Use actual resolved null semantics.

---

# 22. Display Capacity

For non-shrink text modes that need a displayed-line cap:

```text
displayCapacity =
min(
  heightCapacity,
  maxLinesCapacity
)
```

Do not derive capacity from approximate division if it disagrees with canonical `blockHeight(N)`.

---

# 23. Ellipsis Truncation Detection

For:

```text
overflow = "ellipsis"
```

first run canonical hard-line + soft-wrap layout WITHOUT discarding lines.

Let:

```text
allVisualLines
```

be the complete wrapped sequence.

Truncation is required if EITHER:

```text
allVisualLines.length > displayCapacity
```

OR the existing canonical width rule determines the final candidate line itself cannot fit.

Because normal soft wrapping already handles ordinary width overflow, width truncation normally matters for canonical unbreakable/oversize-grapheme edge cases.

Preserve any stronger existing width rule.

---

# 24. Zero Display Capacity

If:

```text
displayCapacity = 0
```

then ellipsis mode produces:

```text
displayedVisualLines = []
```

No text line is drawn.

No U+2026 ellipsis line is synthesized.

Reason:

> no canonical text baseline fits vertically inside the node.

If `cursorVisible === true`, follow the canonical caret rule for zero displayed lines added below.

---

# 25. Positive Display Capacity

If:

```text
displayCapacity > 0
```

then initially:

```text
displayedVisualLines =
first min(allVisualLines.length, displayCapacity) lines
```

If no truncation occurred:

draw them unchanged.

If truncation occurred:

only the LAST displayed line is converted into an ellipsized final line.

---

# 26. Ellipsis Final-Line Source

When truncation occurs and at least one displayed line exists:

```text
finalIndex = displayedVisualLines.length - 1
sourcePrefix = displayedVisualLines[finalIndex].text
```

Do NOT pull text from hidden later lines into the ellipsized final line.

The ellipsis represents omitted continuation.

---

# 27. Ellipsis Prefix Reduction

Starting from the final displayed line's complete grapheme sequence:

```text
prefix = all graphemes of sourcePrefix
```

repeatedly remove ONE grapheme from the end until:

```text
measure(prefix + "…") <= node.width
```

using the canonical letter-spacing measurement mode.

No grapheme splitting.

---

# 28. Ellipsis Alone Edge Case

Preserve the CURRENT canonical ellipsis-alone rule if one already exists.

If current docs do NOT define it, canonicalize Phase 3 V1 as:

```text
if measure("…") <= node.width:
    final line = "…"
else:
    final line = ""
```

No clipped partial ellipsis glyph is intentionally drawn as the ellipsis result.

If this conflicts with an existing explicit rule:

STOP and report instead of overwriting it.

---

# 29. Height Capacity and Empty Lines

Empty visual lines count toward:

```text
displayCapacity
```

exactly like non-empty lines because they consume canonical line-block geometry.

---

# 30. Vertical Alignment Uses Displayed Lines

For ellipsis mode, vertical block height/alignment uses the FINAL:

```text
displayedVisualLines
```

after truncation/ellipsis transformation.

Do not vertically align using hidden omitted lines.

If zero lines are displayed, text block height for text glyph rendering is zero.

---

# 31. Caret With Zero Displayed Lines

If ellipsis produces:

```text
displayedVisualLines = []
```

then:

```text
cursorVisible = true
```

does NOT synthesize a text baseline outside the node.

Canonical V1 behavior:

```text
no caret is drawn
```

for zero displayed lines.

This is distinct from normal empty text, which canonically creates one empty hard/visual line when vertical capacity allows it.

---

# 32. Ellipsis Relayout Boundary

Ellipsis replacement does NOT rerun soft wrapping across earlier lines.

Only the final displayed line prefix is reduced.

Earlier displayed lines remain exactly as produced by canonical wrapping.

---

# T4 — SHRINK QUANTIZATION

# 33. Shrink Candidate Domain

Let:

```text
startPx = node.fontSize
minPx   = canonical effective minimum font size
```

where `minPx` follows the already-canonical `minFontSize` / null fallback rule.

Precondition:

```text
0 < minPx <= startPx
```

If impossible malformed state violates this after Scene Graph validation:

use safe renderer invariant handling.

---

# 34. Shrink Quantization Step

Canonical step:

```text
STEP = 1 / 64 px
```

---

# 35. Candidate Generation Is Start-Anchored

Candidates are anchored to the authored/resolved starting font size, NOT to a global `n/64` lattice.

Define integer:

```text
k = 0, 1, 2, ...
```

and candidate:

```text
candidate(k) =
startPx - k * STEP
```

for every k satisfying:

```text
candidate(k) >= minPx
```

This guarantees `startPx` is always an exact candidate even when it is not a multiple of 1/64.

---

# 36. Exact Minimum Endpoint

If the descending start-anchored lattice does not land exactly on:

```text
minPx
```

append `minPx` itself as the FINAL candidate.

Therefore both authored endpoints are always evaluated exactly:

```text
startPx
minPx
```

---

# 37. Candidate Sequence Example

Document an explicit example.

For:

```text
startPx = 20.01
minPx = 19.98
STEP = 0.015625
```

candidates are:

```text
20.01
19.994375
19.98   // exact minimum appended
```

Do NOT switch to:

```text
1280/64, 1279/64, ...
```

global-grid values.

---

# 38. Floating-Point Construction

Avoid cumulative subtraction drift.

Compute each lattice candidate from integer k:

```text
candidate(k) =
startPx - (k / 64)
```

Do NOT repeatedly mutate:

```text
size -= 1/64
```

as the canonical definition.

Normal JavaScript Number arithmetic remains authoritative.

---

# 39. Bounded Candidate Count

Define:

```text
latticeCount =
floor((startPx - minPx) * 64) + 1
```

for the start-anchored candidates including k=0.

Then optionally one exact `minPx` endpoint is appended if not already equal to the final lattice candidate.

This is finite and deterministic.

---

# 40. Shrink Selection Algorithm

Canonical Phase 3 V1 selection is DESCENDING FIRST-FIT:

```text
for candidate in candidates from largest to smallest:
    run the FULL canonical text layout at candidate
    if candidate fits:
        select candidate
        stop
```

Do NOT use timing-dependent search.

Do NOT use binary search whose correctness relies on undocumented monotonicity.

The first fitting candidate is by construction the largest canonical candidate.

---

# 41. Candidate Fit Test

At each candidate, rerun:

```text
newline normalization
TAB expansion
hard-line split
grapheme segmentation
soft wrapping
maxLines rules
canonical measurement
height/block calculation
```

A candidate fits only if the existing canonical shrink fit conditions all pass.

Do not reuse line breaks from another candidate.

---

# 42. No Ellipsis During Shrink Fit

Unless CURRENT docs explicitly say otherwise, shrink mode determines fit using shrink semantics, not ellipsis substitution.

Do NOT make a candidate "fit" by ellipsizing it during the shrink search.

Preserve current architecture rule if more specific.

---

# 43. Start Fits

If:

```text
startPx
```

fits, select it immediately.

No quantization downward.

---

# 44. Exact Minimum Fits

If no larger candidate fits but exact:

```text
minPx
```

fits, select exact `minPx`.

---

# 45. Minimum Does Not Fit

Preserve the existing canonical minimum-failure fallback.

If current docs say:

```text
render at minPx using clip behavior
```

then state exactly that.

Do NOT change this fallback in this task.

If the existing doc is ambiguous:

STOP and report rather than inventing it.

---

# 46. Effective Size Output

The selected candidate is the exact:

```text
effectiveFontSize
```

used for:

- Canvas font string,
- lineHeight/lineAdvance,
- text metrics,
- wrapping,
- final drawing,
- caret geometry.

Do not round again.

---

# TASK 4 SYNCHRONIZATION

# 47. Update SCENE_RENDERER.md

Add/fix normative text sections so T1–T4 are fully resolved.

Do NOT alter unrelated node rendering semantics.

---

# 48. Update PHASE_3_SCENE_RENDERER.md

Task 4 acceptance criteria must explicitly include:

```text
[ ] letterSpacing=0 whole-line measure/draw
[ ] letterSpacing!=0 grapheme measure/draw
[ ] no trailing inter-grapheme spacing
[ ] textAlign="left"
[ ] textBaseline="alphabetic"
[ ] direction="ltr"
[ ] fillText maxWidth never used
[ ] heightCapacity exact
[ ] zero display capacity exact
[ ] ellipsis final-line prefix rule exact
[ ] shrink start-anchored 1/64 lattice
[ ] exact min endpoint
[ ] descending first-fit selection
```

---

# 49. Update Task 4 Implementation File

Update:

```text
docs/tasks/phase-3/PHASE_3_TASK_4_TEXT_LAYOUT_TEXT_RENDERING.md
```

so its preflight/requirements/tests match the now-canonical rules.

Remove any wording that still asks the implementer to choose:

- glyph draw strategy,
- direction,
- maxWidth,
- zero-line ellipsis,
- quantization lattice.

---

# 50. Task 4 Test Requirements — Glyph Draw

Require tests for:

```text
letterSpacing = 0
→ one fillText for whole non-empty line

letterSpacing > 0
→ one fillText per grapheme

no maxWidth argument
no trailing spacing after final grapheme
```

---

# 51. Task 4 Test Requirements — Text State

Require exact state assertions:

```text
textAlign = "left"
textBaseline = "alphabetic"
direction = "ltr"
```

before measurement/drawing.

---

# 52. Task 4 Test Requirements — Ellipsis Height

Require tests:

```text
heightCapacity = 0
heightCapacity = 1
heightCapacity > 1
maxLines smaller than height capacity
height capacity smaller than maxLines
empty visual lines counting
zero displayed lines → no ellipsis/caret
```

---

# 53. Task 4 Test Requirements — Shrink Lattice

Require tests with non-1/64 endpoints.

At minimum verify:

```text
startPx not on global 1/64 grid
minPx not reached by start-anchored lattice
exact min appended
first fitting candidate selected
start fitting returns start exactly
```

---

# 54. CURRENT_STATE

Update only to record:

```text
Task 4 preflight stopped correctly
text semantic blockers T1–T4 documented/fixed
Task 4 remains incomplete
next action: re-run Task 4
```

Use repository style.

Do NOT mark Task 4 complete.

---

# 55. Scene Graph

Do NOT modify:

```text
SCENE_GRAPH_VERSION = "1.1"
```

No Scene Graph contract change is required.

---

# 56. No Code Changes

This documentation task MUST NOT modify:

```text
packages/scene-renderer/src/*
packages/scene-renderer/test/*
packages/template-engine/*
packages/template-schema/*
```

No dependencies.

No manifest.

No lockfile.

No migration.

---

# 57. Documentation Self-Audit

After edits, search active Task 4/canonical text sections for unresolved phrases equivalent to:

```text
draw graphemes or whole line
use browser direction
direction may vary
use maxWidth if needed
ellipsis based on available height
quantize to 1/64
choose largest fit
```

without the exact algorithms above.

No implementation-significant ambiguity may remain.

---

# Completion Gate

This fix is complete only if:

```text
[ ] T1 verified and closed
[ ] zero-spacing whole-line measure/draw exact
[ ] nonzero-spacing grapheme measure/draw exact
[ ] no trailing spacing exact
[ ] T2 verified and closed
[ ] textAlign exact
[ ] textBaseline exact
[ ] direction exact
[ ] no fillText maxWidth exact
[ ] T3 verified and closed
[ ] heightCapacity formula exact
[ ] displayCapacity exact
[ ] zero-line ellipsis behavior exact
[ ] final displayed line ellipsis rule exact
[ ] vertical alignment uses displayed lines
[ ] zero-line caret behavior exact
[ ] T4 verified and closed
[ ] start-anchored 1/64 candidate lattice exact
[ ] exact minimum endpoint exact
[ ] bounded candidate count exact
[ ] descending first-fit exact
[ ] effective font size exact
[ ] SCENE_RENDERER.md synchronized
[ ] Phase 3 Task 4 plan acceptance criteria synchronized
[ ] Task 4 implementation file synchronized
[ ] CURRENT_STATE records fix
[ ] Scene Graph remains 1.1
[ ] no implementation code/tests/dependencies/manifests/lockfiles changed
[ ] Task 4 remains incomplete
```

---

# Completion Report

Report EXACTLY these sections:

## Documents Changed

List changed documentation files.

## T1 — Glyph Drawing / Letter Spacing

Report exact zero-spacing and nonzero-spacing measurement/draw algorithms.

## T2 — Canvas Text State

Report exact:

```text
textAlign
textBaseline
direction
fillText maxWidth policy
```

## T3 — Height Ellipsis

Report:

- heightCapacity,
- displayCapacity,
- zero-capacity behavior,
- final displayed line ellipsis rule,
- zero-line caret behavior.

## T4 — Shrink Quantization

Report:

- STEP,
- start-anchored candidate formula,
- exact minimum endpoint,
- candidate count,
- descending first-fit algorithm.

## Task 4 Synchronization

Confirm SCENE_RENDERER, Phase 3 plan and Task 4 instruction now agree.

## Scene Graph

Confirm:

```text
SCENE_GRAPH_VERSION = "1.1"
```

unchanged.

## Code Changes

State exactly:

```text
No implementation code, tests, dependencies, manifests, lockfiles or migrations were changed.
```

## Implementation Status

State exactly:

```text
Phase 3 Task 1 is complete.
Phase 3 Task 2 is complete.
Phase 3 Task 3 is complete.
Phase 3 Task 4 is not complete.
```

## Known Issues

List any remaining implementation-significant text ambiguity.

## Final Decision

Use exactly one:

**Task 4 text semantics fixed. Re-run Phase 3 Task 4.**

or:

**Task 4 text semantics remain ambiguous. Do not re-run Task 4 yet.**

Do not begin Task 4 implementation automatically.
