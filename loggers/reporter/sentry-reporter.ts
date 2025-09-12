// import { LogLevel, Reporter } from "@/types/logger";

// class SentryReporter implements Reporter {
//   log(level: LogLevel, message: string, meta?: unknown) {
//     if (level === "warn" || level === "error" || level === "fatal") {
//       // If meta contains an Error instance, send as exception
//       const err =
//         meta &&
//         typeof meta === "object" &&
//         "error" in meta &&
//         meta.error instanceof Error
//           ? meta.error
//           : meta && meta instanceof Error
//           ? meta
//           : null;

//       if (err) {
//         Sentry.captureException(err);
//       } else {
//         Sentry.captureMessage(`[${level.toUpperCase()}] ${message}`, {
//           level: level === "error" || level === "fatal" ? "error" : "warning",
//           extra: meta,
//         });
//       }
//     }
//   }
// }

// export default SentryReporter;
