[**@saflib/analytics-http**](../index.md)

---

# Function: productEventNames()

> **productEventNames**(`spec`, `schemaName?`): `string`[]

The event names a product declares: every `event` enum (or const) under
the spec's `ProductEvent` schema, following `$ref`s and `oneOf`/`anyOf`.
Pass the result as `allowedEvents`, so declaring an event in the spec is
what lets browsers send it.

## Parameters

| Parameter                  | Type                                                                     | Default value    |
| -------------------------- | ------------------------------------------------------------------------ | ---------------- |
| `spec`                     | \{ `components?`: \{ `schemas?`: `Record`\<`string`, `unknown`\>; \}; \} | `undefined`      |
| `spec.components?`         | \{ `schemas?`: `Record`\<`string`, `unknown`\>; \}                       | `undefined`      |
| `spec.components.schemas?` | `Record`\<`string`, `unknown`\>                                          | `undefined`      |
| `schemaName?`              | `string`                                                                 | `"ProductEvent"` |

## Returns

`string`[]
