[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowConfigEntity

## Properties

### config

> **config**: `object`

#### description?

> `optional` **description?**: `string`

##### Description

Longer explanation of what this workflow does and when to use it.

##### Example

```ts
Scaffolds a new feature flag: adds the flag constant, wires it into the admin toggle list, and runs typecheck.
```

#### name

> **name**: `string`

##### Description

Human-readable name shown in the CLI/dev-site, not the run id.

##### Example

```ts
Add a demo feature flag
```

#### steps

> **steps**: (\{ `files?`: `string`[]; `kind`: `"prompt"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `prompt`: `string`; \} \| \{ `args?`: `string`[]; `command`: `string`; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"command"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `kind`: `"cd"`; `path`: `string`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; \} \| \{ `args?`: `string`[]; `errorPrompt?`: `string`; `files?`: `string`[]; `forceInScript`: `boolean`; `ignoreError`: `boolean`; `kind`: `"npm-script"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `script`: `string`; `workspace`: `string`; \} \| \{ `files?`: `string`[]; `input?`: \{\[`key`: `string`\]: `unknown`; \}; `kind`: `"call-workflow"`; `pauseAfter?`: `boolean`; `pauseMessage?`: `string`; `workflowId`: `string`; \})[]

##### Description

Executed in order by `new-workflows/lib`'s `advanceRun`.

---

### created\_at

> **created\_at**: `Date`

---

### created\_by

> **created\_by**: `string`

---

### id

> **id**: `string`

---

### name

> **name**: `string`

---

### updated\_at

> **updated\_at**: `Date`
