import { describe, expect, it } from "vitest";

import type {
  BrowserPreviewDeviceIdentityV1,
  BrowserPreviewFontIdentityV1,
  BrowserPreviewMediaIdentityV1,
  BrowserPreviewResourceEnvironmentV1,
} from "../src/index.js";
import { createBrowserPreviewResourceSessionV1 } from "../src/index.js";

const MIB = 1_048_576;

const imageIdentity: BrowserPreviewMediaIdentityV1 = {
  source: "runtimeMedia",
  media: { mediaId: "hero-image", mediaType: "image" },
};
const secondImageIdentity: BrowserPreviewMediaIdentityV1 = {
  source: "runtimeMedia",
  media: { mediaId: "second-image", mediaType: "image" },
};
const videoIdentity: BrowserPreviewMediaIdentityV1 = {
  source: "runtimeMedia",
  media: { mediaId: "hero-video", mediaType: "video" },
};
const secondVideoIdentity: BrowserPreviewMediaIdentityV1 = {
  source: "runtimeMedia",
  media: { mediaId: "second-video", mediaType: "video" },
};
const fontIdentity: BrowserPreviewFontIdentityV1 = {
  source: "projectCustom",
  fontId: "brand-font",
  assetId: "brand-font-asset",
};
const deviceIdentity: BrowserPreviewDeviceIdentityV1 = {
  dependencyId: "devices",
  resourceId: "phone",
  version: "1.0.0",
};

function fakeBlob(size: number, type: string): Blob {
  return { size, type } as Blob;
}

function createEnvironment(): BrowserPreviewResourceEnvironmentV1 & {
  state: {
    createCalls: number;
    revokeCalls: number;
    imageLoads: number;
    imageReleases: number;
    videoLoads: number;
    videoReleases: number;
    snapshotCalls: Array<{ time: number; muted: boolean }>;
    snapshotReleases: number;
    fontLoads: number;
    fontReleases: number;
    imageWidth: number;
    imageHeight: number;
    videoWidth: number;
    videoHeight: number;
    durationMs: number;
    reliableFps: number | undefined;
    failCreate: boolean;
    failRevoke: boolean;
    failImage: boolean;
  };
} {
  const state = {
    createCalls: 0,
    revokeCalls: 0,
    imageLoads: 0,
    imageReleases: 0,
    videoLoads: 0,
    videoReleases: 0,
    snapshotCalls: [] as Array<{ time: number; muted: boolean }>,
    snapshotReleases: 0,
    fontLoads: 0,
    fontReleases: 0,
    imageWidth: 100,
    imageHeight: 100,
    videoWidth: 1920,
    videoHeight: 1080,
    durationMs: 1000,
    reliableFps: undefined as number | undefined,
    failCreate: false,
    failRevoke: false,
    failImage: false,
  };
  return {
    state,
    createObjectUrl() {
      state.createCalls += 1;
      if (state.failCreate) throw new Error("private object URL detail");
      return `blob:private-${state.createCalls}`;
    },
    revokeObjectUrl() {
      state.revokeCalls += 1;
      if (state.failRevoke) throw new Error("private revoke detail");
    },
    async decodeImage() {
      state.imageLoads += 1;
      if (state.failImage) throw new Error("private decode detail");
      return {
        drawable: { image: state.imageLoads } as unknown as CanvasImageSource,
        intrinsicWidth: state.imageWidth,
        intrinsicHeight: state.imageHeight,
        originClean: true,
        release() {
          state.imageReleases += 1;
        },
      };
    },
    async loadVideo() {
      state.videoLoads += 1;
      return {
        handle: { video: state.videoLoads } as unknown as HTMLVideoElement,
        width: state.videoWidth,
        height: state.videoHeight,
        durationMs: state.durationMs,
        reliableFps: state.reliableFps,
        originClean: true,
        release() {
          state.videoReleases += 1;
        },
      };
    },
    async snapshotVideo(_video, resolvedPlaybackMs, muted) {
      state.snapshotCalls.push({ time: resolvedPlaybackMs, muted });
      return {
        drawable: {
          snapshot: state.snapshotCalls.length,
        } as unknown as CanvasImageSource,
        intrinsicWidth: state.videoWidth,
        intrinsicHeight: state.videoHeight,
        originClean: true,
        resolvedPlaybackMs,
        release() {
          state.snapshotReleases += 1;
        },
      };
    },
    async loadFont(_blob, cssFamily) {
      state.fontLoads += 1;
      return {
        cssFamily,
        ready: true,
        release() {
          state.fontReleases += 1;
        },
      };
    },
  };
}

function imageBlob(size = 1): { kind: "local_blob"; blob: Blob } {
  return { kind: "local_blob", blob: fakeBlob(size, "image/png") };
}

function videoBlob(size = 1): { kind: "local_blob"; blob: Blob } {
  return { kind: "local_blob", blob: fakeBlob(size, "video/mp4") };
}

function fontBlob(size = 1) {
  return {
    kind: "local_font" as const,
    blob: fakeBlob(size, "font/woff2"),
    format: "woff2" as const,
    cssFamily: "Brand Font",
  };
}

describe("Browser Preview Task 4 resource session", () => {
  it("enforces the exact image MIME and byte allowlist before decode", () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    expect(session.setImageMapping(imageIdentity, imageBlob(25 * MIB))).toEqual(
      { ok: true },
    );
    expect(
      session.setImageMapping(secondImageIdentity, imageBlob(25 * MIB + 1)),
    ).toEqual({ ok: false, reason: "unsafe_resource" });
    expect(
      session.setImageMapping(secondImageIdentity, {
        kind: "local_blob",
        blob: fakeBlob(1, "image/svg+xml"),
      }),
    ).toEqual({ ok: false, reason: "type_mismatch" });
    expect(environment.state.imageLoads).toBe(0);
  });

  it("enforces exact video and font MIME/format byte boundaries", () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    expect(
      session.setVideoMapping(videoIdentity, videoBlob(256 * MIB)),
    ).toEqual({ ok: true });
    expect(
      session.setVideoMapping(secondVideoIdentity, videoBlob(256 * MIB + 1)),
    ).toEqual({
      ok: false,
      reason: "unsafe_resource",
    });
    expect(session.setFontMapping(fontIdentity, fontBlob(10 * MIB))).toEqual({
      ok: true,
    });
    expect(
      session.setFontMapping(fontIdentity, {
        ...fontBlob(1),
        blob: fakeBlob(1, "font/ttf"),
      }),
    ).toEqual({ ok: false, reason: "type_mismatch" });
    expect(
      session.setFontMapping(fontIdentity, fontBlob(10 * MIB + 1)),
    ).toEqual({
      ok: false,
      reason: "unsafe_resource",
    });
  });

  it("applies the 512 MiB current-local aggregate atomically", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    expect(
      session.setVideoMapping(videoIdentity, videoBlob(256 * MIB)),
    ).toEqual({ ok: true });
    expect(
      session.setVideoMapping(secondVideoIdentity, videoBlob(256 * MIB)),
    ).toEqual({ ok: true });
    expect(session.setImageMapping(imageIdentity, imageBlob(1))).toEqual({
      ok: false,
      reason: "unsafe_resource",
    });
    session.removeVideoMapping(secondVideoIdentity);
    expect(session.setImageMapping(imageIdentity, imageBlob(1))).toEqual({
      ok: true,
    });
    const scope = session.createRenderResourceScope();
    await expect(
      scope.resourceProvider.prepareImage(imageIdentity),
    ).resolves.toMatchObject({
      ok: true,
    });
  });

  it("keeps the previous mapping current when replacement admission fails", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    expect(session.setImageMapping(imageIdentity, imageBlob())).toEqual({
      ok: true,
    });
    expect(
      session.setImageMapping(imageIdentity, {
        kind: "local_blob",
        blob: fakeBlob(1, "image/gif"),
      }),
    ).toEqual({ ok: false, reason: "type_mismatch" });
    const scope = session.createRenderResourceScope();
    await expect(
      scope.resourceProvider.prepareImage(imageIdentity),
    ).resolves.toMatchObject({
      ok: true,
    });
  });

  it("checks image axis and pixel limits after metadata readiness", async () => {
    const environment = createEnvironment();
    environment.state.imageWidth = 8000;
    environment.state.imageHeight = 5000;
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(imageIdentity),
    ).resolves.toMatchObject({ ok: true });

    environment.state.imageHeight = 5001;
    session.setImageMapping(imageIdentity, imageBlob());
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(imageIdentity),
    ).resolves.toEqual({ ok: false, reason: "unsafe_resource" });
  });

  it("reuses decoded images and balances duplicate occurrence borrows", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    const scope = session.createRenderResourceScope();
    await scope.resourceProvider.prepareImage(imageIdentity);
    await scope.resourceProvider.prepareImage(imageIdentity);
    expect(environment.state.imageLoads).toBe(1);
    expect(environment.state.createCalls).toBe(1);
    session.removeImageMapping(imageIdentity);
    expect(environment.state.imageReleases).toBe(0);
    expect(environment.state.revokeCalls).toBe(0);
    scope.settle();
    expect(environment.state.imageReleases).toBe(1);
    expect(environment.state.revokeCalls).toBe(1);
    scope.settle();
    expect(environment.state.imageReleases).toBe(1);
    expect(environment.state.revokeCalls).toBe(1);
  });

  it("keeps a borrowed old revision alive across successful replacement", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    const oldScope = session.createRenderResourceScope();
    await oldScope.resourceProvider.prepareImage(imageIdentity);
    expect(session.setImageMapping(imageIdentity, imageBlob(2))).toEqual({
      ok: true,
    });
    expect(environment.state.revokeCalls).toBe(0);
    const newScope = session.createRenderResourceScope();
    await newScope.resourceProvider.prepareImage(imageIdentity);
    expect(environment.state.imageLoads).toBe(2);
    oldScope.settle();
    expect(environment.state.revokeCalls).toBe(1);
    session.dispose();
    expect(environment.state.revokeCalls).toBe(1);
    newScope.settle();
    expect(environment.state.revokeCalls).toBe(2);
  });

  it("does not revoke an object URL while its preparation operation is in flight", async () => {
    const environment = createEnvironment();
    let finishDecode: (() => void) | undefined;
    environment.decodeImage = async () => {
      await new Promise<void>((resolve) => {
        finishDecode = resolve;
      });
      return {
        drawable: {} as CanvasImageSource,
        intrinsicWidth: 100,
        intrinsicHeight: 100,
        originClean: true,
        release() {
          environment.state.imageReleases += 1;
        },
      };
    };
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    const pending = session
      .createRenderResourceScope()
      .resourceProvider.prepareImage(imageIdentity);
    await Promise.resolve();
    session.setImageMapping(imageIdentity, imageBlob(2));
    expect(environment.state.revokeCalls).toBe(0);
    finishDecode?.();
    await expect(pending).resolves.toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(environment.state.imageReleases).toBe(1);
    expect(environment.state.revokeCalls).toBe(1);
  });

  it("makes disposal idempotent and rejects new work without destroying borrows", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    const scope = session.createRenderResourceScope();
    await scope.resourceProvider.prepareImage(imageIdentity);
    session.dispose();
    session.dispose();
    expect(environment.state.revokeCalls).toBe(0);
    expect(session.setImageMapping(secondImageIdentity, imageBlob())).toEqual({
      ok: false,
      reason: "unavailable",
    });
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(imageIdentity),
    ).resolves.toEqual({ ok: false, reason: "unavailable" });
    scope.settle();
    expect(environment.state.revokeCalls).toBe(1);
  });

  it("sanitizes object URL creation failure and attempts revoke only once", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    environment.state.failCreate = true;
    session.setImageMapping(imageIdentity, imageBlob());
    const failed = await session
      .createRenderResourceScope()
      .resourceProvider.prepareImage(imageIdentity);
    expect(failed).toEqual({ ok: false, reason: "unavailable" });
    expect(JSON.stringify(failed)).not.toContain("private");

    environment.state.failCreate = false;
    environment.state.failRevoke = true;
    const scope = session.createRenderResourceScope();
    await scope.resourceProvider.prepareImage(imageIdentity);
    session.removeImageMapping(imageIdentity);
    scope.settle();
    session.dispose();
    expect(environment.state.revokeCalls).toBe(1);
  });

  it("rejects a hostile non-blob URL from the environment before decode", async () => {
    const environment = createEnvironment();
    environment.createObjectUrl = () => "https://private.example/media";
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(imageIdentity),
    ).resolves.toEqual({ ok: false, reason: "unavailable" });
    expect(environment.state.imageLoads).toBe(0);
  });

  it("maps image browser hard failures to unavailable without raw details", async () => {
    const environment = createEnvironment();
    environment.state.failImage = true;
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    const result = await session
      .createRenderResourceScope()
      .resourceProvider.prepareImage(imageIdentity);
    expect(result).toEqual({ ok: false, reason: "unavailable" });
    expect(JSON.stringify(result)).not.toContain("private decode detail");
  });

  it("uses not_ready only for an authorized external image lifecycle", async () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    session.setImageMapping(imageIdentity, {
      kind: "authorized_image",
      handle: {
        state: "not_ready",
        mimeType: "image/webp",
        encodedBytes: 1,
      },
    });
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(imageIdentity),
    ).resolves.toEqual({ ok: false, reason: "not_ready" });
  });

  it("normalizes non-loop and loop video source time exactly", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setVideoMapping(videoIdentity, videoBlob());
    const scope = session.createRenderResourceScope();
    const provider = scope.resourceProvider;
    await expect(
      provider.prepareVideoFrame({
        source: videoIdentity,
        requestedPlaybackMs: 1250.5,
        loop: false,
        muted: true,
      }),
    ).resolves.toMatchObject({ ok: true, value: { resolvedPlaybackMs: 1000 } });
    await expect(
      provider.prepareVideoFrame({
        source: videoIdentity,
        requestedPlaybackMs: 1000,
        loop: true,
        muted: false,
      }),
    ).resolves.toMatchObject({ ok: true, value: { resolvedPlaybackMs: 0 } });
    await expect(
      provider.prepareVideoFrame({
        source: videoIdentity,
        requestedPlaybackMs: 1250.5,
        loop: true,
        muted: true,
      }),
    ).resolves.toMatchObject({
      ok: true,
      value: { resolvedPlaybackMs: 250.5 },
    });
    expect(environment.state.snapshotCalls).toEqual([
      { time: 1000, muted: true },
      { time: 0, muted: false },
      { time: 250.5, muted: true },
    ]);
  });

  it("rejects invalid duration as unavailable and bounded video metadata as unsafe", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setVideoMapping(videoIdentity, videoBlob());
    environment.state.durationMs = 0;
    await expect(
      session.createRenderResourceScope().resourceProvider.prepareVideoFrame({
        source: videoIdentity,
        requestedPlaybackMs: 0,
        loop: false,
        muted: true,
      }),
    ).resolves.toEqual({ ok: false, reason: "unavailable" });

    session.setVideoMapping(videoIdentity, videoBlob());
    environment.state.durationMs = 1000;
    environment.state.reliableFps = 60.1;
    await expect(
      session.createRenderResourceScope().resourceProvider.prepareVideoFrame({
        source: videoIdentity,
        requestedPlaybackMs: 0,
        loop: false,
        muted: true,
      }),
    ).resolves.toEqual({ ok: false, reason: "unsafe_resource" });
  });

  it("accepts exact video metadata boundaries and rejects one step beyond them", async () => {
    const exactEnvironment = createEnvironment();
    exactEnvironment.state.videoWidth = 3840;
    exactEnvironment.state.videoHeight = 2160;
    exactEnvironment.state.durationMs = 300_000;
    exactEnvironment.state.reliableFps = 60;
    const exactSession =
      createBrowserPreviewResourceSessionV1(exactEnvironment);
    exactSession.setVideoMapping(videoIdentity, videoBlob());
    await expect(
      exactSession
        .createRenderResourceScope()
        .resourceProvider.prepareVideoFrame({
          source: videoIdentity,
          requestedPlaybackMs: 300_000,
          loop: false,
          muted: true,
        }),
    ).resolves.toMatchObject({
      ok: true,
      value: { resolvedPlaybackMs: 300_000 },
    });

    const oversizedEnvironment = createEnvironment();
    oversizedEnvironment.state.videoWidth = 3841;
    const oversizedSession =
      createBrowserPreviewResourceSessionV1(oversizedEnvironment);
    oversizedSession.setVideoMapping(videoIdentity, videoBlob());
    await expect(
      oversizedSession
        .createRenderResourceScope()
        .resourceProvider.prepareVideoFrame({
          source: videoIdentity,
          requestedPlaybackMs: 0,
          loop: false,
          muted: true,
        }),
    ).resolves.toEqual({ ok: false, reason: "unsafe_resource" });
  });

  it("rejects trustworthy decoded MIME contradiction as type_mismatch", async () => {
    const environment = createEnvironment();
    environment.decodeImage = async () => ({
      decodedMimeType: "image/webp",
      drawable: {} as CanvasImageSource,
      intrinsicWidth: 100,
      intrinsicHeight: 100,
      originClean: true,
      release() {
        environment.state.imageReleases += 1;
      },
    });
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setImageMapping(imageIdentity, imageBlob());
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(imageIdentity),
    ).resolves.toEqual({ ok: false, reason: "type_mismatch" });
    expect(environment.state.imageReleases).toBe(1);
  });

  it("accepts missing FPS metadata and releases every stable snapshot at settlement", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setVideoMapping(videoIdentity, videoBlob());
    const scope = session.createRenderResourceScope();
    const first = await scope.resourceProvider.prepareVideoFrame({
      source: videoIdentity,
      requestedPlaybackMs: 10,
      loop: false,
      muted: true,
    });
    const second = await scope.resourceProvider.prepareVideoFrame({
      source: videoIdentity,
      requestedPlaybackMs: 20,
      loop: false,
      muted: true,
    });
    expect(first).toMatchObject({ ok: true });
    expect(second).toMatchObject({ ok: true });
    expect(environment.state.videoLoads).toBe(1);
    expect(environment.state.snapshotReleases).toBe(0);
    scope.settle();
    expect(environment.state.snapshotReleases).toBe(2);
  });

  it("does not return a snapshot whose represented time differs", async () => {
    const environment = createEnvironment();
    environment.snapshotVideo = async (video, resolvedPlaybackMs) => ({
      drawable: {} as CanvasImageSource,
      intrinsicWidth: video.width,
      intrinsicHeight: video.height,
      originClean: true,
      resolvedPlaybackMs: resolvedPlaybackMs + 0.001,
      release() {
        environment.state.snapshotReleases += 1;
      },
    });
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setVideoMapping(videoIdentity, videoBlob());
    await expect(
      session.createRenderResourceScope().resourceProvider.prepareVideoFrame({
        source: videoIdentity,
        requestedPlaybackMs: 250,
        loop: false,
        muted: true,
      }),
    ).resolves.toEqual({ ok: false, reason: "unavailable" });
    expect(environment.state.snapshotReleases).toBe(1);
  });

  it("honors cancellation without converting it to a provider reason", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setVideoMapping(videoIdentity, videoBlob());
    const controller = new AbortController();
    controller.abort();
    await expect(
      session.createRenderResourceScope().resourceProvider.prepareVideoFrame(
        {
          source: videoIdentity,
          requestedPlaybackMs: 0,
          loop: false,
          muted: true,
        },
        controller.signal,
      ),
    ).rejects.toMatchObject({ name: "AbortError" });
  });

  it("loads an exact approved font and retains it until its borrow settles", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);
    session.setFontMapping(fontIdentity, fontBlob());
    const scope = session.createRenderResourceScope();
    await expect(
      scope.resourceProvider.prepareFont(fontIdentity),
    ).resolves.toEqual({
      ok: true,
      value: { cssFamily: "Brand Font", ready: true },
    });
    session.removeFontMapping(fontIdentity);
    expect(environment.state.fontReleases).toBe(0);
    scope.settle();
    expect(environment.state.fontReleases).toBe(1);
  });

  it("does not silently substitute an approved font that is not ready", async () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    session.setFontMapping(fontIdentity, {
      kind: "approved_font",
      handle: {
        state: "not_ready",
        format: "otf",
        mimeType: "font/otf",
        encodedBytes: 1,
        cssFamily: "Exact Font",
      },
    });
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareFont(fontIdentity),
    ).resolves.toEqual({ ok: false, reason: "not_ready" });
  });

  it("prepares only explicitly trusted Device assets", async () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    const provider = session.createRenderResourceScope().resourceProvider;
    await expect(provider.prepareDevice(deviceIdentity)).resolves.toEqual({
      ok: false,
      reason: "unavailable",
    });
    const asset = {
      frameDrawable: {
        mediaType: "image" as const,
        drawable: {} as CanvasImageSource,
        intrinsicWidth: 100,
        intrinsicHeight: 200,
        originClean: true as const,
      },
      screen: {
        xRatio: 0.1,
        yRatio: 0.1,
        widthRatio: 0.8,
        heightRatio: 0.8,
        cornerRadiusRatio: 0.05,
      },
    };
    expect(
      session.setDeviceMapping(deviceIdentity, {
        kind: "trusted_device",
        asset,
      }),
    ).toEqual({ ok: true });
    await expect(provider.prepareDevice(deviceIdentity)).resolves.toEqual({
      ok: true,
      value: asset,
    });
  });

  it("rejects wrong resource kinds and missing mappings canonically", async () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    session.setVideoMapping(videoIdentity, videoBlob());
    const provider = session.createRenderResourceScope().resourceProvider;
    await expect(provider.prepareImage(videoIdentity)).resolves.toEqual({
      ok: false,
      reason: "type_mismatch",
    });
    await expect(provider.prepareImage(imageIdentity)).resolves.toEqual({
      ok: false,
      reason: "unavailable",
    });
  });

  it("contains hostile mapping and request getters without throwing", async () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    const hostileSource = new Proxy(
      {},
      {
        get() {
          throw new Error("private mapping detail");
        },
      },
    );
    expect(
      session.setImageMapping(
        imageIdentity,
        hostileSource as Parameters<typeof session.setImageMapping>[1],
      ),
    ).toEqual({ ok: false, reason: "unsafe_resource" });
    const hostileIdentity = new Proxy(
      {},
      {
        get() {
          throw new Error("private identity detail");
        },
      },
    );
    await expect(
      session
        .createRenderResourceScope()
        .resourceProvider.prepareImage(
          hostileIdentity as BrowserPreviewMediaIdentityV1,
        ),
    ).resolves.toEqual({ ok: false, reason: "type_mismatch" });
  });

  it("finalizes an unused authorized handle when the session is disposed", () => {
    let finalizations = 0;
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    session.setImageMapping(imageIdentity, {
      kind: "authorized_image",
      handle: {
        state: "ready",
        mimeType: "image/jpeg",
        encodedBytes: 1,
        drawable: {} as CanvasImageSource,
        intrinsicWidth: 1,
        intrinsicHeight: 1,
        originClean: true,
        finalize() {
          finalizations += 1;
        },
      },
    });
    session.dispose();
    session.dispose();
    expect(finalizations).toBe(1);
  });

  it("does not accept work after a render scope settles", async () => {
    const session = createBrowserPreviewResourceSessionV1(createEnvironment());
    session.setImageMapping(imageIdentity, imageBlob());
    const scope = session.createRenderResourceScope();
    scope.settle();
    await expect(
      scope.resourceProvider.prepareImage(imageIdentity),
    ).resolves.toEqual({
      ok: false,
      reason: "unavailable",
    });
  });

  it("keeps repeated image replacement borrow-safe and object URLs bounded", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);

    for (let iteration = 0; iteration < 32; iteration += 1) {
      expect(
        session.setImageMapping(imageIdentity, imageBlob(iteration + 1)),
      ).toEqual({ ok: true });
      const scope = session.createRenderResourceScope();
      await expect(
        scope.resourceProvider.prepareImage(imageIdentity),
      ).resolves.toMatchObject({ ok: true });
      expect(
        session.setImageMapping(imageIdentity, imageBlob(iteration + 2)),
      ).toEqual({ ok: true });
      expect(environment.state.revokeCalls).toBe(iteration);
      scope.settle();
      expect(environment.state.revokeCalls).toBe(iteration + 1);
    }

    session.dispose();
    expect(environment.state.createCalls).toBe(32);
    expect(environment.state.revokeCalls).toBe(32);
    expect(environment.state.imageLoads).toBe(32);
    expect(environment.state.imageReleases).toBe(32);
  });

  it("settles repeated video and font churn without retained resources", async () => {
    const environment = createEnvironment();
    const session = createBrowserPreviewResourceSessionV1(environment);

    for (let iteration = 0; iteration < 16; iteration += 1) {
      expect(session.setVideoMapping(videoIdentity, videoBlob())).toEqual({
        ok: true,
      });
      expect(session.setFontMapping(fontIdentity, fontBlob())).toEqual({
        ok: true,
      });
      const scope = session.createRenderResourceScope();
      await expect(
        scope.resourceProvider.prepareVideoFrame({
          source: videoIdentity,
          requestedPlaybackMs: iteration,
          loop: false,
          muted: true,
        }),
      ).resolves.toMatchObject({ ok: true });
      await expect(
        scope.resourceProvider.prepareFont(fontIdentity),
      ).resolves.toMatchObject({ ok: true });
      session.removeVideoMapping(videoIdentity);
      session.removeFontMapping(fontIdentity);
      expect(environment.state.videoReleases).toBe(iteration + 1);
      expect(environment.state.fontReleases).toBe(iteration);
      scope.settle();
    }

    session.dispose();
    expect(environment.state.videoLoads).toBe(16);
    expect(environment.state.videoReleases).toBe(16);
    expect(environment.state.snapshotReleases).toBe(16);
    expect(environment.state.fontLoads).toBe(16);
    expect(environment.state.fontReleases).toBe(16);
    expect(environment.state.createCalls).toBe(16);
    expect(environment.state.revokeCalls).toBe(16);
  });
});
