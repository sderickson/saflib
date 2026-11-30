[**@saflib/vue**](../../index.md)

---

# lib/stale-build

## Functions

| Function                                                              | Description                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [installStaleBuildReload](functions/installStaleBuildReload.md)       | Reload into the new build when a lazy chunk fails to load: on a route change, at the route being opened; otherwise, the current page. At most once per 30 seconds, so a chunk the new build lacks too still surfaces as an error. `createVueApp` installs this when given a router. |
| [isChunkLoadError](functions/isChunkLoadError.md)                     | True for the errors browsers (and Vite) raise when a lazy chunk fails to load.                                                                                                                                                                                                      |
| [isRecoveringFromStaleBuild](functions/isRecoveringFromStaleBuild.md) | True when `error` is a chunk-load failure and the page is reloading into the new build because of it, so reporting it would only be deploy noise.                                                                                                                                   |
