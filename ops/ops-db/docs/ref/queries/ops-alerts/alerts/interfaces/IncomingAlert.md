[**@saflib/ops-db**](../../../../index.md)

---

# Interface: IncomingAlert

One alert as Alertmanager's webhook (version 4) sends it.

## Properties

### annotations

> **annotations**: `Record`\<`string`, `string`\>

---

### endsAt?

> `optional` **endsAt?**: `string`

Zero time (`0001-01-01…`) while firing.

---

### fingerprint

> **fingerprint**: `string`

---

### labels

> **labels**: `Record`\<`string`, `string`\>

---

### startsAt

> **startsAt**: `string`

---

### status

> **status**: `"firing"` \| `"resolved"`
