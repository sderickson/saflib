[**@saflib/cron-http**](../index.md)

---

# Function: cronDigestTile()

> **cronDigestTile**(`options`): [`CronDigestTileProvider`](../interfaces/CronDigestTileProvider.md)

Cron jobs tile for the admin Overview: enabled jobs whose last run failed
need action (red); ones that missed their slot are worth a look (yellow)
where the server is meant to be up around the clock (production by
default; a laptop's dev stack sleeps through nightly slots). Disabled
jobs are a choice, not a problem.

## Parameters

| Parameter                 | Type                                                                                                                                   | Description                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `options`                 | \{ `expectSchedule?`: `boolean`; `getDbKey`: () => `symbol`; `jobs`: [`JobsMap`](../type-aliases/JobsMap.md); `now?`: () => `Date`; \} | -                                                                     |
| `options.expectSchedule?` | `boolean`                                                                                                                              | Count missed slots as late. Default: DEPLOYMENT_NAME is "production". |
| `options.getDbKey`        | () => `symbol`                                                                                                                         | -                                                                     |
| `options.jobs`            | [`JobsMap`](../type-aliases/JobsMap.md)                                                                                                | -                                                                     |
| `options.now?`            | () => `Date`                                                                                                                           | -                                                                     |

## Returns

[`CronDigestTileProvider`](../interfaces/CronDigestTileProvider.md)
