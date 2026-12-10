[**@saflib/base-ops**](../index.md)

---

# Function: enableBasePersistentLogs()

> **enableBasePersistentLogs**(): `void`

Persist this process's logs (redacted, searchable, retained 14 days / 512 MB)
for `GET /ops/logs`. Call once at startup, after `setServiceName`.

## Returns

`void`
