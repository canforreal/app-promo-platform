import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererContext2DV1,
  SceneRendererTemporarySurfaceV1,
} from "../src/index.js";

interface RecordedState {
  direction: CanvasDirection;
  fillStyle: string | CanvasGradient | CanvasPattern;
  filter: string;
  font: string;
  globalAlpha: number;
  globalCompositeOperation: string;
  lineCap: CanvasLineCap;
  lineJoin: CanvasLineJoin;
  lineWidth: number;
  shadowBlur: number;
  shadowColor: string;
  shadowOffsetX: number;
  shadowOffsetY: number;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  transform: number[];
}

export interface FakeCanvasContext {
  canvas: { width: number; height: number };
  commands: Array<{ name: string; args: unknown[] }>;
  direction: CanvasDirection;
  fillStyle: string | CanvasGradient | CanvasPattern;
  filter: string;
  font: string;
  globalAlpha: number;
  globalCompositeOperation: string;
  lineCap: CanvasLineCap;
  lineJoin: CanvasLineJoin;
  lineWidth: number;
  shadowBlur: number;
  shadowColor: string;
  shadowOffsetX: number;
  shadowOffsetY: number;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  transform: number[];
  save(): void;
  restore(): void;
  setTransform(...values: number[]): void;
  clearRect(...values: number[]): void;
  [key: string]: unknown;
}

const NOOP_METHODS = [
  "arc",
  "beginPath",
  "clip",
  "closePath",
  "drawImage",
  "ellipse",
  "fill",
  "fillRect",
  "fillText",
  "lineTo",
  "measureText",
  "moveTo",
  "quadraticCurveTo",
  "rect",
  "stroke",
  "strokeRect",
] as const;

export function createFakeSurface(
  width = 100,
  height = 50,
): {
  context: FakeCanvasContext;
  surface: SceneRendererTemporarySurfaceV1;
} {
  const canvas = { width, height };
  const states: RecordedState[] = [];
  const context: FakeCanvasContext = {
    canvas,
    commands: [],
    direction: "inherit",
    fillStyle: "#000000",
    filter: "blur(2px)",
    font: "10px sans-serif",
    globalAlpha: 0.5,
    globalCompositeOperation: "multiply",
    lineCap: "round",
    lineJoin: "round",
    lineWidth: 7,
    shadowBlur: 9,
    shadowColor: "rgba(1, 2, 3, 0.4)",
    shadowOffsetX: 4,
    shadowOffsetY: 5,
    strokeStyle: "#ffffff",
    textAlign: "start",
    textBaseline: "alphabetic",
    transform: [2, 0, 0, 2, 10, 20],
    save() {
      this.commands.push({ name: "save", args: [] });
      states.push({
        direction: this.direction,
        fillStyle: this.fillStyle,
        filter: this.filter,
        font: this.font,
        globalAlpha: this.globalAlpha,
        globalCompositeOperation: this.globalCompositeOperation,
        lineCap: this.lineCap,
        lineJoin: this.lineJoin,
        lineWidth: this.lineWidth,
        shadowBlur: this.shadowBlur,
        shadowColor: this.shadowColor,
        shadowOffsetX: this.shadowOffsetX,
        shadowOffsetY: this.shadowOffsetY,
        strokeStyle: this.strokeStyle,
        textAlign: this.textAlign,
        textBaseline: this.textBaseline,
        transform: [...this.transform],
      });
    },
    restore() {
      this.commands.push({ name: "restore", args: [] });
      const state = states.pop();
      if (state === undefined) throw new Error("unbalanced restore");
      this.direction = state.direction;
      this.fillStyle = state.fillStyle;
      this.filter = state.filter;
      this.font = state.font;
      this.globalAlpha = state.globalAlpha;
      this.globalCompositeOperation = state.globalCompositeOperation;
      this.lineCap = state.lineCap;
      this.lineJoin = state.lineJoin;
      this.lineWidth = state.lineWidth;
      this.shadowBlur = state.shadowBlur;
      this.shadowColor = state.shadowColor;
      this.shadowOffsetX = state.shadowOffsetX;
      this.shadowOffsetY = state.shadowOffsetY;
      this.strokeStyle = state.strokeStyle;
      this.textAlign = state.textAlign;
      this.textBaseline = state.textBaseline;
      this.transform = state.transform;
    },
    setTransform(...values: number[]) {
      this.commands.push({ name: "setTransform", args: values });
      this.transform = values;
    },
    clearRect(...values: number[]) {
      this.commands.push({ name: "clearRect", args: values });
    },
  };

  for (const method of NOOP_METHODS) {
    context[method] = (...args: unknown[]) => {
      context.commands.push({ name: method, args });
      return method === "measureText" ? { width: 0 } : undefined;
    };
  }

  const surface = {
    canvas,
    context: context as unknown as SceneRendererContext2DV1,
    release() {},
  } as unknown as SceneRendererTemporarySurfaceV1;
  return { context, surface };
}

export function asCanvasSurface(
  surface: SceneRendererTemporarySurfaceV1,
): SceneRendererCanvasSurfaceV1 {
  return surface;
}
