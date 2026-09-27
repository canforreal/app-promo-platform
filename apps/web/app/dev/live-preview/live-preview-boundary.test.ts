import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

function readRouteFile(fileName: string): string {
  return readFileSync(
    resolve(process.cwd(), "app/dev/live-preview", fileName),
    "utf8",
  );
}

describe("live preview React and server boundaries", () => {
  it("keeps the browser-owned surface behind a client boundary", () => {
    const source = readRouteFile("LivePreviewFixture.tsx");

    expect(source.trimStart().startsWith('"use client"')).toBe(true);
    expect(source).toContain("useSyncExternalStore");
    expect(source).toContain("mountLivePreviewV1");
    expect(source).not.toMatch(
      /@app-promo\/(?:template-engine|scene-renderer)|canvas\.(?:width|height)\s*=|devicePixelRatio|setInterval|setTimeout|fetch\(/,
    );
    expect(source).not.toContain("resolveBrowserContainSizeV1");
  });

  it("keeps the App Router page server-safe and non-development-only", () => {
    const source = readRouteFile("page.tsx");

    expect(source).toContain('from "next/navigation"');
    expect(source).toContain("isLivePreviewDevRouteEnabled");
    expect(source).toContain("notFound()");
    expect(source).not.toMatch(
      /window\.|document\.|ResizeObserver|matchMedia|navigator\./,
    );
  });

  it("keeps React and Next out of the framework-independent package", () => {
    const packageSource = [
      "canvas-foundation.ts",
      "controller.ts",
      "host-controller.ts",
      "playback-controller.ts",
      "resource-session.ts",
    ]
      .map((fileName) =>
        readFileSync(
          resolve(
            process.cwd(),
            "../../packages/browser-live-preview/src",
            fileName,
          ),
          "utf8",
        ),
      )
      .join("\n");

    expect(packageSource).not.toMatch(/from ["'](?:react|next)/);
    expect(packageSource).not.toContain("ResizeObserver");
  });

  it("keeps the development integration free of active content and arbitrary resource paths", () => {
    const source = [
      "LivePreviewFixture.tsx",
      "live-preview-fixtures.ts",
      "live-preview-integration.ts",
      "page.tsx",
    ]
      .map(readRouteFile)
      .join("\n");

    expect(source).not.toMatch(
      /dangerouslySetInnerHTML|\beval\s*\(|\bFunction\s*\(|fetch\s*\(|["'`](?:https?:|data:|file:|filesystem:)/,
    );
    expect(source).not.toMatch(/\.stack\b|\.cause\b|authorization/i);
  });
});
