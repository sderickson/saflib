[**@saflib/vue**](../../../../index.md)

---

# Function: adminSectionRoute()

> **adminSectionRoute**(`options`): `RouteRecordRaw`

Routes for a sidebar section of tabbed pages: a parent rendering
AdminSection (title and tabs) with each page as a child at its own path.
The section's path redirects to its first tab.

## Parameters

| Parameter       | Type                                                                                                                  | Description                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `options`       | \{ `path`: `string`; `tabs`: [`AdminSectionRouteTab`](../interfaces/AdminSectionRouteTab.md)[]; `title`: `string`; \} | -                                                     |
| `options.path`  | `string`                                                                                                              | e.g. "/logs"; only used to redirect to the first tab. |
| `options.tabs`  | [`AdminSectionRouteTab`](../interfaces/AdminSectionRouteTab.md)[]                                                     | -                                                     |
| `options.title` | `string`                                                                                                              | -                                                     |

## Returns

`RouteRecordRaw`
