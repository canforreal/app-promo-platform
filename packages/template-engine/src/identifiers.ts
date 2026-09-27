import {
  canonicalIdentifierSchema,
  exactSemVerSchema,
} from "@app-promo/template-schema";
import { z } from "zod";

export const engineIdentifierV1Schema =
  canonicalIdentifierSchema.brand("EngineIdentifierV1");
export const engineExactSemVerV1Schema = exactSemVerSchema.brand(
  "EngineExactSemVerV1",
);
export const declaredThemeTokenNameV1Schema = canonicalIdentifierSchema.brand(
  "DeclaredThemeTokenNameV1",
);

export const resolvedVisualNodeTypeV1Schema = z.enum([
  "text",
  "image",
  "video",
  "shape",
  "device",
  "card",
  "effect",
]);

export type EngineIdentifierV1 = z.output<typeof engineIdentifierV1Schema>;
export type EngineExactSemVerV1 = z.output<typeof engineExactSemVerV1Schema>;
export type DeclaredThemeTokenNameV1 = z.output<
  typeof declaredThemeTokenNameV1Schema
>;
export type ResolvedVisualNodeTypeV1 = z.output<
  typeof resolvedVisualNodeTypeV1Schema
>;
