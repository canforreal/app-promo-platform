import { describe, expect, it } from "vitest";

import {
  compileTemplateV1,
  getCompiledTemplateDurationMsV1,
  resolveSceneGraphAtTime,
} from "../src/index.js";
import {
  complexEngineTemplate,
  engineRuntimeContext,
} from "./engine-integration-fixtures.js";

function compile(durationVariantId?: string) {
  const template = complexEngineTemplate();
  const runtimeContext = engineRuntimeContext(
    durationVariantId === undefined ? {} : { durationVariantId },
  );
  const result = compileTemplateV1({ template, runtimeContext });
  if (!result.ok) throw new Error("Fixture compile failed");
  return { compiled: result.value, runtimeContext, template };
}

describe("compiled duration public accessor", () => {
  it("returns the stable default compiled duration without exposing fields", () => {
    const { compiled, runtimeContext, template } = compile();
    const inputsBefore = JSON.stringify({ runtimeContext, template });
    const compiledKeysBefore = Object.keys(compiled);

    expect(getCompiledTemplateDurationMsV1(compiled)).toBe(1_000);
    expect(getCompiledTemplateDurationMsV1(compiled)).toBe(1_000);
    expect(JSON.stringify({ runtimeContext, template })).toBe(inputsBefore);
    expect(Object.keys(compiled)).toEqual(compiledKeysBefore);
    expect(compiledKeysBefore).toEqual([]);
  });

  it("returns the selected duration-variant endpoint", () => {
    const { compiled } = compile("long");

    expect(getCompiledTemplateDurationMsV1(compiled)).toBe(1_500);
  });

  it("agrees with resolve at zero, the exact endpoint, and above-endpoint rejection", () => {
    const { compiled } = compile();
    const duration = getCompiledTemplateDurationMsV1(compiled);

    expect(resolveSceneGraphAtTime({ compiled, timeMs: 0 })).toMatchObject({
      ok: true,
      value: { sceneGraphVersion: "1.1", totalDurationMs: duration },
    });
    expect(
      resolveSceneGraphAtTime({ compiled, timeMs: duration }),
    ).toMatchObject({
      ok: true,
      value: {
        sceneGraphVersion: "1.1",
        timeMs: duration,
        totalDurationMs: duration,
      },
    });
    expect(resolveSceneGraphAtTime({ compiled, timeMs: duration + 1 })).toEqual(
      {
        ok: false,
        errors: [
          expect.objectContaining({ code: "invalid_time", path: ["timeMs"] }),
        ],
      },
    );
  });
});
