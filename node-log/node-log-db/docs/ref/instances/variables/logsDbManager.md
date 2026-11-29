[**@saflib/node-log-db**](../../index.md)

---

# Variable: logsDbManager

> `const` **logsDbManager**: `DbManager`\<`__module`, \{ `dbCredentials`: \{ `url`: `string`; \}; `dialect`: `"sqlite"`; `out`: `string`; `schema`: `string`; \}\>

Both blue-green colors write to the same file during a cutover: WAL lets
readers and a writer coexist, and busy_timeout waits out the other writer
instead of failing the batch. Logs can tolerate losing the last moments
on power loss, hence synchronous NORMAL.
