import consola from "consola";
import { ConsolaLogger } from "@/loggers/consola-logger";
import ConsolaReporter from "@/loggers/reporter/consola-reporter";

/**
 * Create and export a default logger instance
 * - default levelIndex: 1 => show info+ in dev
 * - change based on NODE_ENV if you like
 */
const defaultLevel = process.env.NODE_ENV === "production" ? 3 : 1; // 3 => warn+ in prod
const consolaReporter = new ConsolaReporter(consola);
// const sentryReporter = new SentryReporter();

const logger = new ConsolaLogger([consolaReporter], defaultLevel);

export default logger;
