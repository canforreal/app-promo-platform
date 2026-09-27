import { compileTemplateV1 } from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import { LIVE_PREVIEW_FIXTURES } from "./live-preview-fixtures";

describe("live preview functional fixtures", () => {
  it("keeps the minimal deterministic fixture catalog exact", () => {
    expect(LIVE_PREVIEW_FIXTURES.map((fixture) => fixture.id)).toEqual([
      "static",
      "animated",
      "responsive",
    ]);
  });

  it.each(LIVE_PREVIEW_FIXTURES)(
    "compiles the $id fixture through the public Template Engine",
    (fixture) => {
      const result = compileTemplateV1({
        template: fixture.template,
        runtimeContext: fixture.runtimeContext,
      });
      const repeated = compileTemplateV1({
        template: fixture.template,
        runtimeContext: fixture.runtimeContext,
      });

      expect(result.ok).toBe(true);
      expect(repeated).toEqual(result);
      expect(JSON.stringify(fixture)).not.toMatch(
        /https?:|data:|file:|filesystem:/i,
      );
    },
  );
});
