[**@saflib/deploy-cli**](../index.md)

---

# Function: loadDeployConfig()

> **loadDeployConfig**(`deployDir`, `target`): [`DeployConfig`](../interfaces/DeployConfig.md)

Loads a deploy's settings: `env.remote`, then (for a target other than the
default) `env.remote.<target>`'s values on top. `target` defaults to
[selectedTarget](selectedTarget.md).

## Parameters

| Parameter   | Type                    |
| ----------- | ----------------------- |
| `deployDir` | `string`                |
| `target`    | `string` \| `undefined` |

## Returns

[`DeployConfig`](../interfaces/DeployConfig.md)
