export interface LocalAnimationBaseStateV1 {
  readonly x: number;
  readonly y: number;
  readonly scaleX: number;
  readonly scaleY: number;
  readonly rotationDeg: number;
  readonly opacity: number;
}

export interface EvaluatedLocalAnimationStateV1 extends LocalAnimationBaseStateV1 {
  readonly blur: number;
}
