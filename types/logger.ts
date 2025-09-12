export interface Reporter {
  log(level: LogLevel, message: string, meta?: unknown): void;
  setLevel?(levelIndex: number): void;
}

export type LogLevel =
  | "debug"
  | "info"
  | "success"
  | "warn"
  | "error"
  | "fatal"
  | "log";
