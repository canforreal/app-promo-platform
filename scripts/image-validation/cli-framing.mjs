import {
  canonicalJsonBytesV1,
  ImageValidationFailureV1,
} from "./contracts.mjs";

function line(value) {
  return Buffer.from(`${canonicalJsonBytesV1(value).toString("utf8")}\n`);
}

export async function runImageValidationCliV1({
  argv,
  execute,
  writeStdout,
  writeStderr,
}) {
  const command = argv[0];
  const rawExtra = argv.slice(1);
  const extra = rawExtra[0] === "--" ? rawExtra.slice(1) : rawExtra;
  try {
    if (
      command === "profile-probe" &&
      (extra.length !== 1 || extra[0] !== "--json")
    )
      throw new Error("profile-probe requires exactly --json.");
    if (command === "prepare" && extra.length !== 0)
      throw new Error("prepare accepts no arguments.");
    if (
      ["validate", "update", "inspect"].includes(command) &&
      extra.length !== 0
    )
      throw new Error(`${command} accepts no arguments.`);
    await execute(command, { writeOutput: writeStdout });
    return 0;
  } catch (error) {
    const failure =
      error instanceof ImageValidationFailureV1
        ? { code: error.code, stage: error.stage, message: error.message }
        : {
            code: "unsupported_environment",
            stage: "oci_launcher",
            message: "Image validation foundation failed safely.",
          };
    writeStderr(line(failure));
    if (Array.isArray(error?.secondaryFailures))
      for (const secondary of error.secondaryFailures)
        writeStderr(line(secondary));
    return 1;
  }
}
