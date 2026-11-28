[**@saflib/jobs-db**](../../index.md)

---

# Variable: retryByIdJob

> `const` **retryByIdJob**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \}, `RetryByIdJobError`\>\>

Re-queue a dead/cancelled job as pending with a full attempt reset.
Other statuses return `JobNotRetryableError` (409-style).

## Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `dbKey`   | `symbol`             |
| `params`  | `RetryByIdJobParams` |

## Returns

`Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \}, `RetryByIdJobError`\>\>
