[**@saflib/deploy-cli**](../index.md)

---

# Function: remotePayload()

> **remotePayload**(`config`, `script`, `extraEnv`): `string`

What's piped to `ssh <host> 'bash -s'`: an optional `sudo -i` (unless
`REMOTE_SUDO=0` in env.remote), every env.remote value exported (compose
interpolates `$CONTAINER_REGISTRY`), `SUDO` for non-docker root steps,
`docker_cmd` for docker/compose (sudo passes `CONTAINER_REGISTRY`,
`SAF_COLOR` and `SAF_DATA_DIR` through, for compose to interpolate),
then the script.

## Parameters

| Parameter  | Type                                            |
| ---------- | ----------------------------------------------- |
| `config`   | [`DeployConfig`](../interfaces/DeployConfig.md) |
| `script`   | `string`                                        |
| `extraEnv` | `Record`\<`string`, `string`\>                  |

## Returns

`string`
