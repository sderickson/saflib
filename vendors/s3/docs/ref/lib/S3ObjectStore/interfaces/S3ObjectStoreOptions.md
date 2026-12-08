[**@saflib/vendors-s3**](../../../index.md)

---

# Interface: S3ObjectStoreOptions

Options for [S3ObjectStore](../classes/S3ObjectStore.md) and `createS3ObjectStore`.

## Properties

### bucketName

> **bucketName**: `string`

The bucket (a Space, on DigitalOcean).

---

### client?

> `optional` **client**: `S3Client`

Client to use; defaults to the shared [getS3Client](../../client/functions/getS3Client.md).

---

### ensureBucket?

> `optional` **ensureBucket**: `boolean`

Before the first upload, create the bucket if it doesn't exist (see
[S3ObjectStore.upsertContainer](../classes/S3ObjectStore.md#upsertcontainer)). Needs keys allowed to create
buckets. Default false.

---

### keyPrefix?

> `optional` **keyPrefix**: `string`

Key prefix every path is stored under, e.g. `part-files` so one bucket
holds several stores. No leading or trailing slash needed.

---

### publicRead?

> `optional` **publicRead**: `boolean`

Upload objects with the `public-read` ACL, so their URL (returned from
[S3ObjectStore.uploadFile](../classes/S3ObjectStore.md#uploadfile)) can be linked to directly. Default false.

---

### publicUrlBase?

> `optional` **publicUrlBase**: `string`

Base for public URLs, e.g. a CDN endpoint. Defaults to the bucket's
virtual-hosted URL on the client's endpoint.
