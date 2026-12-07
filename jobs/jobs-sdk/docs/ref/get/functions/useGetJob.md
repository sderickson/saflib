[**@saflib/jobs-sdk**](../../index.md)

---

# Function: useGetJob()

> **useGetJob**(`id`): `UseQueryReturnType`\<\{ `authority_assertion`: \{ `key_id`: `string`; `payload`: `string`; `signature`: `string`; \}; `job`: \{ `attempt`: `number`; `authority`: \{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \} \| \{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \} \| \{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}; `concurrency_key`: `string`; `created_at`: `string`; `dedupe_key`: `string`; `enqueued_by_operation_id`: `string`; `finished_at`: `string`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string`; `priority`: `number`; `request`: \{ `body?`: `unknown`; `path_params?`: \{\[`key`: `string`\]: `unknown`; \}; `query?`: \{\[`key`: `string`\]: `unknown`; \}; \}; `result`: \{ `error_body?`: `string`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"`; \}; `run_at`: `string`; `started_at`: `string`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `user_id`: `string`; \}; \}, `TanstackError`\>

One job by id; idle while there's no id.

## Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `id`      | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `authority_assertion`: \{ `key_id`: `string`; `payload`: `string`; `signature`: `string`; \}; `job`: \{ `attempt`: `number`; `authority`: \{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \} \| \{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \} \| \{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}; `concurrency_key`: `string`; `created_at`: `string`; `dedupe_key`: `string`; `enqueued_by_operation_id`: `string`; `finished_at`: `string`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string`; `priority`: `number`; `request`: \{ `body?`: `unknown`; `path_params?`: \{\[`key`: `string`\]: `unknown`; \}; `query?`: \{\[`key`: `string`\]: `unknown`; \}; \}; `result`: \{ `error_body?`: `string`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"`; \}; `run_at`: `string`; `started_at`: `string`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `user_id`: `string`; \}; \}, `TanstackError`\>
