[**@saflib/docker**](../../index.md)

---

# Interface: RunImageBuildOptions

## Extends

- `BuildSelection`

## Properties

### composeFiles?

> `optional` **composeFiles?**: `string`[]

Every build whose image a service in these compose files uses.

#### Inherited from

`BuildSelection.composeFiles`

---

### concurrency?

> `optional` **concurrency?**: `number`

---

### cwd?

> `optional` **cwd?**: `string`

Resolves relative `dirs` / `composeFiles` (default: process cwd).

#### Inherited from

`BuildSelection.cwd`

---

### dirs?

> `optional` **dirs?**: `string`[]

Every build under these directories.

#### Inherited from

`BuildSelection.dirs`

---

### dryRun?

> `optional` **dryRun?**: `boolean`

---

### force?

> `optional` **force?**: `boolean`

---

### identifiers?

> `optional` **identifiers?**: `string`[]

Build refs or package names.

#### Inherited from

`BuildSelection.identifiers`

---

### keepImages?

> `optional` **keepImages?**: `number` \| `false`

After building, untag older input-tagged versions of the images this run
handled, keeping this many per image and architecture (plus the current
ones). `false` disables cleanup. Default 2.

---

### manifest?

> `optional` **manifest?**: `boolean`

False: don't publish manifest lists after a multi-arch push, and for a
single platform, push only the input tag. For CI jobs that each build
one architecture, followed by [runManifestPublish](../functions/runManifestPublish.md).

---

### platform?

> `optional` **platform?**: `string`

`native` (default), `amd64`, `arm64`, or `os/arch`; or a comma-separated
list (`amd64,arm64`) for a multi-arch build: each platform is built in
turn under its input tag only, then (when pushing) `latest` and
`build.json` tags become manifest lists of every platform's image.

---

### push?

> `optional` **push?**: `boolean`

---

### registry?

> `optional` **registry?**: `string`
