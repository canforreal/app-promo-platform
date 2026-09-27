import type { GroupLayerV1, LayerV1 } from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";

export interface SceneGroupIndexV1 {
  readonly layerById: ReadonlyMap<string, LayerV1>;
  readonly originalIndexById: ReadonlyMap<string, number>;
  readonly parentGroupIdByChildId: ReadonlyMap<string, string>;
}

function invariant(path: Array<string | number>, message: string) {
  return {
    ok: false as const,
    errors: [runtimeError("engine_invariant_violation", path, message)],
  };
}

export function buildSceneGroupIndexV1(
  layers: readonly LayerV1[],
): TemplateEngineResult<SceneGroupIndexV1> {
  const layerById = new Map<string, LayerV1>();
  const originalIndexById = new Map<string, number>();
  for (const [index, layer] of layers.entries()) {
    if (layerById.has(layer.id)) {
      return invariant(
        ["layers", index, "id"],
        "Duplicate layer ID invariant failed",
      );
    }
    layerById.set(layer.id, layer);
    originalIndexById.set(layer.id, index);
  }

  const parentGroupIdByChildId = new Map<string, string>();
  for (const [groupIndex, layer] of layers.entries()) {
    if (layer.type !== "group") continue;
    const childIds = new Set<string>();
    for (const [childIndex, childId] of layer.childLayerIds.entries()) {
      const path = ["layers", groupIndex, "childLayerIds", childIndex];
      if (childId === layer.id) {
        return invariant(path, "Group self-reference invariant failed");
      }
      if (childIds.has(childId)) {
        return invariant(path, "Duplicate group child invariant failed");
      }
      childIds.add(childId);
      if (!layerById.has(childId)) {
        return invariant(
          path,
          "Unknown or cross-scene group child invariant failed",
        );
      }
      if (parentGroupIdByChildId.has(childId)) {
        return invariant(path, "Single-parent group invariant failed");
      }
      parentGroupIdByChildId.set(childId, layer.id);
    }
  }

  for (const layer of layers) {
    if (layer.type !== "group") continue;
    const visited = new Set<string>();
    let current: GroupLayerV1 | undefined = layer;
    while (current !== undefined) {
      if (visited.has(current.id)) {
        return invariant(
          ["layers", originalIndexById.get(layer.id) ?? 0, "childLayerIds"],
          "Group cycle invariant failed",
        );
      }
      visited.add(current.id);
      const parentId = parentGroupIdByChildId.get(current.id);
      if (parentId === undefined) break;
      const parent = layerById.get(parentId);
      if (parent === undefined || parent.type !== "group") {
        return invariant(
          ["layers", originalIndexById.get(layer.id) ?? 0],
          "Group parent invariant failed",
        );
      }
      current = parent;
    }
  }

  return {
    ok: true,
    value: { layerById, originalIndexById, parentGroupIdByChildId },
  };
}
