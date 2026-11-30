[**@saflib/vue**](../../../index.md)

---

# Function: isRecoveringFromStaleBuild()

> **isRecoveringFromStaleBuild**(`error`): `boolean`

True when `error` is a chunk-load failure and the page is reloading into the
new build because of it, so reporting it would only be deploy noise.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

## Returns

`boolean`
