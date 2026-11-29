[**@saflib/review**](../../../index.md)

---

# Interface: PublicSurface

## Properties

### entries

> **entries**: `object`[]

Entry key → repo-relative entry file. Pattern keys keep their `*`.

#### file\_path

> **file\_path**: `string`

#### key

> **key**: `string`

---

### external

> **external**: `object`[]

Re-exports of other packages from an entry (`export * from "@saflib/x"`).

#### entry

> **entry**: `string`

#### specifier

> **specifier**: `string`

---

### symbols

> **symbols**: `Map`\<`string`, [`PublicSymbol`](PublicSymbol.md)\>

`${file_path}\0${declared name}` → how it's exposed.
