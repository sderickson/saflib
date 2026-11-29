[**@saflib/node**](../../index.md)

---

# src/git-hashes

## Interfaces

| Interface                                | Description                                                                                                                                                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BuildInfo](interfaces/BuildInfo.md)     | Build metadata written into images by `saf-docker build` (see `@saflib/docker` `BuildInfo`). Only the fields read here are typed.                                                                                                            |
| [GitHashes](interfaces/GitHashes.md)     | -                                                                                                                                                                                                                                            |
| [ReleaseInfo](interfaces/ReleaseInfo.md) | The release a deploy shipped (`saf-deploy` writes `release/release.json` into remote-assets; compose mounts it at `/etc/saf/release/`). Unlike [BuildInfo](interfaces/BuildInfo.md), it changes on every deploy, including config-only ones. |

## Functions

| Function                                                | Description                                                                                                                                                                                                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [getBuildInfo](functions/getBuildInfo.md)               | This image's build info (`/etc/saf/build.json`), or `undefined` outside an image built by `saf-docker build`.                                                                                                                                                      |
| [getGitHashes](functions/getGitHashes.md)               | The commits this process's image was built from: `{ root, saflib }` (product repo and saflib), each with `-dirty` if the build's inputs had uncommitted changes. Images are only rebuilt when their inputs change, so these can be older than the deployed commit. |
| [getReleaseInfo](functions/getReleaseInfo.md)           | The mounted release stamp, or `undefined` when none is mounted (dev, tests).                                                                                                                                                                                       |
| [listBuildInfos](functions/listBuildInfos.md)           | Build infos of this image and every upstream build baked into it (`/etc/saf/builds/*.json`), for diagnostics.                                                                                                                                                      |
| [readCheckoutHead](functions/readCheckoutHead.md)       | The commit checked out at `checkout`, read straight from its git files (no git binary needed): HEAD, a loose ref, or `packed-refs`.                                                                                                                                |
| [resetGitHashesCache](functions/resetGitHashesCache.md) | Clears the memoized [getGitHashes](functions/getGitHashes.md) result (for tests).                                                                                                                                                                                  |
