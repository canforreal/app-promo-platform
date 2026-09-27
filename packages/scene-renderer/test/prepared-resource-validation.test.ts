import { describe, expect, it } from "vitest";

import {
  isPreparedDeviceScreenGeometryV1,
  resolvePreparedDeviceScreenGeometryV1,
  validatePreparedDeviceAssetV1,
  validatePreparedFontV1,
  validatePreparedImageV1,
  validatePreparedVideoFrameV1,
} from "../src/internal/prepared-resources.js";

const path = ["activeScenes", 0, "layers", 0, "source"];
const image = {
  drawable: {},
  intrinsicWidth: 120,
  intrinsicHeight: 240,
  originClean: true,
  mediaType: "image",
} as const;
const geometry = {
  xRatio: 0.1,
  yRatio: 0.2,
  widthRatio: 0.8,
  heightRatio: 0.7,
  cornerRadiusRatio: 0.25,
} as const;

describe("prepared image validation", () => {
  it("accepts finite positive intrinsic dimensions", () => {
    expect(validatePreparedImageV1(image, path)).toMatchObject({ ok: true });
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects intrinsic dimension %s",
    (intrinsicWidth) => {
      expect(
        validatePreparedImageV1({ ...image, intrinsicWidth }, path),
      ).toMatchObject({
        ok: false,
        error: { code: "resource_type_mismatch", path },
      });
    },
  );

  it("rejects absent, wrong-type, and unsafe drawables", () => {
    expect(
      validatePreparedImageV1({ ...image, drawable: null }, path),
    ).toMatchObject({
      error: { code: "resource_unavailable" },
    });
    expect(
      validatePreparedImageV1({ ...image, mediaType: "video" }, path),
    ).toMatchObject({
      error: { code: "resource_type_mismatch" },
    });
    expect(
      validatePreparedImageV1({ ...image, originClean: false }, path),
    ).toMatchObject({
      error: { code: "unsafe_canvas_resource" },
    });
    expect(
      validatePreparedImageV1({ ...image, url: "private" }, path),
    ).toMatchObject({
      error: { code: "resource_type_mismatch" },
    });
  });

  it("does not mutate a frozen prepared handle", () => {
    const frozen = Object.freeze({ ...image });
    const result = validatePreparedImageV1(frozen, path);
    expect(result).toMatchObject({ ok: true });
    if (result.ok) {
      expect(result.value).not.toBe(frozen);
      expect(result.value).toEqual(frozen);
    }
  });

  it("snapshots validated drawable fields against time-varying getters", () => {
    const firstDrawable = {};
    const secondDrawable = {};
    let drawableReads = 0;
    let originReads = 0;
    const changing = {
      get drawable() {
        drawableReads += 1;
        return drawableReads === 1 ? firstDrawable : secondDrawable;
      },
      intrinsicWidth: 120,
      intrinsicHeight: 240,
      get originClean() {
        originReads += 1;
        return originReads === 1;
      },
      mediaType: "image",
    };

    const result = validatePreparedImageV1(changing, path);
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) throw new Error("expected prepared image");
    expect(result.value.drawable).toBe(firstDrawable);
    expect(result.value.originClean).toBe(true);
    expect(drawableReads).toBe(1);
    expect(originReads).toBe(1);
  });

  it("contains hostile prepared-resource getters and proxy traps", () => {
    const throwingGetter = { ...image } as Record<string, unknown>;
    Object.defineProperty(throwingGetter, "drawable", {
      enumerable: true,
      get() {
        throw new Error("private drawable detail");
      },
    });
    const throwingKeys = new Proxy(
      {},
      {
        ownKeys() {
          throw new Error("private ownKeys detail");
        },
      },
    );
    expect(validatePreparedImageV1(throwingGetter, path)).toMatchObject({
      ok: false,
      error: { code: "resource_type_mismatch", path },
    });
    expect(validatePreparedImageV1(throwingKeys, path)).toMatchObject({
      ok: false,
      error: { code: "resource_type_mismatch", path },
    });
  });
});

describe("prepared video and font validation", () => {
  it("accepts a valid video frame without recomputing playback", () => {
    const frame = { ...image, mediaType: "video", resolvedPlaybackMs: 125.5 };
    const result = validatePreparedVideoFrameV1(frame, path);
    expect(result).toMatchObject({
      ok: true,
      value: { resolvedPlaybackMs: 125.5 },
    });
    expect(frame.resolvedPlaybackMs).toBe(125.5);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects resolved playback %s",
    (resolvedPlaybackMs) => {
      expect(
        validatePreparedVideoFrameV1(
          { ...image, mediaType: "video", resolvedPlaybackMs },
          path,
        ),
      ).toMatchObject({ error: { code: "resource_type_mismatch" } });
    },
  );

  it("requires a ready, non-empty provider-created CSS family", () => {
    expect(
      validatePreparedFontV1({ cssFamily: "PromoFixture", ready: true }, path),
    ).toMatchObject({
      ok: true,
    });
    for (const invalid of [
      null,
      { cssFamily: "", ready: true },
      { cssFamily: "   ", ready: true },
      { cssFamily: "PromoFixture", ready: false },
    ]) {
      expect(validatePreparedFontV1(invalid, path)).toMatchObject({
        error: { code: "font_unavailable", path },
      });
    }
  });

  it("contains hostile video and font field access", () => {
    const hostileVideo = new Proxy(
      { ...image, mediaType: "video", resolvedPlaybackMs: 0 },
      {
        get(target, property, receiver) {
          if (property === "resolvedPlaybackMs") throw new Error("private");
          return Reflect.get(target, property, receiver);
        },
      },
    );
    const hostileFont = new Proxy(
      { cssFamily: "PromoFixture", ready: true },
      {
        get(target, property, receiver) {
          if (property === "cssFamily") throw new Error("private");
          return Reflect.get(target, property, receiver);
        },
      },
    );
    expect(validatePreparedVideoFrameV1(hostileVideo, path)).toMatchObject({
      error: { code: "resource_type_mismatch", path },
    });
    expect(validatePreparedFontV1(hostileFont, path)).toMatchObject({
      error: { code: "font_unavailable", path },
    });
  });
});

describe("prepared Device validation", () => {
  it.each([
    {
      xRatio: 0,
      yRatio: 0,
      widthRatio: 1,
      heightRatio: 1,
      cornerRadiusRatio: 0,
    },
    { ...geometry, cornerRadiusRatio: 0.5 },
  ])("accepts exact geometry boundaries", (candidate) => {
    expect(isPreparedDeviceScreenGeometryV1(candidate)).toBe(true);
  });

  it.each([
    { ...geometry, xRatio: -0.01 },
    { ...geometry, yRatio: 1 },
    { ...geometry, widthRatio: 0 },
    { ...geometry, heightRatio: 1.1 },
    { ...geometry, cornerRadiusRatio: -0.01 },
    { ...geometry, cornerRadiusRatio: 0.51 },
    { ...geometry, xRatio: 0.3, widthRatio: 0.8 },
    { ...geometry, yRatio: 0.4, heightRatio: 0.7 },
    { ...geometry, xRatio: Number.NaN },
    { ...geometry, widthRatio: Number.POSITIVE_INFINITY },
  ])("rejects invalid geometry %#", (candidate) => {
    expect(isPreparedDeviceScreenGeometryV1(candidate)).toBe(false);
  });

  it("validates frame ownership/safety and ratio geometry", () => {
    expect(
      validatePreparedDeviceAssetV1(
        { frameDrawable: image, screen: geometry },
        path,
      ),
    ).toMatchObject({ ok: true });
    expect(
      validatePreparedDeviceAssetV1({ screen: geometry }, path),
    ).toMatchObject({
      error: { code: "resource_unavailable" },
    });
    expect(
      validatePreparedDeviceAssetV1(
        { frameDrawable: { ...image, originClean: false }, screen: geometry },
        path,
      ),
    ).toMatchObject({ error: { code: "unsafe_canvas_resource" } });
    expect(
      validatePreparedDeviceAssetV1(
        { frameDrawable: image, screen: { ...geometry, widthRatio: 0 } },
        path,
      ),
    ).toMatchObject({ error: { code: "resource_type_mismatch" } });
  });

  it("converts validated ratios with the canonical pure math only", () => {
    expect(resolvePreparedDeviceScreenGeometryV1(geometry, 200, 100)).toEqual({
      x: 20,
      y: 20,
      width: 160,
      height: 70,
      cornerRadius: 17.5,
    });
  });

  it("contains hostile Device and geometry property access", () => {
    const hostileDevice = new Proxy(
      { frameDrawable: image, screen: geometry },
      {
        get(target, property, receiver) {
          if (property === "screen") throw new Error("private");
          return Reflect.get(target, property, receiver);
        },
      },
    );
    const hostileGeometry = new Proxy(geometry, {
      get(target, property, receiver) {
        if (property === "xRatio") throw new Error("private");
        return Reflect.get(target, property, receiver);
      },
    });
    expect(validatePreparedDeviceAssetV1(hostileDevice, path)).toMatchObject({
      error: { code: "resource_type_mismatch", path },
    });
    expect(isPreparedDeviceScreenGeometryV1(hostileGeometry)).toBe(false);
  });
});
