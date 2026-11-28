[**@saflib/errors-db**](../../index.md)

---

# Function: createRedactionIssueRecorder()

> **createRedactionIssueRecorder**(`options`): (`event`) => `void`

Turns log redactions into `warn` issues (`log.redaction:<kind>:<template>`)
so a log call that leaks secrets or PII gets fixed. Throttled per issue
(default once a minute), since a leaking call usually fires on every
request. Pass the result as the persistent log transport's `onRedaction`.

## Parameters

| Parameter                | Type                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `options`                | \{ `getDbKey`: () => `symbol`; `minIntervalMs?`: `number`; `version?`: `string` \| `null`; \} |
| `options.getDbKey`       | () => `symbol`                                                                                |
| `options.minIntervalMs?` | `number`                                                                                      |
| `options.version?`       | `string` \| `null`                                                                            |

## Returns

(`event`) => `void`
