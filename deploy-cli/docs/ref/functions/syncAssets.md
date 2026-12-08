[**@saflib/deploy-cli**](../index.md)

---

# Function: syncAssets()

> **syncAssets**(`config`): `Promise`\<`void`\>

Uploads `remote-assets/` to `REMOTE_ASSETS_FOLDER_PATH`: zip, sftp to
`REMOTE_ZIP_PATH`, then unzip and rsync on the server (rsync keeps
directory inodes, so containers' bind mounts survive).

## Parameters

| Parameter | Type                                            |
| --------- | ----------------------------------------------- |
| `config`  | [`DeployConfig`](../interfaces/DeployConfig.md) |

## Returns

`Promise`\<`void`\>
