[**@saflib/errors-db**](../../index.md)

---

# Function: pruneIssues()

> **pruneIssues**(`dbKey`, `options?`): `object`

Drop hourly counts older than `countsDays` (default 30), and closed issues
(resolved/ignored) not seen for `closedDays` (default 90) with their data.
Open and regressed issues are kept regardless of age.

## Parameters

| Parameter             | Type                                                    |
| --------------------- | ------------------------------------------------------- |
| `dbKey`               | `symbol`                                                |
| `options?`            | \{ `closedDays?`: `number`; `countsDays?`: `number`; \} |
| `options.closedDays?` | `number`                                                |
| `options.countsDays?` | `number`                                                |

## Returns

`object`

### counts

> **counts**: `number`

### groups

> **groups**: `number`
