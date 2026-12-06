[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useCheckout()

> **useCheckout**(`subdomain`, `compare_ref?`, `head_ref?`): `UseQueryReturnType`\<\{ `analyzed`: `boolean`; `authored_at`: `string`; `branch`: `string` \| `null`; `compare?`: \{ `against_ref`: `string`; `merge_base_analyzed`: `boolean`; `merge_base_authored_at`: `string`; `merge_base_hash`: `string`; `merge_base_message`: `string`; `renames`: `object`[]; \}; `compare_candidates`: `string`[]; `github_repo?`: `string`; `hash`: `string`; `message`: `string`; `packages`: `object`[]; `product_root`: `string`; \}, `TanstackError`\>

## Parameters

| Parameter      | Type                                          | Default value | Description                                                        |
| -------------- | --------------------------------------------- | ------------- | ------------------------------------------------------------------ |
| `subdomain`    | `string`                                      | `undefined`   | -                                                                  |
| `compare_ref?` | `MaybeRefOrGetter`\<`string` \| `undefined`\> | `undefined`   | -                                                                  |
| `head_ref?`    | `MaybeRefOrGetter`\<`string` \| `undefined`\> | `undefined`   | Report on this commit instead of HEAD (a run's `completion_hash`). |

## Returns

`UseQueryReturnType`\<\{ `analyzed`: `boolean`; `authored_at`: `string`; `branch`: `string` \| `null`; `compare?`: \{ `against_ref`: `string`; `merge_base_analyzed`: `boolean`; `merge_base_authored_at`: `string`; `merge_base_hash`: `string`; `merge_base_message`: `string`; `renames`: `object`[]; \}; `compare_candidates`: `string`[]; `github_repo?`: `string`; `hash`: `string`; `message`: `string`; `packages`: `object`[]; `product_root`: `string`; \}, `TanstackError`\>
