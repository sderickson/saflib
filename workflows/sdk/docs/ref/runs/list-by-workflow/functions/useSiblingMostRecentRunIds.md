[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: useSiblingMostRecentRunIds()

> **useSiblingMostRecentRunIds**(`filePaths`): `ComputedRef`\<(`string` \| `undefined`)[]\>

Each file's most recent run id, in the same order as `filePaths()` —
for chaining a preview onto earlier phases (see `PlansPage.vue`, which
is the only thing that knows "sibling plan files in this folder").
`undefined` entries mean that file has never been run.

`queries` must be a `computed` (not a bare `() => …` getter):
`@tanstack/vue-query` ≤5.85 only `unref`s the option, so a function
becomes `function.map is not a function` at runtime (5.92+ accepts
either form). The docker image currently resolves to 5.85.x.

## Parameters

| Parameter   | Type             |
| ----------- | ---------------- |
| `filePaths` | () => `string`[] |

## Returns

`ComputedRef`\<(`string` \| `undefined`)[]\>
