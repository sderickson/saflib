[**@saflib/node**](../../index.md)

---

# Function: reportWarning()

> **reportWarning**(`message`, `options?`): `void`

Report something worth a human or agent's attention that isn't a failure:
a rate limit hit, retries exhausted, a degraded fallback. Becomes a `warn`
issue (grouped by `fingerprint` when given, else by message shape) and a
`warn` log line.

## Parameters

| Parameter              | Type                                                                       |
| ---------------------- | -------------------------------------------------------------------------- |
| `message`              | `string`                                                                   |
| `options?`             | \{ `extra?`: `Record`\<`string`, `unknown`\>; `fingerprint?`: `string`; \} |
| `options.extra?`       | `Record`\<`string`, `unknown`\>                                            |
| `options.fingerprint?` | `string`                                                                   |

## Returns

`void`
