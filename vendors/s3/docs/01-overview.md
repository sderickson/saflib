# Overview

`@saflib/vendors-s3` implements [`ObjectStore`](../../../object-store/docs/01-overview.md) against the S3 API, so one adapter covers [AWS S3](https://aws.amazon.com/s3/), [DigitalOcean Spaces](https://docs.digitalocean.com/products/spaces/) and other S3-compatible services.

## What this package provides

- **`S3ObjectStore`**: upload, list, read (with byte ranges), delete and file info, with path traversal checks, plus bucket creation in `upsertContainer`.
- **`createS3ObjectStore(options)`**: the factory; returns a `TestObjectStore` when `NODE_ENV=test`.
- **`configureS3Client(config)` / `getS3Client()`**: the shared client, configured from the environment unless you configure it explicitly.

See the [reference](./ref/index.md) for options and the [environment variables](./env/index.md).

## Configuration

Set the endpoint and keys in the environment:

| Service             | `S3_ENDPOINT`                             | `S3_REGION`                                 |
| ------------------- | ----------------------------------------- | ------------------------------------------- |
| DigitalOcean Spaces | `https://<region>.digitaloceanspaces.com` | `us-east-1` (the endpoint picks the region) |
| AWS S3              | unset                                     | the bucket's region                         |

`S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY` hold the key (a Spaces access key on DigitalOcean). Without them the AWS SDK's default credential chain applies.

## Several stores, one bucket

`keyPrefix` puts every path under a prefix, so one bucket can hold several stores, such as a product's uploads and its backups:

```ts
const logos = createS3ObjectStore({
  bucketName: "acme-files",
  keyPrefix: "logos",
  publicRead: true,
});
const backups = createS3ObjectStore({ bucketName: "acme-backups" });
```

Keep backups in a bucket of their own, so access to product files never reaches them.

## Public files

With `publicRead`, uploads get the `public-read` ACL and `uploadFile` returns a URL anyone can open. `getPublicUrl(path)` builds the same URL without uploading. URLs default to the bucket's virtual-hosted address on the endpoint (`https://<bucket>.<region>.digitaloceanspaces.com/<key>`); pass `publicUrlBase` to use a CDN or custom domain instead. Buckets stay private either way, so only objects uploaded as public can be read without a key.

## Buckets

`upsertContainer()` creates the bucket when it doesn't exist (Spaces keys with full access can create buckets) and checks once per store instance. Call it at startup, or pass `ensureBucket: true` to have the store do it before its first upload.

Local development typically uses [`DiskObjectStore`](../../../object-store/docs/01-overview.md) via `createObjectStore({ type: "disk", rootPath })`. Other adapters: [`@saflib/vendors-gcs`](../../gcs/docs/01-overview.md) and [`@saflib/vendors-azure`](../../azure/docs/01-overview.md).
