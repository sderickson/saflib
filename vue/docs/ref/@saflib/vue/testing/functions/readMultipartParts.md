[**@saflib/vue**](../../../../index.md)

---

# Function: readMultipartParts()

> **readMultipartParts**(`request`): `Promise`\<[`MultipartPart`](../interfaces/MultipartPart.md)[]\>

The parts of a multipart/form-data request, for MSW handlers in upload
tests. `request.formData()` can't read bodies built from jsdom's `File`,
so this parses the raw body. Under jsdom a `File` loses its name and bytes
on the way into Node's request (it reads as an empty part named `"blob"`):
there, assert the parts' fields and count. To check names and contents,
run the test with `// @vitest-environment node`.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `request` | `Request` |

## Returns

`Promise`\<[`MultipartPart`](../interfaces/MultipartPart.md)[]\>
