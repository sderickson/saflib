[**@saflib/ops-http**](../../index.md)

---

# Interface: RuntimeComponent

A runtime pin that ages out on its own (no lockfile entry, no Renovate PR in the image).

## Properties

### cycle

> **cycle**: `string`

Release line: Node's major, Debian's major, Alpine's major.minor.

---

### eol

> **eol**: `string` \| `null`

End of security support (YYYY-MM-DD), or null if unknown or not announced.

---

### eol\_soon

> **eol\_soon**: `boolean`

EOL is past or within `RUNTIME_EOL_WARNING_DAYS`.

---

### latest\_in\_cycle

> **latest\_in\_cycle**: `string` \| `null`

Newest release in this cycle, if known.

---

### name

> **name**: `string`

endoflife.date product: nodejs, debian, alpine-linux, ubuntu.

---

### scope

> **scope**: `"image"` \| `"host"`

`image`: Node and the container's base OS; `host`: the server's OS.

---

### version

> **version**: `string`
