[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useReviewNarrative()

> **useReviewNarrative**(`subdomain`, `base`, `head`, `repo?`): `UseQueryReturnType`\<\{ `narrative`: \{ `base`: `string`; `branch`: `string`; `bundles`: `object`[]; `markdown`: `string`; `overview`: `string`; `title`: `string`; `updated_at`: `string`; \} \| `null`; `submodules`: `string`[]; `unassigned`: `string`[]; \}, `TanstackError`\>

The branch's narrative (overview + bundles), and commits no bundle claims.

## Parameters

| Parameter   | Type                                     | Default value |
| ----------- | ---------------------------------------- | ------------- |
| `subdomain` | `string`                                 | `undefined`   |
| `base`      | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `head`      | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `repo?`     | `MaybeRefOrGetter`\<`string` \| `null`\> | `null`        |

## Returns

`UseQueryReturnType`\<\{ `narrative`: \{ `base`: `string`; `branch`: `string`; `bundles`: `object`[]; `markdown`: `string`; `overview`: `string`; `title`: `string`; `updated_at`: `string`; \} \| `null`; `submodules`: `string`[]; `unassigned`: `string`[]; \}, `TanstackError`\>
