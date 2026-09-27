import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  aspectVariantCollectionV1Schema,
  aspectVariantV1Schema,
  durationVariantCollectionV1Schema,
  durationVariantV1Schema,
  validateAspectVariantCollectionV1,
  validateDurationVariantContextV1,
} from "../src/index.ts";

function aspect(id: "portrait" | "square" | "landscape") {
  return {
    id,
    canvas: { width: 1_080, height: id === "landscape" ? 1_080 : 1_920 },
    layerOverrides: {},
  };
}

describe("AspectVariantV1", () => {
  it.each(["portrait", "square", "landscape"] as const)(
    "accepts canonical id %s",
    (id) =>
      expect(aspectVariantV1Schema.safeParse(aspect(id)).success).toBe(true),
  );

  it("accepts partial transforms, visibility, and structural text overrides", () => {
    expect(
      aspectVariantV1Schema.parse({
        ...aspect("portrait"),
        layerOverrides: {
          hero: {
            transform: { x: -20, scaleX: 1.5, anchorY: 1 },
            visible: false,
            fontSize: 48,
            maxLines: 2,
            minFontSize: 20,
          },
        },
      }).layerOverrides.hero,
    ).toEqual({
      transform: { x: -20, scaleX: 1.5, anchorY: 1 },
      visible: false,
      fontSize: 48,
      maxLines: 2,
      minFontSize: 20,
    });
  });

  it("rejects invalid canvas, empty transforms, invalid layer keys, and unknown fields", () => {
    expect(
      aspectVariantV1Schema.safeParse({
        ...aspect("portrait"),
        canvas: { width: 0, height: 100 },
      }).success,
    ).toBe(false);
    expect(
      aspectVariantV1Schema.safeParse({
        ...aspect("portrait"),
        layerOverrides: { hero: { transform: {} } },
      }).success,
    ).toBe(false);
    expect(
      aspectVariantV1Schema.safeParse({
        ...aspect("portrait"),
        layerOverrides: { "../hero": { visible: true } },
      }).success,
    ).toBe(false);
    expect(
      aspectVariantV1Schema.safeParse({ ...aspect("portrait"), dpi: 72 })
        .success,
    ).toBe(false);
  });

  it.each([
    { type: "text" },
    { content: "changed" },
    { source: { kind: "input", inputId: "image" } },
    { animations: [] },
    { zIndex: 10 },
    { activeRange: { startMs: 0, endMs: 10 } },
    { fontDependencyId: "font" },
  ])("rejects forbidden override fields %#", (forbidden) => {
    expect(
      aspectVariantV1Schema.safeParse({
        ...aspect("portrait"),
        layerOverrides: { hero: forbidden },
      }).success,
    ).toBe(false);
  });

  it("rejects duplicate IDs and more than three variants while preserving order", () => {
    expect(
      validateAspectVariantCollectionV1([aspect("square"), aspect("square")]),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_aspect_variant" })],
    });
    expect(
      aspectVariantCollectionV1Schema.safeParse([
        aspect("portrait"),
        aspect("square"),
        aspect("landscape"),
        aspect("portrait"),
      ]).success,
    ).toBe(false);
    expect(
      aspectVariantCollectionV1Schema
        .parse([aspect("landscape"), aspect("portrait")])
        .map(({ id }) => id),
    ).toEqual(["landscape", "portrait"]);
  });
});

function durationVariant(id: string, sceneDurationsMs = { intro: 1_000 }) {
  return { id, sceneDurationsMs };
}

describe("DurationVariantV1", () => {
  it("accepts canonical IDs and strict positive integer duration maps", () => {
    expect(durationVariantV1Schema.parse(durationVariant("short"))).toEqual(
      durationVariant("short"),
    );
    for (const value of [0, -1, 1.5, Number.POSITIVE_INFINITY]) {
      expect(
        durationVariantV1Schema.safeParse(
          durationVariant("bad", { intro: value }),
        ).success,
      ).toBe(false);
    }
    expect(
      durationVariantV1Schema.safeParse({
        ...durationVariant("short"),
        fallback: true,
      }).success,
    ).toBe(false);
  });

  it("enforces unique IDs and the 20-variant bound without sorting", () => {
    expect(
      durationVariantCollectionV1Schema.safeParse([
        durationVariant("same"),
        durationVariant("same"),
      ]).success,
    ).toBe(false);
    const maximum = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.durationVariants },
      (_, index) => durationVariant(`variant-${index}`),
    );
    expect(durationVariantCollectionV1Schema.safeParse(maximum).success).toBe(
      true,
    );
    expect(
      durationVariantCollectionV1Schema.safeParse([
        ...maximum,
        durationVariant("over-limit"),
      ]).success,
    ).toBe(false);
    expect(
      durationVariantCollectionV1Schema
        .parse([durationVariant("second"), durationVariant("first")])
        .map(({ id }) => id),
    ).toEqual(["second", "first"]);
  });

  it("accepts a complete scene map and rejects missing or unknown scenes", () => {
    const scenes = [
      { id: "intro", durationMs: 1_000 },
      { id: "outro", durationMs: 1_000 },
    ];
    expect(
      validateDurationVariantContextV1(
        durationVariant("valid", { intro: 800, outro: 900 }),
        scenes,
        [],
      ).valid,
    ).toBe(true);
    expect(
      validateDurationVariantContextV1(
        durationVariant("missing", { intro: 800 }),
        scenes,
        [],
      ),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "incomplete_duration_map" })],
    });
    expect(
      validateDurationVariantContextV1(
        durationVariant("unknown", { intro: 800, outro: 900, extra: 100 }),
        scenes,
        [],
      ),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unknown_duration_scene" })],
    });
  });

  it("rejects a shorter variant that invalidates a fixed transition", () => {
    expect(
      validateDurationVariantContextV1(
        durationVariant("short", { intro: 200, outro: 1_000 }),
        [
          { id: "intro", durationMs: 1_000 },
          { id: "outro", durationMs: 1_000 },
        ],
        [
          {
            fromSceneId: "intro",
            toSceneId: "outro",
            type: "fade",
            durationMs: 300,
            easing: "linear",
          },
        ],
      ),
    ).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "transition_duration_invalid" }),
      ],
    });
  });
});
