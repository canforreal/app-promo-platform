import { describe, expect, it } from "vitest";

import { validateTemplateV1 } from "../src/index.ts";
import { validTemplateV1Input } from "./template-v1-fixture.ts";

interface FixtureScene {
  layers: Record<string, unknown>[];
}

function fixtureScenes(template: Record<string, unknown>): FixtureScene[] {
  return template.scenes as FixtureScene[];
}

function group(id: string, childLayerIds: string[]): Record<string, unknown> {
  return {
    id,
    type: "group",
    transform: { x: 0, y: 0, width: 100, height: 100 },
    childLayerIds,
  };
}

function setIntroGroups(
  template: Record<string, unknown>,
  groups: Record<string, unknown>[],
): void {
  const intro = fixtureScenes(template)[0];
  if (intro === undefined) {
    throw new Error("Missing intro scene");
  }
  intro.layers = intro.layers.filter((layer) => layer.type !== "group");
  intro.layers.push(...groups);
}

function expectGroupCode(template: unknown, code: string): void {
  const result = validateTemplateV1(template);
  expect(result.valid).toBe(false);
  if (!result.valid) {
    expect(result.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ code })]),
    );
  }
}

describe("group graph semantics", () => {
  it("accepts existing same-scene children and preserves their order", () => {
    const template = validTemplateV1Input();
    const before = JSON.stringify(template);
    expect(validateTemplateV1(template).valid).toBe(true);
    expect(JSON.stringify(template)).toBe(before);
    const introGroup = fixtureScenes(template)[0]?.layers.find(
      (layer) => layer.id === "intro-group",
    );
    expect(introGroup?.childLayerIds).toEqual(["headline", "card"]);
  });

  it("rejects missing and cross-scene children", () => {
    const missing = validTemplateV1Input();
    setIntroGroups(missing, [group("group-a", ["missing-layer"])]);
    expectGroupCode(missing, "group_child_not_found");

    const crossScene = validTemplateV1Input();
    setIntroGroups(crossScene, [group("group-a", ["hero"])]);
    expectGroupCode(crossScene, "group_cross_scene_child");
  });

  it("accepts one parent and rejects multiple parents", () => {
    const oneParent = validTemplateV1Input();
    setIntroGroups(oneParent, [group("group-a", ["headline"])]);
    expect(validateTemplateV1(oneParent).valid).toBe(true);

    const multipleParents = validTemplateV1Input();
    setIntroGroups(multipleParents, [
      group("group-a", ["headline"]),
      group("group-b", ["headline"]),
    ]);
    expectGroupCode(multipleParents, "group_multiple_parents");
  });

  it("accepts acyclic nested groups", () => {
    const template = validTemplateV1Input();
    setIntroGroups(template, [
      group("group-a", ["group-b"]),
      group("group-b", ["headline"]),
    ]);
    expect(validateTemplateV1(template).valid).toBe(true);
  });

  it("keeps direct self-reference rejection from structural validation", () => {
    const template = validTemplateV1Input();
    setIntroGroups(template, [group("group-a", ["group-a"])]);
    expect(validateTemplateV1(template).valid).toBe(false);
  });

  it("rejects two-node and three-node cycles deterministically", () => {
    const twoNode = validTemplateV1Input();
    setIntroGroups(twoNode, [
      group("group-a", ["group-b"]),
      group("group-b", ["group-a"]),
    ]);
    expectGroupCode(twoNode, "group_cycle");

    const threeNode = validTemplateV1Input();
    setIntroGroups(threeNode, [
      group("group-a", ["group-b"]),
      group("group-b", ["group-c"]),
      group("group-c", ["group-a"]),
    ]);
    const first = validateTemplateV1(threeNode);
    const second = validateTemplateV1(threeNode);
    expect(first).toEqual(second);
    expectGroupCode(threeNode, "group_cycle");
  });
});
