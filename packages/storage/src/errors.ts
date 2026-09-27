export type StorageErrorCode =
  | "INVALID_KEY"
  | "NOT_FOUND"
  | "ROOT_UNAVAILABLE"
  | "READ_FAILED"
  | "WRITE_FAILED"
  | "DELETE_FAILED"
  | "METADATA_FAILED";

const messages: Record<StorageErrorCode, string> = {
  INVALID_KEY: "The storage key is invalid.",
  NOT_FOUND: "The storage object was not found.",
  ROOT_UNAVAILABLE: "The storage root is unavailable.",
  READ_FAILED: "The storage object could not be read.",
  WRITE_FAILED: "The storage object could not be written.",
  DELETE_FAILED: "The storage object could not be deleted.",
  METADATA_FAILED: "Storage object metadata could not be read.",
};

export class StorageError extends Error {
  readonly code: StorageErrorCode;

  constructor(code: StorageErrorCode, options: ErrorOptions = {}) {
    super(messages[code], options);
    this.name = "StorageError";
    this.code = code;
  }
}
