[**@saflib/node**](../../index.md)

---

# Function: runWithOperationName()

> **runWithOperationName**\<`T`\>(`operationName`, `fn`): `T`

Run `fn` in the current request context, but labelled with
`operationName`, with reporters (logger) bound to that name.

For code that runs outside the operation's own context although the
operation is known by then: the app-wide error handler, and `finish`
listeners registered by global middleware. Both run in the request's
early context, created before the route matched, whose operation is a
placeholder ("unknown-operation"). No-op without a context or a name, or
when the context already has that name.

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter       | Type                    |
| --------------- | ----------------------- |
| `operationName` | `string` \| `undefined` |
| `fn`            | () => `T`               |

## Returns

`T`
