[**@saflib/review**](../../../index.md)

---

# Interface: SideInput

## Properties

### directory

> **directory**: `string`

Repo-relative package directory.

---

### facts

> **facts**: `Map`\<`string`, `FileSpecialty`\>

Parsed facts for the package's source files, by path.

---

### files

> **files**: `Map`\<`string`, `string`\>

Repo-relative path → blob hash, for every file in the package.

---

### json

> **json**: `Record`\<`string`, `unknown`\>

---

### package\_name

> **package\_name**: `string`

---

### readTexts

> **readTexts**: (`paths`) => `Map`\<`string`, `string`\>

Reads file texts (YAML, SQL) at this commit, by repo-relative path.

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `paths`   | `string`[] |

#### Returns

`Map`\<`string`, `string`\>
