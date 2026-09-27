import type {
  BrowserPreviewDecodedImageV1,
  BrowserPreviewDecodedVideoV1,
  BrowserPreviewLoadedFontV1,
  BrowserPreviewResourceEnvironmentV1,
  BrowserPreviewVideoSnapshotV1,
} from "./resource-contracts.js";

export interface BrowserPreviewDocumentResourceDependenciesV1 {
  document: Pick<Document, "createElement" | "fonts">;
  objectUrl: Pick<typeof URL, "createObjectURL" | "revokeObjectURL">;
  FontFaceConstructor: new (
    family: string,
    source: string | BufferSource,
  ) => FontFace;
}

function cancellationError(): Error {
  const error = new Error("Browser resource operation cancelled.");
  error.name = "AbortError";
  return error;
}

function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted === true) throw cancellationError();
}

function waitForEvent(
  target: EventTarget,
  successEvent: string,
  failureEvent: string,
  signal?: AbortSignal,
): Promise<void> {
  throwIfAborted(signal);
  return new Promise((resolve, reject) => {
    const cleanup = (): void => {
      target.removeEventListener(successEvent, onSuccess);
      target.removeEventListener(failureEvent, onFailure);
      signal?.removeEventListener("abort", onAbort);
    };
    const onSuccess = (): void => {
      cleanup();
      resolve();
    };
    const onFailure = (): void => {
      cleanup();
      reject(new Error("Browser resource operation failed."));
    };
    const onAbort = (): void => {
      cleanup();
      reject(cancellationError());
    };
    target.addEventListener(successEvent, onSuccess, { once: true });
    target.addEventListener(failureEvent, onFailure, { once: true });
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function safeRelease(operation: () => void): void {
  try {
    operation();
  } catch {
    // Cleanup must not reveal browser exceptions.
  }
}

function escapeCssFamily(family: string): string {
  return family.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

export function createDocumentBrowserResourceEnvironmentV1(
  dependencies: BrowserPreviewDocumentResourceDependenciesV1,
): BrowserPreviewResourceEnvironmentV1 {
  const ownedObjectUrls = new Set<string>();

  const requireOwnedObjectUrl = (url: string): void => {
    if (!ownedObjectUrls.has(url)) {
      throw new Error("The browser resource URL is not session-owned.");
    }
  };

  return {
    createObjectUrl(blob) {
      const url = dependencies.objectUrl.createObjectURL(blob);
      if (typeof url !== "string" || !url.startsWith("blob:")) {
        throw new Error("Browser object URL creation failed.");
      }
      ownedObjectUrls.add(url);
      return url;
    },

    revokeObjectUrl(url) {
      requireOwnedObjectUrl(url);
      ownedObjectUrls.delete(url);
      dependencies.objectUrl.revokeObjectURL(url);
    },

    async decodeImage(objectUrl, signal) {
      throwIfAborted(signal);
      requireOwnedObjectUrl(objectUrl);
      const image = dependencies.document.createElement("img");
      const readiness = waitForEvent(image, "load", "error", signal);
      image.decoding = "async";
      image.src = objectUrl;
      try {
        await readiness;
        if (typeof image.decode === "function") await image.decode();
        throwIfAborted(signal);
        const intrinsicWidth = image.naturalWidth;
        const intrinsicHeight = image.naturalHeight;
        const release = (): void => {
          safeRelease(() => {
            image.removeAttribute("src");
          });
        };
        return {
          drawable: image,
          intrinsicWidth,
          intrinsicHeight,
          originClean: true,
          release,
        } satisfies BrowserPreviewDecodedImageV1;
      } catch (error: unknown) {
        safeRelease(() => image.removeAttribute("src"));
        if (signal?.aborted === true) throw cancellationError();
        throw new Error("Browser image preparation failed.", { cause: error });
      }
    },

    async loadVideo(objectUrl, signal) {
      throwIfAborted(signal);
      requireOwnedObjectUrl(objectUrl);
      const video = dependencies.document.createElement("video");
      const readiness = waitForEvent(video, "loadedmetadata", "error", signal);
      video.preload = "metadata";
      video.playsInline = true;
      video.src = objectUrl;
      try {
        video.load();
        await readiness;
        throwIfAborted(signal);
        const release = (): void => {
          safeRelease(() => video.pause());
          safeRelease(() => video.removeAttribute("src"));
          safeRelease(() => video.load());
        };
        return {
          handle: video,
          width: video.videoWidth,
          height: video.videoHeight,
          durationMs: video.duration * 1000,
          originClean: true,
          release,
        } satisfies BrowserPreviewDecodedVideoV1;
      } catch (error: unknown) {
        safeRelease(() => video.pause());
        safeRelease(() => video.removeAttribute("src"));
        safeRelease(() => video.load());
        if (signal?.aborted === true) throw cancellationError();
        throw new Error("Browser video preparation failed.", { cause: error });
      }
    },

    async snapshotVideo(video, resolvedPlaybackMs, muted, signal) {
      throwIfAborted(signal);
      const element = video.handle;
      try {
        element.muted = muted;
        const requestedSeconds = resolvedPlaybackMs / 1000;
        if (element.currentTime !== requestedSeconds) {
          const readiness = waitForEvent(element, "seeked", "error", signal);
          element.currentTime = requestedSeconds;
          await readiness;
        }
        throwIfAborted(signal);
        const actualPlaybackMs = element.currentTime * 1000;
        if (actualPlaybackMs !== resolvedPlaybackMs) {
          throw new Error("The browser did not resolve the exact source time.");
        }
        const canvas = dependencies.document.createElement("canvas");
        canvas.width = video.width;
        canvas.height = video.height;
        const context = canvas.getContext("2d");
        if (context === null) {
          throw new Error("Canvas 2D is unavailable.");
        }
        context.drawImage(element, 0, 0, video.width, video.height);
        const release = (): void => {
          safeRelease(() => {
            canvas.width = 0;
            canvas.height = 0;
          });
        };
        return {
          drawable: canvas,
          intrinsicWidth: video.width,
          intrinsicHeight: video.height,
          originClean: true,
          resolvedPlaybackMs: actualPlaybackMs,
          release,
        } satisfies BrowserPreviewVideoSnapshotV1;
      } catch (error: unknown) {
        if (signal?.aborted === true) throw cancellationError();
        throw new Error("Browser video snapshot failed.", { cause: error });
      }
    },

    async loadFont(blob, cssFamily, signal) {
      throwIfAborted(signal);
      let fontFace: FontFace | undefined;
      try {
        const bytes = await blob.arrayBuffer();
        throwIfAborted(signal);
        fontFace = new dependencies.FontFaceConstructor(cssFamily, bytes);
        const loaded = await fontFace.load();
        throwIfAborted(signal);
        dependencies.document.fonts.add(loaded);
        const query = `16px "${escapeCssFamily(cssFamily)}"`;
        if (!dependencies.document.fonts.check(query)) {
          dependencies.document.fonts.delete(loaded);
          throw new Error("The requested font family is not ready.");
        }
        const release = (): void => {
          safeRelease(() => {
            dependencies.document.fonts.delete(loaded);
          });
        };
        return {
          cssFamily,
          ready: true,
          release,
        } satisfies BrowserPreviewLoadedFontV1;
      } catch (error: unknown) {
        if (fontFace !== undefined) {
          const failedFace = fontFace;
          safeRelease(() => dependencies.document.fonts.delete(failedFace));
        }
        if (signal?.aborted === true) throw cancellationError();
        throw new Error("Browser font preparation failed.", { cause: error });
      }
    },
  };
}
