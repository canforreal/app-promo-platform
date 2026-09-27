export interface EvaluatedTypewriterStateV1 {
  readonly fullText: string;
  readonly visibleText: string;
  readonly visibleGraphemeCount: number;
  readonly totalGraphemeCount: number;
  readonly cursorVisible: boolean;
}
