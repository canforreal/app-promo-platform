import type { GroupLayerV1 } from "./layer.js";
import type {
  LayerLocationV1,
  SemanticIndexesV1,
} from "./reference-validation.js";
import type { TemplateStructureV1 } from "./template.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
} from "./validation.js";

interface GroupLocationV1 extends LayerLocationV1 {
  readonly layer: GroupLayerV1;
}

interface GroupEdgeV1 {
  readonly childGroupId: string;
  readonly childIndex: number;
}

function groupIssue(
  code: TemplateValidationIssue["code"],
  path: readonly (string | number)[],
  message: string,
): TemplateValidationIssue {
  return { code, path, message, severity: "error" };
}

function groupChildPath(
  group: GroupLocationV1,
  childIndex: number,
): readonly (string | number)[] {
  return [
    "scenes",
    group.sceneIndex,
    "layers",
    group.layerIndex,
    "childLayerIds",
    childIndex,
  ];
}

export function validateGroupSemanticsV1(
  template: TemplateStructureV1,
  indexes: SemanticIndexesV1,
): readonly TemplateValidationIssue[] {
  const errors: TemplateValidationIssue[] = [];
  const groups = new Map<string, GroupLocationV1>();
  const parentByChildId = new Map<string, GroupLocationV1>();
  const edgesByGroupId = new Map<string, GroupEdgeV1[]>();

  template.scenes.forEach((scene, sceneIndex) => {
    scene.layers.forEach((layer, layerIndex) => {
      if (layer.type === "group") {
        groups.set(layer.id, {
          sceneIndex,
          layerIndex,
          sceneId: scene.id,
          layer,
        });
      }
    });
  });

  for (const group of groups.values()) {
    const edges: GroupEdgeV1[] = [];
    group.layer.childLayerIds.forEach((childId, childIndex) => {
      const child = indexes.layers.get(childId);
      const path = groupChildPath(group, childIndex);
      if (child === undefined) {
        errors.push(
          groupIssue(
            TEMPLATE_VALIDATION_CODES.groupChildNotFound,
            path,
            `Group child ${childId} does not exist`,
          ),
        );
        return;
      }
      if (child.sceneId !== group.sceneId) {
        errors.push(
          groupIssue(
            TEMPLATE_VALIDATION_CODES.groupCrossSceneChild,
            path,
            `Group child ${childId} belongs to another scene`,
          ),
        );
        return;
      }

      const firstParent = parentByChildId.get(childId);
      if (firstParent !== undefined) {
        errors.push(
          groupIssue(
            TEMPLATE_VALIDATION_CODES.groupMultipleParents,
            path,
            `Layer ${childId} is already parented by group ${firstParent.layer.id}`,
          ),
        );
      } else {
        parentByChildId.set(childId, group);
      }

      if (child.layer.type === "group") {
        edges.push({ childGroupId: childId, childIndex });
      }
    });
    edgesByGroupId.set(group.layer.id, edges);
  }

  const state = new Map<string, 0 | 1 | 2>();
  for (const rootId of groups.keys()) {
    if ((state.get(rootId) ?? 0) !== 0) {
      continue;
    }
    const stack: { groupId: string; nextEdgeIndex: number }[] = [
      { groupId: rootId, nextEdgeIndex: 0 },
    ];
    state.set(rootId, 1);

    while (stack.length > 0) {
      const frame = stack.at(-1);
      if (frame === undefined) {
        break;
      }
      const edges = edgesByGroupId.get(frame.groupId) ?? [];
      const edge = edges[frame.nextEdgeIndex];
      if (edge === undefined) {
        state.set(frame.groupId, 2);
        stack.pop();
        continue;
      }
      frame.nextEdgeIndex += 1;
      const childState = state.get(edge.childGroupId) ?? 0;
      if (childState === 1) {
        const group = groups.get(frame.groupId);
        if (group !== undefined) {
          errors.push(
            groupIssue(
              TEMPLATE_VALIDATION_CODES.groupCycle,
              groupChildPath(group, edge.childIndex),
              `Group reference to ${edge.childGroupId} creates a cycle`,
            ),
          );
        }
      } else if (childState === 0) {
        state.set(edge.childGroupId, 1);
        stack.push({ groupId: edge.childGroupId, nextEdgeIndex: 0 });
      }
    }
  }

  return errors;
}
