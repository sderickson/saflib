[**@saflib/docker**](../../index.md)

---

# Interface: Build

One buildable image. Identified by its build ref,
`<npm-package-name>/builds/<name>`.

## Properties

### buildName

> **buildName**: `string`

---

### dir

> **dir**: `string`

Directory holding the template and the generated `Dockerfile`.

---

### dockerfilePath

> **dockerfilePath**: `string`

---

### extraTags

> **extraTags**: `string`[]

Tags applied besides `latest` and the input tag (from `build.json`).

---

### image

> **image**: `string`

Image name (no registry, no tag). Also names the install stage dir.

---

### packageName

> **packageName**: `string`

---

### ref

> **ref**: `string`

---

### secrets

> **secrets**: `Record`\<`string`, [`BuildSecretSource`](BuildSecretSource.md)\>

BuildKit secrets this build mounts, by secret id (from `build.json`).

---

### templatePath

> **templatePath**: `string`
