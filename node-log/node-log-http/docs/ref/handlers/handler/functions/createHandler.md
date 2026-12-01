[**@saflib/node-log-http**](../../../index.md)

---

# Function: createHandler()

> **createHandler**(`handler`): `RequestHandler`

Promisified Express handler. Not `@saflib/express`'s: `@saflib/node`
depends on this package (for the log buffer) and `@saflib/express` on
`@saflib/node`, so importing it here would be a cycle.

## Parameters

| Parameter | Type                                          |
| --------- | --------------------------------------------- |
| `handler` | (`req`, `res`, `next`) => `Promise`\<`void`\> |

## Returns

`RequestHandler`
