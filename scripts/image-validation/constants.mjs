export const PLAYWRIGHT_VERSION = "1.63.0";
export const PLAYWRIGHT_IMAGE_TAG = "v1.63.0-noble";
export const PLAYWRIGHT_IMAGE_DIGEST =
  "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27";
export const PLAYWRIGHT_BASE_IMAGE_REFERENCE = `mcr.microsoft.com/playwright:${PLAYWRIGHT_IMAGE_TAG}@${PLAYWRIGHT_IMAGE_DIGEST}`;
export const PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST =
  "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7";
export const PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST =
  "sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35";
export const TARGET_PLATFORM = "linux/amd64";
export const RASTER_CONTRACT_ID = "pw-1.63.0-noble-amd64-v1";
export const NEXT_VERSION = "16.3.5";
export const PNPM_VERSION = "11.19.0";
export const VALIDATION_ORIGIN = "http://127.0.0.1:43175";

export const SERVER_START_TIMEOUT_MS = 30_000;
export const BROWSER_LAUNCH_TIMEOUT_MS = 15_000;
export const BROWSER_CONTEXT_TIMEOUT_MS = 10_000;
export const PAGE_SETUP_TIMEOUT_MS = 10_000;
export const NAVIGATION_TIMEOUT_MS = 15_000;
export const FRAME_COMMIT_TIMEOUT_MS = 15_000;
export const ENCODE_TIMEOUT_MS = 10_000;
export const DECODE_TIMEOUT_MS = 10_000;
export const RESOURCE_QUIESCENCE_TIMEOUT_MS = 15_000;
export const CLOSE_STEP_TIMEOUT_MS = 5_000;
export const SERVER_GRACEFUL_STOP_TIMEOUT_MS = 5_000;
export const COMMAND_TOTAL_TIMEOUT_MS = 10 * 60_000;
export const CONTAINER_STOP_TIMEOUT_SECONDS = 5;
export const CONTAINER_STATE_POLL_INTERVAL_MS = 100;
export const CONTAINER_STATE_POLL_TIMEOUT_MS = 5_000;
export const HOST_RUN_ROOT_CLEANUP_TIMEOUT_MS = 5_000;

export const FAILURE_CODES = Object.freeze([
  "unsupported_environment",
  "prepared_build_failure",
  "profile_manifest_failure",
  "resource_integrity_failure",
  "golden_manifest_failure",
  "golden_missing",
  "filesystem_path_failure",
  "filesystem_read_failure",
  "filesystem_write_failure",
  "browser_installation_failure",
  "browser_launch_failure",
  "browser_context_failure",
  "page_setup_failure",
  "server_port_in_use",
  "server_start_failure",
  "server_readiness_failure",
  "navigation_failure",
  "compile_failure",
  "resolve_failure",
  "renderer_failure",
  "browser_resource_failure",
  "stale_frame_failure",
  "controller_state_failure",
  "capability_failure",
  "encode_failure",
  "decode_failure",
  "encode_decode_pixel_mismatch",
  "mime_mismatch",
  "png_signature_mismatch",
  "dimension_mismatch",
  "alpha_mismatch",
  "pixel_golden_mismatch",
  "operation_timeout",
  "cleanup_failure",
]);

export const FAILURE_STAGES = Object.freeze([
  "build_context",
  "base_image",
  "docker_build",
  "derived_image",
  "prepared_runtime",
  "runtime_identity",
  "oci_launcher",
  "container_identity",
  "container_cleanup",
  "image_cleanup",
  "host_run_root",
  "dependency_install",
  "dependency_build",
  "next_build",
  "profile_bootstrap",
  "resource_bootstrap",
  "fixture_bootstrap",
  "profile_probe",
  "canvas_adapter",
  "browser_installation",
  "browser_launch",
  "browser_context",
  "page_setup",
  "browser_bridge",
  "network_interception",
  "external_request",
  "server_spawn",
  "server_start",
  "server_readiness",
  "navigation",
  "compile",
  "resolve",
  "renderer",
  "browser_resource",
  "frame_commit",
  "encode",
  "actual_blob_read",
  "decode",
  "pixel_compare",
  "host_writeback",
  "filesystem",
  "resource_quiescence",
  "command_total",
]);

export const PHASE5_IMAGE_LABEL_PREFIX = "com.app-promo.image-validation.";

export const BASE_IMAGE_LABELS = Object.freeze({
  [`${PHASE5_IMAGE_LABEL_PREFIX}schema`]: "1",
  [`${PHASE5_IMAGE_LABEL_PREFIX}raster-contract`]: RASTER_CONTRACT_ID,
  [`${PHASE5_IMAGE_LABEL_PREFIX}base-image`]: PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  [`${PHASE5_IMAGE_LABEL_PREFIX}target-platform`]: TARGET_PLATFORM,
});
