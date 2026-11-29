[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsAlert

An alert received from Alertmanager, one row per alert fingerprint (its
label set). Re-firing after a resolve updates the row and clears the ack.

## Properties

### acked\_at

> **acked\_at**: `Date` \| `null`

---

### acked\_by

> **acked\_by**: `string` \| `null`

---

### alertname

> **alertname**: `string`

---

### annotations

> **annotations**: `string`

JSON object of annotations; may embed label values.

---

### ends\_at

> **ends\_at**: `Date` \| `null`

---

### fingerprint

> **fingerprint**: `string`

---

### first\_received\_at

> **first\_received\_at**: `Date`

---

### id

> **id**: `string`

---

### labels

> **labels**: `string`

JSON object of the alert's labels (set by alert rules).

---

### last\_received\_at

> **last\_received\_at**: `Date`

---

### resolved\_by

> **resolved\_by**: `string` \| `null`

Who resolved it by hand (`POST /ops/alerts/{id}/resolve`), e.g. for an
alert from a host that's gone and will never send "resolved". Null when
Alertmanager resolved it, or while firing.

---

### severity

> **severity**: `string` \| `null`

---

### starts\_at

> **starts\_at**: `Date`

---

### status

> **status**: `"firing"` \| `"resolved"`
