[**@saflib/base-ops**](../index.md)

---

# Function: startBaseOpsNotifier()

> **startBaseOpsNotifier**(`email`, `from`): () => `void`

Email every site admin (`ADMIN_EMAILS`) about newly firing alerts and new
error issues: batched every 5 minutes, at most one email per 15 minutes
and 12 a day. Call once at startup, after email is configured.

## Parameters

| Parameter | Type              |
| --------- | ----------------- |
| `email`   | `EmailSenderLike` |
| `from`    | `string`          |

## Returns

() => `void`
