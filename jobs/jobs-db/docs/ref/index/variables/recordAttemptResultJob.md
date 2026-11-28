[**@saflib/jobs-db**](../../index.md)

---

# Variable: recordAttemptResultJob

> `const` **recordAttemptResultJob**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \}, `RecordAttemptResultJobError`\>\>

Record a delivery attempt outcome. Only transitions from `running`.

- `succeeded` → status succeeded, result + finished_at
- `retry` → status retrying, run_at = backoff, result recorded; or, when
  another queued row holds the same `dedupe_key`, `dead` (`exhausted`)
- `dead` → status dead, result (with terminal_reason) + finished_at

## Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `dbKey`   | `symbol`                       |
| `params`  | `RecordAttemptResultJobParams` |

## Returns

`Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \}, `RecordAttemptResultJobError`\>\>
