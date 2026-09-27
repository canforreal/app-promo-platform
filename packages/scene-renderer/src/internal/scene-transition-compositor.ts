import type { ResolvedTransitionV1 } from "@app-promo/template-engine";

import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { withCanvasStateV1 } from "./canvas-state.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

type RendererPathV1 = ReadonlyArray<string | number>;

export const MAX_TRANSITION_BLUR_PX_V1 = 20;

export interface CompositeSceneSurfacesInputV1 {
  destinationSurface: SceneRendererCanvasSurfaceV1;
  sceneSurfaces: readonly SceneRendererCanvasSurfaceV1[];
  transition: ResolvedTransitionV1 | null;
  width: number;
  height: number;
  path: RendererPathV1;
}

interface SceneDrawStateV1 {
  alpha: number;
  filter: string;
  transform: readonly [number, number, number, number, number, number];
  clip?: readonly [number, number, number, number];
}

function invariantAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function isPositiveCanvasDimension(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

function surfaceMatchesDimensions(
  surface: SceneRendererCanvasSurfaceV1,
  width: number,
  height: number,
): boolean {
  return (
    surface !== null &&
    typeof surface === "object" &&
    surface.canvas !== null &&
    typeof surface.canvas === "object" &&
    surface.context !== null &&
    typeof surface.context === "object" &&
    surface.context.canvas === surface.canvas &&
    surface.canvas.width === width &&
    surface.canvas.height === height
  );
}

function inputIsValid(input: CompositeSceneSurfacesInputV1): boolean {
  try {
    const { destinationSurface, sceneSurfaces, transition, width, height } =
      input;
    if (
      !isPositiveCanvasDimension(width) ||
      !isPositiveCanvasDimension(height) ||
      !surfaceMatchesDimensions(destinationSurface, width, height)
    ) {
      return false;
    }

    const expectedSceneCount = transition === null ? 1 : 2;
    if (sceneSurfaces.length !== expectedSceneCount) return false;
    if (
      sceneSurfaces.some(
        (surface) => !surfaceMatchesDimensions(surface, width, height),
      )
    ) {
      return false;
    }

    if (transition === null) return true;
    return (
      Number.isFinite(transition.easedProgress) &&
      transition.easedProgress >= 0 &&
      transition.easedProgress <= 1
    );
  } catch {
    return false;
  }
}

function drawSceneSurfaceV1(
  context: SceneRendererContext2DV1,
  surface: SceneRendererCanvasSurfaceV1,
  state: SceneDrawStateV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const isolated = withCanvasStateV1(context, () => {
    context.setTransform(...state.transform);
    context.globalAlpha = state.alpha;
    context.filter = state.filter;
    context.globalCompositeOperation = "source-over";
    if (state.clip !== undefined) {
      context.beginPath();
      context.rect(...state.clip);
      context.clip();
    }
    context.drawImage(surface.canvas, 0, 0);
  });
  return isolated.ok ? rendererSuccessV1(undefined) : invariantAt(path);
}

function identityState(alpha = 1, filter = "none"): SceneDrawStateV1 {
  return { alpha, filter, transform: [1, 0, 0, 1, 0, 0] };
}

function translatedState(x: number): SceneDrawStateV1 {
  return { alpha: 1, filter: "none", transform: [1, 0, 0, 1, x, 0] };
}

function centeredScaleState(
  scale: number,
  alpha: number,
  width: number,
  height: number,
): SceneDrawStateV1 {
  const centerX = width / 2;
  const centerY = height / 2;
  return {
    alpha,
    filter: "none",
    transform: [
      scale,
      0,
      0,
      scale,
      centerX * (1 - scale),
      centerY * (1 - scale),
    ],
  };
}

function blurFilter(blurPx: number): string {
  return blurPx === 0 ? "none" : `blur(${blurPx}px)`;
}

function drawPairV1(
  context: SceneRendererContext2DV1,
  sceneSurfaces: readonly SceneRendererCanvasSurfaceV1[],
  fromState: SceneDrawStateV1,
  toState: SceneDrawStateV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const from = drawSceneSurfaceV1(context, sceneSurfaces[0]!, fromState, path);
  if (!from.ok) return from;
  return drawSceneSurfaceV1(context, sceneSurfaces[1]!, toState, path);
}

export function compositeSceneSurfacesV1({
  destinationSurface,
  sceneSurfaces,
  transition,
  width,
  height,
  path,
}: CompositeSceneSurfacesInputV1): SceneRendererResultV1<void> {
  const input = {
    destinationSurface,
    sceneSurfaces,
    transition,
    width,
    height,
    path,
  };
  if (!inputIsValid(input)) return invariantAt(path);

  const context = destinationSurface.context;
  if (transition === null) {
    return drawSceneSurfaceV1(
      context,
      sceneSurfaces[0]!,
      identityState(),
      path,
    );
  }

  const p = transition.easedProgress;
  switch (transition.type) {
    case "fade":
      return drawPairV1(
        context,
        sceneSurfaces,
        identityState(1 - p),
        identityState(p),
        path,
      );
    case "slide":
      return drawPairV1(
        context,
        sceneSurfaces,
        identityState(),
        translatedState((1 - p) * width),
        path,
      );
    case "push":
      return drawPairV1(
        context,
        sceneSurfaces,
        translatedState(-p * width),
        translatedState((1 - p) * width),
        path,
      );
    case "wipe":
      return drawPairV1(
        context,
        sceneSurfaces,
        identityState(),
        {
          ...identityState(),
          clip: [0, 0, p * width, height],
        },
        path,
      );
    case "zoom":
      return drawPairV1(
        context,
        sceneSurfaces,
        centeredScaleState(1 - 0.05 * p, 1 - p, width, height),
        centeredScaleState(1.05 - 0.05 * p, p, width, height),
        path,
      );
    case "blur": {
      const fromBlurPx = MAX_TRANSITION_BLUR_PX_V1 * p;
      const toBlurPx = MAX_TRANSITION_BLUR_PX_V1 * (1 - p);
      return drawPairV1(
        context,
        sceneSurfaces,
        identityState(1 - p, blurFilter(fromBlurPx)),
        identityState(p, blurFilter(toBlurPx)),
        path,
      );
    }
  }
  return invariantAt(path);
}
