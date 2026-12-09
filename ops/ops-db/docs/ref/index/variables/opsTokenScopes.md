[**@saflib/ops-db**](../../index.md)

---

# Variable: opsTokenScopes

> `const` **opsTokenScopes**: readonly \[`"ops:read"`, `"ops:triage"`, `"ops:alerts-ingest"`, `"ops:exchange"`, `"ops:query"`, `"ops:report"`, `"ops:logs-ingest"`, `"ops:support"`\]

`ops:read`: every GET. `ops:triage`: issue status changes and alert acks.
`ops:alerts-ingest`: only posting alerts (Alertmanager's webhook token).
`ops:exchange`: trade this token for a short-lived one (never granted to
the exchanged token itself).
`ops:query`: read-only SQL over the logs DB (broader than the curated
endpoints, so not part of `ops:read`).
`ops:report`: only posting security scan reports (a scan runner's token).
`ops:logs-ingest`: only posting platform log lines (the log shipper's token).
`ops:support`: drafting replies to support tickets and posting staff notes
on them (an agent answering support; people send the replies).
