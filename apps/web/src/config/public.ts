import { z } from "zod";

const publicUrlSchema = z
  .url("must be a valid URL")
  .superRefine((value, context) => {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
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
  })
  .transform((value) => new URL(value).origin);

const publicEnvironmentSchema = z
  .object({
    NEXT_PUBLIC_APP_ENV: z
      .enum(["local", "test", "staging", "production"])
      .default("local"),
    NEXT_PUBLIC_APP_URL: publicUrlSchema.optional(),
  })
  .superRefine((value, context) => {
    if (
      (value.NEXT_PUBLIC_APP_ENV === "staging" ||
        value.NEXT_PUBLIC_APP_ENV === "production") &&
      value.NEXT_PUBLIC_APP_URL === undefined
    ) {
      context.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_APP_URL"],
        message: `is required when NEXT_PUBLIC_APP_ENV is ${value.NEXT_PUBLIC_APP_ENV}`,
      });
    }
  })
  .transform((value) => ({
    appEnv: value.NEXT_PUBLIC_APP_ENV,
    appUrl: value.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  }));

export type PublicWebConfig = z.output<typeof publicEnvironmentSchema>;

export class PublicEnvironmentConfigurationError extends Error {
  constructor(issues: readonly z.core.$ZodIssue[]) {
    const details = issues.map((issue) => {
      const field =
        issue.path.length > 0 ? issue.path.join(".") : "environment";
      return `- ${field}: ${issue.message}`;
    });

    super(
      ["Invalid public web environment configuration:", ...details].join("\n"),
    );
    this.name = "PublicEnvironmentConfigurationError";
  }
}

export function loadPublicWebConfig(environment: unknown): PublicWebConfig {
  const result = publicEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    throw new PublicEnvironmentConfigurationError(result.error.issues);
  }

  return result.data;
}

export const publicWebConfig = loadPublicWebConfig({
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});
