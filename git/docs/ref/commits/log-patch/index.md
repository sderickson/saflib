[**@saflib/git**](../../index.md)

---

# commits/log-patch

## Functions

| Function                          | Description                                                                                                                                                                                                                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [logPatch](functions/logPatch.md) | `git log --reverse -p -U0 -M` over `range` (e.g. `base..head`), oldest first: each commit's header in `format`, then only its changed lines (no context). One call for a whole branch. Merge commits are left out: merging main into a branch only brings in work already reviewed there. |
