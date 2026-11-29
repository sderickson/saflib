[**@saflib/express**](../../../index.md)

---

# Function: isSessionlessOperation()

> **isSessionlessOperation**(`schema`): `boolean`

True when the matched operation declares `security` and none of its
requirements includes `session`, i.e. it is secured by a standalone
(machine credential) scheme. Mount-time compilation rejects any other
session-less requirement, so this never matches an unsecured route.

## Parameters

| Parameter | Type                    |
| --------- | ----------------------- |
| `schema`  | `object` \| `undefined` |

## Returns

`boolean`
