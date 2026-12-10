[**@saflib/support-db**](../../../../index.md)

---

# Interface: AddMessageParams

A message to add, and the status the ticket moves to with it.

## Properties

### authorKind

> **authorKind**: `"user"` \| `"staff"`

---

### authorUserId

> **authorUserId**: `string`

Kratos identity id of the user or staff member.

---

### body

> **body**: `string`

---

### status

> **status**: `"open"` \| `"waiting_on_user"` \| `"closed"`

The ticket's status afterwards. A user reply is `open`; a staff reply is
usually `waiting_on_user`. `closed` records the author kind as `closed_by`.

---

### ticketId

> **ticketId**: `string`
