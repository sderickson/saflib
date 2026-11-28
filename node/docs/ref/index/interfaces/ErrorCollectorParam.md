[**@saflib/node**](../../index.md)

---

# Interface: ErrorCollectorParam

Parameters provided to error collectors.

## Properties

### error

> **error**: `Error`

---

### extra

> **extra**: `Record`\<`string`, `unknown`\>

---

### fingerprint?

> `optional` **fingerprint?**: `string`

See [ErrorReportOptions.fingerprint](ErrorReportOptions.md#fingerprint).

---

### level

> **level**: [`ErrorLevels`](../type-aliases/ErrorLevels.md)

---

### tags

> **tags**: `Record`\<`string`, `string` \| `undefined`\>

---

### user?

> `optional` **user?**: `object`

#### id

> **id**: `string`

#### ip\_address?

> `optional` **ip\_address?**: `string`
