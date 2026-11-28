[**@saflib/jobs-http**](../index.md)

---

# Function: mapJobToWire()

> **mapJobToWire**(`job`): `object`

Maps a jobs-db row to the wire `Job`: date fields → ISO strings, omit
heartbeat/updated_at, and strip the embedded enqueue assertion from authority.

## Parameters

| Parameter | Type        |
| --------- | ----------- |
| `job`     | `JobEntity` |

## Returns

### attempt

> **attempt**: `number`

#### Description

Number of delivery attempts consumed so far (0 before first claim).

#### Example

```ts
0;
```

### authority

> **authority**: \{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \} \| \{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \} \| \{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

#### Union Members

##### Type Literal

\{ `kind`: `"request"`; `request_id`: `string`; `user_id`: `string`; \}

##### kind

> **kind**: `"request"`

###### Example

```ts
request
@enum {string}
```

##### request\_id

> **request\_id**: `string`

###### Description

Originating request id (e.g. X-Request-ID).

###### Example

```ts
r - abc123;
```

##### user\_id

> **user\_id**: `string`

###### Description

User who made the originating request.

###### Example

```ts
Us7k_pQ2;
```

---

##### Type Literal

\{ `kind`: `"resource"`; `resource_id`: `string`; `resource_kind`: `string`; `user_id`: `string`; \}

##### kind

> **kind**: `"resource"`

###### Example

```ts
resource
@enum {string}
```

##### resource\_id

> **resource\_id**: `string`

###### Description

Short id of the resource row that authorized the chain.

###### Example

```ts
Ch7k_mN2;
```

##### resource\_kind

> **resource\_kind**: `string`

###### Description

Product-specific resource type for `resource_id` (e.g. `channel_subscription`, `importer`). Tells consumers which table or domain object to resolve.

###### Example

```ts
channel_subscription;
```

##### user\_id

> **user\_id**: `string`

###### Description

Owner of the resource whose authority is used.

###### Example

```ts
Us7k_pQ2;
```

---

##### Type Literal

\{ `cron_job_name`: `string`; `kind`: `"cron"`; `user_id`: `string`; \}

##### cron\_job\_name

> **cron\_job\_name**: `string`

###### Description

Name of the cron job that enqueued this chain.

###### Example

```ts
recoverySweep;
```

##### kind

> **kind**: `"cron"`

###### Example

```ts
cron
@enum {string}
```

##### user\_id

> **user\_id**: `string`

###### Description

Admin who enabled the cron job (`enabled_by`).

###### Example

```ts
Us7k_pQ2;
```

#### Description

Root grant for the job chain (copied verbatim by children). Discriminated on `kind`. Wire form excludes the embedded enqueue assertion token.

### concurrency\_key

> **concurrency\_key**: `string` \| `null`

#### Description

Optional key limiting concurrency: at most one running job per key (e.g. `matter:{id}`).

#### Example

```ts
matter: demo - 1;
```

### created\_at

> **created\_at**: `string`

Format: date-time

#### Description

When the job row was created.

#### Example

```ts
2026-08-06T20:59:55.000Z
```

### dedupe\_key

> **dedupe\_key**: `string` \| `null`

#### Description

Optional key unique among non-terminal jobs. Re-enqueue with the same live key upserts (pushes run_at, refreshes request) and returns the existing job.

#### Example

```ts
matter:demo-1:claim
```

### enqueued\_by\_operation\_id

> **enqueued\_by\_operation\_id**: `string`

#### Description

Calling operationId that enqueued this job (trigger-map edge).

#### Example

```ts
startJobsDemo;
```

### finished\_at

> **finished\_at**: `string` \| `null`

Format: date-time

#### Description

When the job reached a terminal status; null while still active.

#### Example

```ts
null;
```

### id

> **id**: `string`

#### Description

Short identifier for the job (from generateShortId).

#### Example

```ts
Jb3k_mN7;
```

### max\_attempts

> **max\_attempts**: `number`

#### Description

Maximum delivery attempts before the job becomes dead (exhausted).

#### Example

```ts
5;
```

### operation\_id

> **operation\_id**: `string`

#### Description

Target OpenAPI operationId resolved at delivery time.

#### Example

```ts
jobsDemoStepB;
```

### original\_request\_id

> **original\_request\_id**: `string`

#### Description

Chain-root request id (user request / webhook X-Request-ID, or cron-tick id). Copied from parent on chained enqueues; joins audit_event.request_id.

#### Example

```ts
r - abc123;
```

### parent\_job\_id

> **parent\_job\_id**: `string` \| `null`

#### Description

Short id of the job that enqueued this one, or null at the chain root.

#### Example

```ts
null;
```

### priority

> **priority**: `number`

#### Description

Claim priority; higher values are claimed first. Default 0.

#### Example

```ts
0;
```

### request

> **request**: `object`

#### Description

Capped request payload delivered to the target operation (serialized size ≤ 16 KB). Path params, query, and body are optional and substituted into the operation's path template / request.

#### Example

```ts
{
             *       "body": {
             *         "failures_before_success": 2
             *       }
             *     }
```

#### request.body?

> `optional` **body?**: `unknown`

##### Description

JSON request body for the target operation, when any.

#### request.path\_params?

> `optional` **path\_params?**: `object`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### Description

Path template substitutions keyed by parameter name.

#### request.query?

> `optional` **query?**: `object`

##### Index Signature

\[`key`: `string`\]: `unknown`

##### Description

Query string parameters keyed by name.

### result

> **result**: \{ `error_body?`: `string` \| `null`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`; \} \| `null`

#### Union Members

##### Type Literal

\{ `error_body?`: `string` \| `null`; `status_code?`: `number`; `terminal_reason?`: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`; \}

##### error\_body?

> `optional` **error\_body?**: `string` \| `null`

###### Description

Capped error response body recorded only on failure.

###### Example

```ts
{"error":"upstream timeout"}
```

##### status\_code?

> `optional` **status\_code?**: `number`

###### Description

HTTP status code from the delivery attempt, when available.

###### Example

```ts
500;
```

##### terminal\_reason?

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

#### Description

Outcome of the latest terminal or failed attempt. Null while the job has not yet finished an attempt that records a result. `error_body` is set only on failure and capped at 8 KB.

### run\_at

> **run\_at**: `string`

Format: date-time

#### Description

Earliest time the job may be claimed for delivery.

#### Example

```ts
2026-08-06T21:00:00.000Z
```

### started\_at

> **started\_at**: `string` \| `null`

Format: date-time

#### Description

When the current (or last) delivery attempt started; null if never claimed.

#### Example

```ts
null;
```

### status

> **status**: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`

#### Description

Lifecycle state. `pending`/`retrying` are claimable; `running` is in delivery; `succeeded`/`dead`/`cancelled` are terminal.

#### Example

```ts
pending
@enum {string}
```

### user\_id

> **user\_id**: `string`

#### Description

Acting user whose authority the job runs under.

#### Example

```ts
Us7k_pQ2;
```
