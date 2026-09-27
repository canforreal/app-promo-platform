import type { ApiConfig } from "../config/environment.ts";

const redactionPaths = [
  "password",
  "token",
  "authorization",
  "cookie",
  "secret",
  "apiKey",
  "accessToken",
  "refreshToken",
  "*.password",
  "*.token",
  "*.authorization",
  "*.cookie",
  "*.secret",
  "*.apiKey",
  "*.accessToken",
  "*.refreshToken",
  "req.headers.authorization",
  "req.headers.cookie",
  'res.headers["set-cookie"]',
  "err.message",
  "err.stack",
] as const;

export const logRedactionCensor = "[REDACTED]";

export function createLoggerOptions(
  level: ApiConfig["logLevel"],
  stream?: { write(message: string): void },
) {
  return {
    level,
    redact: {
      paths: [...redactionPaths],
      censor: logRedactionCensor,
    },
    ...(stream === undefined ? {} : { stream }),
  };
}
