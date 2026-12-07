[**@saflib/email-sdk**](../index.md)

---

# Function: sentEmailsQueryOptions()

> **sentEmailsQueryOptions**(`userEmail`): `object`

Query options for the emails the service has sent (to `userEmail` when it's
set, else all), for callers that add their own (e.g. `enabled`).

## Parameters

| Parameter   | Type              |
| ----------- | ----------------- |
| `userEmail` | `Ref`\<`string`\> |

## Returns

`object`

### queryFn

> **queryFn**: () => `Promise`\<`object`[]\>

#### Returns

`Promise`\<`object`[]\>

### queryKey

> **queryKey**: `ComputedRef`\<`string`[]\>
