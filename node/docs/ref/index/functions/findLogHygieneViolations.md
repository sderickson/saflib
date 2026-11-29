[**@saflib/node**](../../index.md)

---

# Function: findLogHygieneViolations()

> **findLogHygieneViolations**(`source`, `file?`): [`LogHygieneViolation`](../interfaces/LogHygieneViolation.md)[]

Violations in one file's source. A line containing `log-hygiene-ok` is exempt.

## Parameters

| Parameter | Type     | Default value |
| --------- | -------- | ------------- |
| `source`  | `string` | `undefined`   |
| `file?`   | `string` | `"<source>"`  |

## Returns

[`LogHygieneViolation`](../interfaces/LogHygieneViolation.md)[]
