[**@saflib/docker**](../../index.md)

---

# Interface: BuildConfig

Optional `build.json` next to a build's `Dockerfile.template`.

## Properties

### image?

> `optional` **image?**: `string`

Overrides the derived image name (e.g. to keep a published name).

---

### secrets?

> `optional` **secrets?**: `Record`\<`string`, `string` \| [`BuildSecretSource`](BuildSecretSource.md)\>

Secret id → env var name, or `{ env, envFile }`.

---

### tags?

> `optional` **tags?**: `string`[]

Extra tags to apply and push alongside `latest` (e.g. a pinned version).
