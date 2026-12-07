[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useScan()

> **useScan**(`subdomain`): `object`

Queue scans and follow the one this component queued. When it finishes,
commit, checkout and diff queries refresh with the new snapshot.

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `subdomain` | `string` |

## Returns

`object`

### error

> **error**: `ComputedRef`\<\{ `message`: `string`; \} \| `null`\>

### isScanning

> **isScanning**: `ComputedRef`\<`boolean`\>

### job

> **job**: `ComputedRef`\<\{ `commit_hash?`: `string`; `created_at`: `string`; `error?`: `string`; `finished_at?`: `string`; `id`: `string`; `limit?`: `number`; `progress?`: \{ `commit_count`: `number`; `commit_hash`: `string`; `commit_index`: `number`; `done`: `number`; `fraction`: `number`; `phase`: `"list-files"` \| `"parse-sources"` \| `"measure-packages"` \| `"check-issues"` \| `"save"`; `phase_count`: `number`; `phase_index`: `number`; `phase_label`: `string`; `total`: `number`; \}; `result?`: \{ `failed`: `object`[]; `scanned`: `string`[]; `skipped`: `string`[]; \}; `started_at?`: `string`; `status`: `"complete"` \| `"failed"` \| `"queued"` \| `"running"`; \} \| `undefined`\>

### result

> **result**: `ComputedRef`\<\{ `failed`: `object`[]; `scanned`: `string`[]; `skipped`: `string`[]; \} \| `undefined`\>

### scan

> **scan**: (`body`) => `void`

#### Parameters

| Parameter           | Type                                                | Description                                                                                                                                                                        |
| ------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `body`              | \{ `commit_hash?`: `string`; `limit?`: `number`; \} | -                                                                                                                                                                                  |
| `body.commit_hash?` | `string`                                            | **Description** Analyze exactly this commit (if not already stored). Used by Current checkout "Scan this commit".                                                                  |
| `body.limit?`       | `number`                                            | **Description** Max new mainline commits to analyze in this job (default 1). Feature-branch tips are skipped when limit is set. Ignored when `commit_hash` is set. **Default** `1` |

#### Returns

`void`
