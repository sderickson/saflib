[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsNotifierOptions

## Properties

### channel?

> `optional` **channel?**: `string`

State channel (default "email").

---

### dailyCap?

> `optional` **dailyCap?**: `number`

Maximum notifications per UTC day (default 12).

---

### dbKey

> **dbKey**: `symbol`

---

### intervalMs?

> `optional` **intervalMs?**: `number`

How often to look for new events (default 5 minutes).

---

### issuesDbKey?

> `optional` **issuesDbKey?**: `symbol`

New error-level issues are included when set.

---

### minGapMs?

> `optional` **minGapMs?**: `number`

Minimum time between notifications (default 15 minutes).

---

### product

> **product**: `string`

Shown in the subject, e.g. "hub".

---

### send

> **send**: (`n`) => `Promise`\<`void`\>

Deliver one notification (e.g. email every site admin).

#### Parameters

| Parameter | Type                                    |
| --------- | --------------------------------------- |
| `n`       | [`OpsNotification`](OpsNotification.md) |

#### Returns

`Promise`\<`void`\>
