[**@saflib/docker**](../../index.md)

---

# Function: runImageBuild()

> **runImageBuild**(`options`): `Promise`\<\{ `ok`: `boolean`; `results`: `BuildResult`[]; \}\>

What `saf-docker build` does, as a function other CLIs (e.g. `saf-deploy`)
can call: generate Dockerfiles, select builds, build/skip/pull/push them
with live progress, and print a summary. Resolves `false` if any build
failed or was blocked.

## Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `options` | [`RunImageBuildOptions`](../interfaces/RunImageBuildOptions.md) |

## Returns

`Promise`\<\{ `ok`: `boolean`; `results`: `BuildResult`[]; \}\>
