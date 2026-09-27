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
  parseFixtureRegistryV1,
  parseResourceManifestV1,
  verifyTask3CatalogV1,
  verifyTask3StageAV1,
} from "../catalog.mjs";
import {
  computeOsIdentityV1,
  parseEnvironmentBootstrapV1,
  sha256HexV1,
} from "../contracts.mjs";
import {
  BROWSER_CONTEXT_TIMEOUT_MS,
  BROWSER_LAUNCH_TIMEOUT_MS,
  CLOSE_STEP_TIMEOUT_MS,
  NAVIGATION_TIMEOUT_MS,
  PAGE_SETUP_TIMEOUT_MS,
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_IMAGE_TAG,
  PLAYWRIGHT_VERSION,
  RASTER_CONTRACT_ID,
  SERVER_GRACEFUL_STOP_TIMEOUT_MS,
  SERVER_START_TIMEOUT_MS,
  VALIDATION_ORIGIN,
} from "../constants.mjs";
import {
  assertBridgeResponseV1,
  assertDeterministicCaptureV1,
  assertFixtureResourceSetV1,
  assertFontReadyV1,
  assertFrameV1,
  assertQuiescentDisposeV1,
  assertStaticSentinelsV1,
  TASK3_LIVE_MATRIX_V1,
} from "./task3-smoke-contract.mjs";

const ROOT = "/workspace/repo";
const WEB_ROOT = path.join(ROOT, "apps/web");
const REQUEST_ID = (value) => value.toString(16).padStart(32, "0");

async function createAndVerifyHomeV1() {
  if (process.getuid?.() !== 0 || process.getgid?.() !== 0)
    throw new Error("Task 3 live smoke must execute as root 0:0.");
  await mkdir("/tmp/home", { mode: 0o700 });
  await chmod("/tmp/home", 0o700);
  const info = await lstat("/tmp/home");
  if (
    !info.isDirectory() ||
    info.isSymbolicLink() ||
    info.uid !== 0 ||
    info.gid !== 0 ||
    (info.mode & 0o777) !== 0o700
  )
    throw new Error("/tmp/home identity is invalid.");
}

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

const readJson = async (relativePath) =>
  JSON.parse(
    await readFile(path.join(ROOT, ...relativePath.split("/")), "utf8"),
  );

function nextEnvironmentV1() {
  return {
    PATH: process.env.PATH,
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
}

function browserEnvironmentV1() {
  return {
    PATH: process.env.PATH,
    HOME: "/tmp/home",
    TMPDIR: "/tmp",
    TZ: "UTC",
    LANG: "C.UTF-8",
    LC_ALL: "C.UTF-8",
  };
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
      if (
        response.status === 200 &&
        (await response.text()) === '{"ready":true,"version":1}\n'
      )
        return;
    } catch {
      // Retry only inside the frozen readiness deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Next readiness timed out.");
}

async function resolveNextCliV1() {
  const packageRoot = await realpath(path.join(WEB_ROOT, "node_modules/next"));
  const metadata = await readJson("apps/web/node_modules/next/package.json");
  if (metadata.bin?.next !== "./dist/bin/next")
    throw new Error("Next CLI metadata is invalid.");
  const cli = await realpath(path.resolve(packageRoot, metadata.bin.next));
  if (
    !cli.startsWith(`${packageRoot}${path.sep}`) ||
    !(await stat(cli)).isFile()
  )
    throw new Error("Next CLI is unsafe.");
  return cli;
}

async function closeWithinV1(operation) {
  await timeout(
    Promise.resolve().then(operation),
    CLOSE_STEP_TIMEOUT_MS,
    "Cleanup step",
  );
}

async function bridgeExecute(page, request) {
  return page.evaluate(async (value) => {
    const bridge = globalThis.__APP_PROMO_IMAGE_VALIDATION_V1__;
    if (bridge?.version !== 1 || typeof bridge.execute !== "function")
      throw new Error("Browser Bridge V1 is unavailable.");
    return bridge.execute(value);
  }, request);
}

async function main() {
  if (process.platform !== "linux" || process.arch !== "x64")
    throw new Error("Task 3 live smoke requires linux/x64.");
  await createAndVerifyHomeV1();
  const catalog = await verifyTask3CatalogV1(ROOT);
  const registry = parseFixtureRegistryV1(
    await readJson("test/image-output-validation/fixtures/registry.json"),
  );
  const resourceManifest = parseResourceManifestV1(
    await readJson("test/image-output-validation/resources/manifest.json"),
  );
  const manifestJson = await readFile(
    path.join(ROOT, "test/image-output-validation/resources/manifest.json"),
    "utf8",
  );
  const bootstrap = parseEnvironmentBootstrapV1(
    await readFile(
      path.join(
        ROOT,
        "test/image-output-validation/environment-bootstrap.json",
      ),
    ),
  );

  const executablePath = await realpath(chromium.executablePath());
  if (!executablePath.startsWith(`/ms-playwright${path.sep}`))
    throw new Error("Chromium executable is outside /ms-playwright.");
  const executableSha = sha256HexV1(await readFile(executablePath));
  let server;
  let browser;
  let context;
  let page;
  const results = [];
  const repeats = {};
  let requestNumber = 1;
  let externalRequests = 0;
  let fontCheck = false;
  let fontFaceLoaded = false;
  let sentinels;
  let quiescentDisposals = 0;
  try {
    const nextCli = await resolveNextCliV1();
    server = spawn(
      process.execPath,
      [nextCli, "start", "--hostname", "127.0.0.1", "--port", "43175"],
      {
        cwd: WEB_ROOT,
        env: nextEnvironmentV1(),
        stdio: ["ignore", "pipe", "pipe"],
        shell: false,
      },
    );
    server.stdout.on("data", () => undefined);
    server.stderr.on("data", () => undefined);
    await waitForReadinessV1(server);
    browser = await timeout(
      chromium.launch({
        headless: true,
        chromiumSandbox: false,
        ignoreDefaultArgs: false,
        args: [],
        env: browserEnvironmentV1(),
        timeout: BROWSER_LAUNCH_TIMEOUT_MS,
      }),
      BROWSER_LAUNCH_TIMEOUT_MS,
      "Browser launch",
    );
    verifyTask3StageAV1({
      profileRegistry: catalog.profiles,
      environmentBootstrapSha256: bootstrap.sha256,
      observedEnvironment: {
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
        chromiumExecutableSha256: executableSha,
        chromiumVersion: browser.version(),
        nodeVersion: process.version,
        locale: "en-US",
        timezone: "UTC",
        deviceScaleFactor: 1,
        rasterContractId: RASTER_CONTRACT_ID,
        environmentBootstrapSha256: bootstrap.sha256,
      },
    });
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
      else {
        externalRequests += 1;
        await route.abort("blockedbyclient");
      }
    });
    page = await timeout(
      context.newPage(),
      PAGE_SETUP_TIMEOUT_MS,
      "Page setup",
    );
    const response = await page.goto(
      `${VALIDATION_ORIGIN}/dev/image-output-validation`,
      { waitUntil: "load", timeout: NAVIGATION_TIMEOUT_MS },
    );
    if (response?.status() !== 200)
      throw new Error("Validation route navigation failed.");

    for (const matrixEntry of TASK3_LIVE_MATRIX_V1) {
      const fixture = registry.fixtures.find(
        (entry) => entry.fixtureId === matrixEntry.fixtureId,
      );
      if (fixture === undefined) throw new Error("Fixture is unavailable.");
      assertFixtureResourceSetV1(fixture.resourceIds, fixture.resourceIds);
      const resources = [];
      for (const resourceId of fixture.resourceIds) {
        const entry = resourceManifest.resources.find(
          (candidate) => candidate.resourceId === resourceId,
        );
        if (entry === undefined) throw new Error("Resource is unavailable.");
        resources.push({
          resourceId,
          bytesBase64: (
            await readFile(
              path.join(
                ROOT,
                "test/image-output-validation/resources",
                ...entry.relativePath.split("/"),
              ),
            )
          ).toString("base64"),
        });
      }
      assertFixtureResourceSetV1(
        fixture.resourceIds,
        resources.map((entry) => entry.resourceId),
      );
      const initialized = assertBridgeResponseV1(
        await bridgeExecute(page, {
          version: 1,
          requestId: REQUEST_ID(requestNumber++),
          op: "initialize_fixture",
          fixtureId: fixture.fixtureId,
          templateJson: await readFile(
            path.join(ROOT, ...fixture.templatePath.split("/")),
            "utf8",
          ),
          runtimeJson: await readFile(
            path.join(ROOT, ...fixture.runtimePath.split("/")),
            "utf8",
          ),
          resourceManifestJson: manifestJson,
          resources,
        }),
        "initialize_fixture",
      );
      if (fixture.fixtureId === "text-font") {
        const fontResult = await page.evaluate(async () => {
          await globalThis.document.fonts.ready;
          const faces = [...globalThis.document.fonts].filter((face) =>
            face.family.includes("AppPromoPhase5ValidationV1"),
          );
          return {
            check: globalThis.document.fonts.check(
              'normal 400 16px "AppPromoPhase5ValidationV1"',
              "Phase5 AaZz 0123456789",
            ),
            loaded: faces.length === 1 && faces[0].status === "loaded",
          };
        });
        fontCheck = fontResult.check;
        fontFaceLoaded = fontResult.loaded;
        assertFontReadyV1({ check: fontCheck, loaded: fontFaceLoaded });
      }
      for (const timeMs of matrixEntry.timesMs) {
        const frame = assertFrameV1(
          await bridgeExecute(page, {
            version: 1,
            requestId: REQUEST_ID(requestNumber++),
            op: "render_frame",
            generation: initialized.generation,
            fixtureId: fixture.fixtureId,
            timeMs,
            comparison: { kind: "none" },
          }),
          fixture.fixtureId,
          timeMs,
        );
        results.push({
          fixtureId: fixture.fixtureId,
          timeMs,
          width: frame.width,
          height: frame.height,
          pngSha256: frame.pngSha256,
          rgbaSha256: frame.rgbaSha256,
        });
        if (fixture.fixtureId === "static-core" && timeMs === 0)
          sentinels = assertStaticSentinelsV1(frame.rgba, frame.width);
        if (
          (fixture.fixtureId === "static-core" ||
            fixture.fixtureId === "media-device") &&
          timeMs === 0
        ) {
          const repeated = assertFrameV1(
            await bridgeExecute(page, {
              version: 1,
              requestId: REQUEST_ID(requestNumber++),
              op: "render_frame",
              generation: initialized.generation,
              fixtureId: fixture.fixtureId,
              timeMs,
              comparison: { kind: "none" },
            }),
            fixture.fixtureId,
            timeMs,
          );
          assertDeterministicCaptureV1(frame, repeated);
          repeats[fixture.fixtureId] = {
            pngSha256: frame.pngSha256,
            rgbaSha256: frame.rgbaSha256,
          };
        }
      }
      assertQuiescentDisposeV1(
        await bridgeExecute(page, {
          version: 1,
          requestId: REQUEST_ID(requestNumber++),
          op: "dispose_fixture",
          generation: initialized.generation,
          fixtureId: fixture.fixtureId,
        }),
      );
      quiescentDisposals += 1;
    }
    if (
      results.length !== 8 ||
      externalRequests !== 0 ||
      sentinels === undefined
    )
      throw new Error("Task 3 live matrix proof is incomplete.");
    process.stdout.write(
      `${JSON.stringify({
        version: 1,
        profileId: catalog.profiles.activeProfileId,
        results,
        fontCheck,
        fontFaceLoaded,
        sentinels,
        repeats,
        quiescentDisposals,
        externalRequests,
      })}\n`,
    );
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

await main();
