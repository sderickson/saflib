[**@saflib/ops-http**](../../index.md)

---

# Function: adminEmailSender()

> **adminEmailSender**(`email`, `from`, `recipients?`): (`n`) => `Promise`\<`void`\>

A notifier `send` that emails `OPS_NOTIFY_EMAILS`, or every site admin
when that's unset; no-op when there's nobody.

## Parameters

| Parameter     | Type                                                  | Default value            |
| ------------- | ----------------------------------------------------- | ------------------------ |
| `email`       | [`EmailSenderLike`](../interfaces/EmailSenderLike.md) | `undefined`              |
| `from`        | `string`                                              | `undefined`              |
| `recipients?` | () => `string`[]                                      | `opsNotifyEmailsFromEnv` |

## Returns

(`n`) => `Promise`\<`void`\>
