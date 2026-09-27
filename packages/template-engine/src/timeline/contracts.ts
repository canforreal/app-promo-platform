import type { TransitionTypeV1 } from "@app-promo/template-schema";

export interface ActiveSceneTimeV1 {
  readonly sceneId: string;
  readonly sceneIndex: number;
  readonly globalStartMs: number;
  readonly durationMs: number;
  readonly localTimeMs: number;
}

export interface ResolvedTimelineTransitionV1 {
  readonly type: TransitionTypeV1;
  readonly fromSceneId: string;
  readonly toSceneId: string;
  readonly rawProgress: number;
  readonly easedProgress: number;
}

export interface ResolvedTimelineAtTimeV1 {
  readonly timeMs: number;
  readonly totalDurationMs: number;
  readonly activeScenes: readonly ActiveSceneTimeV1[];
  readonly transition: ResolvedTimelineTransitionV1 | null;
}
