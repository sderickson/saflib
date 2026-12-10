[**@saflib/sdk**](../../../../index.md)

---

# Interface: MultipartPart

One part of a multipart/form-data body, from [readMultipartParts](../functions/readMultipartParts.md).

## Properties

### body

> **body**: `string`

The part's body as text.

---

### contentType?

> `optional` **contentType?**: `string`

The part's own Content-Type, if it has one.

---

### filename?

> `optional` **filename?**: `string`

The filename, for a file part (`"blob"` under jsdom: see [readMultipartParts](../functions/readMultipartParts.md)).

---

### name

> **name**: `string`

The form field name.
