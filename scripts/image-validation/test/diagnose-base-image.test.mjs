import { describe, expect, it } from "vitest";

import {
  classifyDiagnostic,
  createDiagnosticRecord,
  extractManifestConfig,
  parseDockerImageListing,
  parseDockerInspect,
  sanitizeDiagnosticExcerpt,
  selectLinuxAmd64Descriptor,
} from "../diagnose-base-image.mjs";
import { EXPECTED_LINUX_AMD64_IMAGE_ID } from "../constants.mjs";

const expectedIdentity = {
  Id: EXPECTED_LINUX_AMD64_IMAGE_ID,
  Os: "linux",
  Architecture: "amd64",
  RepoDigests: [],
};

function completeEvidence(overrides = {}) {
  return {
    pullSucceeded: true,
    registryIdentityMatches: true,
    requiredEvidenceMissing: false,
    compoundInspect: { success: true, identity: expectedIdentity },
    repositoryDigestInspect: { success: true, identity: expectedIdentity },
    expectedConfigInspect: { success: true, identity: expectedIdentity },
    listedImageIds: [EXPECTED_LINUX_AMD64_IMAGE_ID],
    ...overrides,
  };
}

describe("Phase 5 base-image diagnostic", () => {
  it("creates compact JSON-compatible records with the closed envelope", () => {
    const record = createDiagnosticRecord("docker_version", "observation", {
      value: 1,
    });
    expect(record).toEqual({
      diagnostic: "phase5_base_image",
      operation: "docker_version",
      outcome: "observation",
      value: 1,
    });
    expect(JSON.parse(JSON.stringify(record))).toEqual(record);
    expect(() => createDiagnosticRecord("", "success")).toThrow(/operation/u);
    expect(() => createDiagnosticRecord("x", "unknown")).toThrow(/outcome/u);
  });

  it("normalizes and deterministically sorts Docker image-list rows", () => {
    const rows = parseDockerImageListing(
      [
        JSON.stringify({
          Repository: "mcr.microsoft.com/playwright",
          Tag: "z",
          Digest: "sha256:b",
          ID: "sha256:2",
        }),
        JSON.stringify({
          Repository: "mcr.microsoft.com/playwright",
          Tag: "a",
          Digest: "sha256:a",
          ID: "sha256:1",
        }),
      ].join("\n"),
    );
    expect(rows.map((row) => row.tag)).toEqual(["a", "z"]);
    expect(rows[0]).toEqual({
      repository: "mcr.microsoft.com/playwright",
      tag: "a",
      digest: "sha256:a",
      imageId: "sha256:1",
    });
  });

  it("keeps only safe Docker inspect identity fields", () => {
    expect(
      parseDockerInspect(
        JSON.stringify([
          {
            ...expectedIdentity,
            RepoDigests: ["repo@sha256:z", "repo@sha256:a"],
            Config: { Env: ["SECRET=do-not-emit"] },
          },
        ]),
      ),
    ).toEqual({
      ...expectedIdentity,
      RepoDigests: ["repo@sha256:a", "repo@sha256:z"],
    });
    expect(() => parseDockerInspect("[]")).toThrow(/exactly one/u);
  });

  it("selects exactly one linux/amd64 index descriptor", () => {
    const index = {
      mediaType: "application/vnd.oci.image.index.v1+json",
      manifests: [
        {
          digest: "sha256:arm",
          mediaType: "application/vnd.oci.image.manifest.v1+json",
          size: 10,
          platform: { os: "linux", architecture: "arm64" },
        },
        {
          digest: "sha256:amd",
          mediaType: "application/vnd.oci.image.manifest.v1+json",
          size: 20,
          platform: { os: "linux", architecture: "amd64" },
        },
      ],
    };
    expect(selectLinuxAmd64Descriptor(index)).toEqual({
      digest: "sha256:amd",
      mediaType: "application/vnd.oci.image.manifest.v1+json",
      size: 20,
    });
    expect(() =>
      selectLinuxAmd64Descriptor({ ...index, manifests: [] }),
    ).toThrow(/exactly one/u);
    expect(() =>
      selectLinuxAmd64Descriptor({
        ...index,
        manifests: [index.manifests[1], index.manifests[1]],
      }),
    ).toThrow(/exactly one/u);
  });

  it("extracts the child manifest config identity", () => {
    expect(
      extractManifestConfig({
        mediaType: "application/vnd.oci.image.manifest.v1+json",
        config: {
          digest: EXPECTED_LINUX_AMD64_IMAGE_ID,
          mediaType: "application/vnd.oci.image.config.v1+json",
        },
      }),
    ).toEqual({
      manifestMediaType: "application/vnd.oci.image.manifest.v1+json",
      configDigest: EXPECTED_LINUX_AMD64_IMAGE_ID,
      configMediaType: "application/vnd.oci.image.config.v1+json",
    });
  });

  it("redacts credentials and credential paths from failure excerpts", () => {
    const sanitized = sanitizeDiagnosticExcerpt(
      "Authorization: Bearer super-secret access_token=abc123 C:\\Users\\runner\\.docker\\config.json failed",
    );
    expect(sanitized).not.toContain("super-secret");
    expect(sanitized).not.toContain("abc123");
    expect(sanitized).not.toContain("config.json");
    expect(sanitized).toContain("[REDACTED]");
  });

  it.each([
    [{ pullSucceeded: false }, "pull_failed"],
    [
      completeEvidence({ registryIdentityMatches: false }),
      "registry_frozen_identity_mismatch",
    ],
    [
      completeEvidence({ requiredEvidenceMissing: true }),
      "diagnostic_inconclusive",
    ],
    [
      completeEvidence({ expectedConfigInspect: { success: false } }),
      "expected_config_id_not_addressable",
    ],
    [
      completeEvidence({
        expectedConfigInspect: {
          success: true,
          identity: { ...expectedIdentity, Architecture: "arm64" },
        },
      }),
      "identity_fields_mismatch",
    ],
    [
      completeEvidence({ compoundInspect: { success: false } }),
      "compound_ref_not_addressable",
    ],
    [
      completeEvidence({ repositoryDigestInspect: { success: false } }),
      "repo_digest_not_addressable",
    ],
    [
      completeEvidence({ listedImageIds: ["sha256:other"] }),
      "local_id_representation_differs",
    ],
    [completeEvidence(), "all_measured_paths_consistent"],
  ])(
    "classifies measured evidence without guessing (%#)",
    (evidence, expected) => {
      expect(classifyDiagnostic(evidence)).toBe(expected);
    },
  );
});
