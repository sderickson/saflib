[**@saflib/express**](../../../index.md)

---

# Interface: CreateChangeEventMiddlewareOptions

## Properties

### emitter

> **emitter**: `ChangeEmitter`

Publishes change hints for channel subscribers.

---

### getChannelId

> **getChannelId**: (`req`) => `string` \| `null` \| `undefined`

Resolve the channel to publish on for this request (the caller
decides what a channel means and names it accordingly, e.g.
`"org:<id>"`). Return undefined/null/empty to skip publishing.

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `req`     | `Request` |

#### Returns

`string` \| `null` \| `undefined`

---

### skipOperationIds?

> `optional` **skipOperationIds?**: readonly `string`[] \| `ReadonlySet`\<`string`\>

operationIds that should never publish (e.g. noisy CSP reports).
