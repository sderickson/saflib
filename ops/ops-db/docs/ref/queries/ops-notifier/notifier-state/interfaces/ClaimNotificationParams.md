[**@saflib/ops-db**](../../../../index.md)

---

# Interface: ClaimNotificationParams

## Properties

### channel

> **channel**: `string`

---

### dailyCap

> **dailyCap**: `number`

Maximum notifications per UTC day.

---

### expectedCursor

> **expectedCursor**: `Date`

The cursor the caller read; the claim fails if another process moved it.

---

### minGapMs

> **minGapMs**: `number`

Minimum time between notifications.

---

### now?

> `optional` **now?**: `Date`
