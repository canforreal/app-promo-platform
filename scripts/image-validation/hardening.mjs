import {
  FAILURE_CODES,
  FAILURE_STAGES,
  VALIDATION_ORIGIN,
} from "./constants.mjs";
import {
  canonicalJsonBytesV1,
  ImageValidationFailureV1,
} from "./contracts.mjs";

const FAILURE_KEYS = Object.freeze(["code", "message", "stage"]);

const NEXT_ENVIRONMENT_KEYS = Object.freeze([
  "APP_PROMO_IMAGE_VALIDATION_BUILD",
  "CI",
  "HOME",
  "HOSTNAME",
  "LANG",
  "LC_ALL",
  "NEXT_TELEMETRY_DISABLED",
  "NODE_ENV",
  "PATH",
  "PORT",
  "TMPDIR",
  "TZ",
]);
const BROWSER_ENVIRONMENT_KEYS = Object.freeze([
  "HOME",
  "LANG",
  "LC_ALL",
  "PATH",
  "TMPDIR",
  "TZ",
]);

function hasExactKeys(value, keys) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return false;
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}

export function isAllowedValidationRequestUrlV1(rawUrl) {
  const url = new URL(rawUrl);
  return (
    url.origin === VALIDATION_ORIGIN ||
    !["http:", "https:"].includes(url.protocol)
  );
}

export function externalRequestFailureV1() {
  return new ImageValidationFailureV1(
    "browser_resource_failure",
    "external_request",
    "An external browser request was rejected.",
  );
}

export function serializeRuntimeFailureLineV1(value) {
  return Buffer.concat([canonicalJsonBytesV1(value), Buffer.from("\n")]);
}

export function nextChildEnvironmentV1(runtimeBasePath) {
  const value = {
    PATH: runtimeBasePath,
    HOME: "/tmp/home",
    TMPDIR: "/tmp",
    LANG: "C.UTF-8",
    LC_ALL: "C.UTF-8",
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    APP_PROMO_IMAGE_VALIDATION_BUILD: "1",
    TZ: "UTC",
    CI: "1",
    PORT: "43175",
    HOSTNAME: "127.0.0.1",
  };
  if (!hasExactKeys(value, NEXT_ENVIRONMENT_KEYS))
    throw new Error("Next child environment is not exact.");
  return Object.freeze(value);
}

export function browserChildEnvironmentV1(runtimeBasePath) {
  const value = {
    PATH: runtimeBasePath,
    HOME: "/tmp/home",
    TMPDIR: "/tmp",
    TZ: "UTC",
    LANG: "C.UTF-8",
    LC_ALL: "C.UTF-8",
  };
  if (!hasExactKeys(value, BROWSER_ENVIRONMENT_KEYS))
    throw new Error("Chromium child environment is not exact.");
  return Object.freeze(value);
}

export function parseRuntimeFailureLinesV1(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length === 0) return null;
  const text = bytes.toString("utf8");
  if (text.includes("\r") || !text.endsWith("\n")) return null;
  const rawLines = text.slice(0, -1).split("\n");
  if (rawLines.length === 0 || rawLines.some((line) => line.length === 0))
    return null;
  const parsed = [];
  for (const rawLine of rawLines) {
    let value;
    try {
      value = JSON.parse(rawLine);
    } catch {
      return null;
    }
    if (
      !hasExactKeys(value, FAILURE_KEYS) ||
      !FAILURE_CODES.includes(value.code) ||
      !FAILURE_STAGES.includes(value.stage) ||
      typeof value.message !== "string" ||
      value.message.length === 0 ||
      value.message.length > 256 ||
      rawLine !== canonicalJsonBytesV1(value).toString("utf8")
    ) {
      return null;
    }
    parsed.push(Object.freeze(value));
  }
  return Object.freeze(parsed);
}
