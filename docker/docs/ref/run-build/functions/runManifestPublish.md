[**@saflib/docker**](../../index.md)

---

# Function: runManifestPublish()

> **runManifestPublish**(`options`): `Promise`\<`boolean`\>

Publishes multi-arch moving tags (`latest`, `build.json` tags) for the
selected builds, from each platform's already-pushed input-tagged image.
Resolves false (after printing why) if any platform's image is missing.

## Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `options` | [`RunManifestPublishOptions`](../interfaces/RunManifestPublishOptions.md) & `object` |

## Returns

`Promise`\<`boolean`\>
