# Codex Task — Phase 3 / Task 4
## Text Layout & Text Rendering

Phase 3 Task 3 is complete.

Verified current state before this task:

```text
Scene Graph:
1.1

Scene Renderer:
11 test files
102 tests passed

Template Engine:
32 test files
419 tests passed

Template Schema:
22 test files
470 tests passed

Repository:
1086 tests passed

Typecheck:
17/17 workspaces

Build:
17/17 workspaces
```

Completed:

```text
Task 1 — Package, Public Renderer Contracts & Canvas Foundation
Task 2 — Resource Provider & Prepared Resource Contracts
Task 3 — Canvas State, Matrix, Clipping & Common Node Pipeline
```

Implement only:

**Phase 3 — Task 4: Text Layout & Text Rendering**

Do NOT begin Task 5.

---

# Required Reading Order

Read exactly in this order:

1. `AGENTS.md`
2. `docs/index.md`
3. `docs/plans/CURRENT_STATE.md`
4. `ARCHITECTURE.md`
5. `docs/architecture/SCENE_ENGINE.md`
6. `docs/architecture/SCENE_RENDERER.md`
7. `docs/plans/PHASE_3_SCENE_RENDERER.md`
8. current `ResolvedTextNodeV1` and font contracts from `@app-promo/template-engine`
9. current `PreparedFontV1` from `@app-promo/scene-renderer`
10. Task 3 common-node/scratch pipeline
11. Task 3 clipping primitives
12. current Scene Renderer tests
13. package metadata only as needed

Do not load unrelated node-rendering or application/business code.

---

# 0. Mandatory Preflight

BEFORE modifying code, verify CURRENT canonical Task 4 ownership and exact text semantics.

Confirm Task 4 owns:

```text
text layout
hard-line normalization
grapheme segmentation
soft wrapping
letter spacing
font metrics
horizontal alignment
vertical alignment
maxLines
clip overflow
ellipsis overflow
shrink overflow
caret geometry/drawing
text color
Canvas text draw commands
```

Confirm Task 4 does NOT own:

```text
font fallback selection
font loading
resource-provider invocation
world transform
common node opacity
common node blur
scene layer order
image rendering
shape/card rendering
device/video rendering
effects
transitions
final target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Also verify `SCENE_RENDERER.md` provides exact canonical answers for:

```text
font string composition
lineHeight semantics
font metric basis
letter-spacing measurement/drawing
CRLF/lone-CR normalization
LF empty-line preservation
TAB expansion
soft-wrap break opportunities
maxLines
clip
ellipsis
shrink minimum/precision/search
caret dimensions/placement/color
unsupported Intl.Segmenter / font-metric behavior
```

If ANY implementation-significant text rule is still ambiguous:

```text
STOP.
Do not modify code.
Report exact missing/contradictory sections.
```

Do not invent text semantics.

---

# 1. Goal

Implement deterministic browser-Canvas text layout and text drawing for:

```text
ResolvedTextNodeV1
```

using an already-prepared:

```text
PreparedFontV1
```

inside the Task 3 scratch-stage callback.

Conceptual ownership:

```text
ResolvedTextNodeV1
+ PreparedFontV1
+ scratch Canvas context already under node world transform
→ deterministic text layout
→ deterministic Canvas text commands
```

Task 4 MUST NOT reapply world transform/common opacity/common blur.

---

# 2. Authoritative Text Content

Render:

```text
node.visibleText
```

ONLY.

Do NOT render:

```text
node.fullText
```

except where tests compare/verify non-use.

`fullText` is informational resolved state.

Typewriter reveal has already been computed by Template Engine.

---

# 3. Script-Like Text Is Literal Data

Text such as:

```text
<script>alert(1)</script>
javascript:...
${example}
```

is ordinary glyph content.

Do NOT:

```text
eval
innerHTML
HTML parse
template-evaluate
```

anything.

Canvas text drawing only.

---

# 4. Prepared Font Ownership

Task 4 consumes:

```text
PreparedFontV1
```

provided by later orchestration.

Do NOT call:

```text
prepareFont(...)
```

inside text layout/rendering.

Do NOT reinterpret:

```text
ResolvedFontRefV1
```

into a CSS family.

The provider has already prepared the renderer-facing font identity.

---

# 5. Font Readiness

Task 4 assumes a valid:

```text
PreparedFontV1
```

with canonical readiness guarantee.

If malformed prepared font state reaches Task 4 despite Task 2 validation:

return safe:

```text
renderer_invariant_violation
```

Do not silently fall back to system fonts.

---

# 6. Canonical Canvas Font String

Build Canvas:

```text
ctx.font
```

EXACTLY according to `SCENE_RENDERER.md`.

Use the actual current resolved fields and `PreparedFontV1.cssFamily` or canonical prepared-font field.

Do NOT guess field ordering.

Do NOT include CSS line-height syntax inside `ctx.font` unless canonical docs explicitly require it.

The task preflight must lock the exact string format before coding.

---

# 7. Font Size Unit

Resolved:

```text
fontSize
```

is in logical canvas pixels.

No DPR scaling.

---

# 8. lineHeight

Canonical:

```text
node.lineHeight
```

is dimensionless.

Line advance:

```text
lineAdvancePx =
effectiveFontSize * node.lineHeight
```

Do NOT interpret lineHeight as pixels.

---

# 9. Font Metrics

Use exact canonical prepared-font/Canvas metric method from `SCENE_RENDERER.md`.

Canonical text-block model already established:

```text
textBlockHeightPx =
ascentPx
+
descentPx
+
(N - 1) * lineAdvancePx
```

for `N > 0`.

First baseline:

```text
blockTopPx + ascentPx
```

Subsequent baseline:

```text
firstBaselinePx + lineIndex * lineAdvancePx
```

Do not invent a magic ascent/descent ratio.

---

# 10. Required Text Metrics

If required canonical Canvas metrics such as:

```text
actualBoundingBoxAscent
actualBoundingBoxDescent
```

are unavailable/non-finite in the supplied context:

return the exact canonical error defined by `SCENE_RENDERER.md`.

Do NOT silently approximate.

If this failure is classified as:

```text
unsupported_canvas_environment
```

use that exact existing code/path policy.

Preflight docs decide.

---

# 11. Layout-Only Newline Normalization

For layout purposes only:

```text
CRLF "\r\n" → LF "\n"
lone CR "\r" → LF "\n"
```

Do NOT mutate the public node strings.

---

# 12. TAB Expansion

For layout purposes only:

```text
"\t"
→ exactly four U+0020 SPACE characters
```

No variable tab stops.

Do NOT mutate the public node strings.

---

# 13. Hard-Line Split

After newline normalization and TAB expansion:

```text
hardLines = layoutText.split("\n")
```

Preserve JavaScript split semantics including trailing empty segments.

---

# 14. Empty Text

Canonical:

```text
""
→ [""]
```

Therefore empty text creates exactly ONE logical empty hard line.

It contributes to line count/block geometry.

---

# 15. Leading LF

Canonical:

```text
"\nA"
→ ["", "A"]
```

Preserve the leading empty line.

---

# 16. Trailing LF

Canonical:

```text
"A\n"
→ ["A", ""]
```

Preserve the trailing empty line.

---

# 17. Consecutive LF

Canonical:

```text
"A\n\nB"
→ ["A", "", "B"]
```

Every empty segment is a real hard line.

---

# 18. No Trimming / No Collapse

Task 4 MUST NOT automatically trim/collapse:

- leading U+0020 spaces
- trailing U+0020 spaces
- multiple spaces
- empty hard lines

Resolved text is authoritative layout content.

---

# 19. Grapheme Segmentation

Use exactly:

```text
new Intl.Segmenter(
  "und",
  { granularity: "grapheme" }
)
```

No locale inference.

No fallback.

No code-unit splitting.

No Unicode normalization.

---

# 20. Missing Segmenter

If renderer environment lacks required:

```text
Intl.Segmenter
```

use the exact renderer-level canonical unsupported-environment error documented by `SCENE_RENDERER.md`.

Do NOT import a third-party fallback.

Do NOT reuse Template Engine's error type.

---

# 21. Other Unicode Whitespace

Canonical Phase 3 V1:

```text
U+0020 SPACE
```

is the only soft-wrap whitespace delimiter.

Other Unicode whitespace graphemes remain ordinary non-breaking grapheme content unless current canonical docs explicitly define otherwise.

Do not use browser/locale word-breaking algorithms.

---

# 22. Soft-Wrap Opportunity

A legal soft-wrap opportunity occurs ONLY:

```text
immediately after a maximal run of one or more U+0020 SPACE graphemes
```

Whitespace run is preserved.

Do NOT collapse or trim it.

---

# 23. Greedy Wrapping

Implement the exact canonical greedy algorithm from `SCENE_RENDERER.md`.

At minimum semantics must remain:

```text
1. process each hard line independently
2. segment into graphemes
3. append graphemes greedily
4. remember most recent legal U+0020-run break point
5. if candidate exceeds width:
   - break at most recent legal break point if available
   - otherwise break before the overflowing grapheme when current line non-empty
   - if one grapheme alone exceeds width, emit that grapheme alone
6. preserve all graphemes/spaces exactly
```

Do not move content across a hard LF boundary.

---

# 24. Empty Hard Line

An empty hard line produces exactly one visual line:

```text
text = ""
measured width = 0
```

It still contributes to:

- maxLines
- vertical block height
- caret geometry

---

# 25. Canonical Text Measurement

Use exactly two measurement/draw modes:

```text
letterSpacing === 0
→ measure the complete line with measureText(lineText).width
→ draw each non-empty line with exactly one fillText(lineText,lineX,baselineY)

letterSpacing !== 0
→ measure each canonical grapheme independently
→ line width = sum(glyph widths) + (n-1)*letterSpacing
→ draw each grapheme independently in sequence
```

For nonzero spacing, start `cursorX=lineX`; after drawing each grapheme, advance by its measured
width plus `letterSpacing` only when another grapheme follows. Empty lines issue no glyph
`fillText`. Wrapping, ellipsis, drawing, and caret X MUST reuse the same applicable measurement
model.

Do NOT use DOM measurement.

Do NOT use CSS layout.

---

# 26. Letter Spacing

Use:

```text
node.letterSpacing
```

in logical pixels according to canonical docs.

Do NOT rely on:

```text
ctx.letterSpacing
```

unless current canonical browser baseline explicitly mandates it.

Expected V1 is renderer-managed spacing.

Negative `letterSpacing` remains valid and is not clamped. Whole-line Canvas shaping/kerning is
preserved only at zero spacing; nonzero manual spacing intentionally draws graphemes independently.

---

# 27. Letter-Spacing Measurement Consistency

The same grapheme/measurement model used to decide wrapping MUST be consistent with actual draw advances.

Do not allow:

```text
layout says fits
drawing exceeds
```

because measurement and drawing use incompatible spacing logic.

Preflight the exact canonical algorithm and implement once/reuse it.

---

# 28. Last-Grapheme Spacing

Do NOT append letter spacing after the last grapheme of a rendered visual line unless canonical docs explicitly say so.

Use the exact current rule.

---

# 29. Horizontal Alignment

Implement exact canonical:

```text
left
center
right
```

line placement inside local:

```text
[0, node.width]
```

Use actual resolved alignment enum names.

Do NOT delegate alignment to ambient browser/locale behavior if canonical algorithm places lines manually.

---

# 30. Vertical Alignment

Use exact canonical:

```text
top
middle
bottom
```

placement based on computed:

```text
textBlockHeightPx
```

within:

```text
[0, node.height]
```

No DOM baseline heuristics.

---

# 31. textBaseline / textAlign State

Before every Task 4 measurement or draw, set exactly:

```text
textAlign = "left"
textBaseline = "alphabetic"
direction = "ltr"
```

Horizontal node alignment is implemented only through numeric `lineX`; do not use Canvas
`center`, `right`, `start`, or `end`. Do not inherit direction or infer it from locale. V1 has no
renderer-owned bidi engine; zero-spacing whole lines use Canvas shaping under fixed LTR paragraph
direction, while nonzero-spacing graphemes are emitted in resolved sequence order.

Every `fillText` call has exactly three arguments:

```text
fillText(text, x, y)
```

Never pass Canvas `maxWidth`; renderer layout owns all width fitting.

Do not leave browser defaults.

---

# 32. Text Color

Use resolved canonical:

```text
node.color
```

directly as Canvas fill color using the renderer's existing safe color conversion/assignment strategy.

Do NOT re-resolve theme or input bindings.

---

# 33. maxLines

Apply:

```text
node.maxLines
```

AFTER:

```text
hard-line split
+ soft wrapping
```

Empty visual lines count.

Use exact null/no-limit semantics from current resolved contract.

---

# 34. Overflow Pipeline

Canonical conceptual order:

```text
visibleText
→ newline normalization (layout-only)
→ TAB expansion (layout-only)
→ hard-line split
→ grapheme segmentation
→ soft wrapping
→ maxLines / overflow mode
→ vertical placement
→ drawing
→ caret
```

For shrink, layout is re-run at candidate font sizes according to canonical docs.

---

# 35. Clip Overflow

For canonical:

```text
overflow = "clip"
```

use Task 3 generic rectangle clip primitive for exact local node rect:

```text
0, 0, node.width, node.height
```

Do not create a second clip implementation.

Clip state must remain inside the scratch node callback state.

---

# 36. Clip + maxLines

Follow exact `SCENE_RENDERER.md` interaction.

Do not invent whether hidden lines are laid out/drawn beyond maxLines.

The canonical plan must decide this.

Preflight if unclear.

---

# 37. Ellipsis

Use exact canonical ellipsis character:

```text
…
```

U+2026.

Do NOT use:

```text
...
```

---

# 38. Ellipsis Placement

At the original font size, first retain the complete wrapped `allVisualLines` and compute:

```text
heightCapacity = largest N >= 1 where
  ascentPx + descentPx + (N - 1) * lineAdvancePx <= node.height

heightCapacity = 0 when one line does not fit

maxLinesCapacity = maxLines === null ? +Infinity : maxLines
displayCapacity = min(heightCapacity, maxLinesCapacity)
```

Empty visual lines consume capacity. When `displayCapacity=0`, displayed lines are empty; no
ellipsis or caret is synthesized. When capacity is positive, initially retain the first
`min(allVisualLines.length,displayCapacity)` lines. Truncation is required when
`allVisualLines.length>displayCapacity` or the final retained line itself exceeds `node.width`. If
truncation is required:

- only the final allowed displayed line receives ellipsis when truncation is required
- its source is that retained line only; hidden later text is not pulled forward
- remove graphemes from that line until:
  ```text
  line + ellipsis
  ```
  fits
- do not split grapheme clusters
- do not rerun wrapping across earlier retained lines

Vertical alignment and block height use only the final displayed lines. Zero displayed lines have
text block height zero.

Follow exact current whitespace/measurement behavior.

---

# 39. Ellipsis-Itself-Does-Not-Fit

When display capacity is positive and ellipsis alone exceeds `node.width`, draw U+2026 and let the
mandatory local clip crop it. This preserves the existing canonical rule. When display capacity is
zero, draw no ellipsis at all.

---

# 40. Shrink Overflow

Implement exact canonical shrink algorithm from `SCENE_RENDERER.md`.

At every candidate effective font size:

```text
rerun full canonical layout
```

Do NOT scale line positions from the original layout.

---

# 41. Shrink Start Size

Start at:

```text
node.fontSize
```

exactly.

---

# 42. Shrink Minimum

Use exact canonical minimum semantics for:

```text
node.minFontSize
```

including the canonical behavior when it is:

```text
null
```

When it is null, the effective minimum is exactly `1` logical pixel. Do NOT invent another fallback
minimum.

---

# 43. Shrink Search Precision

Use `STEP=1/64` and a start-anchored candidate sequence:

```text
candidate(k) = node.fontSize - k/64
latticeCount = floor((node.fontSize - minimum) * 64) + 1
k = 0 .. latticeCount-1
```

Compute every candidate directly from integer `k`; do not repeatedly subtract. If the final lattice
candidate is not exactly the canonical minimum, append the exact minimum once. Evaluate the finite
sequence in descending order and select the first candidate that fits. Do not use a global `n/64`
lattice, timing-dependent search, or binary search. Compare the computed JavaScript `number` values
without decimal pre-rounding. For example, `node.fontSize=20.01` and `minimum=19.98` yield
`20.01`, `19.994375`, then the separately appended exact endpoint `19.98`.

---

# 44. Shrink Fit Definition

A candidate font size "fits" only according to the exact canonical combination of:

- line widths
- total block height
- maxLines
- local node bounds

Every visual line must fit the node width, the canonical text block must fit the node height, and
the visual-line count must satisfy non-null `maxLines`.

Every candidate reruns the complete layout. Shrink does not use ellipsis to make a candidate fit.
The selected value is the exact effective font size for font state, metrics, line advance, drawing,
and caret; do not round it again.

---

# 45. Minimum Still Does Not Fit

If canonical minimum still does not fit:

render at the exact canonical minimum using clip behavior.

Do not silently overflow outside node.

---

# 46. Caret Ownership

Template Engine provides:

```text
node.cursorVisible
```

Task 4 does NOT calculate blink phase.

Task 4 only draws the canonical caret when:

```text
cursorVisible === true
```

---

# 47. Caret Exact Geometry

Implement EXACT caret geometry from `SCENE_RENDERER.md`:

- width
- height
- color
- horizontal offset
- baseline/line placement
- multiline behavior
- clipping behavior

Do NOT invent values.

If any caret geometry constant is missing:

```text
STOP.
Report documentation ambiguity.
```

If ellipsis height/maxLines resolution produces zero displayed lines, draw no caret. This differs
from ordinary empty text when its one empty visual line fits vertically.

---

# 48. Caret Uses Final Displayed Layout

Caret position is computed from the final displayed visual-line sequence AFTER:

- wrapping
- maxLines
- ellipsis/shrink behavior

Use final line metrics.

---

# 49. Empty Text Caret

If:

```text
visibleText = ""
cursorVisible = true
```

caret belongs to the first empty visual line according to canonical geometry.

Do not suppress caret because text is empty.

---

# 50. Caret Is Not Text

Do NOT append a cursor glyph to:

```text
visibleText
```

or call text measurement on an invented cursor character unless canonical caret is explicitly glyph-based.

Use exact renderer caret primitive.

---

# 51. Local Bounds

All text layout occurs in node-local box:

```text
[0, node.width] × [0, node.height]
```

Task 3 has already applied world transform to scratch context.

Do NOT add world coordinates to text layout.

---

# 52. Common Opacity / Blur

Task 4 scratch draw MUST NOT apply:

```text
node.opacity
node.blur
```

Task 3 later composites scratch→scene with those common values.

Inside scratch text callback:

```text
globalAlpha = 1
filter = "none"
```

is already canonical Task 3 base state.

Do not override except if text-specific canonical behavior explicitly requires local alpha, which current V1 should not.

---

# 53. State Isolation

Text-specific changes to:

- font
- fillStyle
- textAlign
- textBaseline
- clipping
- any transform used only for text-internal drawing

must remain within Task 3 scratch callback state.

No leakage to next node.

---

# 54. No Additional World Transform

Do NOT call:

```text
setTransform(node.worldTransform...)
```

inside text renderer.

Task 3 already owns it.

---

# 55. No Resource Calls

Task 4 MUST NOT call:

```text
prepareFont
prepareImage
prepareVideoFrame
prepareDevice
```

Prepared font is supplied to the text renderer.

---

# 56. Text Renderer Internal API

Create a narrow internal text renderer/layout API consistent with repository style.

Conceptually separate:

```text
layoutTextV1(...)
drawTextLayoutV1(...)
renderTextNodeToScratchV1(...)
```

or equivalent.

Do not force exact names if a cleaner module organization fits.

Keep layout logic independently testable from Canvas command emission.

---

# 57. Layout Result Internal Contract

Internal layout result should contain only deterministic data needed for drawing, such as:

```text
effectiveFontSize
ascentPx
descentPx
lineAdvancePx
textBlockHeightPx
visual lines
line widths
line x positions
baseline y positions
ellipsis/shrink decisions
caret geometry when applicable
```

Do NOT expose this from package root.

No debug metadata in public API.

---

# 58. No Public Package API Addition Expected

Task 4 helpers should remain internal.

Expected package root change:

```text
none
```

unless canonical docs explicitly expose a text utility, which they currently should not.

---

# 59. No Image / Shape / Card

Do NOT implement:

```text
image
video
shape
card
device
effect
```

rendering.

---

# 60. No Scene Dispatch

Task 4 does not implement the seven-type dispatcher.

It provides the text-specific callback/renderer that later integration can call.

---

# 61. No Final Render API

Do NOT implement/export:

```text
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
```

Task 9 owns them.

---

# 62. No Async

Text layout/drawing is synchronous once:

```text
PreparedFontV1
```

is supplied.

No Promise.

No provider await.

---

# 63. No DOM Measurement

Do NOT create hidden DOM elements.

Do NOT use:

```text
getBoundingClientRect
Range
HTMLElement
SVG text measurement
```

Canvas metrics only.

---

# 64. Determinism

Task 4 MUST NOT use:

```text
ambient locale
Date.now
performance.now
Math.random
devicePixelRatio
DOM layout
system font guessing
```

---

# 65. Tests — Layout Normalization

Add deterministic tests for:

```text
""
"A"
"\nA"
"A\n"
"A\n\nB"
"A\r\nB"
"A\rB"
"A\tB"
```

Verify canonical visual lines.

---

# 66. Tests — Multiple Spaces

Cover:

```text
"A   B"
```

at widths that:

- fit in one line
- break at the maximal-space-run opportunity

Verify spaces are preserved.

No trim/collapse.

---

# 67. Tests — Unicode Whitespace

Use at least one non-U+0020 whitespace grapheme allowed by text constraints.

Verify it does NOT create a soft-wrap opportunity if canonical docs specify non-breaking treatment.

---

# 68. Tests — Grapheme Safety

Cover representative grapheme clusters:

- emoji sequence
- combining-mark sequence
- family/ZWJ emoji or equivalent
- non-Latin grapheme

No cluster splitting during wrap or ellipsis.

---

# 69. Tests — Segmenter Missing

Temporarily simulate missing:

```text
Intl.Segmenter
```

in a safe isolated test.

Expected exact renderer error.

Restore global state reliably.

Do not leak test mutation.

---

# 70. Tests — Letter Spacing

Cover:

```text
letterSpacing = 0
→ one whole-line measureText and one three-argument fillText for each non-empty line

letterSpacing != 0
→ one measure/draw per grapheme
```

Cover positive and negative nonzero values and exact measured/drawn positions. Assert no trailing
spacing after the final grapheme, no `fillText` maxWidth argument, empty lines issue no glyph draw,
and wrapping/ellipsis/caret reuse the same measurement model.

Assert `font`, `textAlign="left"`, `textBaseline="alphabetic"`, and `direction="ltr"` are installed
before measurement and drawing.

Ensure no extra spacing after last grapheme if canonical.

---

# 71. Tests — lineHeight

Cover:

```text
fontSize = 20
lineHeight = 1.5
```

Expected:

```text
lineAdvancePx = 30
```

Verify block height formula for multiple lines.

---

# 72. Tests — Vertical Alignment

For known deterministic fake ascent/descent:

test:

```text
top
middle
bottom
```

exact block positions.

---

# 73. Tests — Horizontal Alignment

For known line width/node width:

test:

```text
left
center
right
```

exact X placement.

---

# 74. Tests — Empty Line Metrics

Verify empty hard lines:

- count as lines
- advance vertical geometry
- have width 0
- affect middle/bottom alignment deterministically

---

# 75. Tests — maxLines

Cover:

```text
null/no limit
1
multiple lines
empty lines counting
hard-break + soft-wrap combination
```

---

# 76. Tests — Clip

Verify:

```text
overflow = clip
```

uses Task 3 generic local rectangle clip.

No duplicate clipping implementation.

---

# 77. Tests — Ellipsis

Cover:

- truncation needed
- truncation not needed
- grapheme removal
- multi-line maxLines
- ellipsis edge fit
- positive capacity where ellipsis alone is wider and is clipped
- `heightCapacity=0`, `heightCapacity=1`, and capacity greater than one
- maxLines smaller than height capacity and height capacity smaller than maxLines
- empty visual lines consuming capacity
- zero display capacity drawing neither ellipsis nor caret
- earlier displayed lines remaining unchanged while only the final line prefix is reduced

---

# 78. Tests — Shrink

Cover:

- initial font already fits
- shrink needed
- exact minFontSize
- canonical null minimum behavior
- minimum still fails
- a start size not on a global `1/64` grid
- a minimum not reached by the start-anchored lattice
- exact minimum endpoint appended once
- finite candidate count `floor((start-min)*64)+1` plus optional endpoint
- descending first-fit selecting the first/largest fitting candidate
- candidate calculation from integer `k` without cumulative subtraction
- full layout rerun at every tested candidate
- no ellipsis during shrink fit

No timing-based assertions.

---

# 79. Tests — Caret

Cover:

- cursor false
- cursor true with non-empty text
- cursor true with empty text
- multiline final line
- wrapped final line
- ellipsized/shrunk text
- clipping

Use exact canonical caret constants.

---

# 80. Tests — visibleText Only

Construct node where:

```text
fullText != visibleText
```

Verify only `visibleText` is measured/drawn.

---

# 81. Tests — Script-Like Literal

Render:

```text
<script>alert(1)</script>
```

or equivalent.

Verify it is passed only to Canvas text drawing commands.

No execution.

---

# 82. Tests — Prepared Font

Verify text renderer uses:

```text
PreparedFontV1
```

renderer-facing family identity.

Do not use raw `fontId` as family.

---

# 83. Tests — No System Fallback

Malformed/unready prepared font internal misuse fails invariant/safe error.

No `Arial`, `sans-serif`, `system-ui` fallback appears.

---

# 84. Tests — Common-State Separation

Verify text renderer itself does NOT apply:

```text
node.opacity
node.blur
node.worldTransform
```

Those remain Task 3-owned.

Use fake context/command recorder.

---

# 85. Tests — State Isolation

Text changes to font/fill/alignment/clip do not leak beyond Task 3 scratch callback state.

---

# 86. Tests — No Async / No Provider

Text layout/render helpers are synchronous.

No provider method called.

---

# 87. Tests — Public Export Boundary

Package root MUST NOT export internal:

```text
layoutText...
renderText...
wrap...
ellipsis...
shrink...
caret...
```

helpers.

---

# 88. Performance Discipline

Do not add arbitrary FPS/ms threshold.

Avoid obvious repeated expensive work within one layout pass.

Examples:

- reuse one Segmenter instance per synchronous layout invocation or safe immutable module constant if canonical/deterministic
- avoid re-segmenting identical line repeatedly within one candidate when possible
- keep shrink search bounded according to canonical precision

Do NOT create global mutable caches.

---

# 89. No New Dependency

Expected:

```text
package.json unchanged
pnpm-lock.yaml unchanged
```

Do not add:

- grapheme libraries
- text-layout libraries
- Canvas libraries
- DOM libraries

Use platform APIs and existing contracts.

---

# 90. Security Boundary

Production Task 4 source must not use:

```text
eval
Function
innerHTML
fetch
XMLHttpRequest
fs
node:fs
dynamic import controlled by text
```

---

# 91. Dependency Boundary

No imports from:

```text
@app-promo/template-schema
react
react-dom
next
fastify
database
storage
queue
worker
billing
```

---

# 92. Existing Regressions

All current baselines must remain green:

```text
Scene Renderer: 102 tests
Template Engine: 419 tests
Template Schema: 470 tests
Repository: 1086 tests
```

Report actual final counts.

---

# 93. Quality Gates

Run at minimum:

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Also direct Scene Renderer:

- lint
- typecheck
- test
- build

Report exact counts.

---

# 94. Security / Dependency Gates

Run repository-standard:

- secret scan
- dependency audit
- package/import boundary

Report exact results.

---

# 95. CURRENT_STATE Update

After Task 4 passes all gates, update:

```text
docs/plans/CURRENT_STATE.md
```

to record:

```text
Phase 3 — Scene Renderer
Implementation: In Progress

Task 1 — Complete
Task 2 — Complete
Task 3 — Complete
Task 4 — Complete

Next:
Task 5 — Image, Shape & Card Rendering
```

Use exact canonical Task 5 title from:

```text
PHASE_3_SCENE_RENDERER.md
```

---

# 96. Canonical Docs

Do NOT modify:

```text
SCENE_RENDERER.md
PHASE_3_SCENE_RENDERER.md
```

unless a genuine implementation-blocking contradiction is discovered.

If so:

```text
STOP.
Do not silently choose text semantics.
Report exact issue.
```

---

# 97. Scope Check

Before completion confirm Task 4 did NOT implement:

```text
font loading/provider invocation
image rendering
video rendering
shape rendering
card rendering
device rendering
effect rendering
transition compositor
scene-surface acquisition/release
final target commit
SceneRendererRenderInputV1
renderSceneGraphToCanvasV1
audio
React/Next
Headless Chromium
FFmpeg
DB/storage/queue/billing
```

---

# 98. Completion Gate

Task 4 is complete only if:

```text
[ ] preflight passed
[ ] exact PreparedFontV1 usage
[ ] visibleText is authoritative draw content
[ ] script-like text remains literal
[ ] canonical font string implemented
[ ] lineHeight multiplier implemented
[ ] canonical font metrics implemented
[ ] no magic metric fallback
[ ] CRLF/lone CR layout normalization exact
[ ] TAB → four U+0020 exact
[ ] hard-line empty segments preserved
[ ] empty text = one logical empty line
[ ] no whitespace trim/collapse
[ ] Intl.Segmenter("und") grapheme exact
[ ] missing Segmenter safe error
[ ] only U+0020 soft-wrap delimiter
[ ] greedy wrap algorithm exact
[ ] long grapheme fallback exact
[ ] empty hard-line geometry exact
[ ] zero-spacing whole-line measure/draw exact
[ ] nonzero-spacing grapheme measure/draw exact
[ ] no trailing inter-grapheme spacing
[ ] empty line emits no glyph fillText
[ ] textAlign left, textBaseline alphabetic, direction ltr exact
[ ] fillText maxWidth never used
[ ] horizontal alignment exact
[ ] vertical alignment exact
[ ] maxLines exact
[ ] clip overflow exact
[ ] ellipsis heightCapacity/displayCapacity exact
[ ] zero-capacity ellipsis/caret behavior exact
[ ] final retained line prefix reduction exact
[ ] positive-capacity oversized ellipsis clip rule exact
[ ] shrink start-anchored 1/64 lattice exact
[ ] shrink exact minimum endpoint exact
[ ] shrink descending first-fit exact
[ ] shrink minimum/null semantics exact
[ ] shrink search bounded/deterministic
[ ] caret geometry exact
[ ] empty-text caret exact
[ ] local node bounds only
[ ] no world transform reapplication
[ ] no common opacity/blur application
[ ] no provider calls
[ ] no DOM measurement
[ ] helpers synchronous
[ ] internal layout/draw helpers not exported
[ ] no new dependencies
[ ] Task 1–3 regressions pass
[ ] Scene Renderer tests pass
[ ] Template Engine tests pass
[ ] Template Schema tests pass
[ ] root format passes
[ ] root lint passes
[ ] root typecheck passes
[ ] root tests pass
[ ] root build passes
[ ] secret scan passes
[ ] dependency audit passes
[ ] package/import boundary passes
[ ] CURRENT_STATE updated
[ ] Task 5 not started
```

---

# Completion Report

Report EXACTLY these sections:

## Changed

List important files created/changed.

## Preflight

Confirm canonical Task 4 preflight passed.

## Text Input / Font

Report:

- `visibleText` ownership
- PreparedFontV1 usage
- exact Canvas font string strategy
- no fallback/provider invocation

## Hard Lines / Whitespace

Report:

- CRLF/lone CR
- LF preservation
- empty text
- TAB
- U+0020 behavior
- Unicode whitespace behavior

## Grapheme / Wrapping

Report:

- Segmenter
- greedy wrap
- long-token/grapheme behavior
- letter-spacing measurement

## Metrics / Alignment

Report:

- lineHeight
- ascent/descent
- block height
- horizontal alignment
- vertical alignment

## Overflow

Report exact behavior for:

- maxLines
- clip
- ellipsis
- shrink

## Caret

Report exact caret ownership/placement behavior.

## Task 3 Integration

Confirm text renderer:

- draws only into Task 3 scratch callback
- does not reapply world transform
- does not apply common opacity/blur
- remains synchronous

## Public Package Boundary

Confirm no new public operational API and text helpers remain internal.

## Tests

Report:

- Scene Renderer test files/count
- Scene Renderer test count
- Template Engine test count
- Template Schema test count
- repository total
- key Task 4 regressions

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

Expected:

```text
none
```

Report manifest/lockfile status.

## Scope Check

Confirm Task 5+ functionality was not implemented.

## Documentation

Confirm `CURRENT_STATE.md` update.

## Known Issues

List real remaining Task 4 issues only.

## Final Decision

Use exactly one:

**Phase 3 Task 4 complete. Task 5 may begin.**

or:

**Phase 3 Task 4 incomplete. Do not begin Task 5.**

Do not begin Task 5 automatically.
