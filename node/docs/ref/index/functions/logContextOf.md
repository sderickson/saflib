[**@saflib/node**](../../index.md)

---

# Function: logContextOf()

> **logContextOf**(`options`): \{ `context_id`: `string`; `context_kind`: `string`; \} \| `undefined`

What a log line belongs to, for grouping in the logs UI: the job delivery,
cron tick, process startup or request it was logged during.

## Parameters

| Parameter | Type                                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| `options` | `Pick`\<[`LoggerContext`](../type-aliases/LoggerContext.md), `"subsystemName"` \| `"requestId"` \| `"jobId"`\> |

## Returns

\{ `context_id`: `string`; `context_kind`: `string`; \} \| `undefined`
