import { describe, expect, expectTypeOf, it } from "vitest";

import type {
  PreparedDeviceAssetV1,
  PreparedFontV1,
  PreparedImageV1,
  PreparedVideoFrameRequestV1,
  PreparedVideoFrameV1,
  SceneRendererProviderResultV1,
  SceneRendererResourceProviderV1,
} from "../src/index.js";

const imageSource = {
  source: "runtimeMedia",
  media: { mediaId: "image-main", mediaType: "image" },
} as const;
const fontRef = {
  source: "catalog",
  fontId: "font-main",
  version: "1.0.0",
} as const;
const deviceRef = {
  dependencyId: "device-pack",
  resourceId: "phone-main",
  version: "1.0.0",
} as const;
const image: PreparedImageV1 = {
  drawable: {} as CanvasImageSource,
  intrinsicWidth: 100,
  intrinsicHeight: 200,
  originClean: true,
  mediaType: "image",
};

describe("Task 2 resource provider contract", () => {
  it("contains exactly the four canonical asynchronous operations", async () => {
    const provider: SceneRendererResourceProviderV1 = {
      async prepareImage(source, signal) {
        expect(source).toBe(imageSource);
        expect(signal).toBeUndefined();
        return { ok: true, value: image };
      },
      async prepareVideoFrame(request, signal) {
        expect(signal).toBeUndefined();
        return {
          ok: true,
          value: {
            ...image,
            mediaType: "video",
            resolvedPlaybackMs: request.requestedPlaybackMs,
          },
        };
      },
      async prepareFont(font, signal) {
        expect(font).toBe(fontRef);
        expect(signal).toBeUndefined();
        return { ok: true, value: { cssFamily: "PromoFixture", ready: true } };
      },
      async prepareDevice(device, signal) {
        expect(device).toBe(deviceRef);
        expect(signal).toBeUndefined();
        return {
          ok: true,
          value: {
            frameDrawable: image,
            screen: {
              xRatio: 0.1,
              yRatio: 0.1,
              widthRatio: 0.8,
              heightRatio: 0.8,
              cornerRadiusRatio: 0.1,
            },
          },
        };
      },
    };

    expect(Object.keys(provider).sort()).toEqual([
      "prepareDevice",
      "prepareFont",
      "prepareImage",
      "prepareVideoFrame",
    ]);
    await expect(provider.prepareImage(imageSource)).resolves.toMatchObject({
      ok: true,
    });
    await expect(provider.prepareFont(fontRef)).resolves.toMatchObject({
      ok: true,
    });
    await expect(provider.prepareDevice(deviceRef)).resolves.toMatchObject({
      ok: true,
    });
  });

  it("copies resolved video request fields without timing recomputation", async () => {
    const request: PreparedVideoFrameRequestV1 = {
      source: {
        ...imageSource,
        media: { ...imageSource.media, mediaType: "video" },
      },
      requestedPlaybackMs: 125.5,
      loop: true,
      muted: false,
    };
    let received: PreparedVideoFrameRequestV1 | undefined;
    const provider = {
      prepareVideoFrame: async (value: PreparedVideoFrameRequestV1) => {
        received = value;
        return {
          ok: false,
          reason: "not_ready",
        } satisfies SceneRendererProviderResultV1<PreparedVideoFrameV1>;
      },
    };
    await provider.prepareVideoFrame(request);
    expect(received).toBe(request);
    expect(received).toEqual(request);
  });

  it("keeps the provider reason union exact", () => {
    type Failure = Extract<SceneRendererProviderResultV1<never>, { ok: false }>;
    expectTypeOf<Failure["reason"]>().toEqualTypeOf<
      "unavailable" | "not_ready" | "type_mismatch" | "unsafe_resource"
    >();
    expectTypeOf<PreparedFontV1>().toMatchTypeOf<{
      cssFamily: string;
      ready: true;
    }>();
    expectTypeOf<PreparedDeviceAssetV1>().toHaveProperty("frameDrawable");
  });
});
