[**@saflib/product-workflows**](../../index.md)

---

# Function: skipGoldenStubPath()

> **skipGoldenStubPath**(`fullPath`): `boolean`

Skip golden expansion stubs (`__subdomain-name__/…`, `__TargetName__.vue`, …)
when copying a product: any path segment starting with a placeholder other
than the product name. Product-named files (`caddy/__product-name__.Caddyfile`)
are copied and renamed. Also skips the golden product's own docs.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `fullPath` | `string` |

## Returns

`boolean`
