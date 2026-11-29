[**@saflib/node-log-db**](../../index.md)

---

# Type Alias: TemplateWithWindowCount

> **TemplateWithWindowCount** = [`LogTemplate`](../interfaces/LogTemplate.md) & `object`

## Type Declaration

### sample\_message

> **sample\_message**: `string` \| `null`

One recent line, for context.

### window\_count

> **window\_count**: `number`

Lines with this template since `since` (bounded by log retention).
