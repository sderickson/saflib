[**@saflib/vendors-s3**](../../../index.md)

---

# Function: configureS3Client()

> **configureS3Client**(`config`): `void`

Configure the shared client (e.g. keys from a secret store). Clears any
existing client so the next [getS3Client](getS3Client.md) uses the new config. When
never called, the client is built from [s3ClientConfigFromEnv](s3ClientConfigFromEnv.md).

## Parameters

| Parameter | Type             |
| --------- | ---------------- |
| `config`  | `S3ClientConfig` |

## Returns

`void`
