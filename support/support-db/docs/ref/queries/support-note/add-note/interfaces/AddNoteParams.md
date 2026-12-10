[**@saflib/support-db**](../../../../index.md)

---

# Interface: AddNoteParams

A staff-only note to add to a ticket.

## Properties

### author

> **author**: `string`

`user:<id>` (a site admin) or `ops_token:<id>` (an agent).

---

### authorLabel

> **authorLabel**: `string` \| `null`

The ops token's name, for notes an agent posts; null for admins.

---

### body

> **body**: `string`

---

### ticketId

> **ticketId**: `string`
