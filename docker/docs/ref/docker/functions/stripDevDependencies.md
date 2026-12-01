[**@saflib/docker**](../../index.md)

---

# Function: stripDevDependencies()

> **stripDevDependencies**(`pj`): `Record`\<`string`, `unknown`\>

Production images run `npm ci --omit=dev`. Dropping `devDependencies` from
staged manifests keeps `npm ci` from requiring lock entries for tooling that
never installs into the image (eslint trees, @types/*, vitest, …).

## Parameters

| Parameter | Type                            |
| --------- | ------------------------------- |
| `pj`      | `Record`\<`string`, `unknown`\> |

## Returns

`Record`\<`string`, `unknown`\>
