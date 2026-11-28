[**@saflib/errors-db**](../../index.md)

---

# Function: computeFingerprint()

> **computeFingerprint**(`input`): `string`

How occurrences group into issues: an explicit fingerprint if given; else
the error name plus our top stack frames; else (no useful stack, typical
for warnings) the message's shape.

## Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `input`   | `FingerprintInput` |

## Returns

`string`
