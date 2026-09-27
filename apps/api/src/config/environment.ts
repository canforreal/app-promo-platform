import { z } from "zod";
import { loadDatabaseConfig, type DatabaseConfig } from "@app-promo/database";
import { loadStorageConfig, type StorageConfig } from "@app-promo/storage";

const localApiDefaults = {
  host: "127.0.0.1",
  port: 3001,
  corsOrigins: ["http://localhost:3000"],
} as const;

const appEnvironmentSchema = z.enum(["local", "test", "staging", "production"]);
const logLevelSchema = z.enum([
  "fatal",
  "error",
  "warn",
  "info",
  "debug",
  "trace",
  "silent",
]);

const portSchema = z
  .string()
  .trim()
  .regex(/^\d+$/, "must be a valid integer between 1 and 65535")
  .transform(Number)
  .pipe(z.number().int().min(1).max(65_535));

const originSchema = z
  .string()
  .trim()
  .min(1, "must not contain empty entries")
  .superRefine((value, context) => {
    if (value === "*") {
      context.addIssue({
        code: "custom",
        message:
          "must contain explicit origins; wildcard origins are not allowed",
      });
      return;
    }

    try {
      const url = new URL(value);

      if (
        !(["http:", "https:"] as const).includes(
          url.protocol as "http:" | "https:",
        )
      ) {
        context.addIssue({ code: "custom", message: "must use http or https" });
      }

      if (
        url.username ||
        url.password ||
        url.pathname !== "/" ||
        url.search ||
        url.hash
      ) {
        context.addIssue({
          code: "custom",
          message:
            "must be an origin without credentials, a path, query, or fragment",
        });
      }
    } catch {
      context.addIssue({
        code: "custom",
        message: "must contain valid URL origins",
      });
    }
  })
  .transform((value) => new URL(value).origin);

const corsOriginsSchema = z
  .string()
  .trim()
  .min(1, "must contain at least one origin")
  .transform((value) => value.split(","))
  .pipe(z.array(originSchema).min(1));

const apiEnvironmentSchema = z
  .object({
    APP_ENV: appEnvironmentSchema.default("local"),
    API_HOST: z.string().trim().min(1, "must not be empty").optional(),
    API_PORT: portSchema.optional(),
    LOG_LEVEL: logLevelSchema.default("info"),
    CORS_ORIGINS: corsOriginsSchema.optional(),
  })
  .superRefine((value, context) => {
    if (value.APP_ENV !== "staging" && value.APP_ENV !== "production") {
      return;
    }

    for (const key of ["API_HOST", "API_PORT", "CORS_ORIGINS"] as const) {
      if (value[key] === undefined) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: `is required when APP_ENV is ${value.APP_ENV}`,
        });
      }
    }
  })
  .transform((value) => ({
    appEnv: value.APP_ENV,
    host: value.API_HOST ?? localApiDefaults.host,
    port: value.API_PORT ?? localApiDefaults.port,
    logLevel: value.LOG_LEVEL,
    corsOrigins: value.CORS_ORIGINS ?? [...localApiDefaults.corsOrigins],
  }));

export type ApiConfig = z.output<typeof apiEnvironmentSchema> & {
  database: DatabaseConfig;
  storage: StorageConfig;
};

export class EnvironmentConfigurationError extends Error {
  constructor(issues: readonly z.core.$ZodIssue[]) {
    const details = issues.map((issue) => {
      const field =
        issue.path.length > 0 ? issue.path.join(".") : "environment";
      return `- ${field}: ${issue.message}`;
    });

    super(["Invalid API environment configuration:", ...details].join("\n"));
    this.name = "EnvironmentConfigurationError";
  }
}

export function loadApiConfig(
  environment: Record<string, string | undefined>,
): ApiConfig {
  const result = apiEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    throw new EnvironmentConfigurationError(result.error.issues);
  }

  return {
    ...result.data,
    database: loadDatabaseConfig(environment),
    storage: loadStorageConfig(environment),
  };
}
