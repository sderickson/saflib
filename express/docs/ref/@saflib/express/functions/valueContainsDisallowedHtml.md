[**@saflib/express**](../../../index.md)

---

# Function: valueContainsDisallowedHtml()

> **valueContainsDisallowedHtml**(`value`): `boolean`

True when `value` (a string, or any strings nested in arrays/objects) has
HTML tags other than `<br>`. The same check `blockHtml` applies to request
bodies; handlers on `block-html-exempt` operations can use it for the fields
they don't sanitize themselves.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

`boolean`
