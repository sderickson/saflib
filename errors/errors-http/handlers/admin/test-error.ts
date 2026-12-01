import { randomUUID } from "node:crypto";
import { createHandler } from "@saflib/express";

export const postAdminTestErrorHandler = createHandler(async (_req, _res) => {
  throw new Error(
    `Intentional admin test error id=${randomUUID()} (POST /admin/test-error)`,
  );
});
