import { describe, expect, it } from "vitest";

import { createDocumentBrowserResourceEnvironmentV1 } from "../src/index.js";

class FakeImage extends EventTarget {
  decoding = "auto";
  naturalWidth = 640;
  naturalHeight = 480;
  removed = false;
  #src = "";

  get src(): string {
    return this.#src;
  }

  set src(value: string) {
    this.#src = value;
    queueMicrotask(() => this.dispatchEvent(new Event("load")));
  }

  async decode(): Promise<void> {}

  removeAttribute(name: string): void {
    if (name === "src") {
      this.removed = true;
      this.#src = "";
    }
  }
}

class FakeVideo extends EventTarget {
  preload = "";
  playsInline = false;
  muted = false;
  videoWidth = 1280;
  videoHeight = 720;
  duration = 2;
  removed = false;
  pauseCalls = 0;
  loadCalls = 0;
  #src = "";
  #currentTime = 0;

  get src(): string {
    return this.#src;
  }

  set src(value: string) {
    this.#src = value;
  }

  get currentTime(): number {
    return this.#currentTime;
  }

  set currentTime(value: number) {
    this.#currentTime = value;
    queueMicrotask(() => this.dispatchEvent(new Event("seeked")));
  }

  load(): void {
    this.loadCalls += 1;
    if (!this.removed) {
      queueMicrotask(() => this.dispatchEvent(new Event("loadedmetadata")));
    }
  }

  pause(): void {
    this.pauseCalls += 1;
  }

  removeAttribute(name: string): void {
    if (name === "src") {
      this.removed = true;
      this.#src = "";
    }
  }
}

class FakeFontFace {
  constructor(
    readonly family: string,
    readonly source: string | BufferSource,
  ) {}

  async load(): Promise<FakeFontFace> {
    return this;
  }
}

function createDependencies() {
  const image = new FakeImage();
  const video = new FakeVideo();
  const canvas = {
    width: 0,
    height: 0,
    getContext() {
      return {
        drawImage(...args: unknown[]) {
          drawCalls.push(args);
        },
      };
    },
  };
  const drawCalls: unknown[][] = [];
  const fontFaces = new Set<unknown>();
  const revoked: string[] = [];
  const documentLike = {
    createElement(tagName: string) {
      if (tagName === "img") return image;
      if (tagName === "video") return video;
      return canvas;
    },
    fonts: {
      add(face: unknown) {
        fontFaces.add(face);
      },
      delete(face: unknown) {
        return fontFaces.delete(face);
      },
      check() {
        return true;
      },
    },
  };
  return {
    image,
    video,
    canvas,
    drawCalls,
    fontFaces,
    revoked,
    dependencies: {
      document: documentLike as unknown as Pick<
        Document,
        "createElement" | "fonts"
      >,
      objectUrl: {
        createObjectURL: () => "blob:internal",
        revokeObjectURL: (url: string) => revoked.push(url),
      },
      FontFaceConstructor: FakeFontFace as unknown as new (
        family: string,
        source: string | BufferSource,
      ) => FontFace,
    },
  };
}

describe("document browser resource environment", () => {
  it("decodes an image and releases its private element source", async () => {
    const fixture = createDependencies();
    const environment = createDocumentBrowserResourceEnvironmentV1(
      fixture.dependencies,
    );
    const objectUrl = environment.createObjectUrl(new Blob());
    const decoded = await environment.decodeImage(objectUrl);
    expect(decoded).toMatchObject({
      intrinsicWidth: 640,
      intrinsicHeight: 480,
      originClean: true,
    });
    decoded.release();
    expect(fixture.image.removed).toBe(true);
  });

  it("loads video metadata, seeks exact source time and snapshots to Canvas", async () => {
    const fixture = createDependencies();
    const environment = createDocumentBrowserResourceEnvironmentV1(
      fixture.dependencies,
    );
    const objectUrl = environment.createObjectUrl(new Blob());
    const loaded = await environment.loadVideo(objectUrl);
    expect(loaded).toMatchObject({
      width: 1280,
      height: 720,
      durationMs: 2000,
      originClean: true,
    });
    const snapshot = await environment.snapshotVideo(loaded, 250.5, true);
    expect(snapshot).toMatchObject({
      intrinsicWidth: 1280,
      intrinsicHeight: 720,
      resolvedPlaybackMs: 250.5,
    });
    expect(fixture.video.muted).toBe(true);
    expect(fixture.drawCalls).toHaveLength(1);
    snapshot.release();
    expect(fixture.canvas).toMatchObject({ width: 0, height: 0 });
    loaded.release();
    expect(fixture.video.pauseCalls).toBe(1);
  });

  it("registers only the requested font family and removes it on release", async () => {
    const fixture = createDependencies();
    const environment = createDocumentBrowserResourceEnvironmentV1(
      fixture.dependencies,
    );
    const loaded = await environment.loadFont(
      new Blob(["font"], { type: "font/woff2" }),
      "Exact Family",
    );
    expect(loaded).toMatchObject({ cssFamily: "Exact Family", ready: true });
    expect(fixture.fontFaces.size).toBe(1);
    loaded.release();
    expect(fixture.fontFaces.size).toBe(0);
  });

  it("delegates object URL ownership without exposing it in results", () => {
    const fixture = createDependencies();
    const environment = createDocumentBrowserResourceEnvironmentV1(
      fixture.dependencies,
    );
    const url = environment.createObjectUrl(new Blob());
    expect(url).toBe("blob:internal");
    environment.revokeObjectUrl(url);
    expect(fixture.revoked).toEqual(["blob:internal"]);
  });

  it("refuses caller-supplied URLs that were not created by the environment", async () => {
    const fixture = createDependencies();
    const environment = createDocumentBrowserResourceEnvironmentV1(
      fixture.dependencies,
    );
    await expect(
      environment.decodeImage("https://private.example/media"),
    ).rejects.toThrow("not session-owned");
  });

  it("rejects a pre-aborted operation with a sanitized AbortError", async () => {
    const fixture = createDependencies();
    const environment = createDocumentBrowserResourceEnvironmentV1(
      fixture.dependencies,
    );
    const controller = new AbortController();
    controller.abort();
    await expect(
      environment.decodeImage("blob:secret", controller.signal),
    ).rejects.toMatchObject({
      name: "AbortError",
      message: "Browser resource operation cancelled.",
    });
  });
});
