[**@saflib/support-http**](../../../index.md)

---

# Interface: SupportAutoCloseOptions

Options for [runSupportAutoClose](../functions/runSupportAutoClose.md).

## Properties

### closeAfterDays?

> `optional` **closeAfterDays?**: `number`

Days after the reminder before closing. Default 7.

---

### dbKey

> **dbKey**: `symbol`

---

### notifier?

> `optional` **notifier?**: [`SupportNotifier`](../../notifier/interfaces/SupportNotifier.md)

Tells users about the reminder and the close; omit and nobody is told.

---

### now?

> `optional` **now?**: `Date`

---

### remindAfterDays?

> `optional` **remindAfterDays?**: `number`

Days waiting on the user before the reminder. Default 7.
