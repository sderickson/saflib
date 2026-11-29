[**@saflib/new-workflows**](../../index.md)

---

# Interface: CopyStepInput

## Properties

### flags?

> `optional` **flags?**: `Record`\<`string`, `boolean`\>

---

### lineReplace?

> `optional` **lineReplace?**: (`line`) => `string`

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `line`    | `string` |

#### Returns

`string`

---

### name?

> `optional` **name?**: `string`

kebab-case name of the thing being created; replaces `template-file` etc.

---

### skipSourceGlobs?

> `optional` **skipSourceGlobs?**: `string`[]

---

### skipSourcePath?

> `optional` **skipSourcePath?**: (`fullPath`) => `boolean`

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `fullPath` | `string` |

#### Returns

`boolean`

---

### skipUnlessPathExists?

> `optional` **skipUnlessPathExists?**: `string`

---

### targetBasenames?

> `optional` **targetBasenames?**: `Record`\<`string`, `string`\>

Optional per-`templateFiles` key override for the destination basename
(after `name` / `lineReplace` substitutions on the source basename).

---

### targetDir

> **targetDir**: `string`

---

### templateFiles

> **templateFiles**: `Record`\<`string`, `string`\>

Ids map to absolute source paths (files or directories) to copy.

---

### templateRoot?

> `optional` **templateRoot?**: `string`

Overrides the auto-detected "shared prefix" directory (see
`sharedPrefixOf`) that each template file's path is taken relative to
when reconstructing subdirectories under `targetDir`. Needed when
every template file lives directly inside one variable directory
(e.g. `monorepo/add-export`'s `export`/`test` templates both sit in
`__group-name__/`, with nothing anchored a level above it like
`drizzle/add-query`'s sibling `types.ts`/`errors.ts`) — the
auto-detected prefix would otherwise land ON that directory itself,
silently dropping it from the output path instead of preserving it
(renamed via `lineReplace`) as a real subdirectory.

There is no reliable _general_ signal for this — a "climb to the
nearest package.json" heuristic looks appealing (every real template
tree does have one at its true root) but isn't safe: several other
workflows (`monorepo/add-package`, `commander/add-command`, ...) have
templates nested identically deep under the same kind of
package.json-rooted tree, but deliberately pass an already-fully-
resolved `targetDir` and need _zero_ reconstruction — the copy step
can't tell those two intents apart from the filesystem alone, only
the calling workflow knows. Left auto-detected (undefined) by default;
opt in explicitly per workflow instead of guessing.
