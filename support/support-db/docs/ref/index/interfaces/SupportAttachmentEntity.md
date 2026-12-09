[**@saflib/support-db**](../../index.md)

---

# Interface: SupportAttachmentEntity

A file attached to a message (a screenshot, a PDF). The bytes live in the
support database itself, so they're backed up with the ticket and need no
other storage; sizes are capped where they're uploaded.

## Properties

### content\_type

> **content\_type**: `string`

Checked against the bytes on upload (image or PDF).

---

### created\_at

> **created\_at**: `Date`

---

### data

> **data**: `Buffer`

---

### filename

> **filename**: `string`

As the user named it; shown, never used as a path.

---

### id

> **id**: `string`

---

### message\_id

> **message\_id**: `string`

---

### size

> **size**: `number`

---

### ticket\_id

> **ticket\_id**: `string`
