[**@saflib/dev-site-db**](../../../index.md)

---

# Interface: ReviewCommentEntity

A reviewer's comment on one bundle (feature, fix, refactoring or chore)
of a branch's review narrative. Kept apart from the narrative, which the
author replaces as a whole, so comments outlive rewrites of it.

## Properties

### body

> **body**: `string`

Markdown.

---

### branch

> **branch**: `string`

The narrative's key: the branch, or `<submodule path>:<branch>` for a submodule's.

---

### bundle

> **bundle**: `string`

The bundle's slug.

---

### created\_at

> **created\_at**: `Date`

---

### id

> **id**: `string`
