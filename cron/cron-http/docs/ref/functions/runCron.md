[**@saflib/cron-http**](../index.md)

---

# Function: runCron()

> **runCron**(`options`): `Promise`\<`CronJob`\<`null`, `null`\>[] \| `undefined`\>

Runs the cron jobs until the process is killed. Returns an array of cron jobs.

## Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `options` | [`CronServiceOptions`](../interfaces/CronServiceOptions.md) |

## Returns

`Promise`\<`CronJob`\<`null`, `null`\>[] \| `undefined`\>
