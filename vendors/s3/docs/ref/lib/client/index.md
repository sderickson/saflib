[**@saflib/vendors-s3**](../../index.md)

---

# lib/client

## Functions

| Function                                                    | Description                                                                                                                                                                                                                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [configureS3Client](functions/configureS3Client.md)         | Configure the shared client (e.g. keys from a secret store). Clears any existing client so the next [getS3Client](functions/getS3Client.md) uses the new config. When never called, the client is built from [s3ClientConfigFromEnv](functions/s3ClientConfigFromEnv.md). |
| [getS3Client](functions/getS3Client.md)                     | The shared client, from [configureS3Client](functions/configureS3Client.md) or the environment.                                                                                                                                                                           |
| [s3ClientConfigFromEnv](functions/s3ClientConfigFromEnv.md) | The client config the environment describes: `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY`. Without keys, the AWS SDK's default credential chain applies.                                                                                     |
