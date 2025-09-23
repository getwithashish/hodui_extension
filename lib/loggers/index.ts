import consola from "consola";
import { ConsolaLogger } from "@/lib/loggers/consola-logger";
import ConsolaReporter from "@/lib/loggers/reporter/consola-reporter";
import { environment } from "@/config/common";
import { Environments } from "@/types/common";

/**
 * Create and export a default logger instance
 * - default levelIndex: 1 => show info+ in dev
 * - change based on NODE_ENV if you like
 */
const defaultLevel = environment === Environments.PROD ? 3 : 0; // 3 => warn+ in prod
const consolaReporter = new ConsolaReporter(consola);
// const sentryReporter = new SentryReporter();

const logger = new ConsolaLogger([consolaReporter], defaultLevel);

export default logger;
