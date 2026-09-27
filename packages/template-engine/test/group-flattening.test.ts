import type { LayerAspectOverrideV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { flattenSceneVisualLayersV1 } from "../src/groups/flatten.js";
import {
  effect,
  group,
  scene,
  shape,
  transform,
} from "./group-flattening-fixtures.js";

function unwrap(result: ReturnType<typeof flattenSceneVisualLayersV1>) {
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Flatten failed");
  return result.value;
}

function overflowingGroupBranch(
  gate: Record<string, unknown> = {},
  gateIndex = 0,
) {
  const groups = Array.from({ length: 156 }, (_, index) =>
    group(
      `overflow-group-${index}`,
      [index === 155 ? "overflow-leaf" : `overflow-group-${index + 1}`],
      {
        transform: transform({ scaleX: 100, scaleY: 100 }),
        ...(index === gateIndex ? gate : {}),
      },
    ),
  );
  return [...groups, shape("overflow-leaf")];
}

describe("Task 6 transform composition and flattening", () => {
  it("composes nested group transforms ancestor to descendant", () => {
    const input = scene([
      group("group-a", ["group-b"], {
        transform: transform({ rotationDeg: 90 }),
      }),
      group("group-b", ["visual-c"], {
        transform: transform({ x: 10 }),
      }),
      shape("visual-c", { transform: transform({ x: 5 }) }),
    ]);
    const [node] = unwrap(flattenSceneVisualLayersV1(input, {}, 0));
    expect(node?.worldTransform.tx).toBeCloseTo(0, 12);
    expect(node?.worldTransform.ty).toBeCloseTo(15, 12);
  });

  it("uses an animated group local transform for its descendant", () => {
    const input = scene([
      group("group-a", ["visual"], {
        animations: [
          {
            property: "x",
            keyframes: [
              { timeMs: 0, value: 0, easing: "linear" },
              { timeMs: 100, value: 100, easing: "linear" },
            ],
          },
        ],
      }),
      shape("visual", { transform: transform({ x: 10 }) }),
    ]);
    const [node] = unwrap(flattenSceneVisualLayersV1(input, {}, 25.5));
    expect(node?.worldTransform.tx).toBe(35.5);
  });

  it("applies aspect override before local animation and parent composition", () => {
    const input = scene([
      group("group-a", ["visual"], { transform: transform({ x: 10 }) }),
      shape("visual", {
        transform: transform({ x: 5, width: 100, height: 25 }),
        animations: [
          {
            property: "x",
            keyframes: [{ timeMs: 100, value: 80, easing: "linear" }],
          },
        ],
      }),
    ]);
    const overrides: Record<string, LayerAspectOverrideV1> = {
      visual: { transform: { x: 40, width: 250 } },
    };
    expect(
      unwrap(flattenSceneVisualLayersV1(input, overrides, 50))[0],
    ).toMatchObject({
      width: 250,
      height: 25,
      worldTransform: { tx: 50 },
    });
    expect(
      unwrap(flattenSceneVisualLayersV1(input, overrides, 100))[0]
        ?.worldTransform.tx,
    ).toBe(90);
  });

  it("emits grouped and nested visual leaves exactly once, never groups", () => {
    const input = scene([
      shape("top"),
      group("group-a", ["nested-group", "child"]),
      shape("child"),
      group("nested-group", ["leaf"]),
      shape("leaf"),
    ]);
    expect(
      unwrap(flattenSceneVisualLayersV1(input, {}, 0)).map(
        (node) => node.layerId,
      ),
    ).toEqual(["top", "child", "leaf"]);
  });

  it("sorts by own zIndex then own scene index and ignores group ordering", () => {
    const input = scene([
      shape("equal-first", { zIndex: 2 }),
      group("group-high", ["low", "equal-second"], { zIndex: 999 }),
      shape("equal-second", { zIndex: 2 }),
      shape("low", { zIndex: -1 }),
    ]);
    const nodes = unwrap(flattenSceneVisualLayersV1(input, {}, 0));
    expect(nodes.map((node) => node.layerId)).toEqual([
      "low",
      "equal-first",
      "equal-second",
    ]);
    expect(nodes.map((node) => node.originalSceneIndex)).toEqual([3, 0, 2]);
  });
});

describe("Task 6 group propagation", () => {
  it.each([
    ["hidden ancestor", { visible: false }, {}],
    ["inactive ancestor", { activeRange: { startMs: 10, endMs: 20 } }, {}],
    ["inactive child", {}, { activeRange: { startMs: 10, endMs: 20 } }],
  ])("omits a visual behind an %s gate", (_name, parent, child) => {
    const input = scene([
      group("group-a", ["visual"], parent),
      shape("visual", child),
    ]);
    expect(unwrap(flattenSceneVisualLayersV1(input, {}, 0))).toEqual([]);
  });

  it("propagates a hidden deeper ancestor", () => {
    const input = scene([
      group("outer", ["inner"], { visible: false }),
      group("inner", ["visual"]),
      shape("visual"),
    ]);
    expect(unwrap(flattenSceneVisualLayersV1(input, {}, 0))).toEqual([]);
  });

  it("uses aspect-adjusted group visibility for pruning", () => {
    const input = scene([group("group-a", ["visual"]), shape("visual")]);
    expect(
      unwrap(
        flattenSceneVisualLayersV1(input, { "group-a": { visible: false } }, 0),
      ),
    ).toEqual([]);
  });

  it.each([
    ["hidden", { visible: false }],
    ["inactive", { activeRange: { startMs: 100, endMs: 900 } }],
  ])(
    "prunes a deep %s ancestor branch before transform propagation",
    (_name, gate) => {
      const input = scene(overflowingGroupBranch(gate));
      const before = JSON.stringify(input);
      const first = flattenSceneVisualLayersV1(input, {}, 0);
      const second = flattenSceneVisualLayersV1(input, {}, 0);
      expect(first).toEqual({ ok: true, value: [] });
      expect(second).toEqual(first);
      expect(JSON.stringify(input)).toBe(before);
    },
  );

  it("prunes at a nested gate and preserves visible sibling ordering", () => {
    const input = scene([
      ...overflowingGroupBranch({ visible: false }, 1),
      shape("visible-high", { zIndex: 2 }),
      shape("visible-low", { zIndex: -1 }),
    ]);
    expect(
      unwrap(flattenSceneVisualLayersV1(input, {}, 0)).map(
        (node) => node.layerId,
      ),
    ).toEqual(["visible-low", "visible-high"]);
  });

  it("keeps active deep non-finite propagation fail-closed", () => {
    expect(
      flattenSceneVisualLayersV1(scene(overflowingGroupBranch()), {}, 0),
    ).toEqual({
      ok: false,
      errors: [
        {
          code: "engine_invariant_violation",
          path: null,
          message: "Group propagation produced a non-finite result",
        },
      ],
    });
  });

  it.each([100, 900])(
    "keeps ancestor activeRange inclusive at %dms",
    (localTimeMs) => {
      const input = scene([
        group("ranged", ["visual"], {
          activeRange: { startMs: 100, endMs: 900 },
        }),
        shape("visual"),
      ]);
      expect(
        unwrap(flattenSceneVisualLayersV1(input, {}, localTimeMs)).map(
          (node) => node.layerId,
        ),
      ).toEqual(["visual"]);
    },
  );

  it("emits when all gates are active and preserves zero opacity", () => {
    const input = scene([
      group("outer", ["inner"], { opacity: 0.5 }),
      group("inner", ["visual"], { opacity: 0 }),
      shape("visual", { opacity: 0.25 }),
    ]);
    expect(
      unwrap(flattenSceneVisualLayersV1(input, {}, 0)).map(
        (node) => node.opacity,
      ),
    ).toEqual([0]);
  });

  it("multiplies nested opacity", () => {
    const input = scene([
      group("outer", ["inner"], { opacity: 0.5 }),
      group("inner", ["visual"], { opacity: 0.4 }),
      shape("visual", { opacity: 0.25 }),
    ]);
    expect(
      unwrap(flattenSceneVisualLayersV1(input, {}, 0))[0]?.opacity,
    ).toBeCloseTo(0.05, 12);
  });

  it("multiplies one group opacity by its child opacity", () => {
    const input = scene([
      group("group-a", ["visual"], { opacity: 0.5 }),
      shape("visual", { opacity: 0.4 }),
    ]);
    expect(
      unwrap(flattenSceneVisualLayersV1(input, {}, 0))[0]?.opacity,
    ).toBeCloseTo(0.2, 12);
  });

  it.each([
    [[], [], 0],
    [[40], [], 40],
    [[], [30], 30],
    [[100, 200], [50], 350],
    [[300, 300], [100], 500],
  ])(
    "adds generic group/child blur and clamps once",
    (groupBlurs, childBlurs, expected) => {
      const layers = [
        group("outer", ["visual"], {
          animations: groupBlurs.map((value) => ({
            property: "blur",
            keyframes: [{ timeMs: 0, value, easing: "linear" }],
          })),
        }),
        shape("visual", {
          animations: childBlurs.map((value) => ({
            property: "blur",
            keyframes: [{ timeMs: 0, value, easing: "linear" }],
          })),
        }),
      ];
      if (groupBlurs.length > 1) {
        layers.splice(
          1,
          0,
          group("inner", ["visual"], {
            animations: [
              {
                property: "blur",
                keyframes: [
                  { timeMs: 0, value: groupBlurs[1], easing: "linear" },
                ],
              },
            ],
          }),
        );
        (layers[0] as { childLayerIds: string[] }).childLayerIds = ["inner"];
        (layers[0] as { animations: unknown[] }).animations = [
          {
            property: "blur",
            keyframes: [{ timeMs: 0, value: groupBlurs[0], easing: "linear" }],
          },
        ];
      }
      expect(
        unwrap(flattenSceneVisualLayersV1(scene(layers), {}, 0))[0]?.blur,
      ).toBe(expected);
    },
  );

  it("keeps EffectLayer glow blur separate from generic common blur", () => {
    const input = scene([
      group("group-a", ["glow"], {
        animations: [
          {
            property: "blur",
            keyframes: [{ timeMs: 0, value: 20, easing: "linear" }],
          },
        ],
      }),
      effect("glow", {
        animations: [
          {
            property: "blur",
            keyframes: [{ timeMs: 0, value: 10, easing: "linear" }],
          },
        ],
      }),
    ]);
    const before = JSON.stringify(input);
    expect(unwrap(flattenSceneVisualLayersV1(input, {}, 0))[0]?.blur).toBe(30);
    expect(input.layers[1]).toMatchObject({ effect: { blur: 77 } });
    expect(JSON.stringify(input)).toBe(before);
  });

  it("is deterministic and does not mutate scene, child arrays, or overrides", () => {
    const input = scene([group("group-a", ["visual"]), shape("visual")]);
    const overrides = { visual: { transform: { x: 12 } } };
    const before = JSON.stringify({ input, overrides });
    const first = flattenSceneVisualLayersV1(input, overrides, 12.5);
    const second = flattenSceneVisualLayersV1(input, overrides, 12.5);
    expect(first).toEqual(second);
    expect(JSON.stringify({ input, overrides })).toBe(before);
  });
});
