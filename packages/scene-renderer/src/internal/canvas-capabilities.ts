const REQUIRED_CONTEXT_METHODS = [
  "arc",
  "beginPath",
  "clearRect",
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
  "restore",
  "save",
  "setTransform",
  "stroke",
  "strokeRect",
] as const;

function isObject(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null;
}

export function hasRequiredCanvasCapabilitiesV1(context: unknown): boolean {
  if (!isObject(context)) return false;
  try {
    for (const method of REQUIRED_CONTEXT_METHODS) {
      if (typeof context[method] !== "function") return false;
    }

    return (
      "filter" in context &&
      typeof Intl.Segmenter === "function" &&
      typeof AbortSignal === "function"
    );
  } catch {
    return false;
  }
}
