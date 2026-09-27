import { isAbsolute, relative, resolve, sep } from "node:path";
import { z } from "zod";

const deploymentEnvironments = new Set(["staging", "production"]);

function containsPath(parent: string, child: string): boolean {
  const difference = relative(parent, child);
  return (
    difference === "" ||
    (!difference.startsWith(`..${sep}`) &&
      difference !== ".." &&
      !isAbsolute(difference))
  );
}

const storageEnvironmentSchema = z
  .object({
    APP_ENV: z
      .enum(["local", "test", "staging", "production"])
      .default("local"),
    STORAGE_ROOT: z.string().trim().min(1).optional(),
    TEMP_STORAGE_ROOT: z.string().trim().min(1).optional(),
  })
  .superRefine((value, context) => {
    if (deploymentEnvironments.has(value.APP_ENV)) {
      for (const key of ["STORAGE_ROOT", "TEMP_STORAGE_ROOT"] as const) {
        if (value[key] === undefined) {
          context.addIssue({
            code: "custom",
            path: [key],
            message: `is required when APP_ENV is ${value.APP_ENV}`,
          });
        } else if (!isAbsolute(value[key])) {
          context.addIssue({
            code: "custom",
            path: [key],
            message: `must be an absolute path when APP_ENV is ${value.APP_ENV}`,
          });
        }
      }
    }
  })
  .transform((value) => ({
    persistentRoot: resolve(value.STORAGE_ROOT ?? "./var/storage"),
    temporaryRoot: resolve(value.TEMP_STORAGE_ROOT ?? "./var/tmp"),
  }))
  .superRefine((value, context) => {
    if (
      containsPath(value.persistentRoot, value.temporaryRoot) ||
      containsPath(value.temporaryRoot, value.persistentRoot)
    ) {
      context.addIssue({
        code: "custom",
        path: ["STORAGE_ROOT"],
        message: "must not overlap TEMP_STORAGE_ROOT",
      });
    }
  });

export type StorageConfig = z.output<typeof storageEnvironmentSchema>;

export class StorageConfigurationError extends Error {
  constructor(issues: readonly z.core.$ZodIssue[]) {
    const details = issues.map((issue) => {
      const field =
        issue.path.length > 0 ? issue.path.join(".") : "environment";
      return `- ${field}: ${issue.message}`;
    });
    super(
      ["Invalid storage environment configuration:", ...details].join("\n"),
    );
    this.name = "StorageConfigurationError";
  }
}

export function loadStorageConfig(
  environment: Record<string, string | undefined>,
): StorageConfig {
  const result = storageEnvironmentSchema.safeParse(environment);
  if (!result.success) {
    throw new StorageConfigurationError(result.error.issues);
  }
  return result.data;
}
