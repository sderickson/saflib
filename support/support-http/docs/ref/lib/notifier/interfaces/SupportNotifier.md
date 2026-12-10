[**@saflib/support-http**](../../../index.md)

---

# Interface: SupportNotifier

Tells people about ticket activity, by email or otherwise. Every message
is a link back to the site, never the text. The base product implements it
with its email service; omit it and nobody is told.

## Methods

### autoClosed()

> **autoClosed**(`ticket`): `Promise`\<`void`\>

The ticket closed for lack of a reply; tell them if `email_updates` is on.

#### Parameters

| Parameter | Type                  |
| --------- | --------------------- |
| `ticket`  | `SupportTicketEntity` |

#### Returns

`Promise`\<`void`\>

---

### reminder()

> **reminder**(`ticket`): `Promise`\<`void`\>

The ticket will close soon unless the user replies; tell them if `email_updates` is on.

#### Parameters

| Parameter | Type                  |
| --------- | --------------------- |
| `ticket`  | `SupportTicketEntity` |

#### Returns

`Promise`\<`void`\>

---

### staffReplied()

> **staffReplied**(`ticket`): `Promise`\<`void`\>

Staff replied; tell the user if `email_updates` is on.

#### Parameters

| Parameter | Type                  |
| --------- | --------------------- |
| `ticket`  | `SupportTicketEntity` |

#### Returns

`Promise`\<`void`\>

---

### userWrote()

> **userWrote**(`ticket`, `event`): `Promise`\<`void`\>

The user filed a ticket or replied; tell the assignee, or staff when unassigned.

#### Parameters

| Parameter | Type                       |
| --------- | -------------------------- |
| `ticket`  | `SupportTicketEntity`      |
| `event`   | `"created"` \| `"replied"` |

#### Returns

`Promise`\<`void`\>
