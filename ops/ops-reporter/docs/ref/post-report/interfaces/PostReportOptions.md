[**@saflib/ops-reporter**](../../index.md)

---

# Interface: PostReportOptions

Where and how to send a report.

## Properties

### fetch?

> `optional` **fetch?**: \{(`input`, `init?`): `Promise`\<`Response`\>; (`input`, `init?`): `Promise`\<`Response`\>; \}

Defaults to the global `fetch`.

#### Call Signature

> (`input`, `init?`): `Promise`\<`Response`\>

[MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/fetch)

##### Parameters

| Parameter | Type                   |
| --------- | ---------------------- |
| `input`   | `RequestInfo` \| `URL` |
| `init?`   | `RequestInit`          |

##### Returns

`Promise`\<`Response`\>

#### Call Signature

> (`input`, `init?`): `Promise`\<`Response`\>

[MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/fetch)

##### Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `input`   | `string` \| `Request` \| `URL` |
| `init?`   | `RequestInit`                  |

##### Returns

`Promise`\<`Response`\>

---

### token

> **token**: `string`

An ops token with `ops:report` (`SAF_OPS_TOKEN`).

---

### url

> **url**: `string`

The product's API origin, e.g. `https://api.example.com` (`SAF_OPS_URL`).
