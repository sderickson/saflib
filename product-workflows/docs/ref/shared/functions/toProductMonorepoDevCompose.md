[**@saflib/product-workflows**](../../index.md)

---

# Function: toProductMonorepoDevCompose()

> **toProductMonorepoDevCompose**(`content`): `string`

Adapt the golden dev compose files from the saflib-root layout to the
product-beside-saflib one. The `../..:/app` mounts stay (that's the product
monorepo root, with saflib under it), but saflib's own tooling and its
standalone node_modules now live under /app/saflib. Also point the site
Dockerfile at `saflib/dev-site/...` and drop a hardcoded DEV_SITE_STATIC_DIR
so the image ENV from `saf-docker generate` wins.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `content` | `string` |

## Returns

`string`
