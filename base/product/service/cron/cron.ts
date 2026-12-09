import { cronDb } from "@saflib/cron-db";
import { runCron, type CronEnqueuer, type JobsMap } from "@saflib/cron-http";
import { createOnDiskDbKeyAccessor } from "@saflib/drizzle";
import {
  baseServiceStorage,
  type BaseServiceContext,
} from "@saflib/base-service-common/context";
import { jobsDemoJobs } from "./jobs/jobs-demo/index.ts";
// BEGIN WORKFLOW AREA job-imports FOR cron/add-job
import { __groupName__Jobs } from "./jobs/__group-name__/index.ts";
// END WORKFLOW AREA

export const baseJobs: JobsMap = {
  ...jobsDemoJobs,
  // The app's daily backups (Status: Backups). Disabled until an admin turns it on.
  backups: {
    schedule: "0 3 * * *",
    enqueue: {
      operationId: "runOpsBackupsMaintenance",
      request: { body: {} },
    },
  },
  // Seals the audit log and ships it to its archive bucket (the audit-rotation
  // health check fails after 26 hours without one). Disabled until an admin
  // turns it on, once the bucket is configured.
  auditSeal: {
    schedule: "30 3 * * *",
    enqueue: {
      operationId: "sealAuditLogMaintenance",
      request: { body: {} },
    },
  },
  // Support tickets waiting on the user: a reminder after a week, closed a
  // week after that. Disabled until an admin turns it on.
  supportAutoClose: {
    schedule: "0 15 * * *",
    enqueue: {
      operationId: "runSupportAutoCloseMaintenance",
      request: { body: {} },
    },
  },
  // BEGIN WORKFLOW AREA job-map FOR cron/add-job
  ...__groupName__Jobs,
  // END WORKFLOW AREA
};

const cronDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "cron-db",
  connect: cronDb.connect,
});

/**
 * Opaque key for `@saflib/cron-db` (not the main app DB key). Use this for
 * `createCronRouter` and `runCron`.
 */
export const getBaseCronDbKey = cronDbAccessor.getDbKey;

export const runBaseCron = (
  context: BaseServiceContext,
  enqueueJob: CronEnqueuer,
) => {
  return baseServiceStorage.run(context, () =>
    runCron({
      jobs: baseJobs,
      dbKey: getBaseCronDbKey(),
      enqueueJob,
    }),
  );
};
