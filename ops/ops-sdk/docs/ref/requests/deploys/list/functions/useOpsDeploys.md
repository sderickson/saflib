[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsDeploys()

> **useOpsDeploys**(`limit?`): `UseQueryReturnType`\<\{ `boots_last_24h`: `number`; `current`: \{ `build_ref`: `string`; `built_at`: `string`; `color`: `string`; `commit_root`: `string`; `commit_saflib`: `string`; `dirty`: `boolean`; `id`: `string`; `image`: `string`; `input_hash`: `string`; `new_build`: `boolean`; `node_version`: `string`; `release_assets_hash`: `string`; `release_commit_root`: `string`; `release_commit_saflib`: `string`; `released_at`: `string`; `service_name`: `string`; `started_at`: `string`; \}; `deploys`: `object`[]; \}, `TanstackError`\>

Deploy history: new builds, newest first.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `limit?`  | `number` |

## Returns

`UseQueryReturnType`\<\{ `boots_last_24h`: `number`; `current`: \{ `build_ref`: `string`; `built_at`: `string`; `color`: `string`; `commit_root`: `string`; `commit_saflib`: `string`; `dirty`: `boolean`; `id`: `string`; `image`: `string`; `input_hash`: `string`; `new_build`: `boolean`; `node_version`: `string`; `release_assets_hash`: `string`; `release_commit_root`: `string`; `release_commit_saflib`: `string`; `released_at`: `string`; `service_name`: `string`; `started_at`: `string`; \}; `deploys`: `object`[]; \}, `TanstackError`\>
