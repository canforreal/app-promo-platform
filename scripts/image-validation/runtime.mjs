import { spawn } from "node:child_process";
import {
  chmod,
  lstat,
  mkdir,
  readFile,
  realpath,
  stat,
} from "node:fs/promises";
import path from "node:path";

import { chromium } from "playwright";

import {
  BROWSER_CONTEXT_TIMEOUT_MS,
  BROWSER_LAUNCH_TIMEOUT_MS,
  CLOSE_STEP_TIMEOUT_MS,
  NAVIGATION_TIMEOUT_MS,
  NEXT_VERSION,
  PAGE_SETUP_TIMEOUT_MS,
  PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_IMAGE_TAG,
  PLAYWRIGHT_VERSION,
  PNPM_VERSION,
  RASTER_CONTRACT_ID,
  SERVER_GRACEFUL_STOP_TIMEOUT_MS,
  SERVER_START_TIMEOUT_MS,
  TARGET_PLATFORM,
  VALIDATION_ORIGIN,
} from "./constants.mjs";
import {
  buildContextHashV1,
  canonicalJsonBytesV1,
  computeOsIdentityV1,
  createFailureV1,
  ImageValidationFailureV1,
  parseEnvironmentBootstrapV1,
  sha256HexV1,
  sourceIdentityHashV1,
} from "./contracts.mjs";
import { runTask4RuntimeV1 } from "./task4-runtime.mjs";

const ROOT = "/workspace/repo";
const CONTROL_ROOT = path.join(ROOT, ".image-validation");
const WEB_ROOT = path.join(ROOT, "apps/web");
const HOME_PATH = "/tmp/home";
const PNG_READY_BODY = '{"ready":true,"version":1}\n';

function timeout(promise, milliseconds, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(
        () => reject(new Error(`${label} timed out.`)),
        milliseconds,
      );
    }),
  ]).finally(() => clearTimeout(timer));
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function verifyPreparedRuntimeV1() {
  const source = await readJson(
    path.join(CONTROL_ROOT, "source-identity.json"),
  );
  const context = await readJson(path.join(CONTROL_ROOT, "build-context.json"));
  const prepared = await readJson(
    path.join(CONTROL_ROOT, "prepared-runtime.json"),
  );
  const bootstrapBytes = await readFile(
    path.join(ROOT, "test/image-output-validation/environment-bootstrap.json"),
  );
  const bootstrap = parseEnvironmentBootstrapV1(bootstrapBytes);
  const { repositorySourceIdentitySha256, ...sourceWithoutHash } = source;
  const { buildContextSha256, ...contextWithoutHash } = context;
  if (
    sourceIdentityHashV1(sourceWithoutHash.files) !==
    repositorySourceIdentitySha256
  ) {
    throw new Error("Baked source identity hash is invalid.");
  }
  if (buildContextHashV1(contextWithoutHash) !== buildContextSha256)
    throw new Error("Baked context hash is invalid.");
  const buildId = (
    await readFile(path.join(WEB_ROOT, ".next/BUILD_ID"), "utf8")
  ).trim();
  const expected = {
    version: 1,
    command: context.command,
    subject: context.command,
    targetPlatform: TARGET_PLATFORM,
    buildContextSha256,
    repositorySourceIdentitySha256,
    environmentBootstrapSha256: bootstrap.sha256,
    baseImageReference: PLAYWRIGHT_BASE_IMAGE_REFERENCE,
    nodeVersion: process.version,
    pnpmVersion: PNPM_VERSION,
    nextVersion: NEXT_VERSION,
    playwrightVersion: PLAYWRIGHT_VERSION,
    nextBuildId: buildId,
    profile: context.profile,
  };
  if (!canonicalJsonBytesV1(prepared).equals(canonicalJsonBytesV1(expected))) {
    throw new Error("Prepared Runtime V1 is not exact.");
  }
  if (context.environmentBootstrapSha256 !== bootstrap.sha256)
    throw new Error("Runtime bootstrap binding mismatch.");
  return { bootstrap, prepared };
}

async function createAndVerifyHomeV1() {
  try {
    await lstat(HOME_PATH);
    throw new Error("/tmp/home must not pre-exist.");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
  await mkdir(HOME_PATH, { mode: 0o700 });
  await chmod(HOME_PATH, 0o700);
  const info = await lstat(HOME_PATH);
  const resolved = await realpath(HOME_PATH);
  if (
    !info.isDirectory() ||
    info.isSymbolicLink() ||
    resolved !== HOME_PATH ||
    info.uid !== 0 ||
    info.gid !== 0 ||
    (info.mode & 0o777) !== 0o700
  ) {
    throw new Error("/tmp/home identity is invalid.");
  }
}

function requireBaseEnvironmentV1() {
  if (process.getuid?.() !== 0 || process.getgid?.() !== 0)
    throw new Error("Runtime must execute as root 0:0.");
  if (
    process.env.LANG !== "C.UTF-8" ||
    process.env.LC_ALL !== "C.UTF-8" ||
    process.env.PLAYWRIGHT_BROWSERS_PATH !== "/ms-playwright"
  ) {
    throw new Error("Base operational environment mismatch.");
  }
  const runtimeBasePath = process.env.PATH;
  if (!runtimeBasePath || runtimeBasePath.includes("\0"))
    throw new Error("Runtime PATH is invalid.");
  if (process.platform !== "linux" || process.arch !== "x64")
    throw new Error("Runtime platform mismatch.");
  return runtimeBasePath;
}

async function resolveNextCliV1() {
  const packagePath = path.join(WEB_ROOT, "node_modules/next/package.json");
  const packageRoot = await realpath(path.dirname(packagePath));
  const metadata = await readJson(packagePath);
  if (
    metadata.name !== "next" ||
    metadata.version !== NEXT_VERSION ||
    metadata.bin?.next !== "./dist/bin/next"
  ) {
    throw new Error("Next package identity mismatch.");
  }
  const cli = await realpath(path.resolve(packageRoot, metadata.bin.next));
  if (
    !cli.startsWith(`${packageRoot}${path.sep}`) ||
    !(await stat(cli)).isFile()
  )
    throw new Error("Next CLI is unsafe.");
  return cli;
}

function nextEnvironmentV1(runtimeBasePath) {
  return {
    PATH: runtimeBasePath,
    HOME: HOME_PATH,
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
}

function browserEnvironmentV1(runtimeBasePath) {
  return {
    PATH: runtimeBasePath,
    HOME: HOME_PATH,
    TMPDIR: "/tmp",
    TZ: "UTC",
    LANG: "C.UTF-8",
    LC_ALL: "C.UTF-8",
  };
}

async function waitForReadinessV1(server) {
  const deadline = Date.now() + SERVER_START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error("Next exited before readiness.");
    try {
      const response = await fetch(
        `${VALIDATION_ORIGIN}/dev/image-output-validation/ready`,
        {
          redirect: "manual",
          signal: AbortSignal.timeout(Math.max(1, deadline - Date.now())),
        },
      );
      const body = await response.text();
      if (
        response.status === 200 &&
        response.headers.get("content-type")?.startsWith("application/json") &&
        body === PNG_READY_BODY
      )
        return;
    } catch {
      // Fixed-port readiness is retried only within its canonical deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Next readiness timed out.");
}

async function verifyBrowserExecutableV1() {
  const packageMetadata = await readJson(
    path.join(ROOT, "node_modules/playwright/package.json"),
  );
  if (
    packageMetadata.name !== "playwright" ||
    packageMetadata.version !== PLAYWRIGHT_VERSION
  )
    throw new Error("Playwright package mismatch.");
  const executable = await realpath(chromium.executablePath());
  if (
    !executable.startsWith(`/ms-playwright${path.sep}`) ||
    !(await stat(executable)).isFile()
  )
    throw new Error("Chromium executable is outside /ms-playwright.");
  const bytes = await readFile(executable);
  return { executable, sha256: sha256HexV1(bytes) };
}

function contextOptionsV1() {
  return {
    acceptDownloads: false,
    bypassCSP: false,
    colorScheme: "light",
    contrast: "no-preference",
    reducedMotion: "no-preference",
    deviceScaleFactor: 1,
    hasTouch: false,
    isMobile: false,
    javaScriptEnabled: true,
    locale: "en-US",
    timezoneId: "UTC",
    offline: false,
    permissions: [],
    serviceWorkers: "block",
    viewport: { width: 1280, height: 720 },
    screen: { width: 1280, height: 720 },
  };
}

async function closeWithinV1(operation) {
  await timeout(
    Promise.resolve().then(operation),
    CLOSE_STEP_TIMEOUT_MS,
    "Cleanup step",
  );
}

async function runBrowserV1({ runtimeBasePath, prepared, bootstrap }) {
  const probe = prepared.command === "profile-probe";
  let executable;
  try {
    executable = await verifyBrowserExecutableV1();
  } catch {
    throw new ImageValidationFailureV1(
      "browser_installation_failure",
      probe ? "profile_probe" : "browser_installation",
      "The frozen Playwright Chromium installation could not be verified.",
    );
  }
  const launchBrowser = () =>
    timeout(
      chromium.launch({
        headless: true,
        chromiumSandbox: false,
        ignoreDefaultArgs: false,
        args: [],
        env: browserEnvironmentV1(runtimeBasePath),
        timeout: BROWSER_LAUNCH_TIMEOUT_MS,
      }),
      BROWSER_LAUNCH_TIMEOUT_MS,
      "Browser launch",
    ).catch(() => {
      throw new ImageValidationFailureV1(
        "browser_launch_failure",
        probe ? "profile_probe" : "browser_launch",
        "The frozen Playwright Chromium process could not be launched.",
      );
    });
  if (probe) {
    const browser = await launchBrowser();
    try {
      const chromiumVersion = browser.version();
      if (!chromiumVersion) {
        throw new ImageValidationFailureV1(
          "unsupported_environment",
          "profile_probe",
          "The Chromium version could not be attested.",
        );
      }
      const attestation = {
        version: 1,
        platform: "linux",
        arch: "x64",
        osIdentity: computeOsIdentityV1(bootstrap.value),
        linuxContainerImage: {
          repository: "mcr.microsoft.com/playwright",
          tag: PLAYWRIGHT_IMAGE_TAG,
          digest: PLAYWRIGHT_IMAGE_DIGEST,
        },
        playwrightVersion: PLAYWRIGHT_VERSION,
        chromiumExecutableSha256: executable.sha256,
        chromiumVersion,
        nodeVersion: process.version,
        locale: "en-US",
        timezone: "UTC",
        deviceScaleFactor: 1,
        rasterContractId: RASTER_CONTRACT_ID,
        environmentBootstrapSha256: bootstrap.sha256,
      };
      process.stdout.write(
        `${canonicalJsonBytesV1(attestation).toString("utf8")}\n`,
      );
    } finally {
      await closeWithinV1(() => browser.close());
    }
    return;
  }

  let context;
  let page;
  let server;
  let browser;
  try {
    const nextCli = await resolveNextCliV1();
    server = spawn(
      process.execPath,
      [nextCli, "start", "--hostname", "127.0.0.1", "--port", "43175"],
      {
        cwd: WEB_ROOT,
        env: nextEnvironmentV1(runtimeBasePath),
        stdio: ["ignore", "pipe", "pipe"],
        shell: false,
      },
    );
    server.stdout.on("data", () => undefined);
    server.stderr.on("data", () => undefined);
    await waitForReadinessV1(server);
    browser = await launchBrowser();
    context = await timeout(
      browser.newContext(contextOptionsV1()),
      BROWSER_CONTEXT_TIMEOUT_MS,
      "Browser context",
    );
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (
        url.origin === VALIDATION_ORIGIN ||
        !["http:", "https:"].includes(url.protocol)
      )
        await route.continue();
      else await route.abort("blockedbyclient");
    });
    page = await timeout(
      context.newPage(),
      PAGE_SETUP_TIMEOUT_MS,
      "Page setup",
    );
    const response = await page.goto(
      `${VALIDATION_ORIGIN}/dev/image-output-validation`,
      {
        waitUntil: "load",
        timeout: NAVIGATION_TIMEOUT_MS,
      },
    );
    if (
      response?.status() !== 200 ||
      new URL(page.url()).origin !== VALIDATION_ORIGIN ||
      new URL(page.url()).pathname !== "/dev/image-output-validation"
    ) {
      throw new Error("Validation route navigation failed.");
    }
    const bridge = await page.evaluate(() => {
      const candidate = globalThis.__APP_PROMO_IMAGE_VALIDATION_V1__;
      return {
        version: candidate?.version,
        executable: typeof candidate?.execute === "function",
      };
    });
    if (bridge.version !== 1 || bridge.executable !== true)
      throw new Error("Browser Bridge V1 is unavailable.");
    if (["validate", "update", "inspect"].includes(prepared.command))
      await runTask4RuntimeV1({
        page,
        command: prepared.command,
        bootstrap,
        executableSha256: executable.sha256,
        chromiumVersion: browser.version(),
      });
  } finally {
    if (page) await closeWithinV1(() => page.close());
    if (context) await closeWithinV1(() => context.close());
    if (browser) await closeWithinV1(() => browser.close());
    if (server && server.exitCode === null) {
      server.kill("SIGTERM");
      await timeout(
        new Promise((resolve) => server.once("exit", resolve)),
        SERVER_GRACEFUL_STOP_TIMEOUT_MS,
        "Next shutdown",
      ).catch(() => server.kill("SIGKILL"));
    }
  }
}

try {
  const { bootstrap, prepared } = await verifyPreparedRuntimeV1();
  const runtimeBasePath = requireBaseEnvironmentV1();
  await createAndVerifyHomeV1();
  await runBrowserV1({ runtimeBasePath, prepared, bootstrap });
} catch (error) {
  const mapped = error?.validationFailure;
  const failure =
    error instanceof ImageValidationFailureV1
      ? createFailureV1(error.code, error.stage, error.message)
      : mapped
        ? createFailureV1(mapped.code, mapped.stage, error.message)
        : createFailureV1(
            "unsupported_environment",
            "prepared_runtime",
            "The immutable validation runtime failed safely.",
          );
  process.stderr.write(`${JSON.stringify(failure)}\n`);
  if (Array.isArray(error?.secondaryFailures)) {
    for (const secondary of error.secondaryFailures)
      process.stderr.write(`${JSON.stringify(secondary)}\n`);
  }
  process.exitCode = 1;
}
