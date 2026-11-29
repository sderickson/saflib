[**@saflib/email-service**](../index.md)

---

# Interface: SentEmail

A record of an email that was sent. Only used for mocking.

## Extends

- [`EmailOptions`](../type-aliases/EmailOptions.md)

## Properties

### attachments?

> `optional` **attachments?**: readonly `Record`\<`string`, `unknown`\>[]

#### Inherited from

`EmailOptions.attachments`

---

### bcc?

> `optional` **bcc?**: [`EmailAddress`](../type-aliases/EmailAddress.md) \| [`EmailAddress`](../type-aliases/EmailAddress.md)[]

#### Inherited from

`EmailOptions.bcc`

---

### cc?

> `optional` **cc?**: [`EmailAddress`](../type-aliases/EmailAddress.md) \| [`EmailAddress`](../type-aliases/EmailAddress.md)[]

#### Inherited from

`EmailOptions.cc`

---

### from?

> `optional` **from?**: [`EmailAddress`](../type-aliases/EmailAddress.md)

#### Inherited from

`EmailOptions.from`

---

### html?

> `optional` **html?**: `string` \| `Buffer`\<`ArrayBufferLike`\>

#### Inherited from

`EmailOptions.html`

---

### reply\_to?

> `optional` **reply\_to?**: [`EmailAddress`](../type-aliases/EmailAddress.md) \| [`EmailAddress`](../type-aliases/EmailAddress.md)[]

#### Inherited from

`EmailOptions.reply_to`

---

### subject?

> `optional` **subject?**: `string`

#### Inherited from

`EmailOptions.subject`

---

### text?

> `optional` **text?**: `string` \| `Buffer`\<`ArrayBufferLike`\>

#### Inherited from

`EmailOptions.text`

---

### time\_sent

> **time\_sent**: `number`

---

### to?

> `optional` **to?**: [`EmailAddress`](../type-aliases/EmailAddress.md) \| [`EmailAddress`](../type-aliases/EmailAddress.md)[]

#### Inherited from

`EmailOptions.to`
