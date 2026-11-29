[**@saflib/jobs-spec**](../../../../index.md)

---

# Interface: components

## Properties

### headers

> **headers**: `never`

---

### parameters

> **parameters**: `never`

---

### pathItems

> **pathItems**: `never`

---

### requestBodies

> **requestBodies**: `never`

---

### responses

> **responses**: `never`

---

### schemas

> **schemas**: `object`

#### authority

> **authority**: \{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \} \| \{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \} \| \{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

##### Union Members

###### Type Literal

\{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \}

###### kind

> **kind**: `"request"`

###### Example

```ts
request
@enum {string}
```

###### request\_id

> **request\_id**: `string`

###### Description

Originating request id (e.g. X-Request-ID).

###### Example

```ts
r - abc123;
```

###### user\_id

> **user\_id**: `string`

###### Description

User who made the originating request.

###### Example

```ts
Us7k_pQ2;
```

---

###### Type Literal

\{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \}

###### kind

> **kind**: `"resource"`

###### Example

```ts
resource
@enum {string}
```

###### resource\_id

> **resource\_id**: `string`

###### Description

Short id of the resource row that authorized the chain.

###### Example

```ts
Ch7k_mN2;
```

###### resource\_kind

> **resource\_kind**: `string`

###### Description

Product-specific resource type for `resource_id` (e.g. `channel_subscription`, `importer`). Tells consumers which table or domain object to resolve.

###### Example

```ts
channel_subscription;
```

###### user\_id

> **user\_id**: `string`

###### Description

Owner of the resource whose authority is used.

###### Example

```ts
Us7k_pQ2;
```

---

###### Type Literal

\{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

###### cron\_job\_name

> **cron\_job\_name**: `string`

###### Description

Name of the cron job that enqueued this chain.

###### Example

```ts
recoverySweep;
```

###### kind

> **kind**: `"cron"`

###### Example

```ts
cron
@enum {string}
```

###### user\_id

> **user\_id**: `string`

###### Description

Admin who enabled the cron job (`enabled_by`).

###### Example

```ts
Us7k_pQ2;
```

##### Description

Root grant for the job chain (copied verbatim by children). Discriminated on `kind`. Wire form excludes the embedded enqueue assertion token.

#### error

> **error**: `object`

##### error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### Error

> **Error**: `object`

##### Error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### Error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### job

> **job**: `object`

##### Description

Wire form of a queued API-call job; field names match the `job` row and nested JSON. Omits internal columns (`heartbeat_at`, `updated_at`). Authority is the discriminated evidence grant without the raw enqueue assertion token (detail endpoints may return that separately as `authority_assertion`).

##### job.attempt

> **attempt**: `number`

###### Description

Number of delivery attempts consumed so far (0 before first claim).

###### Example

```ts
0;
```

##### job.authority

> **authority**: \{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \} \| \{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \} \| \{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

###### Union Members

###### Type Literal

\{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \}

###### kind

> **kind**: `"request"`

###### Example

```ts
request
@enum {string}
```

###### request\_id

> **request\_id**: `string`

###### Description

Originating request id (e.g. X-Request-ID).

###### Example

```ts
r - abc123;
```

###### user\_id

> **user\_id**: `string`

###### Description

User who made the originating request.

###### Example

```ts
Us7k_pQ2;
```

---

###### Type Literal

\{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \}

###### kind

> **kind**: `"resource"`

###### Example

```ts
resource
@enum {string}
```

###### resource\_id

> **resource\_id**: `string`

###### Description

Short id of the resource row that authorized the chain.

###### Example

```ts
Ch7k_mN2;
```

###### resource\_kind

> **resource\_kind**: `string`

###### Description

Product-specific resource type for `resource_id` (e.g. `channel_subscription`, `importer`). Tells consumers which table or domain object to resolve.

###### Example

```ts
channel_subscription;
```

###### user\_id

> **user\_id**: `string`

###### Description

Owner of the resource whose authority is used.

###### Example

```ts
Us7k_pQ2;
```

---

###### Type Literal

\{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

###### cron\_job\_name

> **cron\_job\_name**: `string`

###### Description

Name of the cron job that enqueued this chain.

###### Example

```ts
recoverySweep;
```

###### kind

> **kind**: `"cron"`

###### Example

```ts
cron
@enum {string}
```

###### user\_id

> **user\_id**: `string`

###### Description

Admin who enabled the cron job (`enabled_by`).

###### Example

```ts
Us7k_pQ2;
```

###### Description

Root grant for the job chain (copied verbatim by children). Discriminated on `kind`. Wire form excludes the embedded enqueue assertion token.

##### job.concurrency\_key

> **concurrency\_key**: `string` \| `null`

###### Description

Optional key limiting concurrency: at most one running job per key (e.g. `matter:{id}`).

###### Example

```ts
matter: demo - 1;
```

##### job.created\_at

> **created\_at**: `string`

Format: date-time

###### Description

When the job row was created.

###### Example

```ts
2026-08-06T20:59:55.000Z
```

##### job.dedupe\_key

> **dedupe\_key**: `string` \| `null`

###### Description

Optional key unique among non-terminal jobs. Re-enqueue with the same live key upserts (pushes run_at, refreshes request) and returns the existing job.

###### Example

```ts
matter:demo-1:claim
```

##### job.enqueued\_by\_operation\_id

> **enqueued\_by\_operation\_id**: `string`

###### Description

Calling operationId that enqueued this job (trigger-map edge).

###### Example

```ts
startJobsDemo;
```

##### job.finished\_at

> **finished\_at**: `string` \| `null`

Format: date-time

###### Description

When the job reached a terminal status; null while still active.

###### Example

```ts
null;
```

##### job.id

> **id**: `string`

###### Description

Short identifier for the job (from generateShortId).

###### Example

```ts
Jb3k_mN7;
```

##### job.max\_attempts

> **max\_attempts**: `number`

###### Description

Maximum delivery attempts before the job becomes dead (exhausted).

###### Example

```ts
5;
```

##### job.operation\_id

> **operation\_id**: `string`

###### Description

Target OpenAPI operationId resolved at delivery time.

###### Example

```ts
jobsDemoStepB;
```

##### job.original\_request\_id

> **original\_request\_id**: `string`

###### Description

Chain-root request id (user request / webhook X-Request-ID, or cron-tick id). Copied from parent on chained enqueues; joins audit_event.request_id.

###### Example

```ts
r - abc123;
```

##### job.parent\_job\_id

> **parent\_job\_id**: `string` \| `null`

###### Description

Short id of the job that enqueued this one, or null at the chain root.

###### Example

```ts
null;
```

##### job.priority

> **priority**: `number`

###### Description

Claim priority; higher values are claimed first. Default 0.

###### Example

```ts
0;
```

##### job.request

> **request**: `object`

###### Description

Capped request payload delivered to the target operation (serialized size ≤ 16 KB). Path params, query, and body are optional and substituted into the operation's path template / request.

###### Example

```ts
{
             *       "body": {
             *         "failures_before_success": 2
             *       }
             *     }
```

##### job.request.body?

> `optional` **body?**: `unknown`

###### Description

JSON request body for the target operation, when any.

##### job.request.path\_params?

> `optional` **path\_params?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Path template substitutions keyed by parameter name.

##### job.request.query?

> `optional` **query?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Query string parameters keyed by name.

##### job.result

> **result**: \{ `error_body?`: `string` \| `null`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `error_body?`: `string` \| `null`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`; \}

###### error\_body?

> `optional` **error\_body?**: `string` \| `null`

###### Description

Capped error response body recorded only on failure.

###### Example

```ts
{"error":"upstream timeout"}
```

###### status\_code?

> `optional` **status\_code?**: `number`

###### Description

HTTP status code from the delivery attempt, when available.

###### Example

```ts
500;
```

###### terminal\_reason?

> `optional` **terminal\_reason?**: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`

###### Description

Why the job became terminal. Null when the job succeeded or result is from a non-terminal retryable failure mid-flight.

###### Example

```ts
exhausted
@enum {string|null}
```

---

`null`

###### Description

Outcome of the latest terminal or failed attempt. Null while the job has not yet finished an attempt that records a result. `error_body` is set only on failure and capped at 8 KB.

##### job.run\_at

> **run\_at**: `string`

Format: date-time

###### Description

Earliest time the job may be claimed for delivery.

###### Example

```ts
2026-08-06T21:00:00.000Z
```

##### job.started\_at

> **started\_at**: `string` \| `null`

Format: date-time

###### Description

When the current (or last) delivery attempt started; null if never claimed.

###### Example

```ts
null;
```

##### job.status

> **status**: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`

###### Description

Lifecycle state. `pending`/`retrying` are claimable; `running` is in delivery; `succeeded`/`dead`/`cancelled` are terminal.

###### Example

```ts
pending
@enum {string}
```

##### job.user\_id

> **user\_id**: `string`

###### Description

Acting user whose authority the job runs under.

###### Example

```ts
Us7k_pQ2;
```

#### Job

> **Job**: `object`

##### Job.attempt

> **attempt**: `number`

###### Description

Number of delivery attempts consumed so far (0 before first claim).

###### Example

```ts
0;
```

##### Job.authority

> **authority**: \{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \} \| \{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \} \| \{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

###### Union Members

###### Type Literal

\{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \}

###### kind

> **kind**: `"request"`

###### Example

```ts
request
@enum {string}
```

###### request\_id

> **request\_id**: `string`

###### Description

Originating request id (e.g. X-Request-ID).

###### Example

```ts
r - abc123;
```

###### user\_id

> **user\_id**: `string`

###### Description

User who made the originating request.

###### Example

```ts
Us7k_pQ2;
```

---

###### Type Literal

\{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \}

###### kind

> **kind**: `"resource"`

###### Example

```ts
resource
@enum {string}
```

###### resource\_id

> **resource\_id**: `string`

###### Description

Short id of the resource row that authorized the chain.

###### Example

```ts
Ch7k_mN2;
```

###### resource\_kind

> **resource\_kind**: `string`

###### Description

Product-specific resource type for `resource_id` (e.g. `channel_subscription`, `importer`). Tells consumers which table or domain object to resolve.

###### Example

```ts
channel_subscription;
```

###### user\_id

> **user\_id**: `string`

###### Description

Owner of the resource whose authority is used.

###### Example

```ts
Us7k_pQ2;
```

---

###### Type Literal

\{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

###### cron\_job\_name

> **cron\_job\_name**: `string`

###### Description

Name of the cron job that enqueued this chain.

###### Example

```ts
recoverySweep;
```

###### kind

> **kind**: `"cron"`

###### Example

```ts
cron
@enum {string}
```

###### user\_id

> **user\_id**: `string`

###### Description

Admin who enabled the cron job (`enabled_by`).

###### Example

```ts
Us7k_pQ2;
```

###### Description

Root grant for the job chain (copied verbatim by children). Discriminated on `kind`. Wire form excludes the embedded enqueue assertion token.

##### Job.concurrency\_key

> **concurrency\_key**: `string` \| `null`

###### Description

Optional key limiting concurrency: at most one running job per key (e.g. `matter:{id}`).

###### Example

```ts
matter: demo - 1;
```

##### Job.created\_at

> **created\_at**: `string`

Format: date-time

###### Description

When the job row was created.

###### Example

```ts
2026-08-06T20:59:55.000Z
```

##### Job.dedupe\_key

> **dedupe\_key**: `string` \| `null`

###### Description

Optional key unique among non-terminal jobs. Re-enqueue with the same live key upserts (pushes run_at, refreshes request) and returns the existing job.

###### Example

```ts
matter:demo-1:claim
```

##### Job.enqueued\_by\_operation\_id

> **enqueued\_by\_operation\_id**: `string`

###### Description

Calling operationId that enqueued this job (trigger-map edge).

###### Example

```ts
startJobsDemo;
```

##### Job.finished\_at

> **finished\_at**: `string` \| `null`

Format: date-time

###### Description

When the job reached a terminal status; null while still active.

###### Example

```ts
null;
```

##### Job.id

> **id**: `string`

###### Description

Short identifier for the job (from generateShortId).

###### Example

```ts
Jb3k_mN7;
```

##### Job.max\_attempts

> **max\_attempts**: `number`

###### Description

Maximum delivery attempts before the job becomes dead (exhausted).

###### Example

```ts
5;
```

##### Job.operation\_id

> **operation\_id**: `string`

###### Description

Target OpenAPI operationId resolved at delivery time.

###### Example

```ts
jobsDemoStepB;
```

##### Job.original\_request\_id

> **original\_request\_id**: `string`

###### Description

Chain-root request id (user request / webhook X-Request-ID, or cron-tick id). Copied from parent on chained enqueues; joins audit_event.request_id.

###### Example

```ts
r - abc123;
```

##### Job.parent\_job\_id

> **parent\_job\_id**: `string` \| `null`

###### Description

Short id of the job that enqueued this one, or null at the chain root.

###### Example

```ts
null;
```

##### Job.priority

> **priority**: `number`

###### Description

Claim priority; higher values are claimed first. Default 0.

###### Example

```ts
0;
```

##### Job.request

> **request**: `object`

###### Description

Capped request payload delivered to the target operation (serialized size ≤ 16 KB). Path params, query, and body are optional and substituted into the operation's path template / request.

###### Example

```ts
{
             *       "body": {
             *         "failures_before_success": 2
             *       }
             *     }
```

##### Job.request.body?

> `optional` **body?**: `unknown`

###### Description

JSON request body for the target operation, when any.

##### Job.request.path\_params?

> `optional` **path\_params?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Path template substitutions keyed by parameter name.

##### Job.request.query?

> `optional` **query?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Query string parameters keyed by name.

##### Job.result

> **result**: \{ `error_body?`: `string` \| `null`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `error_body?`: `string` \| `null`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`; \}

###### error\_body?

> `optional` **error\_body?**: `string` \| `null`

###### Description

Capped error response body recorded only on failure.

###### Example

```ts
{"error":"upstream timeout"}
```

###### status\_code?

> `optional` **status\_code?**: `number`

###### Description

HTTP status code from the delivery attempt, when available.

###### Example

```ts
500;
```

###### terminal\_reason?

> `optional` **terminal\_reason?**: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`

###### Description

Why the job became terminal. Null when the job succeeded or result is from a non-terminal retryable failure mid-flight.

###### Example

```ts
exhausted
@enum {string|null}
```

---

`null`

###### Description

Outcome of the latest terminal or failed attempt. Null while the job has not yet finished an attempt that records a result. `error_body` is set only on failure and capped at 8 KB.

##### Job.run\_at

> **run\_at**: `string`

Format: date-time

###### Description

Earliest time the job may be claimed for delivery.

###### Example

```ts
2026-08-06T21:00:00.000Z
```

##### Job.started\_at

> **started\_at**: `string` \| `null`

Format: date-time

###### Description

When the current (or last) delivery attempt started; null if never claimed.

###### Example

```ts
null;
```

##### Job.status

> **status**: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`

###### Description

Lifecycle state. `pending`/`retrying` are claimable; `running` is in delivery; `succeeded`/`dead`/`cancelled` are terminal.

###### Example

```ts
pending
@enum {string}
```

##### Job.user\_id

> **user\_id**: `string`

###### Description

Acting user whose authority the job runs under.

###### Example

```ts
Us7k_pQ2;
```

#### operation\_id

> **operation\_id**: `string`

##### Description

Target OpenAPI operationId resolved at delivery time.

##### Example

```ts
jobsDemoStepB;
```

#### original\_request\_id

> **original\_request\_id**: `string`

##### Description

Chain-root request id (user request / webhook X-Request-ID, or cron-tick id). Copied from parent on chained enqueues; joins audit_event.request_id.

##### Example

```ts
r - abc123;
```

#### request

> **request**: `object`

##### Description

Capped request payload delivered to the target operation (serialized size ≤ 16 KB). Path params, query, and body are optional and substituted into the operation's path template / request.

##### Example

```ts
{
         *       "body": {
         *         "failures_before_success": 2
         *       }
         *     }
```

##### request.body?

> `optional` **body?**: `unknown`

###### Description

JSON request body for the target operation, when any.

##### request.path\_params?

> `optional` **path\_params?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Path template substitutions keyed by parameter name.

##### request.query?

> `optional` **query?**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Query string parameters keyed by name.

#### status

> **status**: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`

##### Description

Lifecycle state. `pending`/`retrying` are claimable; `running` is in delivery; `succeeded`/`dead`/`cancelled` are terminal.

##### Example

```ts
pending
@enum {string}
```

#### user\_id

> **user\_id**: `string`

##### Description

Acting user whose authority the job runs under.

##### Example

```ts
Us7k_pQ2;
```
