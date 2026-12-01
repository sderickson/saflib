[**@saflib/dev-site-db**](../../../index.md)

---

# Interface: ReviewAnswerEntity

The reviewer's answer to one question in a branch's review narrative. Kept
apart from the narrative (which the author replaces as a whole), keyed by
the question's place in it.

## Properties

### answered\_at

> **answered\_at**: `Date`

---

### branch

> **branch**: `string`

---

### bundle

> **bundle**: `string`

The bundle's slug.

---

### choice

> **choice**: `string` \| `null`

The chosen option's id, for a multiple-choice question.

---

### question

> **question**: `string`

The question's id within the bundle.

---

### question\_hash

> **question\_hash**: `string`

Hash of the question as it was when answered; differs once the author changes it.

---

### text

> **text**: `string` \| `null`

Free text: the answer to a free-form question, or a note with a choice.
