import { isAbsolute, posix, win32 } from "node:path";

import { StorageError } from "./errors.js";

function decodedRepresentations(value: string): string[] {
  const representations = [value];
  let current = value;

  for (let index = 0; index < 2; index += 1) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(current);
    } catch (error: unknown) {
      throw new StorageError("INVALID_KEY", { cause: error });
    }

    if (decoded === current) {
      break;
    }
    representations.push(decoded);
    current = decoded;
  }

  return representations;
}

function isUnsafeRepresentation(value: string): boolean {
  if (
    value.length === 0 ||
    value.includes("\0") ||
    value.includes("\\") ||
    isAbsolute(value) ||
    posix.isAbsolute(value) ||
    win32.isAbsolute(value)
  ) {
    return true;
  }

  const segments = value.split("/");
  return segments.some(
    (segment) => segment.length === 0 || segment === "." || segment === "..",
  );
}

export function validateStorageKey(value: string): string {
  const key = value.trim();
  if (
    key !== value ||
    decodedRepresentations(key).some(isUnsafeRepresentation)
  ) {
    throw new StorageError("INVALID_KEY");
  }

  return key;
}
