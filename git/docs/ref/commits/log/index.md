[**@saflib/git**](../../index.md)

---

# commits/log

## Interfaces

| Interface                              | Description                                     |
| -------------------------------------- | ----------------------------------------------- |
| [GitCommit](interfaces/GitCommit.md)   | One commit returned by [log](functions/log.md). |
| [LogOptions](interfaces/LogOptions.md) | -                                               |

## Functions

| Function                | Description                                                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [log](functions/log.md) | Walk commits on `ref` (default `HEAD`), newest first — same order as `git log`. Uses `--first-parent` so merge commits don't fan the walk out. |
