import type { ResolvedTextNodeV1 } from "@app-promo/template-engine";

import type {
  PreparedFontV1,
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { withCanvasStateV1 } from "./canvas-state.js";
import { clipLocalRectV1 } from "./clipping.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

type RendererPathV1 = ReadonlyArray<string | number>;

export interface TextVisualLineLayoutV1 {
  text: string;
  graphemes: readonly string[];
  width: number;
  x: number;
  baselineY: number;
}

export interface TextCaretLayoutV1 {
  x: number;
  y: number;
  width: 1;
  height: number;
}

export interface TextLayoutV1 {
  effectiveFontSize: number;
  font: string;
  ascentPx: number;
  descentPx: number;
  lineAdvancePx: number;
  textBlockHeightPx: number;
  lines: readonly TextVisualLineLayoutV1[];
  caret: TextCaretLayoutV1 | null;
}

interface UnplacedLineV1 {
  text: string;
  graphemes: readonly string[];
  width: number;
}

interface CandidateLayoutV1 {
  effectiveFontSize: number;
  font: string;
  ascentPx: number;
  descentPx: number;
  lineAdvancePx: number;
  allVisualLines: readonly UnplacedLineV1[];
}

class UnsupportedTextEnvironmentError extends Error {}
class TextRendererInvariantError extends Error {}

function invariantAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function isPreparedFontValid(font: PreparedFontV1): boolean {
  return (
    typeof font === "object" &&
    font !== null &&
    Object.keys(font).length === 2 &&
    Object.hasOwn(font, "cssFamily") &&
    Object.hasOwn(font, "ready") &&
    typeof font.cssFamily === "string" &&
    font.cssFamily.trim().length > 0 &&
    font.ready === true
  );
}

function isTextNodeStateValid(node: ResolvedTextNodeV1): boolean {
  return (
    Number.isFinite(node.width) &&
    node.width > 0 &&
    Number.isFinite(node.height) &&
    node.height > 0 &&
    Number.isFinite(node.fontSize) &&
    node.fontSize > 0 &&
    Number.isFinite(node.lineHeight) &&
    node.lineHeight > 0 &&
    Number.isFinite(node.letterSpacing) &&
    (node.minFontSize === null ||
      (Number.isFinite(node.minFontSize) && node.minFontSize > 0)) &&
    (node.maxLines === null ||
      (Number.isSafeInteger(node.maxLines) && node.maxLines >= 1))
  );
}

function canvasFont(
  node: ResolvedTextNodeV1,
  font: PreparedFontV1,
  effectiveFontSize: number,
): string {
  return `${node.fontWeight} ${effectiveFontSize}px ${font.cssFamily}`;
}

function installTextState(
  context: SceneRendererContext2DV1,
  font: string,
): void {
  context.font = font;
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.direction = "ltr";
}

function measureWidth(
  context: SceneRendererContext2DV1,
  font: string,
  graphemes: readonly string[],
  letterSpacing: number,
): number {
  if (graphemes.length === 0) return 0;

  installTextState(context, font);
  if (letterSpacing === 0) {
    const width = context.measureText(graphemes.join("")).width;
    if (!Number.isFinite(width) || width < 0) {
      throw new UnsupportedTextEnvironmentError();
    }
    return width;
  }

  let width = 0;
  for (const grapheme of graphemes) {
    installTextState(context, font);
    const glyphWidth = context.measureText(grapheme).width;
    if (!Number.isFinite(glyphWidth) || glyphWidth < 0) {
      throw new UnsupportedTextEnvironmentError();
    }
    width += glyphWidth;
  }
  width += (graphemes.length - 1) * letterSpacing;
  if (!Number.isFinite(width)) throw new TextRendererInvariantError();
  return width;
}

function createUnplacedLine(
  context: SceneRendererContext2DV1,
  font: string,
  graphemes: readonly string[],
  letterSpacing: number,
): UnplacedLineV1 {
  return {
    text: graphemes.join(""),
    graphemes: [...graphemes],
    width: measureWidth(context, font, graphemes, letterSpacing),
  };
}

function segmentHardLines(text: string): string[][] {
  if (typeof Intl.Segmenter !== "function") {
    throw new UnsupportedTextEnvironmentError();
  }

  let segmenter: Intl.Segmenter;
  try {
    segmenter = new Intl.Segmenter("und", { granularity: "grapheme" });
  } catch {
    throw new UnsupportedTextEnvironmentError();
  }

  const layoutText = text.replace(/\r\n?/gu, "\n").replace(/\t/gu, "    ");
  return layoutText
    .split("\n")
    .map((line) =>
      Array.from(segmenter.segment(line), ({ segment }) => segment),
    );
}

function latestCompletedSpaceRunBreak(
  graphemes: readonly string[],
): number | null {
  let latest: number | null = null;
  for (let index = 0; index < graphemes.length; index += 1) {
    if (
      graphemes[index] === " " &&
      (index === graphemes.length - 1 || graphemes[index + 1] !== " ")
    ) {
      latest = index + 1;
    }
  }
  return latest;
}

function wrapHardLine(
  context: SceneRendererContext2DV1,
  font: string,
  hardLine: readonly string[],
  width: number,
  letterSpacing: number,
): UnplacedLineV1[] {
  if (hardLine.length === 0) {
    return [createUnplacedLine(context, font, [], letterSpacing)];
  }

  const output: UnplacedLineV1[] = [];
  const measuredWidths = new Map<string, number>();
  const measure = (graphemes: readonly string[]): number => {
    const text = graphemes.join("");
    const cached = measuredWidths.get(text);
    if (cached !== undefined) return cached;
    const measured = measureWidth(context, font, graphemes, letterSpacing);
    measuredWidths.set(text, measured);
    return measured;
  };
  const line = (
    graphemes: readonly string[],
    measured: number,
  ): UnplacedLineV1 => ({
    text: graphemes.join(""),
    graphemes: [...graphemes],
    width: measured,
  });
  let current: string[] = [];
  let currentWidth = 0;
  let latestBreak: number | null = null;
  let index = 0;

  while (index < hardLine.length) {
    const nextGrapheme = hardLine[index];
    if (nextGrapheme === undefined) throw new TextRendererInvariantError();
    const candidate = [...current, nextGrapheme];
    const candidateWidth = measure(candidate);

    if (candidateWidth <= width) {
      current = candidate;
      currentWidth = candidateWidth;
      index += 1;
      if (
        nextGrapheme === " " &&
        (hardLine[index] === undefined || hardLine[index] !== " ")
      ) {
        latestBreak = current.length;
      }
      continue;
    }

    if (latestBreak !== null) {
      const completed = current.slice(0, latestBreak);
      output.push(line(completed, measure(completed)));
      current = current.slice(latestBreak);
      currentWidth = measure(current);
      latestBreak = latestCompletedSpaceRunBreak(current);
      continue;
    }

    if (current.length > 0) {
      output.push(line(current, currentWidth));
      current = [];
      currentWidth = 0;
      continue;
    }

    output.push(line([nextGrapheme], candidateWidth));
    index += 1;
  }

  if (current.length > 0) {
    output.push(line(current, currentWidth));
  }
  return output;
}

function createCandidateLayout(
  context: SceneRendererContext2DV1,
  node: ResolvedTextNodeV1,
  preparedFont: PreparedFontV1,
  effectiveFontSize: number,
): CandidateLayoutV1 {
  const font = canvasFont(node, preparedFont, effectiveFontSize);
  installTextState(context, font);
  const metrics = context.measureText("Mg");
  const ascentPx = metrics.actualBoundingBoxAscent;
  const descentPx = metrics.actualBoundingBoxDescent;
  if (
    !Number.isFinite(ascentPx) ||
    ascentPx < 0 ||
    !Number.isFinite(descentPx) ||
    descentPx < 0
  ) {
    throw new UnsupportedTextEnvironmentError();
  }

  const lineAdvancePx = effectiveFontSize * node.lineHeight;
  if (!Number.isFinite(lineAdvancePx) || lineAdvancePx <= 0) {
    throw new TextRendererInvariantError();
  }

  const allVisualLines = segmentHardLines(node.visibleText).flatMap(
    (hardLine) =>
      wrapHardLine(context, font, hardLine, node.width, node.letterSpacing),
  );
  if (allVisualLines.length === 0) throw new TextRendererInvariantError();

  return {
    effectiveFontSize,
    font,
    ascentPx,
    descentPx,
    lineAdvancePx,
    allVisualLines,
  };
}

function blockHeight(candidate: CandidateLayoutV1, lineCount: number): number {
  if (lineCount === 0) return 0;
  const value =
    candidate.ascentPx +
    candidate.descentPx +
    (lineCount - 1) * candidate.lineAdvancePx;
  if (!Number.isFinite(value)) throw new TextRendererInvariantError();
  return value;
}

function candidateFits(
  candidate: CandidateLayoutV1,
  node: ResolvedTextNodeV1,
): boolean {
  return (
    candidate.allVisualLines.every((line) => line.width <= node.width) &&
    blockHeight(candidate, candidate.allVisualLines.length) <= node.height &&
    (node.maxLines === null || candidate.allVisualLines.length <= node.maxLines)
  );
}

function clipLines(
  candidate: CandidateLayoutV1,
  maxLines: number | null,
): UnplacedLineV1[] {
  return maxLines === null
    ? [...candidate.allVisualLines]
    : candidate.allVisualLines.slice(0, maxLines);
}

function ellipsisLines(
  context: SceneRendererContext2DV1,
  candidate: CandidateLayoutV1,
  node: ResolvedTextNodeV1,
): UnplacedLineV1[] {
  let heightCapacity = 0;
  for (let count = 1; count <= candidate.allVisualLines.length; count += 1) {
    if (blockHeight(candidate, count) > node.height) break;
    heightCapacity = count;
  }
  const maxLinesCapacity = node.maxLines ?? Number.POSITIVE_INFINITY;
  const displayCapacity = Math.min(heightCapacity, maxLinesCapacity);
  if (displayCapacity === 0) return [];

  const displayed = candidate.allVisualLines.slice(0, displayCapacity);
  const finalLine = displayed.at(-1);
  if (finalLine === undefined) throw new TextRendererInvariantError();
  const truncated =
    candidate.allVisualLines.length > displayCapacity ||
    finalLine.width > node.width;
  if (!truncated) return displayed;

  const prefix = [...finalLine.graphemes];
  let ellipsized: UnplacedLineV1 | undefined;
  while (prefix.length >= 0) {
    const graphemes = [...prefix, "…"];
    const candidateLine = createUnplacedLine(
      context,
      candidate.font,
      graphemes,
      node.letterSpacing,
    );
    if (candidateLine.width <= node.width || prefix.length === 0) {
      ellipsized = candidateLine;
      break;
    }
    prefix.pop();
  }
  if (ellipsized === undefined) throw new TextRendererInvariantError();
  displayed[displayed.length - 1] = ellipsized;
  return displayed;
}

function shrinkCandidates(startPx: number, minPx: number): number[] {
  const latticeCount = Math.floor((startPx - minPx) * 64) + 1;
  if (!Number.isSafeInteger(latticeCount) || latticeCount < 1) {
    throw new TextRendererInvariantError();
  }
  const candidates = Array.from(
    { length: latticeCount },
    (_, index) => startPx - index / 64,
  );
  if (candidates.at(-1) !== minPx) candidates.push(minPx);
  return candidates;
}

function resolveCandidateAndLines(
  context: SceneRendererContext2DV1,
  node: ResolvedTextNodeV1,
  preparedFont: PreparedFontV1,
): { candidate: CandidateLayoutV1; lines: UnplacedLineV1[] } {
  if (node.overflow === "shrink") {
    const minimum = node.minFontSize ?? 1;
    if (minimum > node.fontSize) throw new TextRendererInvariantError();

    let minimumLayout: CandidateLayoutV1 | undefined;
    for (const size of shrinkCandidates(node.fontSize, minimum)) {
      const candidate = createCandidateLayout(
        context,
        node,
        preparedFont,
        size,
      );
      if (size === minimum) minimumLayout = candidate;
      if (candidateFits(candidate, node)) {
        return { candidate, lines: [...candidate.allVisualLines] };
      }
    }
    if (minimumLayout === undefined) throw new TextRendererInvariantError();
    return {
      candidate: minimumLayout,
      lines: clipLines(minimumLayout, node.maxLines),
    };
  }

  const candidate = createCandidateLayout(
    context,
    node,
    preparedFont,
    node.fontSize,
  );
  return {
    candidate,
    lines:
      node.overflow === "ellipsis"
        ? ellipsisLines(context, candidate, node)
        : clipLines(candidate, node.maxLines),
  };
}

function placeLines(
  node: ResolvedTextNodeV1,
  candidate: CandidateLayoutV1,
  lines: readonly UnplacedLineV1[],
): TextLayoutV1 {
  const textBlockHeightPx = blockHeight(candidate, lines.length);
  const blockTopPx =
    node.verticalAlign === "top"
      ? 0
      : node.verticalAlign === "middle"
        ? (node.height - textBlockHeightPx) / 2
        : node.height - textBlockHeightPx;
  const firstBaselinePx = blockTopPx + candidate.ascentPx;

  const placedLines = lines.map((line, index): TextVisualLineLayoutV1 => {
    const x =
      node.textAlign === "left"
        ? 0
        : node.textAlign === "center"
          ? (node.width - line.width) / 2
          : node.width - line.width;
    return {
      ...line,
      x,
      baselineY: firstBaselinePx + index * candidate.lineAdvancePx,
    };
  });

  const finalLine = placedLines.at(-1);
  const caret =
    node.cursorVisible && finalLine !== undefined
      ? {
          x: finalLine.x + finalLine.width,
          y: finalLine.baselineY - candidate.ascentPx,
          width: 1 as const,
          height: candidate.effectiveFontSize,
        }
      : null;

  return {
    effectiveFontSize: candidate.effectiveFontSize,
    font: candidate.font,
    ascentPx: candidate.ascentPx,
    descentPx: candidate.descentPx,
    lineAdvancePx: candidate.lineAdvancePx,
    textBlockHeightPx,
    lines: placedLines,
    caret,
  };
}

export function layoutTextNodeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedTextNodeV1,
  preparedFont: PreparedFontV1,
  path: RendererPathV1,
): SceneRendererResultV1<TextLayoutV1> {
  if (!isTextNodeStateValid(node) || !isPreparedFontValid(preparedFont)) {
    return invariantAt(path);
  }

  try {
    const { candidate, lines } = resolveCandidateAndLines(
      context,
      node,
      preparedFont,
    );
    return rendererSuccessV1(placeLines(node, candidate, lines));
  } catch (error) {
    return error instanceof UnsupportedTextEnvironmentError
      ? rendererFailureV1("unsupported_canvas_environment")
      : invariantAt(path);
  }
}

export function drawTextLayoutV1(
  context: SceneRendererContext2DV1,
  node: ResolvedTextNodeV1,
  layout: TextLayoutV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  try {
    context.fillStyle = node.color;
    for (const line of layout.lines) {
      if (line.graphemes.length === 0) continue;
      if (node.letterSpacing === 0) {
        installTextState(context, layout.font);
        context.fillText(line.text, line.x, line.baselineY);
        continue;
      }

      let cursorX = line.x;
      for (const [index, grapheme] of line.graphemes.entries()) {
        installTextState(context, layout.font);
        context.fillText(grapheme, cursorX, line.baselineY);
        installTextState(context, layout.font);
        const glyphWidth = context.measureText(grapheme).width;
        if (!Number.isFinite(glyphWidth) || glyphWidth < 0) {
          throw new UnsupportedTextEnvironmentError();
        }
        cursorX +=
          glyphWidth +
          (index < line.graphemes.length - 1 ? node.letterSpacing : 0);
      }
    }

    if (layout.caret !== null) {
      context.fillStyle = node.color;
      context.fillRect(
        layout.caret.x,
        layout.caret.y,
        layout.caret.width,
        layout.caret.height,
      );
    }
    return rendererSuccessV1(undefined);
  } catch (error) {
    return error instanceof UnsupportedTextEnvironmentError
      ? rendererFailureV1("unsupported_canvas_environment")
      : invariantAt(path);
  }
}

export function renderTextNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedTextNodeV1,
  preparedFont: PreparedFontV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const isolated = withCanvasStateV1(context, () => {
    const layout = layoutTextNodeV1(context, node, preparedFont, path);
    if (!layout.ok) return layout;
    const clip = clipLocalRectV1(context, node.width, node.height, path);
    if (!clip.ok) return clip;
    return drawTextLayoutV1(context, node, layout.value, path);
  });

  if (!isolated.ok) return invariantAt(path);
  return isolated.value;
}
