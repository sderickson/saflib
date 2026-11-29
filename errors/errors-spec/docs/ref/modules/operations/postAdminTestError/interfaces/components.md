[**@saflib/errors-spec**](../../../../index.md)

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

#### reported-error

> **reported-error**: `object`

##### Description

A reported error stored in the in-memory ring buffer.

##### reported-error.id

> **id**: `number`

###### Description

Monotonic id for pagination.

##### reported-error.kind

> **kind**: `"client"` \| `"csp-violation"` \| `"server"` \| `"test"`

###### Description

Error category (CSP ingest, browser client, server exception, admin smoke test).

##### reported-error.message

> **message**: `string`

##### reported-error.metadata

> **metadata**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Scrubbed context (Sentry extras, CSP report, client info, etc.).

##### reported-error.source

> **source**: `string`

###### Description

Originating surface (SPA name, subsystem, browser, etc.).

##### reported-error.stack?

> `optional` **stack?**: `string`

##### reported-error.timestamp

> **timestamp**: `string`

Format: date-time

#### ReportedError

> **ReportedError**: `object`

##### ReportedError.id

> **id**: `number`

###### Description

Monotonic id for pagination.

##### ReportedError.kind

> **kind**: `"client"` \| `"csp-violation"` \| `"server"` \| `"test"`

###### Description

Error category (CSP ingest, browser client, server exception, admin smoke test).

##### ReportedError.message

> **message**: `string`

##### ReportedError.metadata

> **metadata**: `object`

###### Index Signature

\[`key`: `string`\]: `unknown`

###### Description

Scrubbed context (Sentry extras, CSP report, client info, etc.).

##### ReportedError.source

> **source**: `string`

###### Description

Originating surface (SPA name, subsystem, browser, etc.).

##### ReportedError.stack?

> `optional` **stack?**: `string`

##### ReportedError.timestamp

> **timestamp**: `string`

Format: date-time
