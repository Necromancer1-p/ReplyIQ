type LogLevel = "info" | "warn" | "error" | "debug";

const isDev = process.env.NODE_ENV !== "production";

class Logger {
  private formatMessage(level: LogLevel, context: string, message: string) {
    const timestamp = new Date().toISOString().split("T")[1].slice(0, 8);
    return `[${timestamp}] [${level.toUpperCase()}] [${context}]: ${message}`;
  }

  info(context: string, message: string, data?: unknown) {
    if (isDev) {
      console.log(`\x1b[36m${this.formatMessage("info", context, message)}\x1b[0m`, data ?? "");
    }
  }

  warn(context: string, message: string, data?: unknown) {
    console.warn(`\x1b[33m${this.formatMessage("warn", context, message)}\x1b[0m`, data ?? "");
  }

  error(context: string, message: string, error?: unknown) {
    console.error(`\x1b[31m${this.formatMessage("error", context, message)}\x1b[0m`, error ?? "");
  }

  debug(context: string, message: string, data?: unknown) {
    if (isDev) {
      console.debug(`\x1b[90m${this.formatMessage("debug", context, message)}\x1b[0m`, data ?? "");
    }
  }
}

export const logger = new Logger();