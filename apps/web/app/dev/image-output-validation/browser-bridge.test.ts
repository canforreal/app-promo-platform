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
});
