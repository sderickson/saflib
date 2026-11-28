[**@saflib/audit-db**](../../../../index.md)

---

# Variable: appendAuditEvent

> `const` **appendAuditEvent**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `actor_user_id`: `string` \| `null`; `auth_method`: `string` \| `null`; `client_ip`: `string` \| `null`; `details`: [`AuditEventDetails`](../../../../schemas/audit-event/type-aliases/AuditEventDetails.md) \| `null`; `env`: `string`; `event_type`: `string`; `git_commit_root`: `string`; `git_commit_saflib`: `string`; `id`: `string`; `on_behalf_of_user_id`: `string` \| `null`; `outcome`: `string`; `prev_hash`: `string`; `request_id`: `string` \| `null`; `resource_id`: `string` \| `null`; `resource_type`: `string` \| `null`; `row_hash`: `string`; `schema_version`: `number`; `source`: `"http"` \| `"cron"` \| `"kratos"` \| `"system"` \| `"webhook"`; `ts`: `Date`; \}, `never`\>\>

## Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                              |
| `params`  | [`AppendAuditEventParams`](../type-aliases/AppendAuditEventParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `actor_user_id`: `string` \| `null`; `auth_method`: `string` \| `null`; `client_ip`: `string` \| `null`; `details`: [`AuditEventDetails`](../../../../schemas/audit-event/type-aliases/AuditEventDetails.md) \| `null`; `env`: `string`; `event_type`: `string`; `git_commit_root`: `string`; `git_commit_saflib`: `string`; `id`: `string`; `on_behalf_of_user_id`: `string` \| `null`; `outcome`: `string`; `prev_hash`: `string`; `request_id`: `string` \| `null`; `resource_id`: `string` \| `null`; `resource_type`: `string` \| `null`; `row_hash`: `string`; `schema_version`: `number`; `source`: `"http"` \| `"cron"` \| `"kratos"` \| `"system"` \| `"webhook"`; `ts`: `Date`; \}, `never`\>\>
