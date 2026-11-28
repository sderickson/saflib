[**@saflib/dev-site-vue**](../index.md)

---

# Interface: TestTreeNode

## Properties

### change?

> `optional` **change?**: `"added"` \| `"removed"` \| `"modified"` \| `"moved"`

Present in Checkout compare mode.

---

### children

> **children**: `TestTreeNode`[]

---

### id

> **id**: `string`

---

### kind

> **kind**: [`TestTreeNodeKind`](../type-aliases/TestTreeNodeKind.md)

---

### label

> **label**: `string`

---

### sourcePath?

> `optional` **sourcePath?**: `string`

Repo-relative path for file nodes (opens in IDE/GitHub).

---

### subject\_confidence?

> `optional` **subject\_confidence?**: `"adjacent"` \| `"package"`

---

### subject\_docstring?

> `optional` **subject\_docstring?**: `string`

---

### subject\_file\_path?

> `optional` **subject\_file\_path?**: `string`

---

### subject\_name?

> `optional` **subject\_name?**: `string`

Linked export — only attached to matching suite nodes.

---

### subject\_signature?

> `optional` **subject\_signature?**: `string`

---

### used\_by?

> `optional` **used\_by?**: `object`[]

Packages/files that import the subject.
Rendered under signature/doc on suite cards.

#### file\_path

> **file\_path**: `string`

#### package\_name

> **package\_name**: `string`

#### repo\_path

> **repo\_path**: `string`
