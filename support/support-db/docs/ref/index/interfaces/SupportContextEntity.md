[**@saflib/support-db**](../../index.md)

---

# Interface: SupportContextEntity

What the app attached when the ticket was filed: the same object the
support dialog showed the user. One row per ticket, written with it.

## Properties

### created\_at

> **created\_at**: `Date`

---

### defaults

> **defaults**: [`SupportContextValues`](../type-aliases/SupportContextValues.md)

Collected by the support library: route, app version, browser, viewport, locale, time zone.

---

### product

> **product**: [`SupportContextValues`](../type-aliases/SupportContextValues.md)

Added by the product, app-wide or by the page the user was on.

---

### ticket\_id

> **ticket\_id**: `string`
