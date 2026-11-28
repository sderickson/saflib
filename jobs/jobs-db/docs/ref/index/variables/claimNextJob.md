[**@saflib/jobs-db**](../../index.md)

---

# Variable: claimNextJob

> `const` **claimNextJob**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \} \| `null`, `never`\>\>

Atomically claim the highest-priority eligible job.

Eligibility: `pending`/`retrying`, `run_at <= now`, and no other `running`
job sharing a non-null `concurrency_key`. Sets `running`, `started_at`,
`heartbeat_at`, increments `attempt`. Returns the claimed row, or `null`.

## Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `dbKey`   | `symbol`             |
| `params`  | `ClaimNextJobParams` |

## Returns

`Promise`\<`ReturnsError`\<\{ `attempt`: `number`; `authority`: [`JobAuthority`](../type-aliases/JobAuthority.md); `concurrency_key`: `string` \| `null`; `created_at`: `Date`; `dedupe_key`: `string` \| `null`; `enqueued_by_operation_id`: `string`; `finished_at`: `Date` \| `null`; `heartbeat_at`: `Date` \| `null`; `id`: `string`; `max_attempts`: `number`; `operation_id`: `string`; `original_request_id`: `string`; `parent_job_id`: `string` \| `null`; `priority`: `number`; `request`: [`JobRequest`](../interfaces/JobRequest.md); `result`: [`JobResult`](../interfaces/JobResult.md) \| `null`; `run_at`: `Date`; `started_at`: `Date` \| `null`; `status`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `updated_at`: `Date`; `user_id`: `string`; \} \| `null`, `never`\>\>
