[**@saflib/dev-site-db**](../../../index.md)

---

# Interface: ReviewQuestionDefinition

A question the author poses in a bundle. Multiple choice when it has
options, one of them current, so the summary describes things as they
are; free-form when it has none.

## Properties

### context

> **context**: `string`

Markdown context; empty when there's none.

---

### current\_text

> **current\_text**: `string` \| `null`

For a free-form question, how things are now once settled; null until then.

---

### id

> **id**: `string`

Stable id within the bundle.

---

### options

> **options**: [`ReviewQuestionOption`](ReviewQuestionOption.md)[]

---

### prompt

> **prompt**: `string`
