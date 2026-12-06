[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useReviewBundleItems()

> **useReviewBundleItems**(`subdomain`, `base`, `head`, `bundle`, `repo?`): `UseQueryReturnType`\<\{ `files`: `object`[]; `items`: `object`[]; `routes`: `object`[]; \}, `TanstackError`\>

Every change a bundle's commits made, and every file they touched (`unassigned` for commits in no bundle).

## Parameters

| Parameter   | Type                                     | Default value |
| ----------- | ---------------------------------------- | ------------- |
| `subdomain` | `string`                                 | `undefined`   |
| `base`      | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `head`      | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `bundle`    | `MaybeRefOrGetter`\<`string` \| `null`\> | `undefined`   |
| `repo?`     | `MaybeRefOrGetter`\<`string` \| `null`\> | `null`        |

## Returns

`UseQueryReturnType`\<\{ `files`: `object`[]; `items`: `object`[]; `routes`: `object`[]; \}, `TanstackError`\>
