[**@saflib/email-service**](../index.md)

---

# Type Alias: EmailOptions

> **EmailOptions** = `object`

Options for sending a transactional email.

## Extended by

- [`SentEmail`](../interfaces/SentEmail.md)

## Properties

### attachments?

> `optional` **attachments?**: readonly `Record`\<`string`, `unknown`\>[]

---

### bcc?

> `optional` **bcc?**: [`EmailAddress`](EmailAddress.md) \| [`EmailAddress`](EmailAddress.md)[]

---

### cc?

> `optional` **cc?**: [`EmailAddress`](EmailAddress.md) \| [`EmailAddress`](EmailAddress.md)[]

---

### from?

> `optional` **from?**: [`EmailAddress`](EmailAddress.md)

---

### html?

> `optional` **html?**: `string` \| `Buffer`

---

### reply\_to?

> `optional` **reply\_to?**: [`EmailAddress`](EmailAddress.md) \| [`EmailAddress`](EmailAddress.md)[]

---

### subject?

> `optional` **subject?**: `string`

---

### text?

> `optional` **text?**: `string` \| `Buffer`

---

### to?

> `optional` **to?**: [`EmailAddress`](EmailAddress.md) \| [`EmailAddress`](EmailAddress.md)[]
