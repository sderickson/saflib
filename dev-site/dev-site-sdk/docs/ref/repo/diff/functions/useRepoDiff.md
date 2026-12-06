[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useRepoDiff()

> **useRepoDiff**(`subdomain`, `base`, `head`, `prefix`, `repo?`): `UseQueryReturnType`\<\{ `diff`: `string`; `truncated`: `boolean`; \}, `TanstackError`\>

## Parameters

| Parameter   | Type                                                    | Default value |
| ----------- | ------------------------------------------------------- | ------------- |
| `subdomain` | `string`                                                | `undefined`   |
| `base`      | `MaybeRefOrGetter`\<`string`\>                          | `undefined`   |
| `head`      | `MaybeRefOrGetter`\<`string`\>                          | `undefined`   |
| `prefix`    | `MaybeRefOrGetter`\<`string` \| `undefined`\>           | `undefined`   |
| `repo?`     | `MaybeRefOrGetter`\<`string` \| `null` \| `undefined`\> | `null`        |

## Returns

`UseQueryReturnType`\<\{ `diff`: `string`; `truncated`: `boolean`; \}, `TanstackError`\>
