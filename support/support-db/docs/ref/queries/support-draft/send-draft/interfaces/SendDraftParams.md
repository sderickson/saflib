[**@saflib/support-db**](../../../../index.md)

---

# Interface: SendDraftParams

A pending draft to send, as staff edited it.

## Properties

### body

> **body**: `string`

The reply as sent (staff may have edited the draft).

---

### draftId

> **draftId**: `string`

---

### staffUserId

> **staffUserId**: `string`

Kratos id of the site admin sending it.

---

### status

> **status**: `"open"` \| `"waiting_on_user"` \| `"closed"`

The ticket's status afterwards; usually `waiting_on_user`.

---

### ticketId

> **ticketId**: `string`
