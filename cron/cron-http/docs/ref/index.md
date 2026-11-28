**@saflib/cron-http**

---

# @saflib/cron-http

## Interfaces

| Interface                                                      | Description                                                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [CronDigestTileProvider](interfaces/CronDigestTileProvider.md) | Same shape as `@saflib/ops-http`'s `DigestTileProvider`.                                                                                         |
| [CronEnqueueParams](interfaces/CronEnqueueParams.md)           | Params for one cron-tick enqueue. Mirrored by `@saflib/jobs-http` `makeCronEnqueuer` so `@saflib/cron-http` does not import `@saflib/jobs-http`. |
| [CronEnqueueResult](interfaces/CronEnqueueResult.md)           | -                                                                                                                                                |
| [CronJobRequest](interfaces/CronJobRequest.md)                 | Static request payload for the operation a cron tick enqueues. Dynamic fan-out belongs in the target handler.                                    |
| [CronServiceOptions](interfaces/CronServiceOptions.md)         | Options to be passed when starting a cron service.                                                                                               |
| [CustomLogErrorMeta](interfaces/CustomLogErrorMeta.md)         | Data passed to the error callback.                                                                                                               |
| [JobConfig](interfaces/JobConfig.md)                           | Configuration for a single cron job. Cron ticks only enqueue; work runs through the target background operation.                                 |

## Type Aliases

| Type Alias                                       | Description                                       |
| ------------------------------------------------ | ------------------------------------------------- |
| [CronEnqueuer](type-aliases/CronEnqueuer.md)     | -                                                 |
| [CustomLogError](type-aliases/CustomLogError.md) | Callback for handling when a job throws an error. |
| [JobsMap](type-aliases/JobsMap.md)               | Map of job names to their configurations.         |

## Variables

| Variable                                                 | Description                                   |
| -------------------------------------------------------- | --------------------------------------------- |
| [CRON\_LATE\_GRACE\_MS](variables/CRON_LATE_GRACE_MS.md) | A run this much past its slot counts as late. |

## Functions

| Function                                                    | Description                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createCronHealthCheck](functions/createCronHealthCheck.md) | `cron`: warns when an enabled cron job's last run failed or timed out. Names the failing jobs (they're code-defined names, not user input).                                                                                                                                                                                   |
| [createCronRouter](functions/createCronRouter.md)           | Creates a router that your own Express app can include, in order to serve cron API endpoints. These provide runtime information and the ability do enable/disable cron jobs. They are only accessible to admin users.                                                                                                         |
| [cronDigestTile](functions/cronDigestTile.md)               | Cron jobs tile for the admin Overview: enabled jobs whose last run failed need action (red); ones that missed their slot are worth a look (yellow) where the server is meant to be up around the clock (production by default; a laptop's dev stack sleeps through nightly slots). Disabled jobs are a choice, not a problem. |
| [nextDueAfter](functions/nextDueAfter.md)                   | When the run after `lastRun` was due, per the schedule.                                                                                                                                                                                                                                                                       |
| [runCron](functions/runCron.md)                             | Runs the cron jobs until the process is killed. Returns an array of cron jobs.                                                                                                                                                                                                                                                |
