import { describe, expect, it } from "vitest";

import {
  createBrowserPreviewResourceSessionV1,
  type BrowserPreviewFontIdentityV1,
  type BrowserPreviewResourceEnvironmentV1,
  type BrowserPreviewResourceSessionV1,
} from "@app-promo/browser-live-preview";
import { resolvedFontRefV1Schema } from "@app-promo/template-engine";

import { imageValidationBridgeTestV1 } from "./browser-bridge";

const requestId = "0123456789abcdef0123456789abcdef";

describe("private Browser Bridge V1 mechanics", () => {
  it("rejects the complete malformed request envelope matrix", () => {
    const initialize = {
      version: 1,
      requestId,
      op: "initialize_fixture",
      fixtureId: "fixture",
      templateJson: "{}",
      runtimeJson: "{}",
      resourceManifestJson: '{"version":1,"resources":[]}',
      resources: [],
    };
    const render = {
      version: 1,
      requestId,
      op: "render_frame",
      generation: 1,
      fixtureId: "fixture",
      timeMs: 0,
      comparison: { kind: "none" },
    };
    const dispose = {
      version: 1,
      requestId,
      op: "dispose_fixture",
      generation: 1,
      fixtureId: "fixture",
    };
    for (const value of [
      { ...initialize, version: 2 },
      { ...initialize, op: "unknown" },
      { ...initialize, requestId: undefined },
      { ...initialize, unexpected: true },
      { ...render, generation: "1" },
      { ...render, generation: undefined },
      { ...render, unexpected: true },
      { ...render, comparison: { kind: "unknown" } },
      { ...dispose, generation: "1" },
      { ...dispose, unexpected: true },
    ])
      expect(() =>
        imageValidationBridgeTestV1.validateRequest(value),
      ).toThrow();
  });

  it("rejects malformed resource-manifest and mapping payload shapes", () => {
    for (const value of [
      "not-json",
      "{}",
      '{"version":2,"resources":[]}',
      '{"version":1,"resources":[],"unknown":true}',
      '{"version":1,"resources":[{"resourceId":"x"}]}',
    ])
      expect(() =>
        imageValidationBridgeTestV1.parseResourceManifest(value),
      ).toThrow();
  });

  it("rejects stale, future, missing and wrong-fixture generations", () => {
    const active = { generation: 3, fixtureId: "fixture" };
    expect(() =>
      imageValidationBridgeTestV1.assertFixtureRequestStateV1(active, {
        generation: 3,
        fixtureId: "fixture",
      }),
    ).not.toThrow();
    for (const request of [
      { generation: 2, fixtureId: "fixture" },
      { generation: 4, fixtureId: "fixture" },
      { generation: 3, fixtureId: "other" },
    ])
      expect(() =>
        imageValidationBridgeTestV1.assertFixtureRequestStateV1(
          active,
          request,
        ),
      ).toThrow(/stale/u);
    expect(() =>
      imageValidationBridgeTestV1.assertFixtureRequestStateV1(null, {
        generation: 3,
        fixtureId: "fixture",
      }),
    ).toThrow(/stale/u);
  });
  it("rejects invalid request IDs, generations, and comparison shapes", () => {
    expect(() =>
      imageValidationBridgeTestV1.validateRequest({
        version: 1,
        requestId: "bad",
        op: "dispose_fixture",
        generation: 1,
        fixtureId: "fixture",
      }),
    ).toThrow();
    expect(() =>
      imageValidationBridgeTestV1.validateRequest({
        version: 1,
        requestId,
        op: "render_frame",
        generation: 0.5,
        fixtureId: "fixture",
        timeMs: 0,
        comparison: { kind: "none" },
      }),
    ).toThrow();
    expect(() =>
      imageValidationBridgeTestV1.validateRequest({
        version: 1,
        requestId,
        op: "render_frame",
        generation: 1,
        fixtureId: "fixture",
        timeMs: 0,
        comparison: { kind: "none", unexpected: true },
      }),
    ).toThrow();
  });

  it("accepts none and golden comparison discriminants", () => {
    const base = {
      version: 1,
      requestId,
      op: "render_frame",
      generation: 1,
      fixtureId: "fixture",
      timeMs: 0,
    } as const;
    expect(
      imageValidationBridgeTestV1.validateRequest({
        ...base,
        comparison: { kind: "none" },
      }).op,
    ).toBe("render_frame");
    expect(
      imageValidationBridgeTestV1.validateRequest({
        ...base,
        comparison: {
          kind: "golden",
          expectedPngBase64: "iVBORw==",
          returnDiffPng: false,
        },
      }).op,
    ).toBe("render_frame");
  });

  it("counts pixels once and creates transparent/magenta diff RGBA", () => {
    const match = imageValidationBridgeTestV1.compareRgbaV1(
      Uint8Array.of(1, 2, 3, 4),
      Uint8Array.of(1, 2, 3, 4),
    );
    expect(match.mismatchPixelCount).toBe(0);
    expect([...match.diff]).toEqual([0, 0, 0, 0]);
    const mismatch = imageValidationBridgeTestV1.compareRgbaV1(
      Uint8Array.of(1, 2, 3, 4, 9, 9, 9, 9),
      Uint8Array.of(1, 2, 3, 5, 9, 9, 9, 9),
    );
    expect(mismatch.mismatchPixelCount).toBe(1);
    expect([...mismatch.diff]).toEqual([255, 0, 255, 255, 0, 0, 0, 0]);
  });

  it("keeps tracked work pending until it settles", async () => {
    const tracker = imageValidationBridgeTestV1.createQuiescenceTracker();
    let settle!: () => void;
    const work = new Promise<void>((resolve) => {
      settle = resolve;
    });
    tracker.track(work);
    let quiescent = false;
    const waiting = tracker.wait().then(() => {
      quiescent = true;
    });
    await Promise.resolve();
    expect(quiescent).toBe(false);
    settle();
    await waiting;
    expect(quiescent).toBe(true);
  });

  it("settles and discards late toBlob and arrayBuffer results", async () => {
    const blobTracker = imageValidationBridgeTestV1.createQuiescenceTracker();
    let deliverBlob!: (blob: Blob | null) => void;
    const canvas = {
      toBlob(callback: (blob: Blob | null) => void) {
        deliverBlob = callback;
      },
    } as HTMLCanvasElement;
    await expect(
      imageValidationBridgeTestV1.canvasToPng(
        {} as Document,
        blobTracker,
        canvas,
        1,
      ),
    ).rejects.toThrow();
    deliverBlob(new Blob([Uint8Array.of(1)], { type: "image/png" }));
    await expect(blobTracker.wait()).resolves.toBeUndefined();

    const bytesTracker = imageValidationBridgeTestV1.createQuiescenceTracker();
    let settleBytes!: (value: ArrayBuffer) => void;
    const lateBytes = new Promise<ArrayBuffer>((resolve) => {
      settleBytes = resolve;
    });
    await expect(
      imageValidationBridgeTestV1.blobToBytesV1(
        { arrayBuffer: () => lateBytes },
        bytesTracker,
        1,
      ),
    ).rejects.toThrow();
    settleBytes(Uint8Array.of(1, 2, 3).buffer);
    await expect(bytesTracker.wait()).resolves.toBeUndefined();
  });

  it("closes a late ImageBitmap exactly once", async () => {
    const tracker = imageValidationBridgeTestV1.createQuiescenceTracker();
    let settleBitmap!: (value: ImageBitmap) => void;
    let closeCount = 0;
    const bitmapPromise = new Promise<ImageBitmap>((resolve) => {
      settleBitmap = resolve;
    });
    const original = globalThis.createImageBitmap;
    globalThis.createImageBitmap = (() =>
      bitmapPromise) as typeof createImageBitmap;
    try {
      await expect(
        imageValidationBridgeTestV1.decodePngToRgbaV1(
          {} as Document,
          tracker,
          Uint8Array.of(137, 80, 78, 71),
          1,
          1,
          false,
          1,
        ),
      ).rejects.toThrow();
      settleBitmap({
        width: 1,
        height: 1,
        close() {
          closeCount += 1;
        },
      } as unknown as ImageBitmap);
      await expect(tracker.wait()).resolves.toBeUndefined();
      expect(closeCount).toBe(1);
    } finally {
      globalThis.createImageBitmap = original;
    }
  });

  it("keeps retained finalizer ownership gap-free and exactly once", () => {
    const counters = { expected: 0, acknowledged: 0 };
    let closes = 0;
    const local = imageValidationBridgeTestV1.createRetainedFinalizerV1(() => {
      closes += 1;
    }, counters);
    local.cleanupRetained();
    local.cleanupRetained();
    expect(closes).toBe(1);
    expect(counters).toEqual({ expected: 0, acknowledged: 0 });

    const transferred = imageValidationBridgeTestV1.createRetainedFinalizerV1(
      () => {
        closes += 1;
      },
      counters,
    );
    transferred.transferToSession();
    transferred.cleanupRetained();
    expect(closes).toBe(1);
    transferred.finalize();
    transferred.finalize();
    expect(closes).toBe(2);
    expect(counters).toEqual({ expected: 1, acknowledged: 1 });
  });

  it("retains image/device finalizers until real mapping registration succeeds", () => {
    const counters = { expected: 0, acknowledged: 0 };
    let closes = 0;
    const failed = imageValidationBridgeTestV1.createRetainedFinalizerV1(() => {
      closes += 1;
    }, counters);
    const failedRetained = new Set([failed]);
    expect(
      imageValidationBridgeTestV1.registerRetainedMappingV1(
        failed,
        failedRetained,
        () => ({ ok: false as const, reason: "invalid" as const }),
      ),
    ).toEqual({ ok: false, reason: "invalid" });
    expect(failed.owner()).toBe("bridge");
    failed.cleanupRetained();
    failed.cleanupRetained();
    expect(closes).toBe(1);
    expect(counters).toEqual({ expected: 0, acknowledged: 0 });

    const mapped = imageValidationBridgeTestV1.createRetainedFinalizerV1(() => {
      closes += 1;
    }, counters);
    const mappedRetained = new Set([mapped]);
    expect(
      imageValidationBridgeTestV1.registerRetainedMappingV1(
        mapped,
        mappedRetained,
        () => ({ ok: true as const }),
      ),
    ).toEqual({ ok: true });
    expect(mapped.owner()).toBe("session");
    expect(mappedRetained.size).toBe(0);
    mapped.cleanupRetained();
    expect(closes).toBe(1);
    mapped.finalize();
    mapped.finalize();
    expect(closes).toBe(2);
    expect(counters).toEqual({ expected: 1, acknowledged: 1 });
  });

  it("disposes a failed initialization controller before retained cleanup", async () => {
    const order: string[] = [];
    const tracker = imageValidationBridgeTestV1.createQuiescenceTracker();
    const counters = { expected: 0, acknowledged: 0 };
    const retained = imageValidationBridgeTestV1.createRetainedFinalizerV1(
      () => order.push("retained"),
      counters,
    );
    await imageValidationBridgeTestV1.cleanupFailedInitializationV1({
      controller: { dispose: () => order.push("controller") },
      session: { dispose: () => order.push("session") },
      tracker,
      finalizers: counters,
      retained: new Set([retained]),
    });
    retained.cleanupRetained();
    expect(order).toEqual(["controller", "retained"]);
  });

  it("registers exact template and deduplicated catalog font identities", async () => {
    let fontLoads = 0;
    const environment: BrowserPreviewResourceEnvironmentV1 = {
      createObjectUrl() {
        throw new Error("not used");
      },
      revokeObjectUrl() {
        throw new Error("not used");
      },
      async decodeImage() {
        throw new Error("not used");
      },
      async loadVideo() {
        throw new Error("not used");
      },
      async snapshotVideo() {
        throw new Error("not used");
      },
      async loadFont(_blob, cssFamily) {
        fontLoads += 1;
        return { cssFamily, ready: true, release() {} };
      },
    };
    const session = createBrowserPreviewResourceSessionV1(environment);
    const registered: BrowserPreviewFontIdentityV1[] = [];
    const mappingSession: Pick<
      BrowserPreviewResourceSessionV1,
      "setFontMapping"
    > = {
      setFontMapping(identity, source) {
        registered.push(identity);
        return session.setFontMapping(identity, source);
      },
    };
    const mappings = imageValidationBridgeTestV1.registerFontResourceMappingsV1(
      mappingSession,
      [
        {
          dependencyId: "font-phase5",
          type: "font",
          resourceId: "font-phase5-v1",
          version: "1.0.0",
        },
      ],
      {
        "alternate-version": {
          source: "catalog",
          fontId: "font-phase5-v1",
          version: "2.0.0",
        },
        "duplicate-font": {
          source: "catalog",
          fontId: "font-phase5-v1",
          version: "1.0.0",
        },
        "unrelated-font": {
          source: "catalog",
          fontId: "other-font",
          version: "1.0.0",
        },
        "validation-font": {
          source: "catalog",
          fontId: "font-phase5-v1",
          version: "1.0.0",
        },
      },
      {
        resourceId: "font-phase5-v1",
        relativePath: "fonts/validation.woff2",
        sha256: "a".repeat(64),
        byteLength: 3,
        mimeType: "font/woff2",
        provenance: "test",
        licenseId: "OFL-1.1",
        licenseFile: null,
        kind: "font",
        font: {
          family: "AppPromoPhase5ValidationV1",
          style: "normal",
          weight: "400",
          stretch: "normal",
          requiredCodePoints: [],
          requiredCodePointsSha256: "b".repeat(64),
          coverageProof: "test",
        },
      },
      Uint8Array.of(1, 2, 3),
    );

    expect(mappings).toBe(3);
    expect(registered).toEqual([
      {
        source: "templateDependency",
        dependencyId: "font-phase5",
        resourceId: "font-phase5-v1",
        version: "1.0.0",
      },
      { source: "catalog", fontId: "font-phase5-v1", version: "2.0.0" },
      { source: "catalog", fontId: "font-phase5-v1", version: "1.0.0" },
    ]);
    const scope = session.createRenderResourceScope();
    await expect(
      scope.resourceProvider.prepareFont(
        resolvedFontRefV1Schema.parse({
          source: "catalog",
          fontId: "font-phase5-v1",
          version: "1.0.0",
        }),
      ),
    ).resolves.toEqual({
      ok: true,
      value: { cssFamily: "AppPromoPhase5ValidationV1", ready: true },
    });
    await expect(
      scope.resourceProvider.prepareFont(
        resolvedFontRefV1Schema.parse({
          source: "templateDependency",
          dependencyId: "font-phase5",
          resourceId: "font-phase5-v1",
          version: "1.0.0",
        }),
      ),
    ).resolves.toMatchObject({ ok: true });
    await expect(
      scope.resourceProvider.prepareFont(
        resolvedFontRefV1Schema.parse({
          source: "catalog",
          fontId: "other-font",
          version: "1.0.0",
        }),
      ),
    ).resolves.toEqual({ ok: false, reason: "unavailable" });
    expect(fontLoads).toBe(2);
    scope.settle();
    session.dispose();
  });

  it("preserves font mapping failure as browser-resource initialization failure", () => {
    expect(() =>
      imageValidationBridgeTestV1.registerFontResourceMappingsV1(
        {
          setFontMapping() {
            return { ok: false as const, reason: "unavailable" as const };
          },
        },
        [
          {
            dependencyId: "font-phase5",
            type: "font",
            resourceId: "font-phase5-v1",
            version: "1.0.0",
          },
        ],
        {},
        {
          resourceId: "font-phase5-v1",
          relativePath: "fonts/validation.woff2",
          sha256: "a".repeat(64),
          byteLength: 3,
          mimeType: "font/woff2",
          provenance: "test",
          licenseId: "OFL-1.1",
          licenseFile: null,
          kind: "font",
          font: {
            family: "AppPromoPhase5ValidationV1",
            style: "normal",
            weight: "400",
            stretch: "normal",
            requiredCodePoints: [],
            requiredCodePointsSha256: "b".repeat(64),
            coverageProof: "test",
          },
        },
        Uint8Array.of(1, 2, 3),
      ),
    ).toThrowError(
      expect.objectContaining({
        failure: expect.objectContaining({
          code: "browser_resource_failure",
          stage: "browser_resource",
        }),
      }),
    );
  });
});
