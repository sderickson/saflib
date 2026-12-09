[**@saflib/support-db**](../../index.md)

---

# Interface: SupportTicketEntity

A support request a signed-in user filed.

## Properties

### assignee\_user\_id

> **assignee\_user\_id**: `string` \| `null`

Kratos identity id of the site admin it's assigned to, if any.

---

### closed\_by

> **closed\_by**: `"user"` \| `"staff"` \| `"auto"` \| `null`

Set when closed; cleared when reopened.

---

### created\_at

> **created\_at**: `Date`

---

### email\_updates

> **email\_updates**: `boolean`

Whether the user gets an email when staff reply (and before auto-close).

---

### id

> **id**: `string`

---

### last\_staff\_message\_at

> **last\_staff\_message\_at**: `Date` \| `null`

---

### last\_user\_message\_at

> **last\_user\_message\_at**: `Date` \| `null`

---

### reminder\_sent\_at

> **reminder\_sent\_at**: `Date` \| `null`

When the auto-close reminder went out; cleared when the user replies.

---

### status

> **status**: `"open"` \| `"waiting_on_user"` \| `"closed"`

---

### subject

> **subject**: `string`

---

### updated\_at

> **updated\_at**: `Date`

---

### user\_id

> **user\_id**: `string`

Kratos identity id of the user who filed it.

---

### user\_read\_at

> **user\_read\_at**: `Date` \| `null`

When the user last opened the ticket; a staff reply after it is unread.
