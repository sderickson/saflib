[**@saflib/node**](../../index.md)

---

# Function: collectSystemMetrics()

> **collectSystemMetrics**(): `void`

Call when the application starts. Calls [@prometheus-io/client](https://www.npmjs.com/package/@prometheus-io/client)'s collectDefaultMetrics function under the hood.

In a blue-green deploy (`SAF_COLOR` set), every series also gets
`saf_color`, which the platform's scrape config turns into a stable
`instance` (`<app>-blue`/`<app>-green`). Otherwise `instance` is the
container's address, and each deploy starts a whole new set of series.

## Returns

`void`
