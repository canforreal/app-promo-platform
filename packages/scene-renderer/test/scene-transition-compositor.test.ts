import type { ResolvedTransitionV1 } from "@app-promo/template-engine";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import {
  MAX_TRANSITION_BLUR_PX_V1,
  compositeSceneSurfacesV1,
} from "../src/internal/scene-transition-compositor.js";
import { asCanvasSurface, createFakeSurface } from "./canvas-fixtures.js";

const PATH = ["transition"] as const;

type TransitionTypeV1 = ResolvedTransitionV1["type"];

function transition(
  type: TransitionTypeV1,
  easedProgress: number,
  rawProgress = easedProgress,
): ResolvedTransitionV1 {
  return {
    type,
    fromSceneId: "z-from",
    toSceneId: "a-to",
    rawProgress,
    easedProgress,
  };
}

function compositorFixture(width = 320, height = 180) {
  const destination = createFakeSurface(width, height);
  const from = createFakeSurface(width, height);
  const to = createFakeSurface(width, height);
  const draws: Array<{
    canvas: unknown;
    args: unknown[];
    alpha: number;
    filter: string;
    composite: string;
    transform: number[];
  }> = [];
  destination.context.drawImage = (canvas: unknown, ...args: unknown[]) => {
    destination.context.commands.push({
      name: "drawImage",
      args: [canvas, ...args],
    });
    draws.push({
      canvas,
      args,
      alpha: destination.context.globalAlpha,
      filter: destination.context.filter,
      composite: destination.context.globalCompositeOperation,
      transform: [...destination.context.transform],
    });
  };

  return { destination, from, to, draws, width, height };
}

function composite(
  fixture: ReturnType<typeof compositorFixture>,
  resolvedTransition: ResolvedTransitionV1 | null,
  sceneCount = resolvedTransition === null ? 1 : 2,
) {
  const candidates = [
    fixture.from.surface,
    fixture.to.surface,
    fixture.from.surface,
  ];
  const surfaces = candidates.slice(0, sceneCount);
  return compositeSceneSurfacesV1({
    destinationSurface: asCanvasSurface(fixture.destination.surface),
    sceneSurfaces: surfaces.map(asCanvasSurface),
    transition: resolvedTransition,
    width: fixture.width,
    height: fixture.height,
    path: PATH,
  });
}

describe("Task 8 scene-surface compositor", () => {
  it("composites one supplied completed scene without clearing or lifecycle work", () => {
    const fixture = compositorFixture();
    let releaseCount = 0;
    fixture.from.surface.release = () => {
      releaseCount += 1;
    };

    expect(composite(fixture, null)).toEqual({ ok: true, value: undefined });
    expect(fixture.draws).toEqual([
      {
        canvas: fixture.from.surface.canvas,
        args: [0, 0],
        alpha: 1,
        filter: "none",
        composite: "source-over",
        transform: [1, 0, 0, 1, 0, 0],
      },
    ]);
    expect(
      fixture.destination.context.commands.some(
        (command) => command.name === "clearRect",
      ),
    ).toBe(false);
    expect(releaseCount).toBe(0);
  });

  it.each([
    [null, 0],
    [null, 2],
    [transition("fade", 0.5), 1],
    [transition("fade", 0.5), 3],
  ] as const)("rejects invalid scene count %#", (resolvedTransition, count) => {
    const fixture = compositorFixture();
    expect(composite(fixture, resolvedTransition, count)).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...PATH] },
    });
    expect(fixture.destination.context.commands).toEqual([]);
  });

  it("rejects destination or scene dimension mismatch without drawing", () => {
    const fixture = compositorFixture();
    fixture.to.surface.canvas.width += 1;
    expect(composite(fixture, transition("fade", 0.5))).toMatchObject({
      ok: false,
      error: { path: [...PATH] },
    });
    expect(fixture.destination.context.commands).toEqual([]);

    fixture.to.surface.canvas.width -= 1;
    fixture.destination.surface.canvas.height += 1;
    expect(composite(fixture, null)).toMatchObject({
      ok: false,
      error: { path: [...PATH] },
    });
    expect(fixture.destination.context.commands).toEqual([]);
  });

  it("contains hostile surface-property failures without exposing details", () => {
    const fixture = compositorFixture();
    Object.defineProperty(fixture.from.surface.canvas, "width", {
      get() {
        throw new Error("private-surface-detail");
      },
    });
    const result = composite(fixture, null);
    expect(result).toEqual({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: [...PATH],
        message: "The renderer could not complete safely.",
      },
    });
    expect(JSON.stringify(result)).not.toContain("private-surface-detail");
    expect(fixture.destination.context.commands).toEqual([]);
  });

  it.each([0, 0.25, 0.5, 0.999, 1])(
    "uses exact fade alphas and from/to order at p=%s",
    (p) => {
      const fixture = compositorFixture();
      expect(composite(fixture, transition("fade", p, 1 - p))).toEqual({
        ok: true,
        value: undefined,
      });
      expect(fixture.draws.map((draw) => draw.canvas)).toEqual([
        fixture.from.surface.canvas,
        fixture.to.surface.canvas,
      ]);
      expect(fixture.draws.map((draw) => draw.alpha)).toEqual([1 - p, p]);
      expect(fixture.draws.map((draw) => draw.transform)).toEqual([
        [1, 0, 0, 1, 0, 0],
        [1, 0, 0, 1, 0, 0],
      ]);
      expect(fixture.draws.map((draw) => draw.filter)).toEqual([
        "none",
        "none",
      ]);
    },
  );

  it("slides the incoming scene from the right without moving or fading from", () => {
    const fixture = compositorFixture(301, 179);
    expect(composite(fixture, transition("slide", 0.25))).toEqual({
      ok: true,
      value: undefined,
    });
    expect(fixture.draws.map((draw) => draw.transform)).toEqual([
      [1, 0, 0, 1, 0, 0],
      [1, 0, 0, 1, 225.75, 0],
    ]);
    expect(fixture.draws.map((draw) => draw.alpha)).toEqual([1, 1]);
  });

  it("pushes both scenes leftward with exact translations", () => {
    const fixture = compositorFixture(301, 179);
    expect(composite(fixture, transition("push", 0.25))).toEqual({
      ok: true,
      value: undefined,
    });
    expect(fixture.draws.map((draw) => draw.transform)).toEqual([
      [1, 0, 0, 1, -75.25, 0],
      [1, 0, 0, 1, 225.75, 0],
    ]);
    expect(fixture.draws.map((draw) => draw.alpha)).toEqual([1, 1]);
  });

  it.each([0, 0.4, 0.999])(
    "wipes destination left-to-right with one isolated clip at p=%s",
    (p) => {
      const fixture = compositorFixture(300, 175);
      expect(composite(fixture, transition("wipe", p))).toEqual({
        ok: true,
        value: undefined,
      });
      expect(fixture.draws.map((draw) => draw.canvas)).toEqual([
        fixture.from.surface.canvas,
        fixture.to.surface.canvas,
      ]);
      expect(fixture.draws.map((draw) => draw.alpha)).toEqual([1, 1]);
      expect(
        fixture.destination.context.commands.map((command) => command.name),
      ).toEqual([
        "save",
        "setTransform",
        "drawImage",
        "restore",
        "save",
        "setTransform",
        "beginPath",
        "rect",
        "clip",
        "drawImage",
        "restore",
      ]);
      expect(
        fixture.destination.context.commands.find(
          (command) => command.name === "rect",
        ),
      ).toEqual({ name: "rect", args: [0, 0, p * 300, 175] });
    },
  );

  it("zooms both scenes around the exact logical canvas center", () => {
    const fixture = compositorFixture(300, 180);
    expect(composite(fixture, transition("zoom", 0.4))).toEqual({
      ok: true,
      value: undefined,
    });
    expect(fixture.draws).toMatchObject([
      {
        alpha: 0.6,
        transform: [0.98, 0, 0, 0.98, 3.0000000000000027, 1.8000000000000016],
      },
      {
        alpha: 0.4,
        transform: [1.03, 0, 0, 1.03, -4.5000000000000036, -2.7000000000000024],
      },
    ]);
  });

  it.each([
    [0, "none", "blur(20px)", 1, 0],
    [0.25, "blur(5px)", "blur(15px)", 0.75, 0.25],
    [1, "blur(20px)", "none", 0, 1],
  ] as const)(
    "uses exact whole-scene blur and alpha formulas at p=%s",
    (p, fromFilter, toFilter, fromAlpha, toAlpha) => {
      const fixture = compositorFixture();
      expect(MAX_TRANSITION_BLUR_PX_V1).toBe(20);
      expect(composite(fixture, transition("blur", p))).toEqual({
        ok: true,
        value: undefined,
      });
      expect(
        fixture.draws.map(({ filter, alpha }) => ({ filter, alpha })),
      ).toEqual([
        { filter: fromFilter, alpha: fromAlpha },
        { filter: toFilter, alpha: toAlpha },
      ]);
      expect(fixture.draws.map((draw) => draw.transform)).toEqual([
        [1, 0, 0, 1, 0, 0],
        [1, 0, 0, 1, 0, 0],
      ]);
    },
  );

  it("uses easedProgress only and preserves supplied from/to order", () => {
    const fixture = compositorFixture(400, 200);
    expect(composite(fixture, transition("slide", 0.25, 0.9))).toEqual({
      ok: true,
      value: undefined,
    });
    expect(fixture.draws.map((draw) => draw.canvas)).toEqual([
      fixture.from.surface.canvas,
      fixture.to.surface.canvas,
    ]);
    expect(fixture.draws[1]?.transform).toEqual([1, 0, 0, 1, 300, 0]);
  });

  it("renders the destination scene through the no-transition endpoint path", () => {
    const fixture = compositorFixture();
    const destinationScene = fixture.to.surface;
    const result = compositeSceneSurfacesV1({
      destinationSurface: asCanvasSurface(fixture.destination.surface),
      sceneSurfaces: [asCanvasSurface(destinationScene)],
      transition: null,
      width: fixture.width,
      height: fixture.height,
      path: PATH,
    });
    expect(result).toEqual({ ok: true, value: undefined });
    expect(fixture.draws[0]?.canvas).toBe(destinationScene.canvas);
  });

  it("does not leak wipe clip, blur filter, zoom transform, or composite state", () => {
    const fixture = compositorFixture();
    const prior = {
      alpha: fixture.destination.context.globalAlpha,
      filter: fixture.destination.context.filter,
      composite: fixture.destination.context.globalCompositeOperation,
      transform: [...fixture.destination.context.transform],
    };

    for (const resolvedTransition of [
      transition("wipe", 0.5),
      transition("blur", 0.5),
      transition("zoom", 0.5),
    ]) {
      expect(composite(fixture, resolvedTransition)).toEqual({
        ok: true,
        value: undefined,
      });
      expect({
        alpha: fixture.destination.context.globalAlpha,
        filter: fixture.destination.context.filter,
        composite: fixture.destination.context.globalCompositeOperation,
        transform: fixture.destination.context.transform,
      }).toEqual(prior);
    }
    expect(composite(fixture, null)).toEqual({ ok: true, value: undefined });
    expect(fixture.draws.at(-1)).toMatchObject({
      alpha: 1,
      filter: "none",
      composite: "source-over",
      transform: [1, 0, 0, 1, 0, 0],
    });
  });

  it.each(["first draw", "second draw", "clip", "restore"])(
    "maps %s failure to a path-safe invariant",
    (failure) => {
      const fixture = compositorFixture();
      let draws = 0;
      if (failure === "clip") {
        fixture.destination.context.clip = () => {
          throw new Error("private-clip-detail");
        };
      } else if (failure === "restore") {
        fixture.destination.context.restore = () => {
          throw new Error("private-restore-detail");
        };
      } else {
        fixture.destination.context.drawImage = () => {
          draws += 1;
          if (failure === "first draw" || draws === 2) {
            throw new Error("private-draw-detail");
          }
        };
      }

      const result = composite(fixture, transition("wipe", 0.5));
      expect(result).toEqual({
        ok: false,
        error: {
          code: "renderer_invariant_violation",
          path: [...PATH],
          message: "The renderer could not complete safely.",
        },
      });
      expect(JSON.stringify(result)).not.toContain("private-");
    },
  );

  it("rejects invalid progress and impossible transition variants before drawing", () => {
    for (const resolvedTransition of [
      transition("fade", Number.NaN),
      transition("fade", -0.01),
      transition("fade", 1.01),
      { ...transition("fade", 0.5), type: "unknown" },
    ]) {
      const fixture = compositorFixture();
      expect(
        composite(
          fixture,
          resolvedTransition as unknown as ResolvedTransitionV1,
        ),
      ).toMatchObject({
        ok: false,
        error: { code: "renderer_invariant_violation", path: [...PATH] },
      });
      expect(fixture.destination.context.commands).toEqual([]);
    }
  });

  it("keeps Task 8 helpers internal and excludes Task 9 mechanisms", () => {
    for (const name of [
      "compositeSceneSurfacesV1",
      "MAX_TRANSITION_BLUR_PX_V1",
      "SceneRendererRenderInputV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }

    const source = readFileSync(
      fileURLToPath(
        new URL(
          "../src/internal/scene-transition-compositor.ts",
          import.meta.url,
        ),
      ),
      "utf8",
    );
    for (const forbidden of [
      /SceneRendererSurfaceFactoryV1/u,
      /\.release\s*\(/u,
      /clearRect/u,
      /prepareImage/u,
      /prepareVideoFrame/u,
      /prepareFont/u,
      /prepareDevice/u,
      /AbortSignal/u,
      /\basync\b/u,
      /\bawait\b/u,
      /\beval\b/u,
      /\bFunction\b/u,
      /\bfetch\s*\(/u,
      /XMLHttpRequest/u,
      /["']node:fs["']/u,
      /\bMath\.random\b/u,
      /\bDate\.now\b/u,
      /\bperformance\.now\b/u,
      /\bdevicePixelRatio\b/u,
      /SceneRendererRenderInputV1/u,
      /renderSceneGraphToCanvasV1/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });
});
