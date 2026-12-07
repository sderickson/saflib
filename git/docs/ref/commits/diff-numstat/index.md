[**@saflib/git**](../../index.md)

---

# commits/diff-numstat

## Interfaces

| Interface                              | Description |
| -------------------------------------- | ----------- |
| [GitNumstat](interfaces/GitNumstat.md) | -           |

## Functions

| Function                                    | Description                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [diffNumstat](functions/diffNumstat.md)     | Lines added and removed per file from `fromRef` to `toRef`, with renames detected (`git diff --numstat -z -M`). One git call for the whole diff. |
| [parseNumstatZ](functions/parseNumstatZ.md) | `-z` numstat: `added\tremoved\tpath\0`, or for a rename `added\tremoved\t\0old\0new\0`.                                                          |
