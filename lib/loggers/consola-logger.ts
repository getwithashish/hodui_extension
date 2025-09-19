import { LogLevel, Reporter } from "@/types/logger";
import { Logger } from "wxt";

/**
 * A flexible logger implementation that adheres to WXT's Logger interface,
 * supporting multiple log levels and configurable reporters.
 *
 * The logger uses a numeric threshold (`levelIndex`) to control which logs
 * are emitted. Log levels follow this priority order:
 * `debug` (0) < `info` (1) < `success` (2) < `warn` (3) < `error` (4) < `fatal` (5).
 *
 * Each log entry is processed by one or more `Reporter` instances, which
 * determine how the message is ultimately displayed or persisted.
 *
 * @example
 * const logger = new ConsolaLogger([new ConsoleReporter()], 1); // info level and above
 * logger.info("This will be logged");
 * logger.debug("This will be ignored");
 *
 * @see {@link LogLevel} for available log levels
 * @see {@link Reporter} for implementing custom log handlers
 */
export class ConsolaLogger implements Logger {
  // numeric threshold used to filter logs.
  // 0 => debug and above, 1 => info+, 2 => success+, 3 => warn+, 4 => error+, 5 => fatal only
  private _levelIndex: number;
  private reporters: Reporter[];

  private readonly ORDER: LogLevel[] = [
    "debug",
    "info",
    "success",
    "warn",
    "error",
    "fatal",
    "log",
  ];

  constructor(reporters: Reporter[], initialLevelIndex = 1) {
    this.reporters = reporters;
    this._levelIndex = initialLevelIndex;
    // propagate level to reporters that accept it
    this.reporters.forEach((r) => r.setLevel?.(initialLevelIndex));
  }

  // WXT wants a `level` property — expose it (getter + setter).
  get level(): number {
    return this._levelIndex;
  }
  set level(value: number) {
    this._levelIndex = Math.max(0, Math.min(value, this.ORDER.length - 1));
    this.reporters.forEach((r) => r.setLevel?.(this._levelIndex));
  }

  // Helper: should we log this level given current numeric threshold?
  private shouldLog(level: LogLevel) {
    const idx = this.ORDER.indexOf(level);
    return idx >= this._levelIndex;
  }

  // Helper: normalize args => message string + meta object (if any)
  private buildMessage(args: unknown[]) {
    let meta: unknown | undefined;
    const parts = args.map((a) => {
      if (a instanceof Error) {
        meta = meta ?? a;
        return a.message;
      }
      if (typeof a === "object") {
        meta = meta ?? a;
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      }
      return String(a);
    });
    return { message: parts.join(" "), meta };
  }

  private emit(level: LogLevel, ...args: unknown[]) {
    if (!this.shouldLog(level)) return;
    const { message, meta } = this.buildMessage(args);
    this.reporters.forEach((r) => {
      try {
        r.log(level, message, meta);
      } catch (err) {
        // avoid crashing if a reporter fails
        console.error("[Logger] reporter failed", err);
      }
    });
  }

  // WXT logger methods (implement interface)
  debug = (...args: unknown[]): void => {
    this.emit("debug", ...args);
  };

  info = (...args: unknown[]): void => {
    this.emit("info", ...args);
  };

  success = (...args: unknown[]): void => {
    this.emit("success", ...args);
  };

  warn = (...args: unknown[]): void => {
    this.emit("warn", ...args);
  };

  error = (...args: unknown[]): void => {
    this.emit("error", ...args);
  };

  fatal = (...args: unknown[]): void => {
    this.emit("fatal", ...args);
  };

  /**
   * Generic log method required by WXT's Logger interface.
   * Accepts:
   *  - log(levelIndex: number, ...args)
   *  - log(levelName: LogLevel, ...args)
   *  - log(message, ...) -> defaults to 'info'
   */
  log(levelOrMessage: number | LogLevel | unknown, ...args: unknown[]): void {
    let level: LogLevel = "info";
    let restArgs: unknown[] = args;

    if (typeof levelOrMessage === "number") {
      // numeric level index -> map to level name
      const idx = Math.max(0, Math.min(levelOrMessage, this.ORDER.length - 1));
      level = this.ORDER[idx];
    } else if (
      typeof levelOrMessage === "string" &&
      this.ORDER.includes(levelOrMessage as LogLevel)
    ) {
      // level name provided
      level = levelOrMessage as LogLevel;
    } else {
      // first arg is the message itself -> default to info
      restArgs = [levelOrMessage, ...args];
    }

    this.emit(level, ...restArgs);
  }
}
