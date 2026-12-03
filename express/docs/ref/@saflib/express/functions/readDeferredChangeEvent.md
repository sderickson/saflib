[**@saflib/express**](../../../index.md)

---

# Function: readDeferredChangeEvent()

> **readDeferredChangeEvent**(`headers`): `ChangeEvent` \| `undefined`

The change event a job delivery's response carries in
[DEFERRED\_CHANGE\_EVENT\_HEADER](../variables/DEFERRED_CHANGE_EVENT_HEADER.md), or undefined when there is none (or
it doesn't parse). The jobs runtime publishes it after saving the outcome.

## Parameters

| Parameter | Type                         |
| --------- | ---------------------------- |
| `headers` | `Pick`\<`Headers`, `"get"`\> |

## Returns

`ChangeEvent` \| `undefined`
