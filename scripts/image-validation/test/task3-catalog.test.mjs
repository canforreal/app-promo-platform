import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  compileTemplateV1,
  getCompiledTemplateDurationMsV1,
  resolveSceneGraphAtTime,
  templateRuntimeContextV1Schema,
} from "../../../packages/template-engine/src/index.ts";
import { validateTemplateV1 } from "../../../packages/template-schema/src/index.ts";
import { describe, expect, it } from "vitest";

import {
  canonicalDataSha256V1,
  createProfileRegistryV1,
  parseFixtureRegistryV1,
  parseProfileRegistryV1,
  parseResourceManifestV1,
  verifyRawFileIdentityV1,
  verifyTask3CatalogV1,
  verifyTask3StageAV1,
} from "../catalog.mjs";
import { sha256HexV1 } from "../contracts.mjs";

const root = path.resolve(import.meta.dirname, "../../..");
const readJson = async (relative) =>
  JSON.parse(await readFile(path.join(root, relative), "utf8"));
const hashFile = async (relative) =>
  createHash("sha256")
    .update(await readFile(path.join(root, relative)))
    .digest("hex");

const attestation = {
  version: 1,
  platform: "linux",
  arch: "x64",
  osIdentity:
    "sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef",
  linuxContainerImage: {
    repository: "mcr.microsoft.com/playwright",
    tag: "v1.63.0-noble",
    digest:
      "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
  },
  playwrightVersion: "1.63.0",
  chromiumExecutableSha256:
    "8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e",
  chromiumVersion: "153.0.8010.12",
  nodeVersion: "v24.20.0",
  locale: "en-US",
  timezone: "UTC",
  deviceScaleFactor: 1,
  rasterContractId: "pw-1.63.0-noble-amd64-v1",
  environmentBootstrapSha256:
    "62103af4a9e2bc21ae38fd1d1b447ad5a69a7cbb3466da899bbb919fbbf7b3c4",
};

describe("Task 3 Resource Manifest V1", () => {
  it("validates exact resources, raw integrity, font inventory, and canonical hash", async () => {
    const manifest = parseResourceManifestV1(
      await readJson("test/image-output-validation/resources/manifest.json"),
    );
    expect(manifest.resources.map((entry) => entry.resourceId)).toEqual([
      "device-phase5-v1",
      "font-phase5-v1",
      "image-phase5-v1",
    ]);
    for (const resource of manifest.resources) {
      const relative = `test/image-output-validation/resources/${resource.relativePath}`;
      const bytes = await readFile(path.join(root, relative));
      expect(bytes.byteLength).toBe(resource.byteLength);
      expect(await hashFile(relative)).toBe(resource.sha256);
    }
    const font = manifest.resources[1];
    const expectedCodePoints = [
      ...new Set(
        [..."Phase5 AaZz 0123456789"].map((item) => item.codePointAt(0)),
      ),
    ]
      .sort((a, b) => a - b)
      .map((value) => `U+${value.toString(16).toUpperCase().padStart(4, "0")}`);
    expect(font.font.requiredCodePoints).toEqual(expectedCodePoints);
    expect(font.font.requiredCodePointsSha256).toBe(
      sha256HexV1(Buffer.from(`${expectedCodePoints.join("\n")}\n`)),
    );
    expect(canonicalDataSha256V1(manifest)).toBe(
      "e549cd631119e377308910021a80b6e023dcd83b3b5a2ca41c25435b8e64eede",
    );
  });

  it("rejects unknown keys, ordering, duplicates, and raw metadata mutations", async () => {
    const manifest = await readJson(
      "test/image-output-validation/resources/manifest.json",
    );
    expect(() =>
      parseResourceManifestV1({ ...manifest, unknown: true }),
    ).toThrow();
    expect(() =>
      parseResourceManifestV1({
        ...manifest,
        resources: [...manifest.resources].reverse(),
      }),
    ).toThrow();
    expect(() =>
      parseResourceManifestV1({
        ...manifest,
        resources: [
          manifest.resources[0],
          manifest.resources[0],
          manifest.resources[2],
        ],
      }),
    ).toThrow();
    const bytes = await readFile(
      path.join(
        root,
        "test/image-output-validation/resources/images/device-phase5-v1.png",
      ),
    );
    expect(() =>
      verifyRawFileIdentityV1(
        { ...manifest.resources[0], byteLength: bytes.length + 1 },
        bytes,
      ),
    ).toThrow();
    expect(() =>
      verifyRawFileIdentityV1(
        { ...manifest.resources[0], sha256: "0".repeat(64) },
        bytes,
      ),
    ).toThrow();
  });
});

describe("Task 3 exact-six Fixture Registry V1", () => {
  it("validates exact matrix, raw hashes, schema, runtime, compilation and every time", async () => {
    const registry = parseFixtureRegistryV1(
      await readJson("test/image-output-validation/fixtures/registry.json"),
    );
    expect(registry.fixtures).toHaveLength(6);
    for (const fixture of registry.fixtures) {
      expect(await hashFile(fixture.templatePath)).toBe(fixture.templateSha256);
      expect(await hashFile(fixture.runtimePath)).toBe(fixture.runtimeSha256);
      const templateInput = await readJson(fixture.templatePath);
      const validated = validateTemplateV1(templateInput);
      expect(validated.valid, `${fixture.fixtureId} template`).toBe(true);
      if (!validated.valid) continue;
      const runtime = templateRuntimeContextV1Schema.parse(
        await readJson(fixture.runtimePath),
      );
      const compiled = compileTemplateV1({
        template: validated.template,
        runtimeContext: runtime,
      });
      expect(compiled.ok, `${fixture.fixtureId} compile`).toBe(true);
      if (!compiled.ok) continue;
      if (fixture.fixtureId === "animated")
        expect(getCompiledTemplateDurationMsV1(compiled.value)).toBe(1000);
      for (const timeMs of fixture.timesMs) {
        const graph = resolveSceneGraphAtTime({
          compiled: compiled.value,
          timeMs,
        });
        expect(graph.ok, `${fixture.fixtureId}@${timeMs}`).toBe(true);
        if (graph.ok) {
          expect(graph.value.canvas).toEqual({
            width: fixture.expectedWidth,
            height: fixture.expectedHeight,
          });
          expect(graph.value.sceneGraphVersion).toBe("1.1");
        }
      }
    }
    expect(canonicalDataSha256V1(registry)).toBe(
      "4383aee8065d95d26e85d2bbb4ad30cc9a89ea2d7259e23633a909d622ed4970",
    );
  });

  it("freezes sentinel, responsive, animation, transition, and media semantics", async () => {
    const staticTemplate = await readJson(
      "test/image-output-validation/fixtures/static-core.template.json",
    );
    expect(staticTemplate.scenes[0].layers).toMatchObject([
      {
        id: "partial",
        opacity: 128 / 255,
        transform: {
          x: 8,
          y: 0,
          width: 8,
          height: 8,
          anchorX: 0,
          anchorY: 0,
        },
      },
      {
        id: "opaque",
        transform: {
          x: 16,
          y: 0,
          width: 8,
          height: 8,
          anchorX: 0,
          anchorY: 0,
        },
      },
    ]);
    const [partial, opaque] = staticTemplate.scenes[0].layers;
    const bounds = ({ x, y, width, height, anchorX, anchorY }) => ({
      left: x - width * anchorX,
      right: x + width * (1 - anchorX),
      top: y - height * anchorY,
      bottom: y + height * (1 - anchorY),
    });
    const containsStrictly = (rectangle, { x, y }) =>
      rectangle.left < x &&
      x < rectangle.right &&
      rectangle.top < y &&
      y < rectangle.bottom;
    const partialBounds = bounds(partial.transform);
    const opaqueBounds = bounds(opaque.transform);
    expect(partialBounds).toEqual({ left: 8, right: 16, top: 0, bottom: 8 });
    expect(opaqueBounds).toEqual({ left: 16, right: 24, top: 0, bottom: 8 });
    expect(containsStrictly(partialBounds, { x: 4, y: 4 })).toBe(false);
    expect(containsStrictly(opaqueBounds, { x: 4, y: 4 })).toBe(false);
    expect(containsStrictly(partialBounds, { x: 12, y: 4 })).toBe(true);
    expect(containsStrictly(opaqueBounds, { x: 12, y: 4 })).toBe(false);
    expect(containsStrictly(partialBounds, { x: 20, y: 4 })).toBe(false);
    expect(containsStrictly(opaqueBounds, { x: 20, y: 4 })).toBe(true);
    expect(
      (
        await readJson(
          "test/image-output-validation/fixtures/group-responsive.runtime.json",
        )
      ).aspectVariantId,
    ).toBe("square");
    const transition = await readJson(
      "test/image-output-validation/fixtures/transition.template.json",
    );
    expect(transition.scenes.map((scene) => scene.durationMs)).toEqual([
      750, 750,
    ]);
    expect(transition.transitions).toEqual([
      {
        fromSceneId: "first",
        toSceneId: "second",
        type: "fade",
        durationMs: 500,
        easing: "linear",
      },
    ]);
    expect(500).toBeGreaterThanOrEqual(750 - 500);
    expect(500).toBeLessThan(750);
    const media = await readJson(
      "test/image-output-validation/fixtures/media-device.template.json",
    );
    expect(media.dependencies.map((entry) => entry.resourceId)).toEqual([
      "device-phase5-v1",
      "image-phase5-v1",
    ]);
  });

  it("rejects missing, seventh, unsorted and malformed fixture collections", async () => {
    const registry = await readJson(
      "test/image-output-validation/fixtures/registry.json",
    );
    expect(() =>
      parseFixtureRegistryV1({
        ...registry,
        fixtures: registry.fixtures.slice(1),
      }),
    ).toThrow();
    expect(() =>
      parseFixtureRegistryV1({
        ...registry,
        fixtures: [...registry.fixtures, registry.fixtures[0]],
      }),
    ).toThrow();
    expect(() =>
      parseFixtureRegistryV1({
        ...registry,
        fixtures: [...registry.fixtures].reverse(),
      }),
    ).toThrow();
    const malformed = structuredClone(registry);
    malformed.fixtures[0].timesMs = [500, 0];
    expect(() => parseFixtureRegistryV1(malformed)).toThrow();
  });
});

describe("Task 3 final profile binding", () => {
  it("runs the complete pre-browser catalog and public-contract preflight", async () => {
    const result = await verifyTask3CatalogV1(root);
    expect(result.resources.resources).toHaveLength(3);
    expect(result.fixtures.fixtures).toHaveLength(6);
    expect(result.profiles.profiles).toHaveLength(1);
  });

  it("recomputes the one Linux profile from attestation and catalog hashes", async () => {
    const resources = parseResourceManifestV1(
      await readJson("test/image-output-validation/resources/manifest.json"),
    );
    const fixtures = parseFixtureRegistryV1(
      await readJson("test/image-output-validation/fixtures/registry.json"),
    );
    const resourceHash = canonicalDataSha256V1(resources);
    const fixtureHash = canonicalDataSha256V1(fixtures);
    const expected = createProfileRegistryV1(
      attestation,
      resourceHash,
      fixtureHash,
      attestation.environmentBootstrapSha256,
    );
    const committed = await readJson(
      "test/image-output-validation/profiles.json",
    );
    expect(committed).toEqual(expected);
    expect(parseProfileRegistryV1(committed, resourceHash, fixtureHash)).toBe(
      committed,
    );
    expect(
      verifyTask3StageAV1({
        profileRegistry: committed,
        environmentBootstrapSha256: attestation.environmentBootstrapSha256,
        observedEnvironment: attestation,
      }).profileId,
    ).toBe(committed.activeProfileId);
  });

  it("rejects unknown profile keys and hash/profile-id drift", async () => {
    const committed = await readJson(
      "test/image-output-validation/profiles.json",
    );
    const resourceHash = committed.profiles[0].identity.resourceManifestSha256;
    const fixtureHash = committed.profiles[0].identity.fixtureRegistrySha256;
    expect(() =>
      parseProfileRegistryV1(
        { ...committed, unknown: true },
        resourceHash,
        fixtureHash,
      ),
    ).toThrow();
    const drifted = structuredClone(committed);
    drifted.profiles[0].profileId = "linux-x64-000000000000";
    expect(() =>
      parseProfileRegistryV1(drifted, resourceHash, fixtureHash),
    ).toThrow();

    expect(() =>
      createProfileRegistryV1(
        { ...attestation, locale: "tr-TR" },
        resourceHash,
        fixtureHash,
        attestation.environmentBootstrapSha256,
      ),
    ).toThrow(
      "Environment attestation does not match the frozen raster profile.",
    );
    expect(() =>
      createProfileRegistryV1(
        attestation,
        resourceHash,
        fixtureHash,
        "0".repeat(64),
      ),
    ).toThrow("Environment attestation is invalid.");

    expect(() =>
      verifyTask3StageAV1({
        profileRegistry: committed,
        environmentBootstrapSha256: attestation.environmentBootstrapSha256,
        observedEnvironment: {
          ...attestation,
          chromiumVersion: "0.0.0.0",
        },
      }),
    ).toThrow("Runtime environment does not match the active profile.");

    expect(() =>
      verifyTask3StageAV1({
        profileRegistry: committed,
        environmentBootstrapSha256: "0".repeat(64),
        observedEnvironment: attestation,
      }),
    ).toThrow("Environment bootstrap agreement failed.");
  });
});
