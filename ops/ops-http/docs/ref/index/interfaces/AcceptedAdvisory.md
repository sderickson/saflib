[**@saflib/ops-http**](../../index.md)

---

# Interface: AcceptedAdvisory

An advisory a person decided to live with for now (no fixed version, or the
vulnerable path isn't used). Accepted advisories stay in the report but
aren't `actionable`, so they don't page or count toward `needs_attention`.

## Properties

### id

> **id**: `string`

OSV id or any alias (GHSA-…, CVE-…).

---

### reason

> **reason**: `string`

Why it's accepted; shown next to the advisory.

---

### until?

> `optional` **until?**: `string`

YYYY-MM-DD: the acceptance lapses after this day, so it gets looked at again.
