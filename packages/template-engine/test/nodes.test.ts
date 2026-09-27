import { describe, expect, it } from "vitest";

import {
  resolvedCardNodeV1Schema,
  resolvedDeviceNodeV1Schema,
  resolvedDeviceScreenPlaybackV1Schema,
  resolvedEffectNodeV1Schema,
  resolvedEffectV1Schema,
  resolvedImageNodeV1Schema,
  resolvedShapeNodeV1Schema,
  resolvedTextNodeV1Schema,
  resolvedVideoNodeV1Schema,
  resolvedVisualNodeBaseV1Schema,
  resolvedVisualNodeV1Schema,
} from "../src/index.ts";
import {
  allVisualNodes,
  cardNode,
  commonNode,
  deviceNode,
  effectNode,
  imageNode,
  runtimeVideoSource,
  shapeNode,
  textNode,
  videoNode,
} from "./fixtures.ts";

describe("common resolved visual node", () => {
  const base = { ...commonNode, type: "shape" } as const;

  it("accepts positive dimensions and opacity/blur boundaries", () => {
    for (const [opacity, blur] of [
      [0, 0],
      [1, 500],
    ]) {
      expect(
        resolvedVisualNodeBaseV1Schema.safeParse({ ...base, opacity, blur })
          .success,
      ).toBe(true);
    }
  });

  it("rejects invalid dimensions, opacity, and blur", () => {
    for (const override of [
      { width: 0 },
      { height: -1 },
      { width: Number.NaN },
      { opacity: -0.01 },
      { opacity: 1.01 },
      { blur: -0.01 },
      { blur: 500.01 },
    ]) {
      expect(
        resolvedVisualNodeBaseV1Schema.safeParse({ ...base, ...override })
          .success,
      ).toBe(false);
    }
  });

  it("requires worldTransform and rejects unknown common fields", () => {
    const withoutTransform: Record<string, unknown> = { ...base };
    delete withoutTransform.worldTransform;
    expect(
      resolvedVisualNodeBaseV1Schema.safeParse(withoutTransform).success,
    ).toBe(false);
    expect(
      resolvedVisualNodeBaseV1Schema.safeParse({ ...base, zIndex: 1 }).success,
    ).toBe(false);
  });
});

describe("resolved text node", () => {
  it("accepts the exact node and all canonical font weights", () => {
    expect(resolvedTextNodeV1Schema.parse(textNode)).toEqual(textNode);
    for (const fontWeight of [100, 200, 300, 400, 500, 600, 700, 800, 900]) {
      expect(
        resolvedTextNodeV1Schema.safeParse({ ...textNode, fontWeight }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid weights, colors, omitted nullable fields, and extras", () => {
    const withoutMaxLines: Record<string, unknown> = { ...textNode };
    delete withoutMaxLines.maxLines;
    for (const candidate of [
      { ...textNode, fontWeight: 450 },
      { ...textNode, color: "red" },
      withoutMaxLines,
      { ...textNode, debug: true },
    ]) {
      expect(resolvedTextNodeV1Schema.safeParse(candidate).success).toBe(false);
    }
  });
});

describe("resolved image and video nodes", () => {
  it("accepts image fit, mask, and explicit nullable fields", () => {
    expect(resolvedImageNodeV1Schema.parse(imageNode)).toEqual(imageNode);
    for (const fit of ["cover", "contain", "fill"]) {
      expect(
        resolvedImageNodeV1Schema.safeParse({
          ...imageNode,
          fit,
          borderRadius: 12,
          mask: "roundedRect",
        }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid image fit, missing nullable fields, and extras", () => {
    const withoutMask: Record<string, unknown> = { ...imageNode };
    delete withoutMask.mask;
    for (const candidate of [
      { ...imageNode, fit: "crop" },
      withoutMask,
      { ...imageNode, mask: "path" },
      { ...imageNode, rendererHint: "canvas" },
    ]) {
      expect(resolvedImageNodeV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("accepts zero and fractional video playback", () => {
    for (const requestedPlaybackMs of [0, 0.25, 1_000.5]) {
      expect(
        resolvedVideoNodeV1Schema.safeParse({
          ...videoNode,
          requestedPlaybackMs,
        }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid video playback and unknown fields", () => {
    for (const candidate of [
      { ...videoNode, requestedPlaybackMs: -1 },
      { ...videoNode, requestedPlaybackMs: Number.NaN },
      { ...videoNode, requestedPlaybackMs: Number.POSITIVE_INFINITY },
      { ...videoNode, loop: "yes" },
      { ...videoNode, startOffsetMs: 10 },
    ]) {
      expect(resolvedVideoNodeV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });
});

describe("resolved shape, device, and card nodes", () => {
  it.each(["rectangle", "ellipse", "line"])("accepts shape %s", (shape) => {
    expect(
      resolvedShapeNodeV1Schema.safeParse({ ...shapeNode, shape }).success,
    ).toBe(true);
  });

  it("requires explicit shape nulls and rejects unsupported shapes", () => {
    const withoutStroke: Record<string, unknown> = { ...shapeNode };
    delete withoutStroke.stroke;
    expect(resolvedShapeNodeV1Schema.safeParse(withoutStroke).success).toBe(
      false,
    );
    expect(
      resolvedShapeNodeV1Schema.safeParse({ ...shapeNode, shape: "path" })
        .success,
    ).toBe(false);
    expect(
      resolvedShapeNodeV1Schema.safeParse({ ...shapeNode, svg: "<svg/>" })
        .success,
    ).toBe(false);
  });

  it("accepts image device screens only with explicit null playback", () => {
    expect(resolvedDeviceNodeV1Schema.parse(deviceNode)).toEqual(deviceNode);
    const withoutPlayback: Record<string, unknown> = { ...deviceNode };
    delete withoutPlayback.screenPlayback;
    expect(resolvedDeviceNodeV1Schema.safeParse(withoutPlayback).success).toBe(
      false,
    );
    expect(
      resolvedDeviceNodeV1Schema.safeParse({
        ...deviceNode,
        screenPlayback: {
          requestedPlaybackMs: 0,
          loop: false,
          muted: true,
        },
      }).success,
    ).toBe(false);
  });

  it("accepts video device screens only with strict playback state", () => {
    const videoDevice = {
      ...deviceNode,
      screenSource: runtimeVideoSource,
      screenPlayback: {
        requestedPlaybackMs: 250.5,
        loop: false,
        muted: true,
      },
    };
    expect(resolvedDeviceNodeV1Schema.parse(videoDevice)).toEqual(videoDevice);
    expect(
      resolvedDeviceScreenPlaybackV1Schema.safeParse(videoDevice.screenPlayback)
        .success,
    ).toBe(true);
    expect(
      resolvedDeviceNodeV1Schema.safeParse({
        ...videoDevice,
        screenPlayback: null,
      }).success,
    ).toBe(false);
    expect(
      resolvedDeviceNodeV1Schema.safeParse({
        ...videoDevice,
        screenPlayback: { ...videoDevice.screenPlayback, extra: true },
      }).success,
    ).toBe(false);
  });

  it("rejects audio device screens and invalid playback values", () => {
    const audioSource = {
      source: "runtimeMedia",
      media: { mediaId: "audio-upload", mediaType: "audio" },
    } as const;
    for (const candidate of [
      { ...deviceNode, screenSource: audioSource },
      {
        ...deviceNode,
        screenSource: runtimeVideoSource,
        screenPlayback: {
          requestedPlaybackMs: -1,
          loop: false,
          muted: true,
        },
      },
      {
        ...deviceNode,
        screenSource: runtimeVideoSource,
        screenPlayback: {
          requestedPlaybackMs: Number.NaN,
          loop: false,
          muted: true,
        },
      },
    ]) {
      expect(resolvedDeviceNodeV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("rejects raw renderer fields on device nodes", () => {
    for (const extra of ["html", "svg", "path", "frameMarkup"]) {
      expect(
        resolvedDeviceNodeV1Schema.safeParse({
          ...deviceNode,
          [extra]: "unsafe",
        }).success,
      ).toBe(false);
    }
  });

  it("accepts every card shadow preset and explicit null", () => {
    for (const shadowPreset of [null, "none", "sm", "md", "lg", "glow"]) {
      expect(
        resolvedCardNodeV1Schema.safeParse({ ...cardNode, shadowPreset })
          .success,
      ).toBe(true);
    }
  });

  it("rejects invalid card presets, children, and omitted nullable fields", () => {
    const withoutBorderColor: Record<string, unknown> = { ...cardNode };
    delete withoutBorderColor.borderColor;
    for (const candidate of [
      { ...cardNode, shadowPreset: "xl" },
      { ...cardNode, children: [] },
      { ...cardNode, content: "nested" },
      withoutBorderColor,
    ]) {
      expect(resolvedCardNodeV1Schema.safeParse(candidate).success).toBe(false);
    }
  });
});

describe("resolved effects", () => {
  it.each([
    { type: "glow", color: "#AABBCC", intensity: 0.5, blur: 25 },
    { type: "grain", amount: 0.25, seed: 42 },
    {
      type: "dotPattern",
      color: "#AABBCC",
      spacing: 20,
      radius: 4,
      opacity: 0.5,
    },
    {
      type: "gridPattern",
      color: "#AABBCC",
      spacing: 20,
      lineWidth: 2,
      opacity: 0.5,
    },
  ])("accepts effect $type", (effect) => {
    expect(resolvedEffectV1Schema.safeParse(effect).success).toBe(true);
  });

  it("keeps common blur independent from glow blur", () => {
    expect(resolvedEffectNodeV1Schema.parse(effectNode)).toMatchObject({
      blur: 10,
      effect: { type: "glow", blur: 25 },
    });
  });

  it("rejects custom shaders and unknown effect fields", () => {
    for (const effect of [
      { type: "shader", code: "void main() {}" },
      {
        type: "glow",
        color: "#FFFFFF",
        intensity: 0.5,
        blur: 4,
        cssFilter: "blur(4px)",
      },
    ]) {
      expect(resolvedEffectV1Schema.safeParse(effect).success).toBe(false);
    }
  });
});

describe("exact resolved visual-node union", () => {
  it("accepts exactly all seven branches", () => {
    for (const node of allVisualNodes) {
      expect(resolvedVisualNodeV1Schema.safeParse(node).success).toBe(true);
    }
  });

  it.each(["group", "audio", "component", "custom"])(
    "rejects renderer node type %s",
    (type) => {
      expect(
        resolvedVisualNodeV1Schema.safeParse({ ...commonNode, type }).success,
      ).toBe(false);
    },
  );

  it.each(["debug", "metadata", "locked", "rawTemplateData", "extensions"])(
    "rejects public node extension %s",
    (field) => {
      expect(
        resolvedVisualNodeV1Schema.safeParse({ ...textNode, [field]: {} })
          .success,
      ).toBe(false);
    },
  );
});
