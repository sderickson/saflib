[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsSupportSource

Where `/ops/support/*` reads and writes. The support package provides one
(`opsSupportSource` in `@saflib/support-http`); ops doesn't depend on
support. Methods return null for an unknown ticket (a 404).

## Methods

### addDraft()

> **addDraft**(`id`, `draft`, `author`): `Promise`\<\{ `body`: `string`; `created_at`: `string`; `id`: `string`; `notes`: `string` \| `null`; `status`: `"sent"` \| `"pending"` \| `"discarded"`; `ticket_id`: `string`; \} \| `null`\>

#### Parameters

| Parameter     | Type                                                 |
| ------------- | ---------------------------------------------------- |
| `id`          | `string`                                             |
| `draft`       | \{ `body`: `string`; `notes`: `string` \| `null`; \} |
| `draft.body`  | `string`                                             |
| `draft.notes` | `string` \| `null`                                   |
| `author`      | [`OpsSupportAuthor`](OpsSupportAuthor.md)            |

#### Returns

`Promise`\<\{ `body`: `string`; `created_at`: `string`; `id`: `string`; `notes`: `string` \| `null`; `status`: `"sent"` \| `"pending"` \| `"discarded"`; `ticket_id`: `string`; \} \| `null`\>

---

### addNote()

> **addNote**(`id`, `body`, `author`): `Promise`\<\{ `author`: `string`; `author_label`: `string` \| `null`; `body`: `string`; `created_at`: `string`; `id`: `string`; \} \| `null`\>

#### Parameters

| Parameter | Type                                      |
| --------- | ----------------------------------------- |
| `id`      | `string`                                  |
| `body`    | `string`                                  |
| `author`  | [`OpsSupportAuthor`](OpsSupportAuthor.md) |

#### Returns

`Promise`\<\{ `author`: `string`; `author_label`: `string` \| `null`; `body`: `string`; `created_at`: `string`; `id`: `string`; \} \| `null`\>

---

### get()

> **get**(`id`): `Promise`\<\{ `drafts`: `object`[]; `messages`: `object`[]; `notes`: `object`[]; `ticket`: \{ `assignee_user_id`: `string` \| `null`; `created_at`: `string`; `id`: `string`; `last_staff_message_at`: `string` \| `null`; `last_user_message_at`: `string` \| `null`; `pending_drafts`: `number`; `status`: `"open"` \| `"waiting_on_user"` \| `"closed"`; `untrusted`: \{ `subject`: `string`; \}; `updated_at`: `string`; `user_id`: `string`; \}; `untrusted_context`: \{ `defaults`: \{\[`key`: `string`\]: `unknown`; \}; `product`: \{\[`key`: `string`\]: `unknown`; \}; \}; \} \| `null`\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |

#### Returns

`Promise`\<\{ `drafts`: `object`[]; `messages`: `object`[]; `notes`: `object`[]; `ticket`: \{ `assignee_user_id`: `string` \| `null`; `created_at`: `string`; `id`: `string`; `last_staff_message_at`: `string` \| `null`; `last_user_message_at`: `string` \| `null`; `pending_drafts`: `number`; `status`: `"open"` \| `"waiting_on_user"` \| `"closed"`; `untrusted`: \{ `subject`: `string`; \}; `updated_at`: `string`; `user_id`: `string`; \}; `untrusted_context`: \{ `defaults`: \{\[`key`: `string`\]: `unknown`; \}; `product`: \{\[`key`: `string`\]: `unknown`; \}; \}; \} \| `null`\>

---

### list()

> **list**(`params`): `Promise`\<`object`[]\>

#### Parameters

| Parameter         | Type                                                                 |
| ----------------- | -------------------------------------------------------------------- |
| `params`          | \{ `statuses`: (`"open"` \| `"waiting_on_user"` \| `"closed"`)[]; \} |
| `params.statuses` | (`"open"` \| `"waiting_on_user"` \| `"closed"`)[]                    |

#### Returns

`Promise`\<`object`[]\>
