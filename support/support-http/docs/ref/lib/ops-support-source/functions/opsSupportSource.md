[**@saflib/support-http**](../../../index.md)

---

# Function: opsSupportSource()

> **opsSupportSource**(`options`): `object`

Support tickets for the ops API (`createOpsRouter({ support })`): agents
list and read tickets (user-written content under `untrusted`), draft
replies and post staff notes, recorded as `ops_token:<id>` under the
token's name. Same shape as `@saflib/ops-http`'s `OpsSupportSource`;
ops doesn't depend on support, nor support on ops.

## Parameters

| Parameter          | Type                              |
| ------------------ | --------------------------------- |
| `options`          | \{ `getDbKey`: () => `symbol`; \} |
| `options.getDbKey` | () => `symbol`                    |

## Returns

`object`

### addDraft()

> **addDraft**(`id`, `draft`, `author`): `Promise`\<\{ `body`: `string`; `created_at`: `string`; `id`: `string`; `notes`: `string` \| `null`; `status`: `"pending"` \| `"sent"` \| `"discarded"`; `ticket_id`: `string`; \} \| `null`\>

#### Parameters

| Parameter     | Type                                                              |
| ------------- | ----------------------------------------------------------------- |
| `id`          | `string`                                                          |
| `draft`       | \{ `body`: `string`; `notes`: `string` \| `null`; \}              |
| `draft.body`  | `string`                                                          |
| `draft.notes` | `string` \| `null`                                                |
| `author`      | [`OpsSupportAuthorShape`](../interfaces/OpsSupportAuthorShape.md) |

#### Returns

`Promise`\<\{ `body`: `string`; `created_at`: `string`; `id`: `string`; `notes`: `string` \| `null`; `status`: `"pending"` \| `"sent"` \| `"discarded"`; `ticket_id`: `string`; \} \| `null`\>

### addNote()

> **addNote**(`id`, `body`, `author`): `Promise`\<\{ `author`: `string`; `author_label`: `string` \| `null`; `body`: `string`; `created_at`: `string`; `id`: `string`; \} \| `null`\>

#### Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `id`      | `string`                                                          |
| `body`    | `string`                                                          |
| `author`  | [`OpsSupportAuthorShape`](../interfaces/OpsSupportAuthorShape.md) |

#### Returns

`Promise`\<\{ `author`: `string`; `author_label`: `string` \| `null`; `body`: `string`; `created_at`: `string`; `id`: `string`; \} \| `null`\>

### get()

> **get**(`id`): `Promise`\<\{ `drafts`: `object`[]; `messages`: `object`[]; `notes`: `object`[]; `ticket`: \{ `assignee_user_id`: `string` \| `null`; `created_at`: `string`; `id`: `string`; `last_staff_message_at`: `string` \| `null`; `last_user_message_at`: `string` \| `null`; `pending_drafts`: `number`; `status`: `"open"` \| `"waiting_on_user"` \| `"closed"`; `untrusted`: \{ `subject`: `string`; \}; `updated_at`: `string`; `user_id`: `string`; \}; `untrusted_context`: \{ `defaults`: `SupportContextValues`; `product`: `SupportContextValues`; \}; \} \| `null`\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |

#### Returns

`Promise`\<\{ `drafts`: `object`[]; `messages`: `object`[]; `notes`: `object`[]; `ticket`: \{ `assignee_user_id`: `string` \| `null`; `created_at`: `string`; `id`: `string`; `last_staff_message_at`: `string` \| `null`; `last_user_message_at`: `string` \| `null`; `pending_drafts`: `number`; `status`: `"open"` \| `"waiting_on_user"` \| `"closed"`; `untrusted`: \{ `subject`: `string`; \}; `updated_at`: `string`; `user_id`: `string`; \}; `untrusted_context`: \{ `defaults`: `SupportContextValues`; `product`: `SupportContextValues`; \}; \} \| `null`\>

### list()

> **list**(`params`): `Promise`\<`object`[]\>

#### Parameters

| Parameter         | Type                                                                 |
| ----------------- | -------------------------------------------------------------------- |
| `params`          | \{ `statuses`: (`"open"` \| `"waiting_on_user"` \| `"closed"`)[]; \} |
| `params.statuses` | (`"open"` \| `"waiting_on_user"` \| `"closed"`)[]                    |

#### Returns

`Promise`\<`object`[]\>
