[**@saflib/vue**](../../../index.md)

---

# Function: installStaleBuildReload()

> **installStaleBuildReload**(`router?`): `void`

Reload into the new build when a lazy chunk fails to load: on a route
change, at the route being opened; otherwise, the current page. At most once
per 30 seconds, so a chunk the new build lacks too still surfaces as an
error. `createVueApp` installs this when given a router.

## Parameters

| Parameter | Type            |
| --------- | --------------- |
| `router?` | `RouterClassic` |

## Returns

`void`
