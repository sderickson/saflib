[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useBranchReview()

> **useBranchReview**(`subdomain`, `base`, `head`, `repo?`): `UseQueryReturnType`\<\{ `review`: \{ `analyzer_version`: `string`; `base`: \{ `hash`: `string`; `ref`: `string`; \}; `built_ms`: `number`; `commits`: `object`[]; `distribution`: \{ `dependencies`: `object`[]; `moves`: `object`[]; `packages_added`: `string`[]; `packages_removed`: `string`[]; \}; `head`: \{ `hash`: `string`; `ref`: `string`; \}; `packages`: `object`[]; \}; \}, `TanstackError`\>

The branch review of `head` against its fork point with `base` (built on the server, cached per commit pair).

## Parameters

| Parameter   | Type                                     | Default value |
| ----------- | ---------------------------------------- | ------------- |
| `subdomain` | `string`                                 | `undefined`   |
| `base`      | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `head`      | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `repo?`     | `MaybeRefOrGetter`\<`string` \| `null`\> | `null`        |

## Returns

`UseQueryReturnType`\<\{ `review`: \{ `analyzer_version`: `string`; `base`: \{ `hash`: `string`; `ref`: `string`; \}; `built_ms`: `number`; `commits`: `object`[]; `distribution`: \{ `dependencies`: `object`[]; `moves`: `object`[]; `packages_added`: `string`[]; `packages_removed`: `string`[]; \}; `head`: \{ `hash`: `string`; `ref`: `string`; \}; `packages`: `object`[]; \}; \}, `TanstackError`\>
