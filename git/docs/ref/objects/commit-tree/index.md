[**@saflib/git**](../../index.md)

---

# objects/commit-tree

## Functions

| Function                              | Description                                                                                                                                                                                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [commitTree](functions/commitTree.md) | Builds a commit object from an existing tree, without touching the working tree, the index, or any ref — the caller decides whether (and how) the result is ever referenced. Uses a fixed identity unless one is set in the environment, so it works where git has no user configured. |
