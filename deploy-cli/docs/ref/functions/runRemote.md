[**@saflib/deploy-cli**](../index.md)

---

# Function: runRemote()

> **runRemote**(`config`, `script`, `extraEnv`): `Promise`\<`void`\>

Runs `script` on the server over ssh, with env.remote available.

## Parameters

| Parameter  | Type                                            |
| ---------- | ----------------------------------------------- |
| `config`   | [`DeployConfig`](../interfaces/DeployConfig.md) |
| `script`   | `string`                                        |
| `extraEnv` | `Record`\<`string`, `string`\>                  |

## Returns

`Promise`\<`void`\>
