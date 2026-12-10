[**@saflib/support-sdk**](../../../index.md)

---

# Function: useGetSupportTicket()

> **useGetSupportTicket**(`id`): `UseQueryReturnType`\<\{ `context`: \{ `defaults`: \{\[`key`: `string`\]: `unknown`; \}; `product`: \{\[`key`: `string`\]: `unknown`; \}; \}; `messages`: `object`[]; `ticket`: \{ `closed_by`: `"user"` \| `"staff"` \| `"auto"`; `created_at`: `string`; `email_updates`: `boolean`; `id`: `string`; `last_staff_message_at`: `string`; `last_user_message_at`: `string`; `status`: `"open"` \| `"waiting_on_user"` \| `"closed"`; `subject`: `string`; `unread`: `boolean`; `updated_at`: `string`; \}; \}, `TanstackError`\>

One of the user's tickets with its thread and the context it was filed
with. Fetching it marks it read, so the list (and unread count) refetches.

## Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `id`      | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `context`: \{ `defaults`: \{\[`key`: `string`\]: `unknown`; \}; `product`: \{\[`key`: `string`\]: `unknown`; \}; \}; `messages`: `object`[]; `ticket`: \{ `closed_by`: `"user"` \| `"staff"` \| `"auto"`; `created_at`: `string`; `email_updates`: `boolean`; `id`: `string`; `last_staff_message_at`: `string`; `last_user_message_at`: `string`; `status`: `"open"` \| `"waiting_on_user"` \| `"closed"`; `subject`: `string`; `unread`: `boolean`; `updated_at`: `string`; \}; \}, `TanstackError`\>
