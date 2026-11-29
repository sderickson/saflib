[**@saflib/vue**](../../index.md)

---

# lib/git-hash

## Interfaces

| Interface                            | Description |
| ------------------------------------ | ----------- |
| [GitHashes](interfaces/GitHashes.md) | -           |

## Functions

| Function                                  | Description                                                                                                                                                                                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [getGitHashes](functions/getGitHashes.md) | Returns the commits this client bundle's image was built from, as baked in by `@saflib/vite` `makeConfig` (from `/etc/saf/build.json`, see `saf-docker build`). Falls back to the `git-hashes.json` written by the deprecated `saf-git-hashes`, then to `"unknown"`. |
