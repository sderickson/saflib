[**@saflib/vue**](../../../../index.md)

---

# Function: mountWithPlugins()

> **mountWithPlugins**(`component`, `options?`, `pluginOptions?`): `VueWrapper`\<`any`, `any`\>

Mount a Vue component with plugins. Handles plugins like vuetify, router, and i18n. Uses `mount` under the hood.
In a package with an `mdi-icons.ts`, rendering an `mdi-*` icon that isn't in
it (or a dependency's) throws.

## Parameters

| Parameter        | Type                                                                  |
| ---------------- | --------------------------------------------------------------------- |
| `component`      | `Component`                                                           |
| `options?`       | `ComponentMountingOptions`\<`Component`\>                             |
| `pluginOptions?` | [`MountWithPluginsOptions`](../interfaces/MountWithPluginsOptions.md) |

## Returns

`VueWrapper`\<`any`, `any`\>
