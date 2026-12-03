import { startJobs } from "./lib/start-jobs.ts";
import { cronDb } from "@saflib/cron-db";
import { createCronRouter } from "./router.ts";
import { makeSubsystemReporters } from "@saflib/node";
import type { CronServiceOptions } from "./router.ts";
import type { CronJob } from "cron";
import { cronServiceStorage } from "./context.ts";

export type { CronServiceOptions };

export { createCronRouter };
export { createCronHealthCheck } from "./lib/health-check.ts";
export { cronDigestTile, nextDueAfter, CRON_LATE_GRACE_MS, type CronDigestTileProvider } from "./lib/digest-tile.ts";

export type {
  JobsMap,
  CustomLogError,
  JobConfig,
  CustomLogErrorMeta,
  CronEnqueueParams,
  CronEnqueueResult,
  CronEnqueuer,
  CronJobRequest,
} from "./lib/types.ts";

/**
 * Runs the cron jobs until the process is killed. Returns an array of cron jobs.
 */
export async function runCron(
  options: CronServiceOptions,
): Promise<CronJob[] | undefined> {
  const { log, logError } = makeSubsystemReporters("init", "runCron");
  try {
    log.info("Starting cron service...");
    log.info("Connecting to cron DB...");
    const dbKey = options.dbKey ?? cronDb.connect(options.dbOptions);
    const result = await cronServiceStorage.run(
      { dbKey, jobs: options.jobs },
      async () => {
        log.info("Starting jobs...");
        const jobs = await startJobs(options.jobs, {
          dbKey,
          enqueueJob: options.enqueueJob,
        });
        log.info("Cron service startup complete.");
        return jobs;
      },
    );
    return result;
  } catch (error) {
    logError(error);
  }
}
