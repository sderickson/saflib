[**@saflib/openapi**](../../index.md)

---

# Interface: OpenApiDoc

## Properties

### components?

> `optional` **components?**: `object`

#### parameters?

> `optional` **parameters?**: `Record`\<`string`, `unknown`\>

#### requestBodies?

> `optional` **requestBodies?**: `Record`\<`string`, `unknown`\>

#### responses?

> `optional` **responses?**: `Record`\<`string`, `unknown`\>

#### schemas?

> `optional` **schemas?**: `Record`\<`string`, `unknown`\>

#### securitySchemes?

> `optional` **securitySchemes?**: `Record`\<`string`, `unknown`\>

---

### info?

> `optional` **info?**: `object`

#### title?

> `optional` **title?**: `string`

#### version?

> `optional` **version?**: `string`

---

### openapi

> **openapi**: `string`

---

### paths?

> `optional` **paths?**: `Record`\<`string`, `Record`\<`string`, `unknown`\>\>

---

### security?

> `optional` **security?**: `Record`\<`string`, `string`[]\>[]

Document-wide default; folded into each operation when sliced.
