[**@saflib/support-http**](../../../index.md)

---

# Function: notifySafely()

> **notifySafely**(`send`): `Promise`\<`void`\>

Run a notification without letting it fail the request: the change it's
about has already happened, so a failed email is logged, not returned.

## Parameters

| Parameter | Type                                       |
| --------- | ------------------------------------------ |
| `send`    | (() => `Promise`\<`void`\>) \| `undefined` |

## Returns

`Promise`\<`void`\>
