[**@saflib/product-workflows**](../../index.md)

---

# Function: findOutermostWorkspaceRoot()

> **findOutermostWorkspaceRoot**(`start`): `string`

Walk up from `start` and return the outermost directory whose package.json
declares `workspaces`. Nested installs (e.g. saflib inside a host monorepo) must
run `npm install` at that root so new product packages get linked.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `start`   | `string` |

## Returns

`string`
