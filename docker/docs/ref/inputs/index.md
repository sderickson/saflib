[**@saflib/docker**](../index.md)

---

# inputs

## Interfaces

| Interface                                                  | Description                                                                        |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [BuildInput](interfaces/BuildInput.md)                     | -                                                                                  |
| [BuildInputs](interfaces/BuildInputs.md)                   | Everything a build's image is made from, and the hash over it that tags the image. |
| [ComputeInputsOptions](interfaces/ComputeInputsOptions.md) | Options for [computeBuildInputs](functions/computeBuildInputs.md).                 |
| [Instruction](interfaces/Instruction.md)                   | -                                                                                  |

## Type Aliases

| Type Alias                                                   | Description                                                                         |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| [BuildInputKind](type-aliases/BuildInputKind.md)             | -                                                                                   |
| [WorkingTreeHashCache](type-aliases/WorkingTreeHashCache.md) | See [ComputeInputsOptions.hashCache](interfaces/ComputeInputsOptions.md#hashcache). |

## Variables

| Variable                                                  | Description                                                                                                                                                                                                                                                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [HASH\_SCHEMA\_VERSION](variables/HASH_SCHEMA_VERSION.md) | Bump to invalidate every input hash (e.g. when what counts as an input, or how it's hashed, changes).                                                                                                                                                                              |
| [OS\_PATCH\_ARG](variables/OS_PATCH_ARG.md)               | A build arg a Dockerfile declares (`ARG SAF_OS_PATCH_WEEK`) above its `apt-get upgrade` layer to get the OS's security fixes weekly. saf-docker passes the current ISO week and counts it as an input, so that layer's cache and the image go stale after a week instead of never. |

## Functions

| Function                                                  | Description                                                                                                                                                                                                                            |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [combineInputs](functions/combineInputs.md)               | -                                                                                                                                                                                                                                      |
| [computeBuildInputs](functions/computeBuildInputs.md)     | Computes every input of `build` and its input hash. Expects the build's `Dockerfile` (and `.saf-docker/stage/`) to already be generated.                                                                                               |
| [declaresOsPatchArg](functions/declaresOsPatchArg.md)     | Whether `dockerfile` declares [OS\_PATCH\_ARG](variables/OS_PATCH_ARG.md).                                                                                                                                                             |
| [inputTag](functions/inputTag.md)                         | The tag an image built from these inputs carries.                                                                                                                                                                                      |
| [isoWeek](functions/isoWeek.md)                           | The ISO 8601 week of `date` in UTC, e.g. `2026-W49`.                                                                                                                                                                                   |
| [parseContextSources](functions/parseContextSources.md)   | Context-relative source paths of every `COPY` / `ADD` that reads from the build context (`--from` copies and heredocs are skipped). Glob sources are widened to their non-glob directory prefix; `.` becomes `""` (the whole context). |
| [parseImageReferences](functions/parseImageReferences.md) | Image references a Dockerfile pulls in (`FROM <image>`, `COPY --from=<image>`), excluding references to its own named stages and `scratch`.                                                                                            |
| [parseInstructions](functions/parseInstructions.md)       | Splits a Dockerfile into instructions, joining `` continuations.                                                                                                                                                                       |
