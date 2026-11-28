[**@saflib/dev-site-vue**](../index.md)

---

# Function: buildPackageTestTree()

> **buildPackageTestTree**(`tests`, `package_name`, `package_directory?`, `product_root?`, `scope?`): [`TestTreeNode`](../interfaces/TestTreeNode.md)[]

Suite/test tree for a scope (tests only). Prefer buildPackageSpecTree.

## Parameters

| Parameter            | Type                                        |
| -------------------- | ------------------------------------------- |
| `tests`              | `TestCaseLike`[]                            |
| `package_name`       | `string`                                    |
| `package_directory?` | `string`                                    |
| `product_root?`      | `string`                                    |
| `scope?`             | [`TestScope`](../type-aliases/TestScope.md) |

## Returns

[`TestTreeNode`](../interfaces/TestTreeNode.md)[]
