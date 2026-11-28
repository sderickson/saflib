[**@saflib/vendors-posthog-client**](../../index.md)

---

# Type Alias: InitPostHogOptions

> **InitPostHogOptions** = `Partial`\<`PostHogConfig`\> & `object`

Overrides for posthog.init, plus optional explicit credentials.

Prefer passing `apiKey` / `apiHost` from app source (`import.meta.env.VITE_*`
there). Vite only substitutes env in the app graph — values read inside this
package are often empty in production builds.

## Type Declaration

### apiHost?

> `optional` **apiHost?**: `string`

### apiKey?

> `optional` **apiKey?**: `string`
