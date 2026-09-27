export interface FakeCanvasRecord {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  getContextCalls: unknown[][];
  heightAssignments: number;
  widthAssignments: number;
}

export function createFakeCanvas(
  initialWidth = 300,
  initialHeight = 150,
): FakeCanvasRecord {
  let width = initialWidth;
  let height = initialHeight;
  let widthAssignments = 0;
  let heightAssignments = 0;
  const getContextCalls: unknown[][] = [];
  const canvas = {} as HTMLCanvasElement;
  const context = { canvas } as CanvasRenderingContext2D;

  Object.defineProperties(canvas, {
    width: {
      configurable: true,
      get: () => width,
      set: (value: number) => {
        widthAssignments += 1;
        width = value;
      },
    },
    height: {
      configurable: true,
      get: () => height,
      set: (value: number) => {
        heightAssignments += 1;
        height = value;
      },
    },
    getContext: {
      configurable: true,
      value: (...args: unknown[]) => {
        getContextCalls.push(args);
        return context;
      },
    },
  });

  return {
    canvas,
    context,
    getContextCalls,
    get heightAssignments() {
      return heightAssignments;
    },
    get widthAssignments() {
      return widthAssignments;
    },
  };
}
