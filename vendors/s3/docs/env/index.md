# Environment Variables

This package uses environment variables. The schema for these variables is as follows:

| Variable             | Description                                                                                                                          | Type   | Required |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------- |
| S3_ENDPOINT          | S3 API endpoint for S3-compatible services, e.g. https://nyc3.digitaloceanspaces.com for DigitalOcean Spaces. Unset for AWS S3.      | string |          |
| S3_REGION            | Region for signing requests, e.g. us-east-1. DigitalOcean Spaces accepts us-east-1 for every region (the endpoint picks the region). | string |          |
| S3_ACCESS_KEY_ID     | Access key id (a Spaces access key on DigitalOcean). Unset to use the AWS SDK's default credential chain.                            | string |          |
| S3_SECRET_ACCESS_KEY | Secret for S3_ACCESS_KEY_ID.                                                                                                         | string |          |
