type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  ts: string;
  level: LogLevel;
  service: string;
  msg: string;
  [key: string]: unknown;
}

function emit(
  level: LogLevel,
  service: string,
  msg: string,
  extra?: Record<string, unknown>,
) {
  const entry: LogEntry = {
    ts: new Date().toISOString(),
    level,
    service,
    msg,
    ...(extra || {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (service: string, msg: string, extra?: Record<string, unknown>) =>
    process.env.NODE_ENV !== "production" && emit("debug", service, msg, extra),
  info: (service: string, msg: string, extra?: Record<string, unknown>) =>
    emit("info", service, msg, extra),
  warn: (service: string, msg: string, extra?: Record<string, unknown>) =>
    emit("warn", service, msg, extra),
  error: (service: string, msg: string, extra?: Record<string, unknown>) =>
    emit("error", service, msg, extra),
};

export const logAPI = (
  service: string,
  details: string,
  costEstimate: number = 0,
) => {
  logger.info(service, details, { costEur: Number(costEstimate.toFixed(4)) });
};
