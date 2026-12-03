import { recordReportedErrorHandler } from "./record.ts";

/**
 * `POST /errors/report`: browser errors from signed-in users. Handled the same
 * way as the development-only `POST /errors/record`.
 */
export const reportClientErrorHandler = recordReportedErrorHandler;
