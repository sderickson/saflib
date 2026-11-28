[**@saflib/node-log-db**](../../index.md)

---

# Interface: LogTemplate

A normalized message shape. A template first seen recently is a "new
behavior" worth a look.

## Properties

### count

> **count**: `number`

Lines seen since the template was first recorded.

---

### first\_seen

> **first\_seen**: `Date`

---

### hash

> **hash**: `string`

---

### last\_seen

> **last\_seen**: `Date`

---

### level

> **level**: `string`

Level of the first line seen with this template.

---

### service\_name

> **service\_name**: `string` \| `null`

---

### template

> **template**: `string`
