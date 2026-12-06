[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: scanJobHandlers()

> **scanJobHandlers**(`onScan?`, `origin?`): `HttpHandler`[]

MSW handlers for the scan job API. `POST /api/scan` answers with a queued
job; the next `GET /api/scan/jobs` reports it complete with whatever
`onScan` returns.

## Parameters

| Parameter | Type                                                                                                         | Default value                  |
| --------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| `onScan?` | (`body`) => `void` \| `Partial`\<\{ `failed`: `object`[]; `scanned`: `string`[]; `skipped`: `string`[]; \}\> | `...`                          |
| `origin?` | `string`                                                                                                     | `"http://test.localhost:3000"` |

## Returns

`HttpHandler`[]
