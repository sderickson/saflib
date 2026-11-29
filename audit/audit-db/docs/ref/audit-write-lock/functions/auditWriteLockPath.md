[**@saflib/audit-db**](../../index.md)

---

# Function: auditWriteLockPath()

> **auditWriteLockPath**(`dbPath`): `string`

Sentinel for cross-process serialization of audit DB writes (append +
rotation clear): beside the connected database file, so every process (and
container) sharing that file shares the lock, and it lives wherever the
database's directory is mounted.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbPath`  | `string` |

## Returns

`string`
