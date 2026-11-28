[**@saflib/jobs-http**](../index.md)

---

# Function: enqueueInBackground()

> **enqueueInBackground**(`start`, `description`): `void`

Starts an enqueue without waiting for it, for side effects that shouldn't
hold up or fail the caller (e.g. refreshing derived data after a write).
A failure is reported rather than thrown: with no one awaiting it, a
rejection would otherwise be unhandled, which takes the process down.

`start` is any function that enqueues, so callers can pass their own
wrappers that add dedupe and concurrency keys.

## Parameters

| Parameter     | Type                         |
| ------------- | ---------------------------- |
| `start`       | () => `Promise`\<`unknown`\> |
| `description` | `string`                     |

## Returns

`void`
