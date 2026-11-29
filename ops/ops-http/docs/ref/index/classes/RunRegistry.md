[**@saflib/ops-http**](../../index.md)

---

# Class: RunRegistry

What server probes triggered per run, for probes whose signal can't carry the tag.

## Constructors

### Constructor

> **new RunRegistry**(`ttlMs?`): `RunRegistry`

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `ttlMs?`  | `number` |

#### Returns

`RunRegistry`

## Methods

### recall()

> **recall**(`runId`, `probeId`): [`DiagnosticRef`](../type-aliases/DiagnosticRef.md) \| `undefined`

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `runId`   | `string` |
| `probeId` | `string` |

#### Returns

[`DiagnosticRef`](../type-aliases/DiagnosticRef.md) \| `undefined`

---

### remember()

> **remember**(`runId`, `probeId`, `ref`): `void`

#### Parameters

| Parameter | Type                                                |
| --------- | --------------------------------------------------- |
| `runId`   | `string`                                            |
| `probeId` | `string`                                            |
| `ref`     | [`DiagnosticRef`](../type-aliases/DiagnosticRef.md) |

#### Returns

`void`
