import type {
  TemplateEngineError,
  TemplateEngineErrorCode,
} from "../errors.js";

export function runtimeError(
  code: TemplateEngineErrorCode,
  path: Array<string | number> | null,
  message: string,
): TemplateEngineError {
  return { code, path, message };
}
