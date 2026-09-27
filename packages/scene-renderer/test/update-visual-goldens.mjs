import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";

const vitestPackage = fileURLToPath(import.meta.resolve("vitest/package.json"));
const vitestCli = join(dirname(vitestPackage), "vitest.mjs");
const result = spawnSync(
  process.execPath,
  [vitestCli, "run", "test/visual-regression.test.ts"],
  {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, SCENE_RENDERER_UPDATE_GOLDENS: "1" },
    stdio: "inherit",
  },
);

if (result.error !== undefined) throw result.error;
process.exitCode = result.status ?? 1;
