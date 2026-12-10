import { createOnDiskDbKeyAccessor } from "@saflib/drizzle";
import { supportDb } from "@saflib/support-db";

const supportDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "support-db",
  connect: supportDb.connect,
});

/**
 * Opaque key for `@saflib/support-db` (support tickets). Its file sits beside
 * the main database, in the data folder that's already kept across deploys.
 */
export const getBaseSupportDbKey = supportDbAccessor.getDbKey;
