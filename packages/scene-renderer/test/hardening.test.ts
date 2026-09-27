import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import { renderSceneGraphToCanvasV1 } from "../src/index.js";
import { mapProviderFailureV1 } from "../src/internal/provider-errors.js";
import { renderVisualFixtureV1 } from "./visual-fixtures.js";

function productionSources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? productionSources(path)
      : extname(entry.name) === ".ts"
        ? [readFileSync(path, "utf8")]
        : [];
  });
}

describe("Task 10 determinism and isolation hardening", () => {
  it("preserves A/failure/A command artifacts", async () => {
    const first = await renderVisualFixtureV1("core-nodes");
    const failure = await renderSceneGraphToCanvasV1({
      graph: null,
      target: null,
      resourceProvider: null,
      surfaceFactory: null,
    } as never);
    const second = await renderVisualFixtureV1("core-nodes");
    expect(failure).toMatchObject({
      ok: false,
      error: { code: "invalid_scene_graph" },
    });
    expect(second).toEqual(first);
  });

  it("returns independently owned public error paths", () => {
    const callerPath = ["activeScenes", 0, "layers", 1, "source"];
    const first = mapProviderFailureV1(
      "prepareImage",
      "unavailable",
      callerPath,
      false,
    );
    if (first.ok || first.error.path === null) throw new Error("expected path");
    first.error.path[1] = 99;
    callerPath[1] = 77;
    const second = mapProviderFailureV1(
      "prepareImage",
      "unavailable",
      ["activeScenes", 0, "layers", 1, "source"],
      false,
    );
    expect(second).toMatchObject({
      error: { path: ["activeScenes", 0, "layers", 1, "source"] },
    });
  });
});

describe("Task 10 source, dependency, and public-boundary hardening", () => {
  const source = productionSources(
    fileURLToPath(new URL("../src", import.meta.url)),
  ).join("\n");

  it.each([
    ["eval", /\beval\s*\(/u],
    ["Function", /\b(?:new\s+)?Function\s*\(/u],
    ["markup", /\b(?:innerHTML|document\.write)\b/u],
    ["network", /\b(?:fetch\s*\(|XMLHttpRequest|WebSocket)\b/u],
    ["filesystem/process", /["']node:(?:fs|child_process)["']/u],
    ["clock", /\b(?:Date\.now|performance\.now|new\s+Date)\b/u],
    ["random", /\bMath\.random\b/u],
    [
      "locale",
      /\b(?:navigator\.language|toLocaleString|Intl\.NumberFormat)\b/u,
    ],
    ["DPR", /\bdevicePixelRatio\b/u],
    [
      "full graph clone",
      /\bstructuredClone\s*\(|JSON\.(?:parse|stringify)\s*\(/u,
    ],
  ] as const)("contains no prohibited %s mechanism", (_name, pattern) => {
    expect(source).not.toMatch(pattern);
  });

  it("keeps hot traversal array-ordered and non-parallel", () => {
    const preparation = readFileSync(
      fileURLToPath(
        new URL("../src/internal/resource-preparation.ts", import.meta.url),
      ),
      "utf8",
    );
    const population = readFileSync(
      fileURLToPath(new URL("../src/internal/common-node.ts", import.meta.url)),
      "utf8",
    );
    expect(preparation).not.toMatch(/Promise\.(?:all|allSettled|race)/u);
    expect(preparation).not.toMatch(/\.sort\s*\(|\.find\s*\(/u);
    expect(population).not.toMatch(/\.sort\s*\(|\.find\s*\(/u);
  });

  it("exports only the canonical runtime operation", () => {
    expect(Object.keys(publicRenderer)).toEqual(["renderSceneGraphToCanvasV1"]);
    for (const forbidden of [
      "renderFrame",
      "renderScene",
      "renderToCanvas",
      "createRenderer",
      "prepareSceneGraphResourcesV1",
      "releaseTemporarySurfacesV1",
      "validateSceneGraphForRendererV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(forbidden);
    }
  });

  it("keeps the package dependency boundary exact", () => {
    const manifest = JSON.parse(
      readFileSync(
        fileURLToPath(new URL("../package.json", import.meta.url)),
        "utf8",
      ),
    ) as { dependencies?: Record<string, string> };
    expect(manifest.dependencies).toEqual({
      "@app-promo/template-engine": "workspace:*",
    });
  });
});
