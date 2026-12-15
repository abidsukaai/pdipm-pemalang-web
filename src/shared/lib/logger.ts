type LogLevel = "info" | "warn" | "error" | "debug";

interface LogMeta {
  requestId?: string;
  [key: string]: unknown;
}

function writeLog(level: LogLevel, msg: string, meta: LogMeta = {}) {
  if (level === "debug" && process.env.NODE_ENV === "production") return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    msg,
    ...meta,
  };

  const payload = JSON.stringify(entry);
  if (level === "error") {
    process.stderr.write(`${payload}\n`);
  } else {
    process.stdout.write(`${payload}\n`);
  }
}

export const logger = {
  info: (msg: string, meta?: LogMeta) => writeLog("info", msg, meta),
  warn: (msg: string, meta?: LogMeta) => writeLog("warn", msg, meta),
  error: (msg: string, meta?: LogMeta) => writeLog("error", msg, meta),
  debug: (msg: string, meta?: LogMeta) => writeLog("debug", msg, meta),
};