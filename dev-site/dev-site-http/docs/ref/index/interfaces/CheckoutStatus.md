[**@saflib/dev-site-http**](../../index.md)

---

# Interface: CheckoutStatus

## Properties

### analyzed

> **analyzed**: `boolean`

---

### authored\_at

> **authored\_at**: `string`

---

### branch

> **branch**: `string` \| `null`

Short branch name for HEAD, or null when detached.

---

### compare?

> `optional` **compare?**: `CheckoutCompare`

---

### compare\_candidates

> **compare\_candidates**: `string`[]

---

### hash

> **hash**: `string`

---

### message

> **message**: `string`

---

### packages

> **packages**: [`CheckoutPackage`](CheckoutPackage.md)[]

---

### product\_root

> **product\_root**: `string`

Path prefix used when analyzing (e.g. `products`). Empty = whole repo.
