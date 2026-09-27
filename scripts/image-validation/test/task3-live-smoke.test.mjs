import { describe, expect, it } from "vitest";

import {
  assertBridgeResponseV1,
  assertDeterministicCaptureV1,
  assertFixtureResourceSetV1,
  assertFontReadyV1,
  assertFrameV1,
  assertQuiescentDisposeV1,
  assertStaticSentinelsV1,
  TASK3_LIVE_MATRIX_V1,
} from "../test-support/task3-smoke-contract.mjs";
import {
  runTask3LiveSmokeV1,
  task3SmokeHostTestV1,
} from "../test-support/task3-smoke-host.mjs";

const rgba = Buffer.alloc(64 * 64 * 4);
rgba.set([255, 0, 0, 128], (4 * 64 + 12) * 4);
rgba.set([0, 255, 0, 255], (4 * 64 + 20) * 4);
const frame = {
  ok: true,
  op: "render_frame",
  fixtureId: "static-core",
  timeMs: 0,
  receipt: {
    sceneGraphVersion: "1.1",
    renderedTimeMs: 0,
    width: 64,
    height: 64,
  },
  pngBase64: Buffer.from("png").toString("base64"),
  preEncodeRgbaBase64: rgba.toString("base64"),
};

describe("Task 3 live-smoke test-only contracts", () => {
  it("freezes exactly six fixtures and eight live tuples", () => {
    expect(TASK3_LIVE_MATRIX_V1).toHaveLength(6);
    expect(
      TASK3_LIVE_MATRIX_V1.reduce(
        (total, entry) => total + entry.timesMs.length,
        0,
      ),
    ).toBe(8);
  });

  it("rejects missing, extra, and duplicate fixture resources", () => {
    expect(() =>
      assertFixtureResourceSetV1(["image", "device"], ["image"]),
    ).toThrow("Fixture resource subset is not exact.");
    expect(() =>
      assertFixtureResourceSetV1(["image"], ["image", "device"]),
    ).toThrow("Fixture resource subset is not exact.");
    expect(() =>
      assertFixtureResourceSetV1(["image", "device"], ["image", "image"]),
    ).toThrow("Fixture resource subset is not exact.");
  });

  it("preserves Browser Bridge failure taxonomy", () => {
    expect(() =>
      assertBridgeResponseV1(
        {
          ok: false,
          op: "initialize_fixture",
          error: {
            code: "browser_resource_failure",
            stage: "browser_resource",
          },
        },
        "initialize_fixture",
      ),
    ).toThrow("Browser Bridge operation failed.");
  });

  it("rejects false font readiness", () => {
    expect(() => assertFontReadyV1({ check: false, loaded: true })).toThrow(
      "Exact font readiness proof failed.",
    );
  });

  it("rejects dimension drift", () => {
    expect(() =>
      assertFrameV1(
        {
          ...frame,
          receipt: { ...frame.receipt, width: 63 },
        },
        "static-core",
        0,
      ),
    ).toThrow("Live fixture dimensions or receipt are invalid.");
  });

  it("reads exact static sentinels and rejects mismatch", () => {
    expect(assertStaticSentinelsV1(rgba, 64)).toEqual({
      transparent: [0, 0, 0, 0],
      partial: [255, 0, 0, 128],
      opaque: [0, 255, 0, 255],
    });
    const invalid = Buffer.from(rgba);
    invalid[(4 * 64 + 20) * 4] = 1;
    expect(() => assertStaticSentinelsV1(invalid, 64)).toThrow(
      "Static alpha sentinels do not match the frozen values.",
    );
  });

  it("rejects deterministic capture drift", () => {
    const capture = assertFrameV1(frame, "static-core", 0);
    expect(assertDeterministicCaptureV1(capture, capture)).toBe(true);
    expect(() =>
      assertDeterministicCaptureV1(capture, {
        ...capture,
        pngSha256: "0".repeat(64),
      }),
    ).toThrow("Repeated capture is not deterministic.");
  });

  it("requires a successful quiescent disposal", () => {
    expect(
      assertQuiescentDisposeV1({
        ok: true,
        op: "dispose_fixture",
        quiescent: true,
      }),
    ).toBe(true);
    expect(() =>
      assertQuiescentDisposeV1({
        ok: true,
        op: "dispose_fixture",
        quiescent: false,
      }),
    ).toThrow("Browser resources did not reach quiescence.");
  });

  it("keeps the Docker override private and validates exact stdout", () => {
    const args = task3SmokeHostTestV1.smokeRunArgsV1({
      derivedImageId: `sha256:${"a".repeat(64)}`,
      runId: "b".repeat(32),
      cidfile: "C:/temp/container.cid",
    });
    expect(args).toContain("--network=none");
    expect(args).toContain("--read-only");
    expect(args).toContain("--entrypoint=node");
    expect(args.at(-1)).toBe(
      "/workspace/repo/scripts/image-validation/test-support/task3-smoke-runtime.mjs",
    );
    const tuples = [
      ["static-core", 0, 64, 64],
      ["text-font", 0, 320, 80],
      ["media-device", 0, 256, 256],
      ["group-responsive", 0, 256, 256],
      ["animated", 0, 128, 128],
      ["animated", 500, 128, 128],
      ["animated", 1000, 128, 128],
      ["transition", 500, 128, 128],
    ];
    const results = tuples.map(([fixtureId, timeMs, width, height]) => ({
      fixtureId,
      timeMs,
      width,
      height,
      pngSha256: "a".repeat(64),
      rgbaSha256: "b".repeat(64),
    }));
    const valid = {
      version: 1,
      profileId: "linux-x64-726837e5b87a",
      results,
      fontCheck: true,
      fontFaceLoaded: true,
      sentinels: {
        transparent: [0, 0, 0, 0],
        partial: [255, 0, 0, 128],
        opaque: [0, 255, 0, 255],
      },
      repeats: {
        "static-core": {
          pngSha256: "a".repeat(64),
          rgbaSha256: "b".repeat(64),
        },
        "media-device": {
          pngSha256: "a".repeat(64),
          rgbaSha256: "b".repeat(64),
        },
      },
      quiescentDisposals: 6,
      externalRequests: 0,
    };
    expect(
      task3SmokeHostTestV1.parseSmokeResultV1(
        Buffer.from(`${JSON.stringify(valid)}\n`),
      ).results,
    ).toHaveLength(8);
    expect(() =>
      task3SmokeHostTestV1.parseSmokeResultV1(Buffer.from("{}\n")),
    ).toThrow("Task 3 live smoke result is invalid.");
  });
});

if (process.env.APP_PROMO_TASK3_LIVE_SMOKE === "1") {
  describe("Task 3 pinned Docker/Chromium live smoke", () => {
    it(
      "executes the exact eight-tuple Browser Bridge matrix",
      async () => {
        const result = await runTask3LiveSmokeV1();
        expect(result.results).toHaveLength(8);
        expect(result.fontCheck).toBe(true);
        expect(result.fontFaceLoaded).toBe(true);
        expect(result.quiescentDisposals).toBe(6);
        expect(result.externalRequests).toBe(0);
      },
      10 * 60_000,
    );
  });
} else {
  describe("Task 3 pinned Docker/Chromium live smoke opt-in", () => {
    it("does not invoke Docker during the normal focused suite", () => {
      expect(process.env.APP_PROMO_TASK3_LIVE_SMOKE).not.toBe("1");
    });
  });
}
