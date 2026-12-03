[**@saflib/audit-http**](../../../index.md)

---

# Interface: KratosActionLike

The parts of a Kratos webhook delivery (`@saflib/ory-kratos-http`'s
`KratosAction`) this needs; structural so audit doesn't depend on Kratos.

## Properties

### body

> **body**: `object`

#### flow?

> `optional` **flow?**: `object`

##### flow.active?

> `optional` **active?**: `unknown`

##### flow.id?

> `optional` **id?**: `unknown`

##### flow.request\_url?

> `optional` **request\_url?**: `unknown`

#### identity?

> `optional` **identity?**: `object`

##### identity.id?

> `optional` **id?**: `unknown`

#### request\_headers?

> `optional` **request\_headers?**: `Record`\<`string`, `string`[]\>

---

### request

> **request**: `object`

#### acceptLanguage?

> `optional` **acceptLanguage?**: `string`

#### userAgent?

> `optional` **userAgent?**: `string`
