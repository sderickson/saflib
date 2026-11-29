[**@saflib/audit-db**](../../index.md)

---

# Function: compress()

> **compress**(`data`, `level?`): `Promise`\<`Buffer`\<`ArrayBufferLike`\>\>

Compress with Node's built-in zstd (no native addon). Level matches the
former `@mongodb-js/zstd` default used by audit seal (19).

## Parameters

| Parameter | Type     | Default value |
| --------- | -------- | ------------- |
| `data`    | `Buffer` | `undefined`   |
| `level?`  | `number` | `19`          |

## Returns

`Promise`\<`Buffer`\<`ArrayBufferLike`\>\>
