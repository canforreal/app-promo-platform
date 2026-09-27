import { mkdtemp, mkdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  createOwnedRunRootV1,
  isContainedPathV1,
  removeOwnedRunRootV1,
  validateSourcePathV1,
} from "../filesystem.mjs";

const roots = [];
afterEach(async () =>
  Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  ),
);

describe("host filesystem ownership", () => {
  it("creates and removes only an owned run root", async () => {
    const parent = await mkdtemp(path.join(os.tmpdir(), "phase5-run-test-"));
    roots.push(parent);
    const ownership = await createOwnedRunRootV1(
      path.join(parent, "base"),
      "0123456789abcdef0123456789abcdef",
    );
    expect(isContainedPathV1(ownership.basePath, ownership.runRoot)).toBe(true);
    await removeOwnedRunRootV1(ownership);
  });

  it("rejects invalid IDs, pre-existing roots, path escape, and secret paths", async () => {
    const parent = await mkdtemp(path.join(os.tmpdir(), "phase5-run-test-"));
    roots.push(parent);
    const base = path.join(parent, "base");
    await mkdir(path.join(base, "0123456789abcdef0123456789abcdef"), {
      recursive: true,
    });
    await expect(createOwnedRunRootV1(base, "bad")).rejects.toThrow();
    await expect(
      createOwnedRunRootV1(base, "0123456789abcdef0123456789abcdef"),
    ).rejects.toThrow();
    expect(isContainedPathV1(base, path.resolve(base, "..", "escape"))).toBe(
      false,
    );
    expect(() => validateSourcePathV1("apps/web/.env.local")).toThrow();
    expect(() => validateSourcePathV1("../secret")).toThrow();
  });
});
