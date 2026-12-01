import { randomUUID } from "node:crypto";
import { createHandler } from "@saflib/express";

/** Throws an intentional server error, to check error reporting end to end. */
export const postAdminTestErrorHandler = createHandler(async (_req, _res) => {
  throw new Error(
    `Intentional admin test error id=${randomUUID()} (POST /admin/test-error)`,
  );
});
