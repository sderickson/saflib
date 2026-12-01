[**@saflib/workflows-db**](../../../../index.md)

---

# Type Alias: PruneHistoryWorkflowRunParams

> **PruneHistoryWorkflowRunParams** = `object`

## Properties

### logsBefore

> **logsBefore**: `Date`

Delete logs (and raw output) for finished runs last updated before this.

---

### now

> **now**: `Date`

Stamped as `logs_pruned_at`.

---

### rawBefore

> **rawBefore**: `Date`

Delete raw agent output for finished runs last updated before this.
