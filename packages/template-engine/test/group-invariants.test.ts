import type { SceneV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { flattenSceneVisualLayersV1 } from "../src/groups/flatten.js";
import { group, scene, shape } from "./group-flattening-fixtures.js";

function expectInvariant(input: SceneV1, localTimeMs = 0) {
  const result = flattenSceneVisualLayersV1(input, {}, localTimeMs);
  expect(result.ok).toBe(false);
  if (!result.ok)
    expect(result.errors[0]?.code).toBe("engine_invariant_violation");
}

describe("Task 6 impossible group graph states", () => {
  it("rejects a group cycle without recursion or repair", () => {
    expectInvariant(
      scene([group("group-a", ["group-b"]), group("group-b", ["group-a"])]),
    );
  });

  it("rejects self-reference", () => {
    const valid = scene([group("group-a", ["visual"]), shape("visual")]);
    const first = valid.layers[0];
    if (first === undefined) throw new Error("Fixture failed");
    expectInvariant({
      ...valid,
      layers: [{ ...first, childLayerIds: ["group-a"] }, valid.layers[1]],
    } as SceneV1);
  });

  it("rejects a child with multiple group parents", () => {
    expectInvariant(
      scene([
        group("group-a", ["visual"]),
        group("group-b", ["visual"]),
        shape("visual"),
      ]),
    );
  });

  it("rejects an unknown or cross-scene child", () => {
    expectInvariant(scene([group("group-a", ["missing"])]));
  });

  it("rejects duplicate layer IDs when validation is bypassed", () => {
    const valid = scene([shape("visual")]);
    const invalid = {
      ...valid,
      layers: [valid.layers[0], valid.layers[0]],
    } as SceneV1;
    expectInvariant(invalid);
  });

  it("rejects duplicate child membership when validation is bypassed", () => {
    const valid = scene([group("group-a", ["visual"]), shape("visual")]);
    const invalid = {
      ...valid,
      layers: [
        { ...valid.layers[0], childLayerIds: ["visual", "visual"] },
        valid.layers[1],
      ],
    } as SceneV1;
    expectInvariant(invalid);
  });

  it("rejects negative and non-finite scene-local time", () => {
    const input = scene([shape("visual")]);
    for (const time of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expectInvariant(input, time);
    }
  });

  it("rejects a non-finite generated matrix when validation is bypassed", () => {
    const valid = scene([
      group("group-a", ["visual"], {
        transform: {
          x: 0,
          y: 0,
          width: 100,
          height: 100,
          scaleX: 100,
          scaleY: 1,
          rotationDeg: 0,
          anchorX: 0,
          anchorY: 0,
        },
      }),
      shape("visual"),
    ]);
    const layer = valid.layers[1];
    if (layer === undefined) throw new Error("Fixture failed");
    const invalid = {
      ...valid,
      layers: [
        valid.layers[0],
        {
          ...layer,
          transform: { ...layer.transform, x: Number.MAX_VALUE },
        },
      ],
    } as SceneV1;
    expectInvariant(invalid);
  });
});
