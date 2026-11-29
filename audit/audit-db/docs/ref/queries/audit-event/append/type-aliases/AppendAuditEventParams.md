[**@saflib/audit-db**](../../../../index.md)

---

# Type Alias: AppendAuditEventParams

> **AppendAuditEventParams** = `Omit`\<`AuditInsert`, `"prev_hash"` \| `"row_hash"` \| `"schema_version"` \| `"git_commit_root"` \| `"git_commit_saflib"` \| `"env"` \| `"details"`\> & `object`

## Type Declaration

### details?

> `optional` **details?**: `AuditInsert`\[`"details"`\]
