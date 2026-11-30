[**@saflib/ops-db**](../../../../index.md)

---

# Interface: AckSecurityScanRulesParams

Which findings to accept, until when, and why.

## Properties

### at?

> `optional` **at?**: `Date`

---

### by

> **by**: `string`

`user:<id>` or `ops_token:<id>`.

---

### kind

> **kind**: `"zap"` \| `"testssl"` \| `"nmap"` \| `"trivy"` \| `"canary"`

---

### note

> **note**: `string`

---

### rules

> **rules**: `string`[]

Finding rules (CVE ids, ZAP alert ids, testssl checks).

---

### target

> **target**: `string`

---

### until

> **until**: `Date`
