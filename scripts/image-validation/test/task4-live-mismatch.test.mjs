import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { sha256HexV1 } from "../contracts.mjs";
import { discoverRepositoryRootV1 } from "../filesystem.mjs";
import {
  runImageValidationFoundationV1,
  runTask4LiveMismatchHarnessV1,
} from "../host.mjs";

async function snapshot(root) {
  const result = {};
  for (const name of (await readdir(root)).sort())
    result[name] = sha256HexV1(await readFile(path.join(root, name)));
  return result;
}

describe.skipIf(process.env.APP_PROMO_TASK4_LIVE_MISMATCH !== "1")(
  "Task 4 private live mismatch proof",
  () => {
    it("uses a shadow projection and leaves committed goldens immutable", async () => {
      const repoRoot = await discoverRepositoryRootV1(import.meta.url);
      const profileId = "linux-x64-726837e5b87a";
      const goldenRoot = path.join(
        repoRoot,
        "test/image-output-validation/goldens",
        profileId,
      );
      const artifactRoot = path.join(
        repoRoot,
        ".artifacts/image-output-validation",
        profileId,
      );
      const before = await snapshot(goldenRoot);
      const mismatchOutput = [];
      let mismatch;
      try {
        await runTask4LiveMismatchHarnessV1({
          writeOutput: (bytes) => mismatchOutput.push(Buffer.from(bytes)),
        });
      } catch (error) {
        mismatch = error;
      }
      expect(mismatch).toMatchObject({
        code: "pixel_golden_mismatch",
        stage: "pixel_compare",
      });
      const mismatchSummary = JSON.parse(
        Buffer.concat(mismatchOutput).toString("utf8"),
      );
      expect(mismatchSummary).toMatchObject({
        outcome: "pixel_mismatch",
        mismatchCount: 1,
        artifactFileCount: 25,
      });
      const mismatchFiles = (await readdir(artifactRoot)).sort();
      expect(mismatchFiles).toHaveLength(25);
      expect(
        mismatchFiles.filter((name) => name.endsWith(".diff.png")),
      ).toEqual(["animated--t500.diff.png"]);
      const diagnostic = JSON.parse(
        await readFile(path.join(artifactRoot, "animated--t500.json"), "utf8"),
      );
      expect(
        sha256HexV1(
          await readFile(path.join(artifactRoot, "animated--t500.diff.png")),
        ),
      ).toBe(diagnostic.diffSha256);
      expect(await snapshot(goldenRoot)).toEqual(before);

      const inspectOutput = [];
      await runImageValidationFoundationV1("inspect", {
        writeOutput: (bytes) => inspectOutput.push(Buffer.from(bytes)),
      });
      expect(
        JSON.parse(Buffer.concat(inspectOutput).toString("utf8")),
      ).toMatchObject({
        outcome: "match",
        mismatchCount: 0,
        artifactFileCount: 24,
      });
      expect(await readdir(artifactRoot)).toHaveLength(24);
      expect(
        (await readdir(artifactRoot)).some((name) =>
          name.endsWith(".diff.png"),
        ),
      ).toBe(false);

      const validateOutput = [];
      await runImageValidationFoundationV1("validate", {
        writeOutput: (bytes) => validateOutput.push(Buffer.from(bytes)),
      });
      expect(
        JSON.parse(Buffer.concat(validateOutput).toString("utf8")),
      ).toMatchObject({
        command: "validate",
        outcome: "match",
        validatedTupleCount: 8,
      });
      expect(await snapshot(goldenRoot)).toEqual(before);
    }, 900_000);
  },
);
