[**@saflib/node**](../../../index.md)

---

# Function: getGitHashes()

> **getGitHashes**(): [`GitHashes`](../interfaces/GitHashes.md)

The commits this process's image was built from: `{ root, saflib }` (product
repo and saflib), each with `-dirty` if the build's inputs had uncommitted
changes. Images are only rebuilt when their inputs change, so these can be
older than the deployed commit.

In a dev stack with `SAF_GIT_WORKTREE` set, reads the mounted checkout's
HEAD instead. Otherwise reads `/etc/saf/build.json`; falls back to the
`git-hashes.json` written by the deprecated `saf-git-hashes`, then to
`"unknown"`.

## Returns

[`GitHashes`](../interfaces/GitHashes.md)
