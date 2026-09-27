import { describe, expect, it } from "vitest";

import type { Matrix2DV1 } from "../src/matrix.js";
import {
  buildLocalTransformMatrixV1,
  clockwiseRotationMatrix2DV1,
  IDENTITY_MATRIX_2D_V1,
  multiplyMatrix2DV1,
  scaleMatrix2DV1,
  translationMatrix2DV1,
} from "../src/transform/index.js";

function point(matrix: Matrix2DV1, x: number, y: number) {
  return {
    x: matrix.a * x + matrix.c * y + matrix.tx,
    y: matrix.b * x + matrix.d * y + matrix.ty,
  };
}

function localMatrix(anchorX: number, anchorY: number) {
  return buildLocalTransformMatrixV1(
    {
      x: 200,
      y: 300,
      width: 100,
      height: 50,
      scaleX: 1,
      scaleY: 1,
      rotationDeg: 0,
      anchorX,
      anchorY,
    },
    {
      x: 200,
      y: 300,
      scaleX: 1,
      scaleY: 1,
      rotationDeg: 0,
      opacity: 1,
      blur: 0,
    },
  );
}

describe("Task 6 canonical matrix math", () => {
  it("provides the canonical identity matrix", () => {
    expect(IDENTITY_MATRIX_2D_V1).toEqual({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      tx: 0,
      ty: 0,
    });
  });

  it("constructs translation and scale matrices", () => {
    expect(translationMatrix2DV1(4, -3)).toEqual({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      tx: 4,
      ty: -3,
    });
    expect(scaleMatrix2DV1(2, 3)).toEqual({
      a: 2,
      b: 0,
      c: 0,
      d: 3,
      tx: 0,
      ty: 0,
    });
  });

  it.each([
    [0, 1, 0],
    [90, 0, 1],
    [180, -1, 0],
  ])("rotates local +X clockwise at %d degrees", (degrees, x, y) => {
    const result = point(clockwiseRotationMatrix2DV1(degrees), 1, 0);
    expect(result.x).toBeCloseTo(x, 12);
    expect(result.y).toBeCloseTo(y, 12);
  });

  it("multiplies left * right without reversing transform order", () => {
    const parentThenChild = multiplyMatrix2DV1(
      clockwiseRotationMatrix2DV1(90),
      translationMatrix2DV1(10, 0),
    );
    const childThenParent = multiplyMatrix2DV1(
      translationMatrix2DV1(10, 0),
      clockwiseRotationMatrix2DV1(90),
    );
    expect(point(parentThenChild, 0, 0).x).toBeCloseTo(0, 12);
    expect(point(parentThenChild, 0, 0).y).toBeCloseTo(10, 12);
    expect(point(childThenParent, 0, 0)).toEqual({ x: 10, y: 0 });
  });
});

describe("Task 6 canonical anchor geometry", () => {
  it.each([
    [0.5, 0.5, 50, 25],
    [0, 0, 0, 0],
    [1, 1, 100, 50],
  ])(
    "maps anchor (%d,%d) to the declared x/y",
    (anchorX, anchorY, localX, localY) => {
      const result = localMatrix(anchorX, anchorY);
      expect(result.ok).toBe(true);
      if (result.ok)
        expect(point(result.value, localX, localY)).toEqual({
          x: 200,
          y: 300,
        });
    },
  );
});
