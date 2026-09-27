import type { SceneRendererTemporarySurfaceV1 } from "../public-contracts.js";

function isThenable(value: unknown): boolean {
  if (
    (typeof value !== "object" && typeof value !== "function") ||
    value === null
  ) {
    return false;
  }
  try {
    return typeof (value as { then?: unknown }).then === "function";
  } catch {
    return true;
  }
}

function consumeThenable(value: unknown): void {
  try {
    void Promise.resolve(value).catch(() => undefined);
  } catch {
    // Cleanup failures remain contained at the public renderer boundary.
  }
}

export function releaseTemporarySurfacesV1(
  acquired: readonly SceneRendererTemporarySurfaceV1[],
): boolean {
  let failed = false;
  for (let index = acquired.length - 1; index >= 0; index -= 1) {
    const surface = acquired[index];
    if (surface === undefined) continue;
    try {
      const result: unknown = surface.release();
      if (result !== undefined) {
        if (isThenable(result)) consumeThenable(result);
        failed = true;
      }
    } catch {
      failed = true;
    }
  }
  return failed;
}
