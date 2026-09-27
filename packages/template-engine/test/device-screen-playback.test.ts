import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import {
  compileTemplateV1,
  resolveSceneGraphAtTime,
  resolvedSceneGraphV1Schema,
  type CompiledTemplateV1,
  type ResolvedDeviceNodeV1,
} from "../src/index.js";
import {
  complexEngineTemplateInput,
  engineRuntimeContext,
} from "./engine-integration-fixtures.js";

interface VideoDeviceOptions {
  readonly activeRange?: { readonly startMs: number; readonly endMs: number };
  readonly grouped?: boolean;
}

function videoDeviceTemplate(options: VideoDeviceOptions = {}): TemplateV1 {
  const input = complexEngineTemplateInput();
  const scene = (input.scenes as Record<string, unknown>[])[0];
  if (scene === undefined) throw new Error("Missing fixture scene");
  const layers = scene.layers as Record<string, unknown>[];
  const imageDevice = layers.find((layer) => layer.id === "device-main");
  if (imageDevice === undefined)
    throw new Error("Missing image device fixture");
  layers.push({
    ...structuredClone(imageDevice),
    id: "device-video",
    zIndex: 8,
    screenSource: { kind: "asset", dependencyId: "video-asset" },
    ...(options.activeRange === undefined
      ? {}
      : { activeRange: { ...options.activeRange } }),
  });
  if (options.grouped === true) {
    const group = layers.find((layer) => layer.id === "group-main");
    if (group === undefined) throw new Error("Missing group fixture");
    (group.childLayerIds as string[]).push("device-video");
  }
  return parseTemplateV1(input);
}

function compile(template: TemplateV1): CompiledTemplateV1 {
  const result = compileTemplateV1({
    template,
    runtimeContext: engineRuntimeContext(),
  });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Compile failed");
  return result.value;
}

function deviceAt(
  compiled: CompiledTemplateV1,
  timeMs: number,
): ResolvedDeviceNodeV1 | undefined {
  const result = resolveSceneGraphAtTime({ compiled, timeMs });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Resolve failed");
  return result.value.activeScenes[0]?.layers.find(
    (node): node is ResolvedDeviceNodeV1 =>
      node.type === "device" && node.layerId === "device-video",
  );
}

describe("Scene Graph V1.1 device screen playback integration", () => {
  it.each([
    [0, 0],
    [250.5, 250.5],
    [1_000, 1_000],
  ])(
    "uses scene-local time without activeRange at %s ms",
    (timeMs, expectedPlaybackMs) => {
      expect(deviceAt(compile(videoDeviceTemplate()), timeMs)).toMatchObject({
        screenSource: { mediaType: "video" },
        screenPlayback: {
          requestedPlaybackMs: expectedPlaybackMs,
          loop: false,
          muted: true,
        },
      });
    },
  );

  it("subtracts activeRange start and preserves fractional playback", () => {
    const compiled = compile(
      videoDeviceTemplate({ activeRange: { startMs: 500, endMs: 1_000 } }),
    );
    expect(deviceAt(compiled, 499.5)).toBeUndefined();
    expect(deviceAt(compiled, 500)?.screenPlayback).toEqual({
      requestedPlaybackMs: 0,
      loop: false,
      muted: true,
    });
    expect(deviceAt(compiled, 750.5)?.screenPlayback).toEqual({
      requestedPlaybackMs: 250.5,
      loop: false,
      muted: true,
    });
  });

  it("keeps playback independent from group transforms", () => {
    const compiled = compile(videoDeviceTemplate({ grouped: true }));
    expect(deviceAt(compiled, 375.25)?.screenPlayback).toEqual({
      requestedPlaybackMs: 375.25,
      loop: false,
      muted: true,
    });
  });

  it("does not percentage-scale playback for a duration variant", () => {
    const template = videoDeviceTemplate();
    const result = compileTemplateV1({
      template,
      runtimeContext: engineRuntimeContext({ durationVariantId: "long" }),
    });
    if (!result.ok) throw new Error("Compile failed");
    expect(deviceAt(result.value, 1_250.5)?.screenPlayback).toEqual({
      requestedPlaybackMs: 1_250.5,
      loop: false,
      muted: true,
    });
    expect(deviceAt(result.value, 1_500)?.screenPlayback).toEqual({
      requestedPlaybackMs: 1_500,
      loop: false,
      muted: true,
    });
  });

  it("is deterministic and does not mutate template media or activeRange", () => {
    const template = videoDeviceTemplate({
      activeRange: { startMs: 100, endMs: 1_000 },
      grouped: true,
    });
    const videoDevice = template.scenes[0]?.layers.find(
      (layer) => layer.id === "device-video",
    );
    if (videoDevice?.type !== "device") throw new Error("Missing video device");
    videoDevice.screenSource = { kind: "input", inputId: "demo-video" };
    const runtimeContext = engineRuntimeContext({
      inputValues: {
        "demo-video": {
          type: "video",
          media: { mediaId: "device-video-upload", mediaType: "video" },
        },
      },
    });
    const before = structuredClone(template);
    const runtimeBefore = structuredClone(runtimeContext);
    const result = compileTemplateV1({ template, runtimeContext });
    if (!result.ok) throw new Error("Compile failed");
    const compiled = result.value;
    const first = deviceAt(compiled, 600.5);
    const second = deviceAt(compiled, 600.5);
    expect(second).toEqual(first);
    expect(first?.screenSource).toEqual({
      source: "runtimeMedia",
      media: { mediaId: "device-video-upload", mediaType: "video" },
    });
    expect(template).toEqual(before);
    expect(runtimeContext).toEqual(runtimeBefore);
  });

  it("round-trips a graph with image/video devices, ordinary video, text, and audio", () => {
    const result = resolveSceneGraphAtTime({
      compiled: compile(videoDeviceTemplate()),
      timeMs: 500,
    });
    if (!result.ok) throw new Error("Resolve failed");
    const roundTrip = resolvedSceneGraphV1Schema.parse(
      JSON.parse(JSON.stringify(result.value)),
    );
    expect(roundTrip).toEqual(result.value);
    expect(
      roundTrip.activeScenes[0]?.layers.filter(
        (node) => node.type === "device",
      ),
    ).toHaveLength(2);
    expect(roundTrip.audio).toHaveLength(1);
  });
});
