[**@saflib/review**](../../index.md)

---

# git/git-cache

## Functions

| Function                                        | Description                                                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [clearGitCache](functions/clearGitCache.md)     | Test hook: drop all cached trees and blobs.                                                                        |
| [listTreeCached](functions/listTreeCached.md)   | listTree over the whole repo, cached when `commitHash` is a full hash. Callers must not mutate the returned array. |
| [readBlobsCached](functions/readBlobsCached.md) | readBlobs with blob texts cached by hash; only misses reach git.                                                   |
