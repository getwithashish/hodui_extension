import { LogLevel, Reporter } from "@/types/logger";
import consola, { ConsolaInstance } from "consola";

class ConsolaReporter implements Reporter {
  private instance: ConsolaInstance;

  constructor(instance = consola) {
    // tag the consola instance (optional)
    this.instance = instance.withTag ? instance.withTag("HodUI") : instance;
  }

  log(level: LogLevel, message: string, meta?: unknown) {
    const fn = this.instance[level] ?? this.instance.log ?? console.log;
    // pass meta as additional param when available
    if (meta !== undefined) fn.call(this.instance, message, meta);
    else fn.call(this.instance, message);
  }

  setLevel?(levelIndex: number) {
    if (typeof this.instance.level !== "undefined") {
      this.instance.level = levelIndex;
    }
  }
}

export default ConsolaReporter;
