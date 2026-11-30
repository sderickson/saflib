[**@saflib/vendors-s3**](../../../index.md)

---

# Function: createS3ObjectStore()

> **createS3ObjectStore**(`options`): `ObjectStore`

Creates an S3-backed ObjectStore (AWS S3, DigitalOcean Spaces, or
another S3-compatible service; see `S3_ENDPOINT`). When NODE_ENV is "test",
returns a cached TestObjectStore instead.

## Parameters

| Parameter | Type                                                                             |
| --------- | -------------------------------------------------------------------------------- |
| `options` | [`S3ObjectStoreOptions`](../../S3ObjectStore/interfaces/S3ObjectStoreOptions.md) |

## Returns

`ObjectStore`
