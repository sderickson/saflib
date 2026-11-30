[**@saflib/docker**](../../index.md)

---

# Function: computeBuildInputs()

> **computeBuildInputs**(`build`, `options`, `memo?`, `visiting?`): [`BuildInputs`](../interfaces/BuildInputs.md)

Computes every input of `build` and its input hash. Expects the build's
`Dockerfile` (and `.saf-docker/stage/`) to already be generated.

Inputs: each context source the Dockerfile copies (hashed by git when
git can see it, from disk otherwise — e.g. the staged install manifests),
the generated Dockerfile itself (which also pins external base image
tags), the input hash of each upstream build, the platform, and
[HASH\_SCHEMA\_VERSION](../variables/HASH_SCHEMA_VERSION.md).

## Parameters

| Parameter   | Type                                                             |
| ----------- | ---------------------------------------------------------------- |
| `build`     | [`Build`](../../builds/interfaces/Build.md)                      |
| `options`   | [`ComputeInputsOptions`](../interfaces/ComputeInputsOptions.md)  |
| `memo?`     | `Map`\<`string`, [`BuildInputs`](../interfaces/BuildInputs.md)\> |
| `visiting?` | `Set`\<`string`\>                                                |

## Returns

[`BuildInputs`](../interfaces/BuildInputs.md)
