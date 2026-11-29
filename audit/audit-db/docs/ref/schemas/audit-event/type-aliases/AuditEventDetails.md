[**@saflib/audit-db**](../../../index.md)

---

# Type Alias: AuditEventDetails

> **AuditEventDetails** = \{ `duration_ms`: `number`; `method`: `string`; `operation_id?`: `string`; `path_params`: `Record`\<`string`, `string`\>; `query_params`: `Record`\<`string`, `string` \| `string`[]\>; `route_pattern`: `string`; `source`: `"http"`; `status_code`: `number`; `user_agent?`: `string`; \} \| \{ `duration_ms?`: `number`; `error?`: \{ `message`: `string`; `name`: `string`; \}; `job_name`: `string`; `phase`: `"start"` \| `"end"`; `run_id`: `string`; `source`: `"cron"`; `summary?`: `Record`\<`string`, `unknown`\>; \} \| \{ `accept_language?`: `string`; `error_reason?`: `string`; `flow_id`: `string`; `identity_id`: `string`; `methods?`: `string`[]; `source`: `"kratos"`; `stage`: `string`; `success`: `boolean`; `user_agent?`: `string`; \} \| \{ `operation`: `string`; `source`: `"system"`; `summary?`: `Record`\<`string`, `unknown`\>; \} \| \{\[`k`: `string`\]: `unknown`; `source`: `"webhook"`; \}

Stored `details` JSON (see audit-log spec). The `source` discriminator matches the
row's `source` column so archived rows remain self-describing under ATTACH.
