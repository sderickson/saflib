[**@saflib/support-db**](../../../../index.md)

---

# Interface: CreateDraftParams

A reply drafted for staff to review.

## Properties

### author

> **author**: `string`

`user:<id>` (a site admin) or `ops_token:<id>` (an agent).

---

### authorLabel

> **authorLabel**: `string` \| `null`

The ops token's name, for drafts an agent writes; null for admins.

---

### body

> **body**: `string`

---

### notes

> **notes**: `string` \| `null`

What the drafter found or wants staff to check.

---

### ticketId

> **ticketId**: `string`
