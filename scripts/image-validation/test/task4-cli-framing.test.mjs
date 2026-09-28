import { describe, expect, it } from "vitest";

import { runImageValidationCliV1 } from "../cli-framing.mjs";
import {
  canonicalJsonBytesV1,
  ImageValidationFailureV1,
} from "../contracts.mjs";

const line = (value) =>
  Buffer.from(`${canonicalJsonBytesV1(value).toString("utf8")}\n`);

async function invoke(argv, execute) {
  const stdout = [];
  const stderr = [];
  const exitCode = await runImageValidationCliV1({
    argv,
    execute,
    writeStdout: (bytes) => stdout.push(Buffer.from(bytes)),
    writeStderr: (bytes) => stderr.push(Buffer.from(bytes)),
  });
  return {
    exitCode,
    stdout: Buffer.concat(stdout),
    stderr: Buffer.concat(stderr),
  };
}

function failure(code = "filesystem_write_failure", stage = "host_writeback") {
  return new ImageValidationFailureV1(code, stage, "failed safely");
}

function expectCleanLines(bytes) {
  const text = bytes.toString("utf8");
  expect(text).not.toContain("\r");
  expect(text).not.toContain("\u001b");
  expect(text).not.toMatch(/[ \t]+\n/u);
  expect(text).not.toContain("\n\n");
  if (bytes.length > 0) expect(text.endsWith("\n")).toBe(true);
}

describe("Task 4 raw CLI framing", () => {
  it.each([
    ["validate", { command: "validate", outcome: "match", schemaVersion: 1 }],
    ["update", { command: "update", outcome: "written", schemaVersion: 1 }],
    ["inspect", { command: "inspect", outcome: "match", schemaVersion: 1 }],
  ])("frames %s success on stdout only", async (command, summary) => {
    const result = await invoke([command], async (_command, { writeOutput }) =>
      writeOutput(line(summary)),
    );
    expect(result).toEqual({
      exitCode: 0,
      stdout: line(summary),
      stderr: Buffer.alloc(0),
    });
    expectCleanLines(result.stdout);
  });

  it.each(["validate", "update"])(
    "frames %s failure on stderr only",
    async (command) => {
      const primary = failure();
      const result = await invoke([command], async () => {
        throw primary;
      });
      expect(result.exitCode).toBe(1);
      expect(result.stdout).toEqual(Buffer.alloc(0));
      expect(result.stderr).toEqual(
        line({
          code: primary.code,
          stage: primary.stage,
          message: primary.message,
        }),
      );
      expectCleanLines(result.stderr);
    },
  );

  it("keeps trusted inspect mismatch stdout before the primary stderr line", async () => {
    const summary = {
      command: "inspect",
      outcome: "pixel_mismatch",
      schemaVersion: 1,
    };
    const primary = failure("pixel_golden_mismatch", "pixel_compare");
    const result = await invoke(
      ["inspect"],
      async (_command, { writeOutput }) => {
        writeOutput(line(summary));
        throw primary;
      },
    );
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual(line(summary));
    expect(result.stderr).toEqual(
      line({
        code: primary.code,
        stage: primary.stage,
        message: primary.message,
      }),
    );
    expectCleanLines(result.stdout);
    expectCleanLines(result.stderr);
  });

  it("orders mismatch primary before writeback and cleanup secondaries", async () => {
    const primary = failure("pixel_golden_mismatch", "pixel_compare");
    Object.defineProperty(primary, "secondaryFailures", {
      value: Object.freeze([
        Object.freeze({
          code: "filesystem_write_failure",
          stage: "host_writeback",
          message: "artifact writeback failed safely",
        }),
        Object.freeze({
          code: "cleanup_failure",
          stage: "container_cleanup",
          message: "cleanup failed safely",
        }),
      ]),
    });
    const result = await invoke(["inspect"], async () => {
      throw primary;
    });
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toEqual(Buffer.alloc(0));
    expect(result.stderr).toEqual(
      Buffer.concat([
        line({
          code: primary.code,
          stage: primary.stage,
          message: primary.message,
        }),
        ...primary.secondaryFailures.map(line),
      ]),
    );
    expectCleanLines(result.stderr);
  });
});
