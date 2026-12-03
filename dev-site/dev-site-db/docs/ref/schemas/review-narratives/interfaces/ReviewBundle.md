[**@saflib/dev-site-db**](../../../index.md)

---

# Interface: ReviewBundle

A group of commits with one purpose: a feature, a fix, a refactoring or upkeep.

## Properties

### commits

> **commits**: `string`[]

Full commit hashes, oldest first.

---

### kind

> **kind**: `"feature"` \| `"fix"` \| `"refactor"` \| `"chore"`

---

### questions?

> `optional` **questions?**: [`ReviewQuestionDefinition`](ReviewQuestionDefinition.md)[]

Questions for the reviewer (absent in narratives saved before questions existed).

---

### slug

> **slug**: `string`

Stable id within the branch, e.g. `backups`.

---

### summary

> **summary**: `string`

Markdown: what it does and why, in the context of the branch.

---

### title

> **title**: `string`
