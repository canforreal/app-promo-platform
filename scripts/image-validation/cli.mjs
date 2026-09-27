import { ImageValidationFailureV1 } from "./contracts.mjs";
import { runImageValidationFoundationV1 } from "./host.mjs";

const command = process.argv[2];
const rawExtra = process.argv.slice(3);
const extra = rawExtra[0] === "--" ? rawExtra.slice(1) : rawExtra;
try {
  if (
    command === "profile-probe" &&
    (extra.length !== 1 || extra[0] !== "--json")
  ) {
    throw new Error("profile-probe requires exactly --json.");
  }
  if (command === "prepare" && extra.length !== 0)
    throw new Error("prepare accepts no arguments.");
  await runImageValidationFoundationV1(command);
} catch (error) {
  const failure =
    error instanceof ImageValidationFailureV1
      ? { code: error.code, stage: error.stage, message: error.message }
      : {
          code: "unsupported_environment",
          stage: "oci_launcher",
          message: "Image validation foundation failed safely.",
        };
  process.stderr.write(`${JSON.stringify(failure)}\n`);
  if (Array.isArray(error?.secondaryFailures)) {
    for (const secondary of error.secondaryFailures)
      process.stderr.write(`${JSON.stringify(secondary)}\n`);
  }
  process.exitCode = 1;
}
