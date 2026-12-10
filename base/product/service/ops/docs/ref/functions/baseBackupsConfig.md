[**@saflib/base-ops**](../index.md)

---

# Function: baseBackupsConfig()

> **baseBackupsConfig**(`databases`): `OpsBackupsConfig` \| `undefined`

Where backups go: the GCS bucket in `BACKUPS_GCS_BUCKET`, or the S3 bucket
(e.g. a DigitalOcean Space; see `@saflib/vendors-s3`) in
`BACKUPS_S3_BUCKET`: a bucket of its own, not the product's blobs, set in
deploy/remote-assets/env.monolith so only production has it; in
development, a folder on this package's data volume. Elsewhere without a
bucket: none (Status says so).

## Parameters

| Parameter   | Type               |
| ----------- | ------------------ |
| `databases` | `BackupDatabase`[] |

## Returns

`OpsBackupsConfig` \| `undefined`
