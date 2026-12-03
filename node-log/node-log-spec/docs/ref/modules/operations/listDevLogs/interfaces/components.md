[**@saflib/node-log-spec**](../../../../index.md)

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

#### dev-log-entry

> **dev-log-entry**: `object`

##### Description

A single Winston log entry captured in the in-memory dev ring buffer.

##### dev-log-entry.id

> **id**: `number`

###### Description

Monotonic id for SSE Last-Event-ID / ?after= pagination.

##### dev-log-entry.level

> **level**: `string`

##### dev-log-entry.message

> **message**: `string`

##### dev-log-entry.meta?

> `optional` **meta?**: `unknown`

###### Description

Extra Winston metadata (JSON-serializable snapshot).

##### dev-log-entry.operation\_name?

> `optional` **operation\_name?**: `string`

##### dev-log-entry.req\_id?

> `optional` **req\_id?**: `string`

##### dev-log-entry.service\_name?

> `optional` **service\_name?**: `string`

##### dev-log-entry.subsystem\_name?

> `optional` **subsystem\_name?**: `string`

##### dev-log-entry.timestamp?

> `optional` **timestamp?**: `string`

#### DevLogEntry

> **DevLogEntry**: `object`

##### DevLogEntry.id

> **id**: `number`

###### Description

Monotonic id for SSE Last-Event-ID / ?after= pagination.

##### DevLogEntry.level

> **level**: `string`

##### DevLogEntry.message

> **message**: `string`

##### DevLogEntry.meta?

> `optional` **meta?**: `unknown`

###### Description

Extra Winston metadata (JSON-serializable snapshot).

##### DevLogEntry.operation\_name?

> `optional` **operation\_name?**: `string`

##### DevLogEntry.req\_id?

> `optional` **req\_id?**: `string`

##### DevLogEntry.service\_name?

> `optional` **service\_name?**: `string`

##### DevLogEntry.subsystem\_name?

> `optional` **subsystem\_name?**: `string`

##### DevLogEntry.timestamp?

> `optional` **timestamp?**: `string`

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
