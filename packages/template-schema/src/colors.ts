import { z } from "zod";

const COLOR_HEX_V1_PATTERN = /^#[0-9A-Fa-f]{6}$/u;

export const colorHexV1Schema = z
  .string()
  .regex(COLOR_HEX_V1_PATTERN, "Must be a six-digit #RRGGBB color")
  .transform((value) => value.toUpperCase())
  .brand("ColorHexV1");

export type ColorHexV1 = z.output<typeof colorHexV1Schema>;
