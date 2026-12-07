[**@saflib/ory-kratos-sdk**](../../../../index.md)

---

# Function: useListIdentities()

> **useListIdentities**(`q`): `UseInfiniteQueryReturnType`\<`InfiniteData`\<\{ `identities`: (`object` & `object`)[]; `next_cursor`: `string`; `total`: `number`; \}, `string`\>, `TanstackError`\>

Identities matching a search, a page at a time. Primes each one's lookup cache.

## Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `q`       | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseInfiniteQueryReturnType`\<`InfiniteData`\<\{ `identities`: (`object` & `object`)[]; `next_cursor`: `string`; `total`: `number`; \}, `string`\>, `TanstackError`\>
