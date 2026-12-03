[**@saflib/node-metrics-spec**](../../../../index.md)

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

#### metric-snapshot

> **metric-snapshot**: `object`

##### Description

A parsed Prometheus metric series at a point in time.

##### metric-snapshot.buckets?

> `optional` **buckets?**: `object`[]

###### Description

Cumulative bucket counts for histogram series (excluding le label).

##### metric-snapshot.count?

> `optional` **count?**: `number`

###### Description

Histogram _count sample for this label set.

##### metric-snapshot.help?

> `optional` **help?**: `string`

##### metric-snapshot.labels

> **labels**: `object`

###### Index Signature

\[`key`: `string`\]: `string`

##### metric-snapshot.name

> **name**: `string`

###### Description

Metric base name (without _bucket/_sum/_count suffixes).

##### metric-snapshot.sum?

> `optional` **sum?**: `number`

###### Description

Histogram _sum sample for this label set.

##### metric-snapshot.type

> **type**: `"counter"` \| `"gauge"` \| `"histogram"`

##### metric-snapshot.value?

> `optional` **value?**: `number`

###### Description

Current value for counter or gauge series.

#### MetricSnapshot

> **MetricSnapshot**: `object`

##### MetricSnapshot.buckets?

> `optional` **buckets?**: `object`[]

###### Description

Cumulative bucket counts for histogram series (excluding le label).

##### MetricSnapshot.count?

> `optional` **count?**: `number`

###### Description

Histogram _count sample for this label set.

##### MetricSnapshot.help?

> `optional` **help?**: `string`

##### MetricSnapshot.labels

> **labels**: `object`

###### Index Signature

\[`key`: `string`\]: `string`

##### MetricSnapshot.name

> **name**: `string`

###### Description

Metric base name (without _bucket/_sum/_count suffixes).

##### MetricSnapshot.sum?

> `optional` **sum?**: `number`

###### Description

Histogram _sum sample for this label set.

##### MetricSnapshot.type

> **type**: `"counter"` \| `"gauge"` \| `"histogram"`

##### MetricSnapshot.value?

> `optional` **value?**: `number`

###### Description

Current value for counter or gauge series.
