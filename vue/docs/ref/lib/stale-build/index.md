[**@saflib/vue**](../../index.md)

---

# lib/stale-build

## Functions

| Function                                                              | Description                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [isRecoveringFromStaleBuild](functions/isRecoveringFromStaleBuild.md) | True when `error` is a page (or its CSS) that failed to load because the tab was left open across a deploy, and the page is already reloading into the new build: reporting it would only be deploy noise. `createVueApp` sets up that reload when given a router. |
