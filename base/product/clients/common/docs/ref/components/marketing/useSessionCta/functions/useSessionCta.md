[**@saflib/base-clients-common**](../../../../index.md)

---

# Function: useSessionCta()

> **useSessionCta**(`props`, `labels`): `object`

Primary call to action for marketing sections. Signed-out visitors go to
registration (then on to the app); signed-in visitors go straight to the
app, with `signedInLabel`. An explicit `ctaHref` always wins.

## Parameters

| Parameter          | Type                                                |
| ------------------ | --------------------------------------------------- |
| `props`            | \{ `ctaHref?`: `string`; `ctaLabel?`: `string`; \}  |
| `props.ctaHref?`   | `string`                                            |
| `props.ctaLabel?`  | `string`                                            |
| `labels`           | \{ `signedIn?`: `string`; `signedOut`: `string`; \} |
| `labels.signedIn?` | `string`                                            |
| `labels.signedOut` | `string`                                            |

## Returns

`object`

### href

> **href**: `ComputedRef`\<`string`\>

### label

> **label**: `ComputedRef`\<`string`\>

### signedIn

> **signedIn**: `ComputedRef`\<`boolean`\>
