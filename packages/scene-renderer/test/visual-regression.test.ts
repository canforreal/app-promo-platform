import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

import {
  renderVisualFixtureV1,
  VISUAL_FIXTURE_NAMES,
} from "./visual-fixtures.js";

describe("Task 10 deterministic Canvas command-trace goldens", () => {
  const update = process.env.SCENE_RENDERER_UPDATE_GOLDENS === "1";
  const updateCounts = { created: 0, updated: 0, unchanged: 0 };

  afterAll(() => {
    if (update) {
      process.stdout.write(
        `Visual goldens: ${updateCounts.created} created, ${updateCounts.updated} updated, ${updateCounts.unchanged} unchanged.\n`,
      );
    }
  });

  it.each(VISUAL_FIXTURE_NAMES)("matches %s", async (name) => {
    const artifact = await renderVisualFixtureV1(name);
    const serialized = `${JSON.stringify(artifact, null, 2)}\n`;
    const path = fileURLToPath(
      new URL(`./goldens/${name}.json`, import.meta.url),
    );

    if (update) {
      if (!existsSync(path)) {
        writeFileSync(path, serialized, "utf8");
        updateCounts.created += 1;
      } else if (
        JSON.stringify(JSON.parse(readFileSync(path, "utf8"))) !==
        JSON.stringify(artifact)
      ) {
        writeFileSync(path, serialized, "utf8");
        updateCounts.updated += 1;
      } else {
        updateCounts.unchanged += 1;
      }
    } else {
      expect(JSON.parse(readFileSync(path, "utf8"))).toEqual(artifact);
    }
  });

  it.each(VISUAL_FIXTURE_NAMES)("repeats %s byte-for-byte", async (name) => {
    const first = JSON.stringify(await renderVisualFixtureV1(name));
    const second = JSON.stringify(await renderVisualFixtureV1(name));
    const third = JSON.stringify(await renderVisualFixtureV1(name));
    expect(second).toBe(first);
    expect(third).toBe(first);
  });

  it("preserves A/B/A interleaving isolation", async () => {
    const firstA = await renderVisualFixtureV1("core-nodes");
    await renderVisualFixtureV1("media-device");
    const secondA = await renderVisualFixtureV1("core-nodes");
    expect(secondA).toEqual(firstA);
  });
});
