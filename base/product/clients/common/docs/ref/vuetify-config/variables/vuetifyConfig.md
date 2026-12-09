[**@saflib/base-clients-common**](../../index.md)

---

# Variable: vuetifyConfig

> `const` **vuetifyConfig**: `VuetifyOptions`

Shared Vuetify options for Base web clients.

- **SPAs** — pass to `createSpaMain({ vuetifyConfig })` in each client `main.ts`.
- **Static sites (VitePress)** — `createVuetify(vuetifyConfig)` in `.vitepress/theme/index.ts`.

One config keeps app, auth, admin, account, and marketing pages on the same palette.
