import type {
  SceneRendererContext2DV1,
  SceneRendererTemporarySurfaceV1,
} from "../src/index.js";
import {
  createFakeSurface,
  type FakeCanvasContext,
} from "./canvas-fixtures.js";

export interface CanvasTraceRecordV1 {
  op: string;
  args: unknown[];
}

export interface CanvasSurfaceTraceV1 {
  surface: string;
  commands: CanvasTraceRecordV1[];
}

const STATE_PROPERTIES = new Set([
  "direction",
  "fillStyle",
  "filter",
  "font",
  "globalAlpha",
  "globalCompositeOperation",
  "lineCap",
  "lineJoin",
  "lineWidth",
  "shadowBlur",
  "shadowColor",
  "shadowOffsetX",
  "shadowOffsetY",
  "strokeStyle",
  "textAlign",
  "textBaseline",
]);

export interface CanvasTraceRegistryV1 {
  label(value: object, label: string): void;
  normalize(value: unknown): unknown;
}

export function createCanvasTraceRegistryV1(): CanvasTraceRegistryV1 {
  const labels = new WeakMap<object, string>();
  return {
    label(value, label) {
      labels.set(value, label);
    },
    normalize(value): unknown {
      if (
        value === null ||
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      ) {
        return value;
      }
      if (Array.isArray(value))
        return value.map((item) => this.normalize(item));
      if (typeof value === "object" || typeof value === "function") {
        const label = labels.get(value);
        if (label !== undefined) return label;
      }
      throw new Error("Unlabelled object reached the visual trace.");
    },
  };
}

export function createTraceSurfaceV1(
  label: string,
  width: number,
  height: number,
  registry: CanvasTraceRegistryV1,
): {
  context: FakeCanvasContext;
  surface: SceneRendererTemporarySurfaceV1;
  trace: CanvasSurfaceTraceV1;
} {
  const base = createFakeSurface(width, height);
  const commands: CanvasTraceRecordV1[] = [];
  registry.label(base.surface.canvas, `surface:${label}`);

  base.context.measureText = (text: string) =>
    ({
      width:
        Array.from(
          new Intl.Segmenter("und", { granularity: "grapheme" }).segment(text),
        ).length * 5,
      actualBoundingBoxAscent: 8,
      actualBoundingBoxDescent: 2,
    }) as TextMetrics;

  const proxy = new Proxy(base.context, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (typeof property !== "string" || typeof value !== "function") {
        return value;
      }
      if (property === "measureText") {
        return (...args: unknown[]) => Reflect.apply(value, target, args);
      }
      return (...args: unknown[]) => {
        commands.push({
          op: property,
          args: args.map((argument) => registry.normalize(argument)),
        });
        return Reflect.apply(value, target, args);
      };
    },
    set(target, property, value, receiver) {
      if (typeof property === "string" && STATE_PROPERTIES.has(property)) {
        commands.push({
          op: `set:${property}`,
          args: [registry.normalize(value)],
        });
      }
      return Reflect.set(target, property, value, receiver);
    },
  });

  const surface = {
    canvas: base.surface.canvas,
    context: proxy as unknown as SceneRendererContext2DV1,
    release() {},
  } as SceneRendererTemporarySurfaceV1;
  return {
    context: proxy,
    surface,
    trace: { surface: label, commands },
  };
}
