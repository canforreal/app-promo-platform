import { describe, expect, it } from "vitest";

import {
  cardLayerFoundationV1Schema,
  deviceLayerFoundationV1Schema,
} from "../src/index.ts";
import { validateTask6LayerFoundationV1 } from "../src/task6-layers.ts";

const transform = { x: 0, y: 0, width: 400, height: 800 } as const;

function deviceLayer() {
  return {
    id: "hero-device",
    type: "device",
    transform,
    deviceDependencyId: "device-iphone",
    screenSource: { kind: "input", inputId: "hero-screen" },
    screenFit: "cover",
  } as const;
}

function cardLayer() {
  return {
    id: "hero-card",
    type: "card",
    transform,
    background: { kind: "theme", token: "background" },
    borderRadius: 24,
  } as const;
}

describe("device layer foundation", () => {
  it("accepts input and asset screen sources with common defaults", () => {
    expect(deviceLayerFoundationV1Schema.parse(deviceLayer())).toMatchObject({
      type: "device",
      screenSource: { kind: "input", inputId: "hero-screen" },
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
    });
    expect(
      deviceLayerFoundationV1Schema.safeParse({
        ...deviceLayer(),
        screenSource: { kind: "asset", dependencyId: "screen-asset" },
      }).success,
    ).toBe(true);
  });

  it("reuses the cover, contain, and fill fit contract", () => {
    for (const screenFit of ["cover", "contain", "fill"]) {
      expect(
        deviceLayerFoundationV1Schema.safeParse({
          ...deviceLayer(),
          screenFit,
        }).success,
      ).toBe(true);
    }
    expect(
      deviceLayerFoundationV1Schema.safeParse({
        ...deviceLayer(),
        screenFit: "scale-down",
      }).success,
    ).toBe(false);
  });

  it("requires a structurally valid device dependency ID", () => {
    expect(
      deviceLayerFoundationV1Schema.safeParse({
        ...deviceLayer(),
        deviceDependencyId: "device_01",
      }).success,
    ).toBe(true);
    for (const deviceDependencyId of ["", "../device", "device model"]) {
      expect(
        deviceLayerFoundationV1Schema.safeParse({
          ...deviceLayer(),
          deviceDependencyId,
        }).success,
      ).toBe(false);
    }
  });

  it("rejects remote, filesystem, base64, and raw markup screen sources", () => {
    for (const screenSource of [
      { url: "https://example.test/screen.png" },
      { path: "C:\\screens\\screen.png" },
      { data: "data:image/png;base64,AAAA" },
      { html: "<video></video>" },
    ]) {
      expect(
        deviceLayerFoundationV1Schema.safeParse({
          ...deviceLayer(),
          screenSource,
        }).success,
      ).toBe(false);
    }
  });

  it("rejects runtime device fields, unknown fields, and animations", () => {
    for (const extra of [
      { framePath: "/devices/frame.svg" },
      { componentName: "IPhone" },
      { cssClass: "device" },
      { animations: [] },
    ]) {
      expect(
        deviceLayerFoundationV1Schema.safeParse({
          ...deviceLayer(),
          ...extra,
        }).success,
      ).toBe(false);
    }
  });

  it("returns stable device validation codes", () => {
    expect(
      validateTask6LayerFoundationV1({
        ...deviceLayer(),
        deviceDependencyId: "../device",
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_device_dependency" })],
    });
    expect(
      validateTask6LayerFoundationV1({
        ...deviceLayer(),
        screenSource: { url: "https://example.test/screen.png" },
      }),
    ).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "invalid_device_screen_source" }),
      ],
    });
  });
});

describe("card layer foundation", () => {
  it("accepts its required fields and common defaults", () => {
    expect(cardLayerFoundationV1Schema.parse(cardLayer())).toMatchObject({
      type: "card",
      borderRadius: 24,
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
    });
  });

  it("accepts static, input, and theme backgrounds", () => {
    for (const background of [
      { kind: "static", value: "#123456" },
      { kind: "input", inputId: "card-color" },
      { kind: "theme", token: "background" },
    ]) {
      expect(
        cardLayerFoundationV1Schema.safeParse({
          ...cardLayer(),
          background,
        }).success,
      ).toBe(true);
    }
  });

  it("requires finite non-negative border radius", () => {
    for (const borderRadius of [0, 12.5, 100_000]) {
      expect(
        cardLayerFoundationV1Schema.safeParse({
          ...cardLayer(),
          borderRadius,
        }).success,
      ).toBe(true);
    }
    for (const borderRadius of [-1, Number.NaN, Infinity, "24px"]) {
      expect(
        cardLayerFoundationV1Schema.safeParse({
          ...cardLayer(),
          borderRadius,
        }).success,
      ).toBe(false);
    }
  });

  it("accepts optional border fields independently", () => {
    expect(
      cardLayerFoundationV1Schema.safeParse({
        ...cardLayer(),
        borderColor: { kind: "static", value: "#FFFFFF" },
      }).success,
    ).toBe(true);
    expect(
      cardLayerFoundationV1Schema.safeParse({
        ...cardLayer(),
        borderWidth: 2.5,
      }).success,
    ).toBe(true);
    for (const borderWidth of [-1, Infinity, "2px"]) {
      expect(
        cardLayerFoundationV1Schema.safeParse({
          ...cardLayer(),
          borderWidth,
        }).success,
      ).toBe(false);
    }
  });

  it("accepts exactly the five canonical shadow presets", () => {
    for (const shadowPreset of ["none", "sm", "md", "lg", "glow"]) {
      expect(
        cardLayerFoundationV1Schema.safeParse({
          ...cardLayer(),
          shadowPreset,
        }).success,
      ).toBe(true);
    }
    expect(
      validateTask6LayerFoundationV1({
        ...cardLayer(),
        shadowPreset: "xl",
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_shadow_preset" })],
    });
  });

  it("rejects child content, CSS shadows, gradients, and unknown fields", () => {
    for (const extra of [
      { children: ["headline"] },
      { childLayerIds: ["headline"] },
      { content: [] },
      { slots: {} },
      { componentRef: "glass-card" },
      { boxShadow: "0 4px 20px black" },
      { background: "linear-gradient(red, blue)" },
      { animations: [] },
    ]) {
      expect(
        cardLayerFoundationV1Schema.safeParse({
          ...cardLayer(),
          ...extra,
        }).success,
      ).toBe(false);
    }
  });
});
