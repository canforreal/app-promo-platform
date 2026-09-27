import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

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

describe("Task 1 package and security boundary", () => {
  it("keeps production imports and mechanisms within the canonical boundary", () => {
    const source = productionSources(
      fileURLToPath(new URL("../src", import.meta.url)),
    ).join("\n");
    expect(source).toContain('from "@app-promo/template-engine"');
    for (const forbidden of [
      /@app-promo\/template-schema/u,
      /\breact(?:-dom)?\b/u,
      /\bnext\b/u,
      /\bfastify\b/u,
      /\bfetch\s*\(/u,
      /XMLHttpRequest/u,
      /["']node:(?:fs|path)["']/u,
      /\bMath\.random\b/u,
      /\bDate\.now\b/u,
      /\bperformance\.now\b/u,
      /\bdevicePixelRatio\b/u,
      /\bconsole\.(?:log|error)\b/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });

  it("declares only the Template Engine production dependency", () => {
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
