[**@saflib/base-clients-common**](../../index.md)

---

# Function: enhanceStaticSiteApp()

> **enhanceStaticSiteApp**(`app`): `void`

Plugins required by BaseLayout in VitePress static sites (Kratos session).
SPAs get the same via @saflib/vue#createVueApp; call this from the VitePress theme.

Load shared CSS via `@saflib/base-clients-common/style-imports` in
`.vitepress/theme/index.ts` (same as SPAs). Register Vuetify with
vuetifyConfig from `@saflib/base-clients-common/vuetify-config`.

## Parameters

| Parameter | Type  |
| --------- | ----- |
| `app`     | `App` |

## Returns

`void`
