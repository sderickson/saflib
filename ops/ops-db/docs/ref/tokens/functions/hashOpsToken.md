[**@saflib/ops-db**](../../index.md)

---

# Function: hashOpsToken()

> **hashOpsToken**(`token`): `string`

Hex SHA-256 of a token. Tokens carry 256 bits of randomness, so a fast hash
is enough: there is nothing to brute-force the way there is with passwords.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `token`   | `string` |

## Returns

`string`
