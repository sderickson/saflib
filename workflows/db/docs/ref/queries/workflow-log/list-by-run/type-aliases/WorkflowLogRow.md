[**@saflib/workflows-db**](../../../../index.md)

---

# Type Alias: WorkflowLogRow

> **WorkflowLogRow** = [`WorkflowLogEntity`](../../../../index/interfaces/WorkflowLogEntity.md) & `object`

A log row plus its insertion sequence (SQLite `rowid`). `created_at` is
only second-precision, so many rows share a timestamp — `seq` is the one
total order, and the only safe pagination cursor.

## Type Declaration

### seq

> **seq**: `number`
