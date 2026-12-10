[**@saflib/vue**](../../../index.md)

---

# Function: useFetchedObjectUrl()

> **useFetchedObjectUrl**(`src`, `options?`): `object`

Fetches a file and gives it back as a `blob:` URL, for an image (or other
file) on the API's origin. The SPAs' CSP allows the API for `connect-src`
but not `img-src`, and allows `blob:`, so this shows API images without
widening any product's CSP. Refetches when `src` changes (null clears it),
ignores stale responses, and revokes each URL when it's replaced or the
component unmounts.

## Parameters

| Parameter  | Type                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `src`      | `MaybeRefOrGetter`\<`string` \| `null` \| `undefined`\>               |
| `options?` | [`FetchedObjectUrlOptions`](../interfaces/FetchedObjectUrlOptions.md) |

## Returns

### failed

> **failed**: `Ref`\<`boolean`\>

Whether the last fetch failed (a non-2xx response or a network error).

### url

> **url**: `Ref`\<`string` \| `null`\>

The `blob:` URL once loaded; null while loading, after a failure, or with no `src`.
