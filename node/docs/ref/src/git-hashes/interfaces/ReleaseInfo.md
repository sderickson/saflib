[**@saflib/node**](../../../index.md)

---

# Interface: ReleaseInfo

The release a deploy shipped (`saf-deploy` writes `release/release.json`
into remote-assets; compose mounts it at `/etc/saf/release/`). Unlike
[BuildInfo](BuildInfo.md), it changes on every deploy, including config-only ones.

## Properties

### assets\_hash?

> `optional` **assets\_hash?**: `string`

---

### commits?

> `optional` **commits?**: `Partial`\<[`GitHashes`](GitHashes.md)\>

---

### released\_at?

> `optional` **released\_at?**: `string`
