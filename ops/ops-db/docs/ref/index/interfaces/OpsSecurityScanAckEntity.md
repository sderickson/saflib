[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsSecurityScanAckEntity

Someone's acknowledgement that one finding rule (a CVE, a ZAP alert id, a
testssl check) on one scan (kind and target) is accepted until a revisit
date: until then, findings with that rule don't count toward the scan's
status. Acknowledging again replaces the note, date and who.

## Properties

### acked\_at

> **acked\_at**: `Date`

---

### acked\_by

> **acked\_by**: `string`

`user:<id>` or `ops_token:<id>`.

---

### id

> **id**: `string`

---

### kind

> **kind**: `"zap"` \| `"testssl"` \| `"nmap"` \| `"trivy"` \| `"canary"`

---

### note

> **note**: `string`

Why it's accepted.

---

### rule

> **rule**: `string`

The finding's `rule`.

---

### target

> **target**: `string`

The scan's target, as its reports name it.

---

### until

> **until**: `Date`

When it lapses and the finding counts again.
