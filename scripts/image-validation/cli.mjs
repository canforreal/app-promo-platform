import { runImageValidationCliV1 } from "./cli-framing.mjs";
import { runImageValidationFoundationV1 } from "./host.mjs";

process.exitCode = await runImageValidationCliV1({
  argv: process.argv.slice(2),
  execute: runImageValidationFoundationV1,
  writeStdout: (bytes) => process.stdout.write(bytes),
  writeStderr: (bytes) => process.stderr.write(bytes),
});
