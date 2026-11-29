[**@saflib/ops-http**](../../index.md)

---

# Function: downloadBackup()

> **downloadBackup**(`store`, `backup`, `dest`): `Promise`\<`void`\>

Download a backup, check its hash, decompress it to `dest` and check the
result's integrity. Throws (and removes `dest`) if anything doesn't match.

## Parameters

| Parameter | Type          |
| --------- | ------------- |
| `store`   | `ObjectStore` |
| `backup`  | `OpsBackup`   |
| `dest`    | `string`      |

## Returns

`Promise`\<`void`\>
