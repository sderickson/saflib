[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsBackup

One backup of one database: made (VACUUM INTO), checked, compressed and
uploaded to the backups store. `claim_key` makes each scheduled backup
happen once even with two processes (blue/green) running.

## Properties

### ack\_note

> **ack\_note**: `string` \| `null`

Why it's expected, if they said.

---

### acked\_at

> **acked\_at**: `Date` \| `null`

When someone said a failed or suspicious backup is expected. An
acknowledged suspicious backup counts as passed; an acknowledged failure
stops counting as a problem. Null until acknowledged.

---

### acked\_by

> **acked\_by**: `string` \| `null`

Who acknowledged it: `user:<id>` or `ops_token:<id>`.

---

### claim\_key

> **claim\_key**: `string`

---

### database

> **database**: `string`

---

### deleted\_at

> **deleted\_at**: `Date` \| `null`

Removed by retention.

---

### error

> **error**: `string` \| `null`

---

### finished\_at

> **finished\_at**: `Date` \| `null`

---

### id

> **id**: `string`

---

### migration

> **migration**: `string` \| `null`

The database's latest migration at backup time.

---

### object\_key

> **object\_key**: `string` \| `null`

---

### problems

> **problems**: `string`[] \| `null`

Why the backup is suspicious (or which checks failed).

---

### raw\_bytes

> **raw\_bytes**: `number` \| `null`

---

### sha256

> **sha256**: `string` \| `null`

sha256 of the stored (compressed) object.

---

### size\_bytes

> **size\_bytes**: `number` \| `null`

Compressed size, as stored.

---

### source\_path

> **source\_path**: `string` \| `null`

The live database file it was taken from (where a restore puts it back).

---

### started\_at

> **started\_at**: `Date`

---

### stats

> **stats**: \{ `tables`: \{\[`key`: `string`\]: `object`; \}; \} \| `null`

Per-table row counts and created/updated ranges.

---

### status

> **status**: `"running"` \| `"ok"` \| `"suspicious"` \| `"failed"`

---

### tag

> **tag**: `"daily"` \| `"deploy"` \| `"pre-migration"` \| `"manual"`

---

### verified\_at

> **verified\_at**: `Date` \| `null`

Last read-back: the stored object downloaded and its hash compared.

---

### verified\_ok

> **verified\_ok**: `boolean` \| `null`
