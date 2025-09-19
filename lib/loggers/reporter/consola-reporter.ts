import consola from "consola";
import { LogLevel, Reporter } from "@/types/logger";

export default class ConsolaReporter implements Reporter {
  private consolaInstance: typeof consola;

  constructor(consolaInstance: typeof consola) {
    this.consolaInstance = consolaInstance;
  }

  setLevel(levelIndex: number): void {
    // Map our numeric levels to consola levels
    // consola uses numeric levels: 0=silent, 1=fatal, 2=error, 3=warn, 4=info, 5=debug
    // But we need to invert the mapping since our system is 0=debug, 5=fatal
    const levelMap = {
      0: 5, // debug
      1: 4, // info
      2: 4, // success (map to info)
      3: 3, // warn
      4: 2, // error
      5: 1, // fatal
    };

    this.consolaInstance.level =
      levelMap[levelIndex as keyof typeof levelMap] ?? 4;
  }

  log(level: LogLevel, message: string, meta?: unknown): void {
    // Ensure debug messages are shown
    switch (level) {
      case "debug":
        this.consolaInstance.debug(message, meta);
        break;
      case "info":
        this.consolaInstance.info(message, meta);
        break;
      case "success":
        this.consolaInstance.success(message, meta);
        break;
      case "warn":
        this.consolaInstance.warn(message, meta);
        break;
      case "error":
        this.consolaInstance.error(message, meta);
        break;
      case "fatal":
        this.consolaInstance.fatal(message, meta);
        break;
      default:
        this.consolaInstance.log(message, meta);
    }
  }
}
