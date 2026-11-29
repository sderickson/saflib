[**@saflib/vue**](../../../index.md)

---

# Function: getGitHashes()

> **getGitHashes**(): [`GitHashes`](../interfaces/GitHashes.md)

Returns the commits this client bundle's image was built from, as baked in
by `@saflib/vite` `makeConfig` (from `/etc/saf/build.json`, see
`saf-docker build`). Falls back to the `git-hashes.json` written by the
deprecated `saf-git-hashes`, then to `"unknown"`.

## Returns

[`GitHashes`](../interfaces/GitHashes.md)
