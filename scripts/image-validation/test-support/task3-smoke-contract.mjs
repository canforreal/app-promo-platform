import { ImageValidationFailureV1, sha256HexV1 } from "../contracts.mjs";

export const TASK3_LIVE_MATRIX_V1 = Object.freeze([
  Object.freeze({ fixtureId: "static-core", timesMs: Object.freeze([0]) }),
  Object.freeze({ fixtureId: "text-font", timesMs: Object.freeze([0]) }),
  Object.freeze({ fixtureId: "media-device", timesMs: Object.freeze([0]) }),
  Object.freeze({ fixtureId: "group-responsive", timesMs: Object.freeze([0]) }),
  Object.freeze({
    fixtureId: "animated",
    timesMs: Object.freeze([0, 500, 1000]),
  }),
  Object.freeze({ fixtureId: "transition", timesMs: Object.freeze([500]) }),
]);

const EXPECTED_DIMENSIONS = Object.freeze({
  "static-core": [64, 64],
  "text-font": [320, 80],
  "media-device": [256, 256],
  "group-responsive": [256, 256],
  animated: [128, 128],
  transition: [128, 128],
});

function failure(code, stage, message) {
  return new ImageValidationFailureV1(code, stage, message);
}

export function assertFixtureResourceSetV1(expected, supplied) {
  if (
    !Array.isArray(expected) ||
    !Array.isArray(supplied) ||
    new Set(supplied).size !== supplied.length ||
    expected.length !== supplied.length ||
    expected.some((value, index) => value !== supplied[index])
  ) {
    throw failure(
      "browser_resource_failure",
      "browser_resource",
      "Fixture resource subset is not exact.",
    );
  }
  return true;
}

export function assertBridgeResponseV1(response, operation) {
  if (
    response === null ||
    typeof response !== "object" ||
    response.ok !== true ||
    response.op !== operation
  ) {
    const error = response?.error;
    throw failure(
      typeof error?.code === "string" ? error.code : "controller_state_failure",
      typeof error?.stage === "string" ? error.stage : "browser_bridge",
      "Browser Bridge operation failed.",
    );
  }
  return response;
}

export function assertFrameV1(response, fixtureId, timeMs) {
  assertBridgeResponseV1(response, "render_frame");
  const expected = EXPECTED_DIMENSIONS[fixtureId];
  if (
    expected === undefined ||
    response.fixtureId !== fixtureId ||
    response.timeMs !== timeMs ||
    response.receipt?.sceneGraphVersion !== "1.1" ||
    response.receipt?.renderedTimeMs !== timeMs ||
    response.receipt?.width !== expected[0] ||
    response.receipt?.height !== expected[1]
  ) {
    throw failure(
      "dimension_mismatch",
      "pixel_compare",
      "Live fixture dimensions or receipt are invalid.",
    );
  }
  const rgba = Buffer.from(response.preEncodeRgbaBase64, "base64");
  if (rgba.byteLength !== expected[0] * expected[1] * 4) {
    throw failure(
      "dimension_mismatch",
      "pixel_compare",
      "Live fixture RGBA byte length is invalid.",
    );
  }
  return Object.freeze({
    width: expected[0],
    height: expected[1],
    rgba,
    rgbaSha256: sha256HexV1(rgba),
    pngSha256: sha256HexV1(Buffer.from(response.pngBase64, "base64")),
  });
}

export function assertStaticSentinelsV1(rgba, width) {
  const pixel = (x, y) => [
    ...rgba.subarray((y * width + x) * 4, (y * width + x) * 4 + 4),
  ];
  const values = Object.freeze({
    transparent: pixel(4, 4),
    partial: pixel(12, 4),
    opaque: pixel(20, 4),
  });
  if (
    JSON.stringify(values.transparent) !== "[0,0,0,0]" ||
    JSON.stringify(values.partial) !== "[255,0,0,128]" ||
    JSON.stringify(values.opaque) !== "[0,255,0,255]"
  ) {
    throw failure(
      "alpha_mismatch",
      "pixel_compare",
      "Static alpha sentinels do not match the frozen values.",
    );
  }
  return values;
}

export function assertDeterministicCaptureV1(first, second) {
  if (
    first.pngSha256 !== second.pngSha256 ||
    first.rgbaSha256 !== second.rgbaSha256
  ) {
    throw failure(
      "encode_decode_pixel_mismatch",
      "pixel_compare",
      "Repeated capture is not deterministic.",
    );
  }
  return true;
}

export function assertFontReadyV1({ check, loaded }) {
  if (check !== true || loaded !== true) {
    throw failure(
      "browser_resource_failure",
      "browser_resource",
      "Exact font readiness proof failed.",
    );
  }
  return true;
}

export function assertQuiescentDisposeV1(response) {
  assertBridgeResponseV1(response, "dispose_fixture");
  if (response.quiescent !== true) {
    throw failure(
      "cleanup_failure",
      "resource_quiescence",
      "Browser resources did not reach quiescence.",
    );
  }
  return true;
}
