[**@saflib/jobs-db**](../../index.md)

---

# Variable: heartbeatJob

> `const` **heartbeatJob**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \}, `HeartbeatJobError`\>\>

Refresh `heartbeat_at` for a running job (stall detection).

## Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `dbKey`   | `symbol`             |
| `params`  | `HeartbeatJobParams` |

## Returns

`Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \}, `HeartbeatJobError`\>\>
