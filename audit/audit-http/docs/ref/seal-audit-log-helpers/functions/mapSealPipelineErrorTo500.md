[**@saflib/audit-http**](../../index.md)

---

# Function: mapSealPipelineErrorTo500()

> **mapSealPipelineErrorTo500**(`err`): `object`

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `err`     | `unknown` |

## Returns

`object`

### error

> **error**: `object`

#### error.code

> **code**: `"audit_chain_corrupt"` \| `"audit_ship_failed"` \| `"audit_email_failed"` \| `"audit_upload_failed"` \| `"audit_unknown"`

#### error.message

> **message**: `string`
