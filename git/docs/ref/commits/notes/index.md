[**@saflib/git**](../../index.md)

---

# commits/notes

## Functions

| Function                          | Description                                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [addNote](functions/addNote.md)   | Writes `message` as `commit`'s note under `refs/notes/<ref>`, replacing any earlier one. Notes annotate a commit without changing its hash. |
| [readNote](functions/readNote.md) | `commit`'s note under `refs/notes/<ref>`, or null when it has none.                                                                         |
