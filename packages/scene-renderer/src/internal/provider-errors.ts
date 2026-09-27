import type {
  SceneRendererErrorCodeV1,
  SceneRendererProviderResultV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

export type ProviderOperationV1 =
  "prepareImage" | "prepareVideoFrame" | "prepareFont" | "prepareDevice";

type ProviderFailureReasonV1 = Extract<
  SceneRendererProviderResultV1<never>,
  { ok: false }
>["reason"];

const PROVIDER_ERROR_CODES: Readonly<
  Record<
    ProviderOperationV1,
    Readonly<
      Record<ProviderFailureReasonV1 | "unexpected", SceneRendererErrorCodeV1>
    >
  >
> = {
  prepareImage: {
    unavailable: "resource_unavailable",
    not_ready: "resource_unavailable",
    type_mismatch: "resource_type_mismatch",
    unsafe_resource: "resource_unavailable",
    unexpected: "resource_unavailable",
  },
  prepareVideoFrame: {
    unavailable: "video_frame_unavailable",
    not_ready: "video_frame_unavailable",
    type_mismatch: "resource_type_mismatch",
    unsafe_resource: "resource_unavailable",
    unexpected: "video_frame_unavailable",
  },
  prepareFont: {
    unavailable: "font_unavailable",
    not_ready: "font_unavailable",
    type_mismatch: "resource_type_mismatch",
    unsafe_resource: "resource_unavailable",
    unexpected: "font_unavailable",
  },
  prepareDevice: {
    unavailable: "resource_unavailable",
    not_ready: "resource_unavailable",
    type_mismatch: "resource_type_mismatch",
    unsafe_resource: "resource_unavailable",
    unexpected: "resource_unavailable",
  },
};

function isAborted(signal: AbortSignal | undefined): boolean {
  return signal?.aborted === true;
}

function isObject(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null;
}

function hasExactKeys(
  value: Record<PropertyKey, unknown>,
  keys: string[],
): boolean {
  try {
    const actual = Object.keys(value).sort();
    return (
      actual.length === keys.length &&
      actual.every((key, index) => key === keys[index])
    );
  } catch {
    return false;
  }
}

function isProviderFailureReason(
  value: unknown,
): value is ProviderFailureReasonV1 {
  return (
    value === "unavailable" ||
    value === "not_ready" ||
    value === "type_mismatch" ||
    value === "unsafe_resource"
  );
}

export function mapProviderFailureV1<T = never>(
  operation: ProviderOperationV1,
  reason: ProviderFailureReasonV1 | "unexpected",
  path: Array<string | number>,
  cancelled: boolean,
): SceneRendererResultV1<T> {
  if (cancelled) return rendererFailureV1("render_cancelled");
  return rendererFailureV1(PROVIDER_ERROR_CODES[operation][reason], path);
}

export async function invokeProviderOperationV1<T>(
  operation: ProviderOperationV1,
  path: Array<string | number>,
  signal: AbortSignal | undefined,
  invoke: () => Promise<SceneRendererProviderResultV1<T>>,
  checkBeforeInvoke = true,
): Promise<SceneRendererResultV1<T>> {
  if (checkBeforeInvoke && isAborted(signal)) {
    return rendererFailureV1("render_cancelled");
  }

  let providerResult: unknown;
  try {
    providerResult = await invoke();
  } catch {
    return mapProviderFailureV1(
      operation,
      "unexpected",
      path,
      isAborted(signal),
    );
  }

  try {
    if (isAborted(signal)) {
      return rendererFailureV1("render_cancelled");
    }
    if (!isObject(providerResult)) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const ok = providerResult.ok;
    if (typeof ok !== "boolean") {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    if (ok) {
      if (!hasExactKeys(providerResult, ["ok", "value"])) {
        return rendererFailureV1("resource_type_mismatch", path);
      }
      const value = providerResult.value as T;
      return rendererSuccessV1(value);
    }
    if (!hasExactKeys(providerResult, ["ok", "reason"])) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const reason = providerResult.reason;
    if (!isProviderFailureReason(reason)) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    return mapProviderFailureV1(operation, reason, path, false);
  } catch {
    return rendererFailureV1("resource_type_mismatch", path);
  }
}
