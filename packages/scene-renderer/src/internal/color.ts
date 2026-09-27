export function colorWithAlphaV1(color: string, alpha: number): string | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(color);
  if (match === null || !Number.isFinite(alpha) || alpha < 0 || alpha > 1) {
    return null;
  }
  const [, red, green, blue] = match;
  if (red === undefined || green === undefined || blue === undefined) {
    return null;
  }
  return `rgba(${Number.parseInt(red, 16)},${Number.parseInt(green, 16)},${Number.parseInt(blue, 16)},${alpha})`;
}
