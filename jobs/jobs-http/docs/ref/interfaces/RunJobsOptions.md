[**@saflib/jobs-http**](../index.md)

---

# Interface: RunJobsOptions

Options for [runJobs](../functions/runJobs.md): the service options plus runtime-only hooks.

## Extends

- [`JobsServiceOptions`](JobsServiceOptions.md)

## Properties

### apiSpec

> **apiSpec**: `OpenApiDocument` \| `OpenApiDocument`[]

Bundled product OpenAPI document used to resolve operation_id → method/path
and to validate `background` tags / known ids at startup.

#### Inherited from

[`JobsServiceOptions`](JobsServiceOptions.md).[`apiSpec`](JobsServiceOptions.md#apispec)

---

### dbKey?

> `optional` **dbKey?**: `symbol`

Key for an already-connected jobs DB. Prefer this when sharing a connection
(e.g. admin router + runtime in one process).

#### Inherited from

[`JobsServiceOptions`](JobsServiceOptions.md).[`dbKey`](JobsServiceOptions.md#dbkey)

---

### dbOptions?

> `optional` **dbOptions?**: `DbOptions`

Options to connect the jobs DB when `dbKey` is not provided.

#### Inherited from

[`JobsServiceOptions`](JobsServiceOptions.md).[`dbOptions`](JobsServiceOptions.md#dboptions)

---

### operationConfig?

> `optional` **operationConfig?**: [`JobOperationConfigMap`](../type-aliases/JobOperationConfigMap.md)

Optional per-target overrides (timeout, maxAttempts).

#### Inherited from

[`JobsServiceOptions`](JobsServiceOptions.md).[`operationConfig`](JobsServiceOptions.md#operationconfig)

---

### publishChange

> **publishChange**: (`event`) => `void`

Publishes a job delivery's change event (from `createChangeEventMiddleware`)
once the job's outcome is saved, so clients that refetch on it see the
job's new status. Pass the same emitter the HTTP app's middleware uses, or
`() => {}` when the app publishes no change events. Required so an app
that mounts the middleware can't forget it: job deliveries hand their
events to the runtime, and nothing else publishes them.

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `event`   | `ChangeEvent` |

#### Returns

`void`

---

### targetSocketPath

> **targetSocketPath**: `string`

Unix socket path of the target app (M1 internal listener) for delivery.

#### Inherited from

[`JobsServiceOptions`](JobsServiceOptions.md).[`targetSocketPath`](JobsServiceOptions.md#targetsocketpath)

---

### triggerMap

> **triggerMap**: [`TriggerMap`](../type-aliases/TriggerMap.md)

Reviewed map of which operations may enqueue which operations.

#### Inherited from

[`JobsServiceOptions`](JobsServiceOptions.md).[`triggerMap`](JobsServiceOptions.md#triggermap)
