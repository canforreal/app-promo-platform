import type { Matrix2DV1 } from "../matrix.js";

export const IDENTITY_MATRIX_2D_V1: Matrix2DV1 = Object.freeze({
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  tx: 0,
  ty: 0,
});

export function translationMatrix2DV1(tx: number, ty: number): Matrix2DV1 {
  return { a: 1, b: 0, c: 0, d: 1, tx, ty };
}

export function scaleMatrix2DV1(scaleX: number, scaleY: number): Matrix2DV1 {
  return { a: scaleX, b: 0, c: 0, d: scaleY, tx: 0, ty: 0 };
}

export function clockwiseRotationMatrix2DV1(rotationDeg: number): Matrix2DV1 {
  const radians = (rotationDeg * Math.PI) / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  return {
    a: cosine,
    b: sine,
    c: -sine,
    d: cosine,
    tx: 0,
    ty: 0,
  };
}

/** Returns left * right under the canonical column-vector convention. */
export function multiplyMatrix2DV1(
  left: Matrix2DV1,
  right: Matrix2DV1,
): Matrix2DV1 {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    tx: left.a * right.tx + left.c * right.ty + left.tx,
    ty: left.b * right.tx + left.d * right.ty + left.ty,
  };
}

export function isFiniteMatrix2DV1(matrix: Matrix2DV1): boolean {
  return Object.values(matrix).every(Number.isFinite);
}
