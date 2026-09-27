import { describe, expect, it } from "vitest";

import { parseTemplateV1, validateTemplateV1 } from "../src/index.ts";
import { validTemplateV1Input } from "./template-v1-fixture.ts";

type JsonRecord = Record<string, unknown>;
interface FixtureScene extends JsonRecord {
  layers: JsonRecord[];
}

function scenes(template: JsonRecord): FixtureScene[] {
  return template.scenes as FixtureScene[];
}

function layer(
  template: JsonRecord,
  sceneIndex: number,
  id: string,
): JsonRecord {
  const value = scenes(template)[sceneIndex]?.layers.find(
    (candidate) => candidate.id === id,
  );
  if (value === undefined) {
    throw new Error(`Missing fixture layer ${id}`);
  }
  return value;
}

function expectInvalid(template: unknown, code?: string): void {
  const result = validateTemplateV1(template);
  expect(result.valid).toBe(false);
  if (!result.valid) {
    expect("template" in result).toBe(false);
    expect(result.errors.every((issue) => issue.severity === "error")).toBe(
      true,
    );
    if (code !== undefined) {
      expect(result.errors.map((issue) => issue.code)).toContain(code);
    }
  }
  expect(() => parseTemplateV1(template)).toThrow();
}

function animation(template: JsonRecord): JsonRecord[] {
  return layer(template, 0, "headline").animations as JsonRecord[];
}

describe("hostile and non-executable template boundaries", () => {
  it.each([
    ["https://example.test/a.png", "resourceId"],
    ["data:image/png;base64,AAAA", "resourceId"],
    ["file:///etc/passwd", "resourceId"],
    ["C:\\Windows\\secret", "resourceId"],
    ["../secret", "resourceId"],
    ["../../secret", "dependencyId"],
    ["/etc/passwd", "dependencyId"],
    ["javascript:alert(1)", "dependencyId"],
  ])("rejects URL/path reference %s", (attempt, field) => {
    const template = validTemplateV1Input();
    const dependency = (template.dependencies as JsonRecord[])[0]!;
    dependency[field] = attempt;
    expectInvalid(template);
  });

  it.each([
    { kind: "url", url: "https://example.test/image.png" },
    { kind: "url", url: "data:image/png;base64,AAAA" },
    { kind: "path", path: "C:\\Windows\\secret" },
    { kind: "path", path: "../../secret" },
    { kind: "script", value: "eval('x')" },
  ])("rejects direct media source shape %#", (source) => {
    const template = validTemplateV1Input();
    layer(template, 1, "hero").source = source;
    expectInvalid(template);
  });

  it("rejects executable/custom runtime fields without executing content", () => {
    let executed = false;
    for (const mutation of [
      (template: JsonRecord) => {
        template.execute = () => {
          executed = true;
        };
      },
      (template: JsonRecord) => {
        layer(template, 0, "glow").shader = "custom-shader";
      },
      (template: JsonRecord) => {
        layer(template, 0, "headline").expression = "${appName}";
      },
      (template: JsonRecord) => {
        (template.dependencies as JsonRecord[]).push({
          dependencyId: "component",
          type: "component",
          resourceId: "component-resource",
          version: "1.0.0",
        });
      },
    ]) {
      const template = validTemplateV1Input();
      mutation(template);
      expectInvalid(template);
    }
    expect(executed).toBe(false);
  });

  it("keeps code-like ordinary text inert instead of banning punctuation", () => {
    for (const value of ["{{appName}}", "${appName}", "eval(value)"]) {
      const template = validTemplateV1Input();
      layer(template, 0, "headline").content = { kind: "static", value };
      expect(validateTemplateV1(template).valid).toBe(true);
    }
    const html = validTemplateV1Input();
    layer(html, 0, "headline").content = {
      kind: "static",
      value: "<script>alert(1)</script>",
    };
    expectInvalid(html);
  });
});

describe("strict unknown-field sweep", () => {
  it.each([
    ["root", (value: JsonRecord) => (value.unknown = true)],
    [
      "metadata",
      (value: JsonRecord) => ((value.metadata as JsonRecord).unknown = true),
    ],
    [
      "dependency",
      (value: JsonRecord) =>
        ((value.dependencies as JsonRecord[])[0]!.unknown = true),
    ],
    [
      "input",
      (value: JsonRecord) =>
        ((value.inputs as JsonRecord[])[0]!.unknown = true),
    ],
    [
      "constraints",
      (value: JsonRecord) => {
        (value.inputs as JsonRecord[])[0]!.constraints = {
          maxLength: 20,
          unknown: true,
        };
      },
    ],
    [
      "layer",
      (value: JsonRecord) => (layer(value, 0, "headline").unknown = true),
    ],
    [
      "transform",
      (value: JsonRecord) => {
        (layer(value, 0, "headline").transform as JsonRecord).unknown = true;
      },
    ],
    [
      "keyframe",
      (value: JsonRecord) => {
        (
          (animation(value)[0]!.keyframes as JsonRecord[])[0] as JsonRecord
        ).unknown = true;
      },
    ],
    [
      "transition",
      (value: JsonRecord) =>
        ((value.transitions as JsonRecord[])[0]!.unknown = true),
    ],
    [
      "aspect override",
      (value: JsonRecord) => {
        const variant = (value.aspectVariants as JsonRecord[])[0]!;
        const overrides = variant.layerOverrides as Record<string, JsonRecord>;
        overrides.headline!.unknown = true;
      },
    ],
    [
      "duration variant",
      (value: JsonRecord) =>
        ((value.durationVariants as JsonRecord[])[0]!.unknown = true),
    ],
    [
      "audio track",
      (value: JsonRecord) =>
        ((value.audioTracks as JsonRecord[])[0]!.unknown = true),
    ],
    [
      "effect object",
      (value: JsonRecord) => {
        (layer(value, 0, "glow").effect as JsonRecord).shader = "forbidden";
      },
    ],
  ])("rejects unknown field at %s depth", (_, mutate) => {
    const template = validTemplateV1Input();
    mutate(template);
    expectInvalid(template);
  });
});

describe("identity, dependency, input and theme compatibility", () => {
  it.each([
    ["scene", (value: JsonRecord) => (scenes(value)[1]!.id = "intro")],
    ["layer", (value: JsonRecord) => (layer(value, 1, "hero").id = "headline")],
    [
      "input",
      (value: JsonRecord) =>
        ((value.inputs as JsonRecord[])[1]!.id = "app-name"),
    ],
    [
      "dependency",
      (value: JsonRecord) =>
        ((value.dependencies as JsonRecord[])[1]!.dependencyId = "font-main"),
    ],
    [
      "audio",
      (value: JsonRecord) =>
        (value.audioTracks = [
          ...(value.audioTracks as JsonRecord[]),
          structuredClone((value.audioTracks as JsonRecord[])[0]),
        ]),
    ],
  ])("rejects duplicate %s identity", (_, mutate) => {
    const template = validTemplateV1Input();
    mutate(template);
    expectInvalid(template);
  });

  it.each([
    ["text", "content", "brand-color"],
    ["hero", "source", "demo-video"],
    ["demo", "source", "hero-image"],
    ["phone", "screenSource", "music-input"],
  ])("rejects incompatible input for %s.%s", (id, field, inputId) => {
    const template = validTemplateV1Input();
    const sceneIndex = id === "text" ? 0 : 1;
    const actualId = id === "text" ? "headline" : id;
    layer(template, sceneIndex, actualId)[field] = { kind: "input", inputId };
    expectInvalid(template, "incompatible_input_type");
  });

  it("rejects wrong font/device/asset dependency types", () => {
    const cases: Array<(value: JsonRecord) => void> = [
      (value) =>
        (layer(value, 0, "headline").fontDependencyId = "device-frame"),
      (value) => (layer(value, 1, "phone").deviceDependencyId = "font-main"),
      (value) =>
        (layer(value, 1, "hero").source = {
          kind: "asset",
          dependencyId: "video-asset",
        }),
      (value) => {
        const font = (value.inputs as JsonRecord[]).find(
          (input) => input.id === "brand-font",
        )!;
        font.defaultValue = "device-frame";
      },
    ];
    for (const mutate of cases) {
      const template = validTemplateV1Input();
      mutate(template);
      expectInvalid(template);
    }
  });

  it("rejects missing core, invalid, excessive and unknown theme tokens", () => {
    const missing = validTemplateV1Input();
    delete (missing.themeTokens as JsonRecord).text;
    expectInvalid(missing, "missing_core_theme_token");

    const invalid = validTemplateV1Input();
    (invalid.themeTokens as JsonRecord).primary = "red";
    expectInvalid(invalid, "invalid_color");

    const excessive = validTemplateV1Input();
    Object.assign(
      excessive.themeTokens as JsonRecord,
      Object.fromEntries(
        Array.from({ length: 33 }, (_, index) => [
          `custom-${index}`,
          "#123456",
        ]),
      ),
    );
    expectInvalid(excessive, "invalid_theme_token");

    const unknown = validTemplateV1Input();
    layer(unknown, 0, "headline").color = { kind: "theme", token: "missing" };
    expectInvalid(unknown, "missing_theme_token");
  });
});

describe("layer and animation rejection matrix", () => {
  it.each(["id", "type", "transform"])("requires layer %s", (field) => {
    const template = validTemplateV1Input();
    delete layer(template, 0, "headline")[field];
    expectInvalid(template);
  });

  it.each([
    ["opacity", 1.1],
    ["transform", { x: 0, y: 0, width: -1, height: 1 }],
    ["fontWeight", 450],
    ["mask", "svg"],
  ])("rejects invalid layer field %s", (field, value) => {
    const template = validTemplateV1Input();
    const target =
      field === "mask"
        ? layer(template, 1, "hero")
        : layer(template, 0, "headline");
    target[field] = value;
    expectInvalid(template);
  });

  it("rejects invalid overflow, shape, card and effect extensions", () => {
    const cases: Array<(value: JsonRecord) => void> = [
      (value) => delete layer(value, 0, "headline").minFontSize,
      (value) => {
        layer(value, 0, "backdrop").shape = "ellipse";
        layer(value, 0, "backdrop").cornerRadius = 20;
      },
      (value) => (layer(value, 0, "card").children = ["headline"]),
      (value) =>
        (layer(value, 0, "glow").effect = { type: "shader", source: "custom" }),
    ];
    for (const mutate of cases) {
      const template = validTemplateV1Input();
      mutate(template);
      expectInvalid(template);
    }
  });

  it.each([
    [
      "unsupported property",
      (tracks: JsonRecord[]) => (tracks[0]!.property = "width"),
    ],
    [
      "unsorted time",
      (tracks: JsonRecord[]) =>
        ((tracks[0]!.keyframes as JsonRecord[])[1]!.timeMs = 0),
    ],
    [
      "negative time",
      (tracks: JsonRecord[]) =>
        ((tracks[0]!.keyframes as JsonRecord[])[0]!.timeMs = -1),
    ],
    [
      "outside scene",
      (tracks: JsonRecord[]) =>
        ((tracks[0]!.keyframes as JsonRecord[])[1]!.timeMs = 3000),
    ],
    [
      "unsupported easing",
      (tracks: JsonRecord[]) =>
        ((tracks[0]!.keyframes as JsonRecord[])[0]!.easing = "spring"),
    ],
  ])("rejects animation %s", (_, mutate) => {
    const template = validTemplateV1Input();
    mutate(animation(template));
    expectInvalid(template);
  });

  it.each(["x", "opacity", "blur"])(
    "rejects duplicate %s tracks",
    (property) => {
      const template = validTemplateV1Input();
      const tracks = animation(template);
      tracks.push({
        property,
        keyframes: [
          {
            timeMs: 100,
            value: property === "opacity" ? 0.5 : 1,
            easing: "linear",
          },
        ],
      });
      if (property !== "x") {
        tracks.push(structuredClone(tracks.at(-1)!));
      }
      expectInvalid(template);
    },
  );

  it.each([-1, 501, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects blur value %s",
    (value) => {
      const template = validTemplateV1Input();
      animation(template).push({
        property: "blur",
        keyframes: [{ timeMs: 100, value, easing: "linear" }],
      });
      expectInvalid(template);
    },
  );

  it.each([-0.1, 1.1])("rejects opacity value %s", (value) => {
    const template = validTemplateV1Input();
    animation(template).push({
      property: "opacity",
      keyframes: [{ timeMs: 100, value, easing: "linear" }],
    });
    expectInvalid(template);
  });
});

describe("group graph depth and cycle safety", () => {
  function group(id: string, childLayerIds: string[]): JsonRecord {
    return {
      id,
      type: "group",
      transform: { x: 0, y: 0, width: 1, height: 1 },
      childLayerIds,
    };
  }

  function deepGroupTemplate(): JsonRecord {
    const template = validTemplateV1Input();
    template.transitions = [];
    template.aspectVariants = [];
    template.durationVariants = [];
    template.audioTracks = [];
    scenes(template)[1]!.layers = [];
    const layers = [layer(validTemplateV1Input(), 0, "backdrop")];
    layers[0]!.id = "leaf";
    for (let index = 99; index >= 0; index -= 1) {
      layers.push(
        group(`group-${index}`, [index === 99 ? "leaf" : `group-${index + 1}`]),
      );
    }
    scenes(template)[0]!.layers = layers;
    return template;
  }

  it("accepts a bounded deep acyclic chain without recursion failure", () => {
    expect(validateTemplateV1(deepGroupTemplate()).valid).toBe(true);
  });

  it("rejects deterministic two-node and deep cycles", () => {
    const twoNode = deepGroupTemplate();
    scenes(twoNode)[0]!.layers = [group("a", ["b"]), group("b", ["a"])];
    expectInvalid(twoNode, "group_cycle");

    const deep = deepGroupTemplate();
    const last = layer(deep, 0, "group-99");
    last.childLayerIds = ["group-0"];
    expectInvalid(deep, "group_cycle");
  });
});

describe("deterministic aggregation and suspicious runtime objects", () => {
  it("returns stable codes and paths for multiple independent errors", () => {
    const template = validTemplateV1Input();
    layer(template, 1, "hero").source = {
      kind: "input",
      inputId: "missing-image",
    };
    layer(template, 0, "headline").color = {
      kind: "theme",
      token: "missing-token",
    };
    layer(template, 0, "intro-group").childLayerIds = ["missing-child"];

    const first = validateTemplateV1(template);
    const second = validateTemplateV1(template);
    expect(first.valid).toBe(false);
    expect(second.valid).toBe(false);
    if (!first.valid && !second.valid) {
      const stable = (issues: typeof first.errors) =>
        issues.map(({ code, path, severity }) => ({ code, path, severity }));
      expect(stable(second.errors)).toEqual(stable(first.errors));
      expect(first.errors.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("rejects classes, Date, Map, Set and functions as schema structures", () => {
    class TemplateClass {
      schemaVersion = "1.0";
    }
    for (const value of [
      new TemplateClass(),
      new Date(),
      new Map(),
      new Set(),
      () => undefined,
    ]) {
      expectInvalid(value);
    }
  });
});
