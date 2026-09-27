import { z } from "zod";

export const applicationEnvironments = [
  "local",
  "test",
  "staging",
  "production",
] as const;

export type ApplicationEnvironment = (typeof applicationEnvironments)[number];

export interface DatabaseConfig {
  appEnv: ApplicationEnvironment;
  connectionString: string;
}

const databaseUrlSchema = z
  .string()
  .trim()
  .min(1)
  .superRefine((value, context) => {
    try {
      const url = new URL(value);

      if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
        context.addIssue({
          code: "custom",
          message: "must use the postgresql protocol",
        });
      }

      if (!url.hostname || !url.pathname || url.pathname === "/") {
        context.addIssue({
          code: "custom",
          message: "must include a host and database name",
        });
      }

      if (url.hash) {
        context.addIssue({
          code: "custom",
          message: "must not contain a fragment",
        });
      }
    } catch {
      context.addIssue({ code: "custom", message: "must be a valid URL" });
    }
  });

const databaseEnvironmentSchema = z
  .object({
    APP_ENV: z.enum(applicationEnvironments).default("local"),
    DATABASE_URL: databaseUrlSchema,
  })
  .superRefine((value, context) => {
    if (value.APP_ENV !== "test") {
      return;
    }

    const databaseName = getDatabaseName(value.DATABASE_URL);
    if (!databaseName.endsWith("_test")) {
      context.addIssue({
        code: "custom",
        path: ["DATABASE_URL"],
        message:
          "must target a dedicated database whose name ends with _test when APP_ENV is test",
      });
    }
  })
  .transform((value) => ({
    appEnv: value.APP_ENV,
    connectionString: value.DATABASE_URL,
  }));

export class DatabaseConfigurationError extends Error {
  constructor(issues: readonly z.core.$ZodIssue[]) {
    const details = issues.map((issue) => {
      const field =
        issue.path.length > 0 ? issue.path.join(".") : "environment";
      return `- ${field}: ${issue.message}`;
    });

    super(
      ["Invalid database environment configuration:", ...details].join("\n"),
    );
    this.name = "DatabaseConfigurationError";
  }
}

function getDatabaseName(connectionString: string): string {
  try {
    return decodeURIComponent(new URL(connectionString).pathname.slice(1));
  } catch {
    return "";
  }
}

export function loadDatabaseConfig(
  environment: Record<string, string | undefined>,
): DatabaseConfig {
  const result = databaseEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    throw new DatabaseConfigurationError(result.error.issues);
  }

  return result.data;
}
