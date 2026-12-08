[**@saflib/deploy-cli**](../index.md)

---

# Interface: DeployConfig

A product's deploy settings: the deploy package directory (holding
`env.remote` and `remote-assets/`) plus the values from `env.remote`.

## Properties

### composeFile

> **composeFile**: `string`

Absolute path of the production compose file.

---

### composeFiles

> **composeFiles**: `string`[]

Absolute paths of every compose file whose images the deploy runs.

---

### containerRegistry?

> `optional` **containerRegistry**: `string`

`CONTAINER_REGISTRY` (the process env wins, e.g. in CI).

---

### deployDir

> **deployDir**: `string`

---

### env

> **env**: `Record`\<`string`, `string`\>

Every `KEY=value` in `env.remote`, with the target's overrides (sent to
the server for remote commands).

---

### target?

> `optional` **target**: `string`

The selected target: `undefined` for the default (`env.remote` alone),
else the name whose `env.remote.<target>` overrides were layered on top.
