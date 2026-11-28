[**@saflib/audit-db**](../../../../index.md)

---

# Type Alias: VerifyAuditChainSuccess

> **VerifyAuditChainSuccess** = \{ `branchCount`: `0`; `headHash`: `null`; `rowCount`: `0`; `tailHash`: `null`; `valid`: `true`; \} \| \{ `branchCount`: `number`; `headHash`: `string`; `rowCount`: `number`; `tailHash`: `string`; `valid`: `true`; \}

## Union Members

### Type Literal

\{ `branchCount`: `0`; `headHash`: `null`; `rowCount`: `0`; `tailHash`: `null`; `valid`: `true`; \}

---

### Type Literal

\{ `branchCount`: `number`; `headHash`: `string`; `rowCount`: `number`; `tailHash`: `string`; `valid`: `true`; \}

#### branchCount

> **branchCount**: `number`

Rows that share a parent with at least one sibling (fork duplicates).

#### headHash

> **headHash**: `string`

#### rowCount

> **rowCount**: `number`

#### tailHash

> **tailHash**: `string`

#### valid

> **valid**: `true`
