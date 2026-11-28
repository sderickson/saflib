[**@saflib/dev-site-http**](../../index.md)

---

# Interface: ScanOptions

## Properties

### commit\_hash?

> `optional` **commit\_hash?**: `string`

Analyze exactly this commit (if not already stored). Skips history walk
and feature-branch tip discovery.

---

### limit?

> `optional` **limit?**: `number`

Max new commits to analyze in this run. Mainline is walked newest-first
(tip of `mainRef` first), skipping commits already in the DB, so repeated
limited scans fill history backward from HEAD.
Ignored when [commit\_hash](#commit_hash) is set.

---

### mainRef?

> `optional` **mainRef?**: `string`

Main branch ref. Defaults to `main`.

---

### onProgress?

> `optional` **onProgress?**: `ScanProgressListener`

Called as each commit moves through the scan phases.

---

### product\_root?

> `optional` **product\_root?**: `string`

Limit analysis to this path prefix (e.g. `products`).

---

### repo\_root

> **repo\_root**: `string`
