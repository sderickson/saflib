[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: fetchReviewExport()

> **fetchReviewExport**(`subdomain`, `base`, `head`, `repo?`): `Promise`\<`string`\>

The branch review rendered as a PR description (what
`saf-dev-site review export` prints), fetched once when asked for.

## Parameters

| Parameter   | Type               | Default value |
| ----------- | ------------------ | ------------- |
| `subdomain` | `string`           | `undefined`   |
| `base`      | `string`           | `undefined`   |
| `head`      | `string`           | `undefined`   |
| `repo?`     | `string` \| `null` | `null`        |

## Returns

`Promise`\<`string`\>
