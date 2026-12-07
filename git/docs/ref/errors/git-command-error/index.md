[**@saflib/git**](../../index.md)

---

# errors/git-command-error

## Classes

| Class                                         | Description                                                                                                                                                                                                                          |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [GitCommandError](classes/GitCommandError.md) | Raised when a git plumbing command exits non-zero or produces unparseable output. Consumers should treat this as an expected, typed failure (missing ref, corrupt object, not a git repo, etc.) rather than an unexpected exception. |
