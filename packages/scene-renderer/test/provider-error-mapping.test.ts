import { describe, expect, it } from "vitest";

import {
  invokeProviderOperationV1,
  mapProviderFailureV1,
  type ProviderOperationV1,
} from "../src/internal/provider-errors.js";

const path = ["activeScenes", 1, "layers", 2, "source"];
const reasons = [
  "unavailable",
  "not_ready",
  "type_mismatch",
  "unsafe_resource",
] as const;
const matrix = {
  prepareImage: [
    "resource_unavailable",
    "resource_unavailable",
    "resource_type_mismatch",
    "resource_unavailable",
  ],
  prepareVideoFrame: [
    "video_frame_unavailable",
    "video_frame_unavailable",
    "resource_type_mismatch",
    "resource_unavailable",
  ],
  prepareFont: [
    "font_unavailable",
    "font_unavailable",
    "resource_type_mismatch",
    "resource_unavailable",
  ],
  prepareDevice: [
    "resource_unavailable",
    "resource_unavailable",
    "resource_type_mismatch",
    "resource_unavailable",
  ],
} as const satisfies Record<ProviderOperationV1, readonly string[]>;

describe("provider failure mapping", () => {
  for (const operation of Object.keys(matrix) as ProviderOperationV1[]) {
    it.each(reasons)(`${operation} maps %s exactly`, (reason) => {
      const index = reasons.indexOf(reason);
      expect(mapProviderFailureV1(operation, reason, path, false)).toEqual({
        ok: false,
        error: {
          code: matrix[operation][index],
          path,
          message: expect.any(String),
        },
      });
    });
  }

  it("preserves numeric graph indexes and clones the supplied path", () => {
    const supplied = [...path];
    const result = mapProviderFailureV1(
      "prepareImage",
      "unavailable",
      supplied,
      false,
    );
    supplied[1] = 99;
    expect(result).toMatchObject({
      error: { path: ["activeScenes", 1, "layers", 2, "source"] },
    });
  });

  it("lets observed cancellation override operation and reason", () => {
    expect(
      mapProviderFailureV1("prepareFont", "type_mismatch", path, true),
    ).toEqual({
      ok: false,
      error: {
        code: "render_cancelled",
        path: null,
        message: "Rendering was cancelled.",
      },
    });
  });

  it.each([
    ["prepareImage", "resource_unavailable"],
    ["prepareVideoFrame", "video_frame_unavailable"],
    ["prepareFont", "font_unavailable"],
    ["prepareDevice", "resource_unavailable"],
  ] as const)(
    "contains unexpected %s rejection safely",
    async (operation, code) => {
      const result = await invokeProviderOperationV1(
        operation,
        path,
        undefined,
        async () => {
          throw new Error("secret=https://private.example/token");
        },
      );
      expect(result).toEqual({
        ok: false,
        error: { code, path, message: expect.any(String) },
      });
      expect(JSON.stringify(result)).not.toContain("private.example");
      expect(JSON.stringify(result)).not.toContain("secret=");
    },
  );

  it("maps a signal aborted during rejection to cancellation", async () => {
    const controller = new AbortController();
    const result = await invokeProviderOperationV1(
      "prepareVideoFrame",
      path,
      controller.signal,
      async () => {
        controller.abort();
        throw new Error("provider abort detail");
      },
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "render_cancelled", path: null },
    });
  });

  it.each([
    null,
    { ok: false, reason: "unknown" },
    { ok: false, reason: "unavailable", detail: "private" },
    { ok: true, value: "valid", debug: true },
  ])("fails malformed provider result closed: %#", async (providerResult) => {
    const result = await invokeProviderOperationV1(
      "prepareImage",
      path,
      undefined,
      async () => providerResult as never,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "resource_type_mismatch", path },
    });
    expect(JSON.stringify(result)).not.toContain("private");
  });

  it("contains hostile provider-result getters and thenables", async () => {
    const hostileResult = new Proxy(
      { ok: true, value: "private" },
      {
        get(target, property, receiver) {
          if (property === "ok") throw new Error("private getter");
          return Reflect.get(target, property, receiver);
        },
      },
    );
    const hostileThenable = Object.create(null) as {
      then?: unknown;
    };
    Object.defineProperty(hostileThenable, "then", {
      get() {
        throw new Error("private then getter");
      },
    });

    await expect(
      invokeProviderOperationV1(
        "prepareImage",
        path,
        undefined,
        async () => hostileResult as never,
      ),
    ).resolves.toMatchObject({
      ok: false,
      error: { code: "resource_type_mismatch", path },
    });
    await expect(
      invokeProviderOperationV1(
        "prepareImage",
        path,
        undefined,
        () => hostileThenable as never,
      ),
    ).resolves.toMatchObject({
      ok: false,
      error: { code: "resource_unavailable", path },
    });
  });

  it("snapshots a hostile provider result before canonical mapping", async () => {
    let reasonReads = 0;
    const changingResult = {
      ok: false,
      get reason() {
        reasonReads += 1;
        return reasonReads === 1 ? "unavailable" : "private_invalid_reason";
      },
    };

    await expect(
      invokeProviderOperationV1(
        "prepareImage",
        path,
        undefined,
        async () => changingResult as never,
      ),
    ).resolves.toEqual({
      ok: false,
      error: {
        code: "resource_unavailable",
        path,
        message: "A required resource is unavailable.",
      },
    });
    expect(reasonReads).toBe(1);
  });
});
