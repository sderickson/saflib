[**@saflib/git**](../../index.md)

---

# working-tree/list-ignored

## Functions

| Function                                | Description                                                                                                                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [listIgnored](functions/listIgnored.md) | Untracked files under `paths` (repo-relative) that git ignores. Wholly ignored directories collapse to a single entry with a trailing `/` (e.g. `pkg/node_modules/`), so this stays cheap on large trees. |
