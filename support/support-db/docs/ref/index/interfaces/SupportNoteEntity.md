[**@saflib/support-db**](../../index.md)

---

# Interface: SupportNoteEntity

A staff-only note on a ticket: what someone found, decided or wants a
colleague to know. Site admins write them in admin; agents post them
through the ops API. Never shown to the user.

## Properties

### author

> **author**: `string`

`user:<id>` (a site admin) or `ops_token:<id>` (an agent).

---

### author\_label

> **author\_label**: `string` \| `null`

The ops token's name when it was written, so it reads right after the token is revoked.

---

### body

> **body**: `string`

---

### created\_at

> **created\_at**: `Date`

---

### id

> **id**: `string`

---

### ticket\_id

> **ticket\_id**: `string`
