[**@saflib/deploy-cli**](../index.md)

---

# Function: buildProductionImages()

> **buildProductionImages**(`config`, `options`): `Promise`\<`void`\>

Builds (and with `push`, publishes) the images the production compose file
runs — and whatever they're built from — skipping anything unchanged.

## Parameters

| Parameter | Type                                            |
| --------- | ----------------------------------------------- |
| `config`  | [`DeployConfig`](../interfaces/DeployConfig.md) |
| `options` | `ImageCommandOptions` & `object`                |

## Returns

`Promise`\<`void`\>
