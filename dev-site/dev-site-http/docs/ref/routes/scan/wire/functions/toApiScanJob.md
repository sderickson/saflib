[**@saflib/dev-site-http**](../../../../index.md)

---

# Function: toApiScanJob()

> **toApiScanJob**(`job`): `object`

Snapshot a job for the wire (the queue keeps mutating its own copy).

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `job`     | `ScanJob` |

## Returns

### commit\_hash?

> `optional` **commit\_hash?**: `string`

#### Description

The one commit requested, when the job targets a single commit.

### created\_at

> **created\_at**: `string`

Format: date-time

### error?

> `optional` **error?**: `string`

#### Description

Set when failed — a git error or the first commit that failed analysis.

### finished\_at?

> `optional` **finished\_at?**: `string`

Format: date-time

### id

> **id**: `string`

### limit?

> `optional` **limit?**: `number`

#### Description

Max new mainline commits, for history scans.

### progress?

> `optional` **progress?**: `object`

#### progress.commit\_count

> **commit\_count**: `number`

##### Description

Commits this job analyzes.

#### progress.commit\_hash

> **commit\_hash**: `string`

##### Description

Commit being analyzed.

#### progress.commit\_index

> **commit\_index**: `number`

##### Description

1-based position of this commit in the job.

#### progress.done

> **done**: `number`

##### Description

Units done in this phase (files parsed, packages checked); 0 when not counted.

#### progress.fraction

> **fraction**: `number`

##### Description

Overall job progress.

#### progress.phase

> **phase**: `"list-files"` \| `"parse-sources"` \| `"measure-packages"` \| `"check-issues"` \| `"save"`

#### progress.phase\_count

> **phase\_count**: `number`

#### progress.phase\_index

> **phase\_index**: `number`

##### Description

1-based position of `phase` among the phases.

#### progress.phase\_label

> **phase\_label**: `string`

##### Description

Human-readable phase name, e.g. "Checking package issues".

#### progress.total

> **total**: `number`

##### Description

Units in this phase; 0 when not counted.

### result?

> `optional` **result?**: `object`

#### result.failed

> **failed**: `object`[]

##### Description

Commits whose analysis failed.

#### result.scanned

> **scanned**: `string`[]

##### Description

Commit hashes newly analyzed and stored.

#### result.skipped

> **skipped**: `string`[]

##### Description

Commit hashes already present (no re-analysis).

### started\_at?

> `optional` **started\_at?**: `string`

Format: date-time

### status

> **status**: `"queued"` \| `"running"` \| `"complete"` \| `"failed"`
