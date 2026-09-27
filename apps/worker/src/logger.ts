import type { QueueLogDetails, QueueLogger } from "@app-promo/queue";

type LogLevel =
  "fatal" | "error" | "warn" | "info" | "debug" | "trace" | "silent";

const severity: Record<LogLevel, number> = {
  silent: 100,
  fatal: 60,
  error: 50,
  warn: 40,
  info: 30,
  debug: 20,
  trace: 10,
};

export class StructuredWorkerLogger implements QueueLogger {
  constructor(private readonly configuredLevel: LogLevel) {}

  error(event: string, details: QueueLogDetails): void {
    this.write("error", event, details);
  }

  info(event: string, details: QueueLogDetails): void {
    this.write("info", event, details);
  }

  warn(event: string, details: QueueLogDetails): void {
    this.write("warn", event, details);
  }

  private write(
    level: "error" | "info" | "warn",
    event: string,
    details: QueueLogDetails,
  ): void {
    if (severity[level] < severity[this.configuredLevel]) {
      return;
    }
    const line = JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      event,
      ...details,
    });
    (level === "error" ? console.error : console.log)(line);
  }
}
